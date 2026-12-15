'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { ROLES, PARENT } from '../components/screens';
import { StatusBar, TabBar, TAB_SETS, tabIndex, Toast, useToast, IconStyle, ICON_STYLES, Theme, Look, VE, VSHEET } from '../components/ui';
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

// Vivid: same directions, smaller and quicker. A tab switch is frequent, so it stays at 240ms: the new screen comes
// 16px from the side of the tapped tab with a fade (no blur on a whole screen: costly, and text should stay crisp);
// the old one leaves 8px the other way in ~70% of the time. Push/pop keep the iOS sheet curve (420ms in, a little quicker out).
const V_TAB = 16;
const vVariants = {
  enter: (d) => (d === 'push' ? { x: '100%', zIndex: 2, boxShadow: '-20px 0 40px rgba(0,0,0,.35)' }
    : d === 'pop' ? { x: '-24%', zIndex: 1, opacity: 0.7 }
    : d === 'right' ? { x: V_TAB, opacity: 0, zIndex: 2 }
    : d === 'left' ? { x: -V_TAB, opacity: 0, zIndex: 2 }
    : { opacity: 0, y: 6, filter: 'blur(4px)', zIndex: 2 }),
  center: (d) => ({ x: 0, y: 0, opacity: 1, filter: 'blur(0px)', boxShadow: '0 0 0 rgba(0,0,0,0)',
    transition: d === 'left' || d === 'right' || d === 'fade' ? { duration: d === 'fade' ? 0.36 : 0.24, ease: VE } : { duration: 0.42, ease: VSHEET } }),
  exit: (d) => (d === 'push' ? { x: '-24%', opacity: 0.7, zIndex: 1, transition: { duration: 0.42, ease: VSHEET } }
    : d === 'pop' ? { x: '100%', zIndex: 2, transition: { duration: 0.34, ease: VSHEET } }
    : d === 'right' ? { x: -V_TAB / 2, opacity: 0, zIndex: 1, transition: { duration: 0.17, ease: VE } }
    : d === 'left' ? { x: V_TAB / 2, opacity: 0, zIndex: 1, transition: { duration: 0.17, ease: VE } }
    : { opacity: 0, zIndex: 1, transition: { duration: 0.17, ease: VE } }),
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
  const [theme, setThemeState] = useState('dark'); // app mode preference ('dark' | 'light'), kept across reloads
  const setTheme = (v) => { setThemeState(v); try { localStorage.setItem('solo.theme', v); } catch {} };
  // look: 'classic' (Hyperlocal's own) or 'vivid' (Solo's glossy jelly layer, packages/vivid). Both have dark + light.
  const [look, setLookState] = useState('vivid'); // Vivid is the default look (2026-12-14)
  const setLook = (v) => { setLookState(v); try { localStorage.setItem('solo.look', v); } catch {} };
  const vivid = look === 'vivid';
  // ?bare=1: just the phone screen, edge to edge (no desktop backdrop, bezel or Flows panel), for iframes
  const [bare, setBare] = useState(false);
  // ?browser=1 (with bare=1): framed as a mobile web page under a browser's own chrome. No fake iOS status bar or
  // home indicator, no notch padding at the top, and docks sit on the bottom edge of the (shorter) viewport.
  const [browser, setBrowser] = useState(false);
  // the screen mounts once the URL/localStorage preferences are read, so its first entrance already runs in the
  // chosen look (otherwise a Vivid page would start Classic's springs during the first render)
  const [ready, setReady] = useState(false);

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
    // one-time move to Vivid (dark) when it became the default; picking Classic or a mode afterwards sticks
    try { if (!localStorage.getItem('solo.look-vivid')) { localStorage.setItem('solo.look', 'vivid'); localStorage.setItem('solo.theme', 'dark'); localStorage.setItem('solo.look-vivid', '1'); } } catch {}
    try { const t = localStorage.getItem('solo.theme'); if (t === 'light' || t === 'dark') setThemeState(t); } catch {}
    try { const l = localStorage.getItem('solo.look'); if (l === 'vivid' || l === 'classic') setLookState(l); } catch {}
    // URL overrides for this visit (shareable links, screenshots, iframes):
    //   ?theme=dark|light (classic) · ?theme=vivid&mode=dark|light · ?theme=classic&mode=… · ?bare=1
    //   ?role=creator|brand|admin&screen=<id> (brand/admin ids may drop their b_/a_ prefix: ?role=brand&screen=home)
    const q = new URLSearchParams(window.location.search);
    const qt = q.get('theme'), qm = q.get('mode');
    if (qt === 'light' || qt === 'dark') { setThemeState(qt); setLookState('classic'); }
    if (qt === 'vivid' || qt === 'classic') { setLookState(qt); setThemeState(qm === 'light' ? 'light' : qm === 'dark' || qt === 'vivid' ? 'dark' : 'light'); }
    else if (qm === 'light' || qm === 'dark') setThemeState(qm);
    if (q.get('bare') === '1' || q.get('bare') === 'true') setBare(true);
    if (q.get('browser') === '1' || q.get('browser') === 'true') setBrowser(true);
    try { const v = localStorage.getItem('solo.icons'); if (v === 'orb') setIconsState('neon'); else if (v && ICON_STYLES.some(([id]) => id === v)) setIconsState(v); } catch {}
    // ?icons=line|studio|<set> picks the icon style for this visit only (the board's Icons dropdown)
    const qi = q.get('icons');
    if (qi && ICON_STYLES.some(([id]) => id === qi)) setIconsState(qi);
    const h = window.location.hash.slice(1);
    const qr = ROLES[q.get('role')] ? q.get('role') : null, qs = q.get('screen');
    const pick = qs ? [qs, qr && `${qr[0]}_${qs}`].find((id) => id && roleOf(id) && (!qr || roleOf(id) === qr)) : qr && ROLES[qr].tabs[0];
    if (roleOf(h)) setStack([h]);
    else if (pick) setStack([pick]);
    setReady(true);
    const onPop = () => back();
    const fit = () => setScale(Math.min(1, (window.innerHeight - 40) / 920));
    fit();
    window.addEventListener('popstate', onPop);
    window.addEventListener('resize', fit);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('resize', fit); };
  }, []);

  // vivid.css keys off <html data-theme="vivid" data-mode>; Hyperlocal's hero hue is cyan (the "local" role)
  // layout effect: set before the browser paints, so Vivid's CSS entrances (keyed to <html data-theme="vivid">) start with the screen
  useLayoutEffect(() => {
    const d = document.documentElement.dataset;
    if (vivid) { d.theme = 'vivid'; d.mode = theme; d.brand = 'lime'; } else { delete d.theme; delete d.mode; delete d.brand; }
  }, [vivid, theme]);

  // the shake / three-finger app switcher (components/app-switcher.js) drives the same controls as the Flows
  // panel through this event: look and mode (saved, re-skins in place), role, opening the panel, reset.
  // A ref, so the listener (bound once) always calls this render's go().
  const labRef = useRef(null);
  labRef.current = (d) => {
    if (d.look === 'classic' || d.look === 'vivid') setLook(d.look);
    if (d.mode === 'light' || d.mode === 'dark') setTheme(d.mode);
    if (d.role && ROLES[d.role] && d.role !== role) go(ROLES[d.role].start, true);
    if (d.panel) setPanel(true);
    if (d.reset) { setScState(DEFAULT_SCENARIO); go('home', true); }
  };
  useEffect(() => {
    const onLab = (e) => labRef.current?.(e.detail || {});
    window.addEventListener('solo-lab-theme', onLab);
    return () => window.removeEventListener('solo-lab-theme', onLab);
  }, []);

  // Vivid: the tab bar tucks into a compact pill while you scroll down and opens again on the way up (DESIGN.md 3.5).
  // A capture listener on the screen (scroll doesn't bubble), toggling one attribute: no React render while scrolling.
  const screenRef = useRef(null);
  useEffect(() => {
    const root = screenRef.current;
    if (!root || !vivid) return;
    let last = 0;
    const onScroll = (e) => {
      const y = e.target.scrollTop ?? 0;
      if (Math.abs(y - last) < 6) return;
      const compact = y > 40 && y > last;
      root.toggleAttribute('data-compact', compact);
      last = y;
    };
    root.addEventListener('scroll', onScroll, true);
    return () => { root.removeEventListener('scroll', onScroll, true); root.removeAttribute('data-compact'); };
  }, [vivid, cur]);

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
      <main className={`wrap${bare ? ' bare' : ''}${browser ? ' browser' : ''}`}>
        <div className="device" data-role={role} data-theme={theme} data-look={vivid ? 'vivid' : undefined} style={{ '--s': bare ? 1 : scale }}>
          <Theme.Provider value={theme}><IconStyle.Provider value={vivid ? (theme === 'dark' ? 'neon' : 'line') : icons}><Look.Provider value={look}>
          <div ref={screenRef} className={`device-screen${PHOTO_TOP.has(cur) ? ' phototop' : ''}`}>
            <div className="topfade" />
            {!browser && <StatusBar />}
            {ready && <AnimatePresence initial={false} custom={dir}>
              <motion.div key={`${cur}-${stack.length}`} className={`page${onTab ? ' tabbed' : ''}`} custom={dir} variants={vivid ? vVariants : variants} initial="enter" animate="center" exit="exit">
                <Screen ctx={ctx} />
              </motion.div>
            </AnimatePresence>}
            {ready && <AnimatePresence initial={false}>
              {onTab && (
                <motion.div key={role} className="dockwrap" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '105%' }}
                  transition={{ duration: 0.34, ease }}>
                  <TabBar ctx={ctx} on={cur} {...TAB_SETS[role]} />
                </motion.div>
              )}
            </AnimatePresence>}
            <Toast msg={toastMsg} />
            {!browser && <div className="home-ind" />}
          </div>
          </Look.Provider></IconStyle.Provider></Theme.Provider>
          {!bare && <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/bezel-iphone17.png`} className="bezel" alt="" draggable={false} />}
        </div>

        {!bare && <>
        <button className={`flowbtn${panel ? ' on' : ''}`} onClick={() => setPanel(!panel)} aria-label="Flows">{panel ? <X size={18} /> : <SlidersHorizontal size={18} />}</button>
        <aside className={`panel ${panel ? 'open' : ''}`}>
          <div className="panel-head"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/hl-mark.png`} alt="Hyper Local" /><span>Hyperlocal</span></div>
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
            <div className="opt"><span>Look</span>
              <div className="opt-seg">
                {[['classic', 'Classic'], ['vivid', 'Vivid']].map(([id, l]) => (
                  <button key={id} className={look === id ? 'on' : ''} onClick={() => setLook(id)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="opt"><span>Theme</span>
              <div className="opt-seg">
                {[['dark', 'Dark'], ['light', 'Light']].map(([id, l]) => (
                  <button key={id} className={theme === id ? 'on' : ''} onClick={() => setTheme(id)}>{l}</button>
                ))}
              </div>
            </div>
            {/* Vivid has one icon language (DESIGN.md 4.4), so the icon-style option is Classic-only */}
            {!vivid && <div className="opt"><span>Icons</span>
              <div className="opt-seg">
                {ICON_STYLES.map(([id, l]) => (
                  <button key={id} className={icons === id ? 'on' : ''} onClick={() => setIcons(id)}>{l}</button>
                ))}
              </div>
            </div>}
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
        </>}
      </main>
    </MotionConfig>
  );
}
