// Deterministic clinical Rx & medical receipt parser + safe Sheela Q&A helper.
// No PHI is persisted or logged; strictly informational verification support.

const MEDICATION_DB = {
  metformin: {
    purpose: 'Type 2 diabetes blood sugar management (biguanide)',
    note: 'Usually taken with meals to reduce stomach upset.'
  },
  lisinopril: {
    purpose: 'Blood pressure & heart protection (ACE inhibitor)',
    note: 'Report persistent dry cough or dizziness to your clinician.'
  },
  atorvastatin: {
    purpose: 'Cholesterol & cardiovascular risk reduction (statin)',
    note: 'Commonly taken once daily; monitor for unexplained muscle soreness.'
  },
  rosuvastatin: {
    purpose: 'Cholesterol management (statin)',
    note: 'Usually taken once daily at any consistent time of day.'
  },
  simvastatin: {
    purpose: 'Cholesterol management (statin)',
    note: 'Typically taken in the evening.'
  },
  amoxicillin: {
    purpose: 'Bacterial infection treatment (penicillin antibiotic)',
    note: 'Complete the full prescribed course unless instructed otherwise.'
  },
  azithromycin: {
    purpose: 'Bacterial infection treatment (macrolide antibiotic)',
    note: 'Follow exact daily tablet schedule until finished.'
  },
  cephalexin: {
    purpose: 'Bacterial infection treatment (cephalosporin antibiotic)',
    note: 'Space doses evenly and finish the full course.'
  },
  ciprofloxacin: {
    purpose: 'Bacterial infection treatment (fluoroquinolone antibiotic)',
    note: 'Stay hydrated; check separation rules with dairy or calcium.'
  },
  omeprazole: {
    purpose: 'Acid reflux / stomach acid reduction (proton pump inhibitor)',
    note: 'Best taken 30-60 minutes before a meal.'
  },
  pantoprazole: {
    purpose: 'Acid reflux / GERD management (proton pump inhibitor)',
    note: 'Swallow whole before a meal as directed.'
  },
  amlodipine: {
    purpose: 'Blood pressure & angina control (calcium channel blocker)',
    note: 'Check blood pressure regularly and watch for ankle swelling.'
  },
  losartan: {
    purpose: 'Blood pressure & kidney protection (ARB)',
    note: 'Take consistently each day; avoid potassium supplements unless advised.'
  },
  hydrochlorothiazide: {
    purpose: 'Blood pressure & fluid balance (thiazide diuretic)',
    note: 'Often taken in the morning to avoid nighttime urination.'
  },
  furosemide: {
    purpose: 'Fluid retention & heart/kidney edema management (loop diuretic)',
    note: 'Monitor weight and hydration as directed by your care team.'
  },
  metoprolol: {
    purpose: 'Heart rate & blood pressure management (beta-blocker)',
    note: 'Do not stop abruptly without speaking with your prescriber.'
  },
  carvedilol: {
    purpose: 'Blood pressure & heart function support (beta-blocker)',
    note: 'Usually taken with food to slow absorption and reduce dizziness.'
  },
  levothyroxine: {
    purpose: 'Thyroid hormone replacement',
    note: 'Typically taken on an empty stomach with water 30-60 min before breakfast.'
  },
  albuterol: {
    purpose: 'Bronchodilator inhaler for breathing relief / asthma',
    note: 'Confirm whether prescribed as rescue-only or scheduled.'
  },
  fluticasone: {
    purpose: 'Anti-inflammatory corticosteroid spray or inhaler',
    note: 'Rinse mouth after inhaled use if applicable.'
  },
  montelukast: {
    purpose: 'Asthma & allergy prevention (leukotriene modifier)',
    note: 'Commonly taken once daily in the evening.'
  },
  cetirizine: {
    purpose: 'Allergy symptom relief (antihistamine)',
    note: 'May cause mild drowsiness in some people.'
  },
  gabapentin: {
    purpose: 'Nerve pain & seizure management',
    note: 'May cause drowsiness; follow titration schedule carefully.'
  },
  sertraline: {
    purpose: 'Mood & anxiety support (SSRI)',
    note: 'Takes several weeks for full effect; do not stop abruptly.'
  },
  escitalopram: {
    purpose: 'Mood & anxiety support (SSRI)',
    note: 'Take at the same time daily; do not stop abruptly.'
  },
  fluoxetine: {
    purpose: 'Mood & anxiety support (SSRI)',
    note: 'Follow daily dosing instructions consistently.'
  },
  duloxetine: {
    purpose: 'Mood, anxiety & nerve pain support (SNRI)',
    note: 'Swallow capsule whole without crushing.'
  },
  prednisone: {
    purpose: 'Anti-inflammatory corticosteroid',
    note: 'Take with food and follow any taper schedule closely.'
  },
  ibuprofen: {
    purpose: 'Pain & inflammation relief (NSAID)',
    note: 'Take with food or milk; verify daily maximum dose.'
  },
  acetaminophen: {
    purpose: 'Pain & fever relief (analgesic)',
    note: 'Check total daily mg across all combination products.'
  },
  paracetamol: {
    purpose: 'Pain & fever relief (analgesic)',
    note: 'Check total daily mg across all combination products.'
  },
  clopidogrel: {
    purpose: 'Antiplatelet blood clot prevention',
    note: 'Report unusual bruising or bleeding promptly.'
  },
  apixaban: {
    purpose: 'Anticoagulant blood clot & stroke prevention',
    note: 'Take twice daily as prescribed; do not skip doses.'
  },
  warfarin: {
    purpose: 'Anticoagulant therapy',
    note: 'Keep vitamin K intake consistent and maintain INR labs.'
  },
  insulin: {
    purpose: 'Blood glucose control (insulin therapy)',
    note: 'Verify unit dosing, timing with meals, and storage rules.'
  },
  ozempic: {
    purpose: 'Type 2 diabetes / metabolic management (GLP-1 agonist)',
    note: 'Typically weekly injection; confirm exact day and dose.'
  },
  semaglutide: {
    purpose: 'Type 2 diabetes / metabolic management (GLP-1 agonist)',
    note: 'Confirm weekly or daily formulation and dose.'
  },
  jardiance: {
    purpose: 'Type 2 diabetes & heart/kidney protection (SGLT2 inhibitor)',
    note: 'Usually taken once daily in the morning; stay well hydrated.'
  },
  empagliflozin: {
    purpose: 'Type 2 diabetes & heart/kidney protection (SGLT2 inhibitor)',
    note: 'Usually taken once daily in the morning; stay well hydrated.'
  },
  tamsulosin: {
    purpose: 'Urinary flow support (alpha-blocker)',
    note: 'Typically taken 30 minutes after the same meal each day.'
  }
};

