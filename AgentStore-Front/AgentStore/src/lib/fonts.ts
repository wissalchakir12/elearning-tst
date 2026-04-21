import { Fraunces, Outfit } from 'next/font/google';

/** Soft luxe: expressive optical display */
export const fontDisplay = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

/** Refined geometric sans for UI and body */
export const fontBody = Outfit({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});
