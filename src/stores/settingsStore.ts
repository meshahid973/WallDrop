import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeId = "acid" | "cobalt" | "sunset" | "paper";

type SettingsState = {
  confirmDelete: boolean;
  theme: ThemeId;
  setConfirmDelete: (value: boolean) => void;
  setTheme: (value: ThemeId) => void;
};

type PersistedSettings = Pick<
  SettingsState,
  "confirmDelete" | "theme"
>;

const themeIds: ThemeId[] = ["acid", "cobalt", "sunset", "paper"];

function isThemeId(value: unknown): value is ThemeId {
  return themeIds.includes(value as ThemeId);
}

function sanitizeSettings(value: unknown): PersistedSettings {
  if (typeof value !== "object" || value === null) {
    return {
      confirmDelete: true,
      theme: "acid",
    };
  }

  const settings = value as Partial<PersistedSettings>;

  return {
    confirmDelete:
      typeof settings.confirmDelete === "boolean"
        ? settings.confirmDelete
        : true,
    theme: isThemeId(settings.theme) ? settings.theme : "acid",
  };
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      confirmDelete: true,
      theme: "acid",
      setConfirmDelete: (confirmDelete) => set({ confirmDelete }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "walldrop-settings",
      version: 1,
      partialize: ({ confirmDelete, theme }) => ({
        confirmDelete,
        theme,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...sanitizeSettings(persisted),
      }),
    },
  ),
);
