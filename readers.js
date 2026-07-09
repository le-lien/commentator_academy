let matches = [];
let activeMatch = null;
let recordings = [];
let mediaRecorder = null;
let audioChunks = [];
let timer = null;
let startedAt = 0;
let lastBlob = null;
let previewUrl = '';
let answersCache = {};

const matchList = document.getElementById('match-list');
const frame = document.getElementById('reader-frame');
const currentTitle = document.getElementById('current-title');
const openPrintLink = document.getElementById('open-print-link');

init();

async function init() {
  matches = await fetchJson('/api/reader-matches', []);
  recordings = await fetchJson('/api/reader-recordings', []);
  renderMatchList();
  if (matches.length) selectMatch(matches[0].id);
}

async function fetchJson(url, fallback) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn(error);
    return fallback;
  }
}

function renderMatchList() {
  matchList.innerHTML = matches.map(match => `
    <button class="match-button" data-id="${match.id}" type="button">
      <span class="match-title">${displayMatchTitle(match)}</span>
    </button>
  `).join('');

  matchList.querySelectorAll('.match-button').forEach(button => {
    button.addEventListener('click', () => selectMatch(button.dataset.id));
  });
}

function selectMatch(matchId) {
  activeMatch = matches.find(match => match.id === matchId);
  if (!activeMatch) return;

  stopRecording(true);
  clearPreview();
  currentTitle.textContent = displayMatchTitle(activeMatch);
  openPrintLink.href = activeMatch.pdf || `/commentary/${activeMatch.id}_4page_portrait.pdf`;
  frame.src = activeMatch.file;

  document.querySelectorAll('.match-button').forEach(button => {
    button.classList.toggle('active', button.dataset.id === matchId);
  });
}

function displayMatchTitle(match) {
  return (match.title || '').replace(/\bColumbia\b/g, 'Colombia');
}

frame.addEventListener('load', () => {
  injectRecorder();
  injectAnswerToggle();
  resizeFrameToContent();
});

async function loadAnswers(matchId) {
  if (!matchId) return 'Choose a match to see answers.';

  if (!answersCache[matchId]) {
    const data = await fetchJson(`/api/reader-answers/${matchId}`, { text: 'No answers file found yet.' });
    answersCache[matchId] = data.text || 'No answers file found yet.';
  }

  return answersCache[matchId];
}

function resizeFrameToContent() {
  try {
    const doc = frame.contentDocument;
    const height = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight);
    frame.style.height = `${Math.max(height + 40, window.innerHeight - 124)}px`;
  } catch (error) {
    frame.style.height = 'calc(100vh - 124px)';
  }
}

function injectRecorder() {
  const doc = frame.contentDocument;
  if (!doc || !activeMatch) return;

  ensureRecorderStyles(doc);
  injectMatchReadButton(doc);

  const headings = [...doc.querySelectorAll('h2')];
  const speakHeading = headings.find(h => h.textContent.trim().toLowerCase().includes('speak like a commentator'));
  if (!speakHeading) return;

  const existing = doc.getElementById('reader-recorder');
  if (existing) existing.remove();

  const panel = doc.createElement('div');
  panel.id = 'reader-recorder';
  panel.className = 'reader-recorder';
  panel.innerHTML = recorderMarkup();
  speakHeading.insertAdjacentElement('afterend', panel);

  panel.querySelector('[data-action="record"]').addEventListener('click', startRecording);
  panel.querySelector('[data-action="stop"]').addEventListener('click', () => stopRecording(false));
  panel.querySelector('[data-action="save"]').addEventListener('click', saveRecording);
  panel.querySelector('[data-action="play-preview"]').addEventListener('click', playPreview);
  renderRecordingList();
  updateRecorderState();
  resizeFrameToContent();
}

