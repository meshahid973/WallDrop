import { useCallback, useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";

const appWindow = getCurrentWindow();

async function safelyRun(action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    console.error("[WallDrop window]", error);
  }
}

export function TitleBar() {
  useEffect(() => {
    void safelyRun(() => appWindow.setDecorations(false));
  }, []);

  const minimize = useCallback(() => {
    void safelyRun(() => appWindow.minimize());
  }, []);

  const toggleMaximize = useCallback(() => {
    void safelyRun(() => appWindow.toggleMaximize());
  }, []);

  const close = useCallback(() => {
    void safelyRun(() => appWindow.close());
  }, []);

  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar__identity" data-tauri-drag-region>
        <span className="brand-mark" aria-hidden="true">
          <span />
        </span>
        <span className="titlebar__name" data-tauri-drag-region>
          WallDrop
        </span>
      </div>

      <div className="titlebar__controls">
        <button
          className="window-control"
          type="button"
          aria-label="Minimize WallDrop"
          title="Minimize"
          onClick={minimize}
        >
          <Minus size={14} strokeWidth={1.6} />
        </button>

        <button
          className="window-control"
          type="button"
          aria-label="Maximize or restore WallDrop"
          title="Maximize or restore"
          onClick={toggleMaximize}
        >
          <Square size={11} strokeWidth={1.6} />
        </button>

        <button
          className="window-control window-control--close"
          type="button"
          aria-label="Close WallDrop"
          title="Close"
          onClick={close}
        >
          <X size={15} strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}
