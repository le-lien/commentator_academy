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

// ------------------- STADIUM NOISE STATE -------------------
let stadiumAudioCtx = null;
let stadiumNoiseEnabled = true;
let stadiumNoiseVolume = 0.18; // default volume (0-1)
let stadiumMasterGain = null;
let stadiumNodesCleanup = null; // function to stop all stadium nodes
const STADIUM_STORAGE_KEY = 'soccer_commentator_stadium';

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
  // Clean up YT player
  stopTeleprompter();
  if (ytPlayer) { ytPlayer.destroy(); ytPlayer = null; }
  currentTeleprompterMomentId = null;
  detail.style.display = 'none';
  detail.innerHTML = '';
  // Stop any recording
  stopRecording();
  stopPreviewStadium();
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
                 placeholder="Paste YouTube or FIFA link here..." autocomplete="off"
                 onkeydown="if(event.key==='Enter') playMomentVideo('${moment.id}')" />
          <button class="btn btn-primary" onclick="playMomentVideo('${moment.id}')">▶️ Play!</button>
        </div>
        <div class="input-row" style="margin-top: 8px;">
          <label class="btn btn-upload" for="clip-upload-${moment.id}">
            📁 Upload My Clip
            <input type="file" id="clip-upload-${moment.id}" accept="video/*" hidden
                   onchange="uploadClip('${moment.id}', this)" />
          </label>
          <span class="clip-status" id="clip-status-${moment.id}"></span>
        </div>
      </div>
      <div class="video-container" id="video-container-${moment.id}">
        <button class="btn-overlay-toggle hidden" id="overlay-toggle-${moment.id}" onclick="toggleVideoOverlay('${moment.id}')" title="Toggle Teleprompter">📝 Teleprompter</button>
        <div class="video-script-overlay hidden" id="video-overlay-${moment.id}">
          ${moment.script.map((s, i) =>
    `<p class="teleprompter-line" data-time="${s.time}" id="tl-${moment.id}-${i}">
              <span class="timestamp-badge">${s.time}</span> <em>${escapeHtml(s.line)}</em>
            </p>`
  ).join('')}
        </div>
        <div class="video-placeholder" id="placeholder-${moment.id}">
          <span class="placeholder-icon">🎬</span>
          <p>Paste a YouTube or FIFA link above, or upload your clip!</p>
        </div>
        <video id="local-player-${moment.id}" class="local-video hidden" controls></video>
        <div id="yt-player-${moment.id}" class="yt-player-div hidden"></div>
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
        <div class="stadium-noise-controls">
          <div class="stadium-toggle-row">
            <label class="stadium-toggle-label" for="stadium-noise-toggle">
              <span class="stadium-icon">🏟️</span> Stadium Atmosphere
            </label>
            <button class="stadium-toggle-btn ${stadiumNoiseEnabled ? 'active' : ''}" id="stadium-noise-toggle" onclick="toggleStadiumNoise()" title="Toggle stadium background noise">
              ${stadiumNoiseEnabled ? '🔊 ON' : '🔇 OFF'}
            </button>
          </div>
          <div class="stadium-volume-row" id="stadium-volume-row" style="${stadiumNoiseEnabled ? '' : 'opacity:0.4;pointer-events:none;'}">
            <span class="volume-label-icon">🔉</span>
            <input type="range" class="stadium-volume-slider" id="stadium-volume-slider" min="0" max="100" value="${Math.round(stadiumNoiseVolume * 100)}" oninput="setStadiumVolume(this.value)" />
            <span class="volume-label-icon">🔊</span>
            <span class="volume-pct" id="stadium-volume-pct">${Math.round(stadiumNoiseVolume * 100)}%</span>
          </div>
          <div class="stadium-preview-row">
            <button class="btn btn-preview" id="btn-preview-stadium" onclick="previewStadiumNoise()">👂 Preview</button>
            <span class="stadium-desc">Crowd cheers · Whistles · Drums · Vuvuzela</span>
          </div>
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

    <div class="detail-section">
      <button class="script-toggle" id="summary-toggle-${moment.id}" onclick="toggleDetailSummary('${moment.id}')" aria-expanded="false">
        <span class="script-toggle-icon">📝</span>
        <span class="script-toggle-text">Moment Summary</span>
        <span class="toggle-arrow">▼</span>
      </button>
      <div class="script-content" id="summary-content-${moment.id}">
        <div class="script-text">
          <textarea id="summary-${moment.id}" class="summary-input" rows="3" placeholder="Write your own summary of this moment here..." onchange="saveSummary('${moment.id}', this.value)">${escapeHtml(summariesCache[moment.id] || '')}</textarea>
        </div>
      </div>
    </div>
  `;

  detail.style.display = 'block';

  // Auto-embed if URL exists and isn't REPLACE_ME
  if (savedUrl && !savedUrl.includes('REPLACE_ME')) {
    embedVideoInMoment(moment.id, savedUrl);
  }

  // Check if a local clip was previously uploaded
  checkExistingClip(moment.id);
}

// ------------------- VIDEO -------------------

function extractVideoInfo(url) {
  if (!url) return null;
  // Check FIFA
  const fifaMatch = url.match(/fifa\.com.*?\/(?:watch|content\/.*|fifaplus\/[a-z]{2}\/watch)\/([a-zA-Z0-9-]+)/);
  if (fifaMatch) {
    return { type: 'fifa', id: fifaMatch[1] };
  }
  // Check YouTube
  const ytPatterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of ytPatterns) {
    const m = url.match(p);
    if (m) return { type: 'youtube', id: m[1] };
  }
  return null;
}

function playMomentVideo(momentId) {
  const input = document.getElementById('moment-url-input');
  const url = input.value.trim();
  if (!url) { showToast('Please paste a YouTube or FIFA link first! 📋'); return; }
  saveUrl(momentId, url);
  embedVideoInMoment(momentId, url);
}

let ytPlayer = null;
let teleprompterInterval = null;
let currentTeleprompterMomentId = null;

function parseTimeToSeconds(timeStr) {
  const parts = timeStr.split(':');
  if (parts.length === 2) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (parts.length === 3) return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
  return 0;
}

function embedVideoInMoment(momentId, url) {
  const info = extractVideoInfo(url);
  if (!info) { showToast("Hmm, that doesn't look like a valid video link. Try again! 🤔"); return; }

  const placeholder = document.getElementById(`placeholder-${momentId}`);
  const playerDiv = document.getElementById(`yt-player-${momentId}`);
  const overlayBtn = document.getElementById(`overlay-toggle-${momentId}`);

  if (!placeholder || !playerDiv) return;

  placeholder.classList.add('hidden');
  playerDiv.classList.remove('hidden');

  // Clean up previous player
  if (ytPlayer) {
    stopTeleprompter();
    if (typeof ytPlayer.destroy === 'function') {
      ytPlayer.destroy();
    }
    ytPlayer = null;
  }
  playerDiv.innerHTML = ''; // Clear any existing FIFA iframe

  currentTeleprompterMomentId = momentId;

  if (info.type === 'youtube') {
    if (typeof YT !== 'undefined' && YT.Player) {
      createYTPlayer(momentId, info.id, playerDiv, overlayBtn);
    } else {
      // YT API not ready yet, wait for it
      window.onYouTubeIframeAPIReady = () => {
        createYTPlayer(momentId, info.id, playerDiv, overlayBtn);
      };
    }
  } else if (info.type === 'fifa') {
    const iframe = document.createElement('iframe');
    // Using simple watch URL as embed
    iframe.src = `https://www.fifa.com/en/watch/${info.id}`;
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.frameBorder = '0';
    iframe.allowFullscreen = true;
    iframe.className = 'youtube-iframe'; // Re-use styling
    playerDiv.appendChild(iframe);

    if (overlayBtn) overlayBtn.classList.remove('hidden');
    stopTeleprompter(); // No auto-scroll for FIFA yet
  }
}

