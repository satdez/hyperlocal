// "HYPER LOCAL by solo": speech-bubble logo, built from the hand sketch.
// The bubble and the lettering are drawn flat, then warped with a perspective transform,
// so the bubble leans back like in the sketch (short left edge, tall right edge).
//   node design/logo-hyperlocal/build.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const LIME = '#96FF43', INK = '#0B0B0B', CREAM = '#F2F2F2';

// ---------- the solo wordmark (viewBox 0 0 162 69), reused from the app ----------
const wm = fs.readFileSync(path.join(ROOT, 'public/solo-lime.svg'), 'utf8');
const WM = wm.slice(wm.indexOf('<g'), wm.lastIndexOf('</g>') + 4).replace(/fill="#96FF43"/g, 'fill="currentColor"');
const word = (x, y, h, color) => `<svg x="${x}" y="${y}" height="${h}" width="${h * 162 / 69}" viewBox="0 0 162 69" color="${color}">${WM}</svg>`;

// ---------- a chunky monoline alphabet (cap height 100, drawn as strokes) ----------
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
const bez = (p0, p1, p2, p3, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
});
const bowl = (top, bot, w) => { const r = (bot - top) / 2; return [[0, top], [w - r, top], ...arc(w - r, top + r, r, r, -90, 90), [0, bot]]; };
const G = {
  H: { w: 58, s: [[[0, 0], [0, 100]], [[58, 0], [58, 100]], [[0, 50], [58, 50]]] },
  Y: { w: 62, s: [[[0, 0], [31, 52], [62, 0]], [[31, 52], [31, 100]]] },
  P: { w: 54, s: [[[0, 100], ...bowl(0, 56, 54)]] },
  E: { w: 50, s: [[[50, 0], [0, 0], [0, 100], [50, 100]], [[0, 50], [42, 50]]] },
  R: { w: 56, s: [[[0, 100], ...bowl(0, 56, 54)], [[24, 56], [56, 100]]] },
  L: { w: 48, s: [[[0, 0], [0, 100], [48, 100]]] },
  O: { w: 66, s: [[...arc(33, 50, 33, 50, 0, 360, 48)]] },
  // the O in LOCAL: a location pin (round head, point at the baseline, dot in the middle)
  '@': { w: 62, s: [[[31, 100], ...arc(31, 33, 31, 31, 152, 388, 40), [31, 100]], [[31, 33], [31, 33.01]]] },
  C: { w: 60, s: [[...arc(34, 50, 34, 50, -42, -318, 40)]] },
  A: { w: 66, s: [[[0, 100], [33, 0], [66, 100]], [[12, 64], [54, 64]]] },
  B: { w: 54, s: [[[0, 0], [0, 100]], [[0, 0], ...bowl(0, 47, 48).slice(1)], [[0, 47], ...bowl(47, 100, 54).slice(1)]] },
  S: { w: 56, s: [[...bez([54, 16], [48, 3], [40, 0], [28, 0]), ...bez([28, 0], [10, 0], [2, 11], [2, 26]).slice(1), ...bez([2, 26], [2, 50], [56, 48], [56, 74]).slice(1), ...bez([56, 74], [56, 92], [44, 100], [28, 100]).slice(1), ...bez([28, 100], [14, 100], [5, 94], [1, 83]).slice(1)]] },
};
const GAP = 30;
const lineWidth = (txt) => [...txt].reduce((a, c) => a + G[c].w, 0) + GAP * (txt.length - 1);
// lay a line of text out in flat space: returns [{strokes, cx, cy}] per letter
const layout = (txt, x, y, h) => {
  const k = h / 100; let cx = x; const out = [];
  for (const c of txt) {
    const g = G[c];
    out.push({ strokes: g.s.map((s) => s.map(([px, py]) => [cx + px * k, y + py * k])), mid: [cx + g.w * k / 2, y + h / 2] });
    cx += (g.w + GAP) * k;
  }
  return out;
};