function injectMatchReadButton(doc) {
  const headings = [...doc.querySelectorAll('h2')];
  const matchHeading = headings.find(h => h.textContent.trim().toLowerCase() === 'the match');
  if (!matchHeading || matchHeading.dataset.readButtonReady === 'true') return;

  matchHeading.dataset.readButtonReady = 'true';
  matchHeading.classList.add('reader-match-heading');
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'reader-read-button';
  button.textContent = 'Read';
  button.addEventListener('click', () => openReadFocus(doc, matchHeading));
  matchHeading.appendChild(button);
}

function injectAnswerToggle() {
  const doc = frame.contentDocument;
  if (!doc || !activeMatch) return;

  ensureRecorderStyles(doc);

  const existing = doc.getElementById('reader-answers-panel');
  if (existing) existing.remove();

  const panel = doc.createElement('section');
  panel.id = 'reader-answers-panel';
  panel.className = 'reader-answers-panel';
  panel.innerHTML = `
    <button type="button" class="reader-answers-toggle">Show answers</button>
    <pre class="reader-answers-text" hidden></pre>
  `;

  doc.body.appendChild(panel);

  const button = panel.querySelector('.reader-answers-toggle');
  const text = panel.querySelector('.reader-answers-text');

  button.addEventListener('click', async () => {
    const isHidden = text.hidden;
    if (isHidden) {
      button.textContent = 'Loading answers...';
      text.textContent = await loadAnswers(activeMatch.id);
      text.hidden = false;
      button.textContent = 'Hide answers';
    } else {
      text.hidden = true;
      button.textContent = 'Show answers';
    }
    resizeFrameToContent();
  });
}

function openReadFocus(doc, heading) {
  const section = heading.closest('section');
  if (!section) return;

  const existing = doc.getElementById('reader-focus-overlay');
  if (existing) existing.remove();

  const paragraphs = [...section.querySelectorAll('p')]
    .map(p => p.textContent.trim())
    .filter(Boolean);

  const overlay = doc.createElement('div');
  overlay.id = 'reader-focus-overlay';
  overlay.className = 'reader-focus-overlay';
  overlay.innerHTML = `
    <div class="reader-focus-dialog" role="dialog" aria-modal="true" aria-label="Read The Match">
      <div class="reader-focus-header">
        <h2>The Match</h2>
        <button type="button" class="reader-focus-close">Close</button>
      </div>
      <div class="reader-focus-text">
        ${paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join('')}
      </div>
    </div>
  `;

  doc.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('.reader-focus-close').addEventListener('click', close);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) close();
  });

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      close();
      doc.removeEventListener('keydown', onKeyDown);
    }
  };
  doc.addEventListener('keydown', onKeyDown);
}

