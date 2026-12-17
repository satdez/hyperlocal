'use client';
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate, useMotionValueEvent, animate } from 'motion/react';
import {
  Bell, ChevronDown, ChevronRight, ChevronLeft, X, MapPin, Check, ImagePlus, Copy, ArrowUpRight, Clock, LogOut, Zap, Eye,
  ShieldCheck, RotateCcw, FileText, Ban, Video, CirclePlay, Wallet as WalletIco, Store, UserPlus, Send, Lock, TriangleAlert,
} from 'lucide-react';
import MapView from './MapView';
import { MapExplore } from './map-explore';
import { HlWordmark } from './hl-wordmark';
import { UpiMark } from '../app/vivid/react/upi-mark';
import { PayoutLadder } from '../app/vivid/react/payout-ladder';
import { useMediaTint } from '../app/vivid/react/media-tint';
import { AnimatedHourglass } from '../app/vivid/react/hourglass';
import { CAMPAIGNS, CATS, ME, MILESTONES, REEL_BASE, photosOf } from '../lib/data';
import {
  Tap, Btn, IconBtn, Header, Big, Img, Avatar, List, Item, Count, Segment, Pills, Ring, DrawCheck, Confetti,
  Glyph, IgGlyph, CreatorTabs, VTabs, VStage, VSheet, haptic, spring, soft, useToast, Toast, Logo, PinIcon, Theme, useVivid, VE, vspring, Fill,
} from './ui';

const byId = (id) => CAMPAIGNS.find((c) => c.id === id);
const AREA_SHOTS = [byId('glens').gallery[1], byId('locobear').gallery[0], byId('smoor').gallery[0]];

// full = no slots left, or the pilot outlet's budget cap was hit (offer auto-paused)
const isFull = (c, sc) => sc.full || c.slots[0] >= c.slots[1] || (sc.capHit && c.pilot);
const isReel = (sc) => sc.format === 'reel';
// focus a field only once the page has finished sliding in, and without scrolling: focusing mid-transition makes the
// browser yank the clipped page into view (and on phones the keyboard resizes the viewport mid-slide)
const useLateFocus = (ref, when = true, delay = 460) => useEffect(() => {
  if (!when) return; const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), delay); return () => clearTimeout(t);
}, [when]);
const left = (c) => c.slots[1] - c.slots[0];

const Verified = ({ c, size = 16 }) => (c.verified ? <span className="vbadge"><Glyph name="verified" size={size} color="var(--text)" /></span> : null);

/* ================= Explore ================= */
/** The offer tab's outline: two S-curve shoulders and a flat middle that stretches with the text. One SVG, so the three
 *  parts share an edge exactly at any zoom; it runs 2px past the foot, where the card clips it. */
// Peel: the tab reads as the card's own surface lifting off it. One fill for the whole shape (no seams), then each
// shoulder gets a shade that deepens as it curls down into the card (the right one more, away from the light) and fades
// to nothing where it meets the flat top. The lifted edge casts a soft shadow up onto the card (.offer-shape filter).
const TabShape = () => (
  <svg className="offer-shape" aria-hidden>
    <path d="M0 30C17 29.6 13 0 33 0H34V32H0Z" />
    <rect x="33" y="0" height="32" style={{ width: 'calc(100% - 66px)' }} />
    <svg x="100%" y="0" overflow="visible"><path d="M0 30C-17 29.6 -13 0 -33 0H-34V32H0Z" /></svg>
  </svg>
);

/** Vivid place card: Solo's campaign card in a rail. The photo dissolves into its own bottom-edge colour, then into
 *  the card (vivid.css .v-media), with the name and the offer below it. */
