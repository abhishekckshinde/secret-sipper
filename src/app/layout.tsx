import type { Metadata, Viewport } from 'next';
import { Bagel_Fat_One, Figtree } from 'next/font/google';

import './globals.css';

/**
 * Both faces self-hosted by next/font (no render-blocking Google Fonts link).
 * Bagel Fat One ships one weight; Figtree is variable.
 */
const bagel = Bagel_Fat_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bagel',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Secret Sipper: the party drinking game',
  description:
    'One phone, pass it round, unwrap a card. Never have I ever, dares, trick questions and a mystery gift swap for your next party.',
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fff8f4',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${bagel.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}
