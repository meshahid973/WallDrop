import { toErrorMessage } from "../lib/errors";
import { applyWallpaperFile } from "../native/wallpapers";
import { useRuntimeStore } from "../stores/runtimeStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";

type ApplyOptions = {
  silentSuccess?: boolean;
};

let feedbackTimer: number | null = null;

function showAppliedFeedback(id: string) {
  const runtime = useRuntimeStore.getState();

  if (feedbackTimer !== null) {
    window.clearTimeout(feedbackTimer);
  }

  runtime.setAppliedFeedback(id);

  feedbackTimer = window.setTimeout(() => {
    const latest = useRuntimeStore.getState();

    if (latest.appliedFeedbackId === id) {
      latest.setAppliedFeedback(null);
    }

    feedbackTimer = null;
  }, 1150);
}

export async function applyWallpaperById(
  id: string,
  options: ApplyOptions = {},
): Promise<boolean> {
  const runtime = useRuntimeStore.getState();

  if (runtime.applyingWallpaperId) return false;

  const wallpaper = useWallpaperStore
    .getState()
    .wallpapers.find((item) => item.id === id);

  if (!wallpaper) {
    useUiStore
      .getState()
      .showNotice("Wallpaper is no longer available.", "error");
    return false;
  }

  runtime.setApplyingWallpaper(id);
  runtime.setAppliedFeedback(null);
  runtime.setApplyError(null);

  try {
    await applyWallpaperFile(wallpaper.filePath);

    const latest = useRuntimeStore.getState();
    latest.setCurrentWallpaper(id);
    latest.setApplyError(null);
    showAppliedFeedback(id);

    if (!options.silentSuccess) {
      useUiStore
        .getState()
        .showNotice(`Applied “${wallpaper.name}”.`, "success");
    }

    return true;
  } catch (error) {
    const message = toErrorMessage(error);

    useRuntimeStore.getState().setApplyError({
      wallpaperId: id,
      message,
    });

    useUiStore
      .getState()
      .showNotice(`Could not set wallpaper: ${message}`, "error");

    return false;
  } finally {
    useRuntimeStore.getState().setApplyingWallpaper(null);
  }
}

async function applyRelative(
  direction: 1 | -1,
  options: ApplyOptions = {},
): Promise<boolean> {
  const wallpapers = useWallpaperStore.getState().wallpapers;

  if (!wallpapers.length) {
    useUiStore
      .getState()
      .showNotice("Import a wallpaper first.", "error");
    return false;
  }

  const currentId = useRuntimeStore.getState().currentWallpaperId;
  const currentIndex = wallpapers.findIndex(
    (item) => item.id === currentId,
  );
  const nextIndex =
    currentIndex >= 0
      ? (currentIndex + direction + wallpapers.length) % wallpapers.length
      : direction === 1
        ? 0
        : wallpapers.length - 1;

  return applyWallpaperById(wallpapers[nextIndex].id, options);
}

export function applyNextWallpaper(
  options?: ApplyOptions,
): Promise<boolean> {
  return applyRelative(1, options);
}

export function applyPreviousWallpaper(
  options?: ApplyOptions,
): Promise<boolean> {
  return applyRelative(-1, options);
}
