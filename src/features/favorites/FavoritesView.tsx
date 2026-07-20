import { Heart } from "lucide-react";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import styles from "./FavoritesView.module.css";

export function FavoritesView() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="Favorites"
        description="The wallpapers you want close at hand."
      />

      <section className={styles.canvas}>
        <EmptyPanel
          icon={Heart}
          title="No favorites yet"
          description="Favorite a wallpaper and it will appear here."
        />
      </section>
    </div>
  );
}
