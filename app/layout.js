import localFont from 'next/font/local';
import './globals.css';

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

export const metadata = { title: 'Solo Hyperlocal', icons: { icon: '/solo-lime.svg' } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#000000', colorScheme: 'dark light' };

export default function RootLayout({ children }) {
  return <html lang="en" className={gilroy.variable}><body>{children}</body></html>;
}
