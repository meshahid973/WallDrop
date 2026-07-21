import { memo, type FocusEvent, type KeyboardEvent } from "react";
import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { bouncySpring } from "../../app/motion";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import type { Wallpaper } from "../../types/wallpaper";
import { FavoriteButton } from "./FavoriteButton";
import styles from "./WallpaperCard.module.css";

type WallpaperAction = (id: string) => void | Promise<unknown>;

type Props = {
  wallpaper: Wallpaper;
  index?: number;
  onPreview: WallpaperAction;
  onFavorite: WallpaperAction;
  onDelete: WallpaperAction;
  onHover: (id: string | null) => void;
};

export const WallpaperCard = memo(function WallpaperCard({
  wallpaper,
  index = 0,
  onPreview,
  onFavorite,
  onDelete,
  onHover,
}: Props) {
  function openPreview() {
    void onPreview(wallpaper.id);
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      onHover(null);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openPreview();
  }

  return (
    <motion.article
      className={styles.card}
      tabIndex={0}
      aria-label={`Preview ${wallpaper.name}`}
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{
        delay: Math.min(index * 0.035, 0.18),
        ...bouncySpring,
      }}
      whileHover={{ y: -7, scale: 1.018 }}
      whileTap={{ y: 1, scale: 0.97 }}
      onPointerEnter={() => onHover(wallpaper.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(wallpaper.id)}
      onBlur={handleBlur}
      onClick={openPreview}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.media}>
        <img
          src={wallpaperAssetUrl(wallpaper.thumbnailPath)}
          alt=""
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          draggable={false}
        />

        <div className={styles.actions}>
          <FavoriteButton
            compact
            active={wallpaper.favorite}
            onToggle={() => void onFavorite(wallpaper.id)}
          />

          <button
            className={styles.deleteButton}
            type="button"
            aria-label="Delete wallpaper"
            onClick={(event) => {
              event.stopPropagation();
              void onDelete(wallpaper.id);
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className={styles.meta}>
        <strong title={wallpaper.name}>{wallpaper.name}</strong>
        <span>
          {wallpaper.width} × {wallpaper.height}
        </span>
      </div>
    </motion.article>
  );
});
