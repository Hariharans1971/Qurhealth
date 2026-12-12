/**
 * Hero Interactive AI Prompt Bar & Split-Screen Live Preview
 * - Simulated workflow scenarios only (no free PDF/document upload on landing page)
 * - Skeleton shimmer -> smooth word-by-word token reveal
 * - Syncs with Ask Sheela assistant trigger button
 */
const SCENARIOS = {
  benefits: {
    kicker: 'BENEFITS & ELIGIBILITY WORKFLOW',
    inputTitle: 'Member Benefits & Deductible Inquiry',
    lines: [
      'Channel: Inbound Voice + Web Portal',
      'Query: "What is my outpatient copay and remaining deductible?"',
      'Policy: Payer Plan Benefits SOP v4.2'
    ],
    tags: ['HIPAA Scoped', 'Plan Rules Verified', 'Zero Hallucination'],
    outputSub: 'Deterministic State Machine · Benefits Verified',
    summary:
      'Sheela authenticates member eligibility, explains plan coverage, deductibles, and out-of-pocket costs using approved payer rules, and logs a structured summary for auditability.',
    metric1Label: 'Guardrail Match',
    metric1Value: '100% SOP Verified',
    metric2Label: 'Next Step',
    metric2Value: 'Confirm Coverage & Log'
  },
  eligibility: {
    kicker: 'PROVIDER HOTLINE & PRE-VISIT CHECK',
    inputTitle: 'Pre-Visit Eligibility & Prior Auth Check',
    lines: [
      'Channel: Provider Hotline · Voice AI',
      'Query: "Check active coverage and prior auth status before visit."',
      'Policy: Utilization & Eligibility Guardrail'
    ],
    tags: ['EHR Synced', 'Prior Auth Status', 'Audit Trail'],
    outputSub: 'Deterministic State Machine · Coverage Active',
    summary:
      'Sheela completes pre-visit coverage verification, checks prior authorization and claim status in real time, and updates the scheduling queue without staff hold times.',
    metric1Label: 'Verification Mode',
    metric1Value: 'Pre-Visit + Hotline',
    metric2Label: 'Next Step',
    metric2Value: 'Clear Visit & Update EHR'
  },
  followup: {
    kicker: 'POST-DISCHARGE CARE COORDINATION',
    inputTitle: 'Post-Discharge Medication & Symptom Check-In',
    lines: [
      'Channel: Outbound Voice + SMS Follow-Up',
      'Task: Verify discharge instructions & monitor symptoms',
      'Policy: Clinical Escalation Protocol'
    ],
    tags: ['Human-in-the-Loop', 'Symptom Escalation', 'Multilingual'],
    outputSub: 'Care Coordination Engine · Escalation Ready',
    summary:
      'Sheela conducts compassionate post-discharge check-ins to confirm medication understanding, screen for complications, schedule follow-up care, and escalate concerns to clinicians.',
    metric1Label: 'Clinical Safety',
    metric1Value: 'Auto-Escalate Flags',
    metric2Label: 'Next Step',
    metric2Value: 'Schedule Follow-Up Care'
  },
  awv: {
    kicker: 'PREVENTIVE CARE & QUALITY CLOSURE',
    inputTitle: 'Annual Wellness Visit (AWV) Care Gap Outreach',
    lines: [
      'Channel: Omnichannel Voice, SMS & Mobile',
      'Task: Schedule preventive AWV & close HEDIS care gaps',
      'Policy: ACO & Health Plan Quality Workflow'
    ],
    tags: ['HEDIS Aligned', 'Auto-Scheduling', 'EHR Writeback'],
    outputSub: 'Quality Outreach Engine · Slot Confirmed',
    summary:
      'Sheela identifies eligible members with open preventive care gaps, coordinates Annual Wellness Visit scheduling directly with clinic calendars, and prepares pre-visit checklists.',
    metric1Label: 'Quality Impact',
    metric1Value: 'AWV & Care Gap Ready',
    metric2Label: 'Next Step',
    metric2Value: 'Book & Send Prep Guide'
  }
};

