import { memo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { bouncySpring, motionEase } from "../../app/motion";
import styles from "./FavoriteButton.module.css";

type Props = {
  active: boolean;
  label?: string;
  compact?: boolean;
  onToggle: () => void;
};

const particles = [
  { x: -21, y: -19, delay: 0 },
  { x: -10, y: -31, delay: 0.025 },
  { x: 8, y: -34, delay: 0.05 },
  { x: 22, y: -20, delay: 0.075 },
];

export const FavoriteButton = memo(function FavoriteButton({
  active,
  label,
  compact = false,
  onToggle,
}: Props) {
  const [burstId, setBurstId] = useState<number | null>(null);

  function handleToggle() {
    if (!active) {
      setBurstId(Date.now());
    }

    onToggle();
  }

  return (
    <motion.button
      className={styles.button}
      data-active={active}
      data-compact={compact}
      type="button"
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      whileHover={{ y: -3, scale: 1.08 }}
      whileTap={{ scale: 0.82 }}
      transition={bouncySpring}
      onClick={(event) => {
        event.stopPropagation();
        handleToggle();
      }}
    >
      <span className={styles.iconWrap}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={active ? "active" : "inactive"}
            className={styles.mainHeart}
            initial={{ scale: 0.45, opacity: 0.4 }}
            animate={
              active
                ? { scale: [0.45, 1.32, 0.9, 1], opacity: 1 }
                : { scale: 1, opacity: 1 }
            }
            exit={{ scale: 0.45, opacity: 0 }}
            transition={
              active
                ? { duration: 0.48, times: [0, 0.48, 0.76, 1], ease: motionEase }
                : bouncySpring
            }
          >
            <Heart
              size={compact ? 16 : 17}
              fill={active ? "currentColor" : "none"}
              strokeWidth={1.9}
            />
          </motion.span>
        </AnimatePresence>

        <AnimatePresence>
          {burstId !== null &&
            particles.map((particle, index) => (
              <motion.span
                key={`${burstId}-${index}`}
                className={styles.particle}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                animate={{
                  x: particle.x,
                  y: particle.y,
                  opacity: [0, 1, 0],
                  scale: [0.3, 1.1, 0.6],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.62,
                  delay: particle.delay,
                  ease: motionEase,
                }}
                onAnimationComplete={() => {
                  if (index === particles.length - 1) {
                    setBurstId(null);
                  }
                }}
              >
                <Heart size={9} fill="currentColor" strokeWidth={0} />
              </motion.span>
            ))}
        </AnimatePresence>
      </span>

      {label && (
        <span className={styles.label}>
          {active ? "Favorited" : label}
        </span>
      )}
    </motion.button>
  );
});
