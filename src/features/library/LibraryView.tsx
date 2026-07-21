import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, Images, Search, X } from "lucide-react";
import {
  bouncySpring,
  gentleSpring,
} from "../../app/motion";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { OrientationFilter } from "../../types/wallpaper";
import styles from "./LibraryView.module.css";

const filters: OrientationFilter[] = ["all", "landscape", "portrait"];

export function LibraryView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<OrientationFilter>("all");
  const deferredQuery = useDeferredValue(query);
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();
  const {
    busy,
    importing,
    selecting,
    pickWallpapers,
  } = useWallpaperImport();

  const visible = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLocaleLowerCase();

    return wallpapers.filter((wallpaper) => {
      const matchesQuery = wallpaper.name
        .toLocaleLowerCase()
        .includes(normalizedQuery);
      const landscape = wallpaper.width >= wallpaper.height;
      const matchesFilter =
        filter === "all" ||
        (filter === "landscape" ? landscape : !landscape);

      return matchesQuery && matchesFilter;
    });
  }, [deferredQuery, filter, wallpapers]);

  const importLabel = selecting
    ? "Choosing…"
    : importing
      ? "Importing…"
      : "Import";

  return (
    <PageShell>
      <PageHeader
        title="Library"
        description={`${wallpapers.length} wallpaper${
          wallpapers.length === 1 ? "" : "s"
        }, stored locally.`}
        action={
          <ActionButton
            variant="primary"
            icon={<ImagePlus size={16} />}
            disabled={busy}
            title="Import wallpapers (Ctrl+I)"
            onClick={() => void pickWallpapers()}
          >
            {importLabel}
          </ActionButton>
        }
      />

      <motion.div
        className={styles.toolbar}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={gentleSpring}
      >
        <label className={styles.search}>
          <Search size={16} />
          <input
            value={query}
            placeholder="Search wallpapers"
            aria-label="Search wallpapers"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
          />

          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                aria-label="Clear search"
                initial={{ opacity: 0, scale: 0.65 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.65 }}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.82 }}
                transition={bouncySpring}
                onClick={() => setQuery("")}
              >
                <X size={13} />
              </motion.button>
            )}
          </AnimatePresence>
        </label>

        <div className={styles.filters}>
          {filters.map((value) => (
            <motion.button
              key={value}
              type="button"
              data-selected={filter === value}
              whileHover={{ y: -2, scale: 1.035 }}
              whileTap={{ scale: 0.9 }}
              transition={bouncySpring}
              onClick={() => setFilter(value)}
            >
              {filter === value && (
                <motion.span
                  className={styles.filterHighlight}
                  layoutId="library-filter"
                  transition={bouncySpring}
                />
              )}
              <span className={styles.filterLabel}>{value}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {visible.length ? (
        <WallpaperGrid
          wallpapers={visible}
          onPreview={setPreview}
          onFavorite={toggleFavorite}
          onDelete={remove}
        />
      ) : (
        <motion.section
          className={styles.empty}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={gentleSpring}
        >
          <EmptyPanel
            icon={Images}
            title={
              wallpapers.length
                ? "No matching wallpapers"
                : "Your library is empty"
            }
            description={
              wallpapers.length
                ? "Try another search or orientation."
                : "Import images or drop them anywhere into the window."
            }
            tone="accent"
          />
        </motion.section>
      )}
    </PageShell>
  );
}
