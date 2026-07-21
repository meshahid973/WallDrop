import { open } from "@tauri-apps/plugin-dialog";
import { useCallback } from "react";
import { toErrorMessage } from "../lib/errors";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

const filters = [
  {
    name: "Wallpaper images",
    extensions: ["jpg", "jpeg", "png", "webp", "bmp"],
  },
];

export function useWallpaperImport() {
  const importing = useWallpaperStore((state) => state.importing);
  const selecting = useWallpaperStore((state) => state.selecting);
  const importPaths = useWallpaperStore((state) => state.importPaths);
  const setSelecting = useWallpaperStore((state) => state.setSelecting);
  const showNotice = useUiStore((state) => state.showNotice);

  const importSelectedPaths = useCallback(
    async (paths: string[]) => {
      try {
        return await importPaths(paths);
      } catch (error) {
        showNotice(`Import failed: ${toErrorMessage(error)}`, "error");
        return 0;
      }
    },
    [importPaths, showNotice],
  );

  const pickWallpapers = useCallback(async () => {
    const state = useWallpaperStore.getState();

    if (state.selecting || state.importing) return 0;

    setSelecting(true);

    try {
      const selection = await open({
        multiple: true,
        directory: false,
        filters,
      });

      if (!selection) return 0;

      const paths = Array.isArray(selection) ? selection : [selection];
      return await importSelectedPaths(paths);
    } catch (error) {
      showNotice(
        `Could not open the image picker: ${toErrorMessage(error)}`,
        "error",
      );
      return 0;
    } finally {
      setSelecting(false);
    }
  }, [importSelectedPaths, setSelecting, showNotice]);

  return {
    busy: importing || selecting,
    importing,
    selecting,
    pickWallpapers,
    importSelectedPaths,
  };
}
