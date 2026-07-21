import { type ReactNode, useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import styles from "./ModalShell.module.css";

const CLOSE_MS = 220;

type Props = {
  children: ReactNode;
  label: string;
  onClose: () => void;
  wide?: boolean;
};

export function ModalShell({ children, label, onClose, wide = false }: Props) {
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, CLOSE_MS);
  }, [closing, onClose]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close]);

  return (
    <div className={styles.backdrop} data-closing={closing} onMouseDown={close}>
      <section
        className={`t-modal is-open${closing ? " is-closing" : ""} ${styles.modal}`}
        data-wide={wide}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className={styles.close} type="button" aria-label="Close" onClick={close}>
          <X size={16} />
        </button>
        {children}
      </section>
    </div>
  );
}
