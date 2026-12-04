#!/usr/bin/env node
// Cut Gemini-generated icons out of a flat background and drop them into the app.
//
//   node scripts/cut-icons.mjs icons/sheet.png --set flat                              # sheet → named icons (blob detection)
//   node scripts/cut-icons.mjs icons/sheet-1.png --set flat --grid 4x2 --names a,b,…   # cut by grid cell (multi-part icons)
//   node scripts/cut-icons.mjs icons/coin.png icons/fire.png --set flat                # single icons, named by file name
//   options: --set <id> --label "Name" --names a,b,c --grid CxR --bg ffffff --tol 60 --size 256 --preview
//
// Each icon set lives in public/icons/<set>/<name>.png. lib/icon-sets.json lists every set, so the app
// offers it as an icon style (Flows panel → Icons).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'lib', 'icon-sets.json');
const NAMES = ['cafe', 'salon', 'gamezone', 'spark', 'qr', 'gift', 'coin', 'wallet', 'story', 'reel', 'verified', 'trophy', 'megaphone', 'hourglass', 'success', 'fire'];

/* ---------- args ---------- */
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const flag = (k) => { const i = argv.indexOf(`--${k}`); if (i < 0) return false; argv.splice(i, 1); return true; };
const names = (opt('names', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const bgHex = opt('bg', null);
const TOL = Number(opt('tol', 60));
const SIZE = Number(opt('size', 256));
const PREVIEW = flag('preview');
const SET = (opt('set', 'flat') || 'flat').toLowerCase().replace(/[^a-z0-9-]/g, '');
const LABEL = opt('label', null);
const GRID = (opt('grid', '') || '').toLowerCase().split('x').map(Number).filter(Boolean);
const OUT = path.join(ROOT, 'public', 'icons', SET);
const files = argv;
if (!files.length) {
  console.log('Usage: npm run icons -- <sheet.png | icon files…> [--set flat] [--label "Flat"] [--names a,b] [--grid 4x2] [--bg ffffff] [--tol 60] [--size 256] [--preview]');
  process.exit(1);
}

/* ---------- helpers ---------- */
async function load(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { px: data, W: info.width, H: info.height };
}

function detectBg({ px, W, H }) {
  if (bgHex) { const n = parseInt(bgHex.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const s = Math.max(4, Math.round(Math.min(W, H) * 0.01)), vals = [[], [], []];
  for (const [cx, cy] of [[0, 0], [W - s, 0], [0, H - s], [W - s, H - s]])
    for (let y = cy; y < cy + s; y++) for (let x = cx; x < cx + s; x++) { const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) vals[c].push(px[i + c]); }
  return vals.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
}

// colour-distance key with soft edge + un-mixing of background colour (despill)
// "spill" = how strongly a pixel leans toward the key colour's hue (magenta: min(r,b) − g; green: g − max(r,b); blue: b − max(r,g)).
// Icons never use the key hue, so spill tells us how much background is mixed into an edge pixel, even on dark edges
// where plain colour distance fails.
const SPILLS = [
  (r, g, b) => Math.min(r, b) - g,
  (r, g, b) => g - Math.max(r, b),
  (r, g, b) => b - Math.max(r, g),
];
function key(img, bg) {
  const { px, W, H } = img, lo = TOL * 0.55, hi = TOL * 1.6;
  const sp = SPILLS.reduce((best, f) => (f(...bg) > best(...bg) ? f : best));
  const bgSp = sp(...bg), useSpill = bgSp > 80;
  const out = Buffer.from(px);
  // Neutral backgrounds (white / grey) have no spill hue, so a plain colour key would also eat an icon's pale
  // highlights. There, only pixels connected to pure background (outer area and enclosed holes) are keyed.
  let reach = null;
  if (!useSpill) {
    const dist = new Float32Array(W * H);
    for (let p = 0; p < W * H; p++) { const i = p * 4; dist[p] = Math.hypot(px[i] - bg[0], px[i + 1] - bg[1], px[i + 2] - bg[2]); }
    reach = new Uint8Array(W * H); const st = [];
    const seed = Math.max(6, lo * 0.4);
    for (let p = 0; p < W * H; p++) if (dist[p] < seed) { reach[p] = 1; st.push(p); }
    while (st.length) {
      const p = st.pop(), x = p % W;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
        if (q < 0 || q >= W * H || reach[q] || dist[q] >= hi) continue;
        reach[q] = 1; st.push(q);
      }
    }
  }
  for (let i = 0; i < W * H * 4; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const d = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
    let a = reach && !reach[i >> 2] ? 1 : Math.min(1, Math.max(0, (d - lo) / (hi - lo)));
    if (useSpill) { const s = sp(r, g, b); if (s > 0) a = Math.min(a, Math.max(0, 1 - s / bgSp)); }
    a *= px[i + 3] / 255;
    let R = r, G = g, B = b;
    if (a > 0.02 && a < 1) { // remove the background that is mixed into edge pixels
      R = (r - bg[0] * (1 - a)) / a; G = (g - bg[1] * (1 - a)) / a; B = (b - bg[2] * (1 - a)) / a;
    }
    if (useSpill) { // clamp any leftover key-hue tint
      const s = sp(R, G, B);
      if (s > 0) {
        if (sp === SPILLS[0]) { R -= s; B -= s; } else if (sp === SPILLS[1]) G -= s; else B -= s;
      }
    }
    out[i] = clamp(R); out[i + 1] = clamp(G); out[i + 2] = clamp(B); out[i + 3] = Math.round(a * 255);
  }
  return { px: out, W, H };
}
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

// connected blobs on a downscaled, dilated mask → robust to uneven grids and multi-part icons
function blobs({ px, W, H }) {
  const f = Math.max(1, Math.round(Math.min(W, H) / 512));
  const w = Math.ceil(W / f), h = Math.ceil(H / f), m = new Uint8Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 40) m[((y / f) | 0) * w + ((x / f) | 0)] = 1;
  const R = Math.max(1, Math.round(Math.min(w, h) * 0.008)), d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x])
    for (let yy = Math.max(0, y - R); yy <= Math.min(h - 1, y + R); yy++) for (let xx = Math.max(0, x - R); xx <= Math.min(w - 1, x + R); xx++) d[yy * w + xx] = 1;
  const lab = new Int32Array(w * h), comps = [];
  for (let s = 0; s < w * h; s++) {
    if (!d[s] || lab[s]) continue;
    const id = comps.length + 1, st = [s]; lab[s] = id;
    let x0 = w, y0 = h, x1 = 0, y1 = 0, area = 0;
    while (st.length) {
      const p = st.pop(), x = p % w, y = (p / w) | 0; area++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [p - 1, p + 1, p - w, p + w]) {
        if (q < 0 || q >= w * h || lab[q] || !d[q]) continue;
        if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue;
        lab[q] = id; st.push(q);
      }
    }
    comps.push({ x0: x0 * f, y0: y0 * f, x1: Math.min(W - 1, (x1 + 1) * f), y1: Math.min(H - 1, (y1 + 1) * f), area });
  }
  const med = comps.map((c) => c.area).sort((a, b) => a - b)[comps.length >> 1] || 0;
  return comps.filter((c) => c.area > med * 0.12);
}

