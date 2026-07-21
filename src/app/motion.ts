import type { Transition, Variants } from "motion/react";

export const motionEase = [0.16, 1, 0.3, 1] as const;

export const smoothTransition = {
  duration: 0.46,
  ease: motionEase,
} satisfies Transition;

export const bouncySpring = {
  type: "spring",
  stiffness: 300,
  damping: 20,
  mass: 0.72,
} satisfies Transition;

export const gentleSpring = {
  type: "spring",
  stiffness: 220,
  damping: 23,
  mass: 0.82,
} satisfies Transition;

export const layoutSpring = {
  type: "spring",
  stiffness: 250,
  damping: 28,
  mass: 0.82,
} satisfies Transition;

export const pageVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.992,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 170,
      damping: 21,
      mass: 0.9,
    },
  },
  exit: {
    opacity: 0,
    y: -9,
    scale: 0.996,
    transition: {
      duration: 0.24,
      ease: motionEase,
    },
  },
} satisfies Variants;

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.06,
    },
  },
} satisfies Variants;

export const riseItem = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: gentleSpring,
  },
} satisfies Variants;
