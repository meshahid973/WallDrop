import {
  AnimatePresence,
  LayoutGroup,
  motion,
} from "motion/react";
import type { Wallpaper } from "../../types/wallpaper";
import { WallpaperCard } from "./WallpaperCard";
import styles from "./WallpaperGrid.module.css";

type Props = {
  wallpapers: Wallpaper[];
  onPreview: (id: string) => void;
  onFavorite: (id: string) => void;
  onDelete: (id: string) => void;
};

export function WallpaperGrid({
  wallpapers,
  onPreview,
  onFavorite,
  onDelete,
}: Props) {
  return (
    <LayoutGroup>
      <motion.div className={styles.grid} layout>
        <AnimatePresence mode="popLayout">
          {wallpapers.map((wallpaper, index) => (
            <WallpaperCard
              key={wallpaper.id}
              wallpaper={wallpaper}
              index={index}
              onPreview={() => onPreview(wallpaper.id)}
              onFavorite={() => onFavorite(wallpaper.id)}
              onDelete={() => onDelete(wallpaper.id)}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
