import './globals.css';
import { Fraunces, Manrope } from 'next/font/google';
import { Providers } from './providers';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display'
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-sans'
});

export const metadata = {
  title: 'Search Visibility Engine',
  description: 'A modular search visibility platform built with Next.js and TanStack.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${manrope.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
