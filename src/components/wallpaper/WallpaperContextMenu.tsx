import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Copy,
  Eye,
  FolderOpen,
  Heart,
  MonitorUp,
  Pencil,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  layoutSpring,
  motionEase,
  quickSpring,
} from "../../app/motion";
import { useWallpaperActions } from "../../hooks/useWallpaperActions";
import { applyWallpaperById } from "../../services/wallpaperApplication";
import { useRuntimeStore } from "../../stores/runtimeStore";
import { useUiStore } from "../../stores/uiStore";
import { useWallpaperStore } from "../../stores/wallpaperStore";
import type {
  Wallpaper,
  WallpaperContextRequest,
} from "../../types/wallpaper";
import styles from "./WallpaperContextMenu.module.css";

const MENU_WIDTH = 224;
const VIEWPORT_PADDING = 10;

type MenuTone = "default" | "primary" | "danger";

type MenuItem = {
  id: string;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  tone?: MenuTone;
  action: () => void | Promise<unknown>;
};

type MenuSnapshot = {
  request: WallpaperContextRequest;
  wallpaper: Wallpaper;
  broken: boolean;
};

type MenuPosition = {
  x: number;
  y: number;
  originX: number;
  originY: number;
};

type MenuStyle = CSSProperties & {
  "--menu-origin-x": string;
  "--menu-origin-y": string;
};

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

