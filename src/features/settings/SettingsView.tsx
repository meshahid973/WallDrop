import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown, Monitor, Moon, Power, Trash2 } from "lucide-react";

type FitMode = "Fill" | "Fit" | "Stretch" | "Center";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      className={`toggle${checked ? " toggle--on" : ""}`}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        animate={{ x: checked ? 17 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 34 }}
      />
    </button>
  );
}

export function SettingsView() {
  const [fit, setFit] = useState<FitMode>("Fill");
  const [confirmDelete, setConfirmDelete] = useState(true);
  const [startWithWindows, setStartWithWindows] = useState(false);
  const [minimizeToTray, setMinimizeToTray] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="view settings-view"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="page-header page-header--compact">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Make WallDrop yours</h1>
          <p>Quiet defaults, with control where it matters.</p>
        </div>
      </header>

      <div className="settings-layout">
        <section className="settings-group">
          <div className="settings-group__heading">
            <Monitor size={17} />
            <div>
              <h2>Wallpaper</h2>
              <p>How images are placed on your desktop.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Wallpaper fit</strong>
              <span>Choose how images fill the screen.</span>
            </div>

            <label className="select-shell">
              <select
                value={fit}
                aria-label="Wallpaper fit"
                onChange={(event) => setFit(event.target.value as FitMode)}
              >
                <option>Fill</option>
                <option>Fit</option>
                <option>Stretch</option>
                <option>Center</option>
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
        </section>

        <section className="settings-group">
          <div className="settings-group__heading">
            <Power size={17} />
            <div>
              <h2>Application</h2>
              <p>Control how WallDrop behaves on Windows.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Start with Windows</strong>
              <span>Launch WallDrop when you sign in.</span>
            </div>
            <Toggle
              checked={startWithWindows}
              onChange={setStartWithWindows}
              label="Start with Windows"
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Minimize to tray</strong>
              <span>Keep WallDrop nearby without using taskbar space.</span>
            </div>
            <Toggle
              checked={minimizeToTray}
              onChange={setMinimizeToTray}
              label="Minimize to tray"
            />
          </div>
        </section>

        <section className="settings-group">
          <div className="settings-group__heading">
            <Trash2 size={17} />
            <div>
              <h2>Library safety</h2>
              <p>Prevent accidental changes to your collection.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Confirm before deleting</strong>
              <span>Ask before removing a wallpaper from WallDrop.</span>
            </div>
            <Toggle
              checked={confirmDelete}
              onChange={setConfirmDelete}
              label="Confirm before deleting"
            />
          </div>
        </section>

        <section className="settings-group">
          <div className="settings-group__heading">
            <Moon size={17} />
            <div>
              <h2>Appearance</h2>
              <p>WallDrop currently uses its focused OLED theme.</p>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <strong>Theme</strong>
              <span>Designed for dark desktops and OLED displays.</span>
            </div>
            <span className="theme-chip">
              <span />
              OLED Black
            </span>
          </div>
        </section>
      </div>

      <p className="settings-note">
        These controls establish the interface. Native persistence and startup
        behavior are connected in later builds.
      </p>
    </motion.div>
  );
}
