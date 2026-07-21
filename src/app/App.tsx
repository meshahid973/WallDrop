import { useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Info } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { TitleBar } from "../components/layout/TitleBar";
import { WallpaperPreviewModal } from "../components/wallpaper/WallpaperPreviewModal";
import { ImportController } from "../features/import/ImportController";
import { useWallpaperActions } from "../hooks/useWallpaperActions";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import { pageVariants } from "./motion";
import { viewRegistry } from "./viewRegistry";
import styles from "./App.module.css";

export default function App() {
  const activeView = useUiStore((state) => state.activeView);
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);
  const theme = useSettingsStore((state) => state.theme);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const previewId = useWallpaperStore((state) => state.previewId);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();

  const ActiveView = viewRegistry[activeView];
  const preview = wallpapers.find((item) => item.id === previewId);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(clearNotice, 2600);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.shell} data-theme={theme}>
        <TitleBar />

        <div className={styles.body}>
          <Sidebar />

          <main className={styles.content}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeView}
                className={styles.stage}
                variants={pageVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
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
            onDelete={() => void remove(preview.id)}
          />
        )}

        <AnimatePresence>
          {notice && (
            <motion.div
              className={styles.notice}
              data-tone={notice.tone}
              role="status"
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 27 }}
            >
              <Info size={15} />
              <span>{notice.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
