import { initNav } from './nav.js';
import { initVoiceAgent } from './voice-agent.js';
import { initPolish } from './polish.js';
import { initMotion } from './motion.js';
import { initSpatial3D } from './spatial-3d.js';
import { initSpatial4D } from './spatial-4d.js';
import { initAnimationsPro } from './animations-pro.js';
import { initHealthcare3D } from './healthcare-3d.js';
import { initUiMicro } from './ui-micro.js';
import { initWowFx } from './wow-fx.js';
import { initWebGLAndPhysics } from './webgl-shader.js';
import { initEngagePro } from './engage-pro.js';

document.documentElement.classList.remove('no-js');

const PAGES = {
  '/builtforhealthcare': {
    category: 'Sheela Platform',
    title: 'Built for Healthcare',
    subtitle: 'Purpose-built agentic AI with healthcare-specific compliance, security, and workflow precision.',
    highlightsTitle: 'Healthcare-Native Foundations',
    highlights: [
      'HITRUST, SOC 2 Type 2, and HIPAA-compliant cloud infrastructure',
      'Clinical & administrative ontology designed for payers, providers, and ACOs',
      'EHR, scheduling, and utilization management system connectors'
    ],
    cards: [
      { title: 'Zero Generic Chatbot Guesswork', body: 'Every conversation follows verified healthcare protocols and member authentication rules before sharing benefits or care details.' },
      { title: 'Audit-Ready Transcripts', body: 'Every turn, escalation, and system writeback is logged with timestamps and deterministic state transitions.' },
      { title: 'Pilot-to-Enterprise Scaling', body: 'Start with a single pilot population, validate clinical and operational KPIs, and expand across your organization.' }
    ]
  },
  '/usesexistingknowledge': {
    category: 'Sheela Platform',
    title: 'Uses Existing Knowledge',
    subtitle: 'Convert existing healthcare SOPs, plan benefit documents, and clinical workflows into agentic AI without code.',
    highlightsTitle: 'Turn SOPs Into Deterministic Workflows',
    highlights: [
      'Ingest plan benefit matrices, prior-auth rules, and post-discharge scripts',
      'Preserve exact organizational brand voice and clinical escalation thresholds',
      'Human-in-the-loop review and approval prior to any production launch'
    ],
    cards: [
      { title: 'Structured SOP Mapping', body: 'Map your existing call-center playbooks and clinical protocols directly into verifiable dialogue flows.' },
      { title: 'Instant Rule Updates', body: 'Update coverage rules, copay tables, or seasonal outreach scripts in one place across Voice, SMS, and Web.' },
      { title: 'Enterprise Knowledge Governance', body: 'Role-based approval gates ensure clinical and compliance leads sign off before workflow updates go live.' }
    ]
  },
  '/deterministicengine': {
    category: 'Sheela Platform',
    title: 'Deterministic AI Engine',
    subtitle: 'Predictable, auditable, repeatable healthcare interactions with strict SOP guardrails.',
    highlightsTitle: 'Reliability Where Healthcare Cannot Afford Uncertainty',
    highlights: [
      'Deterministic state machines govern eligibility, benefits, and clinical escalation steps',
      'Strict AI guardrails prevent off-policy statements or medical hallucinations',
      'Full traceability for clinical governance and compliance audits'
    ],
    cards: [
      { title: 'State-Machine Guardrails', body: 'Natural language understanding pairs with deterministic workflow states so mandatory verification steps are never skipped.' },
      { title: 'Bounded Clinical Reasoning', body: 'Responses stay strictly grounded in approved payer rules, patient context, and clinician-reviewed scripts.' },
      { title: 'Automated Exception Escalation', body: 'Out-of-bounds symptoms or complex member requests route immediately to live clinical or member-services teams.' }
    ]
  },
  '/customworkflows': {
    category: 'Sheela Platform',
    title: 'Custom & Reusable Skills',
    subtitle: 'Compose custom healthcare AI skills through structured Dialogue and reusable clinical/operational workflows.',
    highlightsTitle: 'Modular Healthcare Workflow Building Blocks',
    highlights: [
      'Reusable verification, scheduling, and follow-up skills across departments',
      'Tailored intake questionnaires for AWVs, chronic care, and post-discharge',
      'Seamless handoff between automated skills and care coordinators'
    ],
    cards: [
      { title: 'Benefits & Claims Skill', body: 'Verify deductibles, copays, out-of-pocket maximums, and prior authorization status in seconds.' },
      { title: 'Scheduling & Reminders Skill', body: 'Connect directly with clinic calendars to book Annual Wellness Visits and reduce no-shows.' },
      { title: 'Post-Discharge Check-In Skill', body: 'Confirm medication understanding, surface red-flag symptoms, and arrange timely follow-up visits.' }
    ]
  },
  '/clinicalandnon-clincialskills': {
    category: 'Sheela Platform',
    title: 'Clinical & Non-Clinical Skills',
    subtitle: 'Supporting both administrative front-office tasks and clinician-guided patient follow-up workflows.',
    highlightsTitle: 'Unified Administrative + Care Coordination Coverage',
    highlights: [
      'Administrative: eligibility checks, claims status, benefits Q&A, appointment booking',
      'Clinical support: post-discharge follow-ups, symptom checks, medication adherence',
      'Automatic documentation writeback into EHR and care management platforms'
    ],
    cards: [
      { title: 'Front-Office Relief', body: 'Deflect repetitive eligibility and benefits calls so staff focus on high-touch member cases.' },
      { title: 'Between-Visit Care Support', body: 'Keep chronic care and post-discharge patients engaged between clinic appointments.' },
      { title: 'Clinician Review Loop', body: 'Surface structured patient summaries and alert flags to nurses and physicians for rapid review.' }
    ]
  },
  '/voicecapabilities': {
    category: 'Sheela Platform',
    title: 'Real-World Voice Capabilities',
    subtitle: 'Human-like conversational voice built to handle interruptions, side conversations, hold music, and background noise.',
    highlightsTitle: 'Engineered for Real Healthcare Phone Calls',
    highlights: [
      'Natural turn-taking with barge-in and interruption recovery',
      'Robust handling of background home noise, speakerphones, and pauses',
      'Calm, clear vocal pacing tailored for older adults and stressed callers'
    ],
    cards: [
      { title: 'Provider Hotline Automation', body: 'Verify eligibility, prior authorization status, and claim details without wait queues.' },
      { title: 'Empathetic Patient Outreach', body: 'Deliver clear medication check-ins and wellness reminders in a warm, accessible voice.' },
      { title: 'Warm Agent Handoff', body: 'Transfer callers with full structured context to human specialists whenever needed.' }
    ]
  },
  '/omnichannel': {
    category: 'Sheela Platform',
    title: 'Omni-Channel Experience',
    subtitle: 'Meet members and patients where they already communicate: Phone, SMS, Web, Chat, and Mobile App.',
    highlightsTitle: 'Continuous Context Across Every Channel',
    highlights: [
      'Start outreach on Voice and follow up seamlessly via SMS or Web portal',
      'Unified workflow rules and guardrails across every communication channel',
      'Higher completion rates for AWVs, reminders, and care gap outreach'
    ],
    cards: [
      { title: 'Inbound & Outbound Voice', body: 'Automate high-volume hotline inquiries and proactive member outreach campaigns.' },
      { title: 'Two-Way SMS & Web Chat', body: 'Let members confirm appointments, check benefits, and complete pre-visit prep on their schedule.' },
      { title: 'Portal & Mobile Integration', body: 'Embed Sheela into member portals and patient apps with consistent HITRUST-certified security.' }
    ]
  },
  '/multilingual': {
    category: 'Sheela Platform',
    title: 'Multilingual Engagement',
    subtitle: 'Serve diverse patient and member populations in the languages they prefer, accurately and empathetically.',
    highlightsTitle: 'Equitable Access Across Diverse Communities',
    highlights: [
      'Natural multilingual voice and text interactions across populations',
      'Consistent clinical and benefits terminology across supported languages',
      'Localized outreach that improves preventive visit and care plan adherence'
    ],
    cards: [
      { title: 'Health Equity at Scale', body: 'Remove language barriers for Annual Wellness Visits, chronic care check-ins, and public health campaigns.' },
      { title: 'Consistent Guardrails', body: 'The same deterministic SOP verification rules apply uniformly regardless of caller language.' },
      { title: 'Translated Care Summaries', body: 'Log structured English clinical notes for care teams while communicating naturally with patients.' }
    ]
  },
  '/healthplans-payers': {
    category: 'For Stakeholders',
    title: 'Health Plan & Payers',
    subtitle: 'Scale member engagement with confidence, closing care gaps and automating benefits and eligibility inquiries.',
    image: '/assets/img/stakeholder-payers.webp',
    imageAlt: 'Health plan member services team reviewing reports together in a bright office',
    highlightsTitle: 'Payer Outcomes Powered by Sheela',
    highlights: [
      'Close care gaps and improve HEDIS and Star quality measures',
      'Automate outreach for Annual Wellness Visits (AWVs), risk assessments, and reminders',
      'Handle benefits, deductibles, claims status, and prior authorization checks at scale'
    ],
    cards: [
      { title: 'Member Services Automation', body: 'Resolve benefits, copay, and claim status inquiries accurately 24/7 with zero hold times.' },
      { title: 'Quality & Risk Outreach', body: 'Run multilingual preventive care campaigns that convert outreach into scheduled visits.' },
      { title: 'HITRUST & HIPAA Ready', body: 'Built on certified healthcare cloud infrastructure with full auditability.' }
    ]
  },
  '/mcos': {
    category: 'For Stakeholders',
    title: 'Managed Care Organizations',
    subtitle: 'Drive member outcomes through intelligent utilization management and care coordination engagement.',
    image: '/assets/img/stakeholder-mco.webp',
    imageAlt: 'Care manager reviewing a care coordination plan with a patient',
    highlightsTitle: 'Built for MCO Scale & Compliance',
    highlights: [
      'Automate utilization management status and member communications',
      'Scale care coordination and proactive member outreach across plans',
      'Close quality gaps with targeted, compliant interactions'
    ],
    cards: [
      { title: 'Utilization Management Sync', body: 'Keep providers and members informed on prior authorizations and medical necessity reviews.' },
      { title: 'Care Manager Relief', body: 'Automate routine member check-ins so nurse care managers focus on high-acuity members.' },
      { title: 'Population Outreach', body: 'Reach Medicaid, Medicare Advantage, and commercial members across Voice and SMS.' }
    ]
  },
  '/msos': {
    category: 'For Stakeholders',
    title: 'Managed Service Organizations',
    subtitle: 'Standardize patient engagement and administrative operations across your entire physician network.',
    image: '/assets/img/stakeholder-mso.webp',
    imageAlt: 'Healthcare practice administrators collaborating at a conference table',
    highlightsTitle: 'Unified Automation Across Practices',
    highlights: [
      'Centralize patient engagement across multiple affiliated clinics',
      'Deploy consistent, brand-aligned workflows at network scale',
      'Reduce administrative overhead and call center load'
    ],
    cards: [
      { title: 'Multi-Practice Templates', body: 'Configure core scheduling, eligibility, and follow-up workflows once and tailor per clinic.' },
      { title: 'Cross-EHR Connectivity', body: 'Normalize patient outreach and appointment writebacks across disparate clinic systems.' },
      { title: 'Network Telemetry', body: 'Track call deflection, appointment confirmations, and care gap closure across every site.' }
    ]
  },
  '/acos': {
    category: 'For Stakeholders',
    title: 'Accountable Care Organizations',
    subtitle: 'Drive measurable value-based care outcomes, not just interactions.',
    image: '/assets/img/stakeholder-aco.webp',
    imageAlt: 'Physician and nurse discussing a shared care plan in a clinic corridor',
    highlightsTitle: 'Aligned With Value-Based Reimbursement',
    highlights: [
      'Improve HEDIS and quality scores for compliance and shared savings',
      'Automate Annual Wellness Visit (AWV) and chronic care management workflows',
      'Deterministic AI aligned with value-based clinical protocols'
    ],
    cards: [
      { title: 'AWV Completion Lift', body: 'Automate outreach, pre-visit screening, and scheduling for attributed Medicare beneficiaries.' },
      { title: 'Post-Discharge Transitions', body: 'Reach patients within 48 hours of discharge to reduce avoidable readmissions.' },
      { title: 'Chronic Care Adherence', body: 'Monitor symptoms and medication adherence between visits with automated clinician escalation.' }
    ]
  },
  '/providers': {
    category: 'For Stakeholders',
    title: 'Providers & Health Systems',
    subtitle: 'Reduce administrative burden and staff burnout while elevating patient engagement.',
    image: '/assets/img/stakeholder-providers.webp',
    imageAlt: 'Primary care physician speaking with a patient in a clinical setting',
    highlightsTitle: 'Support Clinical Workflows Without Disruption',
    highlights: [
      'Automate pre-visit eligibility, patient outreach, and post-visit follow-ups',
      'Reduce front-desk phone volume and call center wait times',
      'Connect cleanly with EHR and scheduling workflows'
    ],
    cards: [
      { title: 'Pre-Visit Readiness', body: 'Verify insurance coverage and deliver visit prep instructions before patients arrive.' },
      { title: 'No-Show Reduction', body: 'Interactive Voice and SMS reminders let patients confirm or reschedule seamlessly.' },
      { title: 'Clinical Escalation Safety', body: 'Flag concerning post-visit symptoms immediately to nursing triage teams.' }
    ]
  },
  '/homecareagencies': {
    category: 'For Stakeholders',
    title: 'Home Care Agencies',
    subtitle: 'Coordinate care beyond the clinic walls with proactive patient and caregiver check-ins.',
    image: '/assets/img/stakeholder-homecare.webp',
    imageAlt: 'Home care clinician reviewing mobile check-in steps with an older patient',
    highlightsTitle: 'Continuous Home-Care Coordination',
    highlights: [
      'Automate patient wellness check-ins and home-visit reminders',
      'Coordinate caregiver scheduling confirmations and shift updates',
      'Improve care plan adherence with consistent, friendly outreach'
    ],
    cards: [
      { title: 'Visit Readiness & Confirmation', body: 'Confirm patient availability and prep needs prior to clinician or aide home visits.' },
      { title: 'Medication & Care Adherence', body: 'Support older adults with calm voice check-ins between scheduled home visits.' },
      { title: 'Caregiver Coordination', body: 'Automate shift confirmations and schedule updates without manual phone trees.' }
    ]
  },
  '/publicsector': {
    category: 'For Stakeholders',
    title: 'Public Sector',
    subtitle: 'Reach diverse populations at scale: securely, reliably, and in multiple languages.',
    image: '/assets/img/stakeholder-public.webp',
    imageAlt: 'Clinicians assisting community members in a public health clinic',
    highlightsTitle: 'Engineered for Public Health Scale & Trust',
    highlights: [
      'Large-scale preventive outreach and member education campaigns',
      'Multilingual voice and digital interactions across communities',
      'HITRUST, SOC 2, and HIPAA-compliant architecture'
    ],
    cards: [
      { title: 'Medicaid & Redetermination Outreach', body: 'Guide members clearly through eligibility renewals and coverage questions.' },
      { title: 'Community Health Education', body: 'Deliver accessible wellness and preventive care reminders across Voice, SMS, and Web.' },
      { title: 'Auditable Public-Sector Governance', body: 'Deterministic workflow controls ensure every resident receives accurate, approved guidance.' }
    ]
  },
  '/healthcareworkflows': {
    category: 'Workflows',
    title: 'Healthcare Workflows',
    subtitle: 'Deterministic, auditable automation across Operations, Clinical Support, and Patient Engagement.',
    highlightsTitle: 'End-to-End Healthcare Workflow Coverage',
    highlights: [
      'Process & Benefits: Coverage checks, deductibles, out-of-pocket & prior auth status',
      'Operations: Provider eligibility hotlines, scheduling, and no-show reduction',
      'Clinical Support & Engagement: Post-discharge check-ins, AWVs, and chronic care'
    ],
    sections: [
      {
        id: 'process',
        title: 'Process & Benefits',
        body: 'Sheela explains plan benefits, verifies coverage, deductibles, and out-of-pocket costs, and handles claims and prior authorization status inquiries with full deterministic traceability.'
      },
      {
        id: 'operations',
        title: 'For Operations',
        body: 'Automate pre-visit eligibility verification, run a 24/7 provider hotline, and coordinate appointment scheduling and reminders across EHR and practice management calendars.'
      },
      {
        id: 'clinical',
        title: 'For Clinical Support',
        body: 'Execute post-discharge follow-ups to verify medication understanding, screen for complications, and escalate clinical concerns to nurses and physicians.'
      },
      {
        id: 'engagement',
        title: 'For Patient Engagement',
        body: 'Close Annual Wellness Visit (AWV) and HEDIS care gaps with multilingual Voice, SMS, Web, and Mobile outreach that adapts to your organization’s brand voice.'
      }
    ]
  },
  '/webinar-replay': {
    category: 'Events',
    title: 'Webinar Replay: Deterministic Agentic AI in Healthcare',
    subtitle: 'Watch how payers, ACOs, and provider organizations deploy Sheela safely from pilot population to enterprise scale.',
    highlightsTitle: 'Session Highlights',
    highlights: [
      'Why deterministic state machines eliminate AI hallucinations in clinical workflows',
      'Live walkthrough of Benefits, Eligibility Hotline, and Post-Discharge Check-Ins',
      'HITRUST, SOC 2 Type 2, and HIPAA architecture review'
    ],
    cards: [
      { title: 'Part 1: Clinical & Operational Guardrails', body: 'How existing SOPs become deterministic, auditable conversational workflows.' },
      { title: 'Part 2: EHR & Payer System Integration', body: 'Pulling and pushing eligibility, scheduling, and follow-up outcomes automatically.' },
      { title: 'Part 3: Pilot Measurement & Rollout', body: 'Structuring a 30-day pilot population with clinician review gates before scaling.' }
    ]
  },
  '/about-us': {
    category: 'Company',
    title: 'About QurHealth',
    subtitle: '12+ years building the world’s largest quality healthcare data infrastructure, now powering Sheela, our Agentic AI platform.',
    highlightsTitle: 'Healthcare-First Since Day One',
    highlights: [
      'Headquartered in Austin, Texas serving health plans, ACOs, and providers',
      'Cloud infrastructure that is HITRUST certified, SOC 2 certified, and HIPAA compliant',
      'Purpose-built deterministic AI engineered for real-world clinical and administrative trust'
    ],
    cards: [
      { title: 'Privacy & Security Front and Center', body: 'We architected QurHealth’s cloud around HITRUST, SOC 2 Type 2, and HIPAA standards before writing a single workflow.' },
      { title: 'Beyond Generic Chatbots', body: 'Healthcare cannot afford unpredictable responses. Sheela pairs natural voice with strict deterministic guardrails.' },
      { title: 'Human-in-the-Loop Partnership', body: 'Every workflow is reviewed and approved by your clinical and operational teams prior to deployment.' }
    ]
  },
  '/news': {
    category: 'Company',
    title: 'QurHealth Newsroom',
    subtitle: 'Latest announcements, compliance milestones, and platform releases from QurHealth and Sheela.',
    highlightsTitle: 'Recent Milestones',
    highlights: [
      'Sheela Deterministic Engine expands omnichannel Voice, SMS, Web, and Mobile workflows',
      'QurHealth maintains HITRUST, SOC 2 Type 2, and HIPAA compliance across cloud infrastructure',
      'Expanded stakeholder workflows for MCOs, MSOs, ACOs, and Home Care Agencies'
    ],
    cards: [
      { title: 'Sheela Platform Release', body: 'Deterministic state-machine orchestration now unifies inbound provider hotlines and outbound post-discharge outreach.' },
      { title: 'HITRUST & SOC 2 Certification', body: 'Continued independent validation of QurHealth’s enterprise healthcare security and privacy controls.' },
      { title: 'Multilingual Care Gap Outreach', body: 'New language models tuned for empathetic Annual Wellness Visit and chronic care conversations.' }
    ]
  },
  '/blog': {
    category: 'Insights',
    title: 'QurHealth Clinical AI Blog',
    subtitle: 'Perspectives on deterministic healthcare AI, care gap closure, and safe workflow automation.',
    highlightsTitle: 'Featured Briefings',
    highlights: [
      'Why Healthcare AI Needs Deterministic State Machines, Not Freeform Chatbots',
      'Designing Post-Discharge Voice Follow-Ups That Reduce Readmissions',
      'How Health Plans Automate Benefits & Prior Auth Calls Without Losing Trust'
    ],
    cards: [
      { title: 'Deterministic Guardrails in Practice', body: 'Learn how separating natural language understanding from strict SOP state transitions prevents clinical hallucinations.' },
      { title: 'Closing AWV Care Gaps With Voice + SMS', body: 'Combining calm voice outreach with instant calendar booking lifts preventive visit completion.' },
      { title: 'EHR Integration Playbook', body: 'How to move from a focused pilot population to organization-wide automation with clinician approval.' }
    ]
  },
  '/contact-us': {
    category: 'Request Demo',
    title: 'Request a Guided Sheela Demo',
    subtitle: 'See how Sheela automates benefits questions, eligibility checks, document workflows, and patient follow-ups inside our HITRUST-certified platform.',
    isContactPage: true
  },
  '/login': {
    category: 'Enterprise Portal',
    title: 'Enterprise Workspace Sign-In',
    subtitle: 'Access your organization’s HITRUST-certified Sheela console, live PDF/document intake pipelines, EHR connectors, and clinician review queues.',
    isLoginPage: true
  },
  '/privacypolicy': {
    category: 'Legal & Trust',
    title: 'Privacy Policy',
    subtitle: 'QurHealth Inc. is committed to protecting member, patient, and enterprise partner privacy across all services.',
    highlightsTitle: 'Core Privacy Commitments',
    highlights: [
      'HITRUST certified, SOC 2 Type 2 certified, and HIPAA compliant cloud infrastructure',
      'Strict role-based access controls, encryption in transit and at rest, and audit logging',
      'Public website preview tools do not store or process Protected Health Information (PHI)'
    ],
    cards: [
      { title: 'Information We Collect', body: 'When you request a demo via Contact Us, we collect only the business contact details you submit to respond to your inquiry.' },
      { title: 'Enterprise PHI Handling', body: 'Production healthcare data and document workflows operate solely under executed Business Associate Agreements (BAAs).' },
      { title: 'Contact Privacy Officer', body: 'Questions regarding privacy or compliance can be sent to info@qurhealth.com or QurHealth Inc, 12600 Hill Country Blvd, Suite R-275, Austin, TX 78738.' }
    ]
  },
  '/design-system': {
    category: 'Design System',
    title: 'QurHealth Design System',
    subtitle: 'Live interactive foundations, luminous healthcare OKLCH tokens, typography, UI components, and 3D/motion primitives powering every QurHealth & Sheela page.',
    isDesignSystemPage: true
  },
  '/design_system': {
    category: 'Design System',
    title: 'QurHealth Design System',
    subtitle: 'Live interactive foundations, luminous healthcare OKLCH tokens, typography, UI components, and 3D/motion primitives powering every QurHealth & Sheela page.',
    isDesignSystemPage: true
  },
  '/termsofuse': {
    category: 'Legal & Trust',
    title: 'Terms of Use',
    subtitle: 'Terms governing access to QurHealth’s informational website and guided Sheela workflow previews.',
    highlightsTitle: 'Key Usage Terms',
    highlights: [
      'Public website content and guided simulations are provided for informational purposes only',
      'Public previews do not constitute medical advice, clinical diagnosis, or HIPAA-covered treatment',
      'Enterprise deployment of Sheela is governed by separate Master Services Agreements and BAAs'
    ],
    cards: [
      { title: 'Permitted Use', body: 'Visitors may explore QurHealth capabilities, read documentation, and submit enterprise demo inquiries.' },
      { title: 'Clinical Judgment', body: 'Sheela is designed to assist healthcare operations and clinicians; medical decisions remain with licensed professionals.' },
      { title: 'Intellectual Property', body: 'All QurHealth, Sheela, and platform materials are © 2026 Qur Health. All Rights Reserved.' }
    ]
  }
};

