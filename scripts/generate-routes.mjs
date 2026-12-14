import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TEMPLATE_PATH = path.join(PUBLIC_DIR, 'site.html');

const SUBPAGE_ROUTES = [
  'builtforhealthcare',
  'usesexistingknowledge',
  'deterministicengine',
  'customworkflows',
  'clinicalandnon-clincialskills',
  'voicecapabilities',
  'omnichannel',
  'multilingual',
  'healthplans-payers',
  'mcos',
  'msos',
  'acos',
  'providers',
  'homecareagencies',
  'publicsector',
  'healthcareworkflows',
  'webinar-replay',
  'about-us',
  'news',
  'blog',
  'contact-us',
  'login',
  'privacypolicy',
  'termsofuse'
];

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

for (const route of SUBPAGE_ROUTES) {
  const dir = path.join(PUBLIC_DIR, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), template, 'utf8');
}

console.log(`Generated ${SUBPAGE_ROUTES.length} static subpage routes under public/<route>/index.html`);
