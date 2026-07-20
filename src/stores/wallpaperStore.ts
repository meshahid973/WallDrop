import { create } from "zustand";
import { LazyStore } from "@tauri-apps/plugin-store";
import {
  deleteWallpaperFiles,
  importWallpaperFiles,
} from "../native/wallpapers";
import type { Wallpaper } from "../types/wallpaper";

const diskStore = new LazyStore("library.json", {
  defaults: { wallpapers: [] },
  autoSave: 120,
});

type ImportResult = {
  imported: Wallpaper[];
  skipped: number;
};

type WallpaperState = {
  wallpapers: Wallpaper[];
  hydrated: boolean;
  importing: boolean;
  dragActive: boolean;
  previewId: string | null;
  importResult: ImportResult | null;
  hydrate: () => Promise<void>;
  importPaths: (paths: string[]) => Promise<number>;
  toggleFavorite: (id: string) => Promise<void>;
  removeWallpaper: (id: string) => Promise<void>;
  setPreview: (id: string | null) => void;
  setDragActive: (active: boolean) => void;
  clearImportResult: () => void;
};

async function persist(wallpapers: Wallpaper[]) {
  await diskStore.set("wallpapers", wallpapers);
  await diskStore.save();
}

export const useWallpaperStore = create<WallpaperState>()((set, get) => ({
  wallpapers: [],
  hydrated: false,
  importing: false,
  dragActive: false,
  previewId: null,
  importResult: null,

  hydrate: async () => {
    if (get().hydrated) return;

    await diskStore.init();
    const wallpapers = (await diskStore.get<Wallpaper[]>("wallpapers")) ?? [];
    set({ wallpapers, hydrated: true });
  },

  importPaths: async (paths) => {
    if (!paths.length || get().importing) return 0;

    set({ importing: true, dragActive: false });

    try {
      const existingSources = new Set(
        get().wallpapers.map((wallpaper) =>
          (wallpaper.sourcePath || wallpaper.filePath).toLowerCase(),
        ),
      );
      const uniquePaths = paths.filter(
        (path) => !existingSources.has(path.toLowerCase()),
      );
      const skipped = paths.length - uniquePaths.length;

      if (!uniquePaths.length) {
        set({ importResult: { imported: [], skipped } });
        return 0;
      }

      const result = await importWallpaperFiles(uniquePaths);
      const imported = result.wallpapers;
      const totalSkipped = skipped + result.rejected.length;
      const wallpapers = [...imported, ...get().wallpapers];
      set({ wallpapers, importResult: { imported, skipped: totalSkipped } });
      await persist(wallpapers);
      return imported.length;
    } finally {
      set({ importing: false });
    }
  },

  toggleFavorite: async (id) => {
    const wallpapers = get().wallpapers.map((wallpaper) =>
      wallpaper.id === id
        ? { ...wallpaper, favorite: !wallpaper.favorite }
        : wallpaper,
    );
    set({ wallpapers });
    await persist(wallpapers);
  },

  removeWallpaper: async (id) => {
    const wallpaper = get().wallpapers.find((item) => item.id === id);
    if (!wallpaper) return;

    await deleteWallpaperFiles(wallpaper);
    const wallpapers = get().wallpapers.filter((item) => item.id !== id);
    set((state) => ({
      wallpapers,
      previewId: state.previewId === id ? null : state.previewId,
    }));
    await persist(wallpapers);
  },

  setPreview: (previewId) => set({ previewId }),
  setDragActive: (dragActive) => set({ dragActive }),
  clearImportResult: () => set({ importResult: null }),
}));