function PlaceCard({ c, full, onClick }) {
  const tint = useMediaTint(c.cover);
  return (
    <Tap as="div" className="place-card v-card v-media" scale={0.97} onClick={onClick} style={tint ? { '--media': tint } : undefined}>
      <div className="place-photo v-media__img">
        <Img src={c.cover} className="fill" />
        {c.hot && <span className="tag hot"><LiveFlame /> Trending</span>}
        <Logo c={c} size={38} />
      </div>
      <div className="place-body v-media__body">
        <h3>{c.name} <Verified c={c} size={14} /></h3>
        <p className="loc"><PinIcon />{c.area} · {c.dist}</p>
        <span className={`offer-tab ${full ? 'off' : ''}`}><TabShape />{full ? 'Full' : <><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/icons/neon/r-${c.reward || 'gift'}.png`} width={25} height={25} alt="" draggable={false} />{c.story}</>}</span>
      </div>
    </Tap>
  );
}

export function Home({ ctx }) {
  const vivid = useVivid();
  const [cat, setCat] = useState('All');
  const list = CAMPAIGNS.filter((c) => cat === 'All' || c.type === cat);
  const open = (c) => { ctx.setCamp(c); ctx.go('campaign'); };
  return (
    <div className="screen">
      <div className="topbar">
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/hl-mark.png`} alt="Hyper Local" className="logo hl-mark" />
        {/* Vivid: the area rides in the header, quietly, instead of a big title row */}
        {vivid && (
          <Tap className="area-mini" scale={0.96} onClick={() => ctx.go('map')} aria-label="Change area">
            <PinIcon /><span>Indiranagar</span><ChevronDown size={14} />
          </Tap>
        )}
        <span className="row-gap">
          <IconBtn icon={Bell} label="Notifications" onClick={() => ctx.toast('You’re all caught up')} />
          <Tap scale={0.9} className="bare" onClick={() => ctx.go('profile', true)}><Avatar src={ME.avatar} name={ME.name} size={36} /></Tap>
        </span>
      </div>

      {!vivid && (
        <Tap className="area" scale={0.98} onClick={() => ctx.go('map')}>
          <LivePin /><h1>Indiranagar</h1>
        </Tap>
      )}

      <Pills opts={CATS} val={cat} set={setCat} />

      <div className="hscroll hero-rail">
        {/* Vivid: a carousel doesn't parade in card by card. On a category change the cards that stay slide to their
            new slots and the newcomers fade in, all at once */}
        <AnimatePresence mode="popLayout" initial={!vivid}>
          {list.map((c, i) => (
            <motion.div key={c.id} layout transition={vivid ? { layout: vspring } : undefined}
              initial={vivid ? { opacity: 0 } : { opacity: 0, x: 30 }}
              animate={vivid ? { opacity: 1, x: 0, transition: { duration: 0.24, ease: VE } } : { opacity: 1, x: 0, transition: { ...soft, delay: i * 0.05 } }}
              exit={vivid ? { opacity: 0, scale: 0.96, transition: { duration: 0.12, ease: VE } } : { opacity: 0, scale: 0.9 }}>
              {vivid ? <PlaceCard c={c} full={isFull(c, ctx.sc)} onClick={() => open(c)} /> : (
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
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Tap as="div" className={vivid ? 'mapcard mapcard-notch' : 'mapcard'} scale={0.98} onClick={() => ctx.go('map')}>
        {vivid ? (
          <NotchMap>
            <MapView key={cat} campaigns={list} onPick={open} interactive={false} fit pad={[46, 26, 30, 26]} />
          </NotchMap>
        ) : (
          <MapView key={cat} campaigns={list} onPick={open} interactive={false} pad={[28, 28, 64, 28]} />
        )}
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
      <PosterFooter still={vivid} />
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="home" />
    </div>
  );
}

/* End-of-feed sign-off: the HYPER LOCAL poster in layers (public/poster, cut by icon-assets/hyperlocal-poster/cut.py).
   Two paint rings, far wider than the screen, run off its left, right and bottom edges (and fade out upward), so the
   wordmark and tagline sit in the clear middle. The rings spin in and settle, then keep drifting slowly in opposite
   directions; the wordmark pops up in the centre. */
// still (Vivid): no scroll-reveal choreography; the footer is simply there
/** Vivid "Trending": a real flame. Gradient-filled (gold core, orange body, red tips) with a brighter inner tongue;
 *  it flickers in a loop (the body sways and stretches from its base, the core breathes out of step). */
function LiveFlame() {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="live-flame" width="14" height="16" viewBox="0 0 24 28" aria-hidden>
      <defs>
        <linearGradient id={`fo${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb31a" />
          <stop offset=".45" stopColor="#ff6a1a" />
          <stop offset="1" stopColor="#ff2d3d" />
        </linearGradient>
        <linearGradient id={`fi${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="1" stopColor="#ffd23a" />
        </linearGradient>
      </defs>
      <path className="lf-body" fill={`url(#fo${id})`} d="M12 1.5c1.2 4.2 5.6 6.6 7.4 11 2 4.9-.7 13-7.4 13S2.6 21.3 4 16.3c.8-2.8 2.8-4.1 3.6-6.6.4 2.3 1.5 3.3 2.6 3.6C9.6 8.6 10.6 4.6 12 1.5Z" />
      <path className="lf-core" fill={`url(#fi${id})`} d="M12.4 13.2c.6 2.4 3.6 3.9 3.6 7.2 0 2.6-1.8 4.6-4 4.6s-4-1.7-4-4.1c0-2 1.3-3 2-4.6.4 1 .9 1.5 1.5 1.6-.2-1.7.2-3.3.9-4.7Z" />
    </svg>
  );
}

function PosterFooter({ still }) {
  const word = useRef(null);
  return (
    <motion.footer className="poster-foot" {...(still ? { initial: false, animate: 'in' } : { initial: 'out', whileInView: 'in', viewport: { once: true, amount: 0.3 } })}>
      <div className="poster-stage" aria-hidden>
        <motion.div className="poster-ring outer"
          variants={{ out: { scale: 0.55, rotate: -120, opacity: 0 }, in: { scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 70, damping: 16 } } }}>
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/poster/ring-outer.svg`} alt="" draggable={false} />
        </motion.div>
        <motion.div className="poster-ring inner"
          variants={{ out: { scale: 0.5, rotate: 140, opacity: 0 }, in: { scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 80, damping: 15, delay: 0.08 } } }}>
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/poster/ring-inner.svg`} alt="" draggable={false} />
        </motion.div>
      </div>
      <div className="poster-center">
        {/* letter by letter: they drop in when the footer scrolls into view, then every 3.5 s ripple, fold into the HL mark and
            come back (HlWordmark loop); tap for a ripple */}
        <div className="poster-word" onClick={() => word.current?.wave()}>
          <HlWordmark ref={word} intro={still ? false : 'view'} loop={still ? 0 : 3500} />
        </div>
        <motion.p className="poster-by" aria-label="by Solo"
          variants={{ out: { opacity: 0, y: 6 }, in: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.45 } } }}><span>by</span><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/solo-white.svg`} alt="" draggable={false} /></motion.p>
        <motion.p className="poster-tag"
          variants={{ out: { opacity: 0 }, in: { opacity: 1, transition: { duration: 0.5, delay: 0.55 } } }}>Made for creators, around the corner</motion.p>
      </div>
    </motion.footer>
  );
}

export function MapScreen({ ctx }) {
  return useVivid() ? <MapExplore ctx={ctx} isFull={(c) => isFull(c, ctx.sc)} /> : <ClassicMap ctx={ctx} />;
}

function ClassicMap({ ctx }) {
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
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/scan/table-tent.jpg`} className="camfeed" alt="" />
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
    { k: 'reel', icon: 'reel', t: 'Reel', r: `${REEL_BASE} credit`, w: `+ up to ₹${c.reel.split('–')[1]} on views` },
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
            {/* who can join: follower bar on a public account. Solo Coins are a separate, app-wide reward, so not shown here */}
            <div><b>{c.minFollowers >= 1000 ? `${c.minFollowers / 1000}k+` : `${c.minFollowers}+`}</b><small>Followers, public account</small></div>
            <div className="fact-ring"><Ring v={full ? c.slots[1] : c.slots[0]} max={c.slots[1]} size={40} /><span><b>{full ? 0 : left(c)}</b><small>Slots left</small></span></div>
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
  const [agree, setAgree] = useState(false);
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
            <Consent on={agree} set={setAgree}>
              I agree to the <u>Terms</u> and <u>Privacy Policy</u>, and to WhatsApp updates about my posts
            </Consent>
            <Btn dis={phone.length < 10 || !agree} onClick={() => setStep(1)}>Continue</Btn>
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
      <p className="muted mt-s">Thanks for visiting. Other places nearby take smaller accounts.</p>
      <div className="dock-inline">
        <Btn onClick={() => ctx.go('home', true)}>Campaigns for you</Btn>
        <Btn kind="ghost" icon={IgGlyph} onClick={() => ctx.toast(`Opening @${c.handle}`)}>Follow @{c.handle}</Btn>
      </div>
    </div>
  );
  return (
    <div className="screen center">
      <div className="burst"><DrawCheck /><Confetti /></div>
      <Big sub="Slot held for 24 hours">You’re in</Big>
      <div className="dock-inline"><Btn onClick={() => ctx.go('rules', false, true)}>Start</Btn></div>
    </div>
  );
}

/* ================= Rules: do's & don'ts + strike policy ================= */
// a tickable consent line (T&C at sign-in, strike policy before starting)
function Consent({ on, set, children }) {
  return (
    <Tap as="div" className={`consent ${on ? 'on' : ''}`} scale={0.98} onClick={() => set(!on)} role="checkbox" aria-checked={on}>
      <span className="box">
        <svg width="14" height="14" viewBox="0 0 16 16"><motion.path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
          initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.22 }} /></svg>
      </span>
      <p>{children}</p>
    </Tap>
  );
}

