import type { Transition, Variants } from "motion/react";

export const motionEase = [0.16, 1, 0.3, 1] as const;

export const quickSpring = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.65,
} satisfies Transition;

export const softSpring = {
  type: "spring",
  stiffness: 250,
  damping: 25,
  mass: 0.8,
} satisfies Transition;

export const layoutSpring = {
  type: "spring",
  stiffness: 300,
  damping: 34,
  mass: 0.85,
} satisfies Transition;

/**
 * Compatibility aliases keep existing primitives on the same shared motion
 * system. New work should prefer the descriptive names above.
 */
export const bouncySpring = quickSpring;
export const gentleSpring = softSpring;

export const smoothTransition = {
  duration: 0.34,
  ease: motionEase,
} satisfies Transition;

export const pageVariants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: softSpring,
  },
  exit: {
    opacity: 0,
    y: 6,
    transition: {
      duration: 0.16,
      ease: motionEase,
    },
  },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.045,
    },
  },
} satisfies Variants;

export const riseItem = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.99,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: softSpring,
  },
} satisfies Variants;
