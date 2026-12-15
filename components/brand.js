'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Plus, Minus, ChevronRight, X, Check, Download, Camera, ShieldCheck, Bot, Play, Pause, RotateCcw, ScanLine, IndianRupee, PauseCircle, Timer, MessageSquare, ListChecks } from 'lucide-react';
import { CAMPAIGNS, CATS, SUBMISSIONS, BUDGET, REEL_PAYOUTS, photosOf } from '../lib/data';
import {
  Tap, Btn, IconBtn, Header, Big, Img, Avatar, List, Item, Count, Segment, Ring, DrawCheck, Glyph, IgGlyph,
  TabSpace, Pills, VTabs, VStage, VSheet, SwipeCard, spring, soft, useToast, Toast, haptic, Logo, useVivid, VE, VSHEET, Fill,
} from './ui';

const BTabs = TabSpace;
const pic = (c, i) => { const p = photosOf(c); return p[i % p.length]; };

export function BLogin({ ctx }) {
  const [as, setAs] = useState('Owner');
  return (
    <div className="screen">
      <div className="brand-hero">
        <div className="mosaic">{CAMPAIGNS.filter((c) => c.gallery.length).slice(0, 4).map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...soft, delay: i * 0.07 }}><Img src={c.cover} className="fill" /></motion.div>
        ))}</div>
        <div className="shade" /><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/hyperlocal-wordmark.png`} className="logo wordmark" alt="Hyper Local" />
      </div>
      <div className="col">
        <Big>For outlets</Big>
        <label className="bigfield"><input placeholder="Phone or email" defaultValue="owner@friday.cafe" /></label>
        <Segment opts={['Owner', 'Staff']} val={as} set={setAs} id="bl" />
        <Btn onClick={() => ctx.go(as === 'Staff' ? 'b_subs' : ctx.sc.firstBrand ? 'b_onboard' : 'b_home', true)}>Continue</Btn>
        <Tap className="link" onClick={() => ctx.go('b_wait')}>New outlet? Join the waitlist</Tap>
      </div>
    </div>
  );
}

// outlets not yet live in the area sign up here; the WLDD team calls them to onboard
export function BWait({ ctx }) {
  const [done, setDone] = useState(false);
  const [name, setName] = useState('');
  if (done) return (
    <div className="screen center">
      <div className="burst"><DrawCheck /></div>
      <Big sub="Nitya from WLDD will call you within 2 days to set up rewards and standees.">You’re #14 on the list</Big>
      <div className="dock-inline"><Btn onClick={() => ctx.go('b_login', true)}>Done</Btn></div>
    </div>
  );
  return (
    <div className="screen">
      <Header ctx={ctx} />
      <Big sub="Solo is live in Indiranagar. We add a few outlets each week.">Join the waitlist</Big>
      <label className="field"><input placeholder="Outlet name" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><input placeholder="Area" defaultValue="Indiranagar" /></label>
      <label className="field"><input placeholder="Phone" inputMode="numeric" defaultValue="98450 12345" /></label>
      <div className="cta-dock"><Btn dis={!name} onClick={() => setDone(true)}>Join</Btn></div>
    </div>
  );
}

export function BOnboard({ ctx }) {
  const F = ctx.camp;
  const [cat, setCat] = useState(F.type);
  return (
    <div className="screen">
      <Header ctx={ctx} />
      <Big>Your outlet</Big>
      <Tap as="div" className="cover-pick xs" scale={0.98} onClick={() => ctx.toast('Cover updated')}><Img src={F.cover} className="fill" /><div className="shade" /><span><Camera size={18} /></span></Tap>
      <label className="field"><Logo c={F} size={32} /><input defaultValue={`${F.name} ${F.by}`.trim()} /></label>
      <label className="field ig"><IgGlyph /><input defaultValue={F.handle} /></label>
      <Pills opts={CATS.filter((c) => c.id !== 'All')} val={cat} set={setCat} />
      {/* 2×2 so the whole setup fits above the Next dock without scrolling */}
      <List className="setup-grid">
        <Item className="setup-tile"><Glyph name="qr" size={26} fixed style={{ margin: -2 }} /><b>Standees</b><span>Booked</span></Item>
        <Item className="setup-tile"><ShieldCheck size={22} /><b>Staff training</b><span>1 hr</span></Item>
        <Item className="setup-tile"><Avatar name="Nitya" size={24} /><b>Nitya</b><span>Your POC</span></Item>
        <Item className="setup-tile" onClick={() => ctx.toast('Reel approvals go to the owner on WhatsApp')}><MessageSquare size={22} /><b>Reel approver</b><span>Owner</span></Item>
      </List>
      <div className="cta-dock"><Btn onClick={() => ctx.go('b_create')}>Next</Btn></div>
    </div>
  );
}

// Vivid: the line draws once in 700ms and its fill fades in under the tail of it (classic: 1.2s + a late fill)
const Spark = () => {
  const vivid = useVivid();
  const pts = [8, 14, 11, 20, 18, 26, 24, 34, 30, 41, 46, 52];
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * 300} ${60 - v}`).join(' ');
  return (
    <svg viewBox="0 0 300 64" className="spark" preserveAspectRatio="none">
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--text)', stopOpacity: 0.3 }} /><stop offset="1" style={{ stopColor: 'var(--text)', stopOpacity: 0 }} /></linearGradient></defs>
      <motion.path d={`${d} L300 64 L0 64 Z`} fill="url(#sg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={vivid ? { delay: 0.4, duration: 0.4, ease: VE } : { delay: 0.8, duration: 0.6 }} />
      <motion.path d={d} fill="none" style={{ stroke: 'var(--text)' }} strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={vivid ? { duration: 0.7, ease: VE, delay: 0.08 } : { duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.1 }} />
    </svg>
  );
};

