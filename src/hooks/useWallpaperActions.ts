import { confirm } from "@tauri-apps/plugin-dialog";
import { useCallback } from "react";
import { toErrorMessage } from "../lib/errors";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

export function useWallpaperActions() {
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const showNotice = useUiStore((state) => state.showNotice);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const storeToggleFavorite = useWallpaperStore(
    (state) => state.toggleFavorite,
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        if (confirmDelete) {
          const approved = await confirm(
            "This removes the managed copy and thumbnail from WallDrop.",
            {
              title: "Remove wallpaper?",
              kind: "warning",
              okLabel: "Remove",
              cancelLabel: "Cancel",
            },
          );

          if (!approved) return false;
        }

        const cleaned = await removeWallpaper(id);

        showNotice(
          cleaned
            ? "Wallpaper removed."
            : "Wallpaper removed, but cached files could not be fully cleaned.",
          cleaned ? "default" : "error",
        );

        return true;
      } catch (error) {
        showNotice(`Could not remove wallpaper: ${toErrorMessage(error)}`, "error");
        return false;
      }
    },
    [confirmDelete, removeWallpaper, showNotice],
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      try {
        const favorite = await storeToggleFavorite(id);

        showNotice(
          favorite ? "Added to favorites." : "Removed from favorites.",
          favorite ? "success" : "default",
        );

        return favorite;
      } catch (error) {
        showNotice(
          `Could not update favorite: ${toErrorMessage(error)}`,
          "error",
        );
        return false;
      }
    },
    [showNotice, storeToggleFavorite],
  );

  return { remove, toggleFavorite };
}
