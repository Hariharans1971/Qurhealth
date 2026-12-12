/**
 * Sheela Voice & Guided Assistant Utility
 * 1. Page Read-Aloud: ElevenLabs API (/api/tts) with seamless browser SpeechSynthesis fallback
 * 2. Ask Sheela: Guided Q&A about Sheela's healthcare workflows, compliance, and EHR integration.
 *    (Live document/PDF/clinical record processing is gated to Enterprise Demo — never given away free on the landing page.)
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

  const ASK_PROMPTS = [
    {
      label: 'Benefits & Copay Checks',
      question: 'How does Sheela handle member benefits questions and prior authorization?'
    },
    {
      label: 'Pre-Visit Eligibility',
      question: 'How does Sheela support eligibility checks and provider hotlines?'
    },
    {
      label: 'Post-Discharge Follow-Ups',
      question: 'How does Sheela manage post-discharge and chronic care follow-ups?'
    },
    {
      label: 'HIPAA & HITRUST Security',
      question: 'Is QurHealth HIPAA, HITRUST, and SOC 2 compliant?'
    }
  ];

  root.innerHTML = `
    <button type="button" class="voice-fab" id="voice-fab-btn" aria-expanded="false" aria-controls="voice-reader-panel">
      <img class="voice-fab__avatar" src="/assets/brand/sheela.webp" alt="" width="30" height="30" aria-hidden="true">
      <span class="voice-eq" aria-hidden="true"><span></span><span></span><span></span></span>
      <span>Ask Sheela &amp; Voice</span>
    </button>

    <div class="voice-panel" id="voice-reader-panel" role="dialog" aria-modal="false" aria-labelledby="voice-panel-heading" hidden>
      <div class="voice-panel__head">
        <div class="voice-panel__id">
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
        <button type="button" class="voice-mode-tab" role="tab" id="mode-tab-ask" aria-controls="mode-pane-ask" aria-selected="false">Ask Sheela</button>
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

        <!-- TAB 2: ASK SHEELA GUIDED WORKFLOW ASSISTANT -->
        <div class="voice-tab-pane" id="mode-pane-ask" role="tabpanel" aria-labelledby="mode-tab-ask" hidden>
          <div class="ask-orb-banner">
            <div class="ask-orb-dot" aria-hidden="true"></div>
            <div>
              <strong>Ask Sheela About Healthcare Automation</strong>
              <span>Guided product Q&amp;A · Deterministic guardrails</span>
            </div>
          </div>

          <div class="ask-prompt-grid" role="group" aria-label="Quick workflow questions">
            ${ASK_PROMPTS.map((item, i) => `<button type="button" class="ask-chip-btn" data-ask-idx="${i}">${item.label}</button>`).join('')}
          </div>

          <div class="task-actions-label">Quick site tasks</div>
          <div class="task-actions-grid" role="group" aria-label="Floating agent quick tasks">
            <button type="button" class="task-action-btn" data-agent-task="watch-video"><span>Watch Video</span><span aria-hidden="true">01</span></button>
            <button type="button" class="task-action-btn" data-agent-task="sim-eligibility"><span>Run Preview</span><span aria-hidden="true">02</span></button>
            <button type="button" class="task-action-btn" data-agent-task="view-providers"><span>For Providers</span><span aria-hidden="true">03</span></button>
            <button type="button" class="task-action-btn" data-agent-task="book-demo"><span>Book Demo</span><span aria-hidden="true">04</span></button>
          </div>

          <div class="ask-chat-box">
            <form class="ask-chat-form" id="ask-chat-form">
              <label class="sr-only" for="ask-chat-input">Ask about Sheela capabilities, EHR integration, or compliance</label>
              <input type="text" class="ask-chat-input" id="ask-chat-input" placeholder="Ask about benefits, eligibility, EHR, or compliance...">
              ${SpeechRec ? '<button type="button" class="ask-mini-btn" id="ask-mic-btn" aria-label="Voice question">Mic</button>' : ''}
              <button type="submit" class="ask-mini-btn ask-mini-btn--primary">Ask</button>
            </form>
            <div class="ask-chat-reply" id="ask-chat-reply" hidden aria-live="polite"></div>
            <div class="ask-speak-row">
              <button type="button" class="ask-mini-btn" id="ask-speak-reply-btn" hidden>Speak Answer</button>
            </div>
          </div>

          <div class="ask-enterprise-card">
            <strong>Enterprise Document &amp; PDF Workflow Solution</strong>
            <p>Automated intake for live clinical PDFs, EOBs, prescriptions, and EHR workflows is provisioned inside QurHealth’s HITRUST-certified enterprise platform.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <a class="ask-enterprise-cta" href="/contact-us" style="margin-top:0;">Request Demo</a>
              <a class="ask-enterprise-cta" href="/login" style="margin-top:0;">Enterprise Login</a>
            </div>
          </div>

          <p class="voice-note">Informational product assistant only: do not enter patient PHI in this public preview.</p>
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
  const modeAskTab = document.getElementById('mode-tab-ask');
  const modeAudioPane = document.getElementById('mode-pane-audio');
  const modeAskPane = document.getElementById('mode-pane-ask');

  // Audio Controls
  const playBtn = document.getElementById('voice-play-btn');
  const pauseBtn = document.getElementById('voice-pause-btn');
  const stopBtn = document.getElementById('voice-stop-btn');
  const voiceSelect = document.getElementById('voice-select');
  const rateSelect = document.getElementById('voice-rate');
  const captionEl = document.getElementById('voice-caption');
  const fallbackEl = document.getElementById('voice-fallback');
  const topicBtns = [...root.querySelectorAll('[data-topic-id]')];

  // Ask Sheela Controls
  const askChipBtns = [...root.querySelectorAll('[data-ask-idx]')];
  const taskBtns = [...root.querySelectorAll('[data-agent-task]')];
  const askChatForm = document.getElementById('ask-chat-form');

  taskBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const task = btn.dataset.agentTask;
      if (task === 'watch-video') {
        const sec = document.getElementById('section-product-video');
        const vid = document.getElementById('cinema-video');
        if (sec) {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          vid?.play?.().catch(() => {});
        } else {
          window.location.href = '/#section-product-video';
        }
      } else if (task === 'sim-eligibility') {
        const hero = document.getElementById('section-hero');
        const tabPreview = document.getElementById('hero-tab-preview');
        const chip = document.querySelector('.hero-prompt-chip[data-scenario="eligibility"]');
        if (hero && tabPreview) {
          hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
          tabPreview.click();
          chip?.click();
        } else {
          window.location.href = '/#section-hero';
        }
      } else if (task === 'view-providers') {
        const sec = document.getElementById('section-stakeholders');
        const tab = document.getElementById('tab-providers');
        if (sec && tab) {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          tab.click();
        } else {
          window.location.href = '/providers';
        }
      } else if (task === 'book-demo') {
        window.location.href = '/contact-us';
      }
    });
  });
  const askChatInput = document.getElementById('ask-chat-input');
  const askChatReply = document.getElementById('ask-chat-reply');
  const askMicBtn = document.getElementById('ask-mic-btn');
  const askSpeakReplyBtn = document.getElementById('ask-speak-reply-btn');

  let currentTopicId = TOPICS[0].id;
  let sentences = [];
  let sentenceIdx = 0;
  let playState = 'idle'; // 'idle' | 'speaking' | 'paused'
  let sessionToken = 0;
  let voices = [];
  let elevenLabsAvailable = false;
  let currentAudio = null;
  let currentAudioUrl = null;
  let lastReplyText = '';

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
    modeAskTab.setAttribute('aria-selected', String(!isAudio));
    modeAudioPane.hidden = !isAudio;
    modeAskPane.hidden = isAudio;
  }

  modeAudioTab.addEventListener('click', () => switchMode('audio'));
  modeAskTab.addEventListener('click', () => switchMode('ask'));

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
  // Ask Sheela Guided Workflow Assistant Events
  // ------------------------------------------------------------------------
  async function submitQuestion(message) {
    const clean = String(message || '').trim();
    if (!clean) return;

    askChatReply.hidden = false;
    askChatReply.textContent = 'Checking QurHealth capabilities...';
    askSpeakReplyBtn.hidden = true;

    // Gate document/PDF/Rx extraction requests to Enterprise Demo
    if (/\b(pdf|upload|scan|ocr|receipt|document\s+analysis|extract\s+file)\b/i.test(clean)) {
      lastReplyText =
        'Live document, PDF, and clinical record processing is available inside QurHealth’s HITRUST-certified enterprise platform. Please request a guided demo at Contact Us to test your organization’s workflows.';
      askChatReply.textContent = lastReplyText;
      askSpeakReplyBtn.hidden = !canSpeak();
      return;
    }

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean })
      });
      const data = await resp.json();
      lastReplyText = data.reply || 'No response available.';
      askChatReply.textContent = lastReplyText;
      askSpeakReplyBtn.hidden = !canSpeak();
    } catch {
      lastReplyText =
        'Sheela automates member benefits questions, pre-visit eligibility checks, and post-discharge follow-ups with deterministic guardrails across Voice, SMS, Web, and Mobile.';
      askChatReply.textContent = lastReplyText;
      askSpeakReplyBtn.hidden = !canSpeak();
    }
  }

  askChipBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = ASK_PROMPTS[Number(btn.dataset.askIdx)];
      if (!item) return;
      askChatInput.value = item.question;
      submitQuestion(item.question);
    });
  });

  askChatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitQuestion(askChatInput.value);
  });

  askSpeakReplyBtn.addEventListener('click', () => {
    if (lastReplyText && canSpeak()) {
      speakText(lastReplyText);
    }
  });

  if (askMicBtn && SpeechRec) {
    askMicBtn.addEventListener('click', () => {
      try {
        const rec = new SpeechRec();
        rec.lang = 'en-US';
        rec.interimResults = false;
        askMicBtn.textContent = 'Listening...';
        rec.onresult = (evt) => {
          const transcript = evt.results?.[0]?.[0]?.transcript || '';
          askChatInput.value = transcript;
          askMicBtn.textContent = 'Mic';
          if (transcript) submitQuestion(transcript);
        };
        rec.onerror = () => { askMicBtn.textContent = 'Mic'; };
        rec.onend = () => { askMicBtn.textContent = 'Mic'; };
        rec.start();
      } catch {
        askMicBtn.textContent = 'Mic';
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
    if (mode === 'ask') {
      switchMode('ask');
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

  if (TOPICS.length && document.querySelector(TOPICS[0].selector)) {
    loadTopicPreview(TOPICS[0].id);
  }
  syncUI();
}