export function BHome({ ctx }) {
  const F = ctx.camp;
  const vivid = useVivid();
  // Vivid: cards arrive with the page; numbers roll, the line draws and the meters fill once. No per-card parade.
  const arrive = (o) => (vivid ? { initial: false } : o);
  return (
    <div className="screen">
      {(() => {
        const top = (<>
      <div className="topbar">
        <span className="row-gap"><Logo c={F} size={38} /><b className="h3">{F.name}</b></span>
        <IconBtn icon={Bell} label="Alerts" onClick={() => ctx.go('b_subs', true)} />
      </div>
      <motion.div className="reach" {...arrive({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: soft })}>
        <small>Reach this fortnight</small>
        <h1 className="huge"><Count to={62} suffix="k" /></h1>
        <Spark />
      </motion.div>
      <div className="facts">
        <div><b><Count to={184} /></b><small>Scans</small></div>
        <div><b><Count to={33} /></b><small>Posts</small></div>
        <div><b><Count to={21} /></b><small>Redeemed</small></div>
      </div>
        </>);
        return vivid ? <><VStage>{top}</VStage><VSheet title="Needs you" /></> : top;
      })()}
      <AnimatePresence initial={false}>
        {ctx.sc.capHit && (
          <motion.div key="paused" className="banner" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={vivid ? { duration: 0.24, ease: VE } : soft}>
            <PauseCircle size={22} className="banner-ico" />
            <div><b>Offer paused</b><span>Budget cap of ₹{BUDGET.cap.toLocaleString('en-IN')} reached. Creators can’t join right now.</span></div>
            <Tap className="banner-btn" scale={0.92} onClick={() => { ctx.setSc({ capHit: false }); ctx.toast('Cap raised to ₹20,000 · offer live'); }}>Raise cap</Tap>
          </motion.div>
        )}
      </AnimatePresence>
      <Tap as="div" className="action-card" onClick={() => ctx.go('b_subs', true)} scale={0.97}>
        <span className="action-n"><Count to={6} dur={0.6} /></span>
        <div><b>Waiting for you</b><span><Timer size={12} style={{ verticalAlign: -2 }} /> Oldest 1h 42m · goes to WLDD at 2h</span></div>
        <ChevronRight size={22} />
      </Tap>
      <BudgetRow capHit={ctx.sc.capHit} />
      <List className="group">
        <Item className="grow" onClick={() => ctx.go('b_redeem')}><span className="ico-tile"><ScanLine size={20} /></span><b>Redeem at counter</b><ChevronRight size={18} className="muted" /></Item>
        <Item className="grow" onClick={() => ctx.go('b_payouts')}><span className="ico-tile"><IndianRupee size={20} /></span><b>Reel payouts</b><span className="status wait">{REEL_PAYOUTS.length} to OK</span></Item>
      </List>
      <div className="lrow">
        <span className="ico-tile"><Glyph name="verified" size={22} color="var(--text)" /></span>
        <div className="lrow-txt"><b>Solo Verified</b><div className="meter sm"><Fill pct={66} delay={0.3} /></div></div>
        <span className="muted">33/50</span>
      </div>
      <div className="hscroll camp-rail">
        {[[pic(F, 0), 'Opening month', 'Live', `${F.slots[0]}/${F.slots[1]}`], [pic(F, 1), 'Weekday 2×', 'Soon', 'Mon']].map(([s, t, st, m], i) => (
          <motion.div key={t} {...arrive({ initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, transition: { ...soft, delay: 0.2 + i * 0.06 } })}>
            <Tap as="div" className="camp-card" scale={0.97} onClick={() => ctx.go('b_report', true)}>
              <Img src={s} className="fill" /><div className="shade" />
              <span className={`status ${st === 'Live' ? 'live' : 'off'}`}>{st === 'Live' && <i className="pulse" />}{st}</span>
              <div><b>{t}</b><small>{m}</small></div>
            </Tap>
          </motion.div>
        ))}
        <Tap as="div" className="camp-card add" onClick={() => ctx.go('b_create')} scale={0.95}><Plus size={28} /></Tap>
      </div>
      <BTabs ctx={ctx} on="b_home" />
    </div>
  );
}

