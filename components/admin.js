'use client';
import { useRef, useState } from 'react';
import { motion, animate, useMotionValue, useTransform } from 'motion/react';
import { IndianRupee, ChevronDown, Check, X, ArrowUpRight } from 'lucide-react';
import { CAMPAIGNS, SUBMISSIONS, PEOPLE, FRAUD, photosOf } from '../lib/data';
import { Tap, Btn, IconBtn, Img, Avatar, List, Item, Count, Ring, Glyph, TabSpace, spring, soft, useToast, Toast, haptic, Logo, useVivid, VStage, VSheet } from './ui';

const byId = (id) => CAMPAIGNS.find((c) => c.id === id);

const ATabs = TabSpace;

export function AHome({ ctx }) {
  return (
    <div className="screen">
      <div className="topbar">
        <Tap className="area sm" scale={0.97} onClick={() => ctx.toast('Pilot runs in Indiranagar only')}><h1 className="h1">Indiranagar</h1><ChevronDown size={20} /></Tap>
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/hl-mark.png`} alt="Hyper Local" className="logo hl-mark" />
      </div>
      <div className="grid2">
        {[['Outlets', 4], ['Creators', 470], ['Scan → post', 22, '%'], ['In queue', 17]].map(([l, v, s], i) => (
          <motion.div key={l} className="tile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: i * 0.05 }}>
            <b><Count to={v} suffix={s || ''} /></b><small>{l}</small>
          </motion.div>
        ))}
      </div>
      <List className="stack" gap={8}>
        {CAMPAIGNS.map((c) => (
          <Item key={c.id} className="lrow" onClick={() => ctx.go('a_queue', true)}>
            <Logo c={c} size={52} />
            <div className="lrow-txt"><b>{c.name}</b><span>{c.subs} posts</span></div>
            <span className={`status ${c.id === 'friday' ? 'live' : 'off'}`}>{c.id === 'friday' ? 'Managed' : 'Self-serve'}</span>
          </Item>
        ))}
      </List>
      <Tap as="div" className="area-page" scale={0.98} onClick={() => ctx.go('a_pod', true)}>
        <div className="collage">{[byId('glens').gallery[1], byId('locobear').gallery[0], byId('smoor').gallery[0]].map((s) => <img key={s} src={s} alt="" />)}</div>
        <div><b>@IndiranagarEats</b><span>Pick reposts</span></div><ArrowUpRight size={18} />
      </Tap>
      <ATabs ctx={ctx} on="a_home" />
    </div>
  );
}

export function AQueue({ ctx }) {
  const s = SUBMISSIONS[1];
  const [done, setDone] = useState(null);
  const checks = [['Eligible & public', 1], ['Not a repost', 1], ['Outlet tagged', 1], ['Logo / product clear', 0], ['Has caption', 1]];
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Queue</h1><span className="chip">17</span></div>
      <motion.div className="qcard" animate={done ? { opacity: 0.45, scale: 0.98 } : {}} transition={soft}>
        <div className="qshot"><Img src={photosOf(byId('glens'))[s.shot]} className="fill" /><div className="shade" />
          <span className="ai"><Ring v={s.ai} max={100} size={30} stroke={3} /><b>{s.ai}%</b></span>
          <div className="swipe-meta"><Avatar name={s.name} size={34} ring /><div><b>@{s.handle}</b><small>Glen’s Bakehouse · Story</small></div></div>
        </div>
        <List className="aichecks">
          {checks.map(([t, ok]) => (
            <Item key={t} className={`aic ${ok ? 'ok' : 'bad'}`}>{ok ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}<span>{t}</span></Item>
          ))}
        </List>
        {done ? <p className="center-txt">{done}</p> : (
          <div className="two-btn">
            <Btn kind="ghost" onClick={() => setDone('Rejected')}>Reject</Btn>
            <Btn onClick={() => setDone('Approved')}>Approve</Btn>
          </div>
        )}
      </motion.div>
      <List className="stack" gap={8}>
        {[[PEOPLE[2], '@meera.k', 'Spot-check', '91%'], [PEOPLE[3], '@raj.fits', 'Reel', 'Human']].map(([a, h, t, r]) => (
          <Item key={h} className="lrow" onClick={() => ctx.toast(`${h}: ${t}`)}><Avatar name={a} size={40} /><div className="lrow-txt"><b>{h}</b><span>{t}</span></div><span className="muted">{r}</span></Item>
        ))}
      </List>
      <ATabs ctx={ctx} on="a_queue" />
    </div>
  );
}

export function AEsc({ ctx }) {
  const [toast, show] = useToast();
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Alerts</h1></div>
      <motion.div className="esc" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <Logo c={byId('locobear')} size={56} />
        <div className="lrow-txt"><b>Loco Bear</b><span>4 stories · no action in 2h 30m</span><small className="esc-why">Reminded on WhatsApp and email at 1h</small></div>
        <motion.i className="pulse red" />
      </motion.div>
      <div className="two-btn">
        <Btn kind="ghost" onClick={() => show('Nudge sent')}>Nudge</Btn>
        <Btn onClick={() => show('Desk took over')}>Take over</Btn>
      </div>
      <b className="h3">Fraud flags</b>
      <List className="stack" gap={8}>
        {FRAUD.map((f) => (
          <Item key={f.handle} className="lrow">
            <Avatar name={f.name} size={40} /><div className="lrow-txt"><b>@{f.handle}</b><span>{f.why}</span></div>
            <Tap className="status warn as-btn" scale={0.92} onClick={() => show(`Payout held for @${f.handle}`)}>Hold payout</Tap>
          </Item>
        ))}
      </List>
      <b className="h3">Strikes</b>
      <List className="stack" gap={8}>
        {[[PEOPLE[4], '@quickpost99', 2], [PEOPLE[5], '@foodie.blr', 1]].map(([a, h, n]) => (
          <Item key={h} className="lrow" onClick={() => ctx.toast(`${h}: ${n} strike${n > 1 ? 's' : ''}`)}>
            <Avatar name={a} size={40} /><div className="lrow-txt"><b>{h}</b><span>Deleted early</span></div>
            <span className="strikes">{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''} />)}</span>
          </Item>
        ))}
      </List>
      <Toast msg={toast} />
      <ATabs ctx={ctx} on="a_esc" />
    </div>
  );
}

export function APod({ ctx }) {
  return (
    <div className="screen">
      <div className="topbar"><h1 className="h1">Pods</h1></div>
      <motion.div className="pod" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <div className="pod-brands"><span className="logo-tile lit"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/brands/lit/logo.png`} alt="LIT School" /></span><i>×</i><Logo c={byId('friday')} size={44} /></div>
        <h2>LIT School × Friday</h2>
        <div className="faces">{PEOPLE.slice(0, 5).map((p, i) => <motion.span key={p} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ ...soft, delay: 0.1 + i * 0.05 }}><Avatar name={p} size={34} /></motion.span>)}<span>+40</span></div>
        <div className="pod-n"><h1 className="huge"><Count to={38} /></h1><span>/ 45</span></div>
        <div className="meter"><motion.i initial={{ width: 0 }} animate={{ width: `${(38 / 45) * 100}%` }} transition={{ ...soft, delay: 0.3 }} /></div>
        <div className="weeks"><span><b>30</b> week 1</span><span><b>15</b> week 2</span></div>
      </motion.div>
      <div className="vs">
        {[['QR', 62], ['Seeded', 38]].map(([l, v], i) => (
          <div key={l}><small>{l}</small><div className="vbar"><motion.i initial={{ height: 0 }} animate={{ height: `${v}%` }} transition={{ ...soft, delay: 0.3 + i * 0.1 }} /></div><b>{v}%</b></div>
        ))}
      </div>
      <ATabs ctx={ctx} on="a_pod" />
    </div>
  );
}

