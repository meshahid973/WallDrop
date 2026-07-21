import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { gentleSpring } from "../../app/motion";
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
  return (
    <motion.div
      className={styles.panel}
      data-tone={tone}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={gentleSpring}
    >
      <motion.span
        className={styles.icon}
        initial={{ y: 8, scale: 0.78 }}
        animate={{ y: 0, scale: 1 }}
        transition={gentleSpring}
      >
        <Icon size={19} strokeWidth={1.7} />
      </motion.span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </motion.div>
  );
}
