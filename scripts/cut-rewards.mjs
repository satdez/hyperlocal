// Cuts the reward sheet (docs/gemini-asset-prompts.md, section 15) into public/icons/neon.
//   node scripts/cut-rewards.mjs      (from apps/hyperlocal)
// Unlike the other neon sheets (icon-assets/sck-neon/cut-more.py), these sit on a white label, so black can't simply
// become transparency: that would leave pale, see-through bodies. Inside each object's silhouette the colour stays
// solid (only really dark glass lets the label through); outside it, the glow fades out as usual.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const NAMES = ['r-gift', 'r-coldbrew', 'r-macaron', 'r-bubbletea', 'r-brownie', 'r-spa', 'r-gym', 'r-meal', 'r-discount', 'r-coupon', 'r-extra', 'strike'];
const COLS = 4, ROWS = 3, SIZE = 256, EDGE = 115;
const { data, info: { width: W, height: H } } = await sharp(at('../../../icon-assets/sck-neon/sheet-raw-5.png')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const cw = Math.floor(W / COLS), ch = Math.floor(H / ROWS);
const max = (x, y) => { const i = (y * W + x) * 3; return Math.max(data[i], data[i + 1], data[i + 2]); };
// Gemini's grey sparkle, bottom-right corner
const mark = (x, y) => x > W * 0.925 && y > H * 0.905;
const clamp = (v) => Math.min(1, Math.max(0, v));

for (const [n, name] of NAMES.entries()) {
  const X = (n % COLS) * cw, Y = Math.floor(n / COLS) * ch;
  // silhouette: everything the dark outside can't reach
  const out = new Uint8Array(cw * ch), q = [];
  const visit = (x, y) => { if (x < 0 || y < 0 || x >= cw || y >= ch || out[y * cw + x]) return; if (max(X + x, Y + y) > EDGE && !mark(X + x, Y + y)) return; out[y * cw + x] = 1; q.push(x, y); };
  for (let x = 0; x < cw; x++) { visit(x, 0); visit(x, ch - 1); } for (let y = 0; y < ch; y++) { visit(0, y); visit(cw - 1, y); }
  while (q.length) { const y = q.pop(), x = q.pop(); visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1); }
  let x0 = cw, y0 = ch, x1 = 0, y1 = 0;
  const M = 24; // specks on the sheet's rim don't count
  for (let y = M; y < ch - M; y++) for (let x = M; x < cw - M; x++) if (!out[y * cw + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const inside = await sharp(Buffer.from(out.map((v) => (v ? 0 : 255))), { raw: { width: cw, height: ch, channels: 1 } }).blur(1.6).toColourspace('b-w').raw().toBuffer();
  // rewards fill their frame (shown at ~22px); strike keeps the looser framing of the older icons it sits beside
  const s = Math.round(Math.max(x1 - x0, y1 - y0) * (name === 'strike' ? 1.4 : 1.14));
  const ox = Math.round((x0 + x1 - s) / 2), oy = Math.round((y0 + y1 - s) / 2);
  const px = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const cx = ox + x, cy = oy + y; if (cx < 0 || cy < 0 || cx >= cw || cy >= ch || mark(X + cx, Y + cy)) continue;
    const m = max(X + cx, Y + cy), w = inside[cy * cw + cx] / 255;
    const edge = clamp(Math.min(x, y, s - 1 - x, s - 1 - y) / (s * 0.06)); // the glow ends before the frame does
    const a = clamp((m - 10) / 245) * 0.75 * edge * (1 - w) + clamp((m - 10) / 120) * w;
    const i = ((Y + cy) * W + X + cx) * 3, o = (y * s + x) * 4;
    const k = w > 0.5 ? 1 / Math.max(clamp((m - 10) / 120), 0.05) : 255 / Math.max(m, 1);
    for (let c = 0; c < 3; c++) px[o + c] = Math.min(255, data[i + c] * k);
    px[o + 3] = Math.round(a * 255);
  }
  await sharp(px, { raw: { width: s, height: s, channels: 4 } }).resize(SIZE, SIZE).png({ compressionLevel: 9 }).toFile(at(`../public/icons/neon/${name}.png`));
  console.log(name, x1 - x0, y1 - y0);
}
