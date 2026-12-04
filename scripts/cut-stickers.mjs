#!/usr/bin/env node
// Cut the sticker sheet into one transparent PNG per sticker, for the home-page footer.
//   node scripts/cut-stickers.mjs <sheet.png>
// Blobs are found on the white background, named in reading order, trimmed and saved to public/stickers/.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'stickers');
const NAMES = ['phone', 'like', 'camera', 'chat', 'ringlight', 'mic', 'splat', 'ringcup', 'megaphone', 'rock', 'swirl', 'bush'];
const file = process.argv[2];
if (!file) { console.log('Usage: node scripts/cut-stickers.mjs <sheet.png>'); process.exit(1); }

const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
// "ink" = anything not near-white; alpha ramps over the last few levels so edges stay soft
const white = (i) => Math.min(data[i], data[i + 1], data[i + 2]);
const ink = new Uint8Array(W * H);
for (let p = 0; p < W * H; p++) ink[p] = white(p * 4) < 242 ? 1 : 0;

const label = new Int32Array(W * H).fill(-1);
const blobs = [];
for (let s = 0; s < W * H; s++) {
  if (!ink[s] || label[s] >= 0) continue;
  const id = blobs.length, st = [s]; label[s] = id;
  let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0;
  while (st.length) {
    const p = st.pop(), x = p % W, y = (p / W) | 0; n++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q < 0 || q >= W * H || label[q] >= 0 || !ink[q]) continue;
      if (Math.abs((q % W) - x) > 1) continue;
      label[q] = id; st.push(q);
    }
  }
  blobs.push({ id, x0, y0, x1, y1, n });
}
const big = blobs.filter((b) => b.n > 4000);
// reading order: rows by centre y (row band 300px), then x
big.sort((a, b) => {
  const ra = Math.round((a.y0 + a.y1) / 2 / 420), rb = Math.round((b.y0 + b.y1) / 2 / 420);
  return ra - rb || a.x0 - b.x0;
});
console.log(big.map((b, i) => `${i} ${NAMES[i] ?? '?'} ${b.x0},${b.y0} ${b.x1 - b.x0}x${b.y1 - b.y0}`).join('\n'));

fs.mkdirSync(OUT, { recursive: true });
for (const [i, b] of big.entries()) {
  const name = NAMES[i] ?? `sticker-${i}`;
  const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (b.y0 + y) * W + b.x0 + x, o = (y * w + x) * 4;
    if (label[p] !== b.id) {
      // keep near-white antialias pixels touching this blob (soft edge)
      let near = false;
      for (const q of [p - 1, p + 1, p - W, p + W]) if (label[q] === b.id) near = true;
      if (!near) continue;
      const a = Math.max(0, Math.min(255, (255 - white(p * 4)) * 12));
      data.copy(buf, o, p * 4, p * 4 + 3); buf[o + 3] = a; continue;
    }
    data.copy(buf, o, p * 4, p * 4 + 3); buf[o + 3] = 255;
  }
  const scale = 320 / Math.max(w, h);
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .resize(Math.round(w * scale), Math.round(h * scale))
    .png().toFile(path.join(OUT, `${name}.png`));
}
console.log(`→ ${big.length} stickers in public/stickers/`);