// spend against the cap, plus today's spend against the daily limit
function BudgetRow({ capHit }) {
  const spent = capHit ? BUDGET.cap : BUDGET.spent, pct = (spent / BUDGET.cap) * 100;
  return (
    <div className="budget">
      <div className="budget-top"><b>Budget</b><span><b>₹{spent.toLocaleString('en-IN')}</b> of ₹{BUDGET.cap.toLocaleString('en-IN')}</span></div>
      <div className={`meter ${capHit ? 'full' : ''}`}><Fill pct={pct} delay={0.2} /></div>
      <small>Today ₹{BUDGET.today.toLocaleString('en-IN')} of ₹{BUDGET.daily.toLocaleString('en-IN')} daily limit · pauses on its own at the cap</small>
    </div>
  );
}

function Stepper({ v, set, step = 5, min = 5, fmt = (x) => x }) {
  return (
    <div className="stepper">
      <Tap className="iconbtn" scale={0.85} onClick={() => set(Math.max(min, v - step))}><Minus size={18} /></Tap>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b key={v} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={spring}>{fmt(v)}</motion.b>
      </AnimatePresence>
      <Tap className="iconbtn" scale={0.85} onClick={() => set(v + step)}><Plus size={18} /></Tap>
    </div>
  );
}
const Switch = ({ on, set }) => (
  <Tap as="div" className={`switch ${on ? 'on' : ''}`} onClick={() => set(!on)} scale={0.92}>
    <motion.i initial={false} animate={{ x: on ? 20 : 0 }} transition={{ type: 'spring', stiffness: 700, damping: 36 }} />
  </Tap>
);

export function BCreate({ ctx }) {
  const [slots, setSlots] = useState(30);
  const [model, setModel] = useState('Barter');
  const [min, setMin] = useState('1k');
  const [weeks, setWeeks] = useState('2w');
  const [code, setCode] = useState(true);
  const [seed, setSeed] = useState(ctx.sc.tier === 'managed');
  const [cap, setCap] = useState(15);
  const [daily, setDaily] = useState('₹2k');
  return (
    <div className="screen">
      <Header ctx={ctx} title="New campaign" />
      <Tap as="div" className="cover-pick sm" scale={0.98} onClick={() => ctx.toast('Cover updated')}><Img src={pic(ctx.camp, 0)} className="fill" /><div className="shade" /><span><Camera size={18} /></span></Tap>
      <label className="field"><input defaultValue="Opening month" /></label>
      <div className="form-row"><b>Reward</b><Segment opts={['Barter', 'Discount', 'Credit']} val={model} set={setModel} id="rm" /></div>
      <label className="field"><Glyph name="gift" size={20} /><input defaultValue={model === 'Barter' ? ctx.camp.story : model === 'Discount' ? '20% off' : '₹200 credit'} key={model} /></label>
      <div className="form-row"><b>Creators</b><Stepper v={slots} set={setSlots} /></div>
      <div className="form-row"><b>Min followers</b><Segment opts={['500', '1k', '2k']} val={min} set={setMin} id="mf" /></div>
      <div className="form-row"><b>Runs</b><Segment opts={['1w', '2w', '4w']} val={weeks} set={setWeeks} id="wk" /></div>
      <div className="form-row"><b>Follower code</b><Switch on={code} set={setCode} /></div>
      <div className="form-row"><b>Seed creators</b><Switch on={seed} set={setSeed} /></div>
      <div className="form-row"><b>Budget cap</b><Stepper v={cap} set={setCap} fmt={(x) => `₹${x}k`} /></div>
      <div className="form-row"><b>Daily limit</b><Segment opts={['₹1k', '₹2k', 'None']} val={daily} set={setDaily} id="dl" /></div>
      <p className="hint left">The offer pauses on its own when the cap is spent, and for the day when the daily limit is.</p>
      <Tap as="div" className="lrow" scale={0.98} onClick={() => ctx.toast('Tag visible · logo in frame · 2 lines about you')}>
        <span className="ico-tile"><ListChecks size={20} /></span>
        <div className="lrow-txt"><b>Do’s and don’ts</b><span>Creators see these before they start</span></div>
        <span className="muted">3</span>
      </Tap>
      <div className="cta-dock"><Btn onClick={() => ctx.go('b_qr')}>Publish</Btn></div>
    </div>
  );
}

