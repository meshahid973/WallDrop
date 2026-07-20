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
import "./App.css";

const viewComponents = {
  home: HomeView,
  library: LibraryView,
  favorites: FavoritesView,
  settings: SettingsView,
};

function App() {
  const activeView = useUiStore((state) => state.activeView);
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);
  const reduceMotion = useReducedMotion();

  const ActiveView = viewComponents[activeView];

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeout = window.setTimeout(clearNotice, 2200);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  return (
    <div className="app-shell">
      <TitleBar />

      <div className="app-body">
        <Sidebar />

        <main className="content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              className="view-stage"
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <ActiveView />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            className="notice"
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 7 }}
            transition={{ duration: 0.18 }}
          >
            <Info size={15} strokeWidth={1.7} />
            <span>{notice.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
