#!/usr/bin/env node
// Cut 3D renders off a white studio sheet (soft grey floor shadows included) without eating cream parts.
//   node scripts/cut-3d-sheet.mjs <sheet.png> <out-dir> name1 name2 ...   (objects left to right)
// Background = pixels connected to the border that are near-white AND neutral (no warm/cool cast), so a cream
// plate (warm) survives while the white backdrop and its grey shadow (neutral) go. Edges get a soft alpha ramp.
import sharp from 'sharp';
import path from 'node:path';
const [sheet, outDir, ...names] = process.argv.slice(2);
// mask morphology in plain JS (sharp reorders blur/threshold, which grew masks instead of shrinking them)
const boxBlur = (src, w, h, r) => { // 3 passes of a separable box blur ≈ gaussian; values 0..255 as floats
  let a = Float32Array.from(src), b = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = -r; x <= r; x++) acc += a[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { b[o + x] = acc / (2 * r + 1); acc += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { a[y * w + x] = acc / (2 * r + 1); acc += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  }
  return a;
};
const thresh = (f, t) => { const o = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) o[i] = f[i] >= t ? 255 : 0; return o; };
const { data, info } = await sharp(sheet).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const at = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
const bgLike = (i) => { const [r, g, b] = at(i); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mn > 150 && mx - mn <= 9; };
const bg = new Uint8Array(N); const q = new Int32Array(N); let h = 0, t = 0;
const push = (i) => { if (!bg[i] && bgLike(i)) { bg[i] = 1; q[t++] = i; } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); } for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
while (h < t) { const i = q[h++], x = i % W; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); }
// peel the pale fringe where a bright highlight melts into the backdrop: near-white pixels touching backdrop, a few passes
for (let pass = 0; pass < 4; pass++) {
  const kill = [];
  for (let i = W; i < N - W; i++) { if (bg[i]) continue; const [r, g, b] = at(i); if (Math.min(r, g, b) < 236) continue;
    if (bg[i - 1] || bg[i + 1] || bg[i - W] || bg[i + W]) kill.push(i); }
  for (const i of kill) bg[i] = 1;
}
// alpha: 255 inside; border pixels of the object fade by how close they are to the backdrop colour
const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { const [r, g, b] = at(i); rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = bg[i] ? 0 : 255; }
// columns of object pixels -> split into objects by empty column gaps
const colHas = new Array(W).fill(false); for (let i = 0; i < N; i++) if (!bg[i]) colHas[i % W] = true;
const spans = []; let s = -1; for (let x = 0; x <= W; x++) { const on = x < W && colHas[x]; if (on && s < 0) s = x; if (!on && s >= 0) { if (x - s > 40) spans.push([s, x]); s = -1; } }
if (spans.length !== names.length) { console.error(`found ${spans.length} objects, expected ${names.length}:`, spans); process.exit(1); }
for (const [k, [x0, x1]] of spans.entries()) {
  let y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) if (!bg[y * W + x]) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const pad = 4, L = Math.max(0, x0 - pad), T = Math.max(0, y0 - pad), w = Math.min(W, x1 + pad) - L, hh = Math.min(H, y1 + 1 + pad) - T;
  // crop; the outline is smoothed as a whole (blur + re-threshold) so speckled highlight edges become one clean curve,
  // then lightly anti-aliased
  const rgb = Buffer.alloc(w * hh * 3), mask = Buffer.alloc(w * hh);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const si = (T + y) * W + (L + x), di = y * w + x;
    rgb[di * 3] = data[si * 3]; rgb[di * 3 + 1] = data[si * 3 + 1]; rgb[di * 3 + 2] = data[si * 3 + 2]; mask[di] = bg[si] ? 0 : 255;
  }
  const hard = thresh(boxBlur(mask, w, hh, 4), 128); // smooth the outline: specks below 50% density vanish
  // keep only big connected shapes (drops floating specks), then anti-alias
  const lab = new Int32Array(w * hh), sizes = [0]; const st = new Int32Array(w * hh);
  for (let i = 0; i < w * hh; i++) { if (!hard[i] || lab[i]) continue; const id = sizes.length; let sp = 0, n = 0; st[sp++] = i; lab[i] = id;
    while (sp) { const j = st[--sp]; n++; const x = j % w; for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) if (k >= 0 && k < w * hh && hard[k] && !lab[k]) { lab[k] = id; st[sp++] = k; } }
    sizes.push(n); }
  const big = Math.max(...sizes) * 0.02;
  for (let i = 0; i < w * hh; i++) hard[i] = lab[i] && sizes[lab[i]] >= big ? 255 : 0;
  // pull the outline ~3px inside the true edge, where source pixels are part-backdrop (white halo), then anti-alias
  const smooth = Uint8Array.from(boxBlur(thresh(boxBlur(hard, w, hh, 2), 250), w, hh, 1), (v) => Math.round(v));
  const out = Buffer.alloc(w * hh * 4);
  for (let i = 0; i < w * hh; i++) { out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = smooth[i]; }
  await sharp(out, { raw: { width: w, height: hh, channels: 4 } }).png().toFile(path.join(outDir, names[k] + '.png'));
  console.log(names[k], w + 'x' + hh);
}
