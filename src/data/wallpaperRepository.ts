import { LazyStore } from "@tauri-apps/plugin-store";
import {
  prepareLibraryStore,
  validateWallpaperFiles,
} from "../native/wallpapers";
import { sanitizeWallpapers } from "../lib/wallpaperValidation";
import type { Wallpaper } from "../types/wallpaper";

const diskStore = new LazyStore("library.json", {
  defaults: { wallpapers: [] },
  autoSave: false,
});

let initialization: Promise<{ recovered: boolean }> | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function initialize() {
  if (!initialization) {
    initialization = (async () => {
      const preparation = await prepareLibraryStore();
      await diskStore.init();
      return preparation;
    })().catch((error) => {
      initialization = null;
      throw error;
    });
  }

  return initialization;
}

export type LibraryLoadResult = {
  wallpapers: Wallpaper[];
  recovered: boolean;
  removedBrokenEntries: number;
  brokenThumbnailIds: string[];
};

export async function loadLibrary(): Promise<LibraryLoadResult> {
  const preparation = await initialize();
  const stored = await diskStore.get<unknown>("wallpapers");
  const sanitized = sanitizeWallpapers(stored);

  let wallpapers = sanitized;
  let removedBrokenEntries = 0;
  let brokenThumbnailIds: string[] = [];

  if (!preparation.recovered && sanitized.length) {
    const validation = await validateWallpaperFiles(sanitized);
    const missingOriginalIds = new Set(validation.missingOriginalIds);

    if (missingOriginalIds.size) {
      wallpapers = sanitized.filter(
        (item) => !missingOriginalIds.has(item.id),
      );
      removedBrokenEntries = sanitized.length - wallpapers.length;
    }

    brokenThumbnailIds = validation.missingThumbnailIds.filter(
      (id) => !missingOriginalIds.has(id),
    );
  }

  const storedCount = Array.isArray(stored) ? stored.length : 0;
  const changed =
    preparation.recovered ||
    storedCount !== wallpapers.length ||
    removedBrokenEntries > 0;

  if (changed) {
    await saveLibrary(wallpapers);
  }

  return {
    wallpapers,
    recovered: preparation.recovered,
    removedBrokenEntries,
    brokenThumbnailIds,
  };
}

export function saveLibrary(wallpapers: Wallpaper[]): Promise<void> {
  const snapshot = wallpapers.map((item) => ({ ...item }));

  const operation = writeQueue.then(async () => {
    await initialize();
    await diskStore.set("wallpapers", snapshot);
    await diskStore.save();
  });

  writeQueue = operation.catch(() => undefined);
  return operation;
}
