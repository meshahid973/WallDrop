import {
  lazy,
  Suspense,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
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
import { useLibrarySessionStore } from "../stores/librarySessionStore";
import { useSettingsStore } from "../stores/settingsStore";
import { useUiStore } from "../stores/uiStore";
import { useWallpaperStore } from "../stores/wallpaperStore";
import type { ViewId } from "../types/navigation";
import type { OrientationFilter, Wallpaper } from "../types/wallpaper";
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

function resolvePreviewCandidates(
  activeView: ViewId,
  wallpapers: Wallpaper[],
  query: string,
  orientation: OrientationFilter,
): string[] {
  if (activeView === "home") {
    return wallpapers.slice(0, 4).map((wallpaper) => wallpaper.id);
  }

  if (activeView === "favorites") {
    return wallpapers
      .filter((wallpaper) => wallpaper.favorite)
      .map((wallpaper) => wallpaper.id);
  }

  if (activeView !== "library") {
    return wallpapers.map((wallpaper) => wallpaper.id);
  }

  const normalizedQuery = query.trim().toLocaleLowerCase();

  return wallpapers
    .filter((wallpaper) => {
      const landscape = wallpaper.width >= wallpaper.height;
      const matchesOrientation =
        orientation === "all" ||
        (orientation === "landscape" ? landscape : !landscape);
      const matchesQuery = wallpaper.name
        .toLocaleLowerCase()
        .includes(normalizedQuery);

      return matchesOrientation && matchesQuery;
    })
    .map((wallpaper) => wallpaper.id);
}

export default function App() {
  const documentActive = useDocumentVisibility();
  const activeView = useUiStore((state) => state.activeView);
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);
  const showNotice = useUiStore((state) => state.showNotice);
  const theme = useSettingsStore((state) => state.theme);
  const libraryQuery = useLibrarySessionStore((state) => state.query);
  const libraryOrientation = useLibrarySessionStore(
    (state) => state.orientation,
  );
  const libraryStatus = useWallpaperStore((state) => state.libraryStatus);
  const libraryError = useWallpaperStore((state) => state.libraryError);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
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
  const previewSequence = useRef<string[]>([]);

  useAppShortcuts();
  useTrayIntegration();
  useWallpaperRotation();

  const ActiveView = viewRegistry[activeView];
  const candidateIds = useMemo(
    () =>
      resolvePreviewCandidates(
        activeView,
        wallpapers,
        libraryQuery,
        libraryOrientation,
      ),
    [activeView, libraryOrientation, libraryQuery, wallpapers],
  );
  const wallpaperById = useMemo(
    () => new Map(wallpapers.map((wallpaper) => [wallpaper.id, wallpaper])),
    [wallpapers],
  );

  const activeSequenceIds = preview
    ? previewSequence.current.includes(preview.id)
      ? previewSequence.current
      : candidateIds.includes(preview.id)
        ? candidateIds
        : wallpapers.map((wallpaper) => wallpaper.id)
    : [];
  const activeSequence = activeSequenceIds
    .map((id) => wallpaperById.get(id))
    .filter((wallpaper): wallpaper is Wallpaper => Boolean(wallpaper));
  const previewIndex = preview
    ? activeSequence.findIndex((wallpaper) => wallpaper.id === preview.id)
    : -1;
  const previousWallpaper =
    previewIndex > 0 ? activeSequence[previewIndex - 1] : undefined;
  const nextWallpaper =
    previewIndex >= 0 && previewIndex < activeSequence.length - 1
      ? activeSequence[previewIndex + 1]
      : undefined;

  useEffect(() => {
    if (!preview) {
      previewSequence.current = [];
      return;
    }

    if (previewSequence.current.includes(preview.id)) return;

    previewSequence.current = candidateIds.includes(preview.id)
      ? candidateIds
      : wallpapers.map((wallpaper) => wallpaper.id);
  }, [candidateIds, preview, wallpapers]);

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
              previousWallpaper={previousWallpaper}
              nextWallpaper={nextWallpaper}
              onClose={() => setPreview(null)}
              onNavigate={(id) => setPreview(id)}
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
