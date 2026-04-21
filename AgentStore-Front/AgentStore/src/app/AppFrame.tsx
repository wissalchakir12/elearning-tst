'use client';

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ClientBody } from './ClientBody';

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-atmosphere isolate min-h-dvh">
      <Navbar />
      <main className="relative z-10 flex min-h-dvh flex-col pt-14">
        <div className="grid flex-1 grid-rows-[1fr_auto] overflow-clip grid-cols-[1fr_var(--spacing-6)_minmax(0,96rem)_var(--spacing-6)_1fr] lg:grid-cols-[1fr_var(--spacing-10)_minmax(0,96rem)_var(--spacing-10)_1fr]">
          <div className="col-start-4 row-span-full row-start-1 max-sm:hidden text-app-heading/[0.06] border-x border-x-current bg-[size:10px_10px] bg-fixed bg-[image:repeating-linear-gradient(315deg,currentColor_0,currentColor_1px,_transparent_0,_transparent_50%)] dark:text-white/[0.05]" />
          <div className="col-start-2 row-span-full row-start-1 max-sm:hidden text-app-heading/[0.06] border-x border-x-current bg-[size:10px_10px] bg-fixed bg-[image:repeating-linear-gradient(315deg,currentColor_0,currentColor_1px,_transparent_0,_transparent_50%)] dark:text-white/[0.05]" />
          <ClientBody>{children}</ClientBody>
          <Footer />
        </div>
      </main>
    </div>
  );
}
