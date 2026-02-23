// ============================================
// Soccer Commentator Academy — Main JavaScript
// ============================================

// MOMENTS is now loaded from data.js

// ------------------- STATE -------------------
let activeTournament = 'world-cup';
let activeCategory = 'all';
let activeMomentId = null;
let recordings = [];   // { momentId, id, number, audioUrl, audioDataUrl, timestamp, duration, tags, comments }
let mediaRecorder = null;
let audioChunks = [];
let recordingStartTime = null;
let timerInterval = null;
let recordingCounters = {}; // per-moment recording counter

// ------------------- LOCAL STORAGE -------------------
const STORAGE_KEY = 'soccer_commentator_recordings';
const URL_STORAGE_KEY = 'soccer_commentator_urls';

let summariesCache = {};

async function loadSummariesFromStorage() {
  try {
    const res = await fetch('/api/summaries');
    summariesCache = await res.json() || {};
  } catch (e) { summariesCache = {}; }
}

async function saveSummary(momentId, text) {
  try {
    summariesCache[momentId] = text;
    await fetch('/api/summaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summariesCache)
    });
    showToast('Summary saved! 📝');
  } catch (e) { showToast('Failed to save summary!'); }
}

let urlsCache = {};

async function persistRecordings() {
  try {
    const data = recordings.map(r => ({
      momentId: r.momentId, id: r.id, number: r.number,
      audioDataUrl: r.audioDataUrl || '', timestamp: r.timestamp,
      duration: r.duration, tags: r.tags, comments: r.comments,
    }));
    await fetch('/api/recordings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (e) { console.warn('server save failed:', e); }
}

async function loadRecordingsFromStorage() {
  try {
    const res = await fetch('/api/recordings');
    const stored = await res.json();
    if (!stored || !stored.length) return;
    recordings = stored.map(r => ({ ...r, audioUrl: r.audioDataUrl || '' }));
  } catch (e) { console.warn('server load failed:', e); }
}

async function loadUrlsFromStorage() {
  try {
    const res = await fetch('/api/urls');
    urlsCache = await res.json() || {};
  } catch (e) { urlsCache = {}; }
}

async function saveUrl(momentId, url) {
  try {
    urlsCache[momentId] = url;
    await fetch('/api/urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(urlsCache)
    });
    updateMomentBadges(momentId);
  } catch (e) { }
}

function getSavedUrl(momentId) {
  return urlsCache[momentId] || '';
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ------------------- INIT -------------------

async function init() {
  MOMENTS.sort((a, b) => a.year - b.year);
  await loadUrlsFromStorage();
  await loadSummariesFromStorage();
  await loadRecordingsFromStorage();
  renderMomentsGrid();
  console.log('⚽ Soccer Commentator Academy loaded! Let\'s go! 🎙️');
}

// ------------------- MOMENTS GRID -------------------

function renderMomentsGrid() {
  const grid = document.getElementById('moments-grid');

  const filteredMoments = MOMENTS.filter(m => m.tournament === activeTournament);

  grid.innerHTML = filteredMoments.map(m => {
    const url = getSavedUrl(m.id) || m.defaultUrl;
    const hasVideo = url && !url.includes('REPLACE_ME');
    const hasRecording = recordings.some(r => r.momentId === m.id);

    return `
    <button class="moment-card ${activeMomentId === m.id ? 'active' : ''}"
            data-id="${m.id}" data-category="${m.category}"
            onclick="selectMoment('${m.id}')">
      <div class="moment-header-row">
        <span class="moment-flag">${m.flag}</span>
        <span class="moment-year">${m.year}</span>
      </div>
      <div class="moment-title-row">
        <span class="moment-title">${m.title}</span>
        <span class="moment-badges" id="badges-${m.id}">
          ${hasVideo ? '<span title="Video available">📺</span>' : ''}
          ${hasRecording ? '<span title="Has recordings">🎙️</span>' : ''}
        </span>
      </div>
    </button>
  `}).join('');

  // Re-apply current category filter
  filterMoments(activeCategory);
}

function updateMomentBadges(momentId) {
  const badgesContainer = document.getElementById(`badges-${momentId}`);
  if (!badgesContainer) return;

  const m = MOMENTS.find(moment => moment.id === momentId);
  if (!m) return;

  const url = getSavedUrl(m.id) || m.defaultUrl;
  const hasVideo = url && !url.includes('REPLACE_ME');
  const hasRecording = recordings.some(r => r.momentId === m.id);

  badgesContainer.innerHTML = `
    ${hasVideo ? '<span title="Video available">📺</span>' : ''}
    ${hasRecording ? '<span title="Has recordings">🎙️</span>' : ''}
  `;
}

// ------------------- TABS & FILTERS -------------------

function filterTournaments(tournament) {
  activeTournament = tournament;

  document.querySelectorAll('#tournament-tabs .tournament-tab').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tournament') === tournament);
  });

  // Update header title based on tournament mapping
  const titles = {
    'world-cup': 'Famous World Cup Moments',
    'euro-cup': 'Famous Europe Cup Moments',
    'copa-america': 'Famous Copa America Moments',
    'bundesliga': 'Famous Bundesliga Moments',
    'champions-league': 'Famous Champions League Moments'
  };
  const titleEl = document.querySelector('.section-header h2');
  if (titleEl && titles[tournament]) {
    titleEl.textContent = titles[tournament];
  }

  // Clear expanded panel when switching tabs
  const detail = document.getElementById('moment-detail');
  if (detail) { detail.style.display = 'none'; detail.innerHTML = ''; }
  activeMomentId = null;

  renderMomentsGrid();
}

