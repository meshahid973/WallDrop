import { AnimatePresence, motion } from "motion/react";
import { Check, MonitorUp } from "lucide-react";
import { quickSpring } from "../../app/motion";
import styles from "./ApplyIndicator.module.css";

export type ApplyVisualState = "idle" | "loading" | "success";

type Props = {
  state: ApplyVisualState;
  size?: number;
};

export function ApplyIndicator({ state, size = 16 }: Props) {
  return (
    <span className={styles.indicator} aria-hidden="true">
      <AnimatePresence initial={false} mode="popLayout">
        {state === "loading" ? (
          <motion.span
            key="loading"
            className={styles.dots}
            initial={{ opacity: 0, scale: 0.76 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.76 }}
            transition={quickSpring}
          >
            <i />
            <i />
            <i />
          </motion.span>
        ) : state === "success" ? (
          <motion.span
            key="success"
            className={styles.success}
            initial={{ opacity: 0, scale: 0.45, y: 3 }}
            animate={{ opacity: 1, scale: [0.45, 1.22, 1], y: 0 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.38 }}
          >
            <Check size={size} strokeWidth={2.4} />
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={quickSpring}
          >
            <MonitorUp size={size} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
