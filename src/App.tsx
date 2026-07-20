import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { Sidebar } from "./components/layout/Sidebar";
import { TitleBar } from "./components/layout/TitleBar";
import { FavoritesView } from "./features/favorites/FavoritesView";
import { HomeView } from "./features/home/HomeView";
import { LibraryView } from "./features/library/LibraryView";
import { SettingsView } from "./features/settings/SettingsView";
import { useUiStore } from "./stores/uiStore";
import styles from "./App.module.css";

const views = {
  home: HomeView,
  library: LibraryView,
  favorites: FavoritesView,
  settings: SettingsView,
};

export default function App() {
  const activeView = useUiStore((state) => state.activeView);
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);
  const reduceMotion = useReducedMotion();
  const ActiveView = views[activeView];

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(clearNotice, 2200);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  return (
    <div className={styles.shell}>
      <TitleBar />

      <div className={styles.body}>
        <Sidebar />

        <main className={styles.content}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              className={styles.stage}
              initial={reduceMotion ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -5 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <ActiveView />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            className={styles.notice}
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
          >
            <Info size={15} />
            {notice.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