// ---------- perspective (homography from the flat bubble to a quad) ----------
function homography(src, dst) {
  const A = [], b = [];
  src.forEach(([x, y], i) => {
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  });
  for (let c = 0; c < 8; c++) { // gaussian elimination
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const h = b.map((v, i) => v / A[i][i]);
  const map = ([x, y]) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
  map.scale = ([x, y]) => { // local linear scale, so stroke weight shrinks with distance like the shapes do
    const e = 0.5, a = map([x, y]), dx = map([x + e, y]), dy = map([x, y + e]);
    return Math.sqrt(Math.abs((dx[0] - a[0]) * (dy[1] - a[1]) - (dx[1] - a[1]) * (dy[0] - a[0]))) / e;
  };
  return map;
}
const f = (n) => +n.toFixed(1);
const d = (pts, close) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('') + (close ? 'Z' : '');

// flat bubble: 400 × 300 box, rounded corners, tail at bottom-left like the sketch
const W = 400, H = 300, R = 18;
const bubbleFlat = [
  ...arc(R, R, R, R, 180, 270, 8), ...arc(W - R, R, R, R, 270, 360, 8), ...arc(W - R, H - R, R, R, 0, 90, 8),
  [86, H], [0, H + 62], // tail tip sits on the left edge's line, so the left side is one straight stroke
];
const FLAT = [[0, 0], [W, 0], [W, H], [0, H]];

// draw a logo: bubble + "HYPER / LOCAL" (or other lines) warped onto `quad`
function bubble({ quad = FLAT, fill, ink, outline, sw = 15, lines = ['HYPER', 'L@CAL'], pad = 50 }) {
  const P = homography(FLAT, quad);
  const lh = (H - pad * 2 - 30) / lines.length;
  const letters = lines.flatMap((t, i) => {
    const h = Math.min(lh, (W - pad * 2) * 100 / lineWidth(t) * (100 / 100)) ;
    const cap = Math.min(lh, h * (100 / 100));
    const w = lineWidth(t) * cap / 100;
    return layout(t, (W - w) / 2, pad + i * (lh + 30) + (lh - cap) / 2, cap);
  });
  const shape = d(bubbleFlat.map(P), true);
  let s = outline
    ? `<path d="${shape}" fill="${fill || 'none'}" stroke="${outline}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`
    : `<path d="${shape}" fill="${fill}"/>`;
  s += letters.map((L) => `<path d="${L.strokes.map((st) => d(st.map(P))).join('')}" fill="none" stroke="${ink}" stroke-width="${f(sw * P.scale(L.mid))}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return s;
}
// small "BY" in the same alphabet, flat
const by = (x, y, h, c) => `<path d="${layout('BY', x, y, h).flatMap((L) => L.strokes.map((st) => d(st))).join('')}" fill="none" stroke="${c}" stroke-width="${f(h * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const signoff = (x, y, h, c) => by(x, y + h * 0.18, h * 0.62, c) + word(x + h * 1.35, y, h, c);

// the sketch's lean: left edge short, right edge tall, top rising to the right
const lean = (ox, oy, s = 1) => [[40, 120], [420, 30], [445, 400], [45, 350]].map(([x, y]) => [ox + x * s, oy + y * s]);
const tilt = (ox, oy, s = 1, deg = -5) => FLAT.map(([x, y]) => {
  const a = deg * Math.PI / 180, cx = W / 2, cy = H / 2;
  return [ox + s * (cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), oy + s * (cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))];
});

const V = {
  '1-lean-solid': { w: 560, h: 560, bg: INK, body: bubble({ quad: lean(40, 45), fill: LIME, ink: INK, sw: 17 }) },
  '2-lean-outline': { w: 560, h: 560, bg: INK, body: bubble({ quad: lean(40, 45), outline: LIME, ink: LIME, sw: 15 }) },
  '3-flat-solid': { w: 560, h: 560, bg: INK, body: bubble({ quad: tilt(80, 110, 1), fill: LIME, ink: INK, sw: 17 }) },
  '4-light': { w: 560, h: 560, bg: CREAM, body: bubble({ quad: lean(40, 45), fill: INK, ink: CREAM, sw: 17 }) },
  '5-sticker': { w: 560, h: 560, bg: INK, body: bubble({ quad: lean(40, 45), fill: LIME, outline: CREAM, ink: INK, sw: 17 }).replace(/stroke-width="[\d.]+" stroke-linejoin/, 'stroke-width="22" stroke-linejoin') },
  '6-app-icon': { w: 300, h: 300, bg: INK, body: `<rect x="20" y="20" width="260" height="260" rx="62" fill="${LIME}"/>` + bubble({ quad: lean(30, 32, 0.54), fill: INK, ink: LIME, sw: 40, lines: ['HL'], pad: 62 }) },
};

fs.mkdirSync(path.join(DIR, 'out'), { recursive: true });
const TW = 560, TH = 560, tiles = [];
for (const [name, v] of Object.entries(V)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${v.w}" height="${v.h}" viewBox="0 0 ${v.w} ${v.h}"><rect width="100%" height="100%" fill="${v.bg}"/>${v.body}</svg>`;
  fs.writeFileSync(path.join(DIR, 'out', `${name}.svg`), svg);
  await sharp(Buffer.from(svg), { density: 192 }).resize(v.w * 2).png().toFile(path.join(DIR, 'out', `${name}.png`));
  tiles.push(await sharp(Buffer.from(svg)).resize({ width: TW, height: TH, fit: 'contain', background: v.bg }).png().toBuffer());
}
const cols = 3;
await sharp({ create: { width: cols * (TW + 20) + 20, height: Math.ceil(tiles.length / cols) * (TH + 20) + 20, channels: 3, background: '#2a2a2a' } })
  .composite(tiles.map((t, i) => ({ input: t, left: 20 + (i % cols) * (TW + 20), top: 20 + Math.floor(i / cols) * (TH + 20) }))).png().toFile(path.join(DIR, 'sheet.png'));
// small-size check for the app icon
const icon = fs.readFileSync(path.join(DIR, 'out', '6-app-icon.svg'));
const sizes = [180, 120, 60, 40, 29];
const smalls = await Promise.all(sizes.map((s) => sharp(icon).resize(s, s).png().toBuffer()));
let x = 20; const comps = smalls.map((b, i) => { const c = { input: b, left: x, top: 20 + (180 - sizes[i]) }; x += sizes[i] + 30; return c; });
await sharp({ create: { width: x, height: 220, channels: 3, background: '#0b0b0b' } }).composite(comps).png().toFile(path.join(DIR, 'icon-sizes.png'));
// publish to the app's /logo page
const PUB = path.join(ROOT, 'public/logo');
fs.mkdirSync(PUB, { recursive: true });
for (const n of fs.readdirSync(path.join(DIR, 'out'))) fs.copyFileSync(path.join(DIR, 'out', n), path.join(PUB, n));
console.log('✓', Object.keys(V).length, 'variations → design/logo-hyperlocal/out/, sheet → design/logo-hyperlocal/sheet.png');
