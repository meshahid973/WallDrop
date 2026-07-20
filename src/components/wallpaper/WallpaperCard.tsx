import { Heart, Maximize2, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import type { Wallpaper } from "../../types/wallpaper";
import styles from "./WallpaperCard.module.css";

type Props = {
  wallpaper: Wallpaper;
  onPreview: () => void;
  onFavorite: () => void;
  onDelete: () => void;
};

export function WallpaperCard({ wallpaper, onPreview, onFavorite, onDelete }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      className={styles.card}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onClick={onPreview}
    >
      <div className={`t-resize ${styles.media}`}>
        <img src={wallpaperAssetUrl(wallpaper.thumbnailPath)} alt="" loading="lazy" />
        <div className={styles.actions}>
          <button
            type="button"
            aria-label={wallpaper.favorite ? "Remove from favorites" : "Add to favorites"}
            onClick={(event) => {
              event.stopPropagation();
              onFavorite();
            }}
          >
            <Heart size={16} fill={wallpaper.favorite ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            aria-label="Delete wallpaper"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={16} />
          </button>
          <span className={styles.expand}><Maximize2 size={15} /></span>
        </div>
      </div>

      <div className={styles.meta}>
        <div>
          <strong title={wallpaper.name}>{wallpaper.name}</strong>
          <span>{wallpaper.width} × {wallpaper.height}</span>
        </div>
        <small>{wallpaper.format}</small>
      </div>
    </motion.article>
  );
}
