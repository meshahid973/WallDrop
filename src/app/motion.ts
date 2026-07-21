import type { Variants } from "motion/react";

export const easeOut = [0.22, 1, 0.36, 1] as const;

export const pageVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.985,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.48,
      ease: easeOut,
    },
  },
  exit: {
    opacity: 0,
    y: -16,
    scale: 0.99,
    filter: "blur(3px)",
    transition: {
      duration: 0.26,
      ease: easeOut,
    },
  },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
} satisfies Variants;

export const riseItem = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.44,
      ease: easeOut,
    },
  },
} satisfies Variants;
