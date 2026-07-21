import type { ReactNode } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { softSpring } from "../../app/motion";
import styles from "./ActionButton.module.css";

type Props = {
  children: ReactNode;
  icon?: ReactNode;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  title?: string;
  onClick: () => void;
};

export function ActionButton({
  children,
  icon,
  variant = "secondary",
  disabled = false,
  title,
  onClick,
}: Props) {
  return (
    <motion.button
      className={clsx(styles.button, styles[variant])}
      type="button"
      disabled={disabled}
      title={title}
      whileHover={disabled ? undefined : { y: -3, scale: 1.012 }}
      whileTap={disabled ? undefined : { y: 0, scale: 0.97 }}
      transition={softSpring}
      onClick={onClick}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{children}</span>
    </motion.button>
  );
}