function HoldButton({ children, onDone }) {
  const p = useMotionValue(0);
  const w = useTransform(p, (v) => `${v * 100}%`);
  const ctl = useRef();
  const [ok, setOk] = useState(false);
  const start = () => { if (ok) return; haptic(); ctl.current = animate(p, 1, { duration: 1.1, ease: 'linear', onComplete: () => { setOk(true); haptic(30); onDone(); } }); };
  const stop = () => { if (ok) return; ctl.current?.stop(); animate(p, 0, spring); };
  return (
    <motion.button className="btn primary hold" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} whileTap={{ scale: 0.97 }}>
      <motion.i style={{ width: w }} />
      <span>{ok ? 'Released' : children}</span>
    </motion.button>
  );
}

export function APay({ ctx }) {
  const [toast, show] = useToast();
  const vivid = useVivid();
  return (
    <div className="screen">
      {vivid ? (<>
        <VStage guilloche>
          <div className="topbar"><h1 className="h1">Pay</h1></div>
          <div className="hl-stage-body">
            <div className="hl-stage-label">Reel payouts due</div>
            <div className="v-display hl-stage-big metal-text"><Count to={8400} prefix="₹" /></div>
            <div className="hl-stage-sub">3 creators · <b>locked on day 7</b></div>
            <div className="hl-hold"><HoldButton onDone={() => show('₹8,400 sent via UPI')}>Hold to release</HoldButton></div>
          </div>
        </VStage>
        <VSheet title="This month" />
      </>) : <>
      <div className="topbar"><h1 className="h1">Pay</h1></div>
      <motion.div className="balance" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <div className="glow" />
        <small>Reel payouts due</small>
        <h1 className="huge"><Count to={8400} prefix="₹" /></h1>
        <HoldButton onDone={() => show('₹8,400 sent via UPI')}>Hold to release</HoldButton>
      </motion.div></>}
      <div className="facts">
        <div><b><Count to={96} /></b><small>Credits</small></div>
        <div><b className="lime"><Count to={1240} /></b><small>Coins</small></div>
        <div><b><Count to={3} /></b><small>In trial</small></div>
      </div>
      <div className="lrow">
        <span className="ico-tile"><IndianRupee size={20} /></span>
        <div className="lrow-txt"><b>Billing this month</b><span>1 outlet</span></div>
        <b>₹24,750</b>
      </div>
      <Toast msg={toast} />
      <ATabs ctx={ctx} on="a_pay" />
    </div>
  );
}
