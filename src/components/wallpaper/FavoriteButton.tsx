import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { gentleSpring, motionEase } from "../../app/motion";
import styles from "./FavoriteButton.module.css";

type Props = {
  active: boolean;
  label?: string;
  compact?: boolean;
  onToggle: () => void;
};

const particles = [
  { x: -17, y: -23, delay: 0 },
  { x: 0, y: -29, delay: 0.035 },
  { x: 17, y: -22, delay: 0.07 },
];

export function FavoriteButton({
  active,
  label,
  compact = false,
  onToggle,
}: Props) {
  const [burst, setBurst] = useState(0);

  function handleToggle() {
    if (!active) {
      setBurst((value) => value + 1);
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
      whileHover={{ y: -2, scale: 1.025 }}
      whileTap={{ scale: 0.9 }}
      transition={gentleSpring}
      onClick={(event) => {
        event.stopPropagation();
        handleToggle();
      }}
    >
      <span className={styles.iconWrap}>
        <AnimatePresence initial={false}>
          <motion.span
            key={active ? "active" : "inactive"}
            className={styles.mainHeart}
            initial={{ scale: 0.72, opacity: 0.45 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.72, opacity: 0 }}
            transition={gentleSpring}
          >
            <Heart
              size={compact ? 16 : 17}
              fill={active ? "currentColor" : "none"}
              strokeWidth={1.9}
            />
          </motion.span>
        </AnimatePresence>

        <AnimatePresence>
          {burst > 0 &&
            particles.map((particle, index) => (
              <motion.span
                key={`${burst}-${index}`}
                className={styles.particle}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.45 }}
                animate={{
                  x: particle.x,
                  y: particle.y,
                  opacity: [0, 1, 0],
                  scale: [0.45, 0.9, 0.68],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.58,
                  delay: particle.delay,
                  ease: motionEase,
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
}
