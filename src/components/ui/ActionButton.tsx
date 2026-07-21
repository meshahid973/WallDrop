import type { ReactNode } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { bouncySpring } from "../../app/motion";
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
      whileHover={disabled ? undefined : { y: -4, scale: 1.025 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.93 }}
      transition={bouncySpring}
      onClick={onClick}
    >
      {icon && (
        <motion.span
          className={styles.icon}
          whileHover={{ y: -2, scale: 1.13 }}
          transition={bouncySpring}
        >
          {icon}
        </motion.span>
      )}
      <span className={styles.label}>{children}</span>
    </motion.button>
  );
}