// reading order: group by row (centre y), then left→right
function order(list) {
  const cy = (c) => (c.y0 + c.y1) / 2, hgt = list.map((c) => c.y1 - c.y0).sort((a, b) => a - b)[list.length >> 1] || 1;
  const rows = [];
  for (const c of [...list].sort((a, b) => cy(a) - cy(b))) {
    const r = rows.find((r) => Math.abs(cy(r[0]) - cy(c)) < hgt * 0.5);
    r ? r.push(c) : rows.push([c]);
  }
  return rows.flatMap((r) => r.sort((a, b) => a.x0 - b.x0));
}

async function save({ px, W }, box, name) {
  // tight trim on alpha inside the box
  let x0 = box.x1, y0 = box.y1, x1 = box.x0, y1 = box.y0;
  for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++)
    if (px[(y * W + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, side = Math.ceil(Math.max(cw, ch) * 1.1);
  const sq = Buffer.alloc(side * side * 4), ox = (side - cw) >> 1, oy = (side - ch) >> 1;
  for (let y = 0; y < ch; y++) px.copy(sq, ((y + oy) * side + ox) * 4, ((y + y0) * W + x0) * 4, ((y + y0) * W + x1 + 1) * 4);
  const file = path.join(OUT, `${name}.png`);
  await sharp(sq, { raw: { width: side, height: side, channels: 4 } }).resize(SIZE, SIZE, { kernel: 'lanczos3' }).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 }).toFile(file);
  return file;
}

