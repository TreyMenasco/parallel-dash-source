import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {

  

  metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
  title: 'Parallel Dash — Two Lane Arcade Runner',
  description: 'Switch tracks, dodge barriers, and chase your high score in a neon two-lane arcade runner.',
  openGraph: {
    title: 'Parallel Dash',
    description: 'Switch tracks. Dodge the grid.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Parallel Dash',
    description: 'Switch tracks. Dodge the grid.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