const SIG_MAP = [
  [/\b(q\.?d\.?|o\.?d\.?|once\s+daily|1\s+time\s+daily)\b/i, 'Once daily'],
  [/\b(b\.?i\.?d\.?|twice\s+daily|2\s+times\s+daily)\b/i, 'Twice daily'],
  [/\b(t\.?i\.?d\.?|three\s+times\s+daily|3\s+times\s+daily)\b/i, 'Three times daily'],
  [/\b(q\.?i\.?d\.?|four\s+times\s+daily|4\s+times\s+daily)\b/i, 'Four times daily'],
  [/\b(q\.?h\.?s\.?|at\s+bedtime|before\s+bed)\b/i, 'At bedtime'],
  [/\b(q\.?a\.?m\.?|every\s+morning)\b/i, 'Every morning'],
  [/\b(q\.?p\.?m\.?|every\s+evening)\b/i, 'Every evening'],
  [/\b(q\.?8h|every\s+8\s+hours)\b/i, 'Every 8 hours'],
  [/\b(q\.?12h|every\s+12\s+hours)\b/i, 'Every 12 hours'],
  [/\b(p\.?r\.?n\.?|as\s+needed)\b/i, 'As needed'],
  [/\b(p\.?o\.?|by\s+mouth|orally)\b/i, 'By mouth'],
  [/\b(a\.?c\.?|before\s+meals)\b/i, 'Before meals'],
  [/\b(p\.?c\.?|after\s+meals|with\s+food)\b/i, 'With / after food']
];

function decodeSchedule(line) {
  const decoded = [];
  for (const [regex, label] of SIG_MAP) {
    if (regex.test(line)) decoded.push(label);
  }
  return decoded.length ? decoded.join(' · ') : 'Follow prescriber label instructions';
}

