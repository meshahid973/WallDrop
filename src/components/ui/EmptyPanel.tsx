import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import styles from "./EmptyPanel.module.css";

type Tone = "accent" | "warm" | "neutral";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: Tone;
};

export function EmptyPanel({
  icon: Icon,
  title,
  description,
  tone = "neutral",
}: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={styles.panel}
      data-tone={tone}
      initial={reduceMotion ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={styles.icon}>
        <Icon size={19} strokeWidth={1.7} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </motion.div>
  );
}
