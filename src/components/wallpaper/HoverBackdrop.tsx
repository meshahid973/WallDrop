import { AnimatePresence, motion } from "motion/react";
import { motionEase } from "../../app/motion";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./HoverBackdrop.module.css";

export function HoverBackdrop() {
  const appliedFeedbackId = useRuntimeStore(
    (state) => state.appliedFeedbackId,
  );
  const hoveredWallpaperId = useWallpaperStore(
    (state) => state.hoveredWallpaperId,
  );
  const targetId = appliedFeedbackId ?? hoveredWallpaperId;
  const wallpaper = useWallpaperStore((state) => {
    if (!targetId) return undefined;

    return state.wallpapers.find((item) => item.id === targetId);
  });
  const broken = useWallpaperStore((state) =>
    targetId
      ? state.brokenThumbnailIds.includes(targetId)
      : false,
  );
  const revision = useWallpaperStore((state) =>
    targetId
      ? state.thumbnailRevisions[targetId] ?? 0
      : 0,
  );
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
  );
  const markThumbnailBroken = useWallpaperStore(
    (state) => state.markThumbnailBroken,
  );

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <AnimatePresence mode="sync">
        {wallpaper && (
          <motion.div
            key={`${wallpaper.id}-${revision}-${appliedFeedbackId ? "applied" : "hover"}`}
            className={styles.layer}
            data-applied={appliedFeedbackId === wallpaper.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: motionEase }}
          >
            <img
              src={wallpaperAssetUrl(
                broken ? wallpaper.filePath : wallpaper.thumbnailPath,
                broken ? 0 : revision,
              )}
              alt=""
              draggable={false}
              decoding="async"
              onError={() => {
                if (!broken) {
                  markThumbnailBroken(wallpaper.id);
                }

                if (!appliedFeedbackId) {
                  setHoveredWallpaper(null);
                }
              }}
            />
            <span />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
