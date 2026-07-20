import { useMemo, useState } from "react";
import { ImagePlus, Images, Search } from "lucide-react";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperImport } from "../../hooks/useWallpaperImport";
import { useSettingsStore } from "../../stores/settingsStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type { OrientationFilter } from "../../types/wallpaper";
import styles from "./LibraryView.module.css";

export function LibraryView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<OrientationFilter>("all");
  const wallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const toggleFavorite = useWallpaperStore((state) => state.toggleFavorite);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const { importing, pickWallpapers } = useWallpaperImport();

  const visible = useMemo(() => wallpapers.filter((wallpaper) => {
    const matchesQuery = wallpaper.name.toLowerCase().includes(query.trim().toLowerCase());
    const landscape = wallpaper.width >= wallpaper.height;
    const matchesFilter = filter === "all" || (filter === "landscape" ? landscape : !landscape);
    return matchesQuery && matchesFilter;
  }), [filter, query, wallpapers]);

  function remove(id: string) {
    if (confirmDelete && !window.confirm("Remove this wallpaper from WallDrop?")) return;
    void removeWallpaper(id);
  }

  return (
    <PageShell>
      <PageHeader
        kicker="Collection"
        title="Library"
        description={`${wallpapers.length} wallpaper${wallpapers.length === 1 ? "" : "s"}, stored locally.`}
        action={
          <ActionButton variant="primary" icon={<ImagePlus size={16} />} onClick={() => void pickWallpapers()}>
            {importing ? "Importing…" : "Import"}
          </ActionButton>
        }
      />

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search size={16} />
          <input value={query} placeholder="Search wallpapers" onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className={styles.filters}>
          {(["all", "landscape", "portrait"] as OrientationFilter[]).map((value) => (
            <button key={value} className={filter === value ? styles.selected : undefined} onClick={() => setFilter(value)}>
              {value}
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <WallpaperGrid
          wallpapers={visible}
          onPreview={setPreview}
          onFavorite={(id) => void toggleFavorite(id)}
          onDelete={remove}
        />
      ) : (
        <section className={styles.empty}>
          <EmptyPanel
            icon={Images}
            title={wallpapers.length ? "No matching wallpapers" : "Your library is empty"}
            description={wallpapers.length ? "Try another search or orientation." : "Import images or drop them anywhere into the window."}
            tone="accent"
          />
        </section>
      )}
    </PageShell>
  );
}
