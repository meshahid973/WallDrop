import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Pencil,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  motionEase,
  quickSpring,
  softSpring,
} from "../../app/motion";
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
  onClose: () => void;
  onApply: () => void;
  onFavorite: () => void;
  onDelete: () => void;
  onRepair: () => void;
};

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

export function WallpaperPreviewModal({
  wallpaper,
  onClose,
  onApply,
  onFavorite,
  onDelete,
  onRepair,
}: Props) {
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

  const applyState = applying
    ? "loading"
    : applied
      ? "success"
      : "idle";

  return (
    <ModalShell label={`Preview ${wallpaper.name}`} onClose={onClose} wide>
      <div className={styles.layout}>
        <div className={styles.preview}>
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={wallpaper.id}
              className={styles.previewImage}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.01 }}
              transition={{
                ...softSpring,
                opacity: {
                  duration: 0.22,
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
        </div>

        <AnimatePresence initial={false} mode="sync">
          <motion.aside
            key={wallpaper.id}
            className={styles.details}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ ...softSpring, delay: 0.09 }}
          >
            <div className={styles.statusLine}>
              <span>Wallpaper</span>
              {current && (
                <motion.span
                  className={styles.current}
                  initial={{ opacity: 0, y: 5, scale: 0.84 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={quickSpring}
                >
                  <CheckCircle2 size={12} />
                  Current
                </motion.span>
              )}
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
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.9 }}
                transition={quickSpring}
                onClick={onDelete}
              >
                <Trash2 size={16} />
                Delete
              </motion.button>
            </motion.div>

            <span className={styles.hint}>
              Press Enter to apply · Esc to close
            </span>
          </motion.aside>
        </AnimatePresence>
      </div>
    </ModalShell>
  );
}
