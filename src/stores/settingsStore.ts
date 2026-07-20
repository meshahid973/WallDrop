import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WallpaperFit = "fill" | "fit" | "stretch" | "center";
export type ThemeId = "acid" | "cobalt" | "sunset" | "paper";

type SettingsState = {
  wallpaperFit: WallpaperFit;
  confirmDelete: boolean;
  theme: ThemeId;
  setWallpaperFit: (value: WallpaperFit) => void;
  setConfirmDelete: (value: boolean) => void;
  setTheme: (value: ThemeId) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      wallpaperFit: "fill",
      confirmDelete: true,
      theme: "acid",
      setWallpaperFit: (wallpaperFit) => set({ wallpaperFit }),
      setConfirmDelete: (confirmDelete) => set({ confirmDelete }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: "walldrop-settings" },
  ),
);
