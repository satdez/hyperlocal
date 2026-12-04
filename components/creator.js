'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate, useMotionValueEvent, animate } from 'motion/react';
import {
  Bell, ChevronRight, ChevronLeft, X, MapPin, Check, ImagePlus, Copy, ArrowUpRight, Clock, LogOut, Zap, Eye,
  ShieldCheck, RotateCcw, FileText,
} from 'lucide-react';
import MapView from './MapView';
import { CAMPAIGNS, CATS, ME, photosOf } from '../lib/data';
import {
  Tap, Btn, IconBtn, Header, Big, Img, Avatar, List, Item, Count, Segment, Pills, Ring, DrawCheck, Confetti,
  Glyph, IgGlyph, CreatorTabs, haptic, spring, soft, useToast, Toast, Logo, PinIcon,
} from './ui';

const byId = (id) => CAMPAIGNS.find((c) => c.id === id);
const AREA_SHOTS = [byId('glens').gallery[1], byId('locobear').gallery[0], byId('smoor').gallery[0]];

const isFull = (c, sc) => sc.full || c.slots[0] >= c.slots[1];
const isReel = (sc) => sc.format === 'reel';
// focus a field only once the page has finished sliding in, and without scrolling: focusing mid-transition makes the
// browser yank the clipped page into view (and on phones the keyboard resizes the viewport mid-slide)
const useLateFocus = (ref, when = true, delay = 460) => useEffect(() => {
  if (!when) return; const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), delay); return () => clearTimeout(t);
}, [when]);
const left = (c) => c.slots[1] - c.slots[0];

const Verified = ({ c, size = 16 }) => (c.verified ? <span className="vbadge"><Glyph name="verified" size={size} color="var(--text)" /></span> : null);

