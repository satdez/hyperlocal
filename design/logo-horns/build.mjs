// Builds the "horns" logo variations (original vector hand mark + Solo wordmark) and a comparison sheet.
//   node design/logo-horns/build.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const LIME = '#96FF43', INK = '#0B0B0B', CREAM = '#F2F2F2';

// wordmark paths from the app logo (viewBox 0 0 162 69)
const wm = fs.readFileSync(path.join(ROOT, 'public/solo-lime.svg'), 'utf8');
const WM = wm.slice(wm.indexOf('<g'), wm.lastIndexOf('</g>') + 4).replace(/fill="#96FF43"/g, 'fill="currentColor"');
const word = (x, y, h, color) => `<svg x="${x}" y="${y}" height="${h}" width="${h * 162 / 69}" viewBox="0 0 162 69" color="${color}">${WM}</svg>`;

// the hand: index + pinky up, middle + ring folded, thumb across (100×100 grid)
const parts = [
  ['rect', { x: 24, y: 45, width: 57, height: 50, rx: 21 }],                                   // palm
  ['rect', { x: 41, y: 27, width: 15.5, height: 32, rx: 7.75 }],                               // middle (folded)
  ['rect', { x: 55, y: 29, width: 14.5, height: 30, rx: 7.25 }],                               // ring (folded)
  ['rect', { x: 23, y: 4, width: 20, height: 60, rx: 10, transform: 'rotate(-8 33 60)' }],     // index
  ['rect', { x: 64, y: 14, width: 18, height: 50, rx: 9, transform: 'rotate(8 73 60)' }],      // pinky
  ['rect', { x: 18, y: 56, width: 48, height: 19, rx: 9.5, transform: 'rotate(-16 42 65)' }],  // thumb
];
const attrs = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
// fill + gap colour (the gap separates overlapping parts, so set it to the background)
const hand = (fill, gap, sw = 3.6) => parts.map(([t, a]) => `<${t} ${attrs(a)} fill="${fill}" stroke="${gap}" stroke-width="${sw}" paint-order="stroke"/>`).join('');
// monoline version: outlines only
const handLine = (c, sw = 5) => parts.map(([t, a]) => `<${t} ${attrs(a)} fill="${INK}" stroke="${c}" stroke-width="${sw}"/>`).join('');
const mark = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot} ${s / 2} ${s / 2}) scale(${s / 100})">${inner}</g>`;

const V = {
  '1-solid-lockup': { w: 760, h: 300, bg: INK, body: mark(70, 50, 200, hand(LIME, INK), -6) + word(300, 95, 110, LIME) },
  '2-monoline': { w: 760, h: 300, bg: INK, body: mark(70, 50, 200, handLine(LIME), -6) + word(300, 95, 110, LIME) },
  '3-app-icon': { w: 300, h: 300, bg: INK, body: `<rect x="40" y="40" width="220" height="220" rx="56" fill="${LIME}"/>` + mark(70, 66, 160, hand(INK, LIME), -6) },
  '4-sticker': { w: 760, h: 300, bg: INK, body: `<g transform="rotate(-10 170 150)"><circle cx="170" cy="150" r="118" fill="${CREAM}"/><circle cx="170" cy="150" r="106" fill="${LIME}"/></g>` + mark(80, 60, 180, hand(INK, LIME), -10) + word(330, 95, 110, CREAM) },
  '5-stacked': { w: 420, h: 420, bg: INK, body: mark(110, 30, 200, hand(LIME, INK), -6) + word(110, 260, 85, LIME) },
  '7-story-ring': { w: 760, h: 300, bg: INK, body: `<circle cx="170" cy="150" r="112" fill="none" stroke="${LIME}" stroke-width="12" stroke-linecap="round" stroke-dasharray="560 144" transform="rotate(-62 170 150)"/>` + [205, 222, 239].map((a) => `<circle cx="${170 + 112 * Math.cos(a * Math.PI / 180)}" cy="${150 + 112 * Math.sin(a * Math.PI / 180)}" r="6" fill="${LIME}"/>`).join('') + mark(88, 68, 164, hand(LIME, INK), -6) + word(330, 95, 110, LIME) },
  '8-bolt-palm': { w: 760, h: 300, bg: INK, body: mark(70, 50, 200, hand(LIME, INK) + `<path d="M60 74.5 L52 84 H57.5 L54.5 92.5 L64.5 81.5 H59 L62.5 74.5Z" fill="${INK}"/>`, -6) + word(300, 95, 110, LIME) },
  '6-light': { w: 760, h: 300, bg: CREAM, body: mark(70, 50, 200, hand(INK, CREAM), -6) + word(300, 95, 110, INK) },
};

fs.mkdirSync(path.join(DIR, 'out'), { recursive: true });
const tiles = [];
for (const [name, v] of Object.entries(V)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${v.w}" height="${v.h}" viewBox="0 0 ${v.w} ${v.h}"><rect width="100%" height="100%" fill="${v.bg}"/>${v.body}</svg>`;
  fs.writeFileSync(path.join(DIR, 'out', `${name}.svg`), svg);
  tiles.push({ name, buf: await sharp(Buffer.from(svg)).resize({ width: 760, height: 300, fit: 'contain', background: v.bg }).png().toBuffer() });
}
const sheet = await sharp({ create: { width: 1540, height: 1280, channels: 3, background: '#2a2a2a' } })
  .composite(tiles.map((t, i) => ({ input: t.buf, left: (i % 2) * 780, top: Math.floor(i / 2) * 320 }))).png().toBuffer();
await sharp(sheet).toFile(path.join(DIR, 'sheet.png'));
// small-size check: the app icon at 180, 120, 60, 40 and 29px
const icon = fs.readFileSync(path.join(DIR, 'out', '3-app-icon.svg'));
const sizes = [180, 120, 60, 40, 29];
const smalls = await Promise.all(sizes.map((s) => sharp(icon).resize(s, s).png().toBuffer()));
let x = 20; const comps = smalls.map((b, i) => { const c = { input: b, left: x, top: 20 + (180 - sizes[i]) }; x += sizes[i] + 30; return c; });
await sharp({ create: { width: x, height: 220, channels: 3, background: '#0b0b0b' } }).composite(comps).png().toFile(path.join(DIR, 'icon-sizes.png'));
console.log('✓', Object.keys(V).length, 'variations → design/logo-horns/out/, sheet → design/logo-horns/sheet.png');
