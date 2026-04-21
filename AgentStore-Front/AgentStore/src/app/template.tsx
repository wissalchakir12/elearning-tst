'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { pageTransition, smoothEase } from '@/lib/motion';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        className="col-start-3 row-start-1 min-w-0 w-full max-sm:col-span-full max-sm:col-start-1"
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={reduced ? false : { opacity: 1, y: 0 }}
        exit={reduced ? false : { opacity: 0, y: -12 }}
        transition={{ ...pageTransition, ease: smoothEase }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
