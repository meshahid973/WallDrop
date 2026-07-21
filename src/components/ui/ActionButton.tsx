import type { ReactNode } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { gentleSpring } from "../../app/motion";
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
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ y: 0, scale: 0.975 }}
      transition={gentleSpring}
      onClick={onClick}
    >
      <motion.span
        className={styles.icon}
        whileHover={{ y: -1, scale: 1.06 }}
        transition={gentleSpring}
      >
        {icon}
      </motion.span>
      <span>{children}</span>
    </motion.button>
  );
}
