import { memo, useCallback, useEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { Wallpaper } from "../../types/wallpaper";
import { WallpaperCard } from "./WallpaperCard";
import styles from "./WallpaperGrid.module.css";

type WallpaperAction = (id: string) => void | Promise<unknown>;

type Props = {
  wallpapers: Wallpaper[];
  onPreview: WallpaperAction;
  onFavorite: WallpaperAction;
  onDelete: WallpaperAction;
};

const HOVER_INTENT_MS = 90;

export const WallpaperGrid = memo(function WallpaperGrid({
  wallpapers,
  onPreview,
  onFavorite,
  onDelete,
}: Props) {
  const hoverTimer = useRef<number | null>(null);
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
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
            onPreview={onPreview}
            onFavorite={onFavorite}
            onDelete={onDelete}
            onHover={requestHover}
          />
        ))}
      </AnimatePresence>
    </div>
  );
});
