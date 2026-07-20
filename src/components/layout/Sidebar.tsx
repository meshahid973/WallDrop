import { motion, useReducedMotion } from "motion/react";
import {
  Heart,
  House,
  Images,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useUiStore } from "../../stores/uiStore";
import type { ViewId } from "../../types/navigation";

type NavigationItem = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
};

const navigation: NavigationItem[] = [
  { id: "home", label: "Home", icon: House },
  { id: "library", label: "Library", icon: Images },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const activeView = useUiStore((state) => state.activeView);
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      className="sidebar"
      animate={{ width: sidebarCollapsed ? 68 : 184 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 380, damping: 38 }
      }
    >
      <nav className="sidebar__nav" aria-label="Main navigation">
        {navigation.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;

          return (
            <motion.button
              key={id}
              className={`nav-item${active ? " nav-item--active" : ""}`}
              type="button"
              aria-current={active ? "page" : undefined}
              aria-label={label}
              title={sidebarCollapsed ? label : undefined}
              whileHover={reduceMotion ? undefined : { x: 1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              onClick={() => setActiveView(id)}
            >
              {active && (
                <motion.span
                  className="nav-item__active"
                  layoutId="active-navigation"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 40 }
                  }
                />
              )}

              <Icon className="nav-item__icon" size={17} strokeWidth={1.7} />
              {!sidebarCollapsed && (
                <span className="nav-item__label">{label}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      <button
        className="sidebar-toggle"
        type="button"
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={toggleSidebar}
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen size={16} strokeWidth={1.7} />
        ) : (
          <>
            <PanelLeftClose size={16} strokeWidth={1.7} />
            <span>Collapse</span>
          </>
        )}
      </button>
    </motion.aside>
  );
}
