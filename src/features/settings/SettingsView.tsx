import { motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { gentleSpring, motionEase } from "../../app/motion";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import {
  type ThemeId,
  type WallpaperFit,
  useSettingsStore,
} from "../../stores/settingsStore";
import { themeOptions } from "./themes";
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
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.11,
              delayChildren: 0.1,
            },
          },
        }}
      >
        <motion.div className={styles.themeRow} variants={rowVariants}>
          <div>
            <strong>Color theme</strong>
            <span>Change the accent system across WallDrop.</span>
          </div>

          <div className={styles.themes}>
            {themeOptions.map((option) => (
              <motion.button
                key={option.id}
                type="button"
                data-theme-option={option.id}
                data-selected={theme === option.id}
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.975 }}
                transition={gentleSpring}
                onClick={() => setTheme(option.id as ThemeId)}
              >
                {theme === option.id && (
                  <motion.span
                    className={styles.themeHighlight}
                    layoutId="theme-highlight"
                    transition={{ duration: 0.38, ease: motionEase }}
                  />
                )}
                <span className={styles.swatch} />
                <span className={styles.themeCopy}>
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
                {theme === option.id && <Check size={13} />}
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div className={styles.row} variants={rowVariants}>
          <div>
            <strong>Wallpaper fit</strong>
            <span>Choose how images fill your desktop.</span>
          </div>

          <label className={styles.select}>
            <select
              value={fit}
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

        <motion.div className={styles.row} variants={rowVariants}>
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

const rowVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: motionEase,
    },
  },
};
