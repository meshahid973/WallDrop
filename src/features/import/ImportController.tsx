import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AnimatePresence, motion } from "motion/react";
import { Download } from "lucide-react";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import { ImportSuccessModal } from "../../components/ui/ImportSuccessModal";
import styles from "./ImportController.module.css";

export function ImportController() {
  const hydrate = useWallpaperStore((state) => state.hydrate);
  const dragActive = useWallpaperStore((state) => state.dragActive);
  const setDragActive = useWallpaperStore((state) => state.setDragActive);
  const importResult = useWallpaperStore((state) => state.importResult);
  const clearImportResult = useWallpaperStore((state) => state.clearImportResult);
  const { importSelectedPaths } = useWallpaperImport();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    void getCurrentWindow().onDragDropEvent((event) => {
      if (event.payload.type === "over") setDragActive(true);
      if (event.payload.type === "leave") setDragActive(false);
      if (event.payload.type === "drop") {
        setDragActive(false);
        void importSelectedPaths(event.payload.paths);
      }
    }).then((dispose) => {
      unlisten = dispose;
    });

    return () => unlisten?.();
  }, [importSelectedPaths, setDragActive]);

  return (
    <>
      <AnimatePresence>
        {dragActive && (
          <motion.div
            className={styles.dropOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }}>
              <Download size={30} />
              <strong>Drop wallpapers anywhere.</strong>
              <span>JPG, PNG, WebP or BMP</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {importResult && (
        <ImportSuccessModal
          count={importResult.imported.length}
          skipped={importResult.skipped}
          onClose={clearImportResult}
        />
      )}
    </>
  );
}
