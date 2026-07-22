import {
  useCallback,
  useEffect,
  useState,
} from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";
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
  const [maximized, setMaximized] = useState(false);

  const syncMaximized = useCallback(async () => {
    try {
      setMaximized(await appWindow.isMaximized());
    } catch (error) {
      console.error("[WallDrop maximize state]", error);
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    let unlistenResize: (() => void) | undefined;
    let unlistenFocus: (() => void) | undefined;

    void runWindowAction(() => appWindow.setDecorations(false));
    void syncMaximized();

    void appWindow
      .onResized(() => {
        if (!disposed) void syncMaximized();
      })
      .then((unlisten) => {
        if (disposed) {
          unlisten();
        } else {
          unlistenResize = unlisten;
        }
      })
      .catch((error) => {
        console.error("[WallDrop resize listener]", error);
      });

    void appWindow
      .onFocusChanged(({ payload: focused }) => {
        if (focused && !disposed) void syncMaximized();
      })
      .then((unlisten) => {
        if (disposed) {
          unlisten();
        } else {
          unlistenFocus = unlisten;
        }
      })
      .catch((error) => {
        console.error("[WallDrop focus listener]", error);
      });

    return () => {
      disposed = true;
      unlistenResize?.();
      unlistenFocus?.();
    };
  }, [syncMaximized]);

  const minimize = useCallback(() => {
    void runWindowAction(() => appWindow.minimize());
  }, []);

  const maximize = useCallback(() => {
    void runWindowAction(async () => {
      await appWindow.toggleMaximize();
      await syncMaximized();
    });
  }, [syncMaximized]);

  const close = useCallback(() => {
    void runWindowAction(() => appWindow.close());
  }, []);

  const maximizeLabel = maximized ? "Restore" : "Maximize";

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
        <button type="button" aria-label="Minimize" title="Minimize" onClick={minimize}>
          <Minus size={14} />
        </button>
        <button
          type="button"
          aria-label={maximizeLabel}
          title={maximizeLabel}
          onClick={maximize}
        >
          {maximized ? <Copy size={11} /> : <Square size={11} />}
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
