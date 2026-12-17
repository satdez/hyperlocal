'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, LocateFixed, Navigation, Search, Users, X, Bell } from 'lucide-react';
import { load, near, addBase } from './MapView';
import { CAMPAIGNS, CATS, CENTER, ME, REEL_BASE, photosOf } from '../lib/data';
import { Tap, Btn, IconBtn, Img, Logo, Glyph, Ring, VE, VSHEET, haptic } from './ui';

/**
 * Vivid map: filter places on the map and read about one without leaving it.
 *  - Type chips are switches. None on = everything. Places that are filtered out shrink to a dot in their type's
 *    colour, so the neighbourhood stays readable; a dot still opens.
 *  - Tapping a place opens a drawer over the map with what you need to decide (offer, slots, who can join) and to act
 *    (Join, directions). The campaign page is one optional step further.
 * Always Leaflet + OpenStreetMap: the pins are our own HTML.
 */
const TYPES = CATS.filter((c) => c.id !== 'All');
const ICON = Object.fromEntries(TYPES.map((t) => [t.id, t.icon]));
const metres = (c) => parseFloat(c.dist) * (c.dist.includes('km') ? 1000 : 1);
const nearestFirst = [...CAMPAIGNS].sort((a, b) => metres(a) - metres(b));
// about 80 m a minute; past 2 km nobody is walking
const walk = (c) => (metres(c) <= 2000 ? `${Math.max(1, Math.round(metres(c) / 80))} min walk` : null);
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// leaving for the campaign page or sign-in and coming back lands on the same place and filters
let kept = null;