const QR = () => {
  // deterministic fake QR
  const N = 25, cells = [];
  let s = 7;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const finder = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const mid = x > 9 && x < 15 && y > 9 && y < 15;
    if (!finder(x, y) && !mid && rnd() > 0.52) cells.push([x, y]);
  }
  const F = ({ x, y }) => <g><rect x={x} y={y} width="7" height="7" rx="2" fill="#000" /><rect x={x + 1} y={y + 1} width="5" height="5" rx="1.5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" rx="1" fill="#000" /></g>;
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className="qr">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} rx="3" fill="#fff" />
      {cells.map(([x, y], i) => <motion.rect key={i} x={x + 0.1} y={y + 0.1} width="0.8" height="0.8" rx="0.25" fill="#000"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + (x + y) * 0.018 }} />)}
      <F x={0} y={0} /><F x={N - 7} y={0} /><F x={0} y={N - 7} />
      <rect x="10" y="10" width="5" height="5" rx="1.2" fill="#000" />
      <image href={`${process.env.NEXT_PUBLIC_BASE_PATH}/solo-lime.svg`} x="10.5" y="11.4" width="4" height="2.2" />
    </svg>
  );
};

export function BQR({ ctx }) {
  const [toast, show] = useToast();
  return (
    <div className="screen center">
      <div className="qr-wrap">
        <motion.div className="qr-glow" animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 3 }} />
        <motion.div initial={{ scale: 0.6, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ ...spring, damping: 16 }}><QR /></motion.div>
      </div>
      <Big sub="Live on the map">You’re live</Big>
      <div className="dock-inline two">
        <Btn kind="ghost" icon={Download} onClick={() => show('Standee PDF saved')}>Standee</Btn>
        <Btn onClick={() => ctx.go('b_home', true)}>Done</Btn>
      </div>
      <Toast msg={toast} />
    </div>
  );
}

// what the AI looked for in a story; failed checks pre-fill the "ask to redo" reasons
const checksFor = (s, c) => [
  { k: 'tag', t: `Tagged @${c.handle}`, ok: true },
  { k: 'product', t: 'Product in frame', ok: (s.ai ?? 100) >= 70 },
  { k: 'public', t: 'Public account', ok: true },
  { k: 'clear', t: 'Clear, not blurry', ok: (s.ai ?? 100) >= 60 },
];
const REDO_REASONS = [
  { k: 'product', t: 'Show the product' }, { k: 'tag', t: 'Tag the outlet' },
  { k: 'clear', t: 'Too dark or blurry' }, { k: 'time', t: 'Keep it up 24 hours' },
];
// reels are drafts: the outlet gives feedback instead of rejecting
const REEL_NOTES = [
  { k: 'hook', t: 'Product in the first 2 seconds' }, { k: 'logo', t: 'Keep the logo in the last shot' },
  { k: 'collab', t: 'Add the collab tag' }, { k: 'audio', t: 'Voice is hard to hear' },
];
const STORY_MS = 8000; // prototype clip length

