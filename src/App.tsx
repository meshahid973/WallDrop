import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { Sidebar } from "./components/layout/Sidebar";
import { TitleBar } from "./components/layout/TitleBar";
import { WallpaperPreviewModal } from "./components/wallpaper/WallpaperPreviewModal";
import { FavoritesView } from "./features/favorites/FavoritesView";
import { HomeView } from "./features/home/HomeView";
import { ImportController } from "./features/import/ImportController";
import { LibraryView } from "./features/library/LibraryView";
import { SettingsView } from "./features/settings/SettingsView";
import { useSettingsStore } from "./stores/settingsStore";
import { useUiStore } from "./stores/uiStore";
import { useWallpaperStore } from "./stores/wallpaperStore";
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
  const theme = useSettingsStore((state) => state.theme);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const previewId = useWallpaperStore((state) => state.previewId);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const toggleFavorite = useWallpaperStore((state) => state.toggleFavorite);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const reduceMotion = useReducedMotion();
  const ActiveView = views[activeView];
  const preview = wallpapers.find((item) => item.id === previewId);

  function deletePreview() {
    if (!preview) return;
    if (confirmDelete && !window.confirm("Remove this wallpaper from WallDrop?")) return;
    void removeWallpaper(preview.id);
  }

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(clearNotice, 2400);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  return (
    <div className={styles.shell} data-theme={theme}>
      <TitleBar />
      <div className={styles.body}>
        <Sidebar />
        <main className={styles.content}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              className={styles.stage}
              initial={reduceMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -7 }}
              transition={{ duration: 0.23, ease: [0.22, 1, 0.36, 1] }}
            >
              <ActiveView />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ImportController />

      {preview && (
        <WallpaperPreviewModal
          wallpaper={preview}
          onClose={() => setPreview(null)}
          onFavorite={() => void toggleFavorite(preview.id)}
          onDelete={deletePreview}
        />
      )}

      <AnimatePresence>
        {notice && (
          <motion.div
            className={styles.notice}
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 7 }}
          >
            <Info size={15} />
            {notice.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
