import { motion } from "motion/react";
import { gentleSpring } from "./motion";
import styles from "./ViewFallback.module.css";

export function ViewFallback() {
  return (
    <motion.div
      className={styles.fallback}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={gentleSpring}
      aria-label="Loading view"
    >
      <span className={styles.heading} />
      <span className={styles.copy} />
      <span className={styles.panel} />
    </motion.div>
  );
}