export function BSubs({ ctx }) {
  const vivid = useVivid();
  const [tab, setTab] = useState('Stories');
  const [gone, setGone] = useState([]);
  const [watch, setWatch] = useState(null);   // submission open in the full viewer
  const [redo, setRedo] = useState(null);     // submission waiting for a redo reason
  const [last, setLast] = useState(null);     // last decision, undoable for a few seconds
  const host = useHost();
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(null), 5000); return () => clearTimeout(t); }, [last]);
  if (ctx.sc.tier === 'managed') return (
    <div className="screen center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, damping: 12 }}><Glyph name="verified" size={72} color="var(--text)" /></motion.div>
      <Big sub="14 approved today">WLDD handles this</Big>
      <BTabs ctx={ctx} on="b_subs" />
    </div>
  );
  const items = SUBMISSIONS.filter((s) => (tab === 'Stories' ? s.kind === 'Story' : s.kind === 'Reel') && !gone.includes(s.id));
  const approve = (s) => { setGone((g) => [...g, s.id]); setLast({ s, yes: true }); haptic(14); };
  const askRedo = (s) => { setGone((g) => [...g, s.id]); setRedo(s); };
  const restore = (s) => setGone((g) => g.filter((id) => id !== s.id));
  const decide = (s, yes) => (yes ? approve(s) : askRedo(s));
  const sendBack = (s, why) => { setRedo(null); setLast({ s, yes: false, why }); haptic(10); };
  const undo = () => { if (!last) return; restore(last.s); setLast(null); };
  return (
    <>
      <div className="screen">
        <div className="topbar"><h1 className="h1">Approve</h1><span className="chip"><Timer size={13} /> 2h to act</span></div>
        {!vivid && <Segment opts={['Stories', 'Reels']} val={tab} set={setTab} id="subseg" />}
        {(() => { const deck = (
        <div className="deck">
          <AnimatePresence>
            {items.length === 0 && (
              <motion.div key="empty" className="deck-empty" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...soft, delay: 0.2 }}>
                <DrawCheck size={80} /><h2>All clear</h2>
              </motion.div>
            )}
          </AnimatePresence>
          {items.slice(0, 2).reverse().map((s, i, arr) => {
            const top = i === arr.length - 1;
            return (
              <SwipeCard key={s.id} top={top} z={i + 1} onDecide={(yes) => decide(s, yes)} onOpen={() => setWatch(s)}>
                {(fling) => (
                  <>
                    <Img src={pic(ctx.camp, s.shot)} className={`fill ${top ? 'kb' : ''}`} /><div className="shade" />
                    {/* plays like a story: progress bar across the top, tap anywhere to watch it full screen */}
                    <div className="story-bar"><i className={top ? 'run' : ''} style={{ '--ms': `${STORY_MS}ms` }} /></div>
                    <span className="watch-pill"><Play size={12} fill="currentColor" /> Tap to watch</span>
                    {s.ai && <span className="ai"><Ring v={s.ai} max={100} size={30} stroke={3} /><b>{s.ai}%</b></span>}
                    <div className="swipe-meta">
                      <Avatar name={s.name} size={40} ring />
                      <div><b>@{s.handle}</b><small>{s.followers} · {s.kind}</small></div>
                    </div>
                    {top && (
                      <div className="swipe-actions" onPointerDown={(e) => e.stopPropagation()}>
                        <Tap className="round no" scale={0.85} onClick={() => fling(-1)} aria-label="Ask to redo"><RotateCcw size={24} strokeWidth={2.4} /></Tap>
                        <Tap className="round yes" scale={0.85} onClick={() => fling(1)} aria-label="Approve"><Check size={28} strokeWidth={3} /></Tap>
                      </div>
                    )}
                  </>
                )}
              </SwipeCard>
            );
          })}
        </div>);
        // Vivid: stories (pink, social) and reels (violet) as folder tabs; the deck sits in the open tab's panel
        return vivid ? (
          <VTabs grow val={tab} set={setTab} tabs={[{ id: 'Stories', label: 'Stories', icon: 'story', hue: 'pink' }, { id: 'Reels', label: 'Reels', icon: 'reel', hue: 'violet' }]}>{deck}</VTabs>
        ) : deck; })()}
        <BTabs ctx={ctx} on="b_subs" />
      </div>
      {host && createPortal(
        <>
          <AnimatePresence>{watch && <StoryViewer key="v" s={watch} c={ctx.camp}
            onClose={() => setWatch(null)}
            onApprove={() => { const s = watch; setWatch(null); approve(s); }}
            onRedo={() => { const s = watch; setWatch(null); askRedo(s); }} />}</AnimatePresence>
          <AnimatePresence>{redo && <RedoSheet key="r" s={redo} c={ctx.camp}
            onCancel={() => { restore(redo); setRedo(null); }} onSend={(why) => sendBack(redo, why)} />}</AnimatePresence>
          <AnimatePresence>{last && (
            <motion.div key={`${last.s.id}-${last.yes}`} className="undo-bar" initial={{ y: 24, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, transition: { duration: 0.18 } }} transition={spring}>
              <span>{last.yes ? <Check size={16} strokeWidth={3} /> : <RotateCcw size={15} />}</span>
              <p>{last.yes
                ? <>Approved <b>@{last.s.handle}</b> · {last.s.kind === 'Reel' ? 'they can go live' : 'reward sent'}</>
                : last.s.kind === 'Reel' ? <>Sent feedback to <b>@{last.s.handle}</b></> : <>Asked <b>@{last.s.handle}</b> to redo</>}</p>
              <Tap as="button" className="undo-btn" scale={0.9} onClick={undo}>Undo</Tap>
              <i className="undo-timer" />
            </motion.div>
          )}</AnimatePresence>
        </>, host)}
    </>
  );
}

