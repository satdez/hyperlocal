'use client';
import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue, useTransform, useReducedMotion } from 'motion/react';
import { FolderTabs } from '../app/vivid/react/folder-tabs';
import { SheetTab, SHEET_TAB_OVERLAP } from '../app/vivid/react/sheet-tab';
import { Guilloche } from '../app/vivid/react/guilloche';
import { StageCoin } from '../app/vivid/react/stage-coin';
import { ChevronLeft, Sparkles, Check } from 'lucide-react';
import { GLYPHS, SoloGlyph } from './glyphs';
import ICON_SETS from '../lib/icon-sets.json';
import { TabIcon, ScanIcon } from './tabicons';
import { orbLight } from '../app/vivid/orb-light.js';

export const spring = { type: 'spring', stiffness: 420, damping: 32 };
export const soft = { type: 'spring', stiffness: 260, damping: 30 };
export const haptic = (ms = 8) => { try { navigator.vibrate?.(ms); } catch {} };

/* ---------- look ----------
   'classic' (Hyperlocal's own) or 'vivid'. Components read it to swap in Vivid's motion: the same numbers as
   vivid.css section 9 (fast, decelerating, never a bounce). Classic keeps its own springs untouched. */
export const Look = createContext('classic');
export const useVivid = () => useContext(Look) === 'vivid';
export const VE = [0.23, 1, 0.32, 1];          // --v-ease-out
export const VSHEET = [0.32, 0.72, 0, 1];      // --v-ease-sheet
export const vspring = { type: 'spring', bounce: 0, duration: 0.35 }; // things that follow a finger or slide between slots
export const vpress = { duration: 0.12, ease: VE }; // --v-dur-press
// arrival: from 6px below, slightly out of focus (--v-dur-enter)
export const vEnter = (i = 0) => ({
  initial: { opacity: 0, y: 6, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.36, ease: VE, delay: Math.min(i, 6) * 0.04 },
});

/* ---------- icons ----------
   Icon style is a preference: 'line' = Solo's own SVG set (components/glyphs.js), or any generated set listed in
   lib/icon-sets.json (public/icons/<set>/<name>.png, made by `npm run icons -- … --set <id>`). A set that lacks
   an icon falls back to the line version, so partial sets work. */
