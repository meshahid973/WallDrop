import type { ReactNode } from "react";
import { motion } from "motion/react";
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
  return (
    <motion.button
      className={clsx(styles.button, styles[variant])}
      type="button"
      whileHover={{ y: -3, scale: 1.015 }}
      whileTap={{ y: 0, scale: 0.965 }}
      transition={{ type: "spring", stiffness: 420, damping: 27 }}
      onClick={onClick}
    >
      <motion.span
        className={styles.icon}
        whileHover={{ rotate: -5, scale: 1.08 }}
      >
        {icon}
      </motion.span>
      <span>{children}</span>
    </motion.button>
  );
}
