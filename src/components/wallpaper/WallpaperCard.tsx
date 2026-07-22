import {
  forwardRef,
  memo,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  ImageOff,
  MoreHorizontal,
  Wrench,
} from "lucide-react";
import { motion } from "motion/react";
import { softSpring } from "../../app/motion";
import { Tooltip } from "../ui/Tooltip";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { useUiStore } from "../../stores/uiStore";
import type { Wallpaper } from "../../types/wallpaper";
import { ApplyIndicator } from "./ApplyIndicator";
import { FavoriteButton } from "./FavoriteButton";
import styles from "./WallpaperCard.module.css";

type WallpaperAction = (id: string) => void | Promise<unknown>;

export type GridNavigationKey =
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowDown"
  | "Home"
  | "End";

type Props = {
  wallpaper: Wallpaper;
  index?: number;
  animateEntrance: boolean;
  current: boolean;
  applying: boolean;
  applied: boolean;
  broken: boolean;
  thumbnailRevision: number;
  tabIndex: number;
  setSize: number;
  onPreview: WallpaperAction;
  onApply: WallpaperAction;
  onFavorite: WallpaperAction;
  onRepair: WallpaperAction;
  onThumbnailError: () => void;
  onHover: (id: string | null) => void;
  onFocusCard: (id: string) => void;
  onNavigate: (id: string, key: GridNavigationKey) => void;
};

const navigationKeys: GridNavigationKey[] = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
];

const WallpaperCardComponent = forwardRef<HTMLElement, Props>(
  function WallpaperCard(
    {
      wallpaper,
      index = 0,
      animateEntrance,
      current,
      applying,
      applied,
      broken,
      thumbnailRevision,
      tabIndex,
      setSize,
      onPreview,
      onApply,
      onFavorite,
      onRepair,
      onThumbnailError,
      onHover,
      onFocusCard,
      onNavigate,
    },
    ref,
  ) {
    const openWallpaperMenu = useUiStore(
      (state) => state.openWallpaperMenu,
    );

    function openPreview() {
      void onPreview(wallpaper.id);
    }

    function openMenuAt(x: number, y: number) {
      openWallpaperMenu({
        wallpaperId: wallpaper.id,
        x,
        y,
      });
    }

    function openMenuFromButton(button: HTMLButtonElement) {
      const rect = button.getBoundingClientRect();
      openMenuAt(rect.right - 12, rect.bottom - 4);
    }

    function handleContextMenu(event: MouseEvent<HTMLElement>) {
      event.preventDefault();
      event.stopPropagation();
      openMenuAt(event.clientX, event.clientY);
    }

    function handleBlur(event: FocusEvent<HTMLElement>) {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        onHover(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.target !== event.currentTarget) return;

      if (
        event.key === "ContextMenu" ||
        (event.shiftKey && event.key === "F10")
      ) {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        openMenuAt(rect.left + 18, rect.top + 18);
        return;
      }

      if (navigationKeys.includes(event.key as GridNavigationKey)) {
        event.preventDefault();
        onNavigate(wallpaper.id, event.key as GridNavigationKey);
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") return;

      event.preventDefault();
      openPreview();
    }

    const applyState = applying
      ? "loading"
      : applied
        ? "success"
        : "idle";

    return (
      <motion.article
        ref={ref}
        className={styles.card}
        role="gridcell"
        data-current={current}
        data-applied={applied}
        data-broken={broken}
        tabIndex={tabIndex}
        aria-label={`Preview ${wallpaper.name}`}
        aria-current={current ? "true" : undefined}
        aria-posinset={index + 1}
        aria-setsize={setSize}
        initial={
          animateEntrance
            ? { opacity: 0, y: 18, scale: 0.975 }
            : false
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{
          delay: animateEntrance ? Math.min(index * 0.03, 0.14) : 0,
          ...softSpring,
        }}
        whileHover={{ y: -6, scale: 1.014 }}
        whileTap={{ y: 0, scale: 0.98 }}
        onPointerEnter={() => onHover(wallpaper.id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => {
          onFocusCard(wallpaper.id);
          onHover(wallpaper.id);
        }}
        onBlur={handleBlur}
        onClick={openPreview}
        onContextMenu={handleContextMenu}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.media}>
          {!broken && (
            <img
              src={wallpaperAssetUrl(
                wallpaper.thumbnailPath,
                thumbnailRevision,
              )}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              draggable={false}
              onError={onThumbnailError}
            />
          )}

          {broken && (
            <div className={styles.broken}>
              <span className={styles.brokenIcon}>
                <ImageOff size={21} />
              </span>
              <strong>Preview unavailable</strong>
              <span>The managed image is safe.</span>
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.92 }}
                transition={softSpring}
                onClick={(event) => {
                  event.stopPropagation();
                  void onRepair(wallpaper.id);
                }}
              >
                <Wrench size={13} />
                Repair thumbnail
              </motion.button>
            </div>
          )}

          <span className={styles.scrim} aria-hidden="true" />

          {current && (
            <span className={styles.activeBadge}>ACTIVE</span>
          )}

          <div className={styles.actions}>
            <span className={styles.actionSlot} data-order="apply">
              <Tooltip
                label={current ? "Apply wallpaper again" : "Set wallpaper"}
                align="start"
              >
                <button
                  className={styles.applyButton}
                  data-loading={applying}
                  type="button"
                  aria-label={
                    current ? "Apply wallpaper again" : "Set as wallpaper"
                  }
                  disabled={applying}
                  onClick={(event) => {
                    event.stopPropagation();
                    void onApply(wallpaper.id);
                  }}
                >
                  <ApplyIndicator state={applyState} />
                </button>
              </Tooltip>
            </span>

            <span className={styles.actionSlot} data-order="favorite">
              <Tooltip
                label={
                  wallpaper.favorite
                    ? "Remove favorite"
                    : "Favorite"
                }
                align="end"
              >
                <FavoriteButton
                  compact
                  active={wallpaper.favorite}
                  onToggle={() => void onFavorite(wallpaper.id)}
                />
              </Tooltip>
            </span>

            <span className={styles.actionSlot} data-order="menu">
              <Tooltip label="More actions" align="end">
                <button
                  className={styles.menuButton}
                  type="button"
                  aria-label="More wallpaper actions"
                  onClick={(event) => {
                    event.stopPropagation();
                    openMenuFromButton(event.currentTarget);
                  }}
                >
                  <MoreHorizontal size={17} />
                </button>
              </Tooltip>
            </span>
          </div>
        </div>

        <div className={styles.meta}>
          <strong title={wallpaper.name}>{wallpaper.name}</strong>
          <span>
            {wallpaper.width} × {wallpaper.height}
          </span>
        </div>
      </motion.article>
    );
  },
);

export const WallpaperCard = memo(WallpaperCardComponent);
