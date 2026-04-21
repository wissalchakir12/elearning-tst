'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedImageGrid, AnimatedImageGridProps } from '@/components/sections/AnimatedImageGrid';
import { heroChildVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  subtitle: {
    mobile: string;
    desktop: string;
  };
  heading: string;
  features: {
    icon: React.ReactNode;
    label: string;
  }[];
  description: string;
  cta: {
    primary: {
      label: string;
      href: string;
    };
    secondary: {
      label: string;
      href: string;
    };
  };
  gridProps: AnimatedImageGridProps;
  /** Solid surface (no mint aurora) — use with sticky tabs / grids for one continuous band */
  plainBackground?: boolean;
}

export default function HeroSection({
  subtitle,
  heading,
  features,
  description,
  cta,
  gridProps,
  plainBackground = false,
}: HeroSectionProps) {
  const reduced = useReducedMotion();

  return (
    <div
      className={cn(
        'relative isolate w-full min-w-0 border-b border-app-border/80 pb-10 sm:pb-14 dark:border-white/[0.08]',
        plainBackground && 'bg-white dark:bg-zinc-950',
      )}
    >
      {!plainBackground ? <div className="hero-aurora" aria-hidden /> : null}
      <div className="line-b border-app-border/60 dark:border-white/[0.06]">
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
          <div className="relative px-2 pt-12 sm:pt-20 xl:border-r xl:border-app-border/80 xl:py-28 dark:border-white/[0.08]">
            <div className="max-xl:line-y xl:line-y/half px-2 py-2 max-sm:px-4">
              <motion.p
                className="font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted sm:hidden dark:text-zinc-400"
                variants={heroChildVariants(reduced, 0)}
                initial="hidden"
                animate="visible"
              >
                {subtitle.mobile}
              </motion.p>
              <motion.p
                className="font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted max-sm:hidden dark:text-zinc-400"
                variants={heroChildVariants(reduced, 0)}
                initial="hidden"
                animate="visible"
              >
                {subtitle.desktop}
              </motion.p>
              <motion.h1
                className="mt-2 max-w-3xl font-display text-5xl font-medium tracking-tight text-pretty text-app-heading sm:text-6xl md:text-7xl dark:text-zinc-50"
                variants={heroChildVariants(reduced, 0.1)}
                initial="hidden"
                animate="visible"
              >
                {heading}
              </motion.h1>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-5 px-2 py-2 max-sm:px-4">
              <motion.div
                className="flex flex-wrap gap-10"
                variants={heroChildVariants(reduced, 0.18)}
                initial="hidden"
                animate="visible"
              >
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3 text-sm/6 font-semibold text-app-heading dark:text-zinc-200"
                    variants={heroChildVariants(reduced, 0.22 + index * 0.04)}
                    initial="hidden"
                    animate="visible"
                  >
                    {feature.icon}
                    {feature.label}
                  </motion.div>
                ))}
              </motion.div>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-5 px-2 py-2 max-sm:px-4">
              <motion.p
                className="max-w-2xl text-lg/7 font-medium text-pretty text-app-muted dark:text-zinc-400"
                variants={heroChildVariants(reduced, 0.32)}
                initial="hidden"
                animate="visible"
              >
                {description}
              </motion.p>
            </div>
            <div className="max-xl:line-y xl:line-y/half mt-8 flex gap-4 px-2 py-2 max-sm:flex-col max-sm:gap-2 max-sm:px-4">
              <motion.a
                className="btn-luxe-primary inline-flex items-center justify-center gap-2 rounded-full bg-app-heading px-5 py-3 text-sm font-semibold text-white hover:bg-app-heading/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                href={cta.primary.href}
                variants={heroChildVariants(reduced, 0.38)}
                initial="hidden"
                animate="visible"
                whileTap={reduced ? undefined : { scale: 0.98 }}
              >
                {cta.primary.label}
                <svg fill="currentColor" aria-hidden viewBox="0 0 10 10" className="-mr-0.5 w-2.5">
                  <path d="M4.85355 0.146423L9.70711 4.99998L4.85355 9.85353L4.14645 9.14642L7.79289 5.49998H0V4.49998H7.79289L4.14645 0.85353L4.85355 0.146423Z" />
                </svg>
              </motion.a>
              <motion.a
                className="glass-panel inline-flex justify-center rounded-full px-5 py-3 text-sm font-semibold text-app-heading dark:text-zinc-100"
                href={cta.secondary.href}
                variants={heroChildVariants(reduced, 0.44)}
                initial="hidden"
                animate="visible"
                whileTap={reduced ? undefined : { scale: 0.98 }}
              >
                {cta.secondary.label}
              </motion.a>
            </div>
          </div>
          <div className="relative max-xl:h-84">
            <AnimatedImageGrid {...gridProps} />
          </div>
        </div>
      </div>
    </div>
  );
}
