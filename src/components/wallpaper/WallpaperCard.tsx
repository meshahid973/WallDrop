import {
  Heart,
  Maximize2,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import type { Wallpaper } from "../../types/wallpaper";
import styles from "./WallpaperCard.module.css";

type Props = {
  wallpaper: Wallpaper;
  index?: number;
  onPreview: () => void;
  onFavorite: () => void;
  onDelete: () => void;
};

export function WallpaperCard({
  wallpaper,
  index = 0,
  onPreview,
  onFavorite,
  onDelete,
}: Props) {
  return (
    <motion.article
      className={styles.card}
      layout
      initial={{
        opacity: 0,
        y: 26,
        scale: 0.94,
        filter: "blur(6px)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      }}
      exit={{
        opacity: 0,
        y: 16,
        scale: 0.94,
        filter: "blur(5px)",
      }}
      transition={{
        delay: Math.min(index * 0.055, 0.28),
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
        layout: {
          type: "spring",
          stiffness: 330,
          damping: 30,
        },
      }}
      whileHover={{
        y: -9,
        scale: 1.018,
        rotate: index % 2 === 0 ? -0.45 : 0.45,
      }}
      whileTap={{ scale: 0.985 }}
      onClick={onPreview}
    >
      <motion.div
        className={`t-resize ${styles.media}`}
        whileHover="hover"
      >
        <motion.img
          src={wallpaperAssetUrl(wallpaper.thumbnailPath)}
          alt=""
          loading="lazy"
          variants={{
            hover: {
              scale: 1.07,
              x: index % 2 === 0 ? 4 : -4,
            },
          }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.div
          className={styles.actions}
          variants={{
            hover: {
              opacity: 1,
            },
          }}
        >
          <motion.button
            type="button"
            aria-label={
              wallpaper.favorite
                ? "Remove from favorites"
                : "Add to favorites"
            }
            whileHover={{ y: -3, rotate: -5 }}
            whileTap={{ scale: 0.9 }}
            onClick={(event) => {
              event.stopPropagation();
              onFavorite();
            }}
          >
            <Heart
              size={16}
              fill={wallpaper.favorite ? "currentColor" : "none"}
            />
          </motion.button>

          <motion.button
            type="button"
            aria-label="Delete wallpaper"
            whileHover={{ y: -3, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={16} />
          </motion.button>

          <motion.span
            className={styles.expand}
            variants={{
              hover: {
                x: 0,
                opacity: 1,
              },
            }}
          >
            <Maximize2 size={15} />
          </motion.span>
        </motion.div>
      </motion.div>

      <div className={styles.meta}>
        <div>
          <strong title={wallpaper.name}>{wallpaper.name}</strong>
          <span>
            {wallpaper.width} × {wallpaper.height}
          </span>
        </div>
        <small>{wallpaper.format}</small>
      </div>

      <motion.span
        className={styles.accentLine}
        initial={{ scaleX: 0 }}
        whileHover={{ scaleX: 1 }}
      />
    </motion.article>
  );
}
