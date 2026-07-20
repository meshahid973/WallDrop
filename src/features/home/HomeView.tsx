import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ImagePlus, Images } from "lucide-react";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { useUiStore } from "../../stores/uiStore";
import styles from "./HomeView.module.css";

export function HomeView() {
  const setActiveView = useUiStore((state) => state.setActiveView);
  const showNotice = useUiStore((state) => state.showNotice);
  const reduceMotion = useReducedMotion();

  return (
    <div className={styles.page}>
      <PageHeader
        title="Your wallpapers."
        description="A quiet, local home for every desktop background you keep."
      />

      <motion.section
        className={styles.hero}
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.copy}>
          <span>WallDrop</span>
          <h2>A cleaner desktop starts here.</h2>
          <p>
            Import an image, keep it organized and switch your wallpaper
            without leaving the app.
          </p>

          <div className={styles.actions}>
            <ActionButton
              variant="primary"
              icon={<ImagePlus size={16} />}
              onClick={() => showNotice("Native importing is the next phase.")}
            >
              Import wallpaper
            </ActionButton>

            <ActionButton
              icon={<ArrowRight size={15} />}
              onClick={() => setActiveView("library")}
            >
              Open library
            </ActionButton>
          </div>
        </div>

        <motion.div
          className={styles.preview}
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
          transition={
            reduceMotion
              ? undefined
              : { duration: 6, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <span className={styles.sun} />
          <span className={styles.ridgeBack} />
          <span className={styles.ridgeFront} />
        </motion.div>
      </motion.section>

      <motion.section
        className={styles.library}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.34 }}
      >
        <div className={styles.sectionHeader}>
          <div>
            <span>Library</span>
            <h3>Recently added</h3>
          </div>
          <button type="button" onClick={() => setActiveView("library")}>
            View all
            <ArrowRight size={14} />
          </button>
        </div>

        <EmptyPanel
          icon={Images}
          title="No wallpapers yet"
          description="Your imported images will appear here."
        />
      </motion.section>
    </div>
  );
}
