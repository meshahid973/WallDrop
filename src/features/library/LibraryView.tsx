import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, Images, Search, X } from "lucide-react";
import {
  layoutSpring,
  quickSpring,
  softSpring,
} from "../../app/motion";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useStickyToolbar } from "../../hooks/useStickyToolbar";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { useLibrarySessionStore } from "../../stores/librarySessionStore";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { OrientationFilter } from "../../types/wallpaper";
import styles from "./LibraryView.module.css";

const filters: OrientationFilter[] = ["all", "landscape", "portrait"];

export function LibraryView() {
  const searchInput = useRef<HTMLInputElement | null>(null);
  const query = useLibrarySessionStore((state) => state.query);
  const filter = useLibrarySessionStore((state) => state.orientation);
  const setQuery = useLibrarySessionStore((state) => state.setQuery);
  const setFilter = useLibrarySessionStore(
    (state) => state.setOrientation,
  );
  const clearSessionFilters = useLibrarySessionStore(
    (state) => state.clearFilters,
  );
  const deferredQuery = useDeferredValue(query);
  const { sentinelRef, stuck } = useStickyToolbar();
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const searchFocusRequest = useUiStore(
    (state) => state.searchFocusRequest,
  );
  const { repairThumbnail, toggleFavorite } =
    useWallpaperActions();
  const {
    busy,
    importing,
    selecting,
    pickWallpapers,
  } = useWallpaperImport();

  useEffect(() => {
    if (!searchFocusRequest) return;

    const frame = window.requestAnimationFrame(() => {
      searchInput.current?.focus();
      searchInput.current?.select();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [searchFocusRequest]);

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
  const hasFilters = Boolean(query.trim()) || filter !== "all";

  function clearFilters() {
    clearSessionFilters();
    searchInput.current?.focus();
  }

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

      <span
        ref={sentinelRef}
        className={styles.toolbarSentinel}
        aria-hidden="true"
      />

      <motion.div
        className={styles.toolbar}
        data-stuck={stuck}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={softSpring}
      >
        <label className={styles.search}>
          <Search size={16} />
          <input
            ref={searchInput}
            value={query}
            placeholder="Search wallpapers"
            aria-label="Search wallpapers"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
          />

          <AnimatePresence>
            {searchFocusRequest > 0 && (
              <motion.span
                key={searchFocusRequest}
                className={styles.focusPulse}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{
                  opacity: [0, 0.75, 0],
                  scale: [0.985, 1.012, 1.02],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48 }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {query && (
              <motion.button
                type="button"
                aria-label="Clear search"
                initial={{ opacity: 0, scale: 0.62 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.62 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.84 }}
                transition={quickSpring}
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
              whileHover={{ y: -1, scale: 1.025 }}
              whileTap={{ scale: 0.92 }}
              transition={quickSpring}
              onClick={() => setFilter(value)}
            >
              {filter === value && (
                <motion.span
                  className={styles.filterHighlight}
                  layoutId="library-filter"
                  transition={layoutSpring}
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
          onRepair={repairThumbnail}
          focusMemory="library"
        />
      ) : (
        <EmptyState>
          <EmptyPanel
            icon={Images}
            title={
              wallpapers.length
                ? "No matching wallpapers"
                : "Your library is empty"
            }
            description={
              wallpapers.length
                ? "Clear the search or orientation filter to see the full library."
                : "Import images or drop them anywhere into the window."
            }
            tone="accent"
            action={
              wallpapers.length && hasFilters ? (
                <ActionButton onClick={clearFilters}>
                  Clear filters
                </ActionButton>
              ) : (
                <ActionButton
                  variant="primary"
                  icon={<ImagePlus size={15} />}
                  disabled={busy}
                  onClick={() => void pickWallpapers()}
                >
                  {importLabel}
                </ActionButton>
              )
            }
          />
        </EmptyState>
      )}
    </PageShell>
  );
}
