import { useEffect, useRef, useState } from "react";

export function useStickyToolbar() {
  const sentinelRef = useRef<HTMLSpanElement | null>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const scrollRoot = sentinel?.closest<HTMLElement>(
      "[data-scroll-stage]",
    );

    if (!sentinel || !scrollRoot) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setStuck(!entry.isIntersecting && scrollRoot.scrollTop > 0);
      },
      {
        root: scrollRoot,
        threshold: 1,
      },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, []);

  return { sentinelRef, stuck };
}