export function Rules({ ctx }) {
  const c = ctx.camp, reel = isReel(ctx.sc);
  const [ok, setOk] = useState(false);
  const tag = c.handle.split('.')[0];
  const dos = reel ? [
    [`Collab with @${c.handle}`, 'Send the collab invite so it shows on both profiles'],
    ['Draft first, post later', 'Upload your cut here. Post it only once it’s approved'],
    ['Hashtags', `#${tag} #solocreator #indiranagar`],
  ] : [
    [`Tag @${c.handle}`, 'The tag should be clearly visible'],
    ['Logo or product in frame', 'Show what you got, where you got it'],
    ['2 lines about the place', 'What you tried and why you like it'],
  ];
  const dont = reel ? ['No reposts, stock clips or old footage'] : ['Don’t take it down before 24 hours'];
  return (
    <div className="screen">
      <Header ctx={ctx} title={reel ? 'Reel' : 'Story'} />
      <Big>Do’s and don’ts</Big>
      <List className="rules">
        {dos.map(([t, d]) => (
          <Item key={t} className="rule"><span><Check size={14} strokeWidth={3} /></span><div><b>{t}</b><p>{d}</p></div></Item>
        ))}
        {dont.map((t) => <Item key={t} className="rule no"><span><X size={14} strokeWidth={3} /></span><div><b>{t}</b></div></Item>)}
      </List>
      {reel && (
        <>
          <Tap as="div" className="lrow" scale={0.98} onClick={() => ctx.toast('Opening reference reels')}>
            <span className="ico-tile"><CirclePlay size={20} /></span>
            <div className="lrow-txt"><b>Reference reels</b><span>3 that did well here</span></div>
            <ChevronRight size={18} className="muted" />
          </Tap>
          <div className="paybox">
            <b>How you get paid</b>
            <p className="base-line"><Check size={14} strokeWidth={3} /><span><b>{REEL_BASE} credit at {c.name}</b> for every approved reel, whatever the views.</span></p>
            <p>Plus a cash bonus for the views you reach by day 7:</p>
            <div className="miles">{MILESTONES.map(([v, amt]) => <span key={v}><b>{amt}</b><small>{v / 1000}k views</small></span>)}</div>
          </div>
        </>
      )}
      <div className="disclaimer">
        <TriangleAlert size={18} />
        <p><b>If the {reel ? 'reel is deleted within 2 months' : 'story is deleted within 24 hours'}, it’s disqualified.</b> After 3 disqualifications you can’t join campaigns for 3 months.</p>
      </div>
      <Consent on={ok} set={setOk}>I’ve read these and accept the strike policy</Consent>
      <div className="cta-dock"><Btn dis={!ok} onClick={() => ctx.go('tasks', false, true)}>Start</Btn></div>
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
  const vivid = useVivid();
  const h = ctx.camp.handle, reel = isReel(ctx.sc);
  const d = reel
    ? [`Collab with @${h}`, 'Add #ad disclosure', 'Hashtags in caption']
    : [`Tag @${h}`, 'Place or product in frame', '1–2 lines about it'];
  const [done, setDone] = useState([]);
  const [shot, setShot] = useState(false);
  const [link, setLink] = useState('');
  const tog = (i) => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i]);
  // stories: the link to the live story is what the store manager verifies; the screenshot is optional backup
  const linkOk = /instagram\.com\/(stories|s)\//i.test(link) || /^https?:\/\/\S+\.\S+/.test(link);
  const total = d.length + 1, n = done.length + (reel ? (shot ? 1 : 0) : (linkOk ? 1 : 0));
  const clock = useCountdown(23 * 3600 + 41 * 60 + 12);
  return (
    <div className="screen">
      <Header ctx={ctx} title={reel ? 'Reel' : 'Story'} right={<span className="chip"><Clock size={13} />{clock}</span>} />
      <div className="progress">{vivid ? <Fill live pct={(n / total) * 100} /> : <motion.i animate={{ width: `${(n / total) * 100}%` }} transition={spring} />}</div>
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
        {!reel && (
          <Item className={`linkfield ${linkOk ? 'on' : ''}`}>
            <span className="ig"><IgGlyph size={20} /></span>
            <input placeholder="Paste your story link" value={link} inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              onChange={(e) => setLink(e.target.value.trim())} aria-label="Story link" />
            {link
              ? <Tap className="linkfield-btn ghost" scale={0.9} onClick={() => setLink('')} aria-label="Clear link"><X size={16} /></Tap>
              : <Tap className="linkfield-btn" scale={0.9} onClick={() => { setLink(`https://instagram.com/stories/${ME.handle}/3412987`); haptic(10); }}>Paste</Tap>}
          </Item>
        )}
        {!reel && link && !linkOk && <p className="field-err">That doesn’t look like a link. Copy it from your story’s ••• menu.</p>}
        <Item className={`upload ${shot ? 'on' : ''} ${reel ? '' : 'sm'}`} onClick={() => setShot(!shot)}>
          <AnimatePresence mode="wait">
            {shot ? (
              <motion.div key="s" className="upload-shot" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={spring}>
                <img src={photosOf(ctx.camp)[0]} alt="" /><span><Check size={16} strokeWidth={3} /></span>
                {reel && <em className="dur"><Video size={13} /> 0:24 draft</em>}
              </motion.div>
            ) : (
              <motion.div key="e" className="upload-empty" exit={{ opacity: 0 }}>
                {reel ? <Video size={26} strokeWidth={1.6} /> : <ImagePlus size={26} strokeWidth={1.6} />}<b>{reel ? 'Upload draft' : 'Add screenshot'}</b>{!reel && <small>Optional</small>}
              </motion.div>
            )}
          </AnimatePresence>
        </Item>
      </List>
      <p className="hint"><ShieldCheck size={14} /> {reel ? 'Don’t post yet. We’ll tell you when.' : 'The store manager checks this link. Keep it up 24h.'}</p>
      <div className="cta-dock">
        <Btn hue="pink" dis={n < total} onClick={() => ctx.go('review', false, true)}>{n < total ? `${n}/${total}` : reel ? 'Send draft' : 'Submit'}</Btn>
      </div>
    </div>
  );
}