export function initHeroPreview() {
  const tabReel = document.getElementById('hero-tab-reel');
  const tabPreview = document.getElementById('hero-tab-preview');
  const paneReel = document.getElementById('hero-pane-reel');
  const panePreview = document.getElementById('hero-pane-preview');
  const promptForm = document.getElementById('hero-prompt-form');
  const promptInput = document.getElementById('hero-prompt-input');
  const chips = [...document.querySelectorAll('.hero-prompt-chip')];
  const tryBtn = document.getElementById('hero-try-assistant-btn');

  if (!tabReel || !tabPreview || !paneReel || !panePreview) return;

  const kickerEl = document.getElementById('preview-kicker');
  const inputTitleEl = document.getElementById('preview-input-title');
  const inputLinesEl = document.getElementById('preview-input-lines');
  const inputTagsEl = document.getElementById('preview-input-tags');
  const outputSubEl = document.getElementById('preview-output-sub');
  const shimmerEl = document.getElementById('preview-shimmer');
  const summaryEl = document.getElementById('preview-summary');
  const metric1El = document.getElementById('preview-metric-1');
  const metric2El = document.getElementById('preview-metric-2');
  const stepperBtns = [...document.querySelectorAll('.workflow-stepper .stepper-btn')];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let streamTimer = 0;
  let currentScenarioKey = 'benefits';

  const STEP_DETAILS = [
    {
      sub: 'Step 01 · Identity & Channel Intake',
      text: 'Sheela greets the caller or portal member naturally, verifies required DOB/member identifiers, and classifies intent against approved healthcare workflows.'
    },
    {
      sub: 'Step 02 · Deterministic SOP Guardrails',
      text: 'Deterministic state machines enforce payer/clinical protocol rules with zero hallucinations and surface escalation flags for clinician review.'
    },
    {
      sub: 'Step 03 · EHR Writeback & Appointment Sync',
      text: 'Confirmed eligibility, follow-up outcomes, and scheduled visits sync directly into EHR and care-team queues with a complete audit log.'
    }
  ];

  function setActiveStepper(stepIndex) {
    stepperBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-step-active', idx === stepIndex);
    });
  }

  stepperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step || 0);
      setActiveStepper(idx);
      const detail = STEP_DETAILS[idx] || STEP_DETAILS[0];
      if (outputSubEl) outputSubEl.textContent = detail.sub;
      renderTokens(detail.text);
    });
  });

  function setActiveHeroTab(mode) {
    const isReel = mode === 'reel';
    tabReel.setAttribute('aria-selected', String(isReel));
    tabPreview.setAttribute('aria-selected', String(!isReel));
    paneReel.hidden = !isReel;
    panePreview.hidden = isReel;
  }

  tabReel.addEventListener('click', () => setActiveHeroTab('reel'));
  tabPreview.addEventListener('click', () => setActiveHeroTab('preview'));

  tryBtn?.addEventListener('click', () => {
    if (typeof window.__sheelaTrigger === 'function') {
      window.__sheelaTrigger('ask');
    }
  });

  function renderTokens(text) {
    if (!summaryEl) return;
    clearTimeout(streamTimer);
    summaryEl.textContent = '';

    if (reducedMotion) {
      summaryEl.textContent = text;
      return;
    }

    const words = text.split(/\s+/);
    let idx = 0;
    function pushNext() {
      if (idx >= words.length) return;
      const chunk = words.slice(idx, idx + 2).join(' ');
      const span = document.createElement('span');
      span.className = 'stream-token';
      span.textContent = (idx === 0 ? '' : ' ') + chunk;
      summaryEl.appendChild(span);
      idx += 2;
      streamTimer = setTimeout(pushNext, 34);
    }
    pushNext();
  }

  function applyScenario(key, customText = null) {
    currentScenarioKey = key;
    const data = SCENARIOS[key] || SCENARIOS.benefits;
    setActiveHeroTab('preview');
    setActiveStepper(0);

    chips.forEach((c) => {
      c.classList.toggle('is-active', !customText && c.dataset.scenario === key);
    });

    if (kickerEl) kickerEl.textContent = data.kicker;
    if (inputTitleEl) {
      inputTitleEl.textContent = customText ? 'Custom Workflow Inquiry' : data.inputTitle;
    }
    if (inputLinesEl) {
      const lines = customText
        ? [
            'Channel: Web Guided Preview',
            `Inquiry: "${customText.slice(0, 90)}"`,
            'Policy: Deterministic Healthcare Guardrails'
          ]
        : data.lines;
      inputLinesEl.innerHTML = lines
        .map((line) => `<div class="live-preview__input-line"></div>`)
        .join('');
      [...inputLinesEl.children].forEach((node, i) => {
        node.textContent = lines[i];
        if (!reducedMotion && typeof node.animate === 'function') {
          node.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 240, delay: i * 45, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' }
          );
        }
      });
    }
    if (inputTagsEl) {
      inputTagsEl.innerHTML = data.tags
        .map(() => `<span class="insight-tag"></span>`)
        .join('');
      [...inputTagsEl.children].forEach((node, i) => {
        node.textContent = data.tags[i];
        if (!reducedMotion && typeof node.animate === 'function') {
          node.animate(
            [
              { opacity: 0, transform: 'scale(0.94)' },
              { opacity: 1, transform: 'scale(1)' }
            ],
            { duration: 220, delay: 90 + i * 40, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' }
          );
        }
      });
    }
    if (outputSubEl) outputSubEl.textContent = data.outputSub;
    if (metric1El) {
      metric1El.textContent = data.metric1Value;
      if (!reducedMotion && typeof metric1El.animate === 'function') {
        metric1El.animate(
          [{ opacity: 0.4, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
    }
    if (metric2El) {
      metric2El.textContent = data.metric2Value;
      if (!reducedMotion && typeof metric2El.animate === 'function') {
        metric2El.animate(
          [{ opacity: 0.4, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, delay: 50, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
    }

    clearTimeout(streamTimer);
    if (reducedMotion || !shimmerEl) {
      if (shimmerEl) shimmerEl.hidden = true;
      renderTokens(data.summary);
      return;
    }

    shimmerEl.hidden = false;
    summaryEl.textContent = '';
    streamTimer = setTimeout(() => {
      shimmerEl.hidden = true;
      renderTokens(data.summary);
    }, 320);
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyScenario(chip.dataset.scenario || 'benefits');
    });
  });

  promptForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = (promptInput?.value || '').trim();
    if (!q) {
      applyScenario('benefits');
      return;
    }

    const lower = q.toLowerCase();
    let matchedKey = 'benefits';
    if (/\b(eligib|prior auth|hotline|pre-visit)\b/.test(lower)) matchedKey = 'eligibility';
    else if (/\b(discharge|follow|chronic|symptom|medication|adherence)\b/.test(lower)) matchedKey = 'followup';
    else if (/\b(awv|wellness|care gap|hedis|schedule|appointment)\b/.test(lower)) matchedKey = 'awv';

    applyScenario(matchedKey, q);

    // If user asks about PDF/document/Rx analysis, show clear Enterprise Demo guidance (no free PDF tool on landing page)
    if (/\b(pdf|upload|scan|document|receipt|ocr|file|report)\b/.test(lower)) {
      clearTimeout(streamTimer);
      if (shimmerEl) shimmerEl.hidden = true;
      renderTokens(
        'Live document, PDF, and clinical record automation runs inside QurHealth’s HITRUST-certified enterprise workspace. Book a guided demo to test Sheela on your organization’s SOPs and workflows.'
      );
      return;
    }

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.reply) {
          clearTimeout(streamTimer);
          if (shimmerEl) shimmerEl.hidden = true;
          renderTokens(data.reply);
        }
      }
    } catch {
      // Static mode keeps simulated scenario summary cleanly visible
    }
  });
}
