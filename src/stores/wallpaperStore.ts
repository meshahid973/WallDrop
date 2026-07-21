import { create } from "zustand";
import {
  loadLibrary,
  saveLibrary,
  type LibraryLoadResult,
} from "../data/wallpaperRepository";
import {
  deleteWallpaperFiles,
  importWallpaperFiles,
} from "../native/wallpapers";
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
  importResult: ImportResult | null;
  hydrate: () => Promise<LibraryLoadResult>;
  importPaths: (paths: string[]) => Promise<number>;
  toggleFavorite: (id: string) => Promise<boolean>;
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

export const useWallpaperStore = create<WallpaperState>()((set, get) => ({
  wallpapers: [],
  libraryStatus: "idle",
  libraryError: null,
  importing: false,
  selecting: false,
  dragActive: false,
  previewId: null,
  hoveredWallpaperId: null,
  importResult: null,

  hydrate: () => {
    if (get().libraryStatus === "ready") {
      return Promise.resolve({
        wallpapers: get().wallpapers,
        recovered: false,
        removedBrokenEntries: 0,
      });
    }

    if (hydration) return hydration;

    set({ libraryStatus: "loading", libraryError: null });

    hydration = loadLibrary()
      .then((result) => {
        set({
          wallpapers: result.wallpapers,
          libraryStatus: "ready",
          libraryError: null,
        });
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
    }));

    try {
      await saveLibrary(wallpapers);
    } catch (error) {
      set({ wallpapers: previous });
      throw error;
    }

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
