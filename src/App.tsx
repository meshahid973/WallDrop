import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Info } from "lucide-react";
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

    const timeout = window.setTimeout(clearNotice, 2800);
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
              initial={reduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <ActiveView />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            className={`notice notice--${notice.tone}`}
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
          >
            {notice.tone === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <Info size={17} />
            )}
            <span>{notice.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
