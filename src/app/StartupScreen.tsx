import { motion } from "motion/react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { bouncySpring } from "./motion";
import styles from "./StartupScreen.module.css";

type Props = {
  error: string | null;
  onRetry: () => void;
};

export function StartupScreen({ error, onRetry }: Props) {
  return (
    <div className={styles.screen}>
      <motion.span
        className={styles.mark}
        aria-hidden="true"
        initial={{ opacity: 0, y: 12, scale: 0.7 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={bouncySpring}
      />

      {error ? (
        <>
          <h1>Library unavailable</h1>
          <p>{error}</p>
          <motion.button
            type="button"
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.92 }}
            transition={bouncySpring}
            onClick={onRetry}
          >
            <RefreshCw size={15} />
            Try again
          </motion.button>
        </>
      ) : (
        <>
          <h1>Opening WallDrop</h1>
          <p>Loading your local library.</p>
          <motion.span
            className={styles.progress}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8 }}
          />
        </>
      )}

      {error && <AlertTriangle className={styles.errorIcon} size={18} />}
    </div>
  );
}
