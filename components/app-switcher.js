'use client';
import { useEffect } from 'react';
import { mountAppSwitcher } from '../app/vivid/app-switcher.js';
import { ROLES } from './screens';

// Shake (HTTPS), three-finger tap or the ` key opens a sheet to jump between the lab apps, pick Hyperlocal's
// look (Classic / Vivid) and mode, play as Creator / Brand / Admin, and open the Flows panel (every screen and
// scenario). On phones that replaces the floating Flows button. app/page.js listens for 'solo-lab-theme'.
const send = (detail) => window.dispatchEvent(new CustomEvent('solo-lab-theme', { detail }));
const device = () => document.querySelector('.device')?.dataset ?? {};

export function AppSwitcher() {
  useEffect(() => mountAppSwitcher({
    current: 'hyperlocal',
    theme: {
      looks: [{ id: 'classic', label: 'Classic' }, { id: 'vivid', label: 'Vivid' }],
      get: () => {
        const d = device();
        return { look: d.look === 'vivid' ? 'vivid' : 'classic', mode: d.theme === 'dark' ? 'dark' : 'light' };
      },
      set: (p) => send(p),
    },
    extra: () => [
      {
        title: 'Play as',
        before: true,
        items: Object.entries(ROLES).map(([id, r]) => ({ label: r.label, on: device().role === id, close: true, onPick: () => send({ role: id }) })),
      },
      {
        title: 'Tools',
        items: [
          { label: 'All screens', close: true, onPick: () => send({ panel: true }) },
          { label: 'Reset', close: true, onPick: () => send({ reset: true }) },
        ],
      },
    ],
  }), []);
  return null;
}
