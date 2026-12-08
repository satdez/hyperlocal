'use client';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue, useTransform, useReducedMotion } from 'motion/react';
import { ChevronLeft, Sparkles, Check } from 'lucide-react';
import { GLYPHS, SoloGlyph } from './glyphs';
import ICON_SETS from '../lib/icon-sets.json';
import { TabIcon, ScanIcon } from './tabicons';

export const spring = { type: 'spring', stiffness: 420, damping: 32 };
export const soft = { type: 'spring', stiffness: 260, damping: 30 };
export const haptic = (ms = 8) => { try { navigator.vibrate?.(ms); } catch {} };

/* ---------- icons ----------
   Icon style is a preference: 'line' = Solo's own SVG set (components/glyphs.js), or any generated set listed in
   lib/icon-sets.json (public/icons/<set>/<name>.png, made by `npm run icons -- … --set <id>`). A set that lacks
   an icon falls back to the line version, so partial sets work. */
export { ICON_SETS };
export const ICON_STYLES = [['line', 'Line'], ...Object.entries(ICON_SETS).map(([id, s]) => [id, s.label || id])];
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

export function Glyph({ name, size = 24, color, stroke, style, fixed }) {
  const set = useContext(IconStyle);
  const theme = useContext(Theme);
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
export function Tap({ as = 'button', className = '', onClick, children, scale = 0.96, disabled, style, ...rest }) {
  const C = motion[as];
  return (
    <C className={className} style={style} disabled={disabled}
      whileTap={disabled ? undefined : { scale }} transition={spring}
      onClick={(e) => { if (disabled) return; haptic(); onClick?.(e); }} {...rest}>
      {children}
    </C>
  );
}

export const Btn = ({ children, onClick, kind = 'primary', dis, icon: I, className = '' }) => (
  <Tap className={`btn ${kind} ${className}`} disabled={dis} onClick={onClick}>
    {I && <I size={18} strokeWidth={2.2} />}<span>{children}</span>
  </Tap>
);

export const IconBtn = ({ icon: I, onClick, glass, label }) => (
  <Tap className={`iconbtn ${glass ? 'glass' : ''}`} onClick={onClick} aria-label={label} scale={0.88}>
    <I size={20} strokeWidth={2} />
  </Tap>
);

/* ---------- header ---------- */
export const Header = ({ title, ctx, back = true, right }) => (
  <div className="header">
    {back ? <IconBtn icon={ChevronLeft} onClick={ctx.back} label="Back" /> : <span className="hspace" />}
    <motion.b initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.05 }}>{title}</motion.b>
    {right || <span className="hspace" />}
  </div>
);

export const Big = ({ children, sub }) => (
  <motion.div className="big" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
    <h1>{children}</h1>{sub && <p>{sub}</p>}
  </motion.div>
);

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
export const List = ({ children, className = '', gap }) => (
  <motion.div className={className} style={gap ? { display: 'flex', flexDirection: 'column', gap } : undefined}
    initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.045, delayChildren: 0.06 } } }}>
    {children}
  </motion.div>
);
export const Item = ({ children, className = '', onClick, style }) => (
  <motion.div className={className} style={style} onClick={onClick ? () => { haptic(); onClick(); } : undefined}
    whileTap={onClick ? { scale: 0.98 } : undefined}
    variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0, transition: soft } }}>
    {children}
  </motion.div>
);

/* ---------- animated number ---------- */
// counts up the first time a value is shown; on revisits it just shows the number
const COUNTED = new Set();
export function Count({ to, prefix = '', suffix = '', dur = 1.1 }) {
  const ref = useRef(null);
  const id = prefix + to + suffix;
  const fmt = (v) => prefix + Math.round(v).toLocaleString('en-IN') + suffix;
  const [first] = useState(() => !COUNTED.has(id));
  useEffect(() => {
    if (!first) return;
    const c = animate(0, to, { duration: dur, ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v); }, onComplete: () => COUNTED.add(id) });
    return () => c.stop();
  }, [to]);
  return <span ref={ref}>{first ? fmt(0) : fmt(to)}</span>;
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
const Indicator = ({ box, className }) => box && (
  <motion.span className={className} initial={false} animate={box} transition={slide} />
);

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
  const [ref, box] = useIndicator(val, ill);
  if (ill) return (
    <div className="cats" ref={ref}>
      <Indicator box={box && { x: box.x + box.width / 2 - 10, width: 20 }} className="catbar" />
      {opts.map((o) => {
        const on = val === o.id;
        return (
          <Tap key={o.id} data-k={o.id} className={`cat ${on ? 'on' : ''}`} onClick={() => set(o.id)} scale={0.92}>
            <motion.span className="cat-ico" initial={false} animate={{ scale: on ? 1.08 : 1, y: on ? -2 : 0 }} transition={slide}>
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
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="ring-svg">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} stroke="var(--text)" strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - v / max) }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

/* ---------- drawn check ---------- */
export const DrawCheck = ({ size = 96, delay = 0.1 }) => (
  <motion.svg width={size} height={size} viewBox="0 0 96 96" initial="h" animate="s">
    <motion.circle cx="48" cy="48" r="44" style={{ fill: 'var(--hi)', originX: '50%', originY: '50%' }}
      variants={{ h: { scale: 0 }, s: { scale: 1, transition: { ...spring, stiffness: 300, damping: 14, delay } } }} />
    <motion.path d="M30 49 L43 62 L67 36" fill="none" style={{ stroke: 'var(--on-hi)' }} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
      variants={{ h: { pathLength: 0 }, s: { pathLength: 1, transition: { duration: 0.45, ease: 'easeOut', delay: delay + 0.25 } } }} />
  </motion.svg>
);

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
  return (
    <AnimatePresence>
      {msg && (
        // drops out of the Dynamic Island
        <motion.div className="toast" key={msg} initial={{ y: -40, opacity: 0, scaleX: 0.45, scaleY: 0.7 }} animate={{ y: 0, opacity: 1, scaleX: 1, scaleY: 1 }}
          exit={{ y: -40, opacity: 0, scaleX: 0.45, scaleY: 0.7 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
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
export function TabBar({ ctx, on, tabs, center }) {
  return (
    <div className="tabbar dock">
      {tabs.map(([id, icon, l], i) => (
        <span key={id} style={{ display: 'contents' }}>
          {center && i === Math.floor(tabs.length / 2) && (
            <Tap className="tabcenter" onClick={() => ctx.go(center.id)} scale={0.86} aria-label={center.label}>
              <ScanIcon />
            </Tap>
          )}
          <Tap className={`tab ${on === id ? 'on' : ''}`} onClick={() => on !== id && ctx.go(id, true)} scale={0.86}>
            <motion.span animate={on === id ? { y: [0, -3, 0] } : {}} transition={{ duration: 0.35 }}>
              <TabIcon name={icon} active={on === id} />
            </motion.span>
            <small>{l}</small>
          </Tap>
        </span>
      ))}
    </div>
  );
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
