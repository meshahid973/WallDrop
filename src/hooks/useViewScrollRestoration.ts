import {
  type UIEvent,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import type { ViewId } from "../types/navigation";

const positions = new Map<ViewId, number>();

export function useViewScrollRestoration(viewId: ViewId) {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    node.scrollTop = positions.get(viewId) ?? 0;

    return () => {
      positions.set(viewId, node.scrollTop);
    };
  }, [viewId]);

  const onScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      positions.set(viewId, event.currentTarget.scrollTop);
    },
    [viewId],
  );

  return { ref, onScroll };
}
