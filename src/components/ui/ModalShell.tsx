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
import { quickSpring, softSpring } from "../../app/motion";
import styles from "./ModalShell.module.css";

const CLOSE_MS = 170;
const FOCUSABLE = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");
const AUTOFOCUS = "[data-autofocus]:not([disabled])";

type Props = {
  children: ReactNode;
  label: string;
  onClose: () => void;
  onDialogKeyDown?: (event: ReactKeyboardEvent<HTMLElement>) => boolean;
  wide?: boolean;
};

export function ModalShell({
  children,
  label,
  onClose,
  onDialogKeyDown,
  wide = false,
}: Props) {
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
      const preferred =
        modalRef.current?.querySelector<HTMLElement>(AUTOFOCUS);
      const first =
        modalRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      (preferred ?? first ?? modalRef.current)?.focus();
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
    if (onDialogKeyDown?.(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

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
      transition={{ duration: closing ? 0.14 : 0.18 }}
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
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={
          closing
            ? { opacity: 0, y: 8, scale: 0.985 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          closing
            ? { duration: 0.14 }
            : { ...softSpring, delay: 0.045 }
        }
        onKeyDown={handleKeyDown}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <motion.button
          className={styles.close}
          type="button"
          aria-label="Close"
          whileHover={{ y: -2, scale: 1.07 }}
          whileTap={{ scale: 0.88 }}
          transition={quickSpring}
          onClick={close}
        >
          <X size={16} />
        </motion.button>
        {children}
      </motion.section>
    </motion.div>
  );
}
