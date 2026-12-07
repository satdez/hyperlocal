'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { ROLES, PARENT } from '../components/screens';
import { StatusBar, TabBar, TAB_SETS, tabIndex, Toast, useToast, IconStyle, ICON_STYLES, Theme } from '../components/ui';
import { CAMPAIGNS, DEFAULT_SCENARIO } from '../lib/data';

const roleOf = (id) => Object.keys(ROLES).find((r) => ROLES[r].screens.some((s) => s[0] === id));
const ease = [0.32, 0.72, 0, 1]; // iOS-like

const TAB_SHIFT = 44; // px a tab switch travels: "fly, don't teleport"
const tabT = { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 };

// d: push | pop | left | right (tab switch, toward the tapped tab) | fade (role change / reset)
// screens that start with a full-bleed photo/map under the status bar: keyed to the screen being navigated TO,
// so the status bar flips at the start of a transition instead of snapping when the old page finally unmounts
const PHOTO_TOP = new Set(['map', 'scan', 'campaign', 'result']);

const variants = {
  enter: (d) => (d === 'push' ? { x: '100%', zIndex: 2, boxShadow: '-20px 0 40px rgba(0,0,0,.5)' }
    : d === 'pop' ? { x: '-28%', zIndex: 1, opacity: 0.6 }
    : d === 'right' ? { x: TAB_SHIFT, opacity: 0, zIndex: 2 }
    : d === 'left' ? { x: -TAB_SHIFT, opacity: 0, zIndex: 2 }
    : { opacity: 0, scale: 0.985, zIndex: 2 }),
  center: (d) => ({ x: 0, opacity: 1, scale: 1, boxShadow: '0 0 0 rgba(0,0,0,0)',
    transition: d === 'left' || d === 'right' ? { x: tabT, opacity: { duration: 0.22, delay: 0.07, ease: 'easeOut' } }
      : d === 'fade' ? { duration: 0.32, ease } : { duration: 0.42, ease } }),
  exit: (d) => (d === 'push' ? { x: '-28%', opacity: 0.6, zIndex: 1, transition: { duration: 0.42, ease } }
    : d === 'pop' ? { x: '100%', zIndex: 2, transition: { duration: 0.38, ease } }
    : d === 'right' ? { x: -TAB_SHIFT, opacity: 0, zIndex: 1, transition: { x: tabT, opacity: { duration: 0.1, ease: 'easeIn' } } }
    : d === 'left' ? { x: TAB_SHIFT, opacity: 0, zIndex: 1, transition: { x: tabT, opacity: { duration: 0.1, ease: 'easeIn' } } }
    : { opacity: 0, zIndex: 1, transition: { duration: 0.18 } }),
};

