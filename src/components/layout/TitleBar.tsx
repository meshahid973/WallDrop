import { useCallback, useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";
import styles from "./TitleBar.module.css";

const appWindow = getCurrentWindow();

async function runWindowAction(action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    console.error("[WallDrop window]", error);
  }
}

export function TitleBar() {
  useEffect(() => {
    void runWindowAction(() => appWindow.setDecorations(false));
  }, []);

  const minimize = useCallback(() => {
    void runWindowAction(() => appWindow.minimize());
  }, []);

  const maximize = useCallback(() => {
    void runWindowAction(() => appWindow.toggleMaximize());
  }, []);

  const close = useCallback(() => {
    void runWindowAction(() => appWindow.close());
  }, []);

  return (
    <header
      className={styles.bar}
      data-tauri-drag-region
      onDoubleClick={maximize}
    >
      <div className={styles.identity} data-tauri-drag-region>
        <span className={styles.mark} aria-hidden="true" />
        <span data-tauri-drag-region>WallDrop</span>
      </div>

      <div
        className={styles.controls}
        onDoubleClick={(event) => event.stopPropagation()}
      >
        <button type="button" aria-label="Minimize" onClick={minimize}>
          <Minus size={14} />
        </button>
        <button type="button" aria-label="Maximize or restore" onClick={maximize}>
          <Square size={11} />
        </button>
        <button
          className={styles.close}
          type="button"
          aria-label="Hide WallDrop to tray"
          title="Hide to tray"
          onClick={close}
        >
          <X size={15} />
        </button>
      </div>
    </header>
  );
}
