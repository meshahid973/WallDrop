import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence } from "motion/react";
import { useLibrarySessionStore } from "../../stores/librarySessionStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { Wallpaper } from "../../types/wallpaper";
import {
  WallpaperCardContainer,
} from "./WallpaperCardContainer";
import type { GridNavigationKey } from "./WallpaperCard";
import styles from "./WallpaperGrid.module.css";

type WallpaperAction = (id: string) => void | Promise<unknown>;

type Props = {
  wallpapers: Wallpaper[];
  onPreview: WallpaperAction;
  onFavorite: WallpaperAction;
  onRepair: WallpaperAction;
  focusMemory?: "library";
};

const HOVER_INTENT_MS = 90;
let hasAnimatedWallpaperGrid = false;

type DirectionCandidate = {
  id: string;
  score: number;
};

export const WallpaperGrid = memo(function WallpaperGrid({
  wallpapers,
  onPreview,
  onFavorite,
  onRepair,
  focusMemory,
}: Props) {
  const hoverTimer = useRef<number | null>(null);
  const cardElements = useRef(new Map<string, HTMLElement>());
  const animateEntrance = useRef(!hasAnimatedWallpaperGrid).current;
  const rememberedFocusedId = useLibrarySessionStore(
    (state) => state.focusedWallpaperId,
  );
  const setRememberedFocusedId = useLibrarySessionStore(
    (state) => state.setFocusedWallpaper,
  );
  const [localFocusedId, setLocalFocusedId] = useState<string | null>(
    wallpapers[0]?.id ?? null,
  );
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
  );

  const focusedId =
    focusMemory === "library"
      ? rememberedFocusedId
      : localFocusedId;

  const fallbackId = wallpapers[0]?.id ?? null;
  const rovingId =
    focusedId && wallpapers.some((item) => item.id === focusedId)
      ? focusedId
      : fallbackId;

  const setFocusedId = useCallback(
    (id: string | null) => {
      if (focusMemory === "library") {
        setRememberedFocusedId(id);
      } else {
        setLocalFocusedId(id);
      }
    },
    [focusMemory, setRememberedFocusedId],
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

  const registerCard = useCallback(
    (id: string, node: HTMLElement | null) => {
      if (node) {
        cardElements.current.set(id, node);
      } else {
        cardElements.current.delete(id);
      }
    },
    [],
  );

  const focusCard = useCallback(
    (id: string) => {
      setFocusedId(id);

      window.requestAnimationFrame(() => {
        cardElements.current.get(id)?.focus();
      });
    },
    [setFocusedId],
  );

  const navigate = useCallback(
    (id: string, key: GridNavigationKey) => {
      if (!wallpapers.length) return;

      if (key === "Home") {
        focusCard(wallpapers[0].id);
        return;
      }

      if (key === "End") {
        focusCard(wallpapers[wallpapers.length - 1].id);
        return;
      }

      const current = cardElements.current.get(id);
      if (!current) return;

      const currentRect = current.getBoundingClientRect();
      const currentX = currentRect.left + currentRect.width / 2;
      const currentY = currentRect.top + currentRect.height / 2;
      let best: DirectionCandidate | null = null;

      for (const wallpaper of wallpapers) {
        if (wallpaper.id === id) continue;

        const candidate = cardElements.current.get(wallpaper.id);
        if (!candidate) continue;

        const rect = candidate.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const dx = x - currentX;
        const dy = y - currentY;

        let primary = 0;
        let cross = 0;

        if (key === "ArrowRight" && dx > 4) {
          primary = dx;
          cross = Math.abs(dy) * 2.4;
        } else if (key === "ArrowLeft" && dx < -4) {
          primary = -dx;
          cross = Math.abs(dy) * 2.4;
        } else if (key === "ArrowDown" && dy > 4) {
          primary = dy;
          cross = Math.abs(dx) * 1.35;
        } else if (key === "ArrowUp" && dy < -4) {
          primary = -dy;
          cross = Math.abs(dx) * 1.35;
        } else {
          continue;
        }

        const score = primary + cross;

        if (!best || score < best.score) {
          best = {
            id: wallpaper.id,
            score,
          };
        }
      }

      if (best) {
        focusCard(best.id);
        return;
      }

      const index = wallpapers.findIndex((item) => item.id === id);
      const offset =
        key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
      const fallback = wallpapers[index + offset];

      if (fallback) focusCard(fallback.id);
    },
    [focusCard, wallpapers],
  );

  useEffect(() => {
    hasAnimatedWallpaperGrid = true;
  }, []);

  useEffect(() => {
    if (rovingId !== focusedId) {
      setFocusedId(rovingId);
    }
  }, [focusedId, rovingId, setFocusedId]);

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
      role="grid"
      aria-label="Wallpapers"
      onPointerLeave={() => requestHover(null)}
    >
      <AnimatePresence initial={false}>
        {wallpapers.map((wallpaper, index) => (
          <WallpaperCardContainer
            key={wallpaper.id}
            wallpaper={wallpaper}
            index={index}
            animateEntrance={animateEntrance}
            tabIndex={wallpaper.id === rovingId ? 0 : -1}
            setSize={wallpapers.length}
            registerCard={registerCard}
            onPreview={onPreview}
            onFavorite={onFavorite}
            onRepair={onRepair}
            onHover={requestHover}
            onFocusCard={setFocusedId}
            onNavigate={navigate}
          />
        ))}
      </AnimatePresence>
    </div>
  );
});