/* ---------- main ---------- */
fs.mkdirSync(OUT, { recursive: true });
const made = [];
const single = files.length > 1 || NAMES.includes(path.basename(files[0], path.extname(files[0])).toLowerCase());

for (const f of files) {
  const raw = await load(f), bg = detectBg(raw), img = key(raw, bg);
  if (GRID.length === 2) { // one icon per cell: every piece in a cell (steam, confetti, sparkles) stays together
    const [C, R] = GRID, want = names.length ? names : NAMES;
    console.log(`${path.basename(f)}: ${raw.W}×${raw.H}, background rgb(${bg.join(',')}), grid ${C}×${R}`);
    for (let i = 0; i < C * R; i++) {
      const cx = i % C, cy = Math.floor(i / C);
      const box = { x0: Math.round(cx * raw.W / C), y0: Math.round(cy * raw.H / R), x1: Math.round((cx + 1) * raw.W / C) - 1, y1: Math.round((cy + 1) * raw.H / R) - 1 };
      if (await save(img, box, want[i] || `icon-${i + 1}`)) made.push(want[i] || `icon-${i + 1}`);
    }
    continue;
  }
  const found = blobs(img);
  console.log(`${path.basename(f)}: ${raw.W}×${raw.H}, background rgb(${bg.join(',')}), ${found.length} shape(s)`);
  if (single) {
    const box = found.reduce((a, c) => ({ x0: Math.min(a.x0, c.x0), y0: Math.min(a.y0, c.y0), x1: Math.max(a.x1, c.x1), y1: Math.max(a.y1, c.y1) }), { x0: img.W, y0: img.H, x1: 0, y1: 0 });
    const name = (names[made.length] || path.basename(f, path.extname(f))).toLowerCase();
    if (await save(img, box, name)) made.push(name);
  } else {
    const list = order(found), want = names.length ? names : NAMES;
    if (list.length !== want.length) console.warn(`  ! expected ${want.length} icons, found ${list.length}. Check icons/_preview.png (--preview) or pass --names / --tol.`);
    for (let i = 0; i < list.length; i++) {
      const name = want[i] || `icon-${i + 1}`;
      if (await save(img, list[i], name)) made.push(name);
    }
  }
}

const sets = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const prev = sets[SET]?.icons || [];
const all = [...new Set([...prev, ...made])].filter((n) => fs.existsSync(path.join(OUT, `${n}.png`)));
sets[SET] = { label: LABEL || sets[SET]?.label || SET.charAt(0).toUpperCase() + SET.slice(1), icons: all };
fs.writeFileSync(MANIFEST, JSON.stringify(sets, null, 2) + '\n');
console.log(`✓ ${made.length} icon(s) → public/icons/${SET}/  (${made.join(', ')})`);
console.log(`✓ icon set "${sets[SET].label}" now has ${all.length} icon(s). Pick it in the Flows panel → Icons.`);

if (PREVIEW && made.length) {
  // contact sheet: every icon on white (top) and on black (bottom), at 96px and 32px, so contrast problems show at once
  const C = made.length, cell = 120, small = 40, band = cell + small + 20;
  const comps = [];
  for (const [bi, bgc] of [[0, '#ffffff'], [1, '#000000']]) {
    for (let i = 0; i < C; i++) {
      const f = path.join(OUT, `${made[i]}.png`);
      comps.push({ input: await sharp(f).resize(96, 96).toBuffer(), left: i * cell + 12, top: bi * band + 12 });
      comps.push({ input: await sharp(f).resize(32, 32).toBuffer(), left: i * cell + 44, top: bi * band + cell });
    }
    comps.unshift({ input: { create: { width: C * cell, height: band, channels: 4, background: bgc } }, left: 0, top: bi * band });
  }
  const p = path.join(path.dirname(files[0]), '_preview.png');
  await sharp({ create: { width: C * cell, height: band * 2, channels: 4, background: '#808080' } }).composite(comps).png().toFile(p);
  console.log(`✓ preview (white + black) → ${p}`);
}
