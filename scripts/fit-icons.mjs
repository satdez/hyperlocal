#!/usr/bin/env node
// Frame every icon of a set the same way, by optical weight rather than bounding box.
//   node scripts/fit-icons.mjs [--set 3d] [--size 256] [--weight 166] [--pad 10]
// Each icon in icons/source/<set>-original is trimmed, scaled so the square root of its ink area equals --weight
// (a round coin and a tall thin phone then read as the same size), capped so it never runs past --pad, and centred.
// Run scripts/theme-icons.mjs afterwards to rebuild the light and dark PNGs.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2); const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const SET = opt('set', '3d'), S = Number(opt('size', 256)), K = Number(opt('weight', 166)), PAD = Number(opt('pad', 10));
const DIR = path.join(ROOT, 'icons', 'source', `${SET}-original`);
for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('.png')).sort()) {
  const p = path.join(DIR, f);
  const trimmed = await sharp(p).ensureAlpha().trim({ threshold: 1 }).png().toBuffer();
  const { data, info } = await sharp(trimmed).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let ink = 0; for (let i = 3; i < data.length; i += 4) ink += data[i] / 255;
  const scale = Math.min(K / Math.sqrt(ink), (S - 2 * PAD) / Math.max(info.width, info.height));
  const w = Math.max(1, Math.round(info.width * scale)), h = Math.max(1, Math.round(info.height * scale));
  const icon = await sharp(trimmed).resize(w, h, { kernel: 'lanczos3' }).png().toBuffer();
  const out = await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: icon, left: Math.round((S - w) / 2), top: Math.round((S - h) / 2) }]).png().toBuffer();
  fs.writeFileSync(p, out);
  console.log(f.padEnd(16), `${w}x${h}`, scale < (S - 2 * PAD) / Math.max(info.width, info.height) ? '' : '(capped by box)');
}
