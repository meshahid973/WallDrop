import { listen } from "@tauri-apps/api/event";
import { useEffect } from "react";
import {
  applyNextWallpaper,
  applyPreviousWallpaper,
} from "../services/wallpaperApplication";
import { syncTrayState } from "../native/wallpapers";
import { useRuntimeStore } from "../stores/runtimeStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import { useWallpaperImport } from "./useWallpaperImport";

export function useTrayIntegration() {
  const wallpaperCount = useWallpaperStore(
    (state) => state.wallpapers.length,
  );
  const rotationEnabled = useRuntimeStore(
    (state) => state.rotationEnabled,
  );
  const rotationPaused = useRuntimeStore(
    (state) => state.rotationPaused,
  );
  const { pickWallpapers } = useWallpaperImport();

  useEffect(() => {
    void syncTrayState({
      canNavigate: wallpaperCount > 1,
      rotationEnabled,
      rotationPaused,
    }).catch(() => undefined);
  }, [rotationEnabled, rotationPaused, wallpaperCount]);

  useEffect(() => {
    let disposed = false;
    const unlisteners: Array<() => void> = [];

    async function register() {
      const listeners = await Promise.all([
        listen("walldrop://tray-next", () => {
          void applyNextWallpaper();
        }),
        listen("walldrop://tray-previous", () => {
          void applyPreviousWallpaper();
        }),
        listen("walldrop://tray-import", () => {
          void pickWallpapers();
        }),
        listen("walldrop://tray-toggle-rotation", () => {
          const runtime = useRuntimeStore.getState();

          if (!runtime.rotationEnabled) {
            runtime.setRotationEnabled(true);
            runtime.setRotationPaused(false);
            useUiStore
              .getState()
              .showNotice("Wallpaper rotation started.", "success");
            return;
          }

          runtime.toggleRotationPaused();

          useUiStore.getState().showNotice(
            useRuntimeStore.getState().rotationPaused
              ? "Wallpaper rotation paused."
              : "Wallpaper rotation resumed.",
          );
        }),
      ]);

      if (disposed) {
        listeners.forEach((unlisten) => unlisten());
      } else {
        unlisteners.push(...listeners);
      }
    }

    void register();

    return () => {
      disposed = true;
      unlisteners.forEach((unlisten) => unlisten());
    };
  }, [pickWallpapers]);
}
