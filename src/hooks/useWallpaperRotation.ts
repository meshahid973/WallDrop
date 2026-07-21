import { useEffect } from "react";
import { applyNextWallpaper } from "../services/wallpaperApplication";
import { useRuntimeStore } from "../stores/runtimeStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

export function useWallpaperRotation() {
  const wallpaperCount = useWallpaperStore(
    (state) => state.wallpapers.length,
  );
  const enabled = useRuntimeStore((state) => state.rotationEnabled);
  const paused = useRuntimeStore((state) => state.rotationPaused);
  const minutes = useRuntimeStore(
    (state) => state.rotationIntervalMinutes,
  );

  useEffect(() => {
    if (!enabled || paused || wallpaperCount < 2) return;

    const timer = window.setInterval(() => {
      void applyNextWallpaper({ silentSuccess: true });
    }, minutes * 60_000);

    return () => window.clearInterval(timer);
  }, [enabled, minutes, paused, wallpaperCount]);
}
