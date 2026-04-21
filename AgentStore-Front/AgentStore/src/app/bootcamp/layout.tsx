import type { Metadata } from 'next';
import { Geist, Geist_Mono, Inter } from 'next/font/google';
import { AppShell } from '@/bootcamp/components/AppShell';
import { AuthGate } from '@/bootcamp/components/AuthGate';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AI Engineering Bootcamp',
  description: 'AI Engineering Bootcamp',
};

export default function BootcampLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} relative left-1/2 min-h-full w-screen max-w-none -translate-x-1/2 bg-zinc-50 text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100`}
      style={
        {
          '--primary': '152 62% 56%',
          '--primary-foreground': '0 0% 10%',
        } as Record<string, string>
      }
    >
      <AuthGate>
        <AppShell>{children}</AppShell>
      </AuthGate>
    </div>
  );
}
