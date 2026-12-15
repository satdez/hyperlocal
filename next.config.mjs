import { networkInterfaces } from 'node:os';

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on any network
const lanHosts = Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address);

/** @type {import('next').NextConfig} */
// NEXT_DIST_DIR lets a second dev server (previews, screenshots) run without sharing .next with the main one
// allowedDevOrigins: phones on the LAN / Tailscale (HTTPS via `tailscale serve`, for shake)
// Live, Hyperlocal sits inside solo-dex.vercel.app at /hyperlocal (Solo's next.config forwards it here), so the
// Vercel build gets that prefix. Local dev stays at the root of its own port (:3002).
export default { basePath: process.env.VERCEL ? '/hyperlocal' : undefined, env: { NEXT_PUBLIC_BASE_PATH: process.env.VERCEL ? '/hyperlocal' : '' }, devIndicators: false, allowedDevOrigins: [...lanHosts, '192.168.1.189', 'satish.tail6004d5.ts.net'], distDir: process.env.NEXT_DIST_DIR || '.next' };