export function MapExplore({ ctx, isFull }) {
  const [on, setOn] = useState(() => kept?.on ?? []);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(() => kept?.sel ?? null);
  const [home, setHome] = useState(0); // bump = frame everything shown again
  useEffect(() => { kept = null; }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return nearestFirst.filter((c) => (!on.length || on.includes(c.type)) && (!s || `${c.name} ${c.type} ${c.story} ${c.area}`.toLowerCase().includes(s)));
  }, [on, q]);
  const place = CAMPAIGNS.find((c) => c.id === sel);

  const toggle = (id) => {
    haptic(); setSel(null);
    setOn((v) => { const n = v.includes(id) ? v.filter((x) => x !== id) : [...v, id]; return n.length === TYPES.length ? [] : n; });
  };
  const leave = (screen) => { kept = { on, sel }; ctx.setCamp(place); ctx.go(screen); };

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setSel(null);
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, []);

  return (
    <div className="screen flush mapx">
      <LiveMap shown={shown} sel={sel} onPick={setSel} isFull={isFull} home={home} />

      <div className="float-tl mapx-top">
        <div className="mapx-bar">
          <IconBtn icon={ChevronLeft} glass onClick={ctx.back} label="Back" />
          <label className="mapx-search">
            <Search size={17} />
            <input value={q} onChange={(e) => { setQ(e.target.value); setSel(null); }} placeholder="Place or reward" aria-label="Search places"
              enterKeyHint="search" onKeyDown={(e) => { if (e.key === 'Enter' && shown[0]) { e.currentTarget.blur(); setSel(shown[0].id); } }} />
            {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')}><X size={16} /></button>}
          </label>
          <IconBtn icon={LocateFixed} glass onClick={() => { setSel(null); setHome((n) => n + 1); }} label="Show all places" />
        </div>
        <div className="fchips mapx-chips" role="group" aria-label="Show on map">
          <button type="button" data-icon="spark" aria-pressed={!on.length} className="fchip fchip-local" onClick={() => { haptic(); setSel(null); setOn([]); }}><Glyph name="spark" size={16} /><span>All</span></button>
          {TYPES.map((t) => (
            <button key={t.id} type="button" data-icon={t.icon} aria-pressed={on.includes(t.id)} className="fchip fchip-local" onClick={() => toggle(t.id)}>
              <Glyph name={t.icon} size={16} /><span>{t.id}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {place
          ? <Drawer key="drawer" c={place} full={isFull(place)} ctx={ctx} onClose={() => setSel(null)} onLeave={leave} />
          : <Peek key="peek" shown={shown} onOpen={setSel} onReset={() => { setQ(''); setOn([]); }} />}
      </AnimatePresence>
    </div>
  );
}

/* ---------- nothing picked: how many match, and the nearest one ---------- */
function Peek({ shown, onOpen, onReset }) {
  const first = shown[0];
  const go = () => (first ? onOpen(first.id) : onReset());
  return (
    <motion.div className="mapx-peek-wrap" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { duration: 0.36, ease: VE, delay: 0.08 } }} exit={{ y: 90, opacity: 0, transition: { duration: 0.18, ease: VE } }}>
      <Tap as="div" className="mapx-peek" scale={0.98} role="button" tabIndex={0} onClick={go} onKeyDown={(e) => e.key === 'Enter' && go()}>
        {first && <span className="mapx-stack">{shown.slice(0, 3).map((c) => <Logo key={c.id} c={c} size={34} radius={17} />)}</span>}
        <div>
          <b>{first ? `${shown.length} place${shown.length === 1 ? '' : 's'}` : 'Nothing matches'}</b>
          <span>{first ? `Nearest: ${first.name}, ${first.dist}` : 'Tap to show everything'}</span>
        </div>
        {first ? <ChevronRight size={18} /> : <X size={18} />}
      </Tap>
    </motion.div>
  );
}

/* ---------- one place, in brief ---------- */
function Drawer({ c, full, ctx, onClose, onLeave }) {
  const reel = ctx.sc.format === 'reel';
  const leftN = c.slots[1] - c.slots[0];
  const need = c.minFollowers >= 1000 ? `${c.minFollowers / 1000}k+` : `${c.minFollowers}+`;
  const ok = ctx.sc.loggedIn && ctx.sc.eligible && ME.followers >= c.minFollowers; // only known once signed in
  const photos = photosOf(c).slice(0, 4);
  const base = process.env.NEXT_PUBLIC_BASE_PATH;
  return (
    <motion.section className="mapx-drawer" role="dialog" aria-label={c.name}
      initial={{ y: '100%' }} animate={{ y: 0, transition: { duration: 0.42, ease: VSHEET } }} exit={{ y: '100%', transition: { duration: 0.28, ease: VSHEET } }}
      drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 0.9 }}
      onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); }}>
      <button type="button" className="mapx-grab" aria-label="Close" onClick={onClose} />
      {/* another pin: the drawer stays put and only its content changes */}
      <motion.div key={c.id} className="mapx-body" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: VE }}>
        <header className="mapx-head">
          <Logo c={c} size={50} />
          <div>
            <h2>{c.name} {c.verified && <Glyph name="verified" size={15} color="var(--text)" />}</h2>
            <p>{[c.type, c.dist, walk(c)].filter(Boolean).join(' · ')}</p>
          </div>
          <IconBtn icon={Navigation} label={`Directions to ${c.name}`} onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`, '_blank', 'noopener')} />
        </header>

        <div className="mapx-photos">{photos.map((p) => <Img key={p} src={p} />)}</div>

        {/* what you post decides what you get */}
        <div className="mapx-offers" role="radiogroup" aria-label="What you'll post">
          {[
            ['story', 'Post a story', c.story, <img key="i" src={`${base}/icons/neon/r-${c.reward || 'gift'}.png`} width={34} height={34} alt="" draggable={false} />],
            ['reel', 'Post a reel', `${REEL_BASE} + up to ₹${c.reel.split('–')[1]}`, <Glyph key="i" name="reel" size={26} />],
          ].map(([k, t, get, ic]) => (
            <button key={k} type="button" role="radio" aria-checked={(k === 'reel') === reel} disabled={full} onClick={() => { haptic(); ctx.setSc({ format: k }); }}>
              {ic}<b>{get}</b><small>{t}</small>
            </button>
          ))}
        </div>

        <div className="mapx-facts">
          <span><Ring v={full ? 1 : c.slots[0]} max={full ? 1 : c.slots[1]} size={18} stroke={3} />{full ? 'No slots left' : `${leftN} slot${leftN === 1 ? '' : 's'} left`}</span>
          <span><Users size={16} />{ok ? `You qualify (${need} followers)` : `Needs ${need} followers`}</span>
        </div>

        <div className="mapx-cta">
          <Btn kind="ghost" onClick={() => onLeave('campaign')}>Details</Btn>
          {full
            ? <Btn icon={Bell} onClick={() => { ctx.toast(`We’ll tell you when ${c.name} has a slot`); onClose(); }}>Notify me</Btn>
            : <Btn onClick={() => onLeave(ctx.sc.loggedIn ? 'ig' : 'login')}>Join · {reel ? 'Reel' : 'Story'}</Btn>}
        </div>
      </motion.div>
    </motion.section>
  );
}

/* ---------- the map ---------- */
// teardrop pin: a 30px head whose tip sits on the spot; the head's centre is HEAD px above it
const DISC = 30, HEAD = 21, SEL = 1.3;
const TOP = 168; // px under the search bar and chips
const PEEK = 130; // px over the peek bar

const esc = (s) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
const pinHtml = (c) => `<div class="xpin" data-icon="${ICON[c.type]}"><i class="xpin-disc"><b class="drop"></b><i class="plogo ${c.logoFill ? 'fill' : ''}" style="${c.logoBg ? `background:${c.logoBg}` : ''}"><img src="${c.logo}" alt=""/></i></i><span>${esc(c.name)}</span></div>`;

function LiveMap({ shown, sel, onPick, isFull, home }) {
  const el = useRef(null), live = useRef(null);
  const [ready, setReady] = useState(false);
  const pick = useRef(onPick); pick.current = onPick;
  const now = useRef(null); now.current = { shown, sel };
  const first = useRef(true);

  useEffect(() => {
    let map, off = false;
    load('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css').then(() => {
      if (off || !el.current?.isConnected || el.current._leaflet_id) return;
      const L = window.L;
      map = L.map(el.current, { zoomControl: false, attributionControl: false, keyboard: false, zoomSnap: 0.25 }).setView([CENTER.lat, CENTER.lng], 15, { animate: false });
      addBase(L, map, el.current);
      L.marker([CENTER.lat, CENTER.lng], { interactive: false, icon: L.divIcon({ className: '', html: '<div class="mme"></div>', iconSize: null }) }).addTo(map);
      const pins = Object.fromEntries(CAMPAIGNS.map((c) => {
        const m = L.marker([c.lat, c.lng], { icon: L.divIcon({ className: 'xpin-root', html: pinHtml(c), iconSize: [0, 0] }) }).addTo(map);
        m.on('click', () => { haptic(); pick.current(c.id); });
        m.getElement().setAttribute('aria-label', c.name);
        return [c.id, m];
      }));
      map.on('click', () => pick.current(null));
      map.on('zoomend moveend', () => arrange(live.current, now.current));
      live.current = { map, pins };
      setReady(true);
    });
    return () => { off = true; live.current = null; map?.remove(); };
  }, []);

  // which pins are full size, dots or picked
  useEffect(() => {
    if (!ready) return;
    const { pins } = live.current;
    CAMPAIGNS.forEach((c) => {
      const p = pins[c.id].getElement().firstChild.dataset;
      const big = sel === c.id || shown.includes(c);
      p.state = sel === c.id ? 'sel' : big ? 'on' : 'dot';
      p.full = isFull(c) ? '1' : '';
      pins[c.id].setZIndexOffset(sel === c.id ? 2000 : big ? 1000 : 0);
    });
    arrange(live.current, { shown, sel });
  }, [ready, shown, sel]);

  // frame what's shown. With everything on, that's the neighbourhood, not the one place 5 km away
  useEffect(() => {
    if (!ready || now.current.sel) return;
    const { map } = live.current, L = window.L;
    const all = shown.length === CAMPAIGNS.length ? shown.filter(near) : shown;
    const jump = first.current || calm(); first.current = false;
    if (!all.length) return;
    const opt = { paddingTopLeft: [48, TOP + 24], paddingBottomRight: [64, PEEK + 24], maxZoom: 16 };
    const b = L.latLngBounds(all.map((c) => [c.lat, c.lng]));
    if (jump) map.fitBounds(b, { ...opt, animate: false }); else map.flyToBounds(b, { ...opt, duration: 0.7 });
  }, [ready, shown, home]);

  // the picked place moves to the middle of the map still visible above the drawer
  useEffect(() => {
    if (!ready || !sel) return;
    const { map } = live.current;
    const c = CAMPAIGNS.find((x) => x.id === sel);
    const H = map.getSize().y;
    const drawer = el.current.parentElement.querySelector('.mapx-drawer')?.offsetHeight ?? 400;
    const z = Math.max(map.getZoom(), 16);
    const dy = H / 2 - (TOP + H - drawer) / 2;
    const to = map.unproject(map.project([c.lat, c.lng], z).add([0, dy]), z);
    if (first.current || calm()) map.setView(to, z, { animate: false }); else map.flyTo(to, z, { duration: 0.6 });
    first.current = false;
  }, [ready, sel]);

  return <div ref={el} className="map" />;
}

/** Keeps pins readable at any zoom: discs that would overlap are nudged apart, and each name goes to whichever side is
 *  free (right, left, below, above), or hides until there's room. */
function arrange(live, { shown, sel }) {
  if (!live) return;
  const { map, pins } = live, W = map.getSize().x;
  const list = CAMPAIGNS.filter((c) => shown.includes(c) || c.id === sel).sort((a, b) => (b.id === sel) - (a.id === sel) || metres(a) - metres(b));
  const at = list.map((c) => { const p = map.latLngToContainerPoint([c.lat, c.lng]); const s = c.id === sel ? SEL : 1, y = p.y - HEAD * s; return { c, x: p.x, y, x0: p.x, y0: y, r: (DISC / 2) * s }; });
  for (let n = 0; n < 12; n++) for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
    const a = at[i], b = at[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, gap = a.r + b.r + 3 - d;
    if (gap > 0) { const k = gap / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
  }
  const me = map.latLngToContainerPoint([CENTER.lat, CENTER.lng]);
  const taken = [...at.map((p) => [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r]), [me.x - 12, me.y - 12, me.x + 12, me.y + 12]];
  const free = (b) => b[0] > 4 && b[2] < W - 4 && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
  for (const p of at) {
    const pin = pins[p.c.id].getElement().firstChild, w = pin.lastChild.offsetWidth, r = p.r + 5;
    const spots = { right: [p.x + r, p.y - 9, p.x + r + w, p.y + 9], left: [p.x - r - w, p.y - 9, p.x - r, p.y + 9], below: [p.x - w / 2, p.y + r, p.x + w / 2, p.y + r + 18], above: [p.x - w / 2, p.y - r - 18, p.x + w / 2, p.y - r] };
    const side = Object.keys(spots).find((k) => free(spots[k]));
    if (side) taken.push(spots[side]);
    pin.dataset.side = side || 'none';
    pin.style.setProperty('--dx', `${(p.x - p.x0).toFixed(1)}px`); pin.style.setProperty('--dy', `${(p.y - p.y0).toFixed(1)}px`);
  }
}