function ensureRecorderStyles(doc) {
  if (doc.getElementById('reader-recorder-styles')) return;

  const style = doc.createElement('style');
  style.id = 'reader-recorder-styles';
  style.textContent = `
    .reader-recorder {
      margin: 8px 0 12px;
      padding: 10px;
      border: 1px solid #b8d8c7;
      border-radius: 8px;
      background: #f3fbf6;
      font-family: Arial, Helvetica, sans-serif;
      break-inside: avoid;
    }
    .reader-recorder-title {
      margin: 0 0 8px;
      font-size: 14px;
      font-weight: 800;
    }
    .reader-recorder-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .reader-recorder button {
      min-height: 34px;
      padding: 0 11px;
      border: 1px solid #b7c4d2;
      border-radius: 8px;
      color: #17202a;
      background: #fff;
      font-weight: 800;
    }
    .reader-recorder button.primary {
      border-color: #1f7a4d;
      color: #fff;
      background: #1f7a4d;
    }
    .reader-recorder button.danger {
      border-color: #f3b5af;
      color: #b42318;
    }
    .reader-recorder button:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }
    .reader-recorder-status {
      min-width: 84px;
      color: #667085;
      font-size: 13px;
      font-weight: 700;
    }
    .reader-recordings-list {
      display: grid;
      gap: 7px;
      margin-top: 10px;
    }
    .reader-recording-item {
      display: grid;
      grid-template-columns: minmax(130px, 1fr) auto auto auto;
      gap: 7px;
      align-items: center;
    }
    .reader-recording-item input {
      min-width: 0;
      height: 32px;
      padding: 0 8px;
      border: 1px solid #c8d2dd;
      border-radius: 7px;
      background: #fff;
    }
    .reader-answers-panel {
      margin: 18px auto 28px;
      padding: 14px;
      max-width: 860px;
      border: 2px solid #17202a;
      border-radius: 8px;
      background: #fff;
      font-family: Arial, Helvetica, sans-serif;
      break-inside: avoid;
    }
    .reader-answers-toggle {
      min-height: 38px;
      padding: 0 14px;
      border: 1px solid #1f7a4d;
      border-radius: 8px;
      color: #fff;
      background: #1f7a4d;
      font: 800 14px Arial, Helvetica, sans-serif;
      cursor: pointer;
    }
    .reader-answers-toggle:hover {
      background: #155c39;
    }
    .reader-answers-text {
      white-space: pre-wrap;
      margin: 12px 0 0;
      padding: 12px;
      border: 1px solid #c8d2dd;
      border-radius: 8px;
      background: #fbfcfe;
      color: #17202a;
      font: 16px/1.5 Arial, Helvetica, sans-serif;
    }
    .reader-read-button {
      flex: 0 0 auto;
      min-height: 32px;
      margin-left: 10px;
      padding: 0 12px;
      border: 1px solid #1f7a4d;
      border-radius: 8px;
      color: #fff;
      background: #1f7a4d;
      font: 800 13px Arial, Helvetica, sans-serif;
      cursor: pointer;
    }
    .reader-match-heading {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 10px;
    }
    .reader-read-button:hover {
      background: #155c39;
    }
    .reader-focus-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px;
      background: rgba(15, 23, 42, 0.72);
    }
    .reader-focus-dialog {
      width: min(820px, 100%);
      max-height: 92vh;
      overflow: hidden;
      padding: 28px 34px;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 22px 70px rgba(0, 0, 0, 0.32);
    }
    .reader-focus-header {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      align-items: center;
      margin: -28px -34px 20px;
      padding: 18px 34px;
      border-bottom: 2px solid #111;
      background: #fff;
    }
    .reader-focus-header h2 {
      margin: 0;
      padding: 0;
      border: 0;
      font-size: 30px;
    }
    .reader-focus-close {
      min-height: 36px;
      padding: 0 14px;
      border: 1px solid #c8d2dd;
      border-radius: 8px;
      background: #fff;
      font-weight: 800;
      cursor: pointer;
    }
    .reader-focus-text {
      columns: 2;
      column-gap: 36px;
      font-size: clamp(17px, 2.05vh, 24px);
      line-height: 1.48;
    }
    .reader-focus-text p {
      break-inside: avoid;
      margin: 0 0 14px;
    }
    @media (max-width: 760px) {
      .reader-focus-dialog {
        padding: 20px;
      }
      .reader-focus-header {
        margin: -20px -20px 16px;
        padding: 14px 20px;
      }
      .reader-focus-text {
        columns: 1;
        font-size: clamp(16px, 2vh, 20px);
      }
    }
  `;
  doc.head.appendChild(style);
}

function recorderMarkup() {
  return `
    <p class="reader-recorder-title">Record your commentary</p>
    <div class="reader-recorder-actions">
      <button class="primary" type="button" data-action="record">Record</button>
      <button type="button" data-action="stop" disabled>Stop</button>
      <button type="button" data-action="play-preview" disabled>Play</button>
      <button type="button" data-action="save" disabled>Save</button>
      <span class="reader-recorder-status" data-role="status">Ready</span>
    </div>
    <div class="reader-recordings-list" data-role="recordings"></div>
  `;
}

function getPanel() {
  return frame.contentDocument?.getElementById('reader-recorder') || null;
}

