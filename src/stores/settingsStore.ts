import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WallpaperFit = "fill" | "fit" | "stretch" | "center";

type SettingsState = {
  wallpaperFit: WallpaperFit;
  confirmDelete: boolean;
  setWallpaperFit: (value: WallpaperFit) => void;
  setConfirmDelete: (value: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      wallpaperFit: "fill",
      confirmDelete: true,
      setWallpaperFit: (wallpaperFit) => set({ wallpaperFit }),
      setConfirmDelete: (confirmDelete) => set({ confirmDelete }),
    }),
    { name: "walldrop-settings" },
  ),
);
