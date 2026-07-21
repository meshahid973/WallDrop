import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { bouncySpring } from "../../app/motion";
import styles from "./ModalShell.module.css";

const CLOSE_MS = 220;
const FOCUSABLE = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

type Props = {
  children: ReactNode;
  label: string;
  onClose: () => void;
  wide?: boolean;
};

export function ModalShell({ children, label, onClose, wide = false }: Props) {
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const modalRef = useRef<HTMLElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    if (closing) return;

    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, CLOSE_MS);
  }, [closing, onClose]);

  useEffect(() => {
    previousFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const frame = window.requestAnimationFrame(() => {
      const first =
        modalRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? modalRef.current)?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);

      if (closeTimer.current !== null) {
        window.clearTimeout(closeTimer.current);
      }

      if (previousFocus.current?.isConnected) {
        previousFocus.current.focus();
      }
    };
  }, []);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab" || !modalRef.current) return;

    const focusable = Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    );

    if (!focusable.length) {
      event.preventDefault();
      modalRef.current.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <motion.div
      className={styles.backdrop}
      data-closing={closing}
      initial={{ opacity: 0 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration: closing ? 0.2 : 0.28 }}
      onMouseDown={close}
    >
      <motion.section
        ref={modalRef}
        className={styles.modal}
        data-wide={wide}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        initial={{ opacity: 0, y: 28, scale: 0.9 }}
        animate={
          closing
            ? { opacity: 0, y: 18, scale: 0.96 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={closing ? { duration: 0.2 } : bouncySpring}
        onKeyDown={handleKeyDown}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <motion.button
          className={styles.close}
          type="button"
          aria-label="Close"
          whileHover={{ y: -3, scale: 1.08 }}
          whileTap={{ scale: 0.88 }}
          transition={bouncySpring}
          onClick={close}
        >
          <X size={16} />
        </motion.button>
        {children}
      </motion.section>
    </motion.div>
  );
}