function filterMoments(category) {
  activeCategory = category;

  document.querySelectorAll('#category-filters .filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === category);
  });

  document.querySelectorAll('.moment-card').forEach(card => {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.style.display = '';
      card.classList.add('filter-animate');
      setTimeout(() => card.classList.remove('filter-animate'), 400);
    } else {
      card.style.display = 'none';
    }
  });
}

// ------------------- SELECT MOMENT -------------------

function selectMoment(momentId) {
  const moment = MOMENTS.find(m => m.id === momentId);
  if (!moment) return;

  // Toggle: clicking same card closes it
  if (activeMomentId === momentId) {
    closeMomentDetail();
    return;
  }

  activeMomentId = momentId;

  // Update active card styling
  document.querySelectorAll('.moment-card').forEach(c => c.classList.remove('active'));
  const activeCard = document.querySelector(`.moment-card[data-id="${momentId}"]`);
  if (activeCard) activeCard.classList.add('active');

  renderMomentDetail(moment);

  // Scroll to detail panel
  setTimeout(() => {
    document.getElementById('moment-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function closeMomentDetail() {
  activeMomentId = null;
  document.querySelectorAll('.moment-card').forEach(c => c.classList.remove('active'));
  const detail = document.getElementById('moment-detail');
  detail.style.display = 'none';
  detail.innerHTML = '';
  // Stop any recording
  stopRecording();
}

// ------------------- RENDER DETAIL PANEL -------------------

function renderMomentDetail(moment) {
  const detail = document.getElementById('moment-detail');
  const savedUrl = getSavedUrl(moment.id) || moment.defaultUrl;
  const momentRecordings = recordings.filter(r => r.momentId === moment.id);

  const scriptHTML = moment.script.map(s =>
    `<p class="commentary-line"><span class="timestamp-badge">${s.time}</span> <em>${escapeHtml(s.line)}</em></p>`
  ).join('');

  const tipsHTML = moment.tips.map(t => `<li>${t}</li>`).join('');

  const recordingsHTML = momentRecordings.length > 0
    ? momentRecordings.map(r => renderRecordingCard(r)).join('')
    : '<p class="empty-message">No recordings yet! Hit record and show us your best commentary! 🎤</p>';

  detail.innerHTML = `
    <div class="detail-header">
      <div class="detail-title-row">
        <span class="detail-flag">${moment.flag}</span>
        <h3 class="detail-title">${moment.title} <span class="detail-year">${moment.year}</span></h3>
      </div>
      <button class="detail-close" onclick="closeMomentDetail()" title="Close">✕</button>
    </div>

    <!-- 1. VIDEO SECTION -->
    <div class="detail-section">
      <h4 class="detail-section-title">📺 Watch the Moment</h4>
      <div class="url-input-group">
        <div class="input-row">
          <input type="url" class="url-input" id="moment-url-input" value="${escapeHtml(savedUrl)}"
                 placeholder="Paste YouTube link here..." autocomplete="off"
                 onkeydown="if(event.key==='Enter') playMomentVideo('${moment.id}')" />
          <button class="btn btn-primary" onclick="playMomentVideo('${moment.id}')">▶️ Play!</button>
        </div>
      </div>
      <div class="video-container" id="video-container-${moment.id}">
        <div class="video-placeholder" id="placeholder-${moment.id}">
          <span class="placeholder-icon">🎬</span>
          <p>Paste a YouTube link above and press Play!</p>
        </div>
        <iframe id="player-${moment.id}" class="youtube-iframe hidden" frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen></iframe>
      </div>
    </div>

    <div class="detail-section">
      <h4 class="detail-section-title">📝 Moment Summary</h4>
      <textarea id="summary-${moment.id}" class="summary-input" rows="3" placeholder="Write your own summary of this moment here..." onchange="saveSummary('${moment.id}', this.value)">${escapeHtml(summariesCache[moment.id] || '')}</textarea>
    </div>

    <!-- 2. SCRIPT SECTION -->
    <div class="detail-section">
      <button class="script-toggle" id="script-toggle-${moment.id}" onclick="toggleDetailScript('${moment.id}')" aria-expanded="false">
        <span class="script-toggle-icon">📝</span>
        <span class="script-toggle-text">Sample Commentary Script</span>
        <span class="toggle-arrow">▼</span>
      </button>
      <div class="script-content" id="script-content-${moment.id}">
        <div class="script-text">
          ${scriptHTML}
          <div class="script-tips">
            <h4>💡 Commentary Tips:</h4>
            <ul>${tipsHTML}</ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. RECORDER SECTION -->
    <div class="detail-section">
      <h4 class="detail-section-title">🎙️ Record Your Commentary</h4>
      <div class="recorder-panel">
        <div class="recorder-display">
          <div class="rec-indicator" id="rec-indicator">
            <span class="rec-dot"></span>
            <span class="rec-label" id="rec-label">Ready to Record</span>
          </div>
          <div class="rec-timer" id="rec-timer">00:00</div>
        </div>
        <div class="recorder-buttons">
          <button class="btn btn-record" id="btn-record" onclick="toggleRecording()">
            <span class="btn-icon">🔴</span>
            <span id="record-btn-text">Start Recording</span>
          </button>
          <button class="btn btn-stop" id="btn-stop" onclick="stopRecording()" disabled>
            <span class="btn-icon">⏹️</span> Stop
          </button>
        </div>
      </div>
      <div class="recordings-list">
        <h4 class="recordings-title">🎧 Your Recordings for this Moment</h4>
        <div id="recordings-container">${recordingsHTML}</div>
      </div>
    </div>
  `;

  detail.style.display = 'block';

  // Auto-embed if URL exists and isn't REPLACE_ME
  if (savedUrl && !savedUrl.includes('REPLACE_ME')) {
    embedVideoInMoment(moment.id, savedUrl);
  }
}

// ------------------- VIDEO -------------------

function extractVideoId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function playMomentVideo(momentId) {
  const input = document.getElementById('moment-url-input');
  const url = input.value.trim();
  if (!url) { showToast('Please paste a YouTube link first! 📋'); return; }
  saveUrl(momentId, url);
  embedVideoInMoment(momentId, url);
}

function embedVideoInMoment(momentId, url) {
  const videoId = extractVideoId(url);
  if (!videoId) { showToast("Hmm, that doesn't look like a YouTube link. Try again! 🤔"); return; }

  const iframe = document.getElementById(`player-${momentId}`);
  const placeholder = document.getElementById(`placeholder-${momentId}`);
  if (!iframe || !placeholder) return;

  iframe.src = `https://www.youtube.com/embed/${videoId}?rel=0`;
  iframe.classList.remove('hidden');
  placeholder.classList.add('hidden');
}

// ------------------- SCRIPT TOGGLE -------------------

function toggleDetailScript(momentId) {
  const content = document.getElementById(`script-content-${momentId}`);
  const toggle = document.getElementById(`script-toggle-${momentId}`);
  if (!content || !toggle) return;
  const isOpen = content.classList.contains('open');
  if (isOpen) {
    content.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  } else {
    content.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
  }
}

// ------------------- VOICE RECORDER -------------------

async function toggleRecording() {
  if (!activeMomentId) { showToast('Select a moment first! ⚽'); return; }
  if (mediaRecorder && mediaRecorder.state === 'recording') { stopRecording(); return; }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(blob);
      const audioDataUrl = await blobToDataUrl(blob);
      saveRecording(audioUrl, audioDataUrl);
      stream.getTracks().forEach(t => t.stop());
    };

    mediaRecorder.start();
    recordingStartTime = Date.now();
    startTimer();
    updateRecordingUI(true);
  } catch (err) {
    showToast('Oops! We need your microphone permission to record. 🎙️');
    console.error('Mic error:', err);
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    stopTimer();
    updateRecordingUI(false);
  }
}

function updateRecordingUI(isRecording) {
  const indicator = document.getElementById('rec-indicator');
  const label = document.getElementById('rec-label');
  const btnRecord = document.getElementById('btn-record');
  const btnStop = document.getElementById('btn-stop');
  const btnText = document.getElementById('record-btn-text');
  if (!indicator) return;

  if (isRecording) {
    indicator.classList.add('recording');
    label.textContent = '🔴 Recording...';
    btnRecord.classList.add('recording');
    btnText.textContent = 'Recording...';
    btnStop.disabled = false;
  } else {
    indicator.classList.remove('recording');
    label.textContent = 'Ready to Record';
    btnRecord.classList.remove('recording');
    btnText.textContent = 'Start Recording';
    btnStop.disabled = true;
  }
}

function startTimer() {
  const timerEl = document.getElementById('rec-timer');
  if (!timerEl) return;
  timerInterval = setInterval(() => {
    const elapsed = Date.now() - recordingStartTime;
    const m = Math.floor(elapsed / 60000);
    const s = Math.floor((elapsed % 60000) / 1000);
    timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, 200);
}

function stopTimer() { clearInterval(timerInterval); timerInterval = null; }

// ------------------- RECORDINGS -------------------

function saveRecording(audioUrl, audioDataUrl) {
  if (!activeMomentId) return;
  if (!recordingCounters[activeMomentId]) recordingCounters[activeMomentId] = 0;
  recordingCounters[activeMomentId]++;

  const elapsed = Date.now() - recordingStartTime;
  const m = Math.floor(elapsed / 60000);
  const s = Math.floor((elapsed % 60000) / 1000);

  const recording = {
    momentId: activeMomentId,
    id: `rec-${Date.now()}`,
    number: recordingCounters[activeMomentId],
    audioUrl, audioDataUrl: audioDataUrl || '',
    timestamp: new Date().toLocaleString(),
    duration: `${m}m ${s}s`,
    tags: [], comments: [],
  };

  recordings.push(recording);
  persistRecordings();
  refreshRecordingsList();
  updateMomentBadges(activeMomentId);
  showToast('Recording saved! 🎉');
  const timer = document.getElementById('rec-timer');
  if (timer) timer.textContent = '00:00';
}

function refreshRecordingsList() {
  if (!activeMomentId) return;
  const container = document.getElementById('recordings-container');
  if (!container) return;
  const momentRecs = recordings.filter(r => r.momentId === activeMomentId);
  container.innerHTML = momentRecs.length > 0
    ? momentRecs.map(r => renderRecordingCard(r)).join('')
    : '<p class="empty-message">No recordings yet! Hit record and show us your best commentary! 🎤</p>';
}

function renderRecordingCard(rec) {
  const tagsHTML = rec.tags.map((tag, i) => `
    <span class="tag">${escapeHtml(tag)}
      <button class="tag-remove" onclick="removeTag('${rec.id}', ${i})">×</button>
    </span>
  `).join('');

  const commentsHTML = rec.comments.map((c, i) => `
    <div class="comment-item">
      <span class="comment-time">${c.time}</span>
      <span class="comment-text" id="ct-${rec.id}-${i}">${escapeHtml(c.text)}</span>
      <div class="comment-actions">
        <button class="comment-btn" onclick="editComment('${rec.id}', ${i})" title="Edit">✏️</button>
        <button class="comment-btn" onclick="deleteComment('${rec.id}', ${i})" title="Delete">🗑️</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="recording-card" id="card-${rec.id}">
      <div class="recording-header">
        <div class="recording-meta">
          <span class="recording-number">${rec.number}</span>
          <span class="recording-timestamp">📅 ${rec.timestamp}</span>
          <span class="recording-duration">⏱️ ${rec.duration}</span>
        </div>
        <button class="recording-delete" onclick="deleteRecording('${rec.id}')" title="Delete">🗑️</button>
      </div>
      <div class="recording-audio">
        <audio controls src="${rec.audioUrl || rec.audioDataUrl}"></audio>
      </div>
      <button class="btn-download" onclick="downloadRecording('${rec.id}')" id="dl-${rec.id}">
        <span class="btn-download-icon">💾</span>
        <span>Save to My Computer</span>
      </button>
      <div class="tags-section">
        <div class="tags-label">🏷️ Tags:</div>
        <div class="tags-container">${tagsHTML}</div>
        <div class="tag-input-row">
          <input type="text" class="tag-input" id="ti-${rec.id}" placeholder="Add a tag..." maxlength="30"
                 onkeydown="if(event.key==='Enter') addTag('${rec.id}')" />
          <button class="tag-add-btn" onclick="addTag('${rec.id}')">+ Add</button>
        </div>
        <div class="quick-tags">
          <button class="quick-tag-btn" onclick="addQuickTag('${rec.id}', '⚽ Goal')">⚽ Goal</button>
          <button class="quick-tag-btn" onclick="addQuickTag('${rec.id}', '🎭 Exciting')">🎭 Exciting</button>
          <button class="quick-tag-btn" onclick="addQuickTag('${rec.id}', '😄 Funny')">😄 Funny</button>
          <button class="quick-tag-btn" onclick="addQuickTag('${rec.id}', '⭐ Best')">⭐ Best</button>
          <button class="quick-tag-btn" onclick="addQuickTag('${rec.id}', '🔄 Practice')">🔄 Practice</button>
        </div>
      </div>
      <div class="comments-section">
        <div class="comments-label">💬 Your Notes:</div>
        <div id="cl-${rec.id}">${commentsHTML || '<p style="color:#b2bec3;font-size:0.85rem;">No notes yet.</p>'}</div>
        <div class="comment-input-row">
          <input type="text" class="comment-input" id="ci-${rec.id}" placeholder="Write a note..."
                 maxlength="300" onkeydown="if(event.key==='Enter') addComment('${rec.id}')" />
          <button class="comment-add-btn" onclick="addComment('${rec.id}')">💬 Add Note</button>
        </div>
      </div>
    </div>
  `;
}

// ------------------- TAGS -------------------

function addTag(recId) {
  const input = document.getElementById(`ti-${recId}`);
  const v = input.value.trim(); if (!v) return;
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  if (rec.tags.some(t => t.toLowerCase() === v.toLowerCase())) { showToast('Tag already exists! 🏷️'); input.value = ''; return; }
  rec.tags.push(v); input.value = ''; persistRecordings(); refreshRecordingsList();
}

function addQuickTag(recId, tag) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  if (rec.tags.some(t => t.toLowerCase() === tag.toLowerCase())) { showToast('Tag already exists! 🏷️'); return; }
  rec.tags.push(tag); persistRecordings(); refreshRecordingsList();
}

function removeTag(recId, i) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  rec.tags.splice(i, 1); persistRecordings(); refreshRecordingsList();
}

// ------------------- COMMENTS -------------------

function addComment(recId) {
  const input = document.getElementById(`ci-${recId}`);
  const v = input.value.trim(); if (!v) return;
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  rec.comments.push({ text: v, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  input.value = ''; persistRecordings(); refreshRecordingsList();
}

function editComment(recId, i) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  const el = document.getElementById(`ct-${recId}-${i}`); if (!el) return;
  const ta = document.createElement('textarea');
  ta.className = 'comment-text-edit'; ta.value = rec.comments[i].text; ta.maxLength = 300;
  el.replaceWith(ta); ta.focus();
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveComment(recId, i); }
    if (e.key === 'Escape') refreshRecordingsList();
  });
}

