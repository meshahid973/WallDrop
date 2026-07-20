import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Heart,
  House,
  Images,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import { useUiStore } from "../../stores/uiStore";
import type { ViewId } from "../../types/navigation";
import styles from "./Sidebar.module.css";

type Item = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
};

const items: Item[] = [
  { id: "home", label: "Home", icon: House },
  { id: "library", label: "Library", icon: Images },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const activeView = useUiStore((state) => state.activeView);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      className={styles.sidebar}
      data-collapsed={collapsed}
      animate={{ width: collapsed ? 64 : 174 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 390, damping: 39 }
      }
    >
      <nav className={styles.navigation} aria-label="Main navigation">
        {items.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;

          return (
            <motion.button
              key={id}
              className={clsx(styles.item, active && styles.active)}
              type="button"
              aria-label={label}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              onClick={() => setActiveView(id)}
            >
              {active && (
                <motion.span
                  className={styles.highlight}
                  layoutId="sidebar-highlight"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 470, damping: 42 }
                  }
                />
              )}

              <Icon className={styles.icon} size={17} strokeWidth={1.7} />

              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    className={styles.label}
                    initial={reduceMotion ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -3 }}
                    transition={{ duration: 0.14 }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      <button
        className={styles.collapse}
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={toggleSidebar}
      >
        {collapsed ? (
          <PanelLeftOpen size={16} />
        ) : (
          <>
            <PanelLeftClose size={16} />
            <span>Collapse</span>
          </>
        )}
      </button>
    </motion.aside>
  );
}
