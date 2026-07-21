import type { Transition, Variants } from "motion/react";

export const motionEase = [0.16, 1, 0.3, 1] as const;

export const smoothTransition = {
  duration: 0.48,
  ease: motionEase,
} satisfies Transition;

export const gentleSpring = {
  type: "spring",
  stiffness: 190,
  damping: 25,
  mass: 0.82,
} satisfies Transition;

export const pageVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.988,
    filter: "blur(8px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.56,
      ease: motionEase,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.994,
    filter: "blur(5px)",
    transition: {
      duration: 0.3,
      ease: motionEase,
    },
  },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.105,
      delayChildren: 0.08,
    },
  },
} satisfies Variants;

export const riseItem = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.52,
      ease: motionEase,
    },
  },
} satisfies Variants;
