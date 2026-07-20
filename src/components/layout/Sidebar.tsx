import { motion, useReducedMotion } from "motion/react";
import {
  FolderHeart,
  Heart,
  House,
  Images,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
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
];

export function Sidebar() {
  const activeView = useUiStore((state) => state.activeView);
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const showNotice = useUiStore((state) => state.showNotice);
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      className="sidebar"
      animate={{ width: sidebarCollapsed ? 76 : 226 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 360, damping: 36 }
      }
    >
      <div className="sidebar__top">
        <motion.button
          className="import-button"
          type="button"
          whileHover={reduceMotion ? undefined : { y: -1 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          onClick={() =>
            showNotice("Native wallpaper importing arrives in the next build.")
          }
        >
          <Plus size={17} />
          {!sidebarCollapsed && <span>Import wallpaper</span>}
        </motion.button>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;

            return (
              <motion.button
                key={id}
                className={`nav-item${active ? " nav-item--active" : ""}`}
                type="button"
                aria-current={active ? "page" : undefined}
                title={sidebarCollapsed ? label : undefined}
                whileHover={reduceMotion ? undefined : { x: 2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                onClick={() => setActiveView(id)}
              >
                {active && (
                  <motion.span
                    className="nav-item__active"
                    layoutId="active-navigation"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 430, damping: 38 }
                    }
                  />
                )}

                <Icon className="nav-item__icon" size={18} strokeWidth={1.8} />
                {!sidebarCollapsed && (
                  <span className="nav-item__label">{label}</span>
                )}
              </motion.button>
            );
          })}

          <button
            className="nav-item nav-item--disabled"
            type="button"
            title={sidebarCollapsed ? "Collections — coming later" : undefined}
            onClick={() => showNotice("Collections are planned for WallDrop 0.2.")}
          >
            <FolderHeart
              className="nav-item__icon"
              size={18}
              strokeWidth={1.8}
            />
            {!sidebarCollapsed && (
              <>
                <span className="nav-item__label">Collections</span>
                <span className="nav-item__badge">Soon</span>
              </>
            )}
          </button>
        </nav>
      </div>

      <div className="sidebar__bottom">
        <button
          className={`nav-item${activeView === "settings" ? " nav-item--active" : ""}`}
          type="button"
          aria-current={activeView === "settings" ? "page" : undefined}
          title={sidebarCollapsed ? "Settings" : undefined}
          onClick={() => setActiveView("settings")}
        >
          {activeView === "settings" && (
            <motion.span
              className="nav-item__active"
              layoutId="active-navigation"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 430, damping: 38 }
              }
            />
          )}
          <Settings className="nav-item__icon" size={18} strokeWidth={1.8} />
          {!sidebarCollapsed && (
            <span className="nav-item__label">Settings</span>
          )}
        </button>

        {!sidebarCollapsed && (
          <div className="library-status">
            <span className="library-status__dot" />
            <div>
              <strong>Local library</strong>
              <span>0 wallpapers</span>
            </div>
          </div>
        )}

        <button
          className="sidebar-toggle"
          type="button"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleSidebar}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={17} />
          ) : (
            <>
              <PanelLeftClose size={17} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