function extractMoney(text, patterns) {
  for (const pat of patterns) {
    const m = pat.exec(text);
    if (m && m[1]) return `$${m[1].replace(/,/g, '')}`;
  }
  return null;
}

export function analyzeHealthcareDocument(rawText = '', options = {}) {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      error: 'Please upload a receipt or prescription image, or paste/select sample text first.'
    };
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const lower = text.toLowerCase();

  // Detect document signals
  const hasMoney = /\$\s?\d+(?:\.\d{2})?/.test(text);
  const hasReceiptWords = /\b(receipt|total|copay|co-pay|deductible|insurance paid|billed|subtotal|patient responsibility|invoice|eob|pharmacy total|amount paid|balance due)\b/i.test(text);
  const hasRxWords = /\b(rx|prescription|sig:|refill|refills|qty|prescriber|tablet|capsule|bid|tid|qd|qhs|prn|mg|mcg|ml|take\s+\d)\b/i.test(text);

  let documentType = 'prescription';
  if (hasReceiptWords && hasRxWords) documentType = 'pharmacy-receipt';
  else if (hasReceiptWords || (hasMoney && !hasRxWords)) documentType = 'medical-receipt';
  else if (options.docHint === 'receipt') documentType = 'medical-receipt';

  // Extract Medications
  const medications = [];
  const seenMeds = new Set();

  for (const line of lines) {
    // Check known medication names
    for (const [medKey, meta] of Object.entries(MEDICATION_DB)) {
      const rx = new RegExp(`\\b(${medKey})\\b(?:\\s+(\\d+(?:\\.\\d+)?\\s*(?:mg|mcg|g|ml|units|%)))?`, 'i');
      const m = rx.exec(line);
      if (m && !seenMeds.has(medKey)) {
        seenMeds.add(medKey);
        const name = medKey.charAt(0).toUpperCase() + medKey.slice(1);
        const dose = m[2] ? m[2].replace(/\s+/g, ' ') : (line.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|units|%)\b/i)?.[0] || 'Dose not stated');
        const qtyMatch = line.match(/\b(?:qty|quantity)\s*:?\s*#?\s*(\d+)/i);
        const refillMatch = line.match(/\brefills?\s*:?\s*(\d+)/i);
        medications.push({
          name,
          dose,
          schedule: decodeSchedule(line),
          purpose: meta.purpose,
          note: meta.note,
          quantity: qtyMatch ? qtyMatch[1] : null,
          refills: refillMatch ? refillMatch[1] : null,
          sourceLine: line
        });
      }
    }

    // Also match generic "<Word> <number> mg/mcg/mL" patterns if not already captured
    const genericRx = /\b([A-Z][a-z]{3,24})\s+(\d+(?:\.\d+)?\s*(?:mg|mcg|g|mL|ml|units))\b/;
    const gm = genericRx.exec(line);
    if (gm) {
      const key = gm[1].toLowerCase();
      if (!seenMeds.has(key) && !/^(total|copay|amount|date|visit|clinic|page|qty)$/i.test(key)) {
        seenMeds.add(key);
        medications.push({
          name: gm[1],
          dose: gm[2],
          schedule: decodeSchedule(line),
          purpose: 'Medication identified from label/document',
          note: 'Confirm exact indication and timing with your prescribing clinician or pharmacist.',
          quantity: null,
          refills: null,
          sourceLine: line
        });
      }
    }
  }

  // Extract Receipt / Billing Line Items & Totals
  const lineItems = [];
  for (const line of lines) {
    const m = /^(.{3,64}?)\s+[-–:]?\s*\$\s?(\d[\d,]*\.\d{2})\b/.exec(line);
    if (m) {
      const label = m[1].replace(/[:\-–\s]+$/, '').trim();
      if (!/^(total|subtotal|insurance|copay|co-pay|deductible|balance|patient)/i.test(label)) {
        lineItems.push({ item: label, amount: `$${m[2].replace(/,/g, '')}` });
      }
    }
  }

  const totalBilled = extractMoney(text, [
    /(?:total\s+billed|billed\s+amount|gross\s+total|total\s+charges?)\s*:?\s*\$\s?(\d[\d,]*\.\d{2})/i,
    /(?:^|\n)\s*total\s*:?\s*\$\s?(\d[\d,]*\.\d{2})/im
  ]);
  const insurancePaid = extractMoney(text, [
    /(?:insurance\s+paid|plan\s+paid|payer\s+covered|plan\s+coverage)\s*:?\s*[-–]?\s*\$\s?(\d[\d,]*\.\d{2})/i
  ]);
  const copay = extractMoney(text, [
    /(?:copay|co-pay|patient\s+responsibility|out[- ]of[- ]pocket|amount\s+due|you\s+paid)\s*:?\s*\$\s?(\d[\d,]*\.\d{2})/i
  ]);
  const deductible = extractMoney(text, [
    /(?:deductible(?:\s+applied)?)\s*:?\s*\$\s?(\d[\d,]*\.\d{2})/i
  ]);

  const prescriberMatch = text.match(/\b(?:Dr\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?|Prescriber\s*:?\s*[^\n]+)/i);
  const pharmacyMatch = text.match(/\b(?:Pharmacy|Clinic|Provider|Medical Center)\s*:?\s*([^\n]+)/i);
  const dateMatch = text.match(/\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b/i);
  const rxNumMatch = text.match(/\bRx\s*#?\s*:?\s*([A-Z0-9\-]{4,16})/i);

  const fields = {
    providerOrPharmacy: pharmacyMatch ? pharmacyMatch[1].trim() : null,
    prescriber: prescriberMatch ? prescriberMatch[0].replace(/^Prescriber\s*:?\s*/i, '').trim() : null,
    date: dateMatch ? dateMatch[0] : null,
    rxNumber: rxNumMatch ? rxNumMatch[1] : null,
    totalBilled,
    insurancePaid,
    deductible,
    copay
  };

  // Build verification prompts & next steps (Ada / GoodRx / Sheela patterns)
  const verificationPrompts = [];
  const nextSteps = [];

  if (medications.length) {
    verificationPrompts.push('Verify each medication name, strength (mg/mcg), and daily schedule against your physical bottle label.');
    nextSteps.push('Confirm whether doses should be taken with food or at a specific time of day.');
    nextSteps.push('Set consistent daily medication reminders or schedule follow-up check-ins with your care team.');
  }

  if (documentType.includes('receipt')) {
    verificationPrompts.push('Confirm billed line items, insurance coverage applied, and out-of-pocket copay match your plan benefits.');
    nextSteps.push('Verify benefits, deductible remaining, or claim status with your health plan or provider billing desk.');
    nextSteps.push('Keep this itemized receipt if submitting for HSA/FSA reimbursement or prior-authorization review.');
  }

  if (!medications.length && !lineItems.length && !totalBilled && !copay) {
    verificationPrompts.push('Text extraction found limited structured Rx or billing fields — edit the scanned text above if any line was misread.');
  }

  // Concise natural summary & spoken version
  let summaryParts = [];
  if (medications.length) {
    summaryParts.push(
      `Detected ${medications.length} medication${medications.length > 1 ? 's' : ''}: ` +
      medications.map((m) => `${m.name} (${m.dose}, ${m.schedule})`).join('; ') + '.'
    );
  }
  if (totalBilled || copay || insurancePaid) {
    const billingBits = [
      totalBilled ? `Total billed ${totalBilled}` : null,
      insurancePaid ? `insurance paid ${insurancePaid}` : null,
      deductible ? `deductible ${deductible}` : null,
      copay ? `out-of-pocket / copay ${copay}` : null
    ].filter(Boolean);
    summaryParts.push(`Billing breakdown: ${billingBits.join(', ')}.`);
  }
  if (!summaryParts.length) {
    summaryParts.push('Document scanned, but no standard medication dosages or dollar amounts were recognized automatically.');
  }

  const summary = summaryParts.join(' ');
  const spokenSummary = `${summary} Please verify every medication name, dosage, and amount against your physical prescription or official statement.`;

  return {
    documentType,
    confidence: medications.length || totalBilled || copay ? 'high' : 'low',
    summary,
    spokenSummary,
    fields,
    medications,
    lineItems,
    verificationPrompts,
    nextSteps,
    disclaimer: 'Informational verification aid only — not medical advice, diagnosis, or a substitute for your pharmacist or clinician.'
  };
}

