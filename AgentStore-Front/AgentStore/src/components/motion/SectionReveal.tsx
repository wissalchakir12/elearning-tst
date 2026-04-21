'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { sectionRevealVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

type SectionRevealProps = {
  children: React.ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'article';
  id?: string;
};

export function SectionReveal({ children, className, as = 'section', id }: SectionRevealProps) {
  const reduced = useReducedMotion();
  const motionProps = {
    id,
    className: cn(className),
    initial: 'hidden' as const,
    whileInView: 'visible' as const,
    viewport: { once: true, margin: '-72px', amount: 0.15 },
    variants: sectionRevealVariants(reduced),
  };

  if (as === 'div') {
    return <motion.div {...motionProps}>{children}</motion.div>;
  }
  if (as === 'article') {
    return <motion.article {...motionProps}>{children}</motion.article>;
  }
  return <motion.section {...motionProps}>{children}</motion.section>;
}
