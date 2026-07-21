import { AnimatePresence, motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import clsx from "clsx";
import { gentleSpring, motionEase } from "../../app/motion";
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
      transition={gentleSpring}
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
              whileHover={{ x: collapsed ? 0 : 3 }}
              whileTap={{ scale: 0.975 }}
              transition={gentleSpring}
              onClick={() => setActiveView(id)}
            >
              {active && (
                <motion.span
                  className={styles.highlight}
                  layoutId="sidebar-highlight"
                  transition={{ duration: 0.38, ease: motionEase }}
                />
              )}

              <motion.span
                className={styles.iconWrap}
                animate={{ scale: active ? 1.06 : 1 }}
                transition={gentleSpring}
              >
                <Icon size={17} strokeWidth={1.8} />
              </motion.span>

              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    className={styles.label}
                    initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: -8, filter: "blur(3px)" }}
                    transition={{ duration: 0.32, ease: motionEase }}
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
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.975 }}
        transition={gentleSpring}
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
