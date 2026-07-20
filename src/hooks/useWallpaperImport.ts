import { open } from "@tauri-apps/plugin-dialog";
import { useCallback } from "react";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

const filters = [
  {
    name: "Wallpaper images",
    extensions: ["jpg", "jpeg", "png", "webp", "bmp"],
  },
];

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function useWallpaperImport() {
  const importing = useWallpaperStore((state) => state.importing);
  const importPaths = useWallpaperStore((state) => state.importPaths);
  const showNotice = useUiStore((state) => state.showNotice);

  const importSelectedPaths = useCallback(
    async (paths: string[]) => {
      try {
        return await importPaths(paths);
      } catch (error) {
        showNotice(`Import failed: ${errorMessage(error)}`);
        return 0;
      }
    },
    [importPaths, showNotice],
  );

  const pickWallpapers = useCallback(async () => {
    const selection = await open({ multiple: true, directory: false, filters });
    if (!selection) return 0;

    const paths = Array.isArray(selection) ? selection : [selection];
    return importSelectedPaths(paths);
  }, [importSelectedPaths]);

  return { importing, pickWallpapers, importSelectedPaths };
}
