import type { Transition, Variants } from 'framer-motion';

export const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const pageTransition: Transition = {
  duration: 0.28,
  ease: smoothEase,
};

export const sectionTransition: Transition = {
  duration: 0.5,
  ease: smoothEase,
};

export function sectionRevealVariants(reduced: boolean | null): Variants {
  if (reduced) {
    return { hidden: {}, visible: {} };
  }
  return {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: sectionTransition,
    },
  };
}

export function staggerContainerVariants(reduced: boolean | null, stagger = 0.08): Variants {
  if (reduced) {
    return { hidden: {}, visible: { transition: { staggerChildren: 0 } } };
  }
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: 0.06 },
    },
  };
}

export function staggerItemVariants(reduced: boolean | null): Variants {
  if (reduced) {
    return { hidden: {}, visible: {} };
  }
  return {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.42, ease: smoothEase },
    },
  };
}

export function heroChildVariants(reduced: boolean | null, delay: number): Variants {
  if (reduced) {
    return { hidden: {}, visible: {} };
  }
  return {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: smoothEase, delay },
    },
  };
}
