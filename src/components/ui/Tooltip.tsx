import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionEase } from "../../app/motion";
import styles from "./Tooltip.module.css";

type Props = {
  children: ReactNode;
  label: string;
  align?: "start" | "center" | "end";
  delay?: number;
};

export function Tooltip({
  children,
  label,
  align = "center",
  delay = 500,
}: Props) {
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | null>(null);

  function clearTimer() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }

  function show() {
    clearTimer();

    timer.current = window.setTimeout(() => {
      setVisible(true);
      timer.current = null;
    }, delay);
  }

  function hide() {
    clearTimer();
    setVisible(false);
  }

  useEffect(
    () => () => {
      clearTimer();
    },
    [],
  );

  return (
    <span
      className={styles.anchor}
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocusCapture={show}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          hide();
        }
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape") hide();
      }}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <span
            className={styles.positioner}
            data-align={align}
            role="tooltip"
          >
            <motion.span
              className={styles.tooltip}
              initial={{ opacity: 0, y: -3, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -2, scale: 0.98 }}
              transition={{ duration: 0.12, ease: motionEase }}
            >
              {label}
            </motion.span>
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}
