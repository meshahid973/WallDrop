import { Heart } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useSettingsStore } from "../../stores/settingsStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import styles from "./FavoritesView.module.css";

export function FavoritesView() {
  const wallpapers = useWallpaperStore((state) => state.wallpapers.filter((item) => item.favorite));
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const toggleFavorite = useWallpaperStore((state) => state.toggleFavorite);
  const removeWallpaper = useWallpaperStore((state) => state.removeWallpaper);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);

  function remove(id: string) {
    if (confirmDelete && !window.confirm("Remove this wallpaper from WallDrop?")) return;
    void removeWallpaper(id);
  }

  return (
    <PageShell>
      <PageHeader kicker="Saved" title="Favorites" description="The wallpapers you always want close at hand." />
      {wallpapers.length ? (
        <WallpaperGrid
          wallpapers={wallpapers}
          onPreview={setPreview}
          onFavorite={(id) => void toggleFavorite(id)}
          onDelete={remove}
        />
      ) : (
        <section className={styles.empty}>
          <EmptyPanel icon={Heart} title="No favorites yet" description="Heart a wallpaper and it will appear here." tone="warm" />
        </section>
      )}
    </PageShell>
  );
}
