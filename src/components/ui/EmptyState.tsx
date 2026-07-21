import type { ReactNode } from "react";
import { motion } from "motion/react";
import { softSpring } from "../../app/motion";
import styles from "./EmptyState.module.css";

type Props = {
  children: ReactNode;
};

export function EmptyState({ children }: Props) {
  return (
    <motion.section
      className={styles.state}
      initial={{ opacity: 0, y: 18, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={softSpring}
    >
      {children}
    </motion.section>
  );
}
