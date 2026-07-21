import { useMemo } from "react";
import { motion } from "motion/react";
import { Heart, Shuffle } from "lucide-react";
import { motionEase, riseItem, staggerContainer } from "../../app/motion";
import { ActionButton } from "../../components/ui/ActionButton";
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
  const { previewRandom, remove, toggleFavorite } = useWallpaperActions();

  const wallpapers = useMemo(
    () => allWallpapers.filter((item) => item.favorite),
    [allWallpapers],
  );

  return (
    <PageShell>
      <PageHeader
        kicker="Saved"
        title="Favorites"
        description={
          wallpapers.length
            ? `${wallpapers.length} favorite wallpaper${
                wallpapers.length === 1 ? "" : "s"
              }, ready whenever you are.`
            : "The wallpapers you always want close at hand."
        }
        action={
          wallpapers.length ? (
            <ActionButton
              icon={<Shuffle size={15} />}
              onClick={() => previewRandom(wallpapers)}
            >
              Surprise me
            </ActionButton>
          ) : undefined
        }
      />

      {wallpapers.length ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div className={styles.summary} variants={riseItem}>
            <span className={styles.summaryIcon}>
              <Heart size={16} fill="currentColor" />
            </span>
            <div>
              <strong>Your saved collection</strong>
              <span>Favorite changes are stored locally.</span>
            </div>
          </motion.div>

          <WallpaperGrid
            wallpapers={wallpapers}
            onPreview={setPreview}
            onFavorite={(id) => void toggleFavorite(id)}
            onDelete={(id) => void remove(id)}
          />
        </motion.div>
      ) : (
        <motion.section
          className={styles.empty}
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.14, duration: 0.58, ease: motionEase }}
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
