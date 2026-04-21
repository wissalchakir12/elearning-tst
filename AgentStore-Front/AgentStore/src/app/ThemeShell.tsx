'use client';

import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { AppFrame } from './AppFrame';

export function ThemeShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AppFrame>{children}</AppFrame>
    </ThemeProvider>
  );
}