export default function App() {
  const [stack, setStack] = useState(['home']);
  const [dir, setDir] = useState('fade');
  const [sc, setScState] = useState(DEFAULT_SCENARIO);
  const [camp, setCamp] = useState(CAMPAIGNS[0]);
  const [panel, setPanel] = useState(false);
  const [scale, setScale] = useState(1);
  const [icons, setIconsState] = useState('3d'); // icon style preference, kept across reloads
  const setIcons = (v) => { setIconsState(v); try { localStorage.setItem('solo.icons', v); } catch {} };
  const [theme, setThemeState] = useState('light'); // app theme preference, kept across reloads
  const setTheme = (v) => { setThemeState(v); try { localStorage.setItem('solo.theme', v); } catch {} };

  const cur = stack[stack.length - 1];
  const role = roleOf(cur);
  const setSc = (p) => setScState((s) => ({ ...s, ...p }));

  // go(id, reset = fresh stack (tabs), replace = swap the current screen)
  const go = (id, reset, replace) => {
    const from = tabIndex(role, cur), to = tabIndex(role, id);
    setDir(!reset ? 'push' : from >= 0 && to >= 0 ? (to > from ? 'right' : 'left') : 'fade');
    setStack((s) => (reset ? [id] : replace ? [...s.slice(0, -1), id] : [...s, id]));
    window.history.pushState(null, '', `#${id}`);
  };
  // Back always lands somewhere: pop the stack, or (for a screen opened directly) slide back to its parent.
  // Reads a ref so the browser's popstate listener (bound once) never sees a stale stack.
  const stackRef = useRef(stack); stackRef.current = stack;
  const back = () => {
    const s = stackRef.current;
    if (s.length > 1) { setDir('pop'); setStack(s.slice(0, -1)); return; }
    const p = PARENT[s[0]];
    if (p) { setDir('pop'); setStack([p]); }
  };

  useEffect(() => {
    try { const t = localStorage.getItem('solo.theme'); if (t === 'light' || t === 'dark') setThemeState(t); } catch {}
    // ?theme=dark|light overrides for this visit (shareable links, screenshots)
    const qt = new URLSearchParams(window.location.search).get('theme');
    if (qt === 'light' || qt === 'dark') setThemeState(qt);
    try { const v = localStorage.getItem('solo.icons'); if (v && ICON_STYLES.some(([id]) => id === v)) setIconsState(v); } catch {}
    const h = window.location.hash.slice(1);
    if (roleOf(h)) setStack([h]);
    const onPop = () => back();
    const fit = () => setScale(Math.min(1, (window.innerHeight - 40) / 920));
    fit();
    window.addEventListener('popstate', onPop);
    window.addEventListener('resize', fit);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('resize', fit); };
  }, []);

  const Screen = ROLES[role].screens.find((s) => s[0] === cur)[2];
  const [toastMsg, toast] = useToast();
  const ctx = { go, back, sc, setSc, camp, setCamp, toast };
  const onTab = tabIndex(role, cur) >= 0;
  const roleIdx = Object.keys(ROLES).indexOf(role);

  const Opt = ({ k, l, a, b, o }) => {
    const opts = o || (a === undefined ? [true, false] : [a, b]);
    return (
      <div className="opt"><span>{l}</span>
        <div className="opt-seg">
          {opts.map((o) => {
            const [v, lbl] = Array.isArray(o) ? o : [o, o === true ? 'Yes' : o === false ? 'No' : o];
            return <button key={String(v)} className={sc[k] === v ? 'on' : ''} onClick={() => setSc({ [k]: v })}>{lbl}</button>;
          })}
        </div>
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="wrap">
        <div className="device" data-theme={theme} style={{ '--s': scale }}>
          <Theme.Provider value={theme}><IconStyle.Provider value={icons}>
          <div className={`device-screen${PHOTO_TOP.has(cur) ? ' phototop' : ''}`}>
            <div className="topfade" />
            <StatusBar />
            <AnimatePresence initial={false} custom={dir}>
              <motion.div key={`${cur}-${stack.length}`} className={`page${onTab ? ' tabbed' : ''}`} custom={dir} variants={variants} initial="enter" animate="center" exit="exit">
                <Screen ctx={ctx} />
              </motion.div>
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {onTab && (
                <motion.div key={role} className="dockwrap" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '105%' }}
                  transition={{ duration: 0.34, ease }}>
                  <TabBar ctx={ctx} on={cur} {...TAB_SETS[role]} />
                </motion.div>
              )}
            </AnimatePresence>
            <Toast msg={toastMsg} />
            <div className="home-ind" />
          </div>
          </IconStyle.Provider></Theme.Provider>
          <img src="/bezel-iphone17.png" className="bezel" alt="" draggable={false} />
        </div>

        <button className="flowbtn" onClick={() => setPanel(!panel)} aria-label="Flows">{panel ? <X size={18} /> : <SlidersHorizontal size={18} />}</button>
        <aside className={`panel ${panel ? 'open' : ''}`}>
          <div className="panel-head"><img src="/solo-lime.svg" alt="Solo" /><span>Hyperlocal</span></div>
          <div className="ptabs">
            <motion.i className="ptab-bg" initial={false} animate={{ x: `${roleIdx * 100}%` }} transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
            {Object.entries(ROLES).map(([r, v]) => (
              <button key={r} className={role === r ? 'on' : ''} onClick={() => role !== r && go(v.start, true)}><span>{v.label}</span></button>
            ))}
          </div>
          <motion.div className="jump" key={role} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease }}>
            {ROLES[role].screens.map(([id, l]) => (
              <button key={id} className={id === cur ? 'on' : ''} onClick={() => { go(id, true); setPanel(false); }}>{l}</button>
            ))}
          </motion.div>
          <div className="opts">
            <div className="opt"><span>Outlet</span>
              <select value={camp.id} onChange={(e) => setCamp(CAMPAIGNS.find((c) => c.id === e.target.value))}>
                {CAMPAIGNS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="opt"><span>Theme</span>
              <div className="opt-seg">
                {[['dark', 'Dark'], ['light', 'Light']].map(([id, l]) => (
                  <button key={id} className={theme === id ? 'on' : ''} onClick={() => setTheme(id)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="opt"><span>Icons</span>
              <div className="opt-seg">
                {ICON_STYLES.map(([id, l]) => (
                  <button key={id} className={icons === id ? 'on' : ''} onClick={() => setIcons(id)}>{l}</button>
                ))}
              </div>
            </div>
            <Opt k="loggedIn" l="Signed in" />
            <Opt k="eligible" l="Eligible" />
            <Opt k="full" l="Campaign full" />
            <Opt k="format" l="Format" a="story" b="reel" />
            <Opt k="approval" l="Result" o={[['approved', 'OK'], ['feedback', 'Notes'], ['rejected', 'Redo']]} />
            <Opt k="firstBrand" l="New brand" />
            <Opt k="capHit" l="Budget cap hit" />
            <Opt k="tier" l="Plan" a="self-serve" b="managed" />
          </div>
          <button className="reset" onClick={() => { setScState(DEFAULT_SCENARIO); go('home', true); }}><RotateCcw size={14} /> Reset</button>
          <p className="path">{stack.join(' → ')}</p>
        </aside>
      </main>
    </MotionConfig>
  );
}
