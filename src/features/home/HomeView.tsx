import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ImagePlus, Images } from "lucide-react";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { useSettingsStore } from "../../stores/settingsStore";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./HomeView.module.css";

export function HomeView() {
  const setActiveView = useUiStore((state) => state.setActiveView);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const toggleFavorite = useWallpaperStore((state) => state.toggleFavorite);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const { importing, pickWallpapers } = useWallpaperImport();
  const reduceMotion = useReducedMotion();
  const current = wallpapers[0];
  const recent = wallpapers.slice(0, 4);

  function remove(id: string) {
    if (confirmDelete && !window.confirm("Remove this wallpaper from WallDrop?")) return;
    void removeWallpaper(id);
  }

  return (
    <PageShell>
      <motion.section
        className={styles.hero}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
      >
        <motion.div
          className={styles.copy}
          variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}
        >
          <span>Local wallpaper manager</span>
          <h1>Imagine a desktop worth looking at.</h1>
          <p>Import, organize and preview every wallpaper from one focused native app.</p>
          <div className={styles.actions}>
            <ActionButton
              variant="primary"
              icon={<ImagePlus size={16} />}
              onClick={() => void pickWallpapers()}
            >
              {importing ? "Importing…" : "Import wallpapers"}
            </ActionButton>
            <ActionButton icon={<ArrowRight size={15} />} onClick={() => setActiveView("library")}>
              Open library
            </ActionButton>
          </div>
        </motion.div>

        <motion.div
          className={styles.poster}
          variants={{ hidden: { opacity: 0, scale: 0.96 }, visible: { opacity: 1, scale: 1 } }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {current ? (
            <img src={wallpaperAssetUrl(current.thumbnailPath)} alt="" />
          ) : (
            <div className={styles.art} aria-hidden="true">
              <span className={styles.circle} />
              <span className={styles.board} />
              <span className={styles.track} />
            </div>
          )}
          <strong>{current ? current.name : "DROP · ORGANIZE · SWITCH"}</strong>
        </motion.div>
      </motion.section>

      <section className={styles.librarySection}>
        <div className={styles.sectionHeader}>
          <div>
            <span>Library</span>
            <h2>Recently added</h2>
          </div>
          <button type="button" onClick={() => setActiveView("library")}>View all <ArrowRight size={14} /></button>
        </div>

        {recent.length ? (
          <WallpaperGrid
            wallpapers={recent}
            onPreview={setPreview}
            onFavorite={(id) => void toggleFavorite(id)}
            onDelete={remove}
          />
        ) : (
          <EmptyPanel
            icon={Images}
            title="Drop your first wallpaper"
            description="You can import multiple images or drag them anywhere into WallDrop."
            tone="accent"
          />
        )}
      </section>
    </PageShell>
  );
}
