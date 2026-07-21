import { useEffect } from "react";
import type { ViewId } from "../types/navigation";
import { useUiStore } from "../stores/uiStore";

const viewShortcuts: Record<string, ViewId> = {
  "1": "home",
  "2": "library",
  "3": "favorites",
  "4": "settings",
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.matches("input, textarea, select") ||
    target.isContentEditable
  );
}

export function useAppShortcuts() {
  const setActiveView = useUiStore((state) => state.setActiveView);
  const requestSearchFocus = useUiStore(
    (state) => state.requestSearchFocus,
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const modifier = event.ctrlKey || event.metaKey;

      if (modifier && event.key.toLowerCase() === "f") {
        event.preventDefault();
        requestSearchFocus();
        return;
      }

      if (isTypingTarget(event.target)) return;

      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      const view = viewShortcuts[event.key];

      if (view) {
        event.preventDefault();
        setActiveView(view);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [requestSearchFocus, setActiveView]);
}
