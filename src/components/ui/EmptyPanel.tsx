import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { smoothTransition } from "../../app/motion";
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
      initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={smoothTransition}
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
