import type { Wallpaper } from "../../types/wallpaper";
import { WallpaperCard } from "./WallpaperCard";
import styles from "./WallpaperGrid.module.css";

type Props = {
  wallpapers: Wallpaper[];
  onPreview: (id: string) => void;
  onFavorite: (id: string) => void;
  onDelete: (id: string) => void;
};

export function WallpaperGrid({ wallpapers, onPreview, onFavorite, onDelete }: Props) {
  return (
    <div className={styles.grid}>
      {wallpapers.map((wallpaper) => (
        <WallpaperCard
          key={wallpaper.id}
          wallpaper={wallpaper}
          onPreview={() => onPreview(wallpaper.id)}
          onFavorite={() => onFavorite(wallpaper.id)}
          onDelete={() => onDelete(wallpaper.id)}
        />
      ))}
    </div>
  );
}
