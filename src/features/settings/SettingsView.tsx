import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import {
  gentleSpring,
  motionEase,
  riseItem,
  staggerContainer,
} from "../../app/motion";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import {
  type ThemeId,
  type WallpaperFit,
  useSettingsStore,
} from "../../stores/settingsStore";
import { themeOptions } from "./themes";
import styles from "./SettingsView.module.css";

type ThemeStyle = CSSProperties & {
  "--theme-primary": string;
  "--theme-secondary": string;
  "--theme-surface": string;
};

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
        transition={gentleSpring}
      />
    </button>
  );
}

export function SettingsView() {
  const fit = useSettingsStore((state) => state.wallpaperFit);
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const theme = useSettingsStore((state) => state.theme);
  const setFit = useSettingsStore((state) => state.setWallpaperFit);
  const setConfirmDelete = useSettingsStore(
    (state) => state.setConfirmDelete,
  );
  const setTheme = useSettingsStore((state) => state.setTheme);

  return (
    <PageShell narrow>
      <PageHeader
        kicker="Preferences"
        title="Settings"
        description="Functional choices, without extra clutter."
      />

      <motion.section
        className={styles.panel}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div className={styles.themeRow} variants={riseItem}>
          <div>
            <strong>Color theme</strong>
            <span>Change WallDrop’s accents and hero palette.</span>
          </div>

          <div className={styles.themes}>
            {themeOptions.map((option) => {
              const selected = theme === option.id;
              const themeStyle: ThemeStyle = {
                "--theme-primary": option.primary,
                "--theme-secondary": option.secondary,
                "--theme-surface": option.surface,
              };

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  style={themeStyle}
                  data-selected={selected}
                  whileHover={{ y: -3, scale: 1.012 }}
                  whileTap={{ scale: 0.975 }}
                  transition={gentleSpring}
                  onClick={() => setTheme(option.id as ThemeId)}
                >
                  {selected && (
                    <motion.span
                      className={styles.themeHighlight}
                      layoutId="theme-highlight"
                      transition={{ duration: 0.42, ease: motionEase }}
                    />
                  )}

                  <span className={styles.swatch}>
                    <span />
                  </span>

                  <span className={styles.themeCopy}>
                    <strong>{option.label}</strong>
                    <small>{option.description}</small>
                  </span>

                  {selected && (
                    <motion.span
                      className={styles.check}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={gentleSpring}
                    >
                      <Check size={13} />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        <motion.div className={styles.row} variants={riseItem}>
          <div>
            <strong>Wallpaper fit</strong>
            <span>Choose how images fill your desktop.</span>
          </div>

          <label className={styles.select}>
            <select
              value={fit}
              aria-label="Wallpaper fit"
              onChange={(event) =>
                setFit(event.target.value as WallpaperFit)
              }
            >
              <option value="fill">Fill</option>
              <option value="fit">Fit</option>
              <option value="stretch">Stretch</option>
              <option value="center">Center</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </motion.div>

        <motion.div className={styles.row} variants={riseItem}>
          <div>
            <strong>Confirm before deleting</strong>
            <span>Prevent accidental removals from your library.</span>
          </div>

          <Toggle
            checked={confirmDelete}
            onChange={setConfirmDelete}
          />
        </motion.div>
      </motion.section>
    </PageShell>
  );
}
