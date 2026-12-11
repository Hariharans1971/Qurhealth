/**
 * Sheela AI & Voice Agent Utility
 * 1. Page Read-Aloud: ElevenLabs API (/api/tts) with seamless browser SpeechSynthesis fallback
 * 2. Rx & Receipt Helper: Photo OCR (Tesseract lazy-loaded), text paste, or sample demo
 *    -> structured verification card + contextual Q&A + voice readout.
 * Reads ONLY existing public copy for page readout; informational demo only for Rx/Receipt.
 */
export function initVoiceAgent() {
  if (!window.QURHEALTH_CONFIG?.enableVoiceAssistant) return;

  const root = document.getElementById('voice-agent-root');
  if (!root) return;

  const hasBrowserTTS =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const SpeechRec =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition || null);

  const TOPICS = [
    {
      id: 'overview',
      label: 'Overview',
      selector: '#section-hero .hero__title, #section-hero .hero__subtitle, #section-hero .hero__tagline',
      target: '#section-hero'
    },
    {
      id: 'beyond',
      label: 'Care Support',
      selector: '#section-beyond .section-title, #section-beyond .section-subtitle',
      target: '#section-beyond'
    },
    {
      id: 'benefits',
      label: 'Benefits',
      selector: '#topic-benefits p',
      target: '#topic-benefits'
    },
    {
      id: 'eligibility',
      label: 'Eligibility',
      selector: '#topic-eligibility p',
      target: '#topic-eligibility'
    },
    {
      id: 'followups',
      label: 'Follow-Ups',
      selector: '#topic-followups p',
      target: '#topic-followups'
    },
    {
      id: 'deployment',
      label: 'Deployment',
      selector: '#topic-deployment p',
      target: '#topic-deployment'
    },
    {
      id: 'compliance',
      label: 'Compliance',
      selector: '#topic-compliance .compliance-block__copy',
      target: '#topic-compliance'
    }
  ];

  const SAMPLE_RX = `Pharmacy: Austin Community Pharmacy
Date: 12/08/2026
Prescriber: Dr. Elena Vance, MD
Rx #884210: Metformin 500 mg — Take 1 tablet PO BID with meals (Qty: 60, Refills: 3)
Rx #884211: Lisinopril 10 mg — Take 1 tablet PO QD in the morning (Qty: 30, Refills: 5)`;

  const SAMPLE_RECEIPT = `Clinic: Hill Country Medical Associates
Date: 12/09/2026
Preventive Visit & Lab Panel: $240.00
Atorvastatin 20 mg (30 tablets): $38.00
Total Billed: $278.00
Insurance Paid: -$228.00
Deductible Applied: $20.00
Copay / Patient Responsibility: $30.00`;

  root.innerHTML = `
    <button type="button" class="voice-fab" id="voice-fab-btn" aria-expanded="false" aria-controls="voice-reader-panel">
      <img class="voice-fab__avatar" src="/assets/brand/sheela.webp" alt="" width="30" height="30" aria-hidden="true">
      <span class="voice-eq" aria-hidden="true"><span></span><span></span><span></span></span>
      <span>Sheela AI &amp; Voice</span>
    </button>

    <div class="voice-panel" id="voice-reader-panel" role="dialog" aria-modal="false" aria-labelledby="voice-panel-heading" hidden>
      <div class="voice-panel__head">
        <div class="voice-panel__title">
          <img class="voice-panel__avatar" src="/assets/brand/sheela.webp" alt="" width="34" height="34" aria-hidden="true">
          <div>
            <strong id="voice-panel-heading">Sheela AI &amp; Voice</strong>
            <span id="voice-status-text">Ready (Ctrl+K)</span>
          </div>
        </div>
        <span class="voice-engine-badge" id="voice-engine-badge">Browser Voice</span>
        <button type="button" class="voice-close-btn" id="voice-close-btn" aria-label="Close voice and assistant panel">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="voice-mode-tabs" role="tablist" aria-label="Assistant modes">
        <button type="button" class="voice-mode-tab" role="tab" id="mode-tab-audio" aria-controls="mode-pane-audio" aria-selected="true">Page Audio</button>
        <button type="button" class="voice-mode-tab" role="tab" id="mode-tab-rx" aria-controls="mode-pane-rx" aria-selected="false">Rx &amp; Receipt AI</button>
      </div>

      <div class="voice-panel__body">
      <!-- TAB 1: PAGE AUDIO READER -->
      <div class="voice-tab-pane" id="mode-pane-audio" role="tabpanel" aria-labelledby="mode-tab-audio">
        <div class="voice-topics">
          <span class="voice-topics__label">Select page section to read aloud</span>
          <div class="voice-topic-pills" role="group" aria-label="Page sections">
            ${TOPICS.map((t, idx) => `<button type="button" class="voice-pill" data-topic-id="${t.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${t.label}</button>`).join('')}
          </div>
        </div>

        <div class="voice-caption" id="voice-caption" aria-live="polite"></div>

        <div class="voice-controls">
          <button type="button" class="btn btn--primary" id="voice-play-btn">Play</button>
          <button type="button" class="btn btn--secondary" id="voice-pause-btn" disabled>Pause</button>
          <button type="button" class="btn btn--secondary" id="voice-stop-btn" disabled>Stop</button>
        </div>

        <div class="voice-settings">
          <label class="sr-only" for="voice-select">Voice</label>
          <select class="voice-select" id="voice-select" aria-label="Select voice"></select>
          <label class="sr-only" for="voice-rate">Playback speed</label>
          <select class="voice-select" id="voice-rate" aria-label="Playback speed">
            <option value="0.9">0.9x</option>
            <option value="1" selected>1.0x</option>
            <option value="1.15">1.15x</option>
            <option value="1.25">1.25x</option>
          </select>
        </div>

        <div class="voice-fallback" id="voice-fallback" hidden>
          Audio playback is unavailable in this browser environment. Select any section pill above to jump directly to that section on the page.
        </div>

        <p class="voice-note">Reads existing public page content aloud via ElevenLabs when configured, or locally in your browser.</p>
      </div>

      <!-- TAB 2: HEALTHCARE RX & RECEIPT HELPER -->
      <div class="voice-tab-pane" id="mode-pane-rx" role="tabpanel" aria-labelledby="mode-tab-rx" hidden>
        <div class="rx-upload-zone">
          <p>Upload a prescription label or medical receipt photo (.png, .jpg, .txt), or test a sample:</p>
          <input type="file" id="rx-file-input" accept="image/*,.txt,.md" class="sr-only">
          <div class="rx-upload-actions">
            <button type="button" class="rx-mini-btn rx-mini-btn--primary" id="rx-upload-btn">Upload File / Photo</button>
            <button type="button" class="rx-mini-btn" id="rx-sample-rx-btn">Sample Prescription</button>
            <button type="button" class="rx-mini-btn" id="rx-sample-receipt-btn">Sample Receipt</button>
          </div>
        </div>

        <label class="sr-only" for="rx-raw-text">Extracted or pasted document text</label>
        <textarea class="rx-textarea" id="rx-raw-text" placeholder="Scanned OCR text appears here so you can verify or edit before analyzing..."></textarea>

        <div class="rx-analyze-row">
          <button type="button" class="btn btn--primary" id="rx-analyze-btn" style="flex:1;min-height:42px;padding:8px 14px;">Analyze Document</button>
          <button type="button" class="btn btn--secondary" id="rx-speak-btn" disabled style="min-height:42px;padding:8px 14px;">Speak Summary</button>
        </div>

        <div id="rx-result-container" aria-live="polite"></div>

        <div class="rx-chat-box">
          <form class="rx-chat-form" id="rx-chat-form">
            <label class="sr-only" for="rx-chat-input">Ask about your prescription, receipt, or Sheela</label>
            <input type="text" class="rx-chat-input" id="rx-chat-input" placeholder="Ask about dosage, copay, or Sheela...">
            ${SpeechRec ? '<button type="button" class="rx-mini-btn" id="rx-mic-btn" aria-label="Voice question">Mic</button>' : ''}
            <button type="submit" class="rx-mini-btn rx-mini-btn--primary">Ask</button>
          </form>
          <div class="rx-chat-reply" id="rx-chat-reply" hidden></div>
        </div>

        <p class="voice-note">Informational verification aid only — not medical advice, diagnosis, or HIPAA-covered PHI processing. Do not upload sensitive personal records.</p>
      </div>
      </div>
    </div>
  `;

  const fabBtn = document.getElementById('voice-fab-btn');
  const panel = document.getElementById('voice-reader-panel');
  const closeBtn = document.getElementById('voice-close-btn');
  const engineBadge = document.getElementById('voice-engine-badge');
  const statusEl = document.getElementById('voice-status-text');

  // Mode Tabs
  const modeAudioTab = document.getElementById('mode-tab-audio');
  const modeRxTab = document.getElementById('mode-tab-rx');
  const modeAudioPane = document.getElementById('mode-pane-audio');
  const modeRxPane = document.getElementById('mode-pane-rx');

  // Audio Controls
  const playBtn = document.getElementById('voice-play-btn');
  const pauseBtn = document.getElementById('voice-pause-btn');
  const stopBtn = document.getElementById('voice-stop-btn');
  const voiceSelect = document.getElementById('voice-select');
  const rateSelect = document.getElementById('voice-rate');
  const captionEl = document.getElementById('voice-caption');
  const fallbackEl = document.getElementById('voice-fallback');
  const topicBtns = [...root.querySelectorAll('[data-topic-id]')];

  // Rx Controls
  const rxFileInput = document.getElementById('rx-file-input');
  const rxUploadBtn = document.getElementById('rx-upload-btn');
  const rxSampleRxBtn = document.getElementById('rx-sample-rx-btn');
  const rxSampleReceiptBtn = document.getElementById('rx-sample-receipt-btn');
  const rxRawText = document.getElementById('rx-raw-text');
  const rxAnalyzeBtn = document.getElementById('rx-analyze-btn');
  const rxSpeakBtn = document.getElementById('rx-speak-btn');
  const rxResultContainer = document.getElementById('rx-result-container');
  const rxChatForm = document.getElementById('rx-chat-form');
  const rxChatInput = document.getElementById('rx-chat-input');
  const rxChatReply = document.getElementById('rx-chat-reply');
  const rxMicBtn = document.getElementById('rx-mic-btn');

  let currentTopicId = TOPICS[0].id;
  let sentences = [];
  let sentenceIdx = 0;
  let playState = 'idle'; // 'idle' | 'speaking' | 'paused'
  let sessionToken = 0;
  let voices = [];
  let elevenLabsAvailable = false;
  let currentAudio = null;
  let currentAudioUrl = null;
  let lastAnalyzedDoc = null;

  // Check optional ElevenLabs / HF server readiness without errors if static-only
  fetch('/api/agent/status')
    .then((r) => (r.ok ? r.json() : null))
    .then((status) => {
      if (status?.elevenlabs) {
        elevenLabsAvailable = true;
        engineBadge.textContent = 'ElevenLabs HD';
      } else {
        engineBadge.textContent = hasBrowserTTS ? 'Browser Voice' : 'Text Mode';
      }
      syncUI();
    })
    .catch(() => {
      engineBadge.textContent = hasBrowserTTS ? 'Browser Voice' : 'Text Mode';
    });

  function switchMode(mode) {
    const isAudio = mode === 'audio';
    modeAudioTab.setAttribute('aria-selected', String(isAudio));
    modeRxTab.setAttribute('aria-selected', String(!isAudio));
    modeAudioPane.hidden = !isAudio;
    modeRxPane.hidden = isAudio;
  }

  modeAudioTab.addEventListener('click', () => switchMode('audio'));
  modeRxTab.addEventListener('click', () => switchMode('rx'));

  function getTopicText(topicId) {
    const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
    const nodes = [...document.querySelectorAll(topic.selector)];
    return nodes
      .map((n) => n.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join('. ')
      .replace(/\.\./g, '.');
  }

  function splitSentences(text) {
    const matches = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
    return (matches || [text]).map((s) => s.trim()).filter(Boolean);
  }

  function clearHighlight() {
    document.querySelectorAll('[data-voice-reading="true"]').forEach((el) => {
      el.removeAttribute('data-voice-reading');
    });
  }

  function highlightTopic(topicId) {
    clearHighlight();
    const topic = TOPICS.find((t) => t.id === topicId);
    const el = topic ? document.querySelector(topic.target) : null;
    if (el) el.setAttribute('data-voice-reading', 'true');
  }

  function canSpeak() {
    return elevenLabsAvailable || hasBrowserTTS;
  }

  function syncUI() {
    const isSpeaking = playState === 'speaking';
    const isPaused = playState === 'paused';
    const isActive = isSpeaking || isPaused;

    fabBtn.classList.toggle('is-speaking', isSpeaking);
    panel.classList.toggle('is-speaking', isSpeaking);
    document.body.dataset.sheelaSpeaking = String(isSpeaking);

    document.querySelectorAll('.hero-orb-pill').forEach((pill) => {
      const mode = pill.dataset.orbMode;
      const shouldBeActive = isSpeaking
        ? mode === (currentTopicId === 'compliance' ? 'compliance' : 'speak')
        : mode === 'idle';
      pill.classList.toggle('is-active', shouldBeActive);
      pill.setAttribute('aria-pressed', String(shouldBeActive));
    });

    if (!canSpeak()) {
      playBtn.disabled = true;
      pauseBtn.disabled = true;
      stopBtn.disabled = true;
      voiceSelect.disabled = true;
      rateSelect.disabled = true;
      fallbackEl.hidden = false;
      statusEl.textContent = 'Speech unavailable';
      return;
    }

    fallbackEl.hidden = true;
    playBtn.disabled = isSpeaking;
    playBtn.textContent = isPaused ? 'Resume' : 'Play';
    pauseBtn.disabled = !isSpeaking;
    stopBtn.disabled = !isActive;

    statusEl.textContent = isSpeaking
      ? 'Speaking verbatim page'
      : isPaused
      ? 'Paused'
      : 'Ready (Ctrl+K)';
  }

  function loadTopicPreview(topicId) {
    currentTopicId = topicId;
    topicBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topicId === topicId)));
    const text = getTopicText(topicId);
    sentences = splitSentences(text);
    sentenceIdx = 0;
    captionEl.textContent = sentences[0] || text;
  }

  function populateVoices() {
    if (!hasBrowserTTS) return;
    const all = window.speechSynthesis.getVoices();
    const enVoices = all.filter((v) => /^en/i.test(v.lang));
    voices = enVoices.length ? enVoices : all;
    voiceSelect.innerHTML = '';
    if (!voices.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Default browser voice';
      voiceSelect.appendChild(opt);
      return;
    }
    const preferredIdx = Math.max(
      0,
      voices.findIndex((v) => /aria|jenny|samantha|google us english|natural/i.test(v.name))
    );
    voices.forEach((v, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `${v.name} (${v.lang})`;
      if (i === preferredIdx) opt.selected = true;
      voiceSelect.appendChild(opt);
    });
  }

  function cleanupAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }
  }

  function stopPlayback() {
    sessionToken += 1;
    playState = 'idle';
    cleanupAudio();
    if (hasBrowserTTS) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    clearHighlight();
    sentenceIdx = 0;
    captionEl.textContent = sentences[0] || '';
    syncUI();
  }

  function speakBrowserNext(token, customSentences = null) {
    const queue = customSentences || sentences;
    if (!hasBrowserTTS || token !== sessionToken || playState !== 'speaking') return;
    if (sentenceIdx >= queue.length) {
      stopPlayback();
      return;
    }

    const line = queue[sentenceIdx];
    captionEl.textContent = line;
    const utterance = new window.SpeechSynthesisUtterance(line);
    const chosenVoice = voices[Number(voiceSelect.value)];
    if (chosenVoice) utterance.voice = chosenVoice;
    utterance.rate = Number(rateSelect.value) || 1;
    utterance.pitch = 1;

    utterance.onend = () => {
      if (token !== sessionToken || playState !== 'speaking') return;
      sentenceIdx += 1;
      speakBrowserNext(token, queue);
    };

    utterance.onerror = () => {
      if (token !== sessionToken) return;
      stopPlayback();
    };

    window.speechSynthesis.speak(utterance);
  }

  async function speakText(textToSpeak, highlightTargetId = null) {
    if (!canSpeak() || !textToSpeak) return;

    sessionToken += 1;
    const token = sessionToken;
    cleanupAudio();
    if (hasBrowserTTS) {
      try { window.speechSynthesis.cancel(); } catch {}
    }

    playState = 'speaking';
    if (highlightTargetId) highlightTopic(highlightTargetId);
    syncUI();

    if (elevenLabsAvailable) {
      try {
        const resp = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToSpeak })
        });
        if (token !== sessionToken || playState !== 'speaking') return;

        const ctype = resp.headers.get('content-type') || '';
        if (resp.ok && ctype.includes('audio/')) {
          const blob = await resp.blob();
          if (token !== sessionToken || playState !== 'speaking') return;
          currentAudioUrl = URL.createObjectURL(blob);
          currentAudio = new Audio(currentAudioUrl);
          currentAudio.playbackRate = Number(rateSelect.value) || 1;
          currentAudio.onended = () => {
            if (token === sessionToken) stopPlayback();
          };
          currentAudio.onerror = () => {
            if (token === sessionToken) stopPlayback();
          };
          await currentAudio.play();
          return;
        }
      } catch {
        // seamlessly fall through to browser SpeechSynthesis
      }
    }

    if (hasBrowserTTS && token === sessionToken && playState === 'speaking') {
      const customQueue = splitSentences(textToSpeak);
      sentenceIdx = 0;
      speakBrowserNext(token, customQueue);
    } else if (token === sessionToken) {
      stopPlayback();
    }
  }

  function startOrResumePlayback() {
    if (!canSpeak()) return;

    if (playState === 'paused') {
      playState = 'speaking';
      syncUI();
      if (currentAudio) {
        currentAudio.play().catch(() => stopPlayback());
        return;
      }
      try {
        window.speechSynthesis.resume();
      } catch {
        sessionToken += 1;
        speakBrowserNext(sessionToken);
      }
      return;
    }

    const fullText = sentences.join(' ');
    speakText(fullText, currentTopicId);
  }

  function pausePlayback() {
    if (playState !== 'speaking') return;
    playState = 'paused';
    if (currentAudio) {
      currentAudio.pause();
    } else if (hasBrowserTTS) {
      try { window.speechSynthesis.pause(); } catch {}
    }
    syncUI();
  }

  function setPanelOpen(open) {
    fabBtn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      closeBtn.focus();
    } else {
      fabBtn.focus();
    }
  }

  fabBtn.addEventListener('click', () => setPanelOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setPanelOpen(false));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setPanelOpen(false);
    }
  });

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.topicId;
      const wasSpeaking = playState === 'speaking';
      stopPlayback();
      loadTopicPreview(id);
      const topic = TOPICS.find((t) => t.id === id);
      const targetEl = topic ? document.querySelector(topic.target) : null;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.top < 90 || rect.bottom > window.innerHeight - 60) {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }
      if (wasSpeaking && canSpeak()) {
        startOrResumePlayback();
      }
    });
  });

  playBtn.addEventListener('click', startOrResumePlayback);
  pauseBtn.addEventListener('click', pausePlayback);
  stopBtn.addEventListener('click', stopPlayback);

  rateSelect.addEventListener('change', () => {
    if (currentAudio) {
      currentAudio.playbackRate = Number(rateSelect.value) || 1;
      return;
    }
    if (playState === 'speaking' && hasBrowserTTS) {
      const idx = sentenceIdx;
      sessionToken += 1;
      const token = sessionToken;
      try { window.speechSynthesis.cancel(); } catch {}
      sentenceIdx = idx;
      speakBrowserNext(token);
    }
  });

  // ------------------------------------------------------------------------
  // Rx & Receipt AI Helper Events
  // ------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRxResult(data) {
    lastAnalyzedDoc = data;
    rxSpeakBtn.disabled = !canSpeak() || !data?.spokenSummary;

    const medsHtml = (data.medications || []).length
      ? `<ul class="rx-med-list">
          ${data.medications
            .map(
              (m) => `<li class="rx-med-item">
                <strong>${escapeHtml(m.name)} (${escapeHtml(m.dose)})</strong><br>
                <span>Schedule: ${escapeHtml(m.schedule)}</span><br>
                <span>Purpose: ${escapeHtml(m.purpose)}</span>
              </li>`
            )
            .join('')}
        </ul>`
      : '';

    const f = data.fields || {};
    const billingCells = [
      f.totalBilled ? { label: 'Total Billed', val: f.totalBilled } : null,
      f.insurancePaid ? { label: 'Insurance Paid', val: f.insurancePaid } : null,
      f.deductible ? { label: 'Deductible', val: f.deductible } : null,
      f.copay ? { label: 'Copay / Out-of-Pocket', val: f.copay } : null
    ].filter(Boolean);

    const billingHtml = billingCells.length
      ? `<div class="rx-billing-grid">
          ${billingCells
            .map((c) => `<div class="rx-billing-cell"><span>${escapeHtml(c.label)}</span><strong>${escapeHtml(c.val)}</strong></div>`)
            .join('')}
        </div>`
      : '';

    const verifyHtml = (data.verificationPrompts || []).length
      ? `<ul class="rx-verify-list">
          ${data.verificationPrompts.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
        </ul>`
      : '';

    rxResultContainer.innerHTML = `
      <div class="rx-result-card">
        <div class="rx-result-head">
          <span class="rx-type-tag">${escapeHtml(data.documentType)}</span>
          <span>Confidence: <strong>${escapeHtml(data.confidence)}</strong></span>
        </div>
        <p>${escapeHtml(data.summary)}</p>
        ${medsHtml}
        ${billingHtml}
        ${verifyHtml}
      </div>
    `;
  }

  async function runDocumentAnalysis(docHint = '') {
    const text = rxRawText.value.trim();
    if (!text) {
      rxResultContainer.innerHTML = '<div class="voice-fallback">Upload a file or click a Sample button above first.</div>';
      return;
    }
    rxAnalyzeBtn.disabled = true;
    rxAnalyzeBtn.textContent = 'Analyzing...';
    statusEl.textContent = 'Analyzing Rx & Receipt...';
    try {
      const resp = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, docHint })
      });
      const data = await resp.json();
      if (!resp.ok || data.error) {
        rxResultContainer.innerHTML = `<div class="voice-fallback">${escapeHtml(data.error || 'Could not analyze document.')}</div>`;
        statusEl.textContent = 'Check input';
      } else {
        renderRxResult(data);
        statusEl.textContent = 'Verification complete';
      }
    } catch {
      rxResultContainer.innerHTML = '<div class="voice-fallback">Local analyzer server unavailable. Start via npm run serve to analyze documents.</div>';
      statusEl.textContent = 'Offline fallback';
    } finally {
      rxAnalyzeBtn.disabled = false;
      rxAnalyzeBtn.textContent = 'Analyze Document';
    }
  }

  rxUploadBtn.addEventListener('click', () => rxFileInput.click());

  rxFileInput.addEventListener('change', async () => {
    const file = rxFileInput.files?.[0];
    if (!file) return;

    if (file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
      rxRawText.value = await file.text();
      await runDocumentAnalysis();
      return;
    }

    if (file.type.startsWith('image/')) {
      rxResultContainer.innerHTML = '<div class="voice-fallback">Scanning image text in browser (OCR)...</div>';
      try {
        if (!window.Tesseract) {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
          });
        }
        const ocr = await window.Tesseract.recognize(file, 'eng');
        const extracted = ocr?.data?.text?.trim() || '';
        rxRawText.value = extracted;
        if (extracted) {
          await runDocumentAnalysis();
        } else {
          rxResultContainer.innerHTML = '<div class="voice-fallback">No readable text found in image. You can type or paste prescription/receipt details above.</div>';
        }
      } catch {
        rxResultContainer.innerHTML = '<div class="voice-fallback">Browser OCR could not load (check network). Paste text above or use the Sample buttons to test.</div>';
      }
    }
  });

  rxSampleRxBtn.addEventListener('click', () => {
    rxRawText.value = SAMPLE_RX;
    runDocumentAnalysis('prescription');
  });

  rxSampleReceiptBtn.addEventListener('click', () => {
    rxRawText.value = SAMPLE_RECEIPT;
    runDocumentAnalysis('receipt');
  });

  rxAnalyzeBtn.addEventListener('click', () => runDocumentAnalysis());

  rxSpeakBtn.addEventListener('click', () => {
    if (lastAnalyzedDoc?.spokenSummary) {
      speakText(lastAnalyzedDoc.spokenSummary);
    }
  });

  rxChatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = rxChatInput.value.trim();
    if (!message) return;
    rxChatReply.hidden = false;
    rxChatReply.textContent = 'Checking...';
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, documentContext: lastAnalyzedDoc })
      });
      const data = await resp.json();
      rxChatReply.textContent = data.reply || 'No response available.';
      if (data.spokenReply && canSpeak()) {
        speakText(data.spokenReply);
      }
    } catch {
      rxChatReply.textContent = 'Assistant API unavailable. Run via npm run serve to chat with Sheela.';
    }
  });

  if (rxMicBtn && SpeechRec) {
    rxMicBtn.addEventListener('click', () => {
      try {
        const rec = new SpeechRec();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rxMicBtn.textContent = 'Listening...';
        rec.onresult = (evt) => {
          const transcript = evt.results?.[0]?.[0]?.transcript || '';
          rxChatInput.value = transcript;
          rxMicBtn.textContent = 'Mic';
          if (transcript) rxChatForm.requestSubmit();
        };
        rec.onerror = () => { rxMicBtn.textContent = 'Mic'; };
        rec.onend = () => { rxMicBtn.textContent = 'Mic'; };
        rec.start();
      } catch {
        rxMicBtn.textContent = 'Mic';
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      if (panel.hidden) {
        fabBtn.click();
      } else {
        closeBtn.click();
      }
    }
  });

  window.__sheelaTrigger = (mode = 'speak', topicId = 'overview') => {
    if (mode === 'idle') {
      stopPlayback();
      return;
    }
    setPanelOpen(true);
    if (mode === 'rx') {
      switchMode('rx');
      return;
    }
    switchMode('audio');
    stopPlayback();
    loadTopicPreview(topicId || 'overview');
    if (canSpeak()) {
      startOrResumePlayback();
    }
  };

  document.querySelectorAll('[data-speak-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.speakTopic || 'overview';
      window.__sheelaTrigger('topic', id);
    });
  });

  window.addEventListener('beforeunload', () => {
    cleanupAudio();
    if (hasBrowserTTS) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  });

  if (hasBrowserTTS) {
    populateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', populateVoices);
  }

  loadTopicPreview(TOPICS[0].id);
  syncUI();
}
