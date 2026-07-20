import { Check } from "lucide-react";
import { ModalShell } from "./ModalShell";
import styles from "./ImportSuccessModal.module.css";

type Props = {
  count: number;
  skipped: number;
  onClose: () => void;
};

export function ImportSuccessModal({ count, skipped, onClose }: Props) {
  return (
    <ModalShell label="Wallpaper import complete" onClose={onClose}>
      <div className={styles.content}>
        <span className={`t-success-check ${styles.check}`} data-state="in" aria-hidden="true">
          <Check size={32} strokeWidth={2.2} />
        </span>
        <span className={styles.kicker}>Import complete</span>
        <h2>{count ? `${count} wallpaper${count === 1 ? "" : "s"} added.` : "Nothing new to add."}</h2>
        <p>
          {skipped
            ? `${skipped} duplicate${skipped === 1 ? " was" : "s were"} skipped.`
            : "Your local library is ready."}
        </p>
        <button type="button" onClick={onClose}>Done</button>
      </div>
    </ModalShell>
  );
}
