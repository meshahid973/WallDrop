import { Heart, Trash2 } from "lucide-react";
import { ModalShell } from "../ui/ModalShell";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import type { Wallpaper } from "../../types/wallpaper";
import styles from "./WallpaperPreviewModal.module.css";

type Props = {
  wallpaper: Wallpaper;
  onClose: () => void;
  onFavorite: () => void;
  onDelete: () => void;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function WallpaperPreviewModal({ wallpaper, onClose, onFavorite, onDelete }: Props) {
  return (
    <ModalShell label={`Preview ${wallpaper.name}`} onClose={onClose} wide>
      <div className={styles.layout}>
        <div className={styles.preview}>
          <img src={wallpaperAssetUrl(wallpaper.filePath)} alt={wallpaper.name} />
        </div>
        <aside className={styles.details}>
          <span>Wallpaper</span>
          <h2>{wallpaper.name}</h2>
          <p>{wallpaper.width} × {wallpaper.height} · {wallpaper.format} · {formatBytes(wallpaper.fileSize)}</p>
          <div className={styles.actions}>
            <button type="button" onClick={onFavorite}>
              <Heart size={16} fill={wallpaper.favorite ? "currentColor" : "none"} />
              {wallpaper.favorite ? "Favorited" : "Favorite"}
            </button>
            <button className={styles.delete} type="button" onClick={onDelete}>
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </aside>
      </div>
    </ModalShell>
  );
}
