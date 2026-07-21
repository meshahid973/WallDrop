import { motion } from "motion/react";
import { motionEase } from "../../app/motion";
import { Heart } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./FavoritesView.module.css";

export function FavoritesView() {
  const wallpapers = useWallpaperStore((state) =>
    state.wallpapers.filter((item) => item.favorite),
  );
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();

  return (
    <PageShell>
      <PageHeader
        kicker="Saved"
        title="Favorites"
        description="The wallpapers you always want close at hand."
      />

      {wallpapers.length ? (
        <WallpaperGrid
          wallpapers={wallpapers}
          onPreview={setPreview}
          onFavorite={(id) => void toggleFavorite(id)}
          onDelete={(id) => void remove(id)}
        />
      ) : (
        <motion.section
          className={styles.empty}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.54, ease: motionEase }}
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
