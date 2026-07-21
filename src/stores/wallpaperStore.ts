import { create } from "zustand";
import {
  loadLibrary,
  saveLibrary,
  type LibraryLoadResult,
} from "../data/wallpaperRepository";
import {
  deleteWallpaperFiles,
  importWallpaperFiles,
  repairWallpaperThumbnail,
} from "../native/wallpapers";
import { useRuntimeStore } from "./runtimeStore";
import type { Wallpaper } from "../types/wallpaper";

export type ImportResult = {
  imported: Wallpaper[];
  duplicates: number;
  rejected: string[];
};

export type LibraryStatus = "idle" | "loading" | "ready" | "error";

type WallpaperState = {
  wallpapers: Wallpaper[];
  libraryStatus: LibraryStatus;
  libraryError: string | null;
  importing: boolean;
  selecting: boolean;
  dragActive: boolean;
  previewId: string | null;
  hoveredWallpaperId: string | null;
  brokenThumbnailIds: string[];
  thumbnailRevisions: Record<string, number>;
  importResult: ImportResult | null;
  hydrate: () => Promise<LibraryLoadResult>;
  importPaths: (paths: string[]) => Promise<number>;
  toggleFavorite: (id: string) => Promise<boolean>;
  renameWallpaper: (id: string, name: string) => Promise<string>;
  repairThumbnail: (id: string) => Promise<boolean>;
  markThumbnailBroken: (id: string) => void;
  removeWallpaper: (id: string) => Promise<boolean>;
  setSelecting: (active: boolean) => void;
  setPreview: (id: string | null) => void;
  setHoveredWallpaper: (id: string | null) => void;
  setDragActive: (active: boolean) => void;
  clearImportResult: () => void;
};

let hydration: Promise<LibraryLoadResult> | null = null;

function sameValue<T>(current: T, next: T) {
  return Object.is(current, next);
}

function cleanName(name: string): string {
  const normalized = name.replace(/\s+/g, " ").trim();

  if (!normalized) {
    throw new Error("Wallpaper name cannot be empty.");
  }

  return normalized.slice(0, 80);
}

