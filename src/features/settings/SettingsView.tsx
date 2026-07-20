import { motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import { type ThemeId, type WallpaperFit, useSettingsStore } from "../../stores/settingsStore";
import styles from "./SettingsView.module.css";

const themes: { id: ThemeId; label: string }[] = [
  { id: "acid", label: "Acid" },
  { id: "cobalt", label: "Cobalt" },
  { id: "sunset", label: "Sunset" },
  { id: "paper", label: "Paper" },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button className={styles.toggle} data-checked={checked} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <motion.span animate={{ x: checked ? 16 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 35 }} />
    </button>
  );
}

export function SettingsView() {
  const fit = useSettingsStore((state) => state.wallpaperFit);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const theme = useSettingsStore((state) => state.theme);
  const setFit = useSettingsStore((state) => state.setWallpaperFit);
  const setConfirmDelete = useSettingsStore((state) => state.setConfirmDelete);
  const setTheme = useSettingsStore((state) => state.setTheme);

  return (
    <PageShell narrow>
      <PageHeader kicker="Preferences" title="Settings" description="Functional choices, without extra clutter." />

      <section className={styles.panel}>
        <div className={styles.themeRow}>
          <div>
            <strong>Color theme</strong>
            <span>Change the accent system across WallDrop.</span>
          </div>
          <div className={styles.themes}>
            {themes.map((option) => (
              <button key={option.id} type="button" data-theme-option={option.id} data-selected={theme === option.id} onClick={() => setTheme(option.id)}>
                <span />
                {option.label}
                {theme === option.id && <Check size={13} />}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.row}>
          <div><strong>Wallpaper fit</strong><span>Choose how images fill your desktop.</span></div>
          <label className={styles.select}>
            <select value={fit} onChange={(event) => setFit(event.target.value as WallpaperFit)}>
              <option value="fill">Fill</option><option value="fit">Fit</option><option value="stretch">Stretch</option><option value="center">Center</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className={styles.row}>
          <div><strong>Confirm before deleting</strong><span>Prevent accidental removals from your library.</span></div>
          <Toggle checked={confirmDelete} onChange={setConfirmDelete} />
        </div>
      </section>
    </PageShell>
  );
}
