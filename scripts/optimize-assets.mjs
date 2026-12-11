import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const rawDir = 'public/assets/img/raw';
const imgOutDir = 'public/assets/img';
const brandDir = 'public/assets/brand';
const videoDir = 'public/assets/video';

fs.mkdirSync(imgOutDir, { recursive: true });
fs.mkdirSync(brandDir, { recursive: true });

const photoJobs = [
  { src: 'why-coordinator.jpg', out: 'why-coordinator.webp', w: 800, h: 600, pos: 'north' },
  { src: 'why-homevisit.jpg', out: 'why-homevisit.webp', w: 800, h: 600, pos: 'north' },
  { src: 'stakeholder-payers.jpg', out: 'stakeholder-payers.webp', w: 800, h: 640, pos: 'centre' },
  { src: 'stakeholder-mco.jpg', out: 'stakeholder-mco.webp', w: 800, h: 640, pos: 'centre' },
  { src: 'stakeholder-mso.jpg', out: 'stakeholder-mso.webp', w: 800, h: 640, pos: 'north' },
  { src: 'stakeholder-aco.jpg', out: 'stakeholder-aco.webp', w: 800, h: 640, pos: 'north' },
  { src: 'stakeholder-providers.jpg', out: 'stakeholder-providers.webp', w: 800, h: 640, pos: 'north' },
  { src: 'stakeholder-homecare.jpg', out: 'stakeholder-homecare.webp', w: 800, h: 640, pos: 'north' },
  { src: 'stakeholder-public.jpg', out: 'stakeholder-public.webp', w: 800, h: 640, pos: 'north' },
  { src: 'wf-awv.jpg', out: 'wf-awv.webp', w: 800, h: 640, pos: 'north' },
  { src: 'wf-caregap.jpg', out: 'wf-caregap.webp', w: 800, h: 640, pos: 'north' },
  { src: 'wf-chronic.jpg', out: 'wf-chronic.webp', w: 800, h: 640, pos: 'north' },
  { src: 'wf-education.jpg', out: 'wf-education.webp', w: 800, h: 640, pos: 'north' },
  { src: 'wf-appointments.jpg', out: 'wf-appointments.webp', w: 800, h: 640, pos: 'north' },
];

const tiles = [];
for (const job of photoJobs) {
  const srcPath = path.join(rawDir, job.src);
  const outPath = path.join(imgOutDir, job.out);
  await sharp(srcPath)
    .resize(job.w, job.h, { fit: 'cover', position: job.pos })
    .webp({ quality: 82 })
    .toFile(outPath);
  const sizeKb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`${job.out}: ${job.w}x${job.h} (${sizeKb} KB)`);

  const label = Buffer.from(
    `<svg width="320" height="240"><rect width="210" height="26" fill="rgba(11,31,53,0.85)"/><text x="8" y="18" font-size="14" fill="#fff" font-family="Arial">${job.out}</text></svg>`
  );
  tiles.push(
    await sharp(outPath)
      .resize(320, 240, { fit: 'cover' })
      .composite([{ input: label, top: 0, left: 0 }])
      .png()
      .toBuffer()
  );
}

// Contact sheet for visual verification
const cols = 4;
const rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: cols * 320, height: rows * 240, channels: 3, background: '#0B1F35' } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * 320, top: Math.floor(i / cols) * 240 })))
  .jpeg({ quality: 80 })
  .toFile('C:/Users/harih/.gemini/antigravity/brain/19b8b080-9694-4759-8bba-d0812c648ed1/scratch/final-photos-sheet.jpg');

// Optimize brand logo & Sheela mascot
await sharp(path.join(rawDir, 'logo-full.png'))
  .resize({ height: 120 })
  .png({ compressionLevel: 9, palette: true })
  .toFile(path.join(brandDir, 'qurhealth-logo.png'));

await sharp(path.join(rawDir, 'logo-full.png'))
  .resize({ height: 220 })
  .png({ compressionLevel: 9, palette: true })
  .toFile(path.join(brandDir, 'qurhealth-logo-lg.png'));

await sharp(path.join(rawDir, 'sheela-original.webp'))
  .resize(440, 440, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
  .webp({ quality: 88 })
  .toFile(path.join(brandDir, 'sheela.webp'));

// Optimize video posters
await sharp(path.join(videoDir, 'mixkit-24060-poster.jpg'))
  .resize(1280, 720, { fit: 'cover' })
  .webp({ quality: 82 })
  .toFile(path.join(videoDir, 'hero-poster.webp'));

await sharp(path.join(videoDir, 'mixkit-5820-poster.jpg'))
  .resize(1280, 720, { fit: 'cover' })
  .webp({ quality: 82 })
  .toFile(path.join(videoDir, 'beyond-poster.webp'));

console.log('Brand & video poster optimization complete.');
