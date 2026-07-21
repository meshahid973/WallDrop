import { confirm } from "@tauri-apps/plugin-dialog";
import { useCallback } from "react";
import { toErrorMessage } from "../lib/errors";
import { copyText, revealManagedFile } from "../native/wallpapers";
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
  const storeRenameWallpaper = useWallpaperStore(
    (state) => state.renameWallpaper,
  );
  const storeRepairThumbnail = useWallpaperStore(
    (state) => state.repairThumbnail,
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
        showNotice(
          `Could not remove wallpaper: ${toErrorMessage(error)}`,
          "error",
        );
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

  const rename = useCallback(
    async (id: string, name: string) => {
      try {
        const nextName = await storeRenameWallpaper(id, name);
        showNotice(`Renamed to “${nextName}”.`, "success");
        return true;
      } catch (error) {
        showNotice(
          `Could not rename wallpaper: ${toErrorMessage(error)}`,
          "error",
        );
        return false;
      }
    },
    [showNotice, storeRenameWallpaper],
  );

  const repairThumbnail = useCallback(
    async (id: string) => {
      try {
        const repaired = await storeRepairThumbnail(id);

        showNotice(
          repaired
            ? "Thumbnail repaired."
            : "Wallpaper is no longer available.",
          repaired ? "success" : "error",
        );

        return repaired;
      } catch (error) {
        showNotice(
          `Could not repair thumbnail: ${toErrorMessage(error)}`,
          "error",
        );
        return false;
      }
    },
    [showNotice, storeRepairThumbnail],
  );

  const copyOriginalPath = useCallback(
    async (id: string) => {
      const wallpaper = useWallpaperStore
        .getState()
        .wallpapers.find((item) => item.id === id);

      if (!wallpaper) return false;

      try {
        await copyText(wallpaper.sourcePath || wallpaper.filePath);
        showNotice("Original path copied.", "success");
        return true;
      } catch (error) {
        showNotice(
          `Could not copy path: ${toErrorMessage(error)}`,
          "error",
        );
        return false;
      }
    },
    [showNotice],
  );

  const revealManaged = useCallback(
    async (id: string) => {
      const wallpaper = useWallpaperStore
        .getState()
        .wallpapers.find((item) => item.id === id);

      if (!wallpaper) return false;

      try {
        await revealManagedFile(wallpaper.filePath);
        return true;
      } catch (error) {
        showNotice(
          `Could not open file location: ${toErrorMessage(error)}`,
          "error",
        );
        return false;
      }
    },
    [showNotice],
  );

  return {
    remove,
    toggleFavorite,
    rename,
    repairThumbnail,
    copyOriginalPath,
    revealManaged,
  };
}
