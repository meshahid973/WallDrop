import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { softSpring } from "../../app/motion";
import styles from "./EmptyPanel.module.css";

type Tone = "accent" | "warm" | "neutral";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: Tone;
  action?: ReactNode;
};

export function EmptyPanel({
  icon: Icon,
  title,
  description,
  tone = "neutral",
  action,
}: Props) {
  return (
    <motion.div
      className={styles.panel}
      data-tone={tone}
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={softSpring}
    >
      <motion.span
        className={styles.icon}
        initial={{ y: 6, scale: 0.82 }}
        animate={{ y: 0, scale: 1 }}
        transition={softSpring}
      >
        <Icon size={20} strokeWidth={1.65} />
      </motion.span>

      <div className={styles.copy}>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      {action && <div className={styles.action}>{action}</div>}
    </motion.div>
  );
}