export const useWallpaperStore = create<WallpaperState>()((set, get) => ({
  wallpapers: [],
  libraryStatus: "idle",
  libraryError: null,
  importing: false,
  selecting: false,
  dragActive: false,
  previewId: null,
  hoveredWallpaperId: null,
  brokenThumbnailIds: [],
  thumbnailRevisions: {},
  importResult: null,

  hydrate: () => {
    if (get().libraryStatus === "ready") {
      return Promise.resolve({
        wallpapers: get().wallpapers,
        recovered: false,
        removedBrokenEntries: 0,
        brokenThumbnailIds: get().brokenThumbnailIds,
      });
    }

    if (hydration) return hydration;

    set({ libraryStatus: "loading", libraryError: null });

    hydration = loadLibrary()
      .then((result) => {
        set({
          wallpapers: result.wallpapers,
          brokenThumbnailIds: result.brokenThumbnailIds,
          libraryStatus: "ready",
          libraryError: null,
        });

        const currentId =
          useRuntimeStore.getState().currentWallpaperId;

        if (
          currentId &&
          !result.wallpapers.some((item) => item.id === currentId)
        ) {
          useRuntimeStore.getState().setCurrentWallpaper(null);
        }

        return result;
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : String(error);

        set({
          libraryStatus: "error",
          libraryError: message || "The local library could not be loaded.",
        });

        throw error;
      })
      .finally(() => {
        hydration = null;
      });

    return hydration;
  },

  importPaths: async (paths) => {
    if (!paths.length || get().importing) return 0;

    const previous = get().wallpapers;
    set({
      importing: true,
      dragActive: false,
      importResult: null,
    });

    let imported: Wallpaper[] = [];

    try {
      const existingSources = previous.map(
        (wallpaper) => wallpaper.sourcePath || wallpaper.filePath,
      );
      const result = await importWallpaperFiles(paths, existingSources);
      imported = result.wallpapers;

      if (imported.length) {
        const wallpapers = [...imported, ...previous];
        set({ wallpapers });

        try {
          await saveLibrary(wallpapers);
        } catch (error) {
          set({ wallpapers: previous });
          await Promise.allSettled(imported.map(deleteWallpaperFiles));
          throw error;
        }
      }

      set({
        importResult: {
          imported,
          duplicates: result.duplicates,
          rejected: result.rejected,
        },
      });

      return imported.length;
    } finally {
      set({ importing: false });
    }
  },

  toggleFavorite: async (id) => {
    const previous = get().wallpapers;
    const target = previous.find((item) => item.id === id);
    if (!target) return false;

    const favorite = !target.favorite;
    const wallpapers = previous.map((wallpaper) =>
      wallpaper.id === id ? { ...wallpaper, favorite } : wallpaper,
    );

    set({ wallpapers });

    try {
      await saveLibrary(wallpapers);
      return favorite;
    } catch (error) {
      set({ wallpapers: previous });
      throw error;
    }
  },

  renameWallpaper: async (id, name) => {
    const previous = get().wallpapers;
    const nextName = cleanName(name);
    const target = previous.find((item) => item.id === id);

    if (!target) {
      throw new Error("Wallpaper no longer exists.");
    }

    if (target.name === nextName) return nextName;

    const wallpapers = previous.map((wallpaper) =>
      wallpaper.id === id
        ? { ...wallpaper, name: nextName }
        : wallpaper,
    );

    set({ wallpapers });

    try {
      await saveLibrary(wallpapers);
      return nextName;
    } catch (error) {
      set({ wallpapers: previous });
      throw error;
    }
  },

  repairThumbnail: async (id) => {
    const wallpaper = get().wallpapers.find((item) => item.id === id);
    if (!wallpaper) return false;

    await repairWallpaperThumbnail(wallpaper);

    set((state) => ({
      brokenThumbnailIds: state.brokenThumbnailIds.filter(
        (item) => item !== id,
      ),
      thumbnailRevisions: {
        ...state.thumbnailRevisions,
        [id]: (state.thumbnailRevisions[id] ?? 0) + 1,
      },
    }));

    return true;
  },

  markThumbnailBroken: (id) =>
    set((state) =>
      state.brokenThumbnailIds.includes(id)
        ? state
        : {
            brokenThumbnailIds: [
              ...state.brokenThumbnailIds,
              id,
            ],
          },
    ),

  removeWallpaper: async (id) => {
    const previous = get().wallpapers;
    const wallpaper = previous.find((item) => item.id === id);
    if (!wallpaper) return false;

    const wallpapers = previous.filter((item) => item.id !== id);

    set((state) => ({
      wallpapers,
      previewId: state.previewId === id ? null : state.previewId,
      hoveredWallpaperId:
        state.hoveredWallpaperId === id ? null : state.hoveredWallpaperId,
      brokenThumbnailIds: state.brokenThumbnailIds.filter(
        (item) => item !== id,
      ),
    }));

    try {
      await saveLibrary(wallpapers);
    } catch (error) {
      set({ wallpapers: previous });
      throw error;
    }

    useRuntimeStore.getState().clearCurrentIf(id);

    try {
      await deleteWallpaperFiles(wallpaper);
      return true;
    } catch {
      return false;
    }
  },

  setSelecting: (selecting) =>
    set((state) =>
      sameValue(state.selecting, selecting) ? state : { selecting },
    ),

  setPreview: (previewId) =>
    set((state) => {
      if (
        previewId &&
        !state.wallpapers.some((item) => item.id === previewId)
      ) {
        return state;
      }

      return {
        previewId,
        hoveredWallpaperId: previewId ? null : state.hoveredWallpaperId,
      };
    }),

  setHoveredWallpaper: (hoveredWallpaperId) =>
    set((state) => {
      if (
        hoveredWallpaperId &&
        !state.wallpapers.some((item) => item.id === hoveredWallpaperId)
      ) {
        return state;
      }

      return sameValue(state.hoveredWallpaperId, hoveredWallpaperId)
        ? state
        : { hoveredWallpaperId };
    }),

  setDragActive: (dragActive) =>
    set((state) =>
      sameValue(state.dragActive, dragActive) ? state : { dragActive },
    ),

  clearImportResult: () => set({ importResult: null }),
}));
