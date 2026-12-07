// Guards against UI that looks right in desktop Chrome but breaks on real phones.
// Runs before every build (npm "prebuild"), so a violation fails the Vercel deploy too.
//
// Rule: light glass (a white/light translucent fill + backdrop-filter) is banned.
// Many Android GPUs / Chrome builds render the blurred backdrop as black, so the
// "frosted white" card comes out grey. Dark glass over photos degrades gracefully, so it's allowed.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const problems = [];

// rgba(255,255,255,a) / rgb(255 255 255 / a) / #fff-ish with alpha, at or above this alpha, counts as "light glass"
const LIGHT_ALPHA = 0.2;
const lightFills = (text) => {
  const hits = [];
  for (const m of text.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*[,/]\s*([\d.]+%?)\s*\)/g)) {
    const [r, g, b] = [+m[1], +m[2], +m[3]];
    const a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4];
    if (r + g + b >= 600 && a >= LIGHT_ALPHA && a < 1) hits.push(m[0]);
  }
  return hits;
};

// CSS: walk rule blocks
const css = readFileSync(join(root, 'app/globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
let depth = 0, start = 0, selStart = 0;
for (let i = 0; i < css.length; i++) {
  if (css[i] === '{') { if (depth === 0 || !css.slice(selStart, i).trim().startsWith('@')) start = i; selStart = i + 1; depth++; }
  else if (css[i] === '}') {
    depth--;
    const body = css.slice(start + 1, i);
    const bf = body.match(/(?:^|;|\s)backdrop-filter\s*:\s*([^;]+)/);
    if (bf && !/^\s*none/.test(bf[1])) {
      const bg = (body.match(/background(?:-color)?\s*:\s*([^;]+)/g) || []).join(' ');
      const hits = lightFills(bg);
      if (hits.length) {
        const line = css.slice(0, start).split('\n').length;
        const sel = css.slice(css.lastIndexOf('}', start) + 1, start).trim().split('\n').pop();
        problems.push(`app/globals.css:${line}  ${sel}  light glass ${hits.join(', ')} + backdrop-filter`);
      }
    }
    selStart = i + 1;
  }
}

// JSX inline styles: backdropFilter next to a light fill
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.(jsx?|tsx?)$/.test(e.name) ? [join(d, e.name)] : []));
for (const f of [...walk(join(root, 'components')), ...walk(join(root, 'app'))]) {
  readFileSync(f, 'utf8').split('\n').forEach((l, n) => {
    if (/backdropFilter\s*:\s*['"`](?!none)/.test(l) && lightFills(l).length) problems.push(`${f.slice(root.length)}:${n + 1}  inline light glass + backdropFilter`);
  });
}

if (problems.length) {
  console.error('\n✖ check:ui — light glass breaks on real phones (blurred backdrop renders black on many Android GPUs).');
  console.error('  Use a solid fill for the surface; keep backdrop-filter only on dark glass over photos.\n');
  for (const p of problems) console.error('  ' + p);
  console.error('');
  process.exit(1);
}
console.log('✓ check:ui — no light glass');
