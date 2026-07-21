import { useMemo } from "react";
import { ArrowRight, Heart } from "lucide-react";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { WallpaperGrid } from "../../components/wallpaper/WallpaperGrid";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";

export function FavoritesView() {
  const allWallpapers = useWallpaperStore((state) => state.wallpapers);
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const { repairThumbnail, toggleFavorite } =
    useWallpaperActions();

  const wallpapers = useMemo(
    () => allWallpapers.filter((item) => item.favorite),
    [allWallpapers],
  );

  return (
    <PageShell>
      <PageHeader
        title="Favorites"
        description={
          wallpapers.length
            ? `${wallpapers.length} saved wallpaper${
                wallpapers.length === 1 ? "" : "s"
              }.`
            : "Wallpapers you want to keep close."
        }
      />

      {wallpapers.length ? (
        <WallpaperGrid
          wallpapers={wallpapers}
          onPreview={setPreview}
          onFavorite={toggleFavorite}
          onRepair={repairThumbnail}
        />
      ) : (
        <EmptyState>
          <EmptyPanel
            icon={Heart}
            title="No favorites yet"
            description="Heart a wallpaper and it will appear here."
            tone="warm"
            action={
              <ActionButton
                icon={<ArrowRight size={14} />}
                onClick={() => setActiveView("library")}
              >
                Browse library
              </ActionButton>
            }
          />
        </EmptyState>
      )}
    </PageShell>
  );
}
