import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { motionEase } from "../../app/motion";
import { ImagePlus, Images, Search } from "lucide-react";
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
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const { remove, toggleFavorite } = useWallpaperActions();
  const { importing, pickWallpapers } = useWallpaperImport();

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return wallpapers.filter((wallpaper) => {
      const matchesQuery = wallpaper.name
        .toLowerCase()
        .includes(normalizedQuery);
      const landscape = wallpaper.width >= wallpaper.height;
      const matchesFilter =
        filter === "all" ||
        (filter === "landscape" ? landscape : !landscape);

      return matchesQuery && matchesFilter;
    });
  }, [filter, query, wallpapers]);

  return (
    <PageShell>
      <PageHeader
        kicker="Collection"
        title="Library"
        description={`${wallpapers.length} wallpaper${
          wallpapers.length === 1 ? "" : "s"
        }, stored locally.`}
        action={
          <ActionButton
            variant="primary"
            icon={<ImagePlus size={16} />}
            onClick={() => void pickWallpapers()}
          >
            {importing ? "Importing…" : "Import"}
          </ActionButton>
        }
      />

      <motion.div
        className={styles.toolbar}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.52, ease: motionEase }}
      >
        <label className={styles.search}>
          <Search size={16} />
          <input
            value={query}
            placeholder="Search wallpapers"
            aria-label="Search wallpapers"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className={styles.filters}>
          {filters.map((value) => (
            <button
              key={value}
              type="button"
              data-selected={filter === value}
              onClick={() => setFilter(value)}
            >
              {filter === value && (
                <motion.span
                  className={styles.filterHighlight}
                  layoutId="library-filter"
                  transition={{ duration: 0.38, ease: motionEase }}
                />
              )}
              <span className={styles.filterLabel}>{value}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {visible.length ? (
        <WallpaperGrid
          wallpapers={visible}
          onPreview={setPreview}
          onFavorite={(id) => void toggleFavorite(id)}
          onDelete={(id) => void remove(id)}
        />
      ) : (
        <motion.section
          className={styles.empty}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.52, ease: motionEase }}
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