// portal target: the phone screen, so overlays cover the status-bar area and the tab menu like a real app sheet
function useHost() {
  const [el, setEl] = useState(null);
  useEffect(() => { setEl(document.querySelector('.device-screen')); }, []);
  return el;
}

// full-screen story viewer: plays the clip (hold to pause), shows what the AI checked, decide from here
function StoryViewer({ s, c, onClose, onApprove, onRedo }) {
  const [held, setHeld] = useState(false);
  const checks = checksFor(s, c);
  return (
    <motion.div className="viewer" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}>
      <div className={`viewer-media ${held ? 'held' : ''}`} onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerLeave={() => setHeld(false)}>
        <Img src={pic(c, s.shot)} className="fill kb" /><div className="shade" />
        <div className="story-bar big"><i className="run once" style={{ '--ms': `${STORY_MS}ms` }} /></div>
        <div className="viewer-head">
          <Avatar name={s.name} size={34} ring />
          <div><b>@{s.handle}</b><small>{s.followers} followers · {s.kind} · 2h ago</small></div>
          <Tap as="button" className="viewer-x" scale={0.88} onClick={onClose} aria-label="Close"><X size={22} /></Tap>
        </div>
        <AnimatePresence>{held && <motion.span className="viewer-paused" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><Pause size={26} fill="currentColor" /></motion.span>}</AnimatePresence>
      </div>
      <motion.div className="viewer-panel" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...soft, delay: 0.08 }}>
        <div className="viewer-checks">
          {s.ai && <span className="ai-score"><Ring v={s.ai} max={100} size={26} stroke={3} /><b>{s.ai}% match</b></span>}
          {checks.map((k) => <span key={k.k} className={`aic ${k.ok ? 'ok' : 'bad'}`}>{k.ok ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}{k.t}</span>)}
        </div>
        <div className="viewer-actions">
          <Btn kind="ghost" icon={s.kind === 'Reel' ? MessageSquare : RotateCcw} onClick={onRedo}>{s.kind === 'Reel' ? 'Feedback' : 'Ask to redo'}</Btn>
          <Btn icon={Check} onClick={onApprove}>Approve</Btn>
        </div>
      </motion.div>
    </motion.div>
  );
}

