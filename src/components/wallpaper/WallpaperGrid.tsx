import {
  memo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { AnimatePresence } from "motion/react";
import { applyWallpaperById } from "../../services/wallpaperApplication";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { Wallpaper } from "../../types/wallpaper";
import { WallpaperCard } from "./WallpaperCard";
import styles from "./WallpaperGrid.module.css";

type WallpaperAction = (id: string) => void | Promise<unknown>;

type Props = {
  wallpapers: Wallpaper[];
  onPreview: WallpaperAction;
  onFavorite: WallpaperAction;
  onRepair: WallpaperAction;
};

const HOVER_INTENT_MS = 90;
let hasAnimatedWallpaperGrid = false;

export const WallpaperGrid = memo(function WallpaperGrid({
  wallpapers,
  onPreview,
  onFavorite,
  onRepair,
}: Props) {
  const hoverTimer = useRef<number | null>(null);
  const animateEntrance = useRef(!hasAnimatedWallpaperGrid).current;
  const currentWallpaperId = useRuntimeStore(
    (state) => state.currentWallpaperId,
  );
  const applyingWallpaperId = useRuntimeStore(
    (state) => state.applyingWallpaperId,
  );
  const appliedFeedbackId = useRuntimeStore(
    (state) => state.appliedFeedbackId,
  );
  const brokenThumbnailIds = useWallpaperStore(
    (state) => state.brokenThumbnailIds,
  );
  const thumbnailRevisions = useWallpaperStore(
    (state) => state.thumbnailRevisions,
  );
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
  );
  const markThumbnailBroken = useWallpaperStore(
    (state) => state.markThumbnailBroken,
  );

  const cancelHoverTimer = useCallback(() => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }, []);

  const requestHover = useCallback(
    (id: string | null) => {
      cancelHoverTimer();

      if (!id) {
        setHoveredWallpaper(null);
        return;
      }

      hoverTimer.current = window.setTimeout(() => {
        setHoveredWallpaper(id);
        hoverTimer.current = null;
      }, HOVER_INTENT_MS);
    },
    [cancelHoverTimer, setHoveredWallpaper],
  );

  useEffect(() => {
    hasAnimatedWallpaperGrid = true;
  }, []);

  useEffect(() => {
    const hoveredId = useWallpaperStore.getState().hoveredWallpaperId;

    if (
      hoveredId &&
      !wallpapers.some((wallpaper) => wallpaper.id === hoveredId)
    ) {
      setHoveredWallpaper(null);
    }
  }, [setHoveredWallpaper, wallpapers]);

  useEffect(
    () => () => {
      cancelHoverTimer();
      setHoveredWallpaper(null);
    },
    [cancelHoverTimer, setHoveredWallpaper],
  );

  return (
    <div
      className={styles.grid}
      onPointerLeave={() => requestHover(null)}
    >
      <AnimatePresence mode="popLayout">
        {wallpapers.map((wallpaper, index) => (
          <WallpaperCard
            key={wallpaper.id}
            wallpaper={wallpaper}
            index={index}
            animateEntrance={animateEntrance}
            current={currentWallpaperId === wallpaper.id}
            applying={applyingWallpaperId === wallpaper.id}
            applied={appliedFeedbackId === wallpaper.id}
            broken={brokenThumbnailIds.includes(wallpaper.id)}
            thumbnailRevision={
              thumbnailRevisions[wallpaper.id] ?? 0
            }
            onPreview={onPreview}
            onApply={applyWallpaperById}
            onFavorite={onFavorite}
            onRepair={onRepair}
            onThumbnailError={markThumbnailBroken}
            onHover={requestHover}
          />
        ))}
      </AnimatePresence>
    </div>
  );
});
