#!/usr/bin/env node
// Enforce the Solo palette on an illustrated icon set and make its dark-theme variant.
//
//   node scripts/theme-icons.mjs --set 3d
//     reads   icons/source/<set>-original/*.png   (copied from public/icons/<set> on first run)
//     writes  public/icons/<set>/*.png            light theme (and the default)
//             public/icons/<set>/dark/*.png       dark theme
//   options: --set <id>  --floor 92  --knee 150
//
// The 3D set has three materials: lime, cream and charcoal. The rules:
//   1. Nothing light on lime. A cream part that sits on lime (a check mark, a flame core) turns charcoal, and a
//      charcoal part nested inside it turns cream, so a three-tone icon stays three-tone (lime → black → cream).
//   2. Dark theme: big charcoal parts sink into the black background, so they lift to graphite. Charcoal that
//      sits on lime stays black: lime already gives it contrast.
// Shading order, warm tint and alpha are kept: every swap remaps lightness, it doesn't paint flat colour.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'lib', 'icon-sets.json');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1]; };
const SET = opt('set', '3d');
const FLOOR = Number(opt('floor', 92));
const KNEE = Number(opt('knee', 150));
const PUB = path.join(ROOT, 'public', 'icons', SET);
const ORIG = path.join(ROOT, 'icons', 'source', `${SET}-original`);
const DARK = path.join(PUB, 'dark');
if (!fs.existsSync(ORIG)) {
  fs.mkdirSync(ORIG, { recursive: true });
  for (const f of fs.readdirSync(PUB).filter((f) => f.endsWith('.png'))) fs.copyFileSync(path.join(PUB, f), path.join(ORIG, f));
}
fs.mkdirSync(DARK, { recursive: true });

/* ---------- pixel classes ---------- */
const LIME = 1, CREAM = 2, CHAR = 3, OUT = 4;
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
function classify(px, n) {
  const c = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4, r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
    if (a < 60) { c[p] = OUT; continue; }
    if (g > r + 35 && g > b + 70) c[p] = LIME;
    else if (Math.max(r, g, b) - Math.min(r, g, b) < 45) c[p] = lum(r, g, b) >= 125 ? CREAM : CHAR;
  }
  return c;
}

// connected components of one class (4-connected)
function components(cls, W, H, k) {
  const lab = new Int32Array(W * H).fill(-1), comps = [];
  for (let s = 0; s < W * H; s++) {
    if (cls[s] !== k || lab[s] >= 0) continue;
    const id = comps.length, px = [s]; lab[s] = id;
    for (let q = 0; q < px.length; q++) {
      const p = px[q], x = p % W, y = (p / W) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const np = ny * W + nx;
        if (cls[np] === k && lab[np] < 0) { lab[np] = id; px.push(np); }
      }
    }
    comps.push(px);
  }
  return { lab, comps };
}

// what surrounds a component: class counts in a ring 1–4px outside it
function surround(px, lab, id, cls, W, H) {
  const seen = new Set(), count = [0, 0, 0, 0, 0];
  for (const p of px) {
    const x = p % W, y = (p / W) | 0;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) { count[OUT]++; continue; }
      const np = ny * W + nx;
      if (lab[np] === id || seen.has(np)) continue;
      seen.add(np); count[cls[np]]++;
    }
  }
  const tot = count.reduce((a, b) => a + b, 0) || 1;
  return count.map((v) => v / tot);
}

// ring of pixels within d px of a component (for re-blending anti-aliased edges)
function ring(px, lab, id, W, H, d = 3) {
  const out = new Set();
  for (const p of px) {
    const x = p % W, y = (p / W) | 0;
    for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const np = ny * W + nx;
      if (lab[np] !== id) out.add(np);
    }
  }
  return out;
}

const mean = (data, px) => { const m = [0, 0, 0]; for (const p of px) for (let c = 0; c < 3; c++) m[c] += data[p * 4 + c]; return m.map((v) => v / px.length); };

// lightness remaps that keep shading order
const toChar = (L) => 22 + Math.max(0, L - 140) * 0.55;       // cream 170–245 → charcoal ~38–80
const toCream = (L) => 196 + Math.min(L, 110) * 0.45;         // charcoal 20–100 → cream ~205–241
const smooth = (t) => t * t * (3 - 2 * t);
const lift = (L) => (L >= KNEE ? L : L + FLOOR * (1 - L / KNEE) * smooth(1 - L / KNEE) ** 0.35);

