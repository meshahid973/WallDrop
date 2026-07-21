import { AnimatePresence, motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import clsx from "clsx";
import {
  bouncySpring,
  layoutSpring,
  motionEase,
} from "../../app/motion";
import { useUiStore } from "../../stores/uiStore";
import { navigationItems } from "./navigation";
import styles from "./Sidebar.module.css";

export function Sidebar() {
  const activeView = useUiStore((state) => state.activeView);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <motion.aside
      className={styles.sidebar}
      data-collapsed={collapsed}
      animate={{ width: collapsed ? 66 : 184 }}
      transition={layoutSpring}
    >
      <nav className={styles.navigation} aria-label="Main navigation">
        {navigationItems.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;

          return (
            <motion.button
              key={id}
              className={clsx(styles.item, active && styles.active)}
              type="button"
              aria-label={label}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              whileHover={{ x: collapsed ? 0 : 4, scale: 1.015 }}
              whileTap={{ scale: 0.94 }}
              transition={bouncySpring}
              onClick={() => setActiveView(id)}
            >
              {active && (
                <motion.span
                  className={styles.highlight}
                  layoutId="sidebar-highlight"
                  transition={bouncySpring}
                />
              )}

              <motion.span
                className={styles.iconWrap}
                animate={{
                  y: active ? -1 : 0,
                  scale: active ? 1.1 : 1,
                }}
                transition={bouncySpring}
              >
                <Icon size={17} strokeWidth={1.8} />
              </motion.span>

              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    className={styles.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.28, ease: motionEase }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      <motion.button
        className={styles.collapse}
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        whileHover={{ y: -3, scale: 1.025 }}
        whileTap={{ scale: 0.92 }}
        transition={bouncySpring}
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
      </motion.button>
    </motion.aside>
  );
}
