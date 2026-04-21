'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { heroChildVariants } from '@/lib/motion';

interface HeroProps {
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
      className?: string;
      style?: React.CSSProperties;
    };
    secondary?: {
      label: string;
      href: string;
    };
  };
}

export default function SimpleHeroSection({ subtitle, heading, features, description, cta }: HeroProps) {
  const reduced = useReducedMotion();

  return (
    <div className="relative isolate w-full min-w-0 overflow-x-hidden pb-10 sm:pb-14 lg:pb-16">
      <div className="hero-aurora" aria-hidden />
      <div
        className="blob-soft -left-32 top-1/3 h-72 w-72 bg-gradient-to-br from-amber-200/60 to-rose-200/50 dark:from-violet-600/30 dark:to-fuchsia-600/20"
        aria-hidden
      />
      <div
        className="blob-soft right-0 top-0 h-96 w-96 translate-x-1/4 bg-gradient-to-bl from-emerald-200/50 to-teal-300/40 dark:from-emerald-600/25 dark:to-teal-700/20"
        aria-hidden
      />

      <div className="relative z-[1] mt-12 grid w-full min-w-0 gap-x-10 line-y max-lg:gap-y-5 px-4 sm:mt-20 sm:px-2 lg:mt-24 lg:grid-cols-2">
        <div className="min-w-0 max-lg:line-b px-0 py-2 sm:px-2 lg:border-r lg:border-app-border/80 dark:border-white/[0.08]">
          <motion.div
            variants={heroChildVariants(reduced, 0)}
            initial="hidden"
            animate="visible"
            className="flex items-center gap-2"
          >
            <p className="font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted sm:hidden dark:text-zinc-400">
              {subtitle.mobile}
            </p>
            <p className="font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted max-sm:hidden dark:text-zinc-400">
              {subtitle.desktop}
            </p>
          </motion.div>
          <motion.h1
            className="mt-2 break-words pt-0.5 font-display text-6xl font-medium tracking-tight text-pretty text-app-heading sm:text-8xl dark:text-zinc-50"
            variants={heroChildVariants(reduced, 0.1)}
            initial="hidden"
            animate="visible"
          >
            {heading}
          </motion.h1>
        </div>

        <div className="max-lg:line-y flex items-center px-0 py-2 max-lg:row-start-3 sm:px-2 lg:border-l lg:border-app-border/80 dark:border-white/[0.08]">
          <motion.p
            className="max-w-2xl text-lg/8 font-medium text-pretty text-app-muted dark:text-zinc-400"
            variants={heroChildVariants(reduced, 0.18)}
            initial="hidden"
            animate="visible"
          >
            {description}
          </motion.p>
        </div>

        <div className="max-lg:line-y flex items-center px-0 py-2 max-lg:row-start-2 sm:px-2 lg:border-t lg:border-r lg:border-app-border/80 dark:border-white/[0.08]">
          <motion.div
            className="flex flex-wrap gap-10"
            variants={heroChildVariants(reduced, 0.24)}
            initial="hidden"
            animate="visible"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-3 text-sm/6 font-semibold text-app-heading dark:text-zinc-200"
                variants={heroChildVariants(reduced, 0.28 + index * 0.04)}
                initial="hidden"
                animate="visible"
              >
                {feature.icon}
                {feature.label}
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div className="max-lg:line-t mt-3 flex gap-4 px-0 py-2 max-lg:row-start-4 max-lg:flex-col max-lg:gap-2 sm:px-2 lg:border-t lg:border-l lg:border-app-border/80 dark:border-white/[0.08]">
          <motion.a
            href={cta.primary.href}
            className={`btn-luxe-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary ${
              cta.primary.style ? cta.primary.className || '' : 'bg-app-heading hover:bg-app-heading/90 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white'
            }`}
            style={cta.primary.style}
            variants={heroChildVariants(reduced, 0.36)}
            initial="hidden"
            animate="visible"
            whileTap={reduced ? undefined : { scale: 0.98 }}
          >
            {cta.primary.label}
            <svg fill="currentColor" aria-hidden viewBox="0 0 10 10" className="-mr-0.5 w-2.5">
              <path d="M4.85355 0.146423L9.70711 4.99998L4.85355 9.85353L4.14645 9.14642L7.79289 5.49998H0V4.49998H7.79289L4.14645 0.85353L4.85355 0.146423Z" />
            </svg>
          </motion.a>
          {cta.secondary && (
            <motion.a
              href={cta.secondary.href}
              className="glass-panel inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-app-heading dark:text-zinc-100"
              variants={heroChildVariants(reduced, 0.42)}
              initial="hidden"
              animate="visible"
              whileTap={reduced ? undefined : { scale: 0.98 }}
            >
              {cta.secondary.label}
              <svg fill="currentColor" aria-hidden viewBox="0 0 10 10" className="-mr-0.5 w-2.5 text-app-muted">
                <path d="M4.85355 0.146423L9.70711 4.99998L4.85355 9.85353L4.14645 9.14642L7.79289 5.49998H0V4.49998H7.79289L4.14645 0.85353L4.85355 0.146423Z" />
              </svg>
            </motion.a>
          )}
        </div>
      </div>
    </div>
  );
}
