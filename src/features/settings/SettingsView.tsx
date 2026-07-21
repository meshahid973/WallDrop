import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import {
  bouncySpring,
  riseItem,
  staggerContainer,
} from "../../app/motion";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import {
  type ThemeId,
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
    <motion.button
      className={styles.toggle}
      data-checked={checked}
      type="button"
      role="switch"
      aria-checked={checked}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      transition={bouncySpring}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        animate={{ x: checked ? 16 : 0 }}
        transition={bouncySpring}
      />
    </motion.button>
  );
}

export function SettingsView() {
  const confirmDelete = useSettingsStore((state) => state.confirmDelete);
  const theme = useSettingsStore((state) => state.theme);
  const setConfirmDelete = useSettingsStore(
    (state) => state.setConfirmDelete,
  );
  const setTheme = useSettingsStore((state) => state.setTheme);

  return (
    <PageShell narrow>
      <PageHeader
        title="Settings"
        description="Appearance and library behavior."
      />

      <motion.section
        className={styles.panel}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div className={styles.themeRow} variants={riseItem}>
          <div>
            <strong>Theme</strong>
            <span>Choose WallDrop’s accent and hero colors.</span>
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
                  aria-pressed={selected}
                  whileHover={{ y: -4, scale: 1.035 }}
                  whileTap={{ scale: 0.9 }}
                  transition={bouncySpring}
                  onClick={() => setTheme(option.id as ThemeId)}
                >
                  <span className={styles.swatch} aria-hidden="true">
                    <span />
                  </span>
                  <strong>{option.label}</strong>

                  {selected && (
                    <motion.span
                      className={styles.check}
                      initial={{ opacity: 0, scale: 0.45 }}
                      animate={{ opacity: 1, scale: [0.45, 1.24, 1] }}
                      transition={{ duration: 0.4 }}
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
