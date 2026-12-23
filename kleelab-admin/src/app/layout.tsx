import type { Metadata } from 'next';
import { Familjen_Grotesk, Instrument_Sans } from 'next/font/google';
import './globals.css';

// The same two typefaces as the public site: Familjen Grotesk for headlines,
// Instrument Sans for everything else.
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Familjen_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Team',
    template: '%s · KleeLab team',
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