/* ================= Review / Result ================= */
export function Review({ ctx }) {
  const vivid = useVivid();
  const managed = ctx.sc.tier === 'managed', reel = isReel(ctx.sc);
  const steps = reel
    ? ['Draft sent', managed ? 'WLDD review' : 'Outlet review', 'Go live', '7-day views', 'Payout']
    : ['Submitted', 'AI check', managed ? 'WLDD approves' : 'Counter approves', 'Reward'];
  return (
    <div className="screen">
      <Header ctx={ctx} back={false} />
      <div className="col">
        {vivid ? <div className="hour hl-hour"><AnimatedHourglass size={64} /></div> :
        <motion.div className="hour" animate={{ rotate: [0, 0, 180, 180] }} transition={{ repeat: Infinity, duration: 2.6, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}>
          <Glyph name="hourglass" size={64} color="var(--text)" stroke={1.4} />
        </motion.div>}
        <Big sub="Usually within 2 hours. We’ll ping you on WhatsApp.">Under review</Big>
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
  const reel = isReel(ctx.sc), ap = ctx.sc.approval;
  // reels get feedback on the draft; a story can only be asked to redo
  if (ap === 'feedback' && reel) return (
    <div className="screen">
      <Header ctx={ctx} back={false} title="Reel draft" />
      <Big sub="Fix these and send the draft again. Your slot is held for 48 hours.">Action required</Big>
      <motion.div className="note" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.1 }}>
        <div className="note-head"><Logo c={c} size={32} /><b>{c.name}</b><small>12 min ago</small></div>
        <ul>
          <li>Open on the cold brew pour in the first 2 seconds</li>
          <li>Keep the logo in the last shot</li>
        </ul>
        <p>“Love the vibe, just make the coffee the hero.”</p>
      </motion.div>
      <Tap as="div" className="lrow" scale={0.98} onClick={() => ctx.toast('Playing your draft')}>
        <span className="ico-tile"><CirclePlay size={20} /></span>
        <div className="lrow-txt"><b>Your draft</b><span>0:24 · sent 2h ago</span></div>
        <ChevronRight size={18} className="muted" />
      </Tap>
      <div className="cta-dock two">
        <Btn kind="ghost" onClick={() => ctx.go('mine', true)}>Later</Btn>
        <Btn icon={RotateCcw} onClick={() => { ctx.setSc({ approval: 'approved' }); ctx.go('tasks', false, true); }}>Resubmit</Btn>
      </div>
    </div>
  );
  if (ap !== 'approved') return (
    <div className="screen center">
      <motion.div className="warn-ico" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, damping: 12 }}><RotateCcw size={56} strokeWidth={1.6} /></motion.div>
      <Big sub={`${c.name} asked for one change`}>One fix</Big>
      <div className="note left">
        <small>Reason</small>
        <p>The @{c.handle} tag isn’t visible. Tag it so it’s readable and post again.</p>
      </div>
      <div className="dock-inline two">
        <Btn kind="ghost" onClick={() => ctx.go('home', true)}>Later</Btn>
        <Btn onClick={() => { ctx.setSc({ approval: 'approved' }); ctx.go('tasks', false, true); }}>Resubmit</Btn>
      </div>
    </div>
  );
  // approved reel draft: now (and only now) it goes live, in its slot
  if (reel) return <GoLive ctx={ctx} />;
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
        <div className="burst"><Confetti n={48} ring={false} /></div>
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

/* ================= Reel: go live → 7-day views → payout ================= */
function GoLive({ ctx }) {
  const c = ctx.camp;
  const [link, setLink] = useState('');
  return (
    <div className="screen center">
      <div className="burst"><DrawCheck /><Confetti /></div>
      <Big sub={`${c.name} approved your draft. Post it in your slot: today, 6–9 pm.`}>Go live now</Big>
      <div className="col mt">
        <label className="bigfield sm"><span className="ig"><IgGlyph size={20} /></span>
          <input placeholder="Paste your reel link" value={link} onChange={(e) => setLink(e.target.value)} />
        </label>
        <Tap className="link" onClick={() => setLink('instagram.com/reel/C9xQ2')}>Paste from clipboard</Tap>
      </div>
      <div className="dock-inline two">
        <Btn kind="ghost" onClick={() => ctx.go('mine', true)}>Later</Btn>
        <Btn hue="pink" dis={!link} icon={Send} onClick={() => ctx.go('views', false, true)}>I’ve posted</Btn>
      </div>
    </div>
  );
}

// cumulative views at the end of each day (prototype numbers); views lock at the end of day 7
const DAY_VIEWS = [3240, 7900, 12600, 15800, 18400, 20300, 21480];
// milestone track: stops sit at equal spacing, progress is linear between them
const trackPct = (v) => {
  const stops = [0, ...MILESTONES.map(([m]) => m)];
  for (let i = 1; i < stops.length; i++) if (v <= stops[i]) return ((i - 1 + (v - stops[i - 1]) / (stops[i] - stops[i - 1])) / (stops.length - 1)) * 100;
  return 100;
};
// custom banknote stack. A real-looking note (paper, border, guilloche, watermark medallion, security
// thread, corner + big denomination) with a fanned pile underneath; bigger rewards = fatter pile,
// top tier gets a paper strap like a bank bundle. Colours are fixed paper/ink so it reads the same in both themes.
const WAVE = (y, a) => { let d = `M5 ${y}`; for (let x = 5, k = 0; x < 107; x += 6, k++) d += ` Q${x + 3} ${y + (k % 2 ? a : -a)} ${x + 6} ${y}`; return d; };
const FAN = [[0, 0], [2.5, -4], [-2, 3.5], [3, -2.5], [-1.5, 5]];
function Cash({ amt, layers = 3, band }) {
  const id = useId().replace(/:/g, '');
  const n = Math.min(5, layers), num = amt.replace('₹', ''), y0 = 10;
  return (
    <svg viewBox="0 0 132 86" className="cash" aria-hidden="true">
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ecf9da" /><stop offset=".55" stopColor="#d3efb0" /><stop offset="1" stopColor="#bfe596" /></linearGradient>
        <radialGradient id={`m${id}`} cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#fbfff5" /><stop offset="1" stopColor="#cdebab" /></radialGradient>
      </defs>
      <ellipse cx="66" cy={y0 + 54 + (n - 1) * 3.2 + 7} rx="50" ry="4" fill="rgba(20,40,5,.22)" />
      {Array.from({ length: n - 1 }, (_, i) => n - 1 - i).map((k) => (
        <rect key={k} x={10 + FAN[k][0]} y={y0 + k * 3.2} width="112" height="54" rx="3" fill="#c3e39c" stroke="#8fbd63" strokeWidth=".9"
          transform={`rotate(${FAN[k][1]} 66 ${y0 + 27 + k * 3.2})`} />
      ))}
      <g transform={`translate(10 ${y0})`}>
        <rect width="112" height="54" rx="3" fill={`url(#p${id})`} stroke="#8fbd63" strokeWidth=".9" />
        <path d={WAVE(20, 2.2)} fill="none" stroke="#3d7419" strokeWidth=".6" opacity=".18" />
        <path d={WAVE(27, 2.6)} fill="none" stroke="#3d7419" strokeWidth=".6" opacity=".14" />
        <path d={WAVE(34, 2.2)} fill="none" stroke="#3d7419" strokeWidth=".6" opacity=".18" />
        <rect x="4" y="4" width="104" height="46" rx="1.5" fill="none" stroke="#3d7419" strokeWidth=".8" opacity=".4" />
        <rect x="6" y="6" width="100" height="42" rx="1" fill="none" stroke="#3d7419" strokeWidth=".4" strokeDasharray="1 1.4" opacity=".35" />
        <circle cx="27" cy="27" r="14.5" fill={`url(#m${id})`} stroke="#3d7419" strokeWidth=".7" strokeOpacity=".35" />
        <circle cx="27" cy="27" r="10.5" fill="none" stroke="#3d7419" strokeWidth=".6" strokeDasharray="1.2 1.2" opacity=".4" />
        <text x="27" y="32.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="#3d7419" opacity=".75">₹</text>
        <line x1="50" y1="0" x2="50" y2="54" stroke="#3d7419" strokeWidth="2.2" strokeDasharray="3.5 2" opacity=".3" />
        <rect x="57" y="12" width="24" height="2.2" rx="1.1" fill="#3d7419" opacity=".28" />
        <rect x="57" y="17" width="16" height="2.2" rx="1.1" fill="#3d7419" opacity=".2" />
        <text x="10" y="14" fontSize="7.5" fontWeight="700" fill="#3d7419" opacity=".7">{num}</text>
        <text x="104" y="43" textAnchor="end" fontSize={num.length > 3 ? 19 : 23} fontWeight="800" fill="#2f5e12" letterSpacing="-.6">{num}</text>
        <path d="M0 3 Q0 0 3 0 H40 L14 54 H3 Q0 54 0 51Z" fill="#fff" opacity=".16" />
        {band && <g><rect x="43" y="-2" width="14" height="58" rx="1" fill="#f6f2e4" stroke="#cfc6a8" strokeWidth=".7" /><rect x="43" y="22" width="14" height="10" fill="#2f5e12" opacity=".85" /></g>}
      </g>
    </svg>
  );
}

