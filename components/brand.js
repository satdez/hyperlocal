'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Plus, Minus, ChevronRight, X, Check, Download, Camera, ShieldCheck, Bot } from 'lucide-react';
import { CAMPAIGNS, SUBMISSIONS, photosOf } from '../lib/data';
import {
  Tap, Btn, IconBtn, Header, Big, Img, Avatar, List, Item, Count, Segment, Ring, DrawCheck, Glyph, IgGlyph,
  TabSpace, Pills, SwipeCard, spring, soft, useToast, Toast, haptic, Logo,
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
        <div className="shade" /><img src="/solo-lime.svg" className="logo lg" alt="Solo" />
      </div>
      <div className="col">
        <Big>For outlets</Big>
        <label className="bigfield"><input placeholder="Phone or email" defaultValue="owner@friday.cafe" /></label>
        <Segment opts={['Owner', 'Staff']} val={as} set={setAs} id="bl" />
        <Btn onClick={() => ctx.go(as === 'Staff' ? 'b_subs' : ctx.sc.firstBrand ? 'b_onboard' : 'b_home', true)}>Continue</Btn>
      </div>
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
      <Tap as="div" className="cover-pick" scale={0.98} onClick={() => ctx.toast('Cover updated')}><Img src={F.cover} className="fill" /><div className="shade" /><span><Camera size={18} /></span></Tap>
      <label className="field"><Logo c={F} size={32} /><input defaultValue={`${F.name} ${F.by}`.trim()} /></label>
      <label className="field ig"><IgGlyph /><input defaultValue={F.handle} /></label>
      <Pills opts={[{ id: 'Cafe', icon: 'cafe' }, { id: 'Salon', icon: 'salon' }, { id: 'Game zone', icon: 'gamezone' }]} val={cat} set={setCat} />
      <List className="group">
        <Item className="grow"><span className="ico-tile"><Glyph name="qr" size={20} /></span><b>Standees</b><span className="status ok">Booked</span></Item>
        <Item className="grow"><span className="ico-tile"><ShieldCheck size={20} /></span><b>Staff training</b><span className="muted">1 hr</span></Item>
        <Item className="grow"><Avatar name="Nitya" size={34} /><b>Nitya</b><span className="muted">Your POC</span></Item>
      </List>
      <div className="cta-dock"><Btn onClick={() => ctx.go('b_create')}>Next</Btn></div>
    </div>
  );
}

const Spark = () => {
  const pts = [8, 14, 11, 20, 18, 26, 24, 34, 30, 41, 46, 52];
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * 300} ${60 - v}`).join(' ');
  return (
    <svg viewBox="0 0 300 64" className="spark" preserveAspectRatio="none">
      <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".35" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient></defs>
      <motion.path d={`${d} L300 64 L0 64 Z`} fill="url(#sg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.6 }} />
      <motion.path d={d} fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.1 }} />
    </svg>
  );
};

export function BHome({ ctx }) {
  const F = ctx.camp;
  return (
    <div className="screen">
      <div className="topbar">
        <span className="row-gap"><Logo c={F} size={38} /><b className="h3">{F.name}</b></span>
        <IconBtn icon={Bell} label="Alerts" onClick={() => ctx.go('b_subs', true)} />
      </div>
      <motion.div className="reach" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <small>Reach this fortnight</small>
        <h1 className="huge"><Count to={62} suffix="k" /></h1>
        <Spark />
      </motion.div>
      <div className="facts">
        <div><b><Count to={184} /></b><small>Scans</small></div>
        <div><b><Count to={33} /></b><small>Posts</small></div>
        <div><b><Count to={21} /></b><small>Redeemed</small></div>
      </div>
      <Tap as="div" className="action-card" onClick={() => ctx.go('b_subs', true)} scale={0.97}>
        <span className="action-n"><Count to={6} dur={0.6} /></span>
        <div><b>Waiting for you</b><span>~10 sec each</span></div>
        <ChevronRight size={22} />
      </Tap>
      <div className="lrow">
        <span className="ico-tile"><Glyph name="verified" size={22} color="var(--text)" /></span>
        <div className="lrow-txt"><b>Solo Verified</b><div className="meter sm"><motion.i initial={{ width: 0 }} animate={{ width: '66%' }} transition={{ ...soft, delay: 0.3 }} /></div></div>
        <span className="muted">33/50</span>
      </div>
      <div className="hscroll camp-rail">
        {[[pic(F, 0), 'Opening month', 'Live', `${F.slots[0]}/${F.slots[1]}`], [pic(F, 1), 'Weekday 2×', 'Soon', 'Mon']].map(([s, t, st, m], i) => (
          <motion.div key={t} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ ...soft, delay: 0.2 + i * 0.06 }}>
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

function Stepper({ v, set, step = 5, min = 5 }) {
  return (
    <div className="stepper">
      <Tap className="iconbtn" scale={0.85} onClick={() => set(Math.max(min, v - step))}><Minus size={18} /></Tap>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b key={v} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={spring}>{v}</motion.b>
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
      <image href="/solo-lime.svg" x="10.5" y="11.4" width="4" height="2.2" />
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

export function BSubs({ ctx }) {
  const [tab, setTab] = useState('Stories');
  const [gone, setGone] = useState([]);
  const [toast, show] = useToast();
  if (ctx.sc.tier === 'managed') return (
    <div className="screen center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, damping: 12 }}><Glyph name="verified" size={72} color="var(--text)" /></motion.div>
      <Big sub="14 approved today">WLDD handles this</Big>
      <BTabs ctx={ctx} on="b_subs" />
    </div>
  );
  const items = SUBMISSIONS.filter((s) => (tab === 'Stories' ? s.kind === 'Story' : s.kind === 'Reel') && !gone.includes(s.id));
  const decide = (s, yes) => { setGone((g) => [...g, s.id]); show(yes ? 'Approved · reward sent' : 'Sent back'); };
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Approve</h1><span className="chip"><Bot size={13} /> AI sorted</span></div>
      <Segment opts={['Stories', 'Reels']} val={tab} set={setTab} id="subseg" />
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
            <SwipeCard key={s.id} top={top} z={i + 1} onDecide={(yes) => decide(s, yes)}>
              {(fling) => (
                <>
                  <Img src={pic(ctx.camp, s.shot)} className="fill" /><div className="shade" />
                  {s.ai && <span className="ai"><Ring v={s.ai} max={100} size={30} stroke={3} /><b>{s.ai}%</b></span>}
                  <div className="swipe-meta">
                    <Avatar name={s.name} size={40} ring />
                    <div><b>@{s.handle}</b><small>{s.followers} · {s.kind}</small></div>
                  </div>
                  {top && (
                    <div className="swipe-actions">
                      <Tap className="round no" scale={0.85} onClick={() => fling(-1)} aria-label="Reject"><X size={26} strokeWidth={2.6} /></Tap>
                      <Tap className="round yes" scale={0.85} onClick={() => fling(1)} aria-label="Approve"><Check size={28} strokeWidth={3} /></Tap>
                    </div>
                  )}
                </>
              )}
            </SwipeCard>
          );
        })}
      </div>
      <Toast msg={toast} />
      <BTabs ctx={ctx} on="b_subs" />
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
      <div className="lrow">
        <span className="ico-tile"><Glyph name="trophy" size={22} color="var(--text)" /></span>
        <div className="lrow-txt"><b>Instant discount</b><span>Best reward</span></div>
      </div>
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