export function WallpaperContextMenu() {
  const request = useUiStore((state) => state.wallpaperMenu);
  const close = useUiStore((state) => state.closeWallpaperMenu);
  const setRenameWallpaperId = useUiStore(
    (state) => state.setRenameWallpaperId,
  );
  const wallpaper = useWallpaperStore((state) => {
    if (!request) return undefined;

    return state.wallpapers.find(
      (item) => item.id === request.wallpaperId,
    );
  });
  const setPreview = useWallpaperStore((state) => state.setPreview);
  const broken = useWallpaperStore((state) =>
    request
      ? state.brokenThumbnailIds.includes(request.wallpaperId)
      : false,
  );
  const applyingId = useRuntimeStore(
    (state) => state.applyingWallpaperId,
  );
  const currentId = useRuntimeStore(
    (state) => state.currentWallpaperId,
  );
  const {
    copyOriginalPath,
    remove,
    repairThumbnail,
    revealManaged,
    toggleFavorite,
  } = useWallpaperActions();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [snapshot, setSnapshot] = useState<MenuSnapshot | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [position, setPosition] = useState<MenuPosition>({
    x: VIEWPORT_PADDING,
    y: VIEWPORT_PADDING,
    originX: 12,
    originY: 12,
  });

  useEffect(() => {
    if (!request || !wallpaper) return;

    setSnapshot({
      request,
      wallpaper,
      broken,
    });
  }, [broken, request, wallpaper]);

  const liveSnapshot = useMemo<MenuSnapshot | null>(
    () =>
      request && wallpaper
        ? { request, wallpaper, broken }
        : null,
    [broken, request, wallpaper],
  );
  const rendered = liveSnapshot ?? snapshot;
  const open = Boolean(liveSnapshot);

  const items = useMemo<MenuItem[][]>(() => {
    if (!rendered) return [];

    const item = rendered.wallpaper;
    const applying = applyingId === item.id;
    const current = currentId === item.id;

    return [
      [
        {
          id: "apply",
          label: applying
            ? "Applying…"
            : current
              ? "Apply again"
              : "Set as wallpaper",
          icon: <MonitorUp size={15} />,
          disabled: applying,
          tone: "primary",
          action: () => applyWallpaperById(item.id),
        },
      ],
      [
        {
          id: "preview",
          label: "Preview",
          icon: <Eye size={15} />,
          action: () => setPreview(item.id),
        },
        {
          id: "favorite",
          label: item.favorite
            ? "Remove favorite"
            : "Add to favorites",
          icon: (
            <Heart
              size={15}
              fill={item.favorite ? "currentColor" : "none"}
            />
          ),
          action: () => toggleFavorite(item.id),
        },
        {
          id: "rename",
          label: "Rename",
          icon: <Pencil size={15} />,
          action: () => setRenameWallpaperId(item.id),
        },
      ],
      [
        {
          id: "copy-path",
          label: "Copy original path",
          icon: <Copy size={15} />,
          action: () => copyOriginalPath(item.id),
        },
        {
          id: "reveal",
          label: "Open managed location",
          icon: <FolderOpen size={15} />,
          action: () => revealManaged(item.id),
        },
        ...(rendered.broken
          ? [
              {
                id: "repair",
                label: "Repair thumbnail",
                icon: <Wrench size={15} />,
                action: () => repairThumbnail(item.id),
              },
            ]
          : []),
      ],
      [
        {
          id: "remove",
          label: "Remove from WallDrop",
          icon: <Trash2 size={15} />,
          tone: "danger",
          action: () => remove(item.id),
        },
      ],
    ];
  }, [
    applyingId,
    copyOriginalPath,
    currentId,
    remove,
    rendered,
    repairThumbnail,
    revealManaged,
    setPreview,
    setRenameWallpaperId,
    toggleFavorite,
  ]);

  const enabledItems = useMemo(
    () => items.flat().filter((item) => !item.disabled),
    [items],
  );

  useLayoutEffect(() => {
    if (!open || !request || !menuRef.current) return;

    const width = menuRef.current.offsetWidth || MENU_WIDTH;
    const height = menuRef.current.offsetHeight;
    const x = clamp(
      request.x,
      VIEWPORT_PADDING,
      window.innerWidth - width - VIEWPORT_PADDING,
    );
    const y = clamp(
      request.y,
      VIEWPORT_PADDING,
      window.innerHeight - height - VIEWPORT_PADDING,
    );

    setPosition({
      x,
      y,
      originX: clamp(request.x - x, 10, width - 10),
      originY: clamp(request.y - y, 10, height - 10),
    });
  }, [open, request]);

  useEffect(() => {
    if (!open || !enabledItems.length) return;

    const first = enabledItems[0];
    setActiveId(first.id);

    const frame = window.requestAnimationFrame(() => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>(
          `[data-menu-id="${first.id}"]`,
        )
        ?.focus();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [enabledItems, open]);

  useEffect(() => {
    if (!open) return;

    function dismiss(event: Event) {
      if (
        event.target instanceof Node &&
        menuRef.current?.contains(event.target)
      ) {
        return;
      }

      close();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    }

    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    window.addEventListener("wheel", close, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
      window.removeEventListener("wheel", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [close, open]);

  function focusItem(id: string) {
    setActiveId(id);
    menuRef.current
      ?.querySelector<HTMLButtonElement>(`[data-menu-id="${id}"]`)
      ?.focus();
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!enabledItems.length) return;

    const currentIndex = Math.max(
      0,
      enabledItems.findIndex((item) => item.id === activeId),
    );
    let nextIndex = currentIndex;

    if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % enabledItems.length;
    } else if (event.key === "ArrowUp") {
      nextIndex =
        (currentIndex - 1 + enabledItems.length) % enabledItems.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = enabledItems.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    focusItem(enabledItems[nextIndex].id);
  }

  function run(item: MenuItem) {
    close();
    void item.action();
  }

  if (!rendered) return null;

  const menuStyle: MenuStyle = {
    left: position.x,
    top: position.y,
    "--menu-origin-x": `${position.originX}px`,
    "--menu-origin-y": `${position.originY}px`,
  };

  return createPortal(
    <AnimatePresence
      onExitComplete={() => {
        if (!request) setSnapshot(null);
      }}
    >
      {open && (
        <motion.div
          key={rendered.wallpaper.id}
          ref={menuRef}
          className={styles.menu}
          role="menu"
          aria-label={`${rendered.wallpaper.name} actions`}
          style={menuStyle}
          initial={{ opacity: 0, scale: 0.955 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{
            ...quickSpring,
            opacity: {
              duration: 0.14,
              ease: motionEase,
            },
          }}
          onKeyDown={handleMenuKeyDown}
          onContextMenu={(event) => event.preventDefault()}
        >
          <div className={styles.heading}>
            <strong>{rendered.wallpaper.name}</strong>
            <span>
              {rendered.wallpaper.width} × {rendered.wallpaper.height}
            </span>
          </div>

          {items.map((group, groupIndex) => (
            <div
              className={styles.group}
              data-separated={groupIndex > 0}
              key={`group-${groupIndex}`}
            >
              {group.map((item) => {
                const active = activeId === item.id;

                return (
                  <button
                    key={item.id}
                    className={styles.item}
                    data-menu-id={item.id}
                    data-tone={item.tone ?? "default"}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onFocus={() => setActiveId(item.id)}
                    onPointerEnter={() => setActiveId(item.id)}
                    onClick={() => run(item)}
                  >
                    {active && (
                      <motion.span
                        className={styles.highlight}
                        layoutId="wallpaper-menu-highlight"
                        transition={layoutSpring}
                      />
                    )}
                    <span className={styles.icon}>{item.icon}</span>
                    <span className={styles.label}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