const kViews = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : `${v}`);

// number that rolls from its last value to the new one
function Roll({ to }) {
  const ref = useRef(null), from = useRef(0);
  useEffect(() => {
    const c = animate(from.current, to, { duration: 0.9, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-IN'); } });
    from.current = to; return () => c.stop();
  }, [to]);
  return <span ref={ref}>0</span>;
}

const rupees = (t) => +String(t).replace(/[^0-9]/g, '');
// running total at each step: the posting credit, then credit + that milestone's bonus
const LADDER = [{ views: 0, reward: rupees(REEL_BASE) }, ...MILESTONES.map(([m, amt]) => ({ views: m, reward: rupees(REEL_BASE) + rupees(amt) }))];

export function Views({ ctx }) {
  const c = ctx.camp;
  const vivid = useVivid();
  const [toast, show] = useToast();
  const [day, setDay] = useState(1);
  const views = DAY_VIEWS[day - 1], locked = day >= 7;
  const earned = [...MILESTONES].reverse().find(([m]) => views >= m);
  const next = MILESTONES.find(([m]) => views < m);
  const daily = DAY_VIEWS.map((v, i) => v - (DAY_VIEWS[i - 1] || 0));
  const step = () => { const d = Math.min(7, day + 1); setDay(d); haptic(DAY_VIEWS[d - 1] >= (next?.[0] ?? Infinity) ? 30 : 8); };
  return (
    <div className="screen reel-screen">
      <Header ctx={ctx} back={false} title="Your reel" right={<span className={`chip ${locked ? '' : 'live-chip'}`}>{locked ? <><Lock size={12} /> Locked</> : <><i className="pulse" /> Live</>}</span>} />

      {/* reel + headline numbers, held in one quiet card */}
      <motion.div className="reel-hero" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <div className="reel-thumb">
          <Img src={photosOf(c)[0]} className="fill" /><div className="shade" />
          <CirclePlay size={24} className="reel-play" />
        </div>
        <div className="reel-stats">
          {/* top: label + today's movement */}
          <div className="rs-top">
            <small>Views</small>
            {!locked && <span className="rs-delta"><ArrowUpRight size={12} strokeWidth={2.6} />{kViews(daily[day - 1])} today</span>}
          </div>
          {/* middle: the number */}
          <h1 className="huge"><Roll to={views} /></h1>
          {/* bottom: what's banked, as a row under a hairline */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={earned?.[1] || 'none'} className="rs-foot" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={soft}>
              <span className="rs-check"><Check size={12} strokeWidth={3.2} /></span>
              <b>{earned ? <>{REEL_BASE} + {earned[1]}</> : REEL_BASE}</b>
              <small>{earned ? 'earned' : 'credit secured'}</small>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Vivid: the views bonus as the Solo payout ladder (running totals, DESIGN.md 4.2) */}
      {vivid && (
        <section className="hl-ladder">
          <PayoutLadder steps={LADDER} current={views} earned={rupees(REEL_BASE) + (earned ? rupees(earned[1]) : 0)}
            max={LADDER[LADDER.length - 1].reward} note={locked ? 'views locked, payout ready' : 'views lock on day 7'} />
        </section>
      )}
      {/* views bonus: cash stacks over a live track. no card, the art carries it */}
      {!vivid && <section className="goal">
        <div className="goal-head">
          <b>Views bonus</b>
          <small>{locked ? <>Final <b>{earned?.[1] || 'none'}</b></> : next ? <><b>{(next[0] - views).toLocaleString('en-IN')}</b> views to {next[1]}</> : 'Top bonus reached'}</small>
        </div>
        <div className="goal-row">
          {[[0, REEL_BASE, 'Secured'], ...MILESTONES.map(([m, amt]) => [m, amt, `${kViews(m)} views`])].map(([m, amt, sub], i) => {
            const hit = views >= m, isNext = !locked && next?.[0] === m;
            return (
              <div key={m} className={`gtile ${hit ? 'hit' : isNext ? 'next' : 'locked'}`}>
                <motion.span className="gart" animate={isNext ? { y: [0, -3, 0], rotate: -9 } : hit && i ? { scale: [1, 1.18, 1], rotate: 0 } : { rotate: 0 }}
                  transition={isNext ? { y: { duration: 2, repeat: Infinity, ease: 'easeInOut' }, rotate: soft } : { duration: 0.45 }}>
                  <Cash amt={amt} layers={i + 2} band={i === 3} />
                  {hit && <motion.i className="gbadge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, damping: 12 }}><Check size={10} strokeWidth={3.6} /></motion.i>}
                </motion.span>
                <b>{amt}</b>
                {!hit && <small>{sub}</small>}
              </div>
            );
          })}
        </div>
        <div className="gtrack">
          <motion.i className="gtrack-fill" initial={{ width: 0 }} animate={{ width: `${12.5 + trackPct(views) * 0.75}%` }} transition={{ ...soft, delay: 0.15 }} />
          {[0, ...MILESTONES.map(([m]) => m)].map((m, i) => <span key={m} className={`gtick ${views >= m ? 'hit' : ''}`} style={{ left: `${12.5 + i * 25}%` }} />)}
          {!locked && <motion.span className="gtrack-head" initial={{ left: 0 }} animate={{ left: `${12.5 + trackPct(views) * 0.75}%` }} transition={{ ...soft, delay: 0.15 }} />}
        </div>
      </section>}

      {/* 7-day window: plain blocks */}
      <section className="dayblocks">
        <div className="goal-head">
          <b>{locked ? 'Final count' : `Day ${day} of 7`}</b>
          <small>{locked ? 'Payout ready' : <>Locks in <b>{7 - day} day{7 - day === 1 ? '' : 's'}</b></>}</small>
        </div>
        <div className="dblocks">
          {daily.map((v, i) => {
            const done = i < day - 1 || locked, now = i === day - 1 && !locked;
            return (
              <div key={i} className={`dblock ${done ? 'done' : ''} ${now ? 'now' : ''}`}>
                <i />
                <small>{now ? 'Today' : ''}</small>
              </div>
            );
          })}
        </div>
      </section>

      <div className="code-block">
        <Tap as="div" className="code-chip" scale={0.98} onClick={() => show('Copied')}>
          <span>Follower code</span><b>FRI-PRIYA10</b><Copy size={15} />
        </Tap>
        <p className="hint"><ShieldCheck size={14} /> Keep it up 2 months</p>
      </div>
      <Toast msg={toast} />
      <div className="cta-dock two">
        {locked
          ? <><Btn kind="ghost" onClick={() => ctx.go('mine', true)}>Later</Btn><Btn onClick={() => ctx.go('payout', false, true)}>Claim rewards</Btn></>
          : <><Btn kind="ghost" onClick={() => ctx.go('mine', true)}>Done</Btn><Btn icon={Zap} onClick={step}>Next day</Btn></>}
      </div>
    </div>
  );
}

// Banknote guilloche, generated once. Two families of fine sine lines in opposite phase weave a
// lattice; each line's amplitude swells along its length (the "breathing ribbon" of note engraving).
// Plus a hypotrochoid rosette, the spirograph medallion printed on Indian notes.
const GUILLOCHE = (() => {
  const W = 400, lines = [], f = (n) => n.toFixed(1);
  for (let fam = 0; fam < 2; fam++) {
    for (let i = 0; i < 30; i++) {
      const base = 6 + i * 12.5, ph = i * 0.42 + (fam ? Math.PI : 0);
      let d = '';
      for (let x = -4; x <= W + 4; x += 5) {
        const amp = 7 + 5 * Math.sin(x * 0.011 + i * 0.19 + fam * 1.3);
        const y = base + amp * Math.sin(x * 0.034 + ph);
        d += `${d ? 'L' : 'M'}${f(x)} ${f(y)}`;
      }
      lines.push(d);
    }
  }
  const R = 56, r = 15.4, dd = 44, cx = 352, cy = 64; // ratio R:r = 40:11 → 11 petals that close after 11 turns
  let ros = '';
  for (let t = 0; t <= Math.PI * 2 * 11 + 0.01; t += 0.05) {
    const x = cx + (R - r) * Math.cos(t) + dd * Math.cos(((R - r) / r) * t);
    const y = cy + (R - r) * Math.sin(t) - dd * Math.sin(((R - r) / r) * t);
    ros += `${ros ? 'L' : 'M'}${f(x)} ${f(y)}`;
  }
  return { lines, ros };
})();
function Guilloche() {
  return (
    <svg className="guilloche" viewBox="0 0 400 380" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".55">{GUILLOCHE.lines.map((d, i) => <path key={i} d={d} />)}</g>
      <path className="rosette" d={GUILLOCHE.ros} fill="none" stroke="currentColor" strokeWidth=".5" />
    </svg>
  );
}

export function Payout({ ctx }) {
  const c = ctx.camp;
  const [to, setTo] = useState('upi');
  const [paid, setPaid] = useState(false);
  const dark = useContext(Theme) === 'dark';
  const vivid = useVivid();
  const dest = [
    { k: 'upi', art: <span className="opt-art upi"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/brands/upi-mark.svg`} alt="UPI" draggable={false} /></span>, t: 'UPI', tag: 'Instant', d: 'priya@okaxis', a: '₹800' },
    { k: 'wallet', art: <span className="opt-art"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/icons/3d/${dark ? 'dark/' : ''}wallet.png`} alt="" draggable={false} /></span>, t: 'Solo wallet', d: 'Withdraw any time', a: '₹800' },
    { k: 'credit', art: <span className="opt-art brand"><Logo c={c} size={44} radius={12} /></span>, t: `${c.name} credit`, tag: '+20%', hot: true, d: 'Spend at the counter', a: '₹960', was: '₹800' },
  ];
  if (paid && vivid) return <Paid ctx={ctx} credit={to === 'credit'} amt={to === 'credit' ? 960 : 800} />;
  if (paid) return (
    <div className="screen center">
      <div className="burst"><DrawCheck /><Confetti /></div>
      <Big sub={to === 'credit' ? `₹1,160 credit at ${c.name}` : `₹800 is on its way. ${REEL_BASE} credit at ${c.name} is in your wallet.`}>Paid</Big>
      <motion.div className="coins-pop static" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, damping: 12, delay: 0.5 }}>
        <Glyph name="coin" size={20} color="var(--text)" /> +10 Solo Coins
      </motion.div>
      <div className="dock-inline">
        <Btn onClick={() => ctx.go('home', true)}>Explore more offers</Btn>
        <Btn kind="ghost" icon={UserPlus} onClick={() => ctx.toast('Invite link copied: you both get +20 coins')}>Invite a friend</Btn>
      </div>
    </div>
  );
  return (
    <div className="screen payout-screen">
      {/* Vivid (DESIGN.md 3.1): the bonus is the stage (banknote lines, metal amount); the choices sit on the sheet */}
      {vivid ? (<>
        <VStage guilloche>
          <Header ctx={ctx} title="Payout" />
          <div className="hl-stage-body">
            <div className="hl-stage-label">Views bonus · 21,480 views by day 7</div>
            <div className="v-display hl-stage-big metal-text tnum">₹<Count to={800} /></div>
            <div className="hl-stage-row as-note"><Check size={16} strokeWidth={3} /><div><b>{REEL_BASE} credit at {c.name}</b><small>Guaranteed for posting · added to your wallet</small></div></div>
          </div>
        </VStage>
        <VSheet title="Where should the bonus go?" />
      </>) : (<>
      {/* summary band: its own tinted background, the choices sit on a sheet that overlaps it */}
      <div className="payout-top">
        <Guilloche />
        <Header ctx={ctx} title="Payout" />
        <div className="views-card payout-hero">
          <span className="ph-glow" aria-hidden="true"><i /><i /><i /></span>
          <small>Views bonus · 21,480 views by day 7</small>
          <h1 className="huge">{vivid ? <Count to={800} prefix="₹" /> : '₹800'}</h1>
        </div>
        <div className="base-card">
          <span><Check size={16} strokeWidth={3} /></span>
          <div><b>{REEL_BASE} credit at {c.name}</b><small>Guaranteed for posting · added to your wallet</small></div>
        </div>
      </div>
      </>)}
      <div className="payout-sheet">
        {!vivid && <b className="h3">Where should the bonus go?</b>}
        <div className="stack" style={{ gap: 10 }}>
          {dest.map((d) => {
            const on = to === d.k;
            return (
              <Tap as="div" key={d.k} className={`tier pay-opt ${on ? 'on' : ''}`} onClick={() => setTo(d.k)} scale={0.97}>
                {d.art}
                <div><b>{d.t}{d.tag && <em className={`opt-tag ${d.hot ? 'hot' : ''}`}>{d.tag}</em>}</b><span>{d.d}</span></div>
                <span className="opt-amt">{d.was && <s>{d.was}</s>}<b>{d.a}</b></span>
                <span className={`radio ${on ? 'on' : ''}`}><motion.i initial={false} animate={vivid ? { scale: on ? 1 : 0.6, opacity: on ? 1 : 0 } : { scale: on ? 1 : 0, opacity: on ? 1 : 0 }}
                  transition={vivid ? { duration: 0.18, ease: VE } : { type: 'spring', stiffness: 600, damping: 26 }} /></span>
              </Tap>
            );
          })}
        </div>
      </div>
      {/* Vivid: the amount in the label rolls (₹800 → ₹960) instead of the label being swapped */}
      <div className="cta-dock"><Btn hue="lime" onClick={() => { haptic(20); setPaid(true); }}>Claim {vivid ? <Count still to={to === 'credit' ? 960 : 800} prefix="₹" /> : dest.find((d) => d.k === to).a} bonus</Btn></div>
    </div>
  );
}

