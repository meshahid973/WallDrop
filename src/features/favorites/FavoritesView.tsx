import { motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";

export function FavoritesView() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="view"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="page-header page-header--compact">
        <div>
          <span className="eyebrow">Favorites</span>
          <h1>Your best wallpapers</h1>
          <p>A focused place for the images you never get tired of.</p>
        </div>
      </header>

      <section className="library-canvas">
        <EmptyPanel
          icon={Heart}
          title="No favorites yet"
          description="Favorite a wallpaper from its card or preview and it will appear here."
        />
      </section>
    </motion.div>
  );
}
