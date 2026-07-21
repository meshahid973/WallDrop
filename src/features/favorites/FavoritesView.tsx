import { useMemo } from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { gentleSpring } from "../../app/motion";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./FavoritesView.module.css";

export function FavoritesView() {
  const allWallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();

  const wallpapers = useMemo(
    () => allWallpapers.filter((item) => item.favorite),
    [allWallpapers],
  );

  return (
    <PageShell>
      <PageHeader
        title="Favorites"
        description={
          wallpapers.length
            ? `${wallpapers.length} saved wallpaper${
                wallpapers.length === 1 ? "" : "s"
              }.`
            : "Wallpapers you want to keep close."
        }
      />

      {wallpapers.length ? (
        <WallpaperGrid
          wallpapers={wallpapers}
          onPreview={setPreview}
          onFavorite={toggleFavorite}
          onDelete={remove}
        />
      ) : (
        <motion.section
          className={styles.empty}
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={gentleSpring}
        >
          <EmptyPanel
            icon={Heart}
            title="No favorites yet"
            description="Heart a wallpaper and it will appear here."
            tone="warm"
          />
        </motion.section>
      )}
    </PageShell>
  );
}
