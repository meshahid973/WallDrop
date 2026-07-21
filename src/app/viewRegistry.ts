import type { ComponentType } from "react";
import { FavoritesView } from "../features/favorites/FavoritesView";
import { HomeView } from "../features/home/HomeView";
import { LibraryView } from "../features/library/LibraryView";
import { SettingsView } from "../features/settings/SettingsView";
import type { ViewId } from "../types/navigation";

export const viewRegistry: Record<ViewId, ComponentType> = {
  home: HomeView,
  library: LibraryView,
  favorites: FavoritesView,
  settings: SettingsView,
};