/* Vivid's one authored moment: the payout landing. A dark lime aura card (the same material as the wallet balance)
   blooms once while the tick draws and the amount rolls up from zero; the details settle in under it. ~800ms, then
   nothing moves. No confetti. */
function Paid({ ctx, credit, amt }) {
  const c = ctx.camp;
  return (
    <div className="screen center paid">
      <motion.div className="paid-card v-bloom" initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.36, ease: VE }}>
        <span className="paid-tick" aria-hidden>
          <svg width="22" height="22" viewBox="0 0 24 24"><motion.path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.32, ease: VE, delay: 0.2 }} /></svg>
        </span>
        <small>{credit ? `${c.name} credit` : 'Bonus paid'}</small>
        <h1 className="huge"><Count always to={amt} prefix="₹" /></h1>
        <p>{credit ? `₹1,160 credit at ${c.name}, with your ${REEL_BASE} for posting` : `On its way to priya@okaxis. ${REEL_BASE} credit at ${c.name} is in your wallet.`}</p>
      </motion.div>
      <span className="coins-pop static v-enter" style={{ '--i': 6 }}><Glyph name="coin" size={20} color="var(--text)" /> +10 Solo Coins</span>
      <div className="dock-inline v-enter" style={{ '--i': 7 }}>
        <Btn onClick={() => ctx.go('home', true)}>Explore more offers</Btn>
        <Btn kind="ghost" icon={UserPlus} onClick={() => ctx.toast('Invite link copied: you both get +20 coins')}>Invite a friend</Btn>
      </div>
    </div>
  );
}

