import {
  lazy,
  Suspense,
  type ReactNode,
  useEffect,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { TitleBar } from "../components/layout/TitleBar";
import { HoverBackdrop } from "../components/wallpaper/HoverBackdrop";
import { RenameWallpaperModal } from "../components/wallpaper/RenameWallpaperModal";
import { WallpaperContextMenu } from "../components/wallpaper/WallpaperContextMenu";
import { ImportController } from "../features/import/ImportController";
import { useAppShortcuts } from "../hooks/useAppShortcuts";
import { useDocumentVisibility } from "../hooks/useDocumentVisibility";
import { useTrayIntegration } from "../hooks/useTrayIntegration";
import { useViewScrollRestoration } from "../hooks/useViewScrollRestoration";
import { useWallpaperActions } from "../hooks/useWallpaperActions";
import { useWallpaperRotation } from "../hooks/useWallpaperRotation";
import { applyWallpaperById } from "../services/wallpaperApplication";
import { cancelScheduledWallpaperPreloads } from "../services/wallpaperPreload";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import type { ViewId } from "../types/navigation";
import { pageVariants, quickSpring, softSpring } from "./motion";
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

type ViewStageProps = {
  viewId: ViewId;
  children: ReactNode;
};

function ViewStage({ viewId, children }: ViewStageProps) {
  const { ref, onScroll } = useViewScrollRestoration(viewId);

  return (
    <motion.div
      ref={ref}
      className={styles.stage}
      data-scroll-stage
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onScroll={onScroll}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const documentActive = useDocumentVisibility();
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
  const { remove, repairThumbnail, toggleFavorite } =
    useWallpaperActions();

  useAppShortcuts();
  useTrayIntegration();
  useWallpaperRotation();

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
        } else if (result.brokenThumbnailIds.length) {
          showNotice(
            `${result.brokenThumbnailIds.length} thumbnail ${
              result.brokenThumbnailIds.length === 1 ? "needs" : "need"
            } repair.`,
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
    if (documentActive) return;

    setHoveredWallpaper(null);
    cancelScheduledWallpaperPreloads();
  }, [documentActive, setHoveredWallpaper]);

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
    <MotionConfig reducedMotion="never" transition={quickSpring}>
      <div className={styles.shell} data-theme={theme}>
        <TitleBar />

        <div className={styles.body}>
          <Sidebar />

          <main className={styles.content}>
            {libraryStatus === "ready" && (
              <HoverBackdrop active={documentActive} />
            )}

            {libraryStatus === "ready" ? (
              <AnimatePresence initial={false} mode="sync">
                <ViewStage key={activeView} viewId={activeView}>
                  <Suspense fallback={<ViewFallback />}>
                    <ActiveView />
                  </Suspense>
                </ViewStage>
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
              onApply={() => void applyWallpaperById(preview.id)}
              onFavorite={() => void toggleFavorite(preview.id)}
              onDelete={() => void remove(preview.id)}
              onRepair={() => void repairThumbnail(preview.id)}
            />
          </Suspense>
        )}

        <WallpaperContextMenu />
        <RenameWallpaperModal />

        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice.id}
              className={styles.notice}
              data-tone={notice.tone}
              role="status"
              initial={{ opacity: 0, y: 22, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={softSpring}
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
