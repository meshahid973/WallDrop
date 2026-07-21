import {
  Heart,
  House,
  Images,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { ViewId } from "../../types/navigation";

export type NavigationItem = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
};

export const navigationItems: NavigationItem[] = [
  { id: "home", label: "Home", icon: House },
  { id: "library", label: "Library", icon: Images },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];
