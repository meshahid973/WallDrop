import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ImagePlus, Images, Search } from "lucide-react";
import { ActionButton } from "../../components/ui/ActionButton";
import { EmptyPanel } from "../../components/ui/EmptyPanel";
import { PageHeader } from "../../components/ui/PageHeader";
import { useUiStore } from "../../stores/uiStore";
import styles from "./LibraryView.module.css";

type Filter = "all" | "landscape" | "portrait";

export function LibraryView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const showNotice = useUiStore((state) => state.showNotice);
  const reduceMotion = useReducedMotion();

  return (
    <div className={styles.page}>
      <PageHeader
        title="Library"
        description="Everything you import stays on this device."
        action={
          <ActionButton
            variant="primary"
            icon={<ImagePlus size={16} />}
            onClick={() => showNotice("Native importing is the next phase.")}
          >
            Import
          </ActionButton>
        }
      />

      <motion.div
        className={styles.toolbar}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <label className={styles.search}>
          <Search size={16} />
          <input
            type="search"
            value={query}
            placeholder="Search wallpapers"
            aria-label="Search wallpapers"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className={styles.filters}>
          {(["all", "landscape", "portrait"] as Filter[]).map((value) => (
            <button
              key={value}
              className={filter === value ? styles.selected : undefined}
              type="button"
              onClick={() => setFilter(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </motion.div>

      <section className={styles.canvas}>
        <EmptyPanel
          icon={Images}
          title={query ? `No results for “${query}”` : "Your library is empty"}
          description={
            query
              ? "Try another filename after importing wallpapers."
              : "Import an image to begin your collection."
          }
        />
      </section>
    </div>
  );
}