export { ICON_SETS };
// 'orb' (Gloss orbs) has no PNGs: each glyph is drawn inside a Vivid glass orb (app/vivid/orb.css), lit by one shared light
export const ICON_STYLES = [['line', 'Line'], ...Object.entries(ICON_SETS).map(([id, s]) => [id, s.label || id]), ['orb', 'Gloss orbs']];
export const IconStyle = createContext('line');
// App theme ('dark' | 'light'). A set marked `"dark": true` in icon-sets.json has a dark-theme variant in
// public/icons/<set>/dark/ (made by `node scripts/theme-icons.mjs --set <id>`), served in dark theme.
export const Theme = createContext('dark');
export const useIllustrated = () => useContext(IconStyle) !== 'line';
// Illustrated icons carry detail and some built-in padding, so they render larger than the line size asked for.
// `fixed` opts out (for layouts that already size the illustration on purpose).
const illusSize = (s) => Math.round(s * (s <= 24 ? 1.45 : s < 36 ? 1.5 : 1.2));
// Solo's own location pin: the same shape as the pin "O" in the HYPER LOCAL logo (round head, point, centre dot).
export function PinIcon({ size = 14, className = '' }) {
  return (
    <svg className={`pin-ico ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21.5 L5.9 13.4 A7.6 7.6 0 1 1 18.1 13.4 Z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="12" cy="9" r="2.6" fill="currentColor" />
    </svg>
  );
}

// orb hue per glyph, after Vivid's roles: cyan local, lime money, pink social, violet rewards, sun passes, orange urgency
const ORB_HUE = {
  cafe: 'sun', salon: 'pink', gamezone: 'violet', restaurant: 'orange', gym: 'lime', bakery: 'sun', spark: 'cyan', qr: 'cyan',
  gift: 'pink', coin: 'lime', wallet: 'lime', story: 'pink', reel: 'violet', verified: 'cyan', trophy: 'sun', megaphone: 'orange',
  hourglass: 'violet', success: 'lime', fire: 'orange', camera: 'blue',
};
function OrbGlyph({ name, size, style }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; orbLight.observe(el); return () => orbLight.unobserve(el); }, []);
  return (
    <span ref={ref} className="v-orb" data-hue={ORB_HUE[name] || 'cyan'} aria-hidden="true" style={{ '--orb-size': `${size}px`, fontSize: size, ...style }}>
      <span className="v-orb__light" /><span className="v-orb__rim" />
      <span className="v-orb__glyph">
        {GLYPHS[name] || name === 'verified'
          ? <SoloGlyph name={name} size="100%" stroke={2.2} color="currentColor" />
          : <Sparkles size="100%" strokeWidth={2.2} />}
      </span>
    </span>
  );
}

export function Glyph({ name, size = 24, color, stroke, style, fixed }) {
  const set = useContext(IconStyle);
  const theme = useContext(Theme);
  if (set === 'orb') return <OrbGlyph name={name} size={fixed ? size : illusSize(size)} style={style} />;
  if (set !== 'line' && ICON_SETS[set]?.icons.includes(name)) {
    const px = fixed ? size : illusSize(size);
    const dir = theme === 'dark' && ICON_SETS[set].dark ? `${set}/dark` : set;
    return <img src={`/icons/${dir}/${name}.png`} className={`ill ill-${set}`} width={px} height={px} alt="" draggable={false} style={{ objectFit: 'contain', flex: 'none', ...style }} />;
  }
  if (GLYPHS[name] || name === 'verified') return <SoloGlyph name={name} size={size} color={color} stroke={stroke} style={style} />;
  return <Sparkles size={size * 0.8} color={color} strokeWidth={stroke ?? 1.75} style={style} />;
}

export const IgGlyph = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

/* ---------- press feedback ---------- */
// Vivid normalises press depth: large surfaces .985, buttons and cards .97, small icon buttons .9 (scale <= .9),
// 120ms ease-out both ways. `vscale` sets the Vivid depth explicitly.
const vDepth = (s) => (s >= 0.98 ? 0.985 : s > 0.9 ? 0.97 : 0.9);
export function Tap({ as = 'button', className = '', onClick, children, scale = 0.96, vscale, disabled, style, ...rest }) {
  const C = motion[as];
  const vivid = useVivid();
  return (
    <C className={className} style={style} disabled={disabled}
      whileTap={disabled ? undefined : { scale: vivid ? vscale ?? vDepth(scale) : scale }} transition={vivid ? vpress : spring}
      onClick={(e) => { if (disabled) return; haptic(); onClick?.(e); }} {...rest}>
      {children}
    </C>
  );
}

// Vivid material classes (v-*, j-*) are inert unless <html data-theme="vivid"> (app/vivid/vivid.css).
// hue: the jelly colour of a primary button in Vivid (default = brand cyan; 'lime' for money, 'sun' for passes)
export const Btn = ({ children, onClick, kind = 'primary', dis, icon: I, className = '', hue }) => (
  <Tap className={`btn ${kind}${kind === 'primary' ? ' v-jelly' : ''}${hue ? ` j-${hue}` : ''} ${className}`} disabled={dis} onClick={onClick}>
    {I && <I size={18} strokeWidth={2.2} />}<span>{children}</span>
  </Tap>
);

export const IconBtn = ({ icon: I, onClick, glass, label }) => (
  <Tap className={`iconbtn ${glass ? 'glass' : ''}`} onClick={onClick} aria-label={label} scale={0.88}>
    <I size={20} strokeWidth={2} />
  </Tap>
);

/* ---------- header ---------- */
export function Header({ title, ctx, back = true, right }) {
  const vivid = useVivid();
  return (
    <div className="header">
      {back ? <IconBtn icon={ChevronLeft} onClick={ctx.back} label="Back" /> : <span className="hspace" />}
      {/* Vivid: the page already travels in; the title only settles (fade + 4px), no second spring */}
      <motion.b initial={{ opacity: 0, y: vivid ? 4 : 6 }} animate={{ opacity: 1, y: 0 }}
        transition={vivid ? { duration: 0.24, ease: VE, delay: 0.04 } : { ...soft, delay: 0.05 }}>{title}</motion.b>
      {right || <span className="hspace" />}
    </div>
  );
}

export function Big({ children, sub }) {
  const vivid = useVivid();
  return (
    <motion.div className="big" {...(vivid ? vEnter(0) : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: soft })}>
      <h1>{children}</h1>{sub && <p>{sub}</p>}
    </motion.div>
  );
}

/* ---------- image with blur-up ---------- */
// blur-up only the first time a src loads; already-seen images appear instantly (no replayed animation)
const SEEN = new Set();
export function Img({ src, className = '', style, alt = '' }) {
  const seen = SEEN.has(src);
  const [ok, setOk] = useState(seen);
  const ref = useRef(null);
  const done = () => { SEEN.add(src); setOk(true); };
  useEffect(() => { if (ref.current?.complete && ref.current.naturalWidth) done(); }, [src]);
  return (
    <div className={`img ${className}`} style={style}>
      <motion.img ref={ref} src={src} alt={alt} draggable={false} onLoad={done}
        initial={seen ? false : { opacity: 0, scale: 1.06, filter: 'blur(12px)' }}
        animate={ok ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

// image avatar when src is given (e.g. an outlet logo), otherwise a monogram — never stock faces
const hue = (s = '') => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
export const Avatar = ({ src, name = '', size = 36, ring }) => (
  <span className={`avatar ${ring ? 'ring' : ''} ${src ? '' : 'mono'}`} style={{ width: size, height: size, fontSize: size * 0.42,
    ...(src ? {} : { background: `linear-gradient(140deg, hsl(${hue(name)} 70% 62%), hsl(${(hue(name) + 40) % 360} 65% 38%))` }) }}>
    {src ? <img src={src} alt="" /> : name.slice(0, 1).toUpperCase()}
  </span>
);

// outlet logo on a tile (white card for transparent logos, edge-to-edge when the artwork has its own background)
export const Logo = ({ c, size = 40, radius }) => (
  <span className={`logo-tile ${c.logoFill ? 'fill' : ''}`} style={{ width: size, height: size, borderRadius: radius ?? size * 0.28, padding: c.logoFill ? 0 : Math.round(size * (c.logoPad ?? 0.14)), ...(c.logoBg && { background: c.logoBg }) }}>
    <img src={c.logo} alt={c.name} draggable={false} />
  </span>
);

/* ---------- stagger list ---------- */
// Vivid: a list staggers (40ms, capped at 6) only the first time it is seen this session; shown again (a tab
// revisit, Active ↔ Done) it simply fades in, sliding 12px from `dir` (-1 left, 1 right) when given.
const SEEN_LISTS = new Set();
const ListMode = createContext(null);
export function List({ children, className = '', gap, dir = 0 }) {
  const vivid = useVivid();
  const kids = Children.toArray(children);
  const sig = className + ':' + kids.map((k) => k.key).join('|');
  const [first] = useState(() => !SEEN_LISTS.has(sig));
  useEffect(() => { SEEN_LISTS.add(sig); }, [sig]);
  return (
    <ListMode.Provider value={vivid ? { first, dir } : null}>
      <motion.div className={className} style={gap ? { display: 'flex', flexDirection: 'column', gap } : undefined}
        initial="h" animate="s" variants={vivid ? undefined : { s: { transition: { staggerChildren: 0.045, delayChildren: 0.06 } } }}>
        {vivid ? kids.map((k, i) => (isValidElement(k) && k.type === Item ? cloneElement(k, { i }) : k)) : children}
      </motion.div>
    </ListMode.Provider>
  );
}
export function Item({ children, className = '', onClick, style, i = 0 }) {
  const v = useContext(ListMode);
  // once arrived, the entrance timing is dropped so a press releases in 120ms instead of replaying the stagger delay
  const [arrived, setArrived] = useState(false);
  const variants = !v ? { h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: soft } }
    : arrived ? { h: { opacity: 0 }, s: { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' } }
    : v.first ? { h: { opacity: 0, y: 6, filter: 'blur(4px)' }, s: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.36, ease: VE, delay: 0.04 + Math.min(i, 6) * 0.04 } } }
    : { h: { opacity: 0, x: v.dir * 12 }, s: { opacity: 1, x: 0, transition: { duration: 0.18, ease: VE } } };
  return (
    <motion.div className={className} style={style} onClick={onClick ? () => { haptic(); onClick(); } : undefined}
      whileTap={onClick ? { scale: v ? 0.97 : 0.98 } : undefined}
      transition={v ? vpress : undefined} onAnimationComplete={v && !arrived ? () => setArrived(true) : undefined}
      variants={variants}>
      {children}
    </motion.div>
  );
}

/* ---------- animated number ---------- */
// counts up the first time a value is shown; on revisits it just shows the number
const COUNTED = new Set();
// Vivid: a 650ms ease-out roll in tabular figures (digits keep their width, so the number doesn't jitter).
// A later change of `to` rolls from the shown value, not from zero.
// still: shown as is on mount, only rolls when `to` changes. always: counts up from zero on every mount.
export function Count({ to, prefix = '', suffix = '', dur = 1.1, still, always }) {
  const ref = useRef(null);
  const vivid = useVivid();
  const id = prefix + to + suffix;
  const fmt = (v) => prefix + Math.round(v).toLocaleString('en-IN') + suffix;
  const [first] = useState(() => !still && (always || !COUNTED.has(id)));
  const from = useRef(first ? 0 : to);
  useEffect(() => {
    if (vivid ? !first && from.current === to : !first) return;
    const c = animate(vivid ? from.current : 0, to, { duration: vivid ? Math.min(dur, 0.65) : dur, ease: vivid ? VE : [0.16, 1, 0.3, 1],
      onUpdate: (v) => { from.current = v; if (ref.current) ref.current.textContent = fmt(v); }, onComplete: () => COUNTED.add(id) });
    return () => c.stop();
  }, [to]);
  return <span ref={ref} className={vivid ? 'tnum' : undefined}>{first ? fmt(0) : fmt(to)}</span>;
}

/* ---------- selection indicator ----------
   One element per control, measured from the active item's offset box (unaffected by press-scale
   transforms or scrolling) and sprung to it. Nothing is shared across screens, so nothing flies in. */
const slide = { type: 'spring', stiffness: 520, damping: 38, mass: 0.8 };
function useIndicator(key, mode) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current?.querySelector(`[data-k="${CSS.escape(String(key))}"]`);
    if (!el) return;
    setBox({ x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    // keep the chosen item in view inside scrolling rails
    const c = ref.current;
    if (c.scrollWidth > c.clientWidth) {
      const l = el.offsetLeft - 20, r = el.offsetLeft + el.offsetWidth + 20 - c.clientWidth;
      if (l < c.scrollLeft) c.scrollTo({ left: l, behavior: 'smooth' });
      else if (r > c.scrollLeft) c.scrollTo({ left: r, behavior: 'smooth' });
    }
  }, [key, mode]);
  return [ref, box];
}
function Indicator({ box, className }) {
  const vivid = useVivid();
  return box && <motion.span className={className} initial={false} animate={box} transition={vivid ? vspring : slide} />;
}

/* ---------- segmented control ---------- */
export function Segment({ opts, val, set }) {
  const [ref, box] = useIndicator(val);
  return (
    <div className="segment" ref={ref}>
      <Indicator box={box} className="segpill" />
      {opts.map((o) => (
        <Tap key={o} data-k={o} className={val === o ? 'on' : ''} onClick={() => set(o)} scale={0.96}>
          <span className="seglbl">{o}</span>
        </Tap>
      ))}
    </div>
  );
}

/* ---------- category pills ----------
   Line icons: compact pills with a sliding white pill.
   Illustrated icons (3D, Flat…): a rail of big icons with the label below, and a short bar that slides under the
   chosen one. The illustration carries the meaning, so it gets the room. */
export function Pills({ opts, val, set }) {
  const ill = useIllustrated();
  const vivid = useVivid();
  const [ref, box] = useIndicator(val, ill);
  // Vivid (DESIGN.md 3.4): Solo's filter chips. Line icon in the chip's hue; the picked one gets a soft tint that
  // deepens toward its foot under a thin glossy rim. Neutral: no cyan accent in Hyperlocal's Vivid.
  if (vivid) return (
    <div className="fchips" ref={ref}>
      {opts.map((o) => (
        <button key={o.id} type="button" data-k={o.id} aria-pressed={val === o.id} className={`fchip ${o.id === 'All' ? 'fchip-all' : 'fchip-local'}`} onClick={() => set(o.id)}>
          <Glyph name={o.icon} size={16} /><span>{o.id}</span>
        </button>
      ))}
    </div>
  );
  if (ill) return (
    <div className="cats" ref={ref}>
      <Indicator box={box && { x: box.x + box.width / 2 - 10, width: 20 }} className="catbar" />
      {opts.map((o) => {
        const on = val === o.id;
        // Vivid: the tile doesn't jump; its cyan aura cross-fades in (vivid-theme.css) while the bar slides
        return (
          <Tap key={o.id} data-k={o.id} className={`cat ${on ? 'on' : ''}`} onClick={() => set(o.id)} scale={0.92}>
            <motion.span className={`cat-ico v-tile ${on ? 'j-cyan' : ''}`} initial={false} animate={vivid ? { scale: 1, y: 0 } : { scale: on ? 1.08 : 1, y: on ? -2 : 0 }} transition={slide}>
              <Glyph name={o.icon} size={46} fixed />
            </motion.span>
            <small>{o.id}</small>
          </Tap>
        );
      })}
    </div>
  );
  return (
    <div className="pills" ref={ref}>
      <Indicator box={box} className="pillbg" />
      {opts.map((o) => (
        <Tap key={o.id} data-k={o.id} className={`pill ${val === o.id ? 'on' : ''}`} onClick={() => set(o.id)} scale={0.94}>
          <Glyph name={o.icon} size={18} /><span>{o.id}</span>
        </Tap>
      ))}
    </div>
  );
}

/* ---------- progress ring ---------- */
export function Ring({ v, max, size = 44, stroke = 4 }) {
  const vivid = useVivid();
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="ring-svg">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} stroke="var(--text)" strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - v / max) }}
        transition={vivid ? { duration: 0.7, ease: VE, delay: 0.12 } : { duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

/* ---------- drawn check ---------- */
// Vivid: the disc settles in from .9 (no overshoot), then the tick draws
export function DrawCheck({ size = 96, delay = 0.1 }) {
  const vivid = useVivid();
  return (
    <motion.svg width={size} height={size} viewBox="0 0 96 96" initial="h" animate="s">
      <motion.circle cx="48" cy="48" r="44" style={{ fill: 'var(--hi)', originX: '50%', originY: '50%' }}
        variants={vivid ? { h: { scale: 0.9, opacity: 0 }, s: { scale: 1, opacity: 1, transition: { duration: 0.36, ease: VE, delay } } }
          : { h: { scale: 0 }, s: { scale: 1, transition: { ...spring, stiffness: 300, damping: 14, delay } } }} />
      <motion.path d="M30 49 L43 62 L67 36" fill="none" style={{ stroke: 'var(--on-hi)' }} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
        variants={{ h: { pathLength: 0 }, s: { pathLength: 1, transition: vivid ? { duration: 0.36, ease: VE, delay: delay + 0.16 } : { duration: 0.45, ease: 'easeOut', delay: delay + 0.25 } } }} />
    </motion.svg>
  );
}

/* ---------- confetti burst ----------
   Fires from behind the hero (check, coupon) once it has landed: a fan-shaped shot upward, then every piece
   tumbles down like paper: gravity, a side-to-side sway and a 3D flip. Mixed shapes (strips, squares, dots,
   curls) in two depths: small far pieces pass behind the hero, bigger near ones in front.
   Colours are the green shades --cf1..5, set per theme on .confetti (globals.css).
   Pieces are made after mount: random values during render differ between server and client (hydration). */
const CF_SHAPES = ['strip', 'square', 'strip', 'dot', 'curl', 'strip'];
const CF_SIZE = { strip: [4.5, 12], square: [8, 8], dot: [7, 7], curl: [16, 8] };
const rnd = (a, b) => a + Math.random() * (b - a);
const pm = () => (Math.random() < 0.5 ? -1 : 1);
const CF_TIMES = [0, 0.2, 0.48, 0.74, 1];
// shot out fast and slows to the apex, falls faster, then drifts at paper's terminal speed
const CF_EASE = [[0.12, 0.8, 0.3, 1], [0.45, 0, 0.8, 0.6], 'linear', 'linear'];

function makeConfetti(n) {
  return [...Array(n)].map((_, i) => {
    const far = i % 3 === 0;
    const shape = CF_SHAPES[i % CF_SHAPES.length];
    const s = rnd(1, 1.45) * (far ? 0.66 : 1);
    const a = ((-90 + rnd(-66, 66)) * Math.PI) / 180; // fan around straight up
    const v = rnd(120, 220) * (far ? 0.75 : 1);
    const x1 = Math.cos(a) * v * 0.9, y1 = Math.sin(a) * v; // apex
    const drift = Math.sign(x1 || 1) * rnd(10, 50), sway = rnd(12, 28) * pm(), fall = rnd(300, 420);
    const r0 = rnd(0, 360), spin = rnd(240, 620) * pm();
    const [w, h] = CF_SIZE[shape];
    return {
      far, shape, c: `var(--cf${(i % 5) + 1})`, w: w * s, h: h * s,
      dur: rnd(2.4, 3.2), delay: 0.3 + rnd(0, 0.1),
      x: [0, x1, x1 + drift * 0.35 + sway, x1 + drift * 0.7 - sway, x1 + drift],
      y: [0, y1, y1 + fall * 0.3, y1 + fall * 0.66, y1 + fall],
      rotate: [r0, r0 + spin * 0.3, r0 + spin * 0.55, r0 + spin * 0.8, r0 + spin],
      rotateX: [0, rnd(120, 240), rnd(360, 540), rnd(600, 800), rnd(860, 1080)].map((d) => d * (shape === 'dot' ? 0 : 1)),
      rotateY: [0, rnd(40, 90), rnd(120, 200), rnd(220, 300), rnd(320, 420)].map((d) => d * pm()),
    };
  });
}

function ConfettiPiece({ p }) {
  const base = { x: p.x[0], y: p.y[0], rotate: p.rotate[0], opacity: 0, scale: 0.3 };
  const go = {
    x: p.x, y: p.y, rotate: p.rotate, rotateX: p.rotateX, rotateY: p.rotateY,
    opacity: [0, 1, 1, 1, 0], scale: [0.3, 1, 1, 1, 0.9],
  };
  const path = { duration: p.dur, delay: p.delay, times: CF_TIMES, ease: CF_EASE };
  const transition = {
    default: path,
    rotateX: { duration: p.dur, delay: p.delay, times: CF_TIMES, ease: 'linear' },
    rotateY: { duration: p.dur, delay: p.delay, times: CF_TIMES, ease: 'linear' },
    opacity: { duration: p.dur, delay: p.delay, times: [0, 0.04, 0.5, 0.8, 1], ease: 'linear' },
    scale: { duration: p.dur, delay: p.delay, times: [0, 0.1, 0.5, 0.9, 1], ease: 'easeOut' },
  };
  const style = { width: p.w, height: p.h, marginLeft: -p.w / 2, marginTop: -p.h / 2 };
  if (p.shape === 'curl') return (
    <motion.svg viewBox="0 0 16 8" style={{ ...style, color: p.c }} initial={base} animate={go} transition={transition}>
      <path d="M1.5 5.5 C3.5 0.5 5.5 0.5 6.5 4 S9.5 7.5 10.5 4 S13.5 0.5 14.5 3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </motion.svg>
  );
  return <motion.i className={p.shape} style={{ ...style, background: p.c }} initial={base} animate={go} transition={transition} />;
}

export function Confetti({ n = 46, ring = true }) {
  const [parts, setParts] = useState(null);
  useEffect(() => setParts(makeConfetti(n)), [n]);
  const reduce = useReducedMotion();
  if (!parts || reduce) return null;
  return (
    <>
      <div className="confetti far">{parts.filter((p) => p.far).map((p, i) => <ConfettiPiece key={i} p={p} />)}</div>
      {ring && <motion.span className="confetti-ring" initial={{ scale: 0.55, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }}
        transition={{ duration: 0.8, delay: 0.28, ease: [0.15, 0.7, 0.3, 1] }} />}
      <div className="confetti near">{parts.filter((p) => !p.far).map((p, i) => <ConfettiPiece key={i} p={p} />)}</div>
    </>
  );
}

/* ---------- toast ---------- */
export function Toast({ msg }) {
  const vivid = useVivid();
  // Vivid: settles down 8px into place and comes into focus; leaves faster and smaller
  const m = vivid
    ? { initial: { y: -8, opacity: 0, scale: 0.96, filter: 'blur(4px)' }, animate: { y: 0, opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.24, ease: VE } },
      exit: { y: -6, opacity: 0, scale: 0.97, filter: 'blur(2px)', transition: { duration: 0.17, ease: VE } } }
    : { initial: { y: -40, opacity: 0, scaleX: 0.45, scaleY: 0.7 }, animate: { y: 0, opacity: 1, scaleX: 1, scaleY: 1 },
      exit: { y: -40, opacity: 0, scaleX: 0.45, scaleY: 0.7 }, transition: { type: 'spring', stiffness: 500, damping: 30 } };
  return (
    <AnimatePresence>
      {msg && (
        // classic: drops out of the Dynamic Island
        <motion.div className="toast" key={msg} {...m}>
          <i><Check size={16} strokeWidth={3} /></i>{msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function useToast() {
  const [msg, setMsg] = useState(null);
  const t = useRef();
  const show = (m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 1800); };
  return [msg, show];
}

/* ---------- status bar + home indicator (inside phone) ---------- */
export const StatusBar = () => (
  <div className="statusbar">
    <img src="/statusbar/time.svg" width={35} height={20} alt="9:41" />
    <span><img src="/statusbar/signal.svg" width={20} height={14} alt="" /><img src="/statusbar/wifi.svg" width={20} height={12} alt="" /><img src="/statusbar/battery.svg" width={28} height={14} alt="" /></span>
  </div>
);

/* ---------- tab bars ---------- */
// Vivid: one cyan indicator glides between tabs (the bar is never remounted on a tab switch, so the same element
// travels; measured from offset boxes, so a press-scaled tab doesn't skew it), no icon hop, and the scan key is
// still until pressed (its corners close in a little under the thumb).
export function TabBar({ ctx, on, tabs, center }) {
  const vivid = useVivid();
  const [ref, box] = useIndicator(on);
  return (
    <div className="tabbar dock v-glass" ref={ref}>
      {/* Vivid (DESIGN.md 3.5): a soft lighter pill behind the open tab, gliding between tabs */}
      {vivid && <Indicator box={box && { x: box.x, y: box.y, width: box.width, height: box.height, opacity: 1 }} className="tab-ind" />}
      {tabs.map(([id, icon, l], i) => (
        <span key={id} style={{ display: 'contents' }}>
          {center && i === Math.floor(tabs.length / 2) && (
            <Tap className="tabcenter v-jelly" onClick={() => ctx.go(center.id)} scale={0.86} vscale={0.94} aria-label={center.label}>
              <ScanIcon still={vivid} />
            </Tap>
          )}
          <Tap data-k={id} className={`tab ${on === id ? 'on' : ''}`} onClick={() => on !== id && ctx.go(id, true)} scale={0.86}>
            <motion.span animate={on === id && !vivid ? { y: [0, -3, 0] } : {}} transition={{ duration: 0.35 }}>
              <TabIcon name={icon} active={on === id} />
            </motion.span>
            <small>{l}</small>
          </Tap>
        </span>
      ))}
    </div>
  );
}

/* ---------- meter fill ----------
   Classic: the width springs open. Vivid: the bar is laid out at its final width and scales in from the left
   once (transform only; vivid.css .v-grow), or re-scales when the value changes. */
export function Fill({ pct, delay = 0.2, live }) {
  const vivid = useVivid();
  if (!vivid) return <motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ ...soft, delay }} />;
  if (live) return <motion.i style={{ width: '100%', originX: 0 }} initial={false} animate={{ scaleX: pct / 100 }} transition={{ duration: 0.24, ease: VE }} />;
  return <i className="v-grow" style={{ width: `${pct}%` }} />;
}

// Tab bars live in the shell (one per role, never remounted), so the active dot glides
// between tabs and nothing duplicates during a screen change. Screens only leave room for it.
export const TAB_SETS = {
  creator: { center: { id: 'scan', label: 'Scan' }, tabs: [['home', 'explore', 'Explore'], ['mine', 'mine', 'Mine'], ['wallet', 'wallet', 'Wallet'], ['profile', 'you', 'You']] },
  brand: { tabs: [['b_home', 'home', 'Home'], ['b_subs', 'approve', 'Approve'], ['b_report', 'report', 'Report'], ['b_plan', 'plan', 'Plan']] },
  admin: { tabs: [['a_home', 'area', 'Area'], ['a_queue', 'queue', 'Queue'], ['a_esc', 'alerts', 'Alerts'], ['a_pod', 'pods', 'Pods'], ['a_pay', 'pay', 'Pay']] },
};
export const tabIndex = (role, id) => (TAB_SETS[role]?.tabs || []).findIndex((t) => t[0] === id);
export const TabSpace = () => <div className="tabspace" />;
export const CreatorTabs = TabSpace;

/* ---------- drag-to-dismiss style swipe card (used by approvals) ---------- */
export function SwipeCard({ children, onDecide, onOpen, z, top }) {
  const x = useMotionValue(0);
  const dragged = useRef(false); // a tap opens the card, a drag never does
  const rot = useTransform(x, [-200, 200], [-14, 14]);
  const yes = useTransform(x, [30, 120], [0, 1]);
  const no = useTransform(x, [-120, -30], [1, 0]);
  const fling = (dir) => { haptic(14); animate(x, dir * 480, { ...soft, velocity: dir * 800 }).then(() => onDecide(dir > 0)); };
  return (
    <motion.div className="swipe" style={{ x, rotate: rot, zIndex: z }} drag={top ? 'x' : false} dragMomentum={false}
      initial={{ scale: top ? 0.92 : 0.94, y: top ? 18 : 30, opacity: 0 }} animate={{ scale: top ? 1 : 0.94, y: top ? 0 : 14, opacity: 1 }} transition={spring}
      onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }}
      onTap={() => { if (top && !dragged.current && Math.abs(x.get()) < 4) onOpen?.(); }}
      onDragEnd={(_, i) => {
        if (Math.abs(i.offset.x) > 110 || Math.abs(i.velocity.x) > 600) fling(Math.sign(i.offset.x) || 1);
        else animate(x, 0, spring);
      }}>
      <motion.b className="stamp yes" style={{ opacity: yes }}>APPROVE</motion.b>
      <motion.b className="stamp no" style={{ opacity: no }}>REDO</motion.b>
      {children(fling)}
    </motion.div>
  );
}

/* ---------- Vivid folder tabs (DESIGN.md 3.3) ----------
   Replaces a Segment for top-level tabs inside a screen: slanted glass tabs with a small 3D icon; the open one flares
   into a tinted panel that holds the content. Each tab has its own hue (violet / cyan / pink / gold), never lime.
   tabs: [{ id, label, icon, hue }]. icon: the neon glass set (public/icons/neon/<icon>.png) in dark mode when it has
   the icon, else the studio set (public/icons/studio/sm/<icon>.webp). Neon glows on black, so light mode keeps studio. */
export function VTabs({ tabs, val, set, children, grow }) {
  const hue = tabs.find((t) => t.id === val)?.hue || 'violet';
  const theme = useContext(Theme);
  const src = (icon) => (theme === 'dark' && ICON_SETS.neon?.icons.includes(icon) ? `/icons/neon/${icon}.png` : `/icons/studio/sm/${icon}.webp`);
  return (
    <div className={`ft-scope hl-ft${grow ? ' hl-ft-grow' : ''}`} data-hue={hue}>
      <FolderTabs value={val} onChange={set} tabs={tabs.map((t) => ({ id: t.id, label: t.label, icon: src(t.icon) }))} />
      <div className="ft-panel hl-ft-panel">{children}</div>
    </div>
  );
}

/* ---------- Vivid stage + sheet (DESIGN.md 3.1) ----------
   The one moment at the top of a money screen: full bleed, running up under the status bar, dark grain with a soft
   lime glow rising from the bottom right (so the left, where the text sits, stays dark). guilloche: banknote lines.
   coin: the Solo coin with ripples as the stage asset. The content sheet below starts with VSheet's tab edge. */
export function VStage({ children, guilloche, coin, style }) {
  return (
    <div className="hero v-hero v-aura v-aura-bleed j-lime hl-stage" style={{ paddingBottom: SHEET_TAB_OVERLAP + 14, '--aura-k': 0, '--bleed-fade': '0px', ...style }}>
      <div className="stage-bg stage-bg-glow" aria-hidden />
      {guilloche && <Guilloche className="hl-guilloche" />}
      {coin && <div className="hl-stage-asset" aria-hidden><StageCoin /></div>}
      {children}
    </div>
  );
}
export function VSheet({ title, aside }) {
  return <div className="hl-sheet"><SheetTab aside={aside}><h2 className="vk-edge-h">{title}</h2></SheetTab></div>;
}