function saveComment(recId, i) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  const ta = document.querySelector('.comment-text-edit'); if (!ta) return;
  const v = ta.value.trim(); if (!v) { showToast("Comment can't be empty! ✍️"); return; }
  rec.comments[i].text = v;
  rec.comments[i].time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (edited)';
  persistRecordings(); refreshRecordingsList();
}

function deleteComment(recId, i) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  rec.comments.splice(i, 1); persistRecordings(); refreshRecordingsList();
}

// ------------------- DELETE RECORDING -------------------

function deleteRecording(recId) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  if (rec.audioUrl) URL.revokeObjectURL(rec.audioUrl);
  recordings = recordings.filter(r => r.id !== recId);
  persistRecordings();
  refreshRecordingsList();
  updateMomentBadges(rec.momentId);
  showToast('Recording deleted! 🗑️');
}

// ------------------- DOWNLOAD -------------------

function dataUrlToArrayBuffer(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function convertToWav(audioDataUrl) {
  try {
    const ab = dataUrlToArrayBuffer(audioDataUrl);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(ab);
    const wav = audioBufferToWav(buf);
    ctx.close();
    return wav;
  } catch (e) { console.warn('WAV conversion failed:', e); return null; }
}

function audioBufferToWav(buffer) {
  const ch = buffer.numberOfChannels, sr = buffer.sampleRate, bd = 16;
  let data;
  if (ch === 1) { data = buffer.getChannelData(0); }
  else {
    data = new Float32Array(buffer.length * ch);
    for (let i = 0; i < buffer.length; i++)
      for (let c = 0; c < ch; c++) data[i * ch + c] = buffer.getChannelData(c)[i];
  }
  const dl = data.length * 2, hl = 44, tl = hl + dl;
  const buf = new ArrayBuffer(tl), v = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, tl - 8, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true);
  v.setUint16(32, ch * 2, true); v.setUint16(34, bd, true);
  ws(36, 'data'); v.setUint32(40, dl, true);
  let off = 44;
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(-1, Math.min(1, data[i]));
    v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true); off += 2;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const match = parts[0].match(/:(.*?);/);
  const mime = match ? match[1] : 'audio/webm';
  const bin = atob(parts[1]);
  const ab = new ArrayBuffer(bin.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < bin.length; i++) ia[i] = bin.charCodeAt(i);
  return new Blob([ab], { type: mime });
}

