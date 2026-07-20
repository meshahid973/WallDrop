import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import styles from "./ActionButton.module.css";

type Props = {
  children: ReactNode;
  icon?: ReactNode;
  variant?: "primary" | "secondary";
  onClick: () => void;
};

export function ActionButton({
  children,
  icon,
  variant = "secondary",
  onClick,
}: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      className={clsx(styles.button, styles[variant])}
      type="button"
      whileHover={reduceMotion ? undefined : { y: -1 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      onClick={onClick}
    >
      {icon}
      {children}
    </motion.button>
  );
}
