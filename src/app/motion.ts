import type { Transition, Variants } from "motion/react";

export const motionEase = [0.16, 1, 0.3, 1] as const;

export const smoothTransition = {
  duration: 0.52,
  ease: motionEase,
} satisfies Transition;

export const gentleSpring = {
  type: "spring",
  stiffness: 185,
  damping: 24,
  mass: 0.86,
} satisfies Transition;

export const softSpring = {
  type: "spring",
  stiffness: 245,
  damping: 26,
  mass: 0.76,
} satisfies Transition;

export const pageVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.987,
    filter: "blur(9px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.6,
      ease: motionEase,
    },
  },
  exit: {
    opacity: 0,
    y: -13,
    scale: 0.994,
    filter: "blur(5px)",
    transition: {
      duration: 0.32,
      ease: motionEase,
    },
  },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
} satisfies Variants;

export const riseItem = {
  hidden: {
    opacity: 0,
    y: 21,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.56,
      ease: motionEase,
    },
  },
} satisfies Variants;
