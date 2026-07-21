import { lazy, Suspense, useEffect } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { TitleBar } from "../components/layout/TitleBar";
import { HoverBackdrop } from "../components/wallpaper/HoverBackdrop";
import { ImportController } from "../features/import/ImportController";
import { useAppShortcuts } from "../hooks/useAppShortcuts";
import { useWallpaperActions } from "../hooks/useWallpaperActions";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import { bouncySpring, pageVariants } from "./motion";
import { StartupScreen } from "./StartupScreen";
import { ViewFallback } from "./ViewFallback";
import { viewRegistry } from "./viewRegistry";
import styles from "./App.module.css";

const WallpaperPreviewModal = lazy(async () => {
  const module = await import(
    "../components/wallpaper/WallpaperPreviewModal"
  );

  return { default: module.WallpaperPreviewModal };
});

export default function App() {
  const activeView = useUiStore((state) => state.activeView);
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);
  const showNotice = useUiStore((state) => state.showNotice);
  const theme = useSettingsStore((state) => state.theme);
  const libraryStatus = useWallpaperStore((state) => state.libraryStatus);
  const libraryError = useWallpaperStore((state) => state.libraryError);
  const hydrate = useWallpaperStore((state) => state.hydrate);
  const preview = useWallpaperStore((state) => {
    if (!state.previewId) return undefined;

    return state.wallpapers.find(
      (wallpaper) => wallpaper.id === state.previewId,
    );
  });
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const setHoveredWallpaper = useWallpaperStore(
    (state) => state.setHoveredWallpaper,
  );
  const { remove, toggleFavorite } = useWallpaperActions();

  useAppShortcuts();

  const ActiveView = viewRegistry[activeView];

  useEffect(() => {
    let active = true;

    void hydrate()
      .then((result) => {
        if (!active) return;

        if (result.recovered) {
          showNotice(
            "WallDrop recovered from a damaged library file.",
            "error",
          );
        } else if (result.removedBrokenEntries) {
          showNotice(
            `${result.removedBrokenEntries} unavailable wallpaper ${
              result.removedBrokenEntries === 1 ? "entry was" : "entries were"
            } removed.`,
            "error",
          );
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [hydrate, showNotice]);

  useEffect(() => {
    setHoveredWallpaper(null);
  }, [activeView, setHoveredWallpaper]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(clearNotice, 2800);
    return () => window.clearTimeout(timeout);
  }, [clearNotice, notice]);

  const noticeIcon =
    notice?.tone === "success" ? (
      <CheckCircle2 size={15} />
    ) : notice?.tone === "error" ? (
      <AlertTriangle size={15} />
    ) : (
      <Info size={15} />
    );

  return (
    <MotionConfig reducedMotion="never" transition={bouncySpring}>
      <div className={styles.shell} data-theme={theme}>
        <TitleBar />

        <div className={styles.body}>
          <Sidebar />

          <main className={styles.content}>
            {libraryStatus === "ready" && <HoverBackdrop />}

            {libraryStatus === "ready" ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeView}
                  className={styles.stage}
                  variants={pageVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <Suspense fallback={<ViewFallback />}>
                    <ActiveView />
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            ) : (
              <StartupScreen
                error={libraryStatus === "error" ? libraryError : null}
                onRetry={() => void hydrate()}
              />
            )}
          </main>
        </div>

        {libraryStatus === "ready" && <ImportController />}

        {preview && (
          <Suspense fallback={null}>
            <WallpaperPreviewModal
              wallpaper={preview}
              onClose={() => setPreview(null)}
              onFavorite={() => void toggleFavorite(preview.id)}
              onDelete={() => void remove(preview.id)}
            />
          </Suspense>
        )}

        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice.id}
              className={styles.notice}
              data-tone={notice.tone}
              role="status"
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={bouncySpring}
            >
              {noticeIcon}
              <span>{notice.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