function renderSubpage3DShowcase(page) {
  return `
    <div class="hc-3d-stage" data-hc-3d-stage>
      <div class="hc-3d-stage__top">
        <span class="hc-3d-stage__badge"><span class="hc-ecg-dot"></span>3D CLINICAL ENGINE · ${page.category.toUpperCase()}</span>
        <div class="hc-3d-modes" role="tablist" aria-label="3D simulation mode">
          <button type="button" class="hc-3d-mode is-active" data-mode="voice" role="tab" aria-selected="true">Voice AI</button>
          <button type="button" class="hc-3d-mode" data-mode="ehr" role="tab" aria-selected="false">EHR Sync</button>
          <button type="button" class="hc-3d-mode" data-mode="guardrails" role="tab" aria-selected="false">Guardrails</button>
        </div>
      </div>

      <div class="hc-3d-grid">
        <div class="hc-3d-orb-box">
          <canvas class="hc-3d-sphere-canvas" aria-hidden="true"></canvas>
          <span class="hc-3d-orb-caption" data-orb-caption>Real-Time Conversational Neural Lattice</span>
        </div>

        <div class="hc-kpi-panel">
          <div class="hc-kpi-grid">
            <div class="hc-kpi-card">
              <span class="hc-progress-ring" aria-hidden="true">
                <svg viewBox="0 0 42 42" width="42" height="42">
                  <circle class="hc-ring-track" cx="21" cy="21" r="16" />
                  <circle class="hc-ring-fill" cx="21" cy="21" r="16" data-pct="0.99" />
                </svg>
              </span>
              <div>
                <strong class="hc-kpi-val" data-count-to="99.4" data-suffix="%">99.4%</strong>
                <small>SOP Adherence</small>
              </div>
            </div>

            <div class="hc-kpi-card">
              <span class="hc-progress-ring" aria-hidden="true">
                <svg viewBox="0 0 42 42" width="42" height="42">
                  <circle class="hc-ring-track" cx="21" cy="21" r="16" />
                  <circle class="hc-ring-fill" cx="21" cy="21" r="16" data-pct="0.92" />
                </svg>
              </span>
              <div>
                <strong class="hc-kpi-val" data-count-to="178" data-suffix="ms">178ms</strong>
                <small>Voice Latency</small>
              </div>
            </div>

            <div class="hc-kpi-card">
              <span class="hc-progress-ring" aria-hidden="true">
                <svg viewBox="0 0 42 42" width="42" height="42">
                  <circle class="hc-ring-track" cx="21" cy="21" r="16" />
                  <circle class="hc-ring-fill" cx="21" cy="21" r="16" data-pct="1.0" />
                </svg>
              </span>
              <div>
                <strong class="hc-kpi-val" data-count-to="100" data-suffix="%">100%</strong>
                <small>HIPAA Audited</small>
              </div>
            </div>

            <div class="hc-kpi-card">
              <span class="hc-progress-ring" aria-hidden="true">
                <svg viewBox="0 0 42 42" width="42" height="42">
                  <circle class="hc-ring-track" cx="21" cy="21" r="16" />
                  <circle class="hc-ring-fill" cx="21" cy="21" r="16" data-pct="0.96" />
                </svg>
              </span>
              <div>
                <strong class="hc-kpi-val" data-count-to="24" data-suffix="/7">24/7</strong>
                <small>Triage Active</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSubpageMarquee() {
  const items = [
    'HIPAA Compliant',
    'HITRUST R2 Certified',
    'SOC 2 Type 2 Audited',
    'HL7 &amp; FHIR EHR Sync',
    'Deterministic Guardrails',
    'Zero Hallucination',
    'Multilingual Voice AI',
    '24/7 Clinical Escalation'
  ];
  const pills = items
    .map((label) => `<span class="marquee-pill"><span class="marquee-pill__dot" aria-hidden="true"></span>${label}</span>`)
    .join('');
  return `
    <div class="subpage-marquee" aria-label="Healthcare compliance and platform capabilities">
      <div class="marquee-track">
        <div class="marquee-group">${pills}</div>
        <div class="marquee-group" aria-hidden="true">${pills}</div>
      </div>
    </div>
  `;
}

function renderSubpage() {
  const root = document.getElementById('subpage-root');
  if (!root) return;

  const rawPath = window.location.pathname
    .replace(/\/index\.html$/i, '')
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '') || '/about-us';
  const matchedPath = PAGES[rawPath]
    ? rawPath
    : Object.keys(PAGES).find((key) => rawPath.endsWith(key));
  const page = PAGES[matchedPath] || PAGES['/about-us'];

  document.title = `${page.title} | Sheela by QurHealth`;

  if (page.isDesignSystemPage) {
    renderDesignSystemPage(root, page);
    return;
  }

  if (page.isLoginPage) {
    root.innerHTML = `
      <section class="subpage-hero">
        <div class="container">
          <nav class="subpage-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>${page.category}</span>
          </nav>
          <h1 class="subpage-hero__title" data-split-hero>${page.title}</h1>
          <p class="subpage-hero__lead">${page.subtitle}</p>
        </div>
      </section>

      <section class="section">
        <div class="container demo-layout">
          <div class="demo-form-card">
            <h2 class="section-title">Sign In to Your QurHealth Tenant</h2>
            <p class="section-subtitle">Enter your enterprise work email and organization domain. Active clinical workspaces use SSO or multi-factor authentication.</p>

            <form class="demo-form" id="enterprise-login-form">
              <div class="demo-field demo-field--full">
                <label for="login-email">Work Email</label>
                <input type="email" id="login-email" name="email" required placeholder="clinician@organization.org">
              </div>
              <div class="demo-field demo-field--full">
                <label for="login-tenant">Organization / Tenant ID</label>
                <input type="text" id="login-tenant" name="tenant" required placeholder="e.g. northstar-aco">
              </div>
              <div class="demo-field demo-field--full">
                <button type="submit" class="btn btn--primary">Continue with Enterprise SSO <svg class="m-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></button>
              </div>
            </form>

            <div class="demo-success" id="login-status-msg" hidden aria-live="polite"></div>
          </div>

          <aside class="demo-info-card">
            <h3>Need Workspace Provisioning?</h3>
            <p>Live document and PDF automation, EHR integration, and patient follow-up workflows are provisioned per organization under a HIPAA BAA.</p>
            <ul class="demo-info-list">
              <li>
                <strong>Security Standard</strong>
                HITRUST Certified, SOC 2 Type 2, HIPAA Compliant
              </li>
              <li>
                <strong>Support Desk</strong>
                <a href="mailto:info@qurhealth.com">info@qurhealth.com</a> (614-929-3334)
              </li>
            </ul>
            <div class="demo-info-actions">
              <a class="btn btn--accent" href="/contact-us">Request Enterprise Access</a>
              <a class="btn btn--secondary" href="/">Back to Homepage</a>
            </div>
          </aside>
        </div>
        <div class="container">${renderSubpageMarquee()}</div>
        <div class="container">${renderSubpage3DShowcase(page)}</div>
      </section>
    `;

    const loginForm = document.getElementById('enterprise-login-form');
    const loginMsg = document.getElementById('login-status-msg');
    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const tenant = document.getElementById('login-tenant')?.value?.trim() || 'your organization';
      loginMsg.hidden = false;
      loginMsg.textContent = `Tenant "${tenant}" requires provisioned enterprise SSO credentials. If your organization is evaluating Sheela, please schedule a guided walkthrough on Contact Us.`;
    });
    return;
  }

  if (page.isContactPage) {
    root.innerHTML = `
      <section class="subpage-hero">
        <div class="container">
          <nav class="subpage-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>${page.category}</span>
          </nav>
          <h1 class="subpage-hero__title" data-split-hero>${page.title}</h1>
          <p class="subpage-hero__lead">${page.subtitle}</p>
        </div>
      </section>

      <section class="section">
        <div class="container demo-layout">
          <div class="demo-form-card">
            <h2 class="section-title">Schedule Your Enterprise Demo</h2>
            <p class="section-subtitle">Tell us about your organization and target healthcare workflows. Our clinical AI specialists will configure a live walkthrough tailored to your SOPs and EHR environment.</p>

            <form class="demo-form" id="demo-request-form">
              <div class="demo-field">
                <label for="demo-name">Full Name</label>
                <input type="text" id="demo-name" name="name" required placeholder="Your full name">
              </div>
              <div class="demo-field">
                <label for="demo-email">Work Email</label>
                <input type="email" id="demo-email" name="email" required placeholder="name@organization.org">
              </div>
              <div class="demo-field">
                <label for="demo-org">Organization Name</label>
                <input type="text" id="demo-org" name="organization" required placeholder="Organization name">
              </div>
              <div class="demo-field">
                <label for="demo-role">Organization Type</label>
                <select id="demo-role" name="stakeholder">
                  <option>Health Plan &amp; Payers</option>
                  <option>Managed Care Organization (MCO)</option>
                  <option>Managed Service Organization (MSO)</option>
                  <option>Accountable Care Organization (ACO)</option>
                  <option>Provider / Health System</option>
                  <option>Home Care Agency</option>
                  <option>Public Sector</option>
                </select>
              </div>
              <div class="demo-field demo-field--full">
                <label for="demo-workflow">Primary Workflow Interest</label>
                <select id="demo-workflow" name="workflow">
                  <option>Benefits &amp; Eligibility Verification</option>
                  <option>Document / PDF &amp; Claims Workflow Automation</option>
                  <option>Post-Discharge &amp; Chronic Care Follow-Ups</option>
                  <option>Annual Wellness Visits (AWV) &amp; Care Gap Closure</option>
                  <option>Provider Hotline &amp; Appointment Scheduling</option>
                </select>
              </div>
              <div class="demo-field demo-field--full">
                <label for="demo-notes">Workflow Details or Timeline (Optional)</label>
                <textarea id="demo-notes" name="notes" placeholder="Share your EHR, channels (Voice/SMS/Web), or pilot goals…"></textarea>
              </div>
              <div class="demo-field demo-field--full">
                <button type="submit" class="btn btn--primary">Request Guided Demo <svg class="m-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></button>
              </div>
            </form>

            <div class="demo-success" id="demo-success-msg" hidden aria-live="polite"></div>
          </div>

          <aside class="demo-info-card">
            <h3>Enterprise Trust &amp; Direct Contact</h3>
            <p>All live clinical workflows, PDF/document intake, and EHR integrations operate inside QurHealth’s HITRUST-certified, SOC 2 Type 2, and HIPAA-compliant cloud.</p>
            <ul class="demo-info-list">
              <li>
                <strong>Headquarters</strong>
                QurHealth Inc, 12600 Hill Country Blvd, Suite R-275, Austin, TX 78738
              </li>
              <li>
                <strong>Email</strong>
                <a href="mailto:info@qurhealth.com">info@qurhealth.com</a>
              </li>
              <li>
                <strong>Phone</strong>
                <a href="tel:6149293334">614-929-3334</a>
              </li>
              <li>
                <strong>Deployment Model</strong>
                Pilot population launch, clinical review gate, organization-wide scaling
              </li>
            </ul>
            <div class="demo-info-actions">
              <a class="btn btn--accent" href="/">Back to Homepage</a>
            </div>
          </aside>
        </div>
        <div class="container">${renderSubpageMarquee()}</div>
        <div class="container">${renderSubpage3DShowcase(page)}</div>
      </section>
    `;

    const form = document.getElementById('demo-request-form');
    const msg = document.getElementById('demo-success-msg');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('demo-name')?.value?.trim() || 'there';
      const org = document.getElementById('demo-org')?.value?.trim() || 'your organization';
      const workflow = document.getElementById('demo-workflow')?.value || 'Sheela workflows';
      msg.hidden = false;
      msg.textContent = `Thank you, ${name}. Your demo request for ${org} (${workflow}) has been recorded. Our QurHealth team will reach out via email or phone (614-929-3334) to schedule your guided walkthrough.`;
      form.reset();
    });
    return;
  }

  const rightMedia = page.image
    ? `<div class="subpage-media-card"><img src="${page.image}" alt="${page.imageAlt || page.title}" width="800" height="640"></div>`
    : `<div class="subpage-panel-card">
        <span class="subpage-panel-card__kicker">${page.category}</span>
        <h2>${page.highlightsTitle || 'Platform Highlights'}</h2>
        <ul>${(page.highlights || []).map((h) => `<li>${h}</li>`).join('')}</ul>
      </div>`;

  const bodyBlocks = page.sections
    ? `<div class="subpage-grid subpage-grid--2">
        ${page.sections
          .map(
            (s, i) => `
            <article class="subpage-card" id="${s.id}">
              <span class="subpage-card__num">0${i + 1}</span>
              <h3>${s.title}</h3>
              <p>${s.body}</p>
            </article>`
          )
          .join('')}
      </div>`
    : `<div class="subpage-grid">
        ${(page.cards || [])
          .map(
            (c, i) => `
            <article class="subpage-card">
              <span class="subpage-card__num">0${i + 1}</span>
              <h3>${c.title}</h3>
              <p>${c.body}</p>
            </article>`
          )
          .join('')}
      </div>`;

  root.innerHTML = `
    <section class="subpage-hero">
      <div class="container subpage-hero__grid">
        <div>
          <nav class="subpage-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>${page.category}</span>
          </nav>
          <h1 class="subpage-hero__title" data-split-hero>${page.title}</h1>
          <p class="subpage-hero__lead">${page.subtitle}</p>
          <div class="subpage-hero__actions">
            <a class="btn btn--primary" href="/contact-us">Request Demo <svg class="m-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></a>
            <a class="btn btn--secondary" href="/">Back to Homepage</a>
          </div>
        </div>
        <div>${rightMedia}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="pipeline-bar" aria-label="Automated Clinical Data Pipeline">
          <div class="pipeline-node">
            <span class="pipeline-node__dot"></span>
            <span>EHR &amp; Payer SOPs</span>
          </div>
          <div class="pipeline-node pipeline-node--core">
            <span class="pipeline-node__dot"></span>
            <span>Sheela Deterministic AI</span>
          </div>
          <div class="pipeline-node">
            <span class="pipeline-node__dot"></span>
            <span>Care Team &amp; Audit Queue</span>
          </div>
        </div>

        ${renderSubpageMarquee()}

        <h2 class="section-title" data-split-reveal>How Sheela Delivers Safely at Scale</h2>
        ${bodyBlocks}

        ${renderSubpage3DShowcase(page)}
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="final-cta__card">
          <div class="final-cta__avatar">
            <img src="/assets/brand/sheela.webp" alt="Sheela" width="148" height="148">
          </div>
          <div>
            <h2 class="section-title">Get Sheela</h2>
            <p class="final-cta__lead">Ready to automate healthcare conversations safely?</p>
          </div>
          <div>
            <a class="btn btn--primary" href="/contact-us">Contact for Demo <svg class="m-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></a>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderDesignSystemPage(root, page) {
  const swatches = [
    { name: 'Sheela Ocean-Cobalt', token: '--color-brand', val: 'oklch(49.5% 0.215 254)', role: 'Primary Gradient CTA & Brand Accent', badge: '5.5:1 AA', group: 'Accent' },
    { name: 'QurHealth Electric Aqua', token: '--color-mint', val: 'oklch(85.5% 0.152 204)', role: 'Logo-Matched Dark Stage Glow', badge: '12.1:1 AAA', group: 'Dark Accent' },
    { name: 'QurHealth Cerulean-Teal', token: '--color-cobalt', val: 'oklch(48.5% 0.118 214)', role: 'Logo-Matched Secondary Accent', badge: '5.0:1 AA', group: 'Accent' },
    { name: 'Deep Midnight Sapphire', token: '--color-obsidian', val: 'oklch(17.5% 0.068 256)', role: 'Header, Dark Stages & Footer', badge: 'Sapphire', group: 'Surface' },
    { name: 'Luminous Glacier Ice', token: '--color-cyan', val: 'oklch(84% 0.095 226)', role: 'Dark-Surface Telemetry & Nodes', badge: '11.4:1 AAA', group: 'Dark Accent' },
    { name: 'Glacier-Cyan Silk', token: '--base-100', val: 'oklch(95.2% 0.022 222)', role: 'Unified Colored Body Canvas', badge: 'Canvas', group: 'Surface' },
    { name: 'Aqua-Sky Silk Band', token: '--color-surface-alt', val: 'oklch(92.4% 0.034 218)', role: 'Alternating Section Band', badge: 'Alt Band', group: 'Surface' },
    { name: 'Liquid Glass White', token: '--base-200', val: 'oklch(100% 0 0 / 0.86)', role: 'Refractive Frosted Glass Cards', badge: 'Liquid Glass', group: 'Surface' },
    { name: 'Live Telemetry Spark', token: '--color-coral-vivid', val: 'oklch(66% 0.21 30)', role: 'Heartbeat & Active Pulse Spark', badge: 'Pulse', group: 'Semantic' },
    { name: 'Midnight Indigo Ink', token: '--base-content', val: 'oklch(18.5% 0.058 254)', role: 'Primary Display & Body Ink', badge: '14.8:1 AAA', group: 'Ink' }
  ];

  const spacings = [
    { token: '--space-xs', px: '8px' },
    { token: '--space-sm', px: '12px' },
    { token: '--space-md', px: '16px' },
    { token: '--space-lg', px: '24px' },
    { token: '--space-xl', px: '40px' },
    { token: '--space-2xl', px: '64px' }
  ];

  const curves = [
    { name: 'Strong Ease-Out', token: '--ease-out', val: 'cubic-bezier(0.23, 1, 0.32, 1)', use: 'UI entrances, buttons, dropdowns' },
    { name: 'Spring Settle', token: '--ease-spring', val: 'cubic-bezier(0.22, 1, 0.36, 1)', use: '3D cards, Figma handles, tabs' },
    { name: 'Smooth In-Out', token: '--ease-in-out', val: 'cubic-bezier(0.77, 0, 0.175, 1)', use: 'On-screen movement & morphs' },
    { name: 'iOS Drawer Curve', token: '--ease-drawer', val: 'cubic-bezier(0.32, 0.72, 0, 1)', use: 'Mobile drawer & sheets' }
  ];

  root.innerHTML = `
    <section class="subpage-hero">
      <div class="container subpage-hero__grid">
        <div>
          <nav class="subpage-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>Design System</span>
          </nav>
          <h1 class="subpage-hero__title" data-split-hero>${page.title}</h1>
          <p class="subpage-hero__lead">${page.subtitle}</p>
          <div class="subpage-hero__actions">
            <a class="btn btn--primary" href="#ds-playground">
              <span>Component Playground</span>
              <span class="btn__badge" aria-hidden="true"><svg class="m-arrow" viewBox="0 0 14 14"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></span>
            </a>
            <a class="btn btn--secondary" href="#ds-colors">Token Explorer</a>
            <a class="btn btn--accent" href="#ds-motion">3D &amp; WebGL Lab</a>
          </div>
        </div>
        <div class="subpage-panel-card">
          <span class="subpage-panel-card__kicker">v2026.4 · Geist × Carbon × Polaris Architecture</span>
          <h2>Complete Application Design System (All 26 Routes)</h2>
          <ul>
            <li>Harmonized directly to the QurHealth Turquoise-Cyan Logo &amp; Sheela AI Cobalt</li>
            <li>Searchable OKLCH token table, live Component Playground &amp; copyable HTML</li>
            <li>Do / Don't governance cards, WCAG 2.1 AA/AAA &amp; keyboard matrix</li>
            <li>Live WebGL fluid shader, 3D orbital sphere, 4D tesseract &amp; ECG telemetry</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section ds-portal-section">
      <div class="container ds-portal-shell">
        <aside class="ds-sidebar" aria-label="Design System navigation">
          <div class="ds-sidebar__head">
            <span class="ds-version-pill">QurHealth DS · v2026.4</span>
            <label for="ds-token-search" class="sr-only">Filter design tokens</label>
            <input type="search" id="ds-token-search" class="ds-search-input" placeholder="Search tokens (e.g. aqua, ink)...">
          </div>

          <nav class="ds-side-nav">
            <span class="ds-side-group">Foundations</span>
            <a href="#ds-colors" class="ds-side-link is-active">01 · Colors &amp; Token Table</a>
            <a href="#ds-typography" class="ds-side-link">02 · Typography Scale</a>
            <a href="#ds-spacing" class="ds-side-link">03 · Spacing &amp; Liquid Glass</a>

            <span class="ds-side-group">Components &amp; Governance</span>
            <a href="#ds-playground" class="ds-side-link">04 · Component Playground</a>
            <a href="#ds-guidelines" class="ds-side-link">05 · Do &amp; Don't Rules</a>

            <span class="ds-side-group">Motion &amp; Architecture</span>
            <a href="#ds-motion" class="ds-side-link">06 · Motion, 3D &amp; WebGL Lab</a>
            <a href="#ds-architecture" class="ds-side-link">07 · Accessibility &amp; 26 Routes</a>
          </nav>
        </aside>

        <div class="ds-main">
          <!-- 01 · Colors & Searchable Semantic Token Table -->
          <div class="ds-block" id="ds-colors">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>01 · Color Palette &amp; Semantic Token Explorer</h2>
              <p class="section-subtitle">Click any swatch or Copy button to copy its CSS variable. Use the sidebar search to filter tokens live.</p>
            </div>

            <div class="ds-swatch-grid" id="ds-swatch-grid">
              ${swatches
                .map(
                  (s) => `
                  <button type="button" class="ds-swatch" data-copy-token="var(${s.token})" data-token-meta="${(s.name + ' ' + s.token + ' ' + s.role + ' ' + s.group).toLowerCase()}">
                    <span class="ds-swatch__color" style="background-color: var(${s.token});">
                      <span class="ds-swatch__badge">${s.badge}</span>
                    </span>
                    <span class="ds-swatch__meta">
                      <strong>${s.name}</strong>
                      <code>${s.token}</code>
                      <small>${s.role}</small>
                    </span>
                  </button>`
                )
                .join('')}
            </div>

            <div class="ds-table-wrap">
              <table class="ds-token-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Role</th>
                    <th>OKLCH Value</th>
                    <th>Contrast</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody id="ds-token-tbody">
                  ${swatches
                    .map(
                      (s) => `
                      <tr data-token-meta="${(s.name + ' ' + s.token + ' ' + s.role + ' ' + s.group).toLowerCase()}">
                        <td><span class="ds-dot-chip" style="background-color: var(${s.token});"></span><code>${s.token}</code></td>
                        <td>${s.role}</td>
                        <td><code>${s.val}</code></td>
                        <td><span class="ds-badge-mini">${s.badge}</span></td>
                        <td><button type="button" class="ds-copy-mini" data-copy-token="var(${s.token})">Copy</button></td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- 02 · Typography -->
          <div class="ds-block" id="ds-typography">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>02 · Typography &amp; Hierarchy</h2>
              <p class="section-subtitle">Bricolage Grotesque for expressive clinical headlines, DM Sans for effortless readability, and JetBrains Mono for tabular telemetry figures.</p>
            </div>

            <div class="ds-type-stack">
              <div class="subpage-card ds-type-row">
                <span class="subpage-card__num">Display H1 · Bricolage Grotesque 800 · clamp(2.5rem, 4.5vw, 3.85rem)</span>
                <p class="ds-sample-h1">Healthcare That Continues Beyond The Visit</p>
              </div>
              <div class="subpage-card ds-type-row">
                <span class="subpage-card__num">Section H2 · Bricolage Grotesque 700 · clamp(2.125rem, 3.25vw, 2.8rem)</span>
                <p class="ds-sample-h2">Deterministic AI Guardrails at Clinical Scale</p>
              </div>
              <div class="subpage-card ds-type-row">
                <span class="subpage-card__num">Body &amp; Lead · DM Sans 400 / 600 · 1rem / 1.6</span>
                <p class="ds-sample-body">Sheela handles benefits verification, pre-visit eligibility checks, post-discharge follow-ups, and Annual Wellness Visit scheduling with 100% auditable clinical workflows.</p>
              </div>
              <div class="subpage-card ds-type-row">
                <span class="subpage-card__num">Telemetry · JetBrains Mono 700 · Tabular Nums</span>
                <div class="ds-mono-row">
                  <span>178ms Voice Latency</span>
                  <span>99.4% SOP Adherence</span>
                  <span>0.0% Drift</span>
                  <span>100% Auditable</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 03 · Spacing, Radii & Liquid Glass Elevation -->
          <div class="ds-block" id="ds-spacing">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>03 · 4px Spacing Scale, Radii &amp; Liquid Glass Elevation</h2>
              <p class="section-subtitle">Geometric 4px rhythm paired with Apple Liquid Glass specular top-rim shadows across light and dark surfaces.</p>
            </div>

            <div class="ds-split-2">
              <div class="subpage-card">
                <h3>Spacing Tokens</h3>
                <div class="ds-space-list">
                  ${spacings
                    .map(
                      (sp) => `
                      <div class="ds-space-item">
                        <code>${sp.token}</code>
                        <span class="ds-space-bar" style="width: ${sp.px};"></span>
                        <small>${sp.px}</small>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="subpage-card">
                <h3>Border Radii &amp; Elevation</h3>
                <div class="ds-radius-grid">
                  <div class="ds-radius-box" style="border-radius: var(--radius-xs); box-shadow: var(--shadow-xs);"><span>xs · 8px</span></div>
                  <div class="ds-radius-box" style="border-radius: var(--radius-sm); box-shadow: var(--shadow-sm);"><span>sm · 12px</span></div>
                  <div class="ds-radius-box" style="border-radius: var(--radius-md); box-shadow: var(--shadow-md);"><span>md · 16px</span></div>
                  <div class="ds-radius-box" style="border-radius: var(--radius-pill); box-shadow: var(--shadow-lg);"><span>pill · 9999px</span></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 04 · Interactive Component Playground (Geist × Polaris Style) -->
          <div class="ds-block" id="ds-playground">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>04 · Live Interactive Component Playground</h2>
              <p class="section-subtitle">Toggle button variants, light/dark surfaces, and disabled states in real time—and copy the exact production HTML markup.</p>
            </div>

            <div class="ds-playground-card">
              <div class="ds-pg-toolbar">
                <div class="ds-pg-group" role="group" aria-label="Button variant">
                  <span class="ds-pg-label">Variant</span>
                  <button type="button" class="ds-pg-pill is-active" data-pg-variant="primary">Primary</button>
                  <button type="button" class="ds-pg-pill" data-pg-variant="secondary">Secondary</button>
                  <button type="button" class="ds-pg-pill" data-pg-variant="accent">Accent</button>
                </div>
                <div class="ds-pg-group" role="group" aria-label="Surface theme">
                  <span class="ds-pg-label">Surface</span>
                  <button type="button" class="ds-pg-pill is-active" data-pg-surface="light">Liquid Glass</button>
                  <button type="button" class="ds-pg-pill" data-pg-surface="dark">Midnight Sapphire</button>
                </div>
                <div class="ds-pg-group" role="group" aria-label="Interactive state">
                  <span class="ds-pg-label">State</span>
                  <button type="button" class="ds-pg-pill is-active" data-pg-state="default">Interactive</button>
                  <button type="button" class="ds-pg-pill" data-pg-state="disabled">Disabled</button>
                </div>
              </div>

              <div class="ds-pg-stage" id="ds-pg-stage">
                <button type="button" class="btn btn--primary" id="ds-pg-preview-btn">
                  <span>Request Guided Demo</span>
                  <span class="btn__badge" aria-hidden="true"><svg class="m-arrow" viewBox="0 0 14 14"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></span>
                </button>
              </div>

              <div class="ds-pg-codebar">
                <pre><code id="ds-pg-code"></code></pre>
                <button type="button" class="ds-copy-mini" id="ds-pg-copy">Copy HTML</button>
              </div>
            </div>

            <div class="ds-component-grid" style="margin-top: var(--space-lg);">
              <div class="subpage-card">
                <span class="subpage-card__num">Badges &amp; Draggable Chips</span>
                <div class="ds-chip-row">
                  <span class="hero__ai-pill"><span class="hero__ai-pill-dot" aria-hidden="true"></span><span>Clinical Voice AI</span></span>
                  <span class="standard-chip"><span>HIPAA</span><span class="standard-chip__badge">Compliant</span></span>
                  <span class="standard-chip"><span>HITRUST R2</span><span class="standard-chip__badge">Certified</span></span>
                  <span class="standard-chip"><span>SOC 2</span><span class="standard-chip__badge">Type 2</span></span>
                </div>
              </div>

              <div class="subpage-card">
                <span class="subpage-card__num">Accessible Form Control</span>
                <div class="demo-field">
                  <label for="ds-sample-input">Organization Name</label>
                  <input id="ds-sample-input" type="text" placeholder="Focus to inspect the WCAG ring…">
                </div>
              </div>

              <div class="subpage-card">
                <span class="subpage-card__num">Live 3-Stage Pipeline</span>
                <div class="pipeline-bar" style="margin: var(--space-sm) 0 0;">
                  <div class="pipeline-node"><span class="pipeline-node__dot"></span><span>Tokens</span></div>
                  <div class="pipeline-node pipeline-node--core"><span class="pipeline-node__dot"></span><span>UI</span></div>
                  <div class="pipeline-node"><span class="pipeline-node__dot"></span><span>3D</span></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 05 · Do & Don't Governance Cards (IBM Carbon × Polaris Style) -->
          <div class="ds-block" id="ds-guidelines">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>05 · Usage Guidelines (Do &amp; Don't)</h2>
              <p class="section-subtitle">Strict visual and accessibility standards governing every page, card, and animation in the QurHealth application.</p>
            </div>

            <div class="ds-dodont-grid">
              <div class="ds-rule-card ds-rule-card--do">
                <span class="ds-rule-tag ds-rule-tag--do">DO · Unified Cyan-Sapphire System</span>
                <h3>Use Semantic OKLCH Tokens Everywhere</h3>
                <p>Pair Glacier-Cyan &amp; Aqua-Sky light bands with Apple Liquid Glass cards and Deep Midnight Sapphire dark stages so all 26 pages feel like one cohesive flagship product.</p>
              </div>
              <div class="ds-rule-card ds-rule-card--dont">
                <span class="ds-rule-tag ds-rule-tag--dont">DON'T · Per-Section Rainbow Drift</span>
                <h3>Avoid Hardcoded Clashing Gradients</h3>
                <p>Never mix unrelated pastel or neon gradients per section or hardcode raw hex colors outside <code>tokens.css</code>—it breaks brand trust and causes uneven pages.</p>
              </div>
              <div class="ds-rule-card ds-rule-card--do">
                <span class="ds-rule-tag ds-rule-tag--do">DO · WCAG AA/AAA &amp; Reduced Motion</span>
                <h3>Keep Content Visible &amp; Accessible</h3>
                <p>Maintain &ge; 5.0:1 text contrast, 44px minimum touch targets, instant keyboard focus rings, and full <code>prefers-reduced-motion: reduce</code> fallbacks with zero opacity traps.</p>
              </div>
              <div class="ds-rule-card ds-rule-card--dont">
                <span class="ds-rule-tag ds-rule-tag--dont">DON'T · Opacity Traps or Blocking Loaders</span>
                <h3>Avoid Heavy Splash Screens or <code>transition: all</code></h3>
                <p>Never hide above-the-fold content behind blocking preloaders or animate layout-thrashing properties; keep micro-interactions under 400ms on GPU transforms.</p>
              </div>
            </div>
          </div>

          <!-- 06 · Motion Curves & 3D/4D/WebGL Lab -->
          <div class="ds-block" id="ds-motion">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>06 · Motion Curves &amp; 3D/4D/WebGL Spatial Lab</h2>
              <p class="section-subtitle">Test spring easing curves live, hyper-fold the 4D Tesseract, and switch modes on the WebGL + 3D Geodesic Medical Sphere stage.</p>
            </div>

            <div class="subpage-card" style="margin-bottom: var(--gap-grid);">
              <div class="ds-curve-head">
                <strong>Live 4D Tesseract (Hypercube) Projection Engine</strong>
                <button type="button" class="btn btn--secondary" id="ds-4d-boost">Hyper-Fold 4D</button>
              </div>
              <p>16 vertices and 32 edges rotated continuously through 4-dimensional XW &amp; ZW planes with stereographic 4D→3D and perspective 3D→2D projection.</p>
              <div class="ds-4d-stage" id="ds-4d-tesseract-stage">
                <span class="ds-4d-badge">4D · XW / ZW STEREOGRAPHIC PROJECTION</span>
              </div>
            </div>

            <div class="ds-curve-grid">
              ${curves
                .map(
                  (c, idx) => `
                  <div class="subpage-card ds-curve-card">
                    <div class="ds-curve-head">
                      <strong>${c.name}</strong>
                      <code>${c.token}</code>
                    </div>
                    <p>${c.use}</p>
                    <div class="ds-curve-track">
                      <span class="ds-curve-ball" id="ds-ball-${idx}" style="transition-timing-function: var(${c.token});"></span>
                    </div>
                    <button type="button" class="btn btn--secondary ds-curve-play" data-ball-idx="${idx}">Test Curve</button>
                  </div>`
                )
                .join('')}
            </div>

            ${renderSubpage3DShowcase({ category: 'WebGL & 3D Lab' })}
          </div>

          <!-- 07 · Accessibility Spec & Complete 26-Route Map -->
          <div class="ds-block" id="ds-architecture">
            <div class="ds-section-head">
              <h2 class="section-title" data-split-reveal>07 · Accessibility Spec &amp; All 26 Application Routes</h2>
              <p class="section-subtitle">Every route shares this exact Design System and passes automated WCAG 2.1 AA verification.</p>
            </div>

            <div class="subpage-grid">
              <article class="subpage-card">
                <span class="subpage-card__num">01 · Core &amp; Platform</span>
                <h3>Sheela AI Platform Routes</h3>
                <p>
                  <a href="/">Homepage</a> ·
                  <a href="/builtforhealthcare">Built for Healthcare</a> ·
                  <a href="/usesexistingknowledge">Existing Knowledge</a> ·
                  <a href="/deterministicengine">Deterministic Engine</a> ·
                  <a href="/customworkflows">Custom Workflows</a> ·
                  <a href="/clinicalandnon-clincialskills">Clinical Skills</a> ·
                  <a href="/voicecapabilities">Voice Capabilities</a> ·
                  <a href="/omnichannel">Omnichannel</a> ·
                  <a href="/multilingual">Multilingual</a>
                </p>
              </article>

              <article class="subpage-card">
                <span class="subpage-card__num">02 · Healthcare Stakeholders</span>
                <h3>Organization Solutions</h3>
                <p>
                  <a href="/healthplans-payers">Health Plans &amp; Payers</a> ·
                  <a href="/mcos">MCOs</a> ·
                  <a href="/msos">MSOs</a> ·
                  <a href="/acos">ACOs</a> ·
                  <a href="/providers">Providers</a> ·
                  <a href="/homecareagencies">Home Care Agencies</a> ·
                  <a href="/publicsector">Public Sector</a> ·
                  <a href="/healthcareworkflows">Workflows</a>
                </p>
              </article>

              <article class="subpage-card">
                <span class="subpage-card__num">03 · Company &amp; Keyboard Spec</span>
                <h3>Routes &amp; WCAG Standards</h3>
                <p>
                  <a href="/about-us">About Us</a> ·
                  <a href="/news">News</a> ·
                  <a href="/blog">Blog</a> ·
                  <a href="/webinar-replay">Webinar Replay</a> ·
                  <a href="/contact-us">Request Demo</a> ·
                  <a href="/login">Login</a> ·
                  <a href="/privacypolicy">Privacy</a> ·
                  <a href="/termsofuse">Terms</a>
                </p>
              </article>
            </div>
          </div>
        </div>
      </div>
      <div class="ds-copy-toast" id="ds-copy-toast" role="status" aria-live="polite" hidden></div>
    </section>
  `;

  const toast = document.getElementById('ds-copy-toast');
  let toastTimer = 0;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  // 1. Wire click-to-copy on swatches & token table
  root.querySelectorAll('[data-copy-token]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const token = btn.dataset.copyToken || '';
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(token).catch(() => {});
      showToast(`Copied ${token}`);
    });
  });

  // 2. Wire live sidebar token search filter
  const searchInput = document.getElementById('ds-token-search');
  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    root.querySelectorAll('[data-token-meta]').forEach((el) => {
      const hay = el.dataset.tokenMeta || '';
      el.hidden = Boolean(q && !hay.includes(q));
    });
  });

  // 3. Wire Interactive Component Playground (Variant / Surface / State + Live HTML Code)
  const pgState = { variant: 'primary', surface: 'light', state: 'default' };
  const pgStage = document.getElementById('ds-pg-stage');
  const pgCode = document.getElementById('ds-pg-code');
  const pgCopy = document.getElementById('ds-pg-copy');

  function updatePlayground() {
    if (!pgStage || !pgCode) return;
    pgStage.classList.toggle('section--dark', pgState.surface === 'dark');
    pgStage.classList.toggle('is-dark-surface', pgState.surface === 'dark');

    const cls = `btn btn--${pgState.variant}`;
    const disAttr = pgState.state === 'disabled' ? ' disabled' : '';
    const inner = pgState.variant === 'primary'
      ? `<span>Request Guided Demo</span>\n  <span class="btn__badge" aria-hidden="true">→</span>`
      : `Request Guided Demo`;

    const markup = `<button type="button" class="${cls}"${disAttr}>\n  ${inner}\n</button>`;
    pgStage.innerHTML = pgState.variant === 'primary'
      ? `<button type="button" class="${cls}"${disAttr}><span>Request Guided Demo</span><span class="btn__badge" aria-hidden="true"><svg class="m-arrow" viewBox="0 0 14 14"><path d="M2 7h9M7.5 3.5L11 7l-3.5 3.5"/></svg></span></button>`
      : `<button type="button" class="${cls}"${disAttr}>Request Guided Demo</button>`;
    pgCode.textContent = markup;
  }

  root.querySelectorAll('[data-pg-variant]').forEach((b) => {
    b.addEventListener('click', () => {
      pgState.variant = b.dataset.pgVariant;
      root.querySelectorAll('[data-pg-variant]').forEach((x) => x.classList.toggle('is-active', x === b));
      updatePlayground();
    });
  });

  root.querySelectorAll('[data-pg-surface]').forEach((b) => {
    b.addEventListener('click', () => {
      pgState.surface = b.dataset.pgSurface;
      root.querySelectorAll('[data-pg-surface]').forEach((x) => x.classList.toggle('is-active', x === b));
      updatePlayground();
    });
  });

  root.querySelectorAll('[data-pg-state]').forEach((b) => {
    b.addEventListener('click', () => {
      pgState.state = b.dataset.pgState;
      root.querySelectorAll('[data-pg-state]').forEach((x) => x.classList.toggle('is-active', x === b));
      updatePlayground();
    });
  });

  pgCopy?.addEventListener('click', () => {
    if (navigator.clipboard?.writeText && pgCode) navigator.clipboard.writeText(pgCode.textContent).catch(() => {});
    showToast('Copied Component HTML');
  });

  updatePlayground();

  // 4. Wire sidebar active-section highlighting on click
  root.querySelectorAll('.ds-side-link').forEach((link) => {
    link.addEventListener('click', () => {
      root.querySelectorAll('.ds-side-link').forEach((l) => l.classList.toggle('is-active', l === link));
    });
  });

  // 5. Wire live motion curve testers
  root.querySelectorAll('.ds-curve-play').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.ballIdx;
      const ball = document.getElementById(`ds-ball-${idx}`);
      if (!ball) return;
      ball.classList.toggle('is-at-end');
    });
  });
}

renderSubpage();
initNav();
initVoiceAgent();
initPolish();
initMotion();
initSpatial3D();
initSpatial4D();
initAnimationsPro();
initHealthcare3D();
initUiMicro();
initWowFx();
initWebGLAndPhysics();
initEngagePro();
