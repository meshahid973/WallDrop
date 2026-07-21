import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AnimatePresence, motion } from "motion/react";
import { Download } from "lucide-react";
import { gentleSpring, motionEase } from "../../app/motion";
import { ImportSuccessModal } from "../../components/ui/ImportSuccessModal";
import { toErrorMessage } from "../../lib/errors";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./ImportController.module.css";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.matches("input, textarea, select") ||
    target.isContentEditable
  );
}

export function ImportController() {
  const dragActive = useWallpaperStore((state) => state.dragActive);
  const setDragActive = useWallpaperStore((state) => state.setDragActive);
  const importResult = useWallpaperStore((state) => state.importResult);
  const clearImportResult = useWallpaperStore(
    (state) => state.clearImportResult,
  );
  const showNotice = useUiStore((state) => state.showNotice);
  const { importSelectedPaths, pickWallpapers } = useWallpaperImport();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "i"
      ) {
        event.preventDefault();
        void pickWallpapers();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pickWallpapers]);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;

    void getCurrentWindow()
      .onDragDropEvent((event) => {
        if (event.payload.type === "over") {
          setDragActive(true);
          return;
        }

        if (event.payload.type === "leave") {
          setDragActive(false);
          return;
        }

        setDragActive(false);

        if (event.payload.paths.length) {
          void importSelectedPaths(event.payload.paths);
        }
      })
      .then((dispose) => {
        if (disposed) {
          dispose();
        } else {
          unlisten = dispose;
        }
      })
      .catch((error) => {
        showNotice(
          `Drag and drop could not start: ${toErrorMessage(error)}`,
          "error",
        );
      });

    return () => {
      disposed = true;
      unlisten?.();
      setDragActive(false);
    };
  }, [importSelectedPaths, setDragActive, showNotice]);

  return (
    <>
      <AnimatePresence>
        {dragActive && (
          <motion.div
            className={styles.dropOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: motionEase }}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={gentleSpring}
            >
              <motion.span
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 1.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Download size={30} />
              </motion.span>
              <strong>Drop wallpapers anywhere.</strong>
              <span>JPG, PNG, WebP or BMP</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {importResult && (
        <ImportSuccessModal
          count={importResult.imported.length}
          duplicates={importResult.duplicates}
          rejected={importResult.rejected.length}
          onClose={clearImportResult}
        />
      )}
    </>
  );
}
