'use client';
// Solo's own tab-bar icon set (24×24 grid, 1.8 stroke, rounded joins).
// Each icon has an idle outline and an active solid; the TabIcon morphs between them.
import { motion } from 'motion/react';

const HOLE = 'var(--hole)'; // detail cut into solid icons: matches the tab bar in either theme
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
const F = { fill: 'currentColor' };
const D = { fill: 'none', style: { stroke: HOLE }, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ICONS = {
  /* ---------- creator ---------- */
  explore: {
    line: <><circle cx="12" cy="12" r="9" {...S} /><path d="M15.6 8.4 13.3 13.3 8.4 15.6 10.7 10.7Z" {...S} /></>,
    solid: <><circle cx="12" cy="12" r="9.9" {...F} /><path d="M15.6 8.4 13.3 13.3 8.4 15.6 10.7 10.7Z" style={{ fill: HOLE, stroke: HOLE }} strokeWidth="1.2" strokeLinejoin="round" /></>,
  },
  mine: {
    line: <><rect x="3.8" y="7.6" width="16.4" height="12.6" rx="3.6" {...S} /><path d="M7.4 4.2h9.2" {...S} /></>,
    solid: <><rect x="2.9" y="6.7" width="18.2" height="14.4" rx="4.4" {...F} /><rect x="6.4" y="3" width="11.2" height="2.4" rx="1.2" {...F} /><path d="M7.5 14h5" {...D} /></>,
  },
  wallet: {
    line: <><rect x="3" y="6.2" width="18" height="13.8" rx="4" {...S} /><path d="M6 6.2 15.4 3.6a1.6 1.6 0 0 1 2 1.2l.3 1.4" {...S} /><path d="M21 11.2h-3.6a1.9 1.9 0 0 0 0 3.8H21" {...S} /></>,
    solid: <><rect x="2.1" y="5.3" width="19.8" height="15.6" rx="4.6" {...F} /><path d="M5.2 5.4 15.2 2.7a1.7 1.7 0 0 1 2.1 1.2l.4 1.5Z" {...F} /><circle cx="17.2" cy="13.1" r="1.25" style={{ fill: HOLE }} /></>,
  },
  you: {
    line: <><circle cx="12" cy="8" r="3.8" {...S} /><path d="M4.6 20.3c.9-3.6 3.9-5.8 7.4-5.8s6.5 2.2 7.4 5.8" {...S} /></>,
    solid: <><circle cx="12" cy="8" r="4.7" {...F} /><path d="M3.6 20.6c.9-4.2 4.4-6.9 8.4-6.9s7.5 2.7 8.4 6.9a.95.95 0 0 1-.93 1.15H4.53a.95.95 0 0 1-.93-1.15Z" {...F} /></>,
  },
  /* ---------- brand ---------- */
  home: {
    line: <><path d="M4 10.4 12 4l8 6.4V18a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 18Z" {...S} /><path d="M10 20.6v-4.4a2 2 0 0 1 4 0v4.4" {...S} /></>,
    solid: <><path d="M3.1 10 12 2.9l8.9 7.1V18a3.5 3.5 0 0 1-3.5 3.5H6.6A3.5 3.5 0 0 1 3.1 18Z" {...F} /><path d="M10.1 21.5v-5.2a1.9 1.9 0 0 1 3.8 0v5.2Z" style={{ fill: HOLE }} /></>,
  },
  approve: {
    line: <><path d="M3.6 13.4 5.8 6.5a2.6 2.6 0 0 1 2.5-1.8h7.4a2.6 2.6 0 0 1 2.5 1.8l2.2 6.9V18a2.6 2.6 0 0 1-2.6 2.6H6.2A2.6 2.6 0 0 1 3.6 18Z" {...S} /><path d="M3.6 13.4H8l1.4 2.4h5.2l1.4-2.4h4.4" {...S} /><path d="m9.6 9.4 1.7 1.7 3.2-3.2" {...S} /></>,
    solid: <><path d="M2.7 13.3 5 6.2a3.4 3.4 0 0 1 3.3-2.4h7.4A3.4 3.4 0 0 1 19 6.2l2.3 7.1V18a3.5 3.5 0 0 1-3.5 3.5H6.2A3.5 3.5 0 0 1 2.7 18Z" {...F} /><path d="M3.6 13.4H8l1.4 2.4h5.2l1.4-2.4h4.4" {...D} /><path d="m9.6 9.3 1.7 1.7 3.2-3.2" {...D} /></>,
  },
  report: {
    line: <><rect x="3.8" y="12.2" width="4.2" height="8" rx="2.1" {...S} /><rect x="9.9" y="7.8" width="4.2" height="12.4" rx="2.1" {...S} /><rect x="16" y="3.8" width="4.2" height="16.4" rx="2.1" {...S} /></>,
    solid: <><rect x="2.9" y="11.3" width="6" height="9.8" rx="3" {...F} /><rect x="9" y="6.9" width="6" height="14.2" rx="3" {...F} /><rect x="15.1" y="2.9" width="6" height="18.2" rx="3" {...F} /></>,
    grow: true,
  },
  plan: {
    line: <><rect x="3" y="5.4" width="18" height="13.2" rx="3.6" {...S} /><path d="M3 10h18M7 14.6h3" {...S} /></>,
    solid: <><rect x="2.1" y="4.5" width="19.8" height="15" rx="4.4" {...F} /><path d="M2.6 9.9h18.8M7 14.6h3" {...D} /></>,
  },
  /* ---------- admin ---------- */
  area: {
    line: <><path d="M12 20.8s-6.6-5.6-6.6-11a6.6 6.6 0 0 1 13.2 0c0 5.4-6.6 11-6.6 11Z" {...S} /><circle cx="12" cy="9.8" r="2.3" {...S} /></>,
    solid: <><path d="M12 22s-7.5-6.1-7.5-12.2a7.5 7.5 0 0 1 15 0C19.5 15.9 12 22 12 22Z" {...F} /><circle cx="12" cy="9.8" r="2.4" style={{ fill: HOLE }} /></>,
  },
  queue: {
    line: <><path d="M10.5 7h9.5M10.5 12h9.5M10.5 17h6" {...S} /><path d="m3.8 7 1.5 1.5L8 5.8M3.8 12l1.5 1.5L8 10.8" {...S} /><circle cx="5.6" cy="17" r="1.1" fill="currentColor" /></>,
    solid: <><path d="M10.5 7h9.5M10.5 12h9.5M10.5 17h6" {...S} strokeWidth="2.6" /><path d="m3.6 7 1.7 1.7L8.2 5.8M3.6 12l1.7 1.7 2.9-2.9" {...S} strokeWidth="2.6" /><circle cx="5.6" cy="17" r="1.6" fill="currentColor" /></>,
  },
  alerts: {
    line: <><path d="M6 16.4V11a6 6 0 0 1 12 0v5.4l1.6 2.1H4.4Z" {...S} /><path d="M10 21.2h4" {...S} /></>,
    solid: <><path d="M5.1 16.1V11a6.9 6.9 0 0 1 13.8 0v5.1l1.6 2.1a.9.9 0 0 1-.7 1.4H4.2a.9.9 0 0 1-.7-1.4Z" {...F} /><path d="M9.8 21.3h4.4" {...S} strokeWidth="2.2" /></>,
  },
  pods: {
    line: <><circle cx="9" cy="8.6" r="3.2" {...S} /><circle cx="16.8" cy="9.8" r="2.4" {...S} /><path d="M3.4 19.4c.6-3.1 2.9-5 5.6-5s5 1.9 5.6 5M15.2 14.6c2.5-.3 4.6 1.3 5.4 4.2" {...S} /></>,
    solid: <><circle cx="9" cy="8.6" r="4" {...F} /><circle cx="16.8" cy="9.8" r="3.1" {...F} /><path d="M2.5 19.6c.6-3.7 3.3-6.1 6.5-6.1s5.9 2.4 6.5 6.1a.9.9 0 0 1-.9 1H3.4a.9.9 0 0 1-.9-1Z" {...F} /><path d="M16.2 13.6c2.9-.2 5.3 1.7 5.9 4.9a.9.9 0 0 1-.9 1h-3.6c-.3-2.4-1-4.3-1.4-5.9Z" {...F} /></>,
  },
  pay: {
    line: <><circle cx="12" cy="12" r="9" {...S} /><path d="M9 7.8h6M9 10.6h6M11 7.8c2.1 0 3.1 1.2 3.1 2.6s-1.2 2.6-3.1 2.6H9.6l4.1 3.9" {...S} /></>,
    solid: <><circle cx="12" cy="12" r="9.9" {...F} /><path d="M9 7.8h6M9 10.6h6M11 7.8c2.1 0 3.1 1.2 3.1 2.6s-1.2 2.6-3.1 2.6H9.6l4.1 3.9" {...D} /></>,
  },
};

export function TabIcon({ name, active, size = 24 }) {
  const ic = ICONS[name];
  if (!ic) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: 'visible' }} aria-hidden>
      <motion.g initial={false} animate={{ opacity: active ? 0 : 1, scale: active ? 0.85 : 1 }} transition={{ duration: 0.18 }} style={{ originX: '50%', originY: '50%' }}>
        {ic.line}
      </motion.g>
      <motion.g initial={false} animate={active ? { opacity: 1, scale: 1, ...(ic.grow && { scaleY: [0.4, 1] }) } : { opacity: 0, scale: 0.6 }}
        transition={{ type: 'spring', stiffness: 520, damping: 22 }} style={{ originX: '50%', originY: ic.grow ? '100%' : '50%' }}>
        {ic.solid}
      </motion.g>
    </svg>
  );
}

// centre Scan action: four rounded corners + a scan line that idles up and down
// still: no idle loop (Vivid). The corners carry a class so a press can close them in (vivid-theme.css).
export function ScanIcon({ size = 26, still }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ overflow: 'visible' }}>
      {/* corners breathe in time with the bar */}
      <motion.path className="scan-corners" d="M3.8 8.6V7a3.2 3.2 0 0 1 3.2-3.2h1.6M15.4 3.8H17A3.2 3.2 0 0 1 20.2 7v1.6M20.2 15.4V17a3.2 3.2 0 0 1-3.2 3.2h-1.6M8.6 20.2H7A3.2 3.2 0 0 1 3.8 17v-1.6"
        fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
        style={{ transformBox: 'view-box', transformOrigin: '12px 12px' }}
        animate={still ? { scale: 1 } : { scale: [1, 0.92, 1, 0.92, 1] }} transition={still ? { duration: 0.2 } : { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} />
      {/* the scan bar, always visible, gliding up and down */}
      <motion.path d="M7.6 12h8.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
        animate={still ? { y: 0 } : { y: [-3.4, 3.4, -3.4] }} transition={still ? { duration: 0.2 } : { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} />
    </svg>
  );
}
