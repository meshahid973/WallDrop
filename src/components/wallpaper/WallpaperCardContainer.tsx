import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { applyWallpaperById } from "../../services/wallpaperApplication";
import { scheduleWallpaperPreload } from "../../services/wallpaperPreload";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { Wallpaper } from "../../types/wallpaper";
import {
  type GridNavigationKey,
  WallpaperCard,
} from "./WallpaperCard";

type WallpaperAction = (id: string) => void | Promise<unknown>;

type Props = {
  wallpaper: Wallpaper;
  index: number;
  animateEntrance: boolean;
  tabIndex: number;
  setSize: number;
  registerCard: (id: string, node: HTMLElement | null) => void;
  onPreview: WallpaperAction;
  onFavorite: WallpaperAction;
  onRepair: WallpaperAction;
  onHover: (id: string | null) => void;
  onFocusCard: (id: string) => void;
  onNavigate: (id: string, key: GridNavigationKey) => void;
};

export const WallpaperCardContainer = memo(
  function WallpaperCardContainer({
    wallpaper,
    index,
    animateEntrance,
    tabIndex,
    setSize,
    registerCard,
    onPreview,
    onFavorite,
    onRepair,
    onHover,
    onFocusCard,
    onNavigate,
  }: Props) {
    const [retryAttempt, setRetryAttempt] = useState(0);
    const cancelPreload = useRef<() => void>(() => undefined);

    const current = useRuntimeStore(
      (state) => state.currentWallpaperId === wallpaper.id,
    );
    const applying = useRuntimeStore(
      (state) => state.applyingWallpaperId === wallpaper.id,
    );
    const applied = useRuntimeStore(
      (state) => state.appliedFeedbackId === wallpaper.id,
    );
    const broken = useWallpaperStore((state) =>
      state.brokenThumbnailIds.includes(wallpaper.id),
    );
    const thumbnailRevision = useWallpaperStore(
      (state) => state.thumbnailRevisions[wallpaper.id] ?? 0,
    );
    const markThumbnailBroken = useWallpaperStore(
      (state) => state.markThumbnailBroken,
    );

    useEffect(() => {
      setRetryAttempt(0);
    }, [thumbnailRevision, wallpaper.thumbnailPath]);

    useEffect(
      () => () => {
        cancelPreload.current();
      },
      [],
    );

    const setCardRef = useCallback(
      (node: HTMLElement | null) => {
        registerCard(wallpaper.id, node);
      },
      [registerCard, wallpaper.id],
    );

    const handleHover = useCallback(
      (id: string | null) => {
        cancelPreload.current();
        cancelPreload.current = () => undefined;
        onHover(id);

        if (id) {
          cancelPreload.current = scheduleWallpaperPreload(
            wallpaperAssetUrl(wallpaper.filePath),
            400,
          );
        }
      },
      [onHover, wallpaper.filePath],
    );

    const handleThumbnailError = useCallback(() => {
      if (broken) return;

      if (retryAttempt === 0) {
        setRetryAttempt(1);
        return;
      }

      markThumbnailBroken(wallpaper.id);
    }, [broken, markThumbnailBroken, retryAttempt, wallpaper.id]);

    return (
      <WallpaperCard
        ref={setCardRef}
        wallpaper={wallpaper}
        index={index}
        animateEntrance={animateEntrance}
        current={current}
        applying={applying}
        applied={applied}
        broken={broken}
        thumbnailRevision={thumbnailRevision * 10 + retryAttempt}
        tabIndex={tabIndex}
        setSize={setSize}
        onPreview={onPreview}
        onApply={applyWallpaperById}
        onFavorite={onFavorite}
        onRepair={onRepair}
        onThumbnailError={handleThumbnailError}
        onHover={handleHover}
        onFocusCard={onFocusCard}
        onNavigate={onNavigate}
      />
    );
  },
);
