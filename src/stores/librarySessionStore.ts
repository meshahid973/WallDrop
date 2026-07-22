import { create } from "zustand";
import type { OrientationFilter } from "../types/wallpaper";

type LibrarySessionState = {
  query: string;
  orientation: OrientationFilter;
  focusedWallpaperId: string | null;
  setQuery: (query: string) => void;
  setOrientation: (orientation: OrientationFilter) => void;
  setFocusedWallpaper: (id: string | null) => void;
  clearFilters: () => void;
};

export const useLibrarySessionStore = create<LibrarySessionState>()((set) => ({
  query: "",
  orientation: "all",
  focusedWallpaperId: null,

  setQuery: (query) => set({ query }),

  setOrientation: (orientation) => set({ orientation }),

  setFocusedWallpaper: (focusedWallpaperId) =>
    set({ focusedWallpaperId }),

  clearFilters: () =>
    set({
      query: "",
      orientation: "all",
    }),
}));
