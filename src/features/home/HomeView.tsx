import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ImagePlus, Images } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { useUiStore } from "../../stores/uiStore";

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.44,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function HomeView() {
  const setActiveView = useUiStore((state) => state.setActiveView);
  const showNotice = useUiStore((state) => state.showNotice);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="view home-view"
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      transition={{ staggerChildren: 0.07 }}
    >
      <motion.header className="page-header" variants={itemVariants}>
        <div>
          <h1>Your wallpapers.</h1>
          <p>A quiet, local home for every desktop background you keep.</p>
        </div>
      </motion.header>

      <motion.section className="current-wallpaper" variants={itemVariants}>
        <div className="current-wallpaper__content">
          <span className="section-kicker">WallDrop</span>
          <h2>A cleaner desktop starts here.</h2>
          <p>
            Import an image once. Preview it, organize it and switch your
            wallpaper without leaving the app.
          </p>

          <div className="current-wallpaper__actions">
            <motion.button
              className="button button--light"
              type="button"
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() =>
                showNotice("Native wallpaper importing arrives next.")
              }
            >
              <ImagePlus size={16} strokeWidth={1.8} />
              Import your first wallpaper
            </motion.button>

            <button
              className="button button--ghost"
              type="button"
              onClick={() => setActiveView("library")}
            >
              View library
              <ArrowRight size={14} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <motion.div
          className="current-wallpaper__preview"
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 6,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }
          }
        >
          <div className="preview-frame">
            <span className="preview-frame__sun" />
            <span className="preview-frame__ridge preview-frame__ridge--back" />
            <span className="preview-frame__ridge preview-frame__ridge--front" />
          </div>
        </motion.div>
      </motion.section>

      <motion.section className="section-card library-overview" variants={itemVariants}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">Library</span>
            <h3>Recently added</h3>
          </div>

          <button
            className="text-button"
            type="button"
            onClick={() => setActiveView("library")}
          >
            Open library
            <ArrowRight size={14} strokeWidth={1.8} />
          </button>
        </div>

        <EmptyPanel
          icon={Images}
          title="No wallpapers yet"
          description="Your imported images will appear here."
        />
      </motion.section>
    </motion.div>
  );
}
