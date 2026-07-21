import { AnimatePresence, motion } from "motion/react";
import { motionEase } from "../../app/motion";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./HoverBackdrop.module.css";

export function HoverBackdrop() {
  const wallpaper = useWallpaperStore((state) => {
    if (!state.hoveredWallpaperId) return undefined;

    return state.wallpapers.find(
      (item) => item.id === state.hoveredWallpaperId,
    );
  });
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
  );

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <AnimatePresence mode="sync">
        {wallpaper && (
          <motion.div
            key={wallpaper.id}
            className={styles.layer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: motionEase }}
          >
            <img
              src={wallpaperAssetUrl(wallpaper.thumbnailPath)}
              alt=""
              decoding="async"
              draggable={false}
              onError={() => setHoveredWallpaper(null)}
            />
            <span />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
