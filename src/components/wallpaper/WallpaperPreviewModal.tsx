import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import {
  bouncySpring,
  riseItem,
  staggerContainer,
} from "../../app/motion";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import type { Wallpaper } from "../../types/wallpaper";
import { ModalShell } from "../ui/ModalShell";
import { FavoriteButton } from "./FavoriteButton";
import styles from "./WallpaperPreviewModal.module.css";

type Props = {
  wallpaper: Wallpaper;
  onClose: () => void;
  onFavorite: () => void;
  onDelete: () => void;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function WallpaperPreviewModal({
  wallpaper,
  onClose,
  onFavorite,
  onDelete,
}: Props) {
  return (
    <ModalShell label={`Preview ${wallpaper.name}`} onClose={onClose} wide>
      <motion.div
        className={styles.layout}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div className={styles.preview} variants={riseItem}>
          <motion.img
            src={wallpaperAssetUrl(wallpaper.filePath)}
            alt={wallpaper.name}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={bouncySpring}
          />
        </motion.div>

        <motion.aside className={styles.details} variants={riseItem}>
          <span>Wallpaper</span>
          <h2>{wallpaper.name}</h2>
          <p>
            {wallpaper.width} × {wallpaper.height} · {wallpaper.format} ·{" "}
            {formatBytes(wallpaper.fileSize)}
          </p>

          <div className={styles.actions}>
            <FavoriteButton
              active={wallpaper.favorite}
              label="Favorite"
              onToggle={onFavorite}
            />

            <motion.button
              className={styles.delete}
              type="button"
              whileHover={{ y: -3, scale: 1.035 }}
              whileTap={{ scale: 0.9 }}
              transition={bouncySpring}
              onClick={onDelete}
            >
              <Trash2 size={16} />
              Delete
            </motion.button>
          </div>
        </motion.aside>
      </motion.div>
    </ModalShell>
  );
}
