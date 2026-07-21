import { Heart, Maximize2, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { gentleSpring, motionEase } from "../../app/motion";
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
        y: 28,
        scale: 0.96,
        filter: "blur(7px)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      }}
      exit={{
        opacity: 0,
        y: 18,
        scale: 0.97,
        filter: "blur(5px)",
      }}
      transition={{
        delay: Math.min(index * 0.07, 0.35),
        duration: 0.54,
        ease: motionEase,
        layout: gentleSpring,
      }}
      whileHover={{ y: -7, scale: 1.012 }}
      whileTap={{ scale: 0.988 }}
      onClick={onPreview}
    >
      <motion.div className={`t-resize ${styles.media}`} whileHover="hover">
        <motion.img
          src={wallpaperAssetUrl(wallpaper.thumbnailPath)}
          alt=""
          loading="lazy"
          variants={{
            hover: {
              scale: 1.055,
              y: -2,
            },
          }}
          transition={{ duration: 0.58, ease: motionEase }}
        />

        <motion.div
          className={styles.actions}
          variants={{
            hover: {
              opacity: 1,
              transition: { duration: 0.3, ease: motionEase },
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
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            transition={gentleSpring}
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
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            transition={gentleSpring}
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
                transition: { duration: 0.32, ease: motionEase },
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
        transition={{ duration: 0.38, ease: motionEase }}
      />
    </motion.article>
  );
}
