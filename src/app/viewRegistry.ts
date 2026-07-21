import { lazy, type ElementType } from "react";
import { HomeView } from "../features/home/HomeView";
import type { ViewId } from "../types/navigation";

const LibraryView = lazy(async () => {
  const module = await import("../features/library/LibraryView");
  return { default: module.LibraryView };
});

const FavoritesView = lazy(async () => {
  const module = await import("../features/favorites/FavoritesView");
  return { default: module.FavoritesView };
});

const SettingsView = lazy(async () => {
  const module = await import("../features/settings/SettingsView");
  return { default: module.SettingsView };
});

export const viewRegistry: Record<ViewId, ElementType> = {
  home: HomeView,
  library: LibraryView,
  favorites: FavoritesView,
  settings: SettingsView,
};