// "ask to redo": pick what to fix; failed AI checks come pre-selected. The creator gets this note and can resubmit.
function RedoSheet({ s, c, onCancel, onSend }) {
  const vivid = useVivid();
  const reel = s.kind === 'Reel';
  const failed = checksFor(s, c).filter((k) => !k.ok).map((k) => k.k);
  const [why, setWhy] = useState(reel ? ['hook'] : failed.length ? failed : ['product']);
  const [note, setNote] = useState('');
  const reasons = reel ? REEL_NOTES : REDO_REASONS;
  const flip = (k) => setWhy((w) => (w.includes(k) ? w.filter((x) => x !== k) : [...w, k]));
  return (
    <>
      {/* Vivid: rises on the iOS sheet curve (420ms), leaves quicker (260ms); the scrim fades with it */}
      <motion.div className="sheet-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: vivid ? { duration: 0.42, ease: VSHEET } : undefined }}
        exit={{ opacity: 0, transition: vivid ? { duration: 0.26, ease: VE } : undefined }} onClick={onCancel} />
      <motion.div className="redo-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: { duration: 0.26, ease: [0.4, 0, 1, 1] } }}
        transition={vivid ? { duration: 0.42, ease: VSHEET } : { type: 'spring', stiffness: 380, damping: 36 }}>
        <i className="grab" />
        <div className="redo-head">
          <Avatar name={s.name} size={40} />
          <div>{reel
            ? <><h3>Feedback for @{s.handle}</h3><p>They’ll fix the draft and send it back. It doesn’t go live until you approve.</p></>
            : <><h3>Ask @{s.handle} to redo</h3><p>They’ll get your note and can post again. The slot stays held.</p></>}</div>
        </div>
        <div className="redo-reasons">
          {reasons.map((r) => (
            <Tap key={r.k} as="button" scale={0.95} className={`reason ${why.includes(r.k) ? 'on' : ''}`} onClick={() => flip(r.k)}>
              <span className="reason-box">{why.includes(r.k) && <Check size={13} strokeWidth={3.2} />}</span>{r.t}
            </Tap>
          ))}
        </div>
        {reel && <textarea className="redo-note" placeholder="Anything else? e.g. love the vibe, just make the coffee the hero" value={note} onChange={(e) => setNote(e.target.value)} />}
        <div className="viewer-actions">
          <Btn kind="ghost" onClick={onCancel}>Cancel</Btn>
          <Btn dis={!why.length && !note} onClick={() => onSend(why)}>{reel ? 'Send feedback' : 'Send note'}</Btn>
        </div>
      </motion.div>
    </>
  );
}

/* staff at the counter: scan or type the creator's reward code; every redemption also counts a visit */
export function BRedeem({ ctx }) {
  const c = ctx.camp;
  const [code, setCode] = useState('');
  const [step, setStep] = useState(0); // 0 enter · 1 found · 2 redeemed
  if (step === 2) return (
    <div className="screen center">
      <div className="burst"><DrawCheck /></div>
      <Big sub="Visit logged for your footfall report">Redeemed</Big>
      <div className="dock-inline two">
        <Btn kind="ghost" onClick={() => ctx.go('b_home', true)}>Done</Btn>
        <Btn icon={ScanLine} onClick={() => { setCode(''); setStep(0); }}>Next</Btn>
      </div>
    </div>
  );
  return (
    <div className="screen">
      <Header ctx={ctx} title="Redeem" />
      {step === 0 ? (
        <>
          <Big sub="Scan the code on the creator’s phone, or type it">Reward code</Big>
          <Tap as="div" className="scanbox" scale={0.98} onClick={() => { setCode('SOLO-7Q2K'); setStep(1); haptic(20); }}>
            <ScanLine size={40} strokeWidth={1.5} /><b>Tap to scan</b>
          </Tap>
          <label className="bigfield"><input placeholder="SOLO-XXXX" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></label>
          <div className="cta-dock"><Btn dis={code.length < 6} onClick={() => setStep(1)}>Check code</Btn></div>
        </>
      ) : (
        <>
          <motion.div className="redeem-card" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
            <Avatar name="Priya" size={56} ring />
            <h2>@priya.eats</h2>
            <span className="status ok"><Check size={12} strokeWidth={3} /> Story approved 2h ago</span>
            <div className="redeem-reward"><Glyph name="gift" size={22} /><b>{c.story}</b></div>
            <code>{code || 'SOLO-7Q2K'}</code>
          </motion.div>
          <div className="cta-dock two">
            <Btn kind="ghost" onClick={() => setStep(0)}>Back</Btn>
            <Btn hue="sun" onClick={() => { haptic(20); setStep(2); }}>Mark redeemed</Btn>
          </div>
        </>
      )}
    </div>
  );
}