function updateRecorderState(statusText) {
  const panel = getPanel();
  if (!panel) return;

  const isRecording = mediaRecorder && mediaRecorder.state === 'recording';
  panel.querySelector('[data-action="record"]').disabled = isRecording;
  panel.querySelector('[data-action="stop"]').disabled = !isRecording;
  panel.querySelector('[data-action="play-preview"]').disabled = !lastBlob || isRecording;
  panel.querySelector('[data-action="save"]').disabled = !lastBlob || isRecording;
  panel.querySelector('[data-role="status"]').textContent = statusText || (lastBlob ? 'Ready to save' : 'Ready');
}

async function startRecording() {
  if (!navigator.mediaDevices?.getUserMedia) {
    updateRecorderState('Mic not available');
    return;
  }

  try {
    clearPreview();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.addEventListener('dataavailable', event => {
      if (event.data.size > 0) audioChunks.push(event.data);
    });
    mediaRecorder.addEventListener('stop', () => {
      lastBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
      stream.getTracks().forEach(track => track.stop());
      updateRecorderState('Ready to save');
    });

    mediaRecorder.start();
    startedAt = Date.now();
    timer = setInterval(() => updateRecorderState(formatTime(Date.now() - startedAt)), 250);
    updateRecorderState('0:00');
  } catch (error) {
    console.warn(error);
    updateRecorderState('Mic blocked');
  }
}

function stopRecording(silent) {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }

  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  } else if (!silent) {
    updateRecorderState();
  }
}

function clearPreview() {
  lastBlob = null;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = '';
}

function playPreview() {
  if (!lastBlob) return;
  if (!previewUrl) previewUrl = URL.createObjectURL(lastBlob);
  new Audio(previewUrl).play();
}

async function saveRecording() {
  if (!lastBlob || !activeMatch) return;

  const form = new FormData();
  form.append('matchId', activeMatch.id);
  form.append('name', `${activeMatch.title} commentary`);
  form.append('audio', lastBlob, `${activeMatch.id}.webm`);

  updateRecorderState('Saving...');
  const res = await fetch('/api/reader-recordings', { method: 'POST', body: form });
  if (!res.ok) {
    updateRecorderState('Save failed');
    return;
  }

  const recording = await res.json();
  recordings.unshift(recording);
  clearPreview();
  renderRecordingList();
  updateRecorderState('Saved');
  resizeFrameToContent();
}

function renderRecordingList() {
  const panel = getPanel();
  if (!panel || !activeMatch) return;

  const list = panel.querySelector('[data-role="recordings"]');
  const matchRecordings = recordings.filter(recording => recording.matchId === activeMatch.id);

  if (!matchRecordings.length) {
    list.innerHTML = '';
    return;
  }

  list.innerHTML = matchRecordings.map(recording => `
    <div class="reader-recording-item" data-id="${recording.id}">
      <input type="text" value="${escapeHtml(recording.name)}" aria-label="Recording name">
      <button type="button" data-action="play-saved">Play</button>
      <button type="button" data-action="rename">Rename</button>
      <button class="danger" type="button" data-action="remove">Remove</button>
    </div>
  `).join('');

  list.querySelectorAll('.reader-recording-item').forEach(item => {
    const id = item.dataset.id;
    item.querySelector('[data-action="play-saved"]').addEventListener('click', () => playSaved(id));
    item.querySelector('[data-action="rename"]').addEventListener('click', () => renameRecording(id, item.querySelector('input').value));
    item.querySelector('[data-action="remove"]').addEventListener('click', () => removeRecording(id));
  });
}

function playSaved(id) {
  const recording = recordings.find(item => item.id === id);
  if (!recording) return;
  new Audio(recording.url).play();
}

async function renameRecording(id, name) {
  const cleanName = name.trim();
  if (!cleanName) return;

  const res = await fetch(`/api/reader-recordings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: cleanName })
  });
  if (!res.ok) return;

  const updated = await res.json();
  recordings = recordings.map(item => item.id === id ? updated : item);
  renderRecordingList();
}

async function removeRecording(id) {
  const res = await fetch(`/api/reader-recordings/${id}`, { method: 'DELETE' });
  if (!res.ok) return;

  recordings = recordings.filter(item => item.id !== id);
  renderRecordingList();
  resizeFrameToContent();
}

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}