/* ================= Explore ================= */
export function Home({ ctx }) {
  const [cat, setCat] = useState('All');
  const list = CAMPAIGNS.filter((c) => cat === 'All' || c.type === cat);
  const open = (c) => { ctx.setCamp(c); ctx.go('campaign'); };
  return (
    <div className="screen">
      <div className="topbar">
        <img src="/solo-lime.svg" alt="Solo" className="logo" />
        <span className="row-gap">
          <IconBtn icon={Bell} label="Notifications" onClick={() => ctx.toast('You’re all caught up')} />
          <Tap scale={0.9} className="bare" onClick={() => ctx.go('profile', true)}><Avatar src={ME.avatar} name={ME.name} size={36} /></Tap>
        </span>
      </div>

      <Tap className="area" scale={0.98} onClick={() => ctx.go('map')}>
        <LivePin /><h1>Indiranagar</h1>
      </Tap>

      <Pills opts={CATS} val={cat} set={setCat} />

      <div className="hscroll hero-rail">
        <AnimatePresence mode="popLayout">
          {list.map((c, i) => (
            <motion.div key={c.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0, transition: { ...soft, delay: i * 0.05 } }} exit={{ opacity: 0, scale: 0.9 }}>
              <Tap as="div" className="hero-card" scale={0.97} onClick={() => open(c)}>
                <Img src={c.cover} className="fill" />
                <div className="shade" />
                {c.hot && <span className="tag hot"><Glyph name="fire" size={14} /> Trending</span>}
                <div className="hero-meta">
                  <Logo c={c} size={44} />
                  <h3>{c.name} <Verified c={c} /></h3>
                  <p className="loc"><PinIcon />{c.area} · {c.dist}</p>
                  <span className={`reward ${isFull(c, ctx.sc) ? 'off' : ''}`}>
                    {isFull(c, ctx.sc) ? 'Full' : <><Glyph name="gift" size={16} />{c.story}</>}
                  </span>
                </div>
              </Tap>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Tap as="div" className="mapcard" scale={0.98} onClick={() => ctx.go('map')}>
        <MapView key={cat} campaigns={list} onPick={open} interactive={false} pad={[28, 28, 64, 28]} />
        <span className="mapcard-cta"><MapPin size={16} />{list.length} live nearby<ChevronRight size={16} /></span>
      </Tap>

      <List className="stack">
        {list.map((c) => (
          <Item key={c.id} className="lrow" onClick={() => open(c)}>
            <Logo c={c} size={52} />
            <div className="lrow-txt"><b>{c.name} <Verified c={c} size={14} /></b><span>{isFull(c, ctx.sc) ? 'Full' : c.story}</span></div>
            {isFull(c, ctx.sc) ? <span className="muted">—</span> : <Ring v={c.slots[0]} max={c.slots[1]} size={34} stroke={3} />}
          </Item>
        ))}
      </List>

      <Tap as="div" className="area-page" scale={0.98} onClick={() => ctx.toast('Opening @IndiranagarEats')}>
        <div className="collage">{AREA_SHOTS.map((s) => <img key={s} src={s} alt="" />)}</div>
        <div><b>@IndiranagarEats</b><span>Best of this week</span></div>
        <ArrowUpRight size={18} />
      </Tap>
      <StickerFooter />
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="home" />
    </div>
  );
}

/* End-of-feed sign-off: the Solo wordmark fading in from nothing, with the sticker set lining the bottom edge,
   climbing the sides and dipping in the middle. Each sticker pops up from below on its own spring, then idles;
   drag one and it springs back. */
const STICKERS = [
  // name, left %, bottom px (negative = tucked under the edge), width px, rest rotation, z
  ['rock', -8, -30, 128, -10, 2],
  ['phone', -5, 64, 76, -20, 3],
  ['like', 17, -12, 66, -12, 5],
  ['ringlight', 20, -10, 70, -8, 1],
  ['swirl', 31, -34, 98, 10, 3],
  ['mic', 45, -16, 38, 24, 1],
  ['camera', 47, -26, 90, 4, 4],
  ['splat', 60, -22, 84, -12, 2],
  ['megaphone', 63, 6, 66, -10, 3],
  ['bush', 70, -28, 124, 4, 5],
  ['ringcup', 77, 34, 62, 10, 3],
  ['chat', 84, 96, 58, 14, 4],
];
// pop the sides first, then work in toward the middle
const popOrder = (x) => Math.abs(x + 4 - 46);

function StickerFooter() {
  return (
    <motion.footer className="sticker-foot" initial="out" whileInView="in" viewport={{ once: true, amount: 0.3 }}>
      <motion.div className="sticker-mark" role="img" aria-label="Solo"
        variants={{ out: { y: 24, opacity: 0 }, in: { y: 0, opacity: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } }} />
      <p className="sticker-tag">Made for creators, around the corner</p>
      <div className="sticker-pile">
        {STICKERS.map(([n, x, y, w, r, z]) => (
          <motion.div key={n} className="sticker" style={{ left: `${x}%`, bottom: y, width: w, zIndex: z }}
            variants={{
              out: { y: 120 + w, rotate: r + (x < 45 ? -30 : 30) },
              in: { y: 0, rotate: r, transition: { type: 'spring', stiffness: 240, damping: 15, delay: 0.25 + (46 - popOrder(x)) * 0.014 } },
            }}
            drag dragSnapToOrigin dragElastic={0.6} whileDrag={{ scale: 1.15, rotate: 0, zIndex: 20 }} whileTap={{ scale: 1.08 }}
            onDragStart={() => haptic()}>
            <img src={`/stickers/${n}.png`} alt="" draggable={false} style={{ animationDelay: `${1.8 + (x + 10) * 0.031}s` }} />
          </motion.div>
        ))}
      </div>
    </motion.footer>
  );
}

export function MapScreen({ ctx }) {
  const open = (c) => { ctx.setCamp(c); ctx.go('campaign'); };
  return (
    <div className="screen flush">
      <MapView campaigns={CAMPAIGNS} onPick={open} pad={[120, 90, 170, 90]} />
      <div className="float-tl"><IconBtn icon={ChevronLeft} glass onClick={ctx.back} label="Back" /></div>
      <div className="map-rail hscroll">
        {CAMPAIGNS.map((c, i) => (
          <motion.div key={c.id} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...soft, delay: 0.15 + i * 0.06 }}>
            <Tap as="div" className="mini-card" onClick={() => open(c)} scale={0.96}>
              <Img src={c.cover} className="thumb" />
              <div><b>{c.name}</b><span>{isFull(c, ctx.sc) ? 'Full' : c.story}</span><small>{c.dist}</small></div>
            </Tap>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ================= Scan ================= */
export function Scan({ ctx }) {
  const [hit, setHit] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => { setHit(true); haptic(20); }, 2200);
    const b = setTimeout(() => { ctx.setCamp(CAMPAIGNS[0]); ctx.go('campaign', false, true); }, 3300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return (
    <div className="screen flush scan">
      {/* camera view of a Solo table tent; cropped so its QR sits inside the finder */}
      <img src="/scan/table-tent.jpg" className="camfeed" alt="" />
      <div className="scan-dim" />
      <div className="float-tl"><IconBtn icon={X} glass onClick={ctx.back} label="Close" /></div>
      <div className={`finder ${hit ? 'hit' : ''}`}>
        {['tl', 'tr', 'bl', 'br'].map((k) => <motion.i key={k} className={k} animate={hit ? { scale: 0.9 } : { scale: [1, 1.05, 1] }} transition={hit ? spring : { repeat: Infinity, duration: 1.8 }} />)}
        {!hit && <motion.div className="scanline" animate={{ y: [0, 236, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }} />}
      </div>
      <AnimatePresence>
        {hit ? (
          <motion.div key="hit" className="scan-pill" initial={{ y: 30, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.1 }}>
            <Logo c={CAMPAIGNS[0]} size={32} radius={16} /><b>Friday</b><Check size={18} className="lime" />
          </motion.div>
        ) : (
          <motion.p key="hint" className="scan-hint" exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}>Point at the Solo QR</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ================= Campaign ================= */
export function Campaign({ ctx }) {
  const c = ctx.camp, full = isFull(c, ctx.sc);
  const [brief, setBrief] = useState(false);
  const briefRef = useRef(null);
  // one animation drives both the list height and the page scroll, so the brief unrolls straight into view
  const briefH = useMotionValue(0);
  const toggleBrief = () => {
    const open = !brief; setBrief(open);
    const box = ref.current, inner = briefRef.current; if (!box || !inner) return;
    const full = inner.offsetHeight, from = briefH.get(), to = open ? full : 0;
    const dock = box.parentElement.querySelector('.cta-dock')?.offsetHeight ?? 120;
    const top0 = box.scrollTop;
    // how far the page must move so the fully open list ends 16px above the dock
    const over = open ? Math.max(0, inner.parentElement.getBoundingClientRect().top + full + 16 - (box.getBoundingClientRect().bottom - dock)) : 0;
    animate(from, to, {
      duration: 0.42, ease: [0.32, 0.72, 0, 1],
      onUpdate: (v) => { briefH.set(v); if (open && full) box.scrollTop = top0 + over * ((v - from) / (to - from || 1)); },
    });
  };
  const ref = useRef(null);
  const { scrollY } = useScroll({ container: ref });
  const heroY = useTransform(scrollY, [0, 300], [0, 120]);
  const heroS = useTransform(scrollY, [-120, 0], [1.25, 1]);
  const barO = useTransform(scrollY, [200, 260], [0, 1]);
  // once the title bar is solid, the status bar above it switches to the page's normal (non-photo) colours
  useMotionValueEvent(barO, 'change', (v) => ref.current?.closest('.device-screen')?.classList.toggle('topsolid', v > 0.5));
  useEffect(() => () => document.querySelector('.device-screen')?.classList.remove('topsolid'), []);
  const fmt = [
    { k: 'story', icon: 'story', t: 'Story', r: c.story, w: 'Instant' },
    { k: 'reel', icon: 'reel', t: 'Reel', r: c.reel, w: 'On views' },
  ];
  return (
    <div className="screen flush">
      <div className="scroll" ref={ref}>
        <motion.div className="hero" style={{ y: heroY, scale: heroS }}><Img src={c.cover} className="fill" /><div className="shade" /></motion.div>
        <div className="sheet-body">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.08 }}>
            <div className="camp-head">
              <Logo c={c} size={56} />
              <div>
                <h1 className="title">{c.name} <Verified c={c} size={22} /></h1>
                <p className="muted loc">{c.by && `${c.by} · `}<PinIcon />{c.area} · {c.dist}</p>
              </div>
            </div>
          </motion.div>

          {c.gallery.length > 0 && <div className="gallery hscroll">
            {c.gallery.map((g, i) => (
              <motion.div key={g} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...soft, delay: 0.12 + i * 0.05 }}>
                <Img src={g} className="gthumb" />
              </motion.div>
            ))}
          </div>}

          <div className="fmt">
            {fmt.map((f) => {
              const on = ctx.sc.format === f.k;
              return (
                <Tap as="div" key={f.k} className={`fmt-card ${on ? 'on' : ''}`} onClick={() => ctx.setSc({ format: f.k })} scale={0.95}>
                  <span className="fmt-ico"><Glyph name={f.icon} size={30} /></span>
                  <motion.span className="fmt-check" initial={false} animate={{ scale: on ? 1 : 0.4, opacity: on ? 1 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 28 }}><Check size={13} strokeWidth={3} /></motion.span>
                  <b>{f.t}</b><span>{f.r}</span><small>{f.w}</small>
                </Tap>
              );
            })}
          </div>

          <div className="facts">
            <div><b>{c.minFollowers >= 1000 ? `${c.minFollowers / 1000}k+` : `${c.minFollowers}+`}</b><small>Followers</small></div>
            <div className="fact-ring"><Ring v={full ? c.slots[1] : c.slots[0]} max={c.slots[1]} size={40} /><span><b>{full ? 0 : left(c)}</b><small>Slots left</small></span></div>
            <div><b className="lime">+10</b><small>Solo Coins</small></div>
          </div>

          <Tap as="div" className="lrow" scale={0.98} onClick={toggleBrief} aria-expanded={brief}>
            <span className="ico-tile"><FileText size={20} /></span>
            <div className="lrow-txt"><b>Creator brief</b></div>
            <motion.span animate={{ rotate: brief ? 90 : 0 }} transition={spring} style={{ display: 'flex' }}><ChevronRight size={18} className="muted" /></motion.span>
          </Tap>
          <motion.div className="brief-wrap" style={{ height: briefH }} aria-hidden={!brief}>
            <ul ref={briefRef} className={`brief ${brief ? 'on' : ''}`}>
              {(c.brief || [
                'Show the space: the counter, seating or your favourite corner',
                `Feature the ${c.story?.replace(/^free /i, '') || 'reward'} in frame`,
                `Tag @${c.handle} and add #ad`,
                isReel(ctx.sc) ? 'Reel of 15s or more, with sound on' : 'Story stays up for 24 hours',
                'Keep it real: no stock clips or reposts',
              ]).map((t, i) => <li key={t} style={{ '--i': i }}>{t}</li>)}
            </ul>
          </motion.div>
          <div className="dock-space" />
        </div>
      </div>

      <motion.div className="glassbar" style={{ opacity: barO }}><b>{c.name}</b></motion.div>
      <div className="float-tl"><IconBtn icon={ChevronLeft} glass onClick={ctx.back} label="Back" /></div>

      <div className="cta-dock">
        {full
          ? <Btn kind="ghost" icon={Bell} onClick={ctx.back}>Notify me</Btn>
          : <Btn onClick={() => ctx.go(ctx.sc.loggedIn ? 'ig' : 'login')}>Join · {isReel(ctx.sc) ? 'Reel' : 'Story'}</Btn>}
      </div>
    </div>
  );
}

/* ================= Sign in ================= */
export function Login({ ctx }) {
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState(0);
  const [otp, setOtp] = useState('');
  const otpRef = useRef(null), phoneRef = useRef(null);
  useLateFocus(phoneRef);
  useLateFocus(otpRef, step === 1, 320);
  useEffect(() => { if (otp.length === 4) { haptic(14); setTimeout(() => { ctx.setSc({ loggedIn: true }); ctx.go('ig', false, true); }, 450); } }, [otp]);
  return (
    <div className="screen">
      <Header ctx={ctx} />
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="p" className="col" exit={{ opacity: 0, x: -24, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}>
            <Big>Your number</Big>
            <label className="bigfield"><span>+91</span>
              <input ref={phoneRef} inputMode="numeric" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
            </label>
            <Btn dis={phone.length < 10} onClick={() => setStep(1)}>Continue</Btn>
          </motion.div>
        ) : (
          <motion.div key="o" className="col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}>
            <Big sub={`Sent to +91 ${phone || '98765 43210'}`}>Enter code</Big>
            <div className="otp" onClick={() => otpRef.current?.focus({ preventScroll: true })}>
              {[0, 1, 2, 3].map((i) => (
                <motion.span key={i} className={`${otp.length === i ? 'cur' : ''} ${otp[i] ? 'fill' : ''} ${otp.length === 4 ? 'done' : ''}`}
                  animate={otp[i] ? { scale: [1, 1.12, 1] } : {}} transition={{ duration: 0.22 }}>{otp[i] || ''}</motion.span>
              ))}
              <input ref={otpRef} className="otp-input" inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))} />
            </div>
            <Tap className="link" onClick={() => setOtp('1234')}>Autofill 1234</Tap>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function IG({ ctx }) {
  const [h, setH] = useState(ME.handle);
  const hRef = useRef(null);
  useLateFocus(hRef);
  return (
    <div className="screen">
      <Header ctx={ctx} />
      <div className="col">
        <Big>Your Instagram</Big>
        <label className="bigfield"><span className="ig"><IgGlyph size={22} /></span>
          <input ref={hRef} placeholder="handle" value={h} onChange={(e) => setH(e.target.value.replace(/[@\s]/g, ''))} />
        </label>
        <Btn dis={!h} onClick={() => ctx.go('checking')}>Check</Btn>
      </div>
    </div>
  );
}

export function Checking({ ctx }) {
  const items = ['Followers', 'Public account', 'Clean record'];
  const [n, setN] = useState(0);
  useEffect(() => {
    const ts = items.map((_, i) => setTimeout(() => { setN(i + 1); haptic(6); }, 500 + i * 450));
    ts.push(setTimeout(() => ctx.go('eligibility', false, true), 2000));
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <div className="screen center">
      <div className="orbit">
        <motion.div className="orbit-arc" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}>
          <svg width="132" height="132"><circle cx="66" cy="66" r="62" stroke="var(--text)" strokeWidth="3" fill="none" strokeDasharray="90 400" strokeLinecap="round" /></svg>
        </motion.div>
        <Avatar src={ME.avatar} name={ME.name} size={108} />
      </div>
      <h2 className="mt">@{ME.handle}</h2>
      <div className="checks">
        {items.map((t, i) => (
          <motion.div key={t} className={`chk ${n > i ? 'ok' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.1 + i * 0.08 }}>
            <motion.span animate={n > i ? { scale: [0.6, 1.2, 1] } : {}}>{n > i ? <Check size={14} strokeWidth={3} /> : null}</motion.span>{t}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function Eligibility({ ctx }) {
  const c = ctx.camp;
  if (!ctx.sc.eligible) return (
    <div className="screen center">
      <Big sub={`${c.name} needs ${c.minFollowers.toLocaleString()} followers`}>Almost there</Big>
      <div className="meter"><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, (640 / c.minFollowers) * 100)}%` }} transition={{ ...soft, delay: 0.2 }} /></div>
      <p className="muted mt-s"><Count to={640} /> / {c.minFollowers.toLocaleString()}</p>
      <div className="dock-inline">
        <Btn onClick={() => ctx.go('home', true)}>Campaigns for you</Btn>
      </div>
    </div>
  );
  return (
    <div className="screen center">
      <div className="burst"><DrawCheck /><Confetti /></div>
      <Big sub="Slot held for 24 hours">You’re in</Big>
      <div className="dock-inline"><Btn onClick={() => ctx.go('tasks', false, true)}>Start</Btn></div>
    </div>
  );
}

/* ================= Tasks ================= */
function useCountdown(sec) {
  const [s, setS] = useState(sec);
  useEffect(() => { const t = setInterval(() => setS((x) => x - 1), 1000); return () => clearInterval(t); }, []);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function Tasks({ ctx }) {
  const h = ctx.camp.handle, reel = isReel(ctx.sc);
  const d = reel
    ? [`Tag @${h}`, 'Add #ad disclosure', 'Paste post link']
    : [`Tag @${h}`, 'Place or product in frame', '1–2 lines about it'];
  const [done, setDone] = useState([]);
  const [shot, setShot] = useState(false);
  const tog = (i) => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i]);
  const total = d.length + 1, n = done.length + (shot ? 1 : 0);
  const clock = useCountdown(23 * 3600 + 41 * 60 + 12);
  return (
    <div className="screen">
      <Header ctx={ctx} title={reel ? 'Reel' : 'Story'} right={<span className="chip"><Clock size={13} />{clock}</span>} />
      <div className="progress"><motion.i animate={{ width: `${(n / total) * 100}%` }} transition={spring} /></div>
      <List className="stack" gap={10}>
        {d.map((t, i) => {
          const on = done.includes(i);
          return (
            <Item key={t} className={`todo ${on ? 'on' : ''}`} onClick={() => tog(i)}>
              <span className="box">
                <svg width="16" height="16" viewBox="0 0 16 16"><motion.path d="M3 8.5 L6.5 12 L13 4.5" fill="none" style={{ stroke: 'var(--on-hi)' }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                  initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.25 }} /></svg>
              </span>
              <b>{t}</b>
            </Item>
          );
        })}
        <Item className={`upload ${shot ? 'on' : ''}`} onClick={() => setShot(!shot)}>
          <AnimatePresence mode="wait">
            {shot ? (
              <motion.div key="s" className="upload-shot" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={spring}>
                <img src={photosOf(ctx.camp)[0]} alt="" /><span><Check size={16} strokeWidth={3} /></span>
              </motion.div>
            ) : (
              <motion.div key="e" className="upload-empty" exit={{ opacity: 0 }}>
                <ImagePlus size={26} strokeWidth={1.6} /><b>{reel ? 'Add link' : 'Add screenshot'}</b>
              </motion.div>
            )}
          </AnimatePresence>
        </Item>
      </List>
      {!reel && <p className="hint"><ShieldCheck size={14} /> Keep it up 24h</p>}
      <div className="cta-dock">
        <Btn dis={n < total} onClick={() => ctx.go('review', false, true)}>{n < total ? `${n}/${total}` : 'Submit'}</Btn>
      </div>
    </div>
  );
}

/* ================= Review / Result ================= */
export function Review({ ctx }) {
  const managed = ctx.sc.tier === 'managed', reel = isReel(ctx.sc);
  const steps = reel
    ? ['Submitted', managed ? 'WLDD review' : 'Outlet review', '10-day views', 'Payout']
    : ['Submitted', 'AI check', managed ? 'WLDD approves' : 'Counter approves', 'Reward'];
  return (
    <div className="screen">
      <Header ctx={ctx} back={false} />
      <div className="col">
        <motion.div className="hour" animate={{ rotate: [0, 0, 180, 180] }} transition={{ repeat: Infinity, duration: 2.6, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}>
          <Glyph name="hourglass" size={64} color="var(--text)" stroke={1.4} />
        </motion.div>
        <Big sub="We’ll ping you on WhatsApp">In review</Big>
        <div className="steps">
          {steps.map((s, i) => (
            <motion.div key={s} className={`step ${i === 0 ? 'done' : i === 1 ? 'now' : ''}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ ...soft, delay: 0.1 + i * 0.07 }}>
              <i>{i === 0 && <Check size={12} strokeWidth={3} />}</i><span>{s}</span>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="cta-dock two">
        <Btn kind="ghost" onClick={() => ctx.go('mine', true)}>Done</Btn>
        <Btn onClick={() => ctx.go('result', false, true)} icon={Zap}>Simulate</Btn>
      </div>
    </div>
  );
}

/* Coupon: notched card with foil sweep + pointer glare/tilt */
function Coupon({ title, code, onCopy }) {
  const top = useRef(null);
  const [cut, setCut] = useState(150);
  useLayoutEffect(() => {
    const m = () => top.current && setCut(top.current.offsetHeight + 1);
    m(); document.fonts?.ready.then(m);
  }, [title]);
  const px = useMotionValue(0.5), py = useMotionValue(0.3), hot = useMotionValue(0);
  const tilt = { stiffness: 220, damping: 22 };
  const rx = useSpring(useTransform(py, [0, 1], [8, -8]), tilt);
  const ry = useSpring(useTransform(px, [0, 1], [-10, 10]), tilt);
  const gx = useTransform(px, (v) => `${v * 100}%`), gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,.75), rgba(255,255,255,0) 55%)`;
  const glareOp = useSpring(hot, { stiffness: 200, damping: 30 });
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height); hot.set(1);
  };
  const leave = () => { px.set(0.5); py.set(0.3); hot.set(0); };
  return (
    <motion.div className="coupon" initial={{ scale: 0.4, y: 40, opacity: 0, rotate: -6 }} animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
      transition={{ ...spring, damping: 13, delay: 0.35 }}>
      <motion.div className="coupon-card" style={{ '--cut': `${cut}px`, rotateX: rx, rotateY: ry }} onPointerMove={move} onPointerLeave={leave}>
        <div className="coupon-top" ref={top}>
          <small>Reward unlocked</small>
          <h2>{title}</h2>
        </div>
        <div className="coupon-cut" />
        <div className="coupon-bottom">
          <Tap as="div" className="code" onClick={onCopy}><b>{code}</b><Copy size={16} /></Tap>
          <small>Show at the counter</small>
        </div>
        <motion.i className="coupon-foil" initial={{ x: '-110%' }} animate={{ x: '110%' }}
          transition={{ duration: 1.3, ease: [0.45, 0, 0.2, 1], delay: 1.0, repeat: Infinity, repeatDelay: 4.5 }} />
        <motion.i className="coupon-glare" style={{ background: glare, opacity: glareOp }} />
      </motion.div>
    </motion.div>
  );
}

export function Result({ ctx }) {
  const c = ctx.camp;
  const [toast, show] = useToast();
  if (ctx.sc.approval === 'rejected') return (
    <div className="screen center">
      <motion.div className="warn-ico" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, damping: 12 }}><RotateCcw size={56} strokeWidth={1.6} /></motion.div>
      <Big sub={`Tag @${c.handle} and post again`}>One fix</Big>
      <div className="dock-inline two">
        <Btn kind="ghost" onClick={() => ctx.go('home', true)}>Later</Btn>
        <Btn onClick={() => ctx.go('tasks', false, true)}>Fix</Btn>
      </div>
    </div>
  );
  if (isReel(ctx.sc)) return (
    <div className="screen">
      <Header ctx={ctx} back={false} title="Reel live" />
      <div className="views-card">
        <Eye size={20} className="muted" />
        <h1 className="huge"><Count to={3240} /></h1>
        <small>views · day 1 of 10</small>
        <div className="meter"><motion.i initial={{ width: 0 }} animate={{ width: '10%' }} transition={{ ...soft, delay: 0.4 }} /></div>
      </div>
      <div className="facts">
        <div><b>{c.reel}</b><small>Est. payout</small></div>
        <div><b className="lime">+10</b><small>Coins</small></div>
      </div>
      <Tap as="div" className="code-card" onClick={() => show('Copied')}>
        <small>Your code · 10% off for followers</small><b>FRI-PRIYA10</b><Copy size={18} />
      </Tap>
      <Toast msg={toast} />
      <div className="cta-dock"><Btn onClick={() => ctx.go('mine', true)}>Done</Btn></div>
    </div>
  );
  return (
    <div className="screen flush result">
      <motion.div className="result-bg" initial={{ scale: 1.15 }} animate={{ scale: 1.04 }} transition={{ duration: 6, ease: [0.22, 1, 0.36, 1] }}>
        <Img src={photosOf(c)[0]} className="fill" />
      </motion.div>
      <motion.div className="result-shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />

      <motion.div className="result-brand" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.15 }}>
        <Logo c={c} size={34} /><span>{c.name}</span>
      </motion.div>

      <div className="result-stage">
        <div className="burst"><Confetti n={36} /></div>
        <Coupon title={c.story} code="SOLO-7Q2K" onCopy={() => show('Copied')} />
        <motion.div className="coins-pop" initial={{ scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ ...spring, damping: 12, delay: 0.9 }}>
          <Glyph name="coin" size={20} color="var(--text)" /> +10
        </motion.div>
      </div>
      <Toast msg={toast} />
      <div className="cta-dock two">
        <Btn kind="ghost" onClick={() => ctx.go('home', true)}>Explore</Btn>
        <Btn onClick={() => ctx.go('wallet', true)}>Wallet</Btn>
      </div>
    </div>
  );
}

/* ================= Mine ================= */
export function Mine({ ctx }) {
  const [tab, setTab] = useState('Active');
  const go = (i, p, s) => { ctx.setCamp(CAMPAIGNS[i]); ctx.setSc(p); ctx.go(s); };
  const rows = {
    Active: [
      { c: 0, f: 'Story', s: 'In review', k: 'wait', a: () => go(0, { format: 'story' }, 'review') },
      { c: 0, f: 'Reel', s: '3.2k views', k: 'live', a: () => go(0, { format: 'reel', approval: 'approved' }, 'result') },
      { c: 3, f: 'Story', s: 'Fix needed', k: 'warn', a: () => go(3, { format: 'story', approval: 'rejected' }, 'result') },
    ],
    Done: [
      { c: 1, f: 'Story', s: 'Claimed', k: 'ok' },
      { c: 4, f: 'Story', s: 'Expired', k: 'off' },
    ],
  };
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Mine</h1></div>
      <Segment opts={['Active', 'Done']} val={tab} set={setTab} id="mineseg" />
      <List key={tab} className="stack" gap={10}>
        {rows[tab].map((r, i) => {
          const c = CAMPAIGNS[r.c];
          return (
            <Item key={i} className="card-row" onClick={r.a}>
              <Logo c={c} size={56} />
              <div className="lrow-txt"><b>{c.name}</b><span>{r.f}</span></div>
              <span className={`status ${r.k}`}>{r.k === 'live' && <i className="pulse" />}{r.s}</span>
            </Item>
          );
        })}
      </List>
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="mine" />
    </div>
  );
}

/* ================= Wallet ================= */
export function Wallet({ ctx }) {
  const [toast, show] = useToast();
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Wallet</h1></div>
      <motion.div className="balance" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={soft}>
        <div className="glow" />
        <small>Balance</small>
        <h1 className="huge"><Count to={ME.cash} prefix="₹" /></h1>
        <Btn icon={ArrowUpRight} onClick={() => show('Sent to you@upi')}>Withdraw</Btn>
      </motion.div>
      <motion.div className="coins" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.08 }}
        whileTap={{ scale: 0.98 }} onClick={() => ctx.toast('Coins unlock bigger campaigns')} style={{ cursor: 'pointer' }}>
        <motion.span animate={{ rotateY: [0, 360] }} transition={{ repeat: Infinity, duration: 1.1, ease: [0.45, 0, 0.2, 1], repeatDelay: 4 }}><Glyph name="coin" size={40} color="var(--text)" /></motion.span>
        <div><b><Count to={ME.coins} /></b><small>Solo Coins</small></div>
        <ChevronRight size={18} className="muted" />
      </motion.div>
      <div className="hscroll tickets">
        {[[CAMPAIGNS[0], 'Free cold brew', 'SOLO-7Q2K'], [CAMPAIGNS[1], 'Free macaron', 'Used']].map(([c, t, code], i) => (
          <motion.div key={t} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ ...soft, delay: 0.15 + i * 0.06 }}>
            <Tap as="div" className={`mini-ticket ${code === 'Used' ? 'used' : ''}`} onClick={() => code !== 'Used' && show('Copied')}>
              <Logo c={c} size={52} />
              <div><b>{t}</b><span>{c.name}</span><code>{code}</code></div>
            </Tap>
          </motion.div>
        ))}
      </div>
      <Tap as="div" className="lrow" scale={0.98} onClick={() => ctx.go('result')}>
        <span className="ico-tile"><Clock size={20} /></span>
        <div className="lrow-txt"><b>Friday reel</b><span>Day 4 of 10</span></div>
        <span className="muted">₹300+</span>
      </Tap>
      <Toast msg={toast} />
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="wallet" />
    </div>
  );
}