/* reels pay on views locked at day 7; the outlet OKs each payout before WLDD releases it */
export function BPayouts({ ctx }) {
  const [ok, setOk] = useState([]);
  const all = REEL_PAYOUTS.every((r) => ok.includes(r.id));
  return (
    <div className="screen">
      <Header ctx={ctx} title="Reel payouts" />
      <Big sub="Views locked on day 7. Approve and WLDD pays the creator.">2 to approve</Big>
      <List className="stack" gap={10}>
        {REEL_PAYOUTS.map((r) => {
          const on = ok.includes(r.id);
          return (
            <Item key={r.id} className="card-row">
              <Avatar name={r.name} size={48} />
              <div className="lrow-txt"><b>@{r.handle}</b><span>{r.views.toLocaleString('en-IN')} views · {r.amount}</span></div>
              {/* the same pill turns into the confirmation: colour crossfades, the tick materialises (Vivid: .v-swap) */}
              <Tap className={`status ${on ? 'ok' : 'wait'} as-btn`} scale={0.92} onClick={() => !on && setOk((o) => [...o, r.id])}>
                {on ? <><Check size={12} strokeWidth={3} className="v-swap" /> <span className="v-fade">Approved</span></> : 'Approve'}
              </Tap>
            </Item>
          );
        })}
      </List>
      <div className="cta-dock"><Btn hue="lime" dis={all} onClick={() => { setOk(REEL_PAYOUTS.map((r) => r.id)); ctx.toast('₹1,100 sent to WLDD for payout'); }}>{all ? 'All approved' : 'Approve all · ₹1,100'}</Btn></div>
    </div>
  );
}

export function BReport({ ctx }) {
  const funnel = [['Scans', 184], ['Eligible', 71], ['Submitted', 40], ['Approved', 33]];
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Report</h1><IconBtn icon={Download} label="Download" onClick={() => ctx.toast('Report saved')} /></div>
      <div className="funnel">
        {funnel.map(([l, v], i) => (
          <div key={l} className="fbar">
            <motion.i initial={{ width: 0 }} animate={{ width: `${(v / 184) * 100}%` }} transition={{ ...soft, delay: 0.1 + i * 0.08 }} />
            <span>{l}</span><b><Count to={v} /></b>
          </div>
        ))}
      </div>
      <div className="facts">
        <div><b>₹0.21</b><small>Per view</small></div>
        <div><b><Count to={21} /></b><small>Redeemed</small></div>
        <div><b><Count to={9} /></b><small>Repeat</small></div>
      </div>
      <BudgetRow capHit={ctx.sc.capHit} />
      <div className="lrow">
        <span className="ico-tile"><Glyph name="trophy" size={22} color="var(--text)" /></span>
        <div className="lrow-txt"><b>Instant discount</b><span>Best reward</span></div>
      </div>
      <b className="h3">Top creators</b>
      <List className="stack" gap={4}>
        {[['Raj', 'raj.fits', '21.4k views'], ['Priya', 'priya.eats', '3 stories · 2 visits'], ['Meera', 'meera.k', '8.2k views']].map(([n, h, t]) => (
          <Item key={h} className="lrow"><Avatar name={n} size={40} /><div className="lrow-txt"><b>@{h}</b><span>{t}</span></div></Item>
        ))}
      </List>
      <BTabs ctx={ctx} on="b_report" />
    </div>
  );
}

export function BPlan({ ctx }) {
  const [toast, show] = useToast();
  const tiers = [
    { k: 'self-serve', t: 'Self-serve', d: 'Your staff approve', p: 'Platform fee' },
    { k: 'managed', t: 'Managed', d: 'We run everything', p: 'Platform + mgmt' },
  ];
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Plan</h1></div>
      <div className="free">
        <Ring v={2} max={3} size={64} stroke={6} />
        <div><b>2 months free</b><span>left</span></div>
      </div>
      <div className="stack" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tiers.map((t) => {
          const on = ctx.sc.tier === t.k;
          return (
            <Tap as="div" key={t.k} className={`tier ${on ? 'on' : ''}`} onClick={() => ctx.setSc({ tier: t.k })} scale={0.97}>
              <div><b>{t.t}</b><span>{t.d}</span></div>
              <small>{t.p}</small>
              <span className={`radio ${on ? 'on' : ''}`}><motion.i initial={false} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 26 }} /></span>
            </Tap>
          );
        })}
      </div>
      <p className="hint">₹6K base + ₹75 / story + 15% of reel payouts</p>
      <div className="dock-inline"><Btn onClick={() => show('Plan saved')}>Confirm</Btn></div>
      <Toast msg={toast} />
      <BTabs ctx={ctx} on="b_plan" />
    </div>
  );
}