export function answerHealthcareQuestion(question = '', docContext = null) {
  const q = String(question || '').trim().toLowerCase();
  if (!q) {
    return {
      reply: 'Ask about your uploaded prescription, receipt breakdown, or how Sheela automates benefits, eligibility, and patient follow-ups.',
      source: 'local-clinical-helper'
    };
  }

  // Context-aware response if a document is loaded
  if (docContext && (docContext.medications?.length || docContext.fields?.copay || docContext.fields?.totalBilled)) {
    if (/\b(dose|dosage|schedule|when|take|how often|medication|drug|pill|side|purpose|refill)\b/.test(q) && docContext.medications?.length) {
      const list = docContext.medications
        .map((m) => `${m.name} (${m.dose}): ${m.schedule} — ${m.purpose}. ${m.note}`)
        .join(' ');
      return {
        reply: `${list} Always confirm any dosing change with your prescriber or pharmacist.`,
        source: 'document-context'
      };
    }

    if (/\b(cost|pay|copay|bill|price|insurance|deductible|receipt|coverage|reimburse)\b/.test(q)) {
      const f = docContext.fields || {};
      const bits = [
        f.totalBilled ? `Total billed is ${f.totalBilled}` : null,
        f.insurancePaid ? `insurance paid ${f.insurancePaid}` : null,
        f.deductible ? `deductible applied is ${f.deductible}` : null,
        f.copay ? `your copay / out-of-pocket is ${f.copay}` : null
      ].filter(Boolean);
      if (bits.length) {
        return {
          reply: `From your uploaded receipt: ${bits.join(', ')}. Sheela also helps health plan members verify coverage, deductibles, out-of-pocket costs, and claims status.`,
          source: 'document-context'
        };
      }
    }
  }

  // Grounded QurHealth / Sheela FAQ answers (strictly from homepage facts)
  if (/\b(benefit|deductible|claim|prior auth|authorization|coverage)\b/.test(q)) {
    return {
      reply: 'Sheela explains benefits and verifies coverage, deductibles, and out-of-pocket costs. For health plans and payers, it also supports claims status inquiries and prior authorization status checks.',
      source: 'qurhealth-knowledge'
    };
  }
  if (/\b(eligib|hotline|visit|verify)\b/.test(q)) {
    return {
      reply: 'Sheela supports coverage verification before visits and a provider hotline for eligibility, prior authorization status, and claim information.',
      source: 'qurhealth-knowledge'
    };
  }
  if (/\b(follow|discharge|chronic|adherence|symptom)\b/.test(q)) {
    return {
      reply: 'Sheela supports post-discharge check-ins to verify medication understanding, identify complications, and schedule follow-up care, as well as chronic care check-ins to monitor symptoms and medication adherence with escalation of concerns.',
      source: 'qurhealth-knowledge'
    };
  }
  if (/\b(hipaa|hitrust|soc|security|privacy|compliant|compliance)\b/.test(q)) {
    return {
      reply: 'QurHealth places privacy and security front and center in its architecture: its cloud infrastructure is HITRUST certified, SOC 2 certified, and HIPAA compliant.',
      source: 'qurhealth-knowledge'
    };
  }
  if (/\b(ehr|integrat|pilot|deploy|workflow)\b/.test(q)) {
    return {
      reply: 'Workflows can be adapted to your clinical protocols, brand voice, and organizational requirements with your review and approval before deployment. Sheela connects with EHR, scheduling, and other healthcare IT systems, starting with a pilot population before organization-wide scaling.',
      source: 'qurhealth-knowledge'
    };
  }

  if (docContext?.summary) {
    return {
      reply: `Based on your uploaded document: ${docContext.summary} You can ask specifically about medication schedules, purpose, or copay/insurance amounts.`,
      source: 'document-context'
    };
  }

  return {
    reply: 'I can help break down an uploaded prescription or medical receipt (try clicking Sample Prescription or Sample Receipt above), or answer questions about Sheela’s benefits, eligibility, patient follow-up, EHR integration, and HITRUST/SOC 2/HIPAA compliance.',
    source: 'qurhealth-knowledge'
  };
}
