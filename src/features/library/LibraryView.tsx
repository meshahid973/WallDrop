import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ImagePlus, Images, Search, SlidersHorizontal } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { useUiStore } from "../../stores/uiStore";

type Filter = "all" | "landscape" | "portrait";

export function LibraryView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const showNotice = useUiStore((state) => state.showNotice);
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
          <span className="eyebrow">Library</span>
          <h1>All wallpapers</h1>
          <p>Everything you import stays organized on this device.</p>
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
          Import
        </motion.button>
      </header>

      <div className="library-toolbar">
        <label className="search-field">
          <Search size={16} />
          <input
            type="search"
            value={query}
            placeholder="Search wallpapers"
            aria-label="Search wallpapers"
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>Ctrl K</kbd>
        </label>

        <div className="filter-group" aria-label="Wallpaper orientation filter">
          {(["all", "landscape", "portrait"] as Filter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "is-active" : ""}
              onClick={() => setFilter(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <button
          className="icon-button"
          type="button"
          aria-label="More filters"
          title="More filters"
          onClick={() => showNotice("Advanced filters are planned for 0.2.")}
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>

      <section className="library-canvas">
        <EmptyPanel
          icon={Images}
          title={query ? `No results for “${query}”` : "Your library is empty"}
          description={
            query
              ? "Try another filename after wallpapers have been imported."
              : "Drop images here or use Import to begin building your collection."
          }
        />
      </section>
    </motion.div>
  );
}