/* ================= Profile ================= */
export function Profile({ ctx }) {
  return (
    <div className="screen">
      <div className="prof">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}><Avatar src={ME.avatar} name={ME.name} size={96} ring /></motion.div>
        <h2>@{ME.handle}</h2>
        <p className="muted"><Count to={ME.followers} /> followers</p>
      </div>
      <div className="facts">
        <div><b><Count to={14} /></b><small>Posts</small></div>
        <div><b>{ME.strikes}/3</b><small>Strikes</small></div>
        <div><b className="lime"><Count to={ME.coins} /></b><small>Coins</small></div>
      </div>
      <Tap as="div" className="spot" scale={0.98} onClick={() => ctx.toast('We’ll review your profile')}>
        <Glyph name="trophy" size={36} color="var(--text)" />
        <div><b>Get featured</b><span>Top creators join paid campaigns</span></div>
        <ChevronRight size={18} />
      </Tap>
      <List className="group">
        {[[<IgGlyph key="i" />, 'Instagram', 'Connected'], [<ArrowUpRight key="u" size={20} />, 'UPI', 'you@upi'], [<Bell key="b" size={20} />, 'Alerts', 'WhatsApp']].map(([ic, l, r]) => (
          <Item key={l} className="grow" onClick={() => ctx.toast(`${l}: ${r}`)}><span className="ico-tile">{ic}</span><b>{l}</b><span className="muted">{r}</span></Item>
        ))}
      </List>
      <Tap className="link danger" onClick={() => { ctx.setSc({ loggedIn: false }); ctx.go('home', true); ctx.toast('Logged out'); }}><LogOut size={16} /> Log out</Tap>
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="profile" />
    </div>
  );
}

// location pin before the area name: drops in on load, then hops now and then over a ripple, like a live "you are here"
function LivePin() {
  return (
    <span className="livepin" aria-hidden>
      <i className="livepin-ring" />
      <i className="livepin-shadow" />
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M12 21.5 L5.9 13.4 A7.6 7.6 0 1 1 18.1 13.4 Z" fill="currentColor" />
        <circle cx="12" cy="9" r="2.8" style={{ fill: 'var(--bg)' }} />
      </svg>
    </span>
  );
}