/* story came down before 24h: the 2-hourly re-check caught it */
export function Strike({ ctx }) {
  const c = ctx.camp;
  return (
    <div className="screen center">
      <motion.div className="warn-ico red" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring, damping: 12 }}><Ban size={56} strokeWidth={1.6} /></motion.div>
      <Big sub={`Your ${c.name} story was taken down before 24 hours, so it’s disqualified.`}>Strike 1 of 3</Big>
      <span className="strikes lg">{[0, 1, 2].map((i) => <i key={i} className={i < 1 ? 'on' : ''} />)}</span>
      <p className="muted mt-s">At 3 strikes you can’t join campaigns for 3 months. The reward is cancelled.</p>
      <div className="dock-inline two">
        <Btn kind="ghost" onClick={() => ctx.toast('We’ll look again within a day')}>Appeal</Btn>
        <Btn onClick={() => ctx.go('mine', true)}>Got it</Btn>
      </div>
    </div>
  );
}

/* ================= Mine ================= */
export function Mine({ ctx }) {
  const vivid = useVivid();
  const [tab, setTab] = useState('Active');
  const go = (i, p, s) => { ctx.setCamp(CAMPAIGNS[i]); ctx.setSc(p); ctx.go(s); };
  const order = ['Active', 'Done'];
  const rows = {
    Active: [
      { c: 0, f: 'Story', s: 'Under review', k: 'wait', a: () => go(0, { format: 'story' }, 'review') },
      { c: 2, f: 'Reel draft', s: 'Changes asked', k: 'warn', a: () => go(2, { format: 'reel', approval: 'feedback' }, 'result') },
      { c: 5, f: 'Reel draft', s: 'Go live', k: 'ok', a: () => go(5, { format: 'reel', approval: 'approved' }, 'result') },
      { c: 0, f: 'Reel', s: '3.2k views', k: 'live', a: () => go(0, { format: 'reel' }, 'views') },
      { c: 3, f: 'Story', s: 'Fix needed', k: 'warn', a: () => go(3, { format: 'story', approval: 'rejected' }, 'result') },
    ],
    Done: [
      { c: 1, f: 'Story', s: 'Claimed', k: 'ok' },
      { c: 7, f: 'Story', s: 'Strike', k: 'warn', a: () => go(7, { format: 'story' }, 'strike') },
      { c: 4, f: 'Story', s: 'Expired', k: 'off' },
    ],
  };
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Mine</h1></div>
      {!vivid && <Segment opts={['Active', 'Done']} val={tab} set={setTab} id="mineseg" />}
      {/* the rows come in from the side of the chosen segment */}
      {(() => { const list = (
      <List key={tab} className="stack" gap={10} dir={order.indexOf(tab) ? 1 : -1}>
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
      </List>);
      // Vivid: folder tabs (in progress = violet, done = gold), the list sits in the open tab's panel
      return vivid ? (
        <VTabs val={tab} set={setTab} tabs={[{ id: 'Active', label: 'Active', icon: 'hourglass', hue: 'violet' }, { id: 'Done', label: 'Done', icon: 'success', hue: 'gold' }]}>{list}</VTabs>
      ) : list; })()}
      <div className="tabspace" />
      <CreatorTabs ctx={ctx} on="mine" />
    </div>
  );
}

