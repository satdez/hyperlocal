import localFont from 'next/font/local';
import { Gloock } from 'next/font/google';
import { AppSwitcher } from '../components/app-switcher';
import './globals.css';
// Vivid (opt-in look): the shared material layer, then Hyperlocal's mapping onto it. Both inert unless <html data-theme="vivid">.
import './vivid/vivid.css';
// Gloss orbs (icon style "orb"): the glass material; components/ui.js wires them to the shared light
import './vivid/orb.css';
// Continuous (squircle) corners on Vivid surfaces
import './vivid/shape.css';
// Solo-built Vivid components (packages/vivid/react) and their styles: DESIGN.md
import './vivid/kit.css';
import './vivid-theme.css';

// Gilroy (licensed files, copied from the sck project). Only Regular 400 and SemiBold 600 exist,
// so CSS caps every bold weight at 600 to avoid faux-bold.
const gilroy = localFont({
  src: [
    { path: './fonts/Gilroy-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/Gilroy-Italic.ttf', weight: '400', style: 'italic' },
    { path: './fonts/Gilroy-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: './fonts/Gilroy-SemiBoldItalic.ttf', weight: '600', style: 'italic' },
  ],
  variable: '--font-gilroy',
  display: 'swap',
});

// display serif for big money numbers only (Vivid .v-display reads --font-display)
const gloock = Gloock({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-display', display: 'swap' });

export const metadata = { title: 'Solo Hyperlocal', icons: { icon: '/logo/hl-icon.png' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#000000', colorScheme: 'dark light' };

export default function RootLayout({ children }) {
  return <html lang="en" className={`${gilroy.variable} ${gloock.variable}`}><body>{children}<AppSwitcher /></body></html>;
}
