// Pull candidate photos from Unsplash search result pages (Unsplash License) and build labelled contact sheets.
// node scripts/unsplash-candidates.mjs <outDir> "query one" "query two" ...
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const [outDir, ...queries] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const index = {};
for (const q of queries) {
  const slug = q.replace(/\s+/g, '-');
  const r = await fetch(`https://unsplash.com/s/photos/${encodeURIComponent(slug)}?license=free`, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en' } });
  const html = await r.text();
  // pair photo ids with alt text from <img ... alt="..." src="https://images.unsplash.com/photo-...">
  const seen = new Map();
  for (const m of html.matchAll(/<img[^>]+>/g)) {
    const tag = m[0];
    const src = /src="(https:\/\/images\.unsplash\.com\/(photo-[0-9a-z-]+))[^"]*"/.exec(tag);
    if (!src) continue;
    if (/plus\.unsplash/.test(tag)) continue;
    const alt = (/alt="([^"]*)"/.exec(tag) || [])[1] || '';
    if (!seen.has(src[2])) seen.set(src[2], alt);
  }
  const items = [...seen.entries()].slice(0, 16);
  index[q] = items;
  const tiles = [];
  for (const [i, [id]] of items.entries()) {
    try {
      const b = Buffer.from(await (await fetch(`https://images.unsplash.com/${id}?w=400&q=60`)).arrayBuffer());
      const label = Buffer.from(`<svg width="320" height="220"><rect width="36" height="28" fill="black"/><text x="5" y="21" font-size="19" fill="yellow" font-family="Arial">${i + 1}</text></svg>`);
      tiles.push(await sharp(b).resize(320, 220, { fit: 'cover' }).composite([{ input: label, top: 0, left: 0 }]).png().toBuffer());
    } catch { }
  }
  if (!tiles.length) { console.log('none', q, r.status); continue; }
  await sharp({ create: { width: 4 * 320, height: Math.ceil(tiles.length / 4) * 220, channels: 3, background: '#000' } })
    .composite(tiles.map((t, i) => ({ input: t, left: (i % 4) * 320, top: Math.floor(i / 4) * 220 }))).jpeg({ quality: 70 }).toFile(path.join(outDir, `${slug}.jpg`));
  console.log(q, tiles.length);
}
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index, null, 1));