/* ================= Wallet ================= */
export function Wallet({ ctx }) {
  const [toast, show] = useToast();
  const vivid = useVivid();
  // Vivid: the cards arrive with the page (no second entrance of their own); only the balance rolls up
  const arrive = (o) => (vivid ? { initial: false, transition: { duration: 0.12, ease: VE } } : o);
  return (
    <div className="screen">
      {/* Vivid (DESIGN.md 3.1): the balance is the screen's one moment, a full-bleed stage; the rest sits on the sheet */}
      {vivid ? (<>
        <VStage coin>
          <div className="topbar"><h1 className="h1">Wallet</h1></div>
          <div className="hl-stage-body">
            <div className="hl-stage-label">Ready to withdraw</div>
            <div className="v-display hl-stage-big metal-text tnum">₹<Count to={ME.cash} /></div>
            <div className="hl-stage-sub"><b>+₹200</b> this week</div>
            <button type="button" className="hl-stage-cta" onClick={() => show('Sent to you@upi')}><UpiMark size={16} /> Withdraw to UPI</button>
          </div>
        </VStage>
        <VSheet title="Your rewards" />
      </>) : (<>
      <div className="topbar"><h1 className="h1">Wallet</h1></div>
      <motion.div className="balance" {...arrive({ initial: { opacity: 0, y: 16, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: soft })}>
        <div className="glow" />
        <small>Balance</small>
        <h1 className="huge"><Count to={ME.cash} prefix="₹" /></h1>
        <Btn hue="lime" icon={ArrowUpRight} onClick={() => show('Sent to you@upi')}>Withdraw</Btn>
      </motion.div>
      </>)}
      <motion.div className="coins" {...arrive({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { ...soft, delay: 0.08 } })}
        whileTap={{ scale: vivid ? 0.97 : 0.98 }} onClick={() => ctx.toast('Coins unlock bigger campaigns')} style={{ cursor: 'pointer' }}>
        {/* classic: the coin flips every few seconds. Vivid: still (a loop on a still screen is decoration) */}
        <motion.span animate={vivid ? { rotateY: 0 } : { rotateY: [0, 360] }} transition={vivid ? { duration: 0 } : { repeat: Infinity, duration: 1.1, ease: [0.45, 0, 0.2, 1], repeatDelay: 4 }}><Glyph name="coin" size={40} color="var(--text)" /></motion.span>
        <div><b><Count to={ME.coins} /></b><small>Solo Coins</small></div>
        <ChevronRight size={18} className="muted" />
      </motion.div>
      <div className="hscroll tickets">
        {[[CAMPAIGNS[0], 'Free cold brew', 'SOLO-7Q2K'], [CAMPAIGNS[1], 'Free macaron', 'Used']].map(([c, t, code], i) => (
          <motion.div key={t} {...arrive({ initial: { opacity: 0, x: 30 }, animate: { opacity: 1, x: 0 }, transition: { ...soft, delay: 0.15 + i * 0.06 } })}>
            <Tap as="div" className={`mini-ticket ${code === 'Used' ? 'used' : ''}`} onClick={() => code !== 'Used' && show('Copied')}>
              <Logo c={c} size={52} />
              <div><b>{t}</b><span>{c.name}</span><code>{code}</code></div>
            </Tap>
          </motion.div>
        ))}
      </div>
      <Tap as="div" className="lrow" scale={0.98} onClick={() => { ctx.setCamp(CAMPAIGNS[0]); ctx.setSc({ format: 'reel' }); ctx.go('views'); }}>
        <span className="ico-tile"><Clock size={20} /></span>
        <div className="lrow-txt"><b>Friday reel</b><span>Day 4 of 7 · views lock on day 7</span></div>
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
        <div><Glyph name="reel" size={24} color="var(--text)" /><b><Count to={14} /></b><small>Posts</small></div>
        {/* no strikes = a clean record, so the green check; any strike switches to the warning */}
        <div><Glyph name={ME.strikes ? 'strike' : 'success'} size={24} color="var(--text)" /><b>{ME.strikes}/3</b><small>Strikes</small></div>
        <div><Glyph name="coin" size={24} color="var(--text)" /><b className="lime"><Count to={ME.coins} /></b><small>Coins</small></div>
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

/** Vivid: the map is cut around its "live nearby" pill, which sits bottom-right. The cut's inner turn is
 *  concentric with the pill's round end (radius = pill radius + gap) and flows straight into the outer
 *  turn, so the notch reads as one smooth S-curve. A glassy gradient rim traces the whole outline. */
function NotchMap({ children }) {
  const ref = useRef(null);
  const gid = 'rim' + useId().replace(/:/g, '');
  const [d, setD] = useState(null);
  useLayoutEffect(() => {
    const box = ref.current?.parentElement; if (!box) return;
    const draw = () => {
      const pill = box.querySelector('.mapcard-cta'); if (!pill) return;
      const W = box.clientWidth, H = box.clientHeight, R = 20, g = 8;
      const ph = pill.offsetHeight, pr = ph / 2;
      const nw = pill.offsetWidth + g, nh = ph + g, t = H - nh, x0 = W - nw;
      const rc = pr + g, rv = Math.max(nh - rc, 0); // concave (concentric with pill) + convex = notch height
      setD(`M0 ${R}A${R} ${R} 0 0 1 ${R} 0H${W - R}A${R} ${R} 0 0 1 ${W} ${R}`
        + `V${t - R}A${R} ${R} 0 0 1 ${W - R} ${t}`
        + `H${x0 + rc}A${rc} ${rc} 0 0 0 ${x0} ${t + rc}`
        + `V${H - rv}A${rv} ${rv} 0 0 1 ${x0 - rv} ${H}`
        + `H${R}A${R} ${R} 0 0 1 0 ${H - R}Z`);
    };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(box);
    const pill = box.querySelector('.mapcard-cta'); if (pill) ro.observe(pill);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <div ref={ref} className="notch-map" style={d ? { clipPath: `path('${d}')` } : undefined}>{children}</div>
      {d && (
        <svg className="notch-rim" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".34" />
              <stop offset=".45" stopColor="#fff" stopOpacity=".08" />
              <stop offset="1" stopColor="#fff" stopOpacity=".18" />
            </linearGradient>
            <clipPath id={`${gid}c`}><path d={d} /></clipPath>
            <filter id={`${gid}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
          </defs>
          {/* inner shadow: a thick blurred dark stroke, clipped to the inside of the outline, so the map sits recessed */}
          <g clipPath={`url(#${gid}c)`}><path className="rim-shade" d={d} filter={`url(#${gid}b)`} /></g>
          <path className="rim-line" d={d} stroke={`url(#${gid})`} />
        </svg>
      )}
    </>
  );
}
