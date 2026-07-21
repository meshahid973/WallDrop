import { motion } from "motion/react";
import { Check } from "lucide-react";
import { bouncySpring } from "../../app/motion";
import { ModalShell } from "./ModalShell";
import styles from "./ImportSuccessModal.module.css";

type Props = {
  count: number;
  duplicates: number;
  rejected: number;
  onClose: () => void;
};

export function ImportSuccessModal({
  count,
  duplicates,
  rejected,
  onClose,
}: Props) {
  const notes = [
    duplicates
      ? `${duplicates} duplicate${duplicates === 1 ? "" : "s"} skipped`
      : null,
    rejected
      ? `${rejected} file${rejected === 1 ? "" : "s"} could not be imported`
      : null,
  ].filter(Boolean);

  return (
    <ModalShell label="Wallpaper import complete" onClose={onClose}>
      <div className={styles.content}>
        <span
          className={`t-success-check ${styles.check}`}
          data-state="in"
          aria-hidden="true"
        >
          <Check size={32} strokeWidth={2.2} />
        </span>

        <span className={styles.kicker}>Import complete</span>
        <h2>
          {count
            ? `${count} wallpaper${count === 1 ? "" : "s"} added.`
            : "Nothing new to add."}
        </h2>
        <p>{notes.length ? `${notes.join(" · ")}.` : "Your local library is ready."}</p>

        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.03 }}
          whileTap={{ scale: 0.9 }}
          transition={bouncySpring}
          onClick={onClose}
        >
          Done
        </motion.button>
      </div>
    </ModalShell>
  );
}
