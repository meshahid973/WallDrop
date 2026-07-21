import { useCallback } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import type { Wallpaper } from "../types/wallpaper";

export function useWallpaperActions() {
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const showNotice = useUiStore((state) => state.showNotice);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const storeToggleFavorite = useWallpaperStore(
    (state) => state.toggleFavorite,
  );
  const setPreview = useWallpaperStore((state) => state.setPreview);

  const remove = useCallback(
    async (id: string) => {
      if (
        confirmDelete &&
        !window.confirm("Remove this wallpaper from WallDrop?")
      ) {
        return false;
      }

      await removeWallpaper(id);
      showNotice("Wallpaper removed.");
      return true;
    },
    [confirmDelete, removeWallpaper, showNotice],
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const wallpaper = useWallpaperStore
        .getState()
        .wallpapers.find((item) => item.id === id);

      if (!wallpaper) {
        return false;
      }

      const nextFavorite = !wallpaper.favorite;
      await storeToggleFavorite(id);

      showNotice(
        nextFavorite
          ? "Added to favorites."
          : "Removed from favorites.",
        nextFavorite ? "success" : "default",
      );

      return nextFavorite;
    },
    [showNotice, storeToggleFavorite],
  );

  const previewRandom = useCallback(
    (items?: Wallpaper[]) => {
      const source = items ?? useWallpaperStore.getState().wallpapers;

      if (!source.length) {
        showNotice("Import a wallpaper first.");
        return false;
      }

      const currentPreviewId = useWallpaperStore.getState().previewId;
      const candidates =
        source.length > 1
          ? source.filter((item) => item.id !== currentPreviewId)
          : source;
      const wallpaper =
        candidates[Math.floor(Math.random() * candidates.length)];

      setPreview(wallpaper.id);
      return true;
    },
    [setPreview, showNotice],
  );

  return {
    remove,
    toggleFavorite,
    previewRandom,
  };
}
