import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Pencil } from "lucide-react";
import { bouncySpring } from "../../app/motion";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { ModalShell } from "../ui/ModalShell";
import styles from "./RenameWallpaperModal.module.css";

export function RenameWallpaperModal() {
  const wallpaperId = useUiStore(
    (state) => state.renameWallpaperId,
  );
  const setWallpaperId = useUiStore(
    (state) => state.setRenameWallpaperId,
  );
  const wallpaper = useWallpaperStore((state) => {
    if (!wallpaperId) return undefined;

    return state.wallpapers.find((item) => item.id === wallpaperId);
  });
  const { rename } = useWallpaperActions();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(wallpaper?.name ?? "");
  }, [wallpaper]);

  if (!wallpaperId || !wallpaper) return null;

  const selectedWallpaper = wallpaper;

  async function save() {
    if (saving) return;

    setSaving(true);
    const renamed = await rename(selectedWallpaper.id, name);
    setSaving(false);

    if (renamed) {
      setWallpaperId(null);
    }
  }

  return (
    <ModalShell
      label={`Rename ${wallpaper.name}`}
      onClose={() => setWallpaperId(null)}
    >
      <div className={styles.content}>
        <motion.span
          className={styles.icon}
          initial={{ y: 8, scale: 0.72, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={bouncySpring}
        >
          <Pencil size={20} />
        </motion.span>

        <span className={styles.kicker}>Display name</span>
        <h2>Rename wallpaper</h2>
        <p>The managed file and original image are not renamed.</p>

        <input
          data-autofocus
          value={name}
          maxLength={80}
          aria-label="Wallpaper name"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void save();
            }
          }}
        />

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setWallpaperId(null)}
          >
            Cancel
          </button>
          <motion.button
            className={styles.save}
            type="button"
            disabled={saving || !name.trim()}
            whileHover={{ y: -2, scale: 1.025 }}
            whileTap={{ scale: 0.92 }}
            transition={bouncySpring}
            onClick={() => void save()}
          >
            {saving ? "Saving…" : "Save name"}
          </motion.button>
        </div>
      </div>
    </ModalShell>
  );
}
