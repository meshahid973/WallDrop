import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import {
  type WallpaperFit,
  useSettingsStore,
} from "../../stores/settingsStore";
import styles from "./SettingsView.module.css";

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      className={styles.toggle}
      data-checked={checked}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        animate={{ x: checked ? 16 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
      />
    </button>
  );
}

export function SettingsView() {
  const fit = useSettingsStore((state) => state.wallpaperFit);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const setFit = useSettingsStore((state) => state.setWallpaperFit);
  const setConfirmDelete = useSettingsStore(
    (state) => state.setConfirmDelete,
  );
  const reduceMotion = useReducedMotion();

  return (
    <div className={styles.page}>
      <PageHeader
        title="Settings"
        description="Only the controls that matter."
      />

      <motion.section
        className={styles.panel}
        initial={reduceMotion ? false : { opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className={styles.row}>
          <div>
            <strong>Wallpaper fit</strong>
            <span>Choose how images fill the desktop.</span>
          </div>

          <label className={styles.select}>
            <select
              value={fit}
              aria-label="Wallpaper fit"
              onChange={(event) => setFit(event.target.value as WallpaperFit)}
            >
              <option value="fill">Fill</option>
              <option value="fit">Fit</option>
              <option value="stretch">Stretch</option>
              <option value="center">Center</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className={styles.row}>
          <div>
            <strong>Confirm before deleting</strong>
            <span>Prevent accidental removals from your library.</span>
          </div>

          <Toggle checked={confirmDelete} onChange={setConfirmDelete} />
        </div>
      </motion.section>
    </div>
  );
}
