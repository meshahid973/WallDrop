import { motion } from "motion/react";
import { ArrowRight, ImagePlus, Images } from "lucide-react";
import {
  gentleSpring,
  motionEase,
  riseItem,
  staggerContainer,
} from "../../app/motion";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./HomeView.module.css";

const headline = ["MAKE", "YOUR", "DESKTOP", "YOURS."];

export function HomeView() {
  const setActiveView = useUiStore((state) => state.setActiveView);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();
  const {
    busy,
    importing,
    selecting,
    pickWallpapers,
  } = useWallpaperImport();

  const current = wallpapers[0];
  const recent = wallpapers.slice(0, 4);
  const importLabel = selecting
    ? "Choosing…"
    : importing
      ? "Importing…"
      : "Import wallpapers";

  return (
    <PageShell>
      <motion.section
        className={styles.hero}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <div className={styles.copy}>
          <motion.span className={styles.kicker} variants={riseItem}>
            WALLDROP · LOCAL WALLPAPER MANAGER
          </motion.span>

          <h1>
            {headline.map((word) => (
              <span className={styles.wordMask} key={word}>
                <motion.span
                  variants={{
                    hidden: { y: "115%" },
                    visible: {
                      y: "0%",
                      transition: {
                        duration: 0.62,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    },
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p variants={riseItem}>
            Import, organize and preview every wallpaper from one focused
            native desktop app.
          </motion.p>

          <motion.div className={styles.actions} variants={riseItem}>
            <ActionButton
              variant="primary"
              icon={<ImagePlus size={16} />}
              disabled={busy}
              title="Import wallpapers (Ctrl+I)"
              onClick={() => void pickWallpapers()}
            >
              {importLabel}
            </ActionButton>

            <ActionButton
              icon={<ArrowRight size={15} />}
              onClick={() => setActiveView("library")}
            >
              Open library
            </ActionButton>
          </motion.div>
        </div>

        <motion.div
          className={styles.poster}
          variants={{
            hidden: { opacity: 0, x: 48, scale: 0.94 },
            visible: {
              opacity: 1,
              x: 0,
              scale: 1,
              transition: {
                duration: 0.68,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
          whileHover={{ y: -6, scale: 1.01 }}
          transition={gentleSpring}
        >
          <div className={styles.posterFloat}>
            <div className={styles.posterBack} />

            <div className={styles.wallpaperFrame}>
              {current ? (
                <img
                  src={wallpaperAssetUrl(current.thumbnailPath)}
                  alt=""
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <div className={styles.art} aria-hidden="true">
                  <span className={styles.sun} />
                  <span className={styles.hillBack} />
                  <span className={styles.hillFront} />
                  <span className={styles.board} />
                </div>
              )}

              <span className={styles.frameLabel}>
                {current ? current.name : "YOUR NEXT WALLPAPER"}
              </span>
            </div>
          </div>
        </motion.div>

        <div className={styles.ticker} aria-hidden="true">
          <div className={styles.tickerTrack}>
            <span>DROP · ORGANIZE · PREVIEW · FAVORITE · SWITCH · </span>
            <span>DROP · ORGANIZE · PREVIEW · FAVORITE · SWITCH · </span>
          </div>
        </div>
      </motion.section>

      <motion.section
        className={styles.librarySection}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28, duration: 0.58, ease: motionEase }}
      >
        <div className={styles.sectionHeader}>
          <div>
            <span>YOUR COLLECTION</span>
            <h2>Recently added</h2>
          </div>

          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.975 }}
            transition={gentleSpring}
            onClick={() => setActiveView("library")}
          >
            View all
            <ArrowRight size={14} />
          </motion.button>
        </div>

        {recent.length ? (
          <WallpaperGrid
            wallpapers={recent}
            onPreview={setPreview}
            onFavorite={toggleFavorite}
            onDelete={remove}
          />
        ) : (
          <EmptyPanel
            icon={Images}
            title="Drop your first wallpaper"
            description="Import several images or drag them anywhere into WallDrop."
            tone="accent"
          />
        )}
      </motion.section>
    </PageShell>
  );
}
