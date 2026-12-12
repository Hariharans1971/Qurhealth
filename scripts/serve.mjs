import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { answerHealthcareQuestion } from './healthcare-analyzer.mjs';

const INTERNAL_SITE_ROUTES = new Set([
  '/builtforhealthcare',
  '/usesexistingknowledge',
  '/deterministicengine',
  '/customworkflows',
  '/clinicalandnon-clincialskills',
  '/voicecapabilities',
  '/omnichannel',
  '/multilingual',
  '/healthplans-payers',
  '/mcos',
  '/msos',
  '/acos',
  '/providers',
  '/homecareagencies',
  '/publicsector',
  '/healthcareworkflows',
  '/webinar-replay',
  '/about-us',
  '/news',
  '/blog',
  '/contact-us',
  '/login',
  '/design-system',
  '/design_system',
  '/privacypolicy',
  '/termsofuse'
]);

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const LENIS_DIST_DIR = path.join(ROOT_DIR, 'node_modules', 'lenis', 'dist');
const GSAP_DIR = path.join(ROOT_DIR, 'node_modules', 'gsap');

// Load optional .env without overwriting existing environment variables
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 512 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleOptionalHF(systemPrompt, userPrompt) {
  const token = process.env.HF_TOKEN;
  if (!token) return null;
  const model = process.env.HF_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch('https://router.huggingface.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 240,
        temperature: 0.2
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!resp.ok) return null;
    const json = await resp.json();
    return json?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/agent/status') {
    sendJson(res, 200, {
      elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY),
      huggingface: Boolean(process.env.HF_TOKEN),
      model: process.env.ELEVENLABS_MODEL_ID || 'eleven_flash_v2_5'
    });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/tts') {
    const body = await readJsonBody(req);
    const text = String(body.text || '').trim().slice(0, 1500);
    if (!text) {
      sendJson(res, 400, { error: 'Missing text for speech synthesis' });
      return true;
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      sendJson(res, 200, {
        fallback: true,
        reason: 'ELEVENLABS_API_KEY not configured on server; using browser SpeechSynthesis.'
      });
      return true;
    }

    const voiceId = String(body.voiceId || process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM').replace(/[^a-zA-Z0-9_-]/g, '');
    const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_flash_v2_5';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const elRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          Accept: 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: { stability: 0.52, similarity_boost: 0.78 }
        }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!elRes.ok) {
        sendJson(res, 200, {
          fallback: true,
          reason: `ElevenLabs returned HTTP ${elRes.status}; using browser SpeechSynthesis.`
        });
        return true;
      }

      const audioBuffer = Buffer.from(await elRes.arrayBuffer());
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length,
        'Cache-Control': 'no-store'
      });
      res.end(audioBuffer);
      return true;
    } catch {
      sendJson(res, 200, {
        fallback: true,
        reason: 'ElevenLabs request timed out or unavailable; using browser SpeechSynthesis.'
      });
      return true;
    }
  }

  if (req.method === 'POST' && pathname === '/api/analyze-document') {
    sendJson(res, 403, {
      error: 'Document & PDF workflow automation is provisioned exclusively in QurHealth’s HITRUST-certified enterprise workspace. Request a demo at /contact-us.',
      enterpriseOnly: true
    });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/chat') {
    const body = await readJsonBody(req);
    const message = String(body.message || '').trim().slice(0, 800);
    if (!message) {
      sendJson(res, 400, { error: 'Please enter a question.' });
      return true;
    }

    if (/\b(pdf|upload|scan|ocr|receipt|document\s+analysis|extract\s+file)\b/i.test(message)) {
      const gatedReply = 'Live document, PDF, and clinical record processing is part of QurHealth’s HITRUST-certified enterprise platform. Please request a guided demo on the Contact Us page to evaluate it with your workflows.';
      sendJson(res, 200, {
        reply: gatedReply,
        spokenReply: gatedReply,
        source: 'enterprise-gate'
      });
      return true;
    }

    const local = answerHealthcareQuestion(message, null);
    const hfReply = await handleOptionalHF(
      'You are Sheela, QurHealth healthcare workflow assistant. Answer concisely (max 3 sentences), do not diagnose or prescribe, and explain only QurHealth capabilities, workflows, and compliance.',
      `Question: ${message}`
    );

    const finalReply = hfReply || local.reply;
    sendJson(res, 200, {
      reply: finalReply,
      spokenReply: finalReply,
      source: hfReply ? 'huggingface-inference' : local.source
    });
    return true;
  }

  return false;
}

export function createStaticServer() {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname.startsWith('/api/')) {
      try {
        const handled = await handleApi(req, res, pathname);
        if (!handled) sendJson(res, 404, { error: 'API route not found' });
      } catch (err) {
        sendJson(res, 400, { error: err.message || 'Bad request' });
      }
      return;
    }

    let resolved;
    if (pathname.startsWith('/vendor/lenis/')) {
      const sub = pathname.slice('/vendor/lenis/'.length);
      resolved = path.resolve(LENIS_DIST_DIR, sub);
      if (!resolved.startsWith(LENIS_DIST_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
    } else if (pathname.startsWith('/vendor/gsap/')) {
      const sub = pathname.slice('/vendor/gsap/'.length);
      resolved = path.resolve(GSAP_DIR, sub);
      if (!resolved.startsWith(GSAP_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
    } else {
      const normalizedRoute = pathname.replace(/\/+$/, '') || '/';
      let relPath = normalizedRoute === '/'
        ? '/index.html'
        : normalizedRoute === '/design_system' || normalizedRoute === '/design-system'
        ? '/design_system/index.html'
        : INTERNAL_SITE_ROUTES.has(normalizedRoute)
        ? '/site.html'
        : pathname;
      resolved = path.resolve(PUBLIC_DIR, `.${relPath}`);
      if (!resolved.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
    }

    if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const stat = fs.statSync(resolved);
    const total = stat.size;

    const range = req.headers.range;
    if (range) {
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const start = parseInt(startStr, 10);
      const end = endStr ? parseInt(endStr, 10) : total - 1;
      if (Number.isNaN(start) || start >= total || end >= total || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType
      });
      fs.createReadStream(resolved, { start, end }).pipe(res);
      return;
    }

    const noCacheExts = new Set(['.html', '.css', '.js', '.mjs']);
    const headers = {
      'Content-Length': total,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes'
    };
    if (noCacheExts.has(ext)) {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    res.writeHead(200, headers);
    fs.createReadStream(resolved).pipe(res);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  const server = createStaticServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`QurHealth local server running at http://127.0.0.1:${port}/`);
  });
}
