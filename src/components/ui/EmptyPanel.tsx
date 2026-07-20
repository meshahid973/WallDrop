import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";

type EmptyPanelProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  compact?: boolean;
};

export function EmptyPanel({
  icon: Icon,
  title,
  description,
  compact = false,
}: EmptyPanelProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`empty-panel${compact ? " empty-panel--compact" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="empty-panel__icon">
        <Icon size={20} strokeWidth={1.6} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </motion.div>
  );
}