function shift(data, p, d) { const i = p * 4; for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, data[i + c] + d)); }

// recolour a component by a lightness map, and its anti-aliased edge by how much of it is mixed in
function recolour(data, px, edge, map, partner) {
  const m = mean(data, px), Lm = lum(...m), dm = map(Lm) - Lm;
  for (const p of px) { const i = p * 4, L = lum(data[i], data[i + 1], data[i + 2]); shift(data, p, map(L) - L); }
  // edge: pixel = t·component + (1−t)·partner colour; move it by t·dm
  const v = m.map((x, c) => x - partner[c]), vv = v.reduce((a, b) => a + b * b, 0) || 1;
  for (const p of edge) {
    const i = p * 4;
    const t = Math.max(0, Math.min(1, [0, 1, 2].reduce((a, c) => a + (data[i + c] - partner[c]) * v[c], 0) / vv));
    if (t > 0.02) shift(data, p, dm * t);
  }
}

/* ---------- per icon ---------- */
for (const f of fs.readdirSync(ORIG).filter((f) => f.endsWith('.png'))) {
  const { data, info } = await sharp(path.join(ORIG, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;

  // 1. cream on lime → charcoal; charcoal nested in it → cream
  let cls = classify(data, N);
  const limeCol = mean(data, [...Array(N).keys()].filter((p) => cls[p] === LIME).slice(0, 4000));
  const cr = components(cls, W, H, CREAM), ch = components(cls, W, H, CHAR);
  const flipped = [];
  cr.comps.forEach((px, id) => {
    if (px.length < 30) return;
    const s = surround(px, cr.lab, id, cls, W, H);
    if (s[LIME] > 0.5 && s[OUT] < 0.05) flipped.push({ px, id }); // enclosed by lime, not on the outline
  });
  const flippedIds = new Set(flipped.map((c) => c.id));
  const nested = [];
  ch.comps.forEach((px, id) => {
    if (px.length < 30) return;
    // nested: its surroundings are mostly a flipped cream part
    const x = px[0] % W, y = (px[0] / W) | 0; void x; void y;
    const near = new Map();
    for (const p of ring(px, ch.lab, id, W, H, 2)) { const l = cr.lab[p]; if (l >= 0) near.set(l, (near.get(l) || 0) + 1); }
    const top = [...near.entries()].sort((a, b) => b[1] - a[1])[0];
    const ringSize = ring(px, ch.lab, id, W, H, 2).size;
    if (top && flippedIds.has(top[0]) && top[1] / ringSize > 0.6) nested.push({ px, id });
  });
  for (const { px, id } of nested) recolour(data, px, new Set(), toCream, [0, 0, 0]);
  for (const { px, id } of flipped) recolour(data, px, ring(px, cr.lab, id, W, H), toChar, limeCol);
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(path.join(PUB, f));

  // 2. dark theme: lift charcoal, except charcoal on lime
  cls = classify(data, N);
  const dk = components(cls, W, H, CHAR);
  const keep = new Uint8Array(N);
  dk.comps.forEach((px, id) => {
    const s = surround(px, dk.lab, id, cls, W, H);
    if (s[LIME] > 0.5) for (const p of px) keep[p] = 1;
  });
  // keep the anti-aliased edge of kept parts too
  for (let p = 0; p < N; p++) if (keep[p] === 1) {
    const x = p % W, y = (p / W) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !keep[ny * W + nx]) keep[ny * W + nx] = 2;
    }
  }
  for (let p = 0; p < N; p++) {
    if (keep[p]) continue;
    const i = p * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma > 40) continue;
    const L = lum(r, g, b), w = chroma < 22 ? 1 : 1 - (chroma - 22) / 18;
    shift(data, p, (lift(L) - L) * w);
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(path.join(DARK, f));
  console.log(`${f.padEnd(16)} on-lime→black: ${flipped.length}  nested→cream: ${nested.length}`);
}

const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
if (m[SET]) { m[SET].dark = true; fs.writeFileSync(MANIFEST, JSON.stringify(m, null, 2) + '\n'); }
console.log(`${SET}: light → public/icons/${SET}/, dark → public/icons/${SET}/dark/`);
