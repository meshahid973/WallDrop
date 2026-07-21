import { useCallback } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

export function useWallpaperActions() {
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const toggleFavorite = useWallpaperStore((state) => state.toggleFavorite);

  const remove = useCallback(
    async (id: string) => {
      if (
        confirmDelete &&
        !window.confirm("Remove this wallpaper from WallDrop?")
      ) {
        return false;
      }

      await removeWallpaper(id);
      return true;
    },
    [confirmDelete, removeWallpaper],
  );

  return {
    remove,
    toggleFavorite,
  };
}
