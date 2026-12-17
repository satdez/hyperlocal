'use client';
// Solo's own UI icon set, drawn to match the tab bar (24 grid, round caps and joins, currentColor).
// Shapes follow the symbols people already know (Instagram's reel, a story ring, a verified seal),
// so each one reads at a glance, even at 14px.

const L = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

export const GLYPHS = {
  cafe: <><path d="M4.5 9.5h11v4.2a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z" /><path d="M15.5 11h1.4a2.6 2.6 0 0 1 0 5.2h-1.7" /><path d="M8 3.5c-.7.9-.7 1.8 0 2.7M11.5 3.5c-.7.9-.7 1.8 0 2.7" /><path d="M4 21h13" /></>,
  salon: <><circle cx="6.5" cy="6.5" r="2.8" /><circle cx="6.5" cy="17.5" r="2.8" /><path d="M8.8 8.1 20 18M8.8 15.9 20 6" /></>,
  gamezone: <><path d="M7.4 7h9.2a4.9 4.9 0 0 1 4.8 5.8l-.7 3.6a2.5 2.5 0 0 1-4.3 1.2L14.3 15H9.7l-2.1 2.6a2.5 2.5 0 0 1-4.3-1.2l-.7-3.6A4.9 4.9 0 0 1 7.4 7Z" /><path d="M7.8 9.9v3.4M6.1 11.6h3.4" /><circle cx="15.6" cy="10.6" r=".6" fill="currentColor" /><circle cx="17.2" cy="12.6" r=".6" fill="currentColor" /></>,
  restaurant: <><circle cx="12" cy="12" r="8.8" /><path d="M8.6 7.6v8.8M7.1 7.6v2.6a1.5 1.5 0 0 0 3 0V7.6" /><path d="M15.6 16.4V7.6c-1.4.6-2.1 2-2.1 3.6v1.6h2.1" /></>,
  gym: <><path d="M3 12h18" /><rect x="5" y="7.5" width="3" height="9" rx="1.2" /><rect x="16" y="7.5" width="3" height="9" rx="1.2" /><path d="M3 10v4M21 10v4" /></>,
  bakery: <><path d="M5.6 12.5h12.8l-1.5 7a1.8 1.8 0 0 1-1.8 1.5H8.9a1.8 1.8 0 0 1-1.8-1.5Z" /><path d="M9.6 12.5 10 21M14.4 12.5 14 21" /><path d="M5.6 12.5a2.4 2.4 0 0 1 .9-4.4A5.5 5.5 0 0 1 12 3.5a5.5 5.5 0 0 1 5.5 4.6 2.4 2.4 0 0 1 .9 4.4" /></>,
  spark:<><path d="M11 3.5c.7 4.4 2.4 6.1 6.8 6.8-4.4.7-6.1 2.4-6.8 6.8-.7-4.4-2.4-6.1-6.8-6.8 4.4-.7 6.1-2.4 6.8-6.8Z" /><path d="M18.5 14.5v5M16 17h5" /></>,
  qr: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><path d="M13.5 13.5h3v3M20.5 13.5v.01M13.5 20.5h.01M17 20.5h3.5V17" /></>,
  gift: <><rect x="3.5" y="8" width="17" height="4.2" rx="1.4" /><path d="M5 12.2v6.3A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-6.3M12 8v13" /><path d="M12 8C10.8 4.6 7 4 7 6.2 7 7.6 9.4 8 12 8Zm0 0c1.2-3.4 5-4 5-1.8C17 7.6 14.6 8 12 8Z" /></>,
  coin: <><circle cx="12" cy="12" r="8.8" /><path d="M14.6 9.3c-.5-1-1.5-1.5-2.7-1.5-1.5 0-2.6.8-2.6 2 0 2.9 5.6 1.5 5.6 4.4 0 1.2-1.2 2.1-2.8 2.1-1.3 0-2.4-.6-2.9-1.6" /></>,
  wallet: <><rect x="3" y="6.2" width="18" height="13.8" rx="4" /><path d="M6 6.2 15.4 3.6a1.6 1.6 0 0 1 2 1.2l.3 1.4" /><path d="M21 11.2h-3.6a1.9 1.9 0 0 0 0 3.8H21" /></>,
  story: <><path d="M12 3.2A8.8 8.8 0 1 1 4.4 16.4" /><circle cx="3.2" cy="12" r=".55" fill="currentColor" /><circle cx="4.4" cy="7.6" r=".55" fill="currentColor" /><circle cx="7.6" cy="4.4" r=".55" fill="currentColor" /><path d="M12 8.7v6.6M8.7 12h6.6" /></>,
  reel: <><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" /><path d="M3.2 8.6h17.6M8.6 3.4l2.6 5.2M14.2 3.4l2.6 5.2" /><path d="M10.2 12.2v5.2l4.4-2.6Z" fill="currentColor" /></>,
  trophy: <><path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0Z" /><path d="M7.5 6H5a2.4 2.4 0 0 0 2.8 3.6M16.5 6H19a2.4 2.4 0 0 1-2.8 3.6" /><path d="M12 13.5v3.3M8.5 20.5h7M9.6 20.5c0-1.9 1-3.6 2.4-3.6s2.4 1.7 2.4 3.6" /></>,
  megaphone: <><path d="M4 10.2v3.6A1.6 1.6 0 0 0 5.6 15.4h1.8L15 19.8V4.2L7.4 8.6H5.6A1.6 1.6 0 0 0 4 10.2Z" /><path d="m7.6 15.6 1.3 4.4" /><path d="M18.3 9a4.2 4.2 0 0 1 0 6" /></>,
  hourglass: <><path d="M6.5 3h11M6.5 21h11" /><path d="M7.6 3v2.4a4 4 0 0 0 1.5 3.1L12 11l2.9-2.5a4 4 0 0 0 1.5-3.1V3M7.6 21v-2.4a4 4 0 0 1 1.5-3.1L12 13l2.9 2.5a4 4 0 0 1 1.5 3.1V21" /></>,
  strike: <><path d="M10.3 4.4 3.1 17a2 2 0 0 0 1.7 3h14.4a2 2 0 0 0 1.7-3L13.7 4.4a2 2 0 0 0-3.4 0Z" /><path d="M12 9.5v4M12 16.8v.01" /></>,
  success: <><circle cx="12" cy="12" r="8.8" /><path d="m8.2 12.3 2.6 2.6 5-5.2" /></>,
  fire: <><path d="M12 21c3.8 0 6.4-2.6 6.4-6.1 0-3.6-2.4-5.6-3.6-8.4-.4 1.9-1.4 3-2.6 3.5.2-2.8-.8-5.4-3-6.9.3 3.3-1.6 5.2-3.1 7.2A6.9 6.9 0 0 0 5.6 15c0 3.5 2.6 6 6.4 6Z" /><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.7 0-1.8 1.4-2.6 2-4.1 1.4 1 3.4 2.4 3.4 4.2 0 1.5-1.1 2.6-2.7 2.6Z" /></>,
  camera: <><path d="M3.8 8.6A2.6 2.6 0 0 1 6.4 6h1.8l1.4-2h4.8l1.4 2h1.8a2.6 2.6 0 0 1 2.6 2.6v8.8a2.6 2.6 0 0 1-2.6 2.6H6.4a2.6 2.6 0 0 1-2.6-2.6Z" /><circle cx="12" cy="12.8" r="3.4" /></>,
};

// solid seal with a cut-out check (the universal "verified" mark)
const SEAL = 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z';

export function SoloGlyph({ name, size = 24, color, stroke, style }) {
  // optical stroke: about 1.8px at small sizes, thinner on hero sizes so big icons stay elegant
  const sw = stroke ?? (size >= 56 ? 1.15 : size >= 34 ? 1.4 : 1.75);
  if (name === 'verified') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ color, flex: 'none', ...style }} aria-hidden>
        <path d={SEAL} fill="currentColor" />
        <path d="m8.6 12.2 2.3 2.3 4.5-4.6" fill="none" style={{ stroke: 'var(--on-hi, #000)' }} strokeWidth={size >= 56 ? 1.4 : 2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  const g = GLYPHS[name];
  if (!g) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ color, flex: 'none', ...style }} aria-hidden>
      <g {...L} strokeWidth={sw}>{g}</g>
    </svg>
  );
}
