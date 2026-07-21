import { create } from "zustand";
import type { ViewId } from "../types/navigation";
import type { WallpaperContextRequest } from "../types/wallpaper";

export type NoticeTone = "default" | "success" | "error";

type Notice = {
  id: number;
  message: string;
  tone: NoticeTone;
};

type UiState = {
  activeView: ViewId;
  sidebarCollapsed: boolean;
  notice: Notice | null;
  wallpaperMenu: WallpaperContextRequest | null;
  renameWallpaperId: string | null;
  searchFocusRequest: number;
  setActiveView: (view: ViewId) => void;
  toggleSidebar: () => void;
  showNotice: (message: string, tone?: NoticeTone) => void;
  clearNotice: () => void;
  openWallpaperMenu: (request: WallpaperContextRequest) => void;
  closeWallpaperMenu: () => void;
  setRenameWallpaperId: (id: string | null) => void;
  requestSearchFocus: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  activeView: "home",
  sidebarCollapsed: false,
  notice: null,
  wallpaperMenu: null,
  renameWallpaperId: null,
  searchFocusRequest: 0,

  setActiveView: (activeView) =>
    set((state) =>
      state.activeView === activeView
        ? state
        : {
            activeView,
            wallpaperMenu: null,
          },
    ),

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),

  showNotice: (message, tone = "default") =>
    set({
      notice: {
        id: Date.now(),
        message,
        tone,
      },
    }),

  clearNotice: () => set({ notice: null }),

  openWallpaperMenu: (wallpaperMenu) =>
    set({ wallpaperMenu }),

  closeWallpaperMenu: () =>
    set({ wallpaperMenu: null }),

  setRenameWallpaperId: (renameWallpaperId) =>
    set({
      renameWallpaperId,
      wallpaperMenu: null,
    }),

  requestSearchFocus: () =>
    set((state) => ({
      activeView: "library",
      searchFocusRequest: state.searchFocusRequest + 1,
      wallpaperMenu: null,
    })),
}));
