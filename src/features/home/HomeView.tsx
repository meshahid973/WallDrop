import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Heart,
  ImagePlus,
  Images,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { useUiStore } from "../../stores/uiStore";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.03,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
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
      variants={reduceMotion ? undefined : containerVariants}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
    >
      <motion.header className="page-header" variants={itemVariants}>
        <div>
          <span className="eyebrow">
            <span className="status-dot" />
            Your wallpaper space
          </span>
          <h1>Good evening.</h1>
          <p>Build a library that feels as clean as your desktop.</p>
        </div>

        <motion.button
          className="button button--primary"
          type="button"
          whileHover={reduceMotion ? undefined : { y: -1 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          onClick={() =>
            showNotice("Native wallpaper importing arrives in the next build.")
          }
        >
          <ImagePlus size={17} />
          Import wallpaper
        </motion.button>
      </motion.header>

      <motion.section className="current-wallpaper" variants={itemVariants}>
        <div className="current-wallpaper__ambient" aria-hidden="true" />
        <div className="current-wallpaper__content">
          <span className="section-kicker">Current wallpaper</span>
          <h2>Your desktop is waiting.</h2>
          <p>
            Import your first image and WallDrop will keep it organized locally.
          </p>

          <div className="current-wallpaper__actions">
            <motion.button
              className="button button--light"
              type="button"
              whileHover={reduceMotion ? undefined : { y: -1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() =>
                showNotice("The importer will be connected in Phase 2.")
              }
            >
              <ImagePlus size={16} />
              Choose an image
            </motion.button>

            <button
              className="button button--ghost"
              type="button"
              onClick={() => setActiveView("library")}
            >
              Open library
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="current-wallpaper__preview" aria-hidden="true">
          <div className="preview-frame">
            <span className="preview-frame__sun" />
            <span className="preview-frame__ridge preview-frame__ridge--back" />
            <span className="preview-frame__ridge preview-frame__ridge--front" />
            <span className="preview-frame__glow" />
          </div>
          <span className="preview-caption">No wallpaper selected</span>
        </div>
      </motion.section>

      <motion.section className="quick-grid" variants={itemVariants}>
        <motion.button
          className="quick-card"
          type="button"
          whileHover={reduceMotion ? undefined : { y: -3 }}
          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
          onClick={() =>
            showNotice("Random wallpaper activates after your first import.")
          }
        >
          <span className="quick-card__icon">
            <Shuffle size={18} />
          </span>
          <span>
            <strong>Random wallpaper</strong>
            <small>Switch instantly from your library</small>
          </span>
          <ArrowRight className="quick-card__arrow" size={16} />
        </motion.button>

        <div className="stat-card">
          <span className="stat-card__icon">
            <Images size={18} />
          </span>
          <span>
            <strong>0</strong>
            <small>Wallpapers</small>
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-card__icon">
            <Heart size={18} />
          </span>
          <span>
            <strong>0</strong>
            <small>Favorites</small>
          </span>
        </div>
      </motion.section>

      <motion.section className="home-columns" variants={itemVariants}>
        <div className="section-card">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Recently added</span>
              <h3>Your latest wallpapers</h3>
            </div>
            <button
              className="text-button"
              type="button"
              onClick={() => setActiveView("library")}
            >
              View library
              <ArrowRight size={14} />
            </button>
          </div>

          <EmptyPanel
            icon={Images}
            title="Nothing here yet"
            description="Imported wallpapers will appear here in the order you add them."
          />
        </div>

        <div className="section-card">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Favorites</span>
              <h3>Keep the best close</h3>
            </div>
            <Sparkles size={17} className="muted-icon" />
          </div>

          <EmptyPanel
            icon={Heart}
            title="No favorites"
            description="Heart a wallpaper to make it easy to find later."
          />
        </div>
      </motion.section>
    </motion.div>
  );
}