function createYTPlayer(momentId, videoId, playerDiv, overlayBtn) {
  ytPlayer = new YT.Player(playerDiv.id, {
    videoId: videoId,
    width: '100%',
    height: '100%',
    playerVars: { rel: 0, modestbranding: 1 },
    events: {
      onReady: () => {
        if (overlayBtn) overlayBtn.classList.remove('hidden');
        startTeleprompter(momentId);
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          startTeleprompter(momentId);
        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
          stopTeleprompter();
        }
      }
    }
  });
}

function startTeleprompter(momentId) {
  stopTeleprompter();
  teleprompterInterval = setInterval(() => {
    if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
    const currentTime = ytPlayer.getCurrentTime();
    updateTeleprompterHighlight(momentId, currentTime);
  }, 250);
}

function stopTeleprompter() {
  if (teleprompterInterval) {
    clearInterval(teleprompterInterval);
    teleprompterInterval = null;
  }
}

function updateTeleprompterHighlight(momentId, currentTime) {
  const moment = MOMENTS.find(m => m.id === momentId);
  if (!moment) return;

  let activeIndex = -1;
  for (let i = moment.script.length - 1; i >= 0; i--) {
    const lineTime = parseTimeToSeconds(moment.script[i].time);
    if (currentTime >= lineTime) {
      activeIndex = i;
      break;
    }
  }

  moment.script.forEach((s, i) => {
    const el = document.getElementById(`tl-${momentId}-${i}`);
    if (!el) return;
    if (i === activeIndex) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
}

function toggleVideoOverlay(momentId) {
  const overlay = document.getElementById(`video-overlay-${momentId}`);
  const btn = document.getElementById(`overlay-toggle-${momentId}`);
  if (!overlay || !btn) return;

  const isHidden = overlay.classList.contains('hidden');
  if (isHidden) {
    overlay.classList.remove('hidden');
    btn.innerHTML = '📝 Hide';
  } else {
    overlay.classList.add('hidden');
    btn.innerHTML = '📝 Teleprompter';
  }
}

// ------------------- LOCAL CLIP UPLOAD -------------------

let localVideoElement = null;

async function uploadClip(momentId, inputEl) {
  const file = inputEl.files[0];
  if (!file) return;

  const status = document.getElementById(`clip-status-${momentId}`);
  if (status) status.textContent = '⏳ Uploading...';

  const formData = new FormData();
  formData.append('clip', file);

  try {
    const res = await fetch(`/api/clips/${momentId}`, { method: 'POST', body: formData });
    const data = await res.json();
    if (data.success && data.url) {
      if (status) status.textContent = '✅ Uploaded!';
      playLocalClip(momentId, data.url);
    } else {
      if (status) status.textContent = '❌ Upload failed';
    }
  } catch (e) {
    console.error('Upload error:', e);
    if (status) status.textContent = '❌ Upload failed';
  }

  // Reset file input
  inputEl.value = '';
}

function playLocalClip(momentId, clipUrl) {
  const placeholder = document.getElementById(`placeholder-${momentId}`);
  const ytDiv = document.getElementById(`yt-player-${momentId}`);
  const localVideo = document.getElementById(`local-player-${momentId}`);
  const overlayBtn = document.getElementById(`overlay-toggle-${momentId}`);

  if (!localVideo) return;

  // Hide YT player and placeholder
  if (placeholder) placeholder.classList.add('hidden');
  if (ytDiv) {
    ytDiv.classList.add('hidden');
    ytDiv.innerHTML = ''; // Clear iframe
  }
  if (ytPlayer) { stopTeleprompter(); ytPlayer.destroy(); ytPlayer = null; }

  // Show local video
  localVideo.src = clipUrl;
  localVideo.classList.remove('hidden');
  localVideoElement = localVideo;

  if (overlayBtn) overlayBtn.classList.remove('hidden');

  // Set up teleprompter for local video
  currentTeleprompterMomentId = momentId;

  localVideo.addEventListener('play', () => startLocalTeleprompter(momentId));
  localVideo.addEventListener('pause', () => stopTeleprompter());
  localVideo.addEventListener('ended', () => stopTeleprompter());
  localVideo.addEventListener('seeked', () => {
    if (!localVideo.paused) startLocalTeleprompter(momentId);
  });
}

function startLocalTeleprompter(momentId) {
  stopTeleprompter();
  teleprompterInterval = setInterval(() => {
    if (!localVideoElement) return;
    const currentTime = localVideoElement.currentTime;
    updateTeleprompterHighlight(momentId, currentTime);
  }, 250);
}

async function checkExistingClip(momentId) {
  try {
    const res = await fetch(`/api/clips/${momentId}`);
    const data = await res.json();
    if (data.url) {
      const status = document.getElementById(`clip-status-${momentId}`);
      if (status) status.innerHTML = `📎 <a href="${data.url}" target="_blank" style="color: var(--color-pitch-green); font-weight:700;">Clip saved</a> — <button class="clip-play-btn" onclick="playLocalClip('${momentId}', '${data.url}')">▶️ Play Clip</button>`;
    }
  } catch (e) { /* no clip */ }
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

function toggleDetailSummary(momentId) {
  const content = document.getElementById(`summary-content-${momentId}`);
  const toggle = document.getElementById(`summary-toggle-${momentId}`);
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
    const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];

    // Set up AudioContext to mix mic + stadium noise
    stadiumAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const dest = stadiumAudioCtx.createMediaStreamDestination();

    // Mic source → destination
    const micSource = stadiumAudioCtx.createMediaStreamSource(micStream);
    micSource.connect(dest);

    // Stadium noise → destination (if enabled)
    if (stadiumNoiseEnabled) {
      stadiumMasterGain = stadiumAudioCtx.createGain();
      stadiumMasterGain.gain.value = stadiumNoiseVolume;
      stadiumNodesCleanup = createStadiumNoise(stadiumAudioCtx, stadiumMasterGain);
      stadiumMasterGain.connect(dest);
    }

    mediaRecorder = new MediaRecorder(dest.stream);

    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunks, { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(blob);
      const audioDataUrl = await blobToDataUrl(blob);
      saveRecording(audioUrl, audioDataUrl);
      micStream.getTracks().forEach(t => t.stop());
      cleanupStadiumNoise();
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

// ------------------- STADIUM NOISE ENGINE -------------------

function loadStadiumPrefs() {
  try {
    const raw = localStorage.getItem(STADIUM_STORAGE_KEY);
    if (raw) {
      const prefs = JSON.parse(raw);
      stadiumNoiseEnabled = prefs.enabled !== undefined ? prefs.enabled : true;
      stadiumNoiseVolume = prefs.volume !== undefined ? prefs.volume : 0.18;
    }
  } catch (e) { /* ignore */ }
}

function saveStadiumPrefs() {
  localStorage.setItem(STADIUM_STORAGE_KEY, JSON.stringify({ enabled: stadiumNoiseEnabled, volume: stadiumNoiseVolume }));
}

function toggleStadiumNoise() {
  stadiumNoiseEnabled = !stadiumNoiseEnabled;
  saveStadiumPrefs();
  const btn = document.getElementById('stadium-noise-toggle');
  const volRow = document.getElementById('stadium-volume-row');
  if (btn) {
    btn.textContent = stadiumNoiseEnabled ? '🔊 ON' : '🔇 OFF';
    btn.classList.toggle('active', stadiumNoiseEnabled);
  }
  if (volRow) {
    volRow.style.opacity = stadiumNoiseEnabled ? '' : '0.4';
    volRow.style.pointerEvents = stadiumNoiseEnabled ? '' : 'none';
  }
}

function setStadiumVolume(val) {
  stadiumNoiseVolume = parseInt(val) / 100;
  saveStadiumPrefs();
  const pct = document.getElementById('stadium-volume-pct');
  if (pct) pct.textContent = val + '%';
  // Live-update gain if recording
  if (stadiumMasterGain) stadiumMasterGain.gain.value = stadiumNoiseVolume;
  // Live-update preview gain
  if (previewGainNode) previewGainNode.gain.value = stadiumNoiseVolume;
}

let previewCtx = null;
let previewCleanup = null;
let previewGainNode = null;

function previewStadiumNoise() {
  // If already previewing, stop
  if (previewCtx) {
    stopPreviewStadium();
    return;
  }
  previewCtx = new (window.AudioContext || window.webkitAudioContext)();
  previewGainNode = previewCtx.createGain();
  previewGainNode.gain.value = stadiumNoiseVolume;
  previewCleanup = createStadiumNoise(previewCtx, previewGainNode);
  previewGainNode.connect(previewCtx.destination);

  const btn = document.getElementById('btn-preview-stadium');
  if (btn) btn.textContent = '⏹️ Stop Preview';

  // Auto-stop after 8 seconds
  setTimeout(() => { if (previewCtx) stopPreviewStadium(); }, 8000);
}

function stopPreviewStadium() {
  if (previewCleanup) { previewCleanup(); previewCleanup = null; }
  if (previewCtx) { previewCtx.close().catch(() => { }); previewCtx = null; }
  previewGainNode = null;
  const btn = document.getElementById('btn-preview-stadium');
  if (btn) btn.textContent = '👂 Preview';
}

function cleanupStadiumNoise() {
  if (stadiumNodesCleanup) { stadiumNodesCleanup(); stadiumNodesCleanup = null; }
  if (stadiumAudioCtx) { stadiumAudioCtx.close().catch(() => { }); stadiumAudioCtx = null; }
  stadiumMasterGain = null;
}

/**
 * Creates the full stadium ambience graph:
 *  - Crowd rumble (filtered noise)
 *  - Random whistles
 *  - Drum beats
 *  - Vuvuzela drones
 *  - Crowd cheer bursts
 * All connect to `outputNode`. Returns a cleanup function.
 */
function createStadiumNoise(ctx, outputNode) {
  const allNodes = [];
  const allTimers = [];

  // --- 1. CROWD RUMBLE (filtered noise) ---
  const bufferSize = 2 * ctx.sampleRate; // 2 seconds of noise
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  // Brown noise (integrated white noise) for deep rumble
  let last = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    noiseData[i] = last * 3.5;
  }

  const crowdSource = ctx.createBufferSource();
  crowdSource.buffer = noiseBuffer;
  crowdSource.loop = true;

  const crowdFilter = ctx.createBiquadFilter();
  crowdFilter.type = 'bandpass';
  crowdFilter.frequency.value = 400;
  crowdFilter.Q.value = 0.5;

  const crowdGain = ctx.createGain();
  crowdGain.gain.value = 0.6;

  crowdSource.connect(crowdFilter);
  crowdFilter.connect(crowdGain);
  crowdGain.connect(outputNode);
  crowdSource.start();
  allNodes.push(crowdSource);

  // --- 2. HIGH CROWD MURMUR (higher frequency chatter) ---
  const murmurBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const murmurData = murmurBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    murmurData[i] = (Math.random() * 2 - 1) * 0.3;
  }
  const murmurSource = ctx.createBufferSource();
  murmurSource.buffer = murmurBuffer;
  murmurSource.loop = true;
  const murmurFilter = ctx.createBiquadFilter();
  murmurFilter.type = 'bandpass';
  murmurFilter.frequency.value = 1800;
  murmurFilter.Q.value = 0.8;
  const murmurGain = ctx.createGain();
  murmurGain.gain.value = 0.25; // Increased from 0.15
  murmurSource.connect(murmurFilter);
  murmurFilter.connect(murmurGain);
  murmurGain.connect(outputNode);
  murmurSource.start();
  allNodes.push(murmurSource);

  // --- 3. CROWD SWELL (slow volume modulation) ---
  const swellLfo = ctx.createOscillator();
  swellLfo.frequency.value = 0.15; // slow swell
  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.15;
  swellLfo.connect(swellGain);
  swellGain.connect(crowdGain.gain);
  swellLfo.start();
  allNodes.push(swellLfo);

  // --- 4. RANDOM WHISTLES ---
  function playWhistle() {
    try {
      // Play a short burst (1 to 3 pips)
      const pips = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < pips; i++) {
        setTimeout(() => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 2800 + Math.random() * 1400; // random pitch
          g.gain.setValueAtTime(0, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.05); // Increased from 0.12
          g.gain.setValueAtTime(0.25, ctx.currentTime + 0.15 + Math.random() * 0.1);
          g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3 + Math.random() * 0.2);
          osc.connect(g);
          g.connect(outputNode);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.6);
        }, i * (300 + Math.random() * 200));
      }
    } catch (e) { /* ctx closed */ }
  }
  function scheduleWhistle() {
    const delay = 1500 + Math.random() * 4500; // every 1.5-6 seconds (down from 4-16s)
    const t = setTimeout(() => { playWhistle(); scheduleWhistle(); }, delay);
    allTimers.push(t);
  }
  scheduleWhistle();

  // --- 5. DRUM BEATS ---
  function playDrum() {
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.15);
      g.gain.setValueAtTime(0.25, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(g);
      g.connect(outputNode);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) { /* ctx closed */ }
  }
  function scheduleDrums() {
    // Play a short drum pattern (2-4 beats)
    const beats = 2 + Math.floor(Math.random() * 3);
    const tempo = 180 + Math.random() * 100; // ms between beats
    for (let i = 0; i < beats; i++) {
      const t = setTimeout(() => playDrum(), i * tempo);
      allTimers.push(t);
    }
    // Schedule next drum pattern
    const nextDelay = 3000 + Math.random() * 8000;
    const t2 = setTimeout(scheduleDrums, beats * tempo + nextDelay);
    allTimers.push(t2);
  }
  const drumStart = setTimeout(scheduleDrums, 1000 + Math.random() * 3000);
  allTimers.push(drumStart);

  // --- 6. VUVUZELA DRONE ---
  function playVuvuzela() {
    try {
      const fundamental = 230 + Math.random() * 20; // Bb around 233 Hz
      const duration = 1.5 + Math.random() * 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.3);
      g.gain.setValueAtTime(0.06, ctx.currentTime + duration - 0.5);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

      // Fundamental + harmonics for buzzy vuvuzela tone
      [1, 2, 3, 4].forEach((h, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = fundamental * h;
        const hGain = ctx.createGain();
        hGain.gain.value = 0.5 / (idx + 1);
        osc.connect(hGain);
        hGain.connect(g);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration + 0.1);
      });
      g.connect(outputNode);
    } catch (e) { /* ctx closed */ }
  }
  function scheduleVuvuzela() {
    const delay = 6000 + Math.random() * 15000;
    const t = setTimeout(() => { playVuvuzela(); scheduleVuvuzela(); }, delay);
    allTimers.push(t);
  }
  const vuvStart = setTimeout(scheduleVuvuzela, 2000 + Math.random() * 5000);
  allTimers.push(vuvStart);

  // --- 7. CROWD CHEER BURSTS ---
  function playCheerBurst() {
    try {
      const burstLen = 1 + Math.random() * 2;
      const cheerBuffer = ctx.createBuffer(1, burstLen * ctx.sampleRate, ctx.sampleRate);
      const cheerData = cheerBuffer.getChannelData(0);
      let v = 0;
      for (let i = 0; i < cheerData.length; i++) {
        v = (v + 0.04 * (Math.random() * 2 - 1)) / 1.04;
        cheerData[i] = v * 4;
      }
      const src = ctx.createBufferSource();
      src.buffer = cheerBuffer;
      const cheerFilter = ctx.createBiquadFilter();
      cheerFilter.type = 'bandpass';
      cheerFilter.frequency.value = 800 + Math.random() * 600;
      cheerFilter.Q.value = 0.6;
      const cheerGain = ctx.createGain();
      cheerGain.gain.setValueAtTime(0, ctx.currentTime);
      cheerGain.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.2); // Increased from 0.35
      cheerGain.gain.setValueAtTime(0.75, ctx.currentTime + burstLen * 0.6);
      cheerGain.gain.linearRampToValueAtTime(0, ctx.currentTime + burstLen);
      src.connect(cheerFilter);
      cheerFilter.connect(cheerGain);
      cheerGain.connect(outputNode);
      src.start(ctx.currentTime);
    } catch (e) { /* ctx closed */ }
  }
  function scheduleCheer() {
    const delay = 2000 + Math.random() * 6000; // every 2-8 seconds (down from 5-20s)
    const t = setTimeout(() => { playCheerBurst(); scheduleCheer(); }, delay);
    allTimers.push(t);
  }
  const cheerStart = setTimeout(scheduleCheer, 3000 + Math.random() * 4000);
  allTimers.push(cheerStart);

  // --- CLEANUP ---
  return function cleanup() {
    allTimers.forEach(t => clearTimeout(t));
    allNodes.forEach(n => { try { n.stop(); } catch (e) { } });
  };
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
loadStadiumPrefs();
init();