async function saveFile(blob, filename, mimeType) {
  if (window.showSaveFilePicker) {
    try {
      const ext = filename.split('.').pop();
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'Audio File', accept: { [mimeType]: ['.' + ext] } }],
      });
      const w = await handle.createWritable();
      await w.write(blob); await w.close();
      showToast('Commentary saved successfully!'); return;
    } catch (e) { if (e.name === 'AbortError') throw e; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.style.display = 'none';
  document.body.appendChild(a); a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 5000);
  showToast('Commentary saved!');
}

async function downloadRecording(recId) {
  const rec = recordings.find(r => r.id === recId); if (!rec) return;
  const src = rec.audioDataUrl || rec.audioUrl;
  if (!src) { showToast('No audio data!'); return; }
  const btn = document.getElementById(`dl-${recId}`);
  if (btn) { btn.disabled = true; btn.querySelector('span:last-child').textContent = 'Converting...'; }
  try {
    const wav = await convertToWav(src);
    if (wav) await saveFile(wav, `My_Commentary_${rec.number}.wav`, 'audio/wav');
    else { const b = dataUrlToBlob(src); await saveFile(b, `My_Commentary_${rec.number}.webm`, 'audio/webm'); }
  } catch (e) {
    if (e.name !== 'AbortError') { const b = dataUrlToBlob(src); await saveFile(b, `My_Commentary_${rec.number}.webm`, 'audio/webm'); }
    else showToast('Download cancelled.');
  } finally {
    if (btn) { btn.disabled = false; btn.querySelector('span:last-child').textContent = 'Save to My Computer'; }
  }
}

// ------------------- TOAST -------------------

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 2800);
}

// ------------------- UTILITY -------------------

function escapeHtml(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

// ------------------- GO! -------------------
init();
