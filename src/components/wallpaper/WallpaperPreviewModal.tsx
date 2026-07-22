import {
  type KeyboardEvent,
  useEffect,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  motionEase,
  quickSpring,
  softSpring,
} from "../../app/motion";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { preloadWallpaperAsset } from "../../services/wallpaperPreload";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { Wallpaper } from "../../types/wallpaper";
import { ModalShell } from "../ui/ModalShell";
import { ApplyIndicator } from "./ApplyIndicator";
import { FavoriteButton } from "./FavoriteButton";
import { ProgressiveWallpaperImage } from "./ProgressiveWallpaperImage";
import styles from "./WallpaperPreviewModal.module.css";

type Props = {
  wallpaper: Wallpaper;
  previousWallpaper: Wallpaper | undefined;
  nextWallpaper: Wallpaper | undefined;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onApply: () => void;
  onFavorite: () => void;
  onDelete: () => void;
  onRepair: () => void;
};

type PreviewAspect =
  | "ultrawide"
  | "landscape"
  | "balanced"
  | "portrait";

const actionContainer = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.14,
      staggerChildren: 0.045,
    },
  },
};

const actionItem = {
  hidden: {
    opacity: 0,
    y: 8,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: quickSpring,
  },
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getPreviewAspect(wallpaper: Wallpaper): PreviewAspect {
  const ratio = wallpaper.width / Math.max(1, wallpaper.height);

  if (ratio >= 2.05) return "ultrawide";
  if (ratio >= 1.18) return "landscape";
  if (ratio <= 0.88) return "portrait";
  return "balanced";
}

export function WallpaperPreviewModal({
  wallpaper,
  previousWallpaper,
  nextWallpaper,
  onClose,
  onNavigate,
  onApply,
  onFavorite,
  onDelete,
  onRepair,
}: Props) {
  const [immersive, setImmersive] = useState(false);
  const current = useRuntimeStore(
    (state) => state.currentWallpaperId === wallpaper.id,
  );
  const applying = useRuntimeStore(
    (state) => state.applyingWallpaperId === wallpaper.id,
  );
  const applied = useRuntimeStore(
    (state) => state.appliedFeedbackId === wallpaper.id,
  );
  const applyError = useRuntimeStore((state) =>
    state.applyError?.wallpaperId === wallpaper.id
      ? state.applyError.message
      : null,
  );
  const broken = useWallpaperStore((state) =>
    state.brokenThumbnailIds.includes(wallpaper.id),
  );
  const thumbnailRevision = useWallpaperStore(
    (state) => state.thumbnailRevisions[wallpaper.id] ?? 0,
  );
  const setRenameWallpaperId = useUiStore(
    (state) => state.setRenameWallpaperId,
  );
  const aspect = getPreviewAspect(wallpaper);

  const applyState = applying
    ? "loading"
    : applied
      ? "success"
      : "idle";

  useEffect(() => {
    const neighbors = [previousWallpaper, nextWallpaper];

    for (const neighbor of neighbors) {
      if (!neighbor) continue;

      void preloadWallpaperAsset(
        wallpaperAssetUrl(neighbor.filePath),
      ).catch(() => undefined);
    }
  }, [nextWallpaper, previousWallpaper]);

  function handleDialogKeyDown(
    event: KeyboardEvent<HTMLElement>,
  ): boolean {
    if (event.altKey || event.ctrlKey || event.metaKey) return false;

    if (event.key === "Escape" && immersive) {
      setImmersive(false);
      return true;
    }

    if (event.key === "ArrowLeft" && previousWallpaper) {
      onNavigate(previousWallpaper.id);
      return true;
    }

    if (event.key === "ArrowRight" && nextWallpaper) {
      onNavigate(nextWallpaper.id);
      return true;
    }

    return false;
  }

  return (
    <ModalShell
      label={`Preview ${wallpaper.name}`}
      onClose={onClose}
      onDialogKeyDown={handleDialogKeyDown}
      wide
    >
      <div
        className={styles.layout}
        data-aspect={aspect}
        data-immersive={immersive}
      >
        <div
          className={styles.preview}
          title="Double-click to toggle immersive preview"
          onDoubleClick={() => setImmersive((active) => !active)}
        >
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={wallpaper.id}
              className={styles.previewImage}
              initial={{ opacity: 0, y: 14, scale: 0.965 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.008 }}
              transition={{
                ...softSpring,
                opacity: {
                  duration: 0.2,
                  ease: motionEase,
                },
              }}
            >
              <ProgressiveWallpaperImage
                wallpaper={wallpaper}
                thumbnailRevision={thumbnailRevision}
                thumbnailBroken={broken}
              />
            </motion.div>
          </AnimatePresence>

          <motion.button
            className={styles.previous}
            type="button"
            aria-label="Previous wallpaper"
            title="Previous wallpaper (Left arrow)"
            disabled={!previousWallpaper}
            whileHover={previousWallpaper ? { x: -2, scale: 1.04 } : undefined}
            whileTap={previousWallpaper ? { scale: 0.92 } : undefined}
            transition={quickSpring}
            onDoubleClick={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              if (previousWallpaper) onNavigate(previousWallpaper.id);
            }}
          >
            <ChevronLeft size={18} />
          </motion.button>

          <motion.button
            className={styles.next}
            type="button"
            aria-label="Next wallpaper"
            title="Next wallpaper (Right arrow)"
            disabled={!nextWallpaper}
            whileHover={nextWallpaper ? { x: 2, scale: 1.04 } : undefined}
            whileTap={nextWallpaper ? { scale: 0.92 } : undefined}
            transition={quickSpring}
            onDoubleClick={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              if (nextWallpaper) onNavigate(nextWallpaper.id);
            }}
          >
            <ChevronRight size={18} />
          </motion.button>
        </div>

        <AnimatePresence initial={false} mode="sync">
          <motion.aside
            key={wallpaper.id}
            className={styles.details}
            aria-hidden={immersive}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ ...softSpring, delay: 0.09 }}
          >
            <div className={styles.statusLine}>
              <span>
                Wallpaper
                {current && (
                  <>
                    <i aria-hidden="true">·</i>
                    <em>Current</em>
                  </>
                )}
              </span>
            </div>

            <h2>{wallpaper.name}</h2>
            <p>
              {wallpaper.width} × {wallpaper.height} · {wallpaper.format} ·{" "}
              {formatBytes(wallpaper.fileSize)}
            </p>

            <motion.div
              className={styles.actions}
              variants={actionContainer}
              initial="hidden"
              animate="visible"
            >
              <motion.button
                className={styles.apply}
                data-autofocus
                data-loading={applying}
                type="button"
                disabled={applying}
                variants={actionItem}
                whileHover={applying ? undefined : { y: -3, scale: 1.02 }}
                whileTap={applying ? undefined : { y: 1, scale: 0.91 }}
                transition={quickSpring}
                onClick={onApply}
              >
                <ApplyIndicator state={applyState} />
                {applying
                  ? "Applying…"
                  : applied
                    ? "Applied"
                    : current
                      ? "Apply again"
                      : "Set as wallpaper"}
              </motion.button>

              <AnimatePresence>
                {applyError && (
                  <motion.p
                    className={styles.applyError}
                    role="alert"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.18, ease: motionEase }}
                  >
                    {applyError}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.div variants={actionItem}>
                <FavoriteButton
                  active={wallpaper.favorite}
                  label="Favorite"
                  onToggle={onFavorite}
                />
              </motion.div>

              <motion.button
                className={styles.secondary}
                type="button"
                variants={actionItem}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.93 }}
                transition={quickSpring}
                onClick={() => {
                  onClose();
                  window.setTimeout(
                    () => setRenameWallpaperId(wallpaper.id),
                    180,
                  );
                }}
              >
                <Pencil size={15} />
                Rename
              </motion.button>

              {broken && (
                <motion.button
                  className={styles.secondary}
                  type="button"
                  variants={actionItem}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.93 }}
                  transition={quickSpring}
                  onClick={onRepair}
                >
                  <Wrench size={15} />
                  Repair thumbnail
                </motion.button>
              )}

              <motion.button
                className={styles.delete}
                type="button"
                variants={actionItem}
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.93 }}
                transition={quickSpring}
                onClick={onDelete}
              >
                <Trash2 size={16} />
                Delete
              </motion.button>
            </motion.div>

            <span className={styles.hint}>
              ← / → browse · Enter apply · Esc close
            </span>
          </motion.aside>
        </AnimatePresence>
      </div>
    </ModalShell>
  );
}
