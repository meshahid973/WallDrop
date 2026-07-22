import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { Check, Pause, Play } from "lucide-react";
import {
  quickSpring,
  riseItem,
  softSpring,
  staggerContainer,
} from "../../app/motion";
import { PageHeader } from "../../components/ui/PageHeader";
import { PageShell } from "../../components/ui/PageShell";
import {
  rotationIntervals,
  type RotationIntervalMinutes,
  useRuntimeStore,
} from "../../stores/runtimeStore";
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
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <motion.button
      className={styles.toggle}
      data-checked={checked}
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={quickSpring}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        animate={{ x: checked ? 16 : 0 }}
        transition={quickSpring}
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
  const rotationEnabled = useRuntimeStore(
    (state) => state.rotationEnabled,
  );
  const rotationPaused = useRuntimeStore(
    (state) => state.rotationPaused,
  );
  const rotationIntervalMinutes = useRuntimeStore(
    (state) => state.rotationIntervalMinutes,
  );
  const setRotationEnabled = useRuntimeStore(
    (state) => state.setRotationEnabled,
  );
  const setRotationPaused = useRuntimeStore(
    (state) => state.setRotationPaused,
  );
  const setRotationIntervalMinutes = useRuntimeStore(
    (state) => state.setRotationIntervalMinutes,
  );

  return (
    <PageShell narrow>
      <PageHeader
        title="Settings"
        description="Appearance, rotation and library behavior."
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
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  transition={softSpring}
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

        <motion.div className={styles.rotationRow} variants={riseItem}>
          <div className={styles.rotationHeading}>
            <div>
              <strong>Automatic rotation</strong>
              <span>Cycle through your local library while WallDrop runs.</span>
            </div>
            <Toggle
              checked={rotationEnabled}
              label="Automatic wallpaper rotation"
              onChange={setRotationEnabled}
            />
          </div>

          {rotationEnabled && (
            <motion.div
              className={styles.rotationControls}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={softSpring}
            >
              <div className={styles.intervals}>
                {rotationIntervals.map((minutes) => (
                  <motion.button
                    key={minutes}
                    type="button"
                    data-selected={rotationIntervalMinutes === minutes}
                    aria-pressed={rotationIntervalMinutes === minutes}
                    whileHover={{ y: -1, scale: 1.015 }}
                    whileTap={{ scale: 0.96 }}
                    transition={quickSpring}
                    onClick={() =>
                      setRotationIntervalMinutes(
                        minutes as RotationIntervalMinutes,
                      )
                    }
                  >
                    {minutes < 60 ? `${minutes}m` : `${minutes / 60}h`}
                  </motion.button>
                ))}
              </div>

              <motion.button
                className={styles.pauseButton}
                type="button"
                data-paused={rotationPaused}
                whileHover={{ y: -1, scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                transition={quickSpring}
                onClick={() => setRotationPaused(!rotationPaused)}
              >
                {rotationPaused ? <Play size={14} /> : <Pause size={14} />}
                {rotationPaused ? "Resume" : "Pause"}
              </motion.button>
            </motion.div>
          )}
        </motion.div>

        <motion.div className={styles.row} variants={riseItem}>
          <div>
            <strong>Confirm before deleting</strong>
            <span>Prevent accidental removals from your library.</span>
          </div>

          <Toggle
            checked={confirmDelete}
            label="Confirm before deleting wallpapers"
            onChange={setConfirmDelete}
          />
        </motion.div>
      </motion.section>
    </PageShell>
  );
}
