import { useEffect, useState } from "react";
import { wallpaperAssetUrl } from "../../native/wallpapers";
import { preloadWallpaperAsset } from "../../services/wallpaperPreload";
import type { Wallpaper } from "../../types/wallpaper";
import styles from "./ProgressiveWallpaperImage.module.css";

type Props = {
  wallpaper: Wallpaper;
  thumbnailRevision: number;
  thumbnailBroken: boolean;
};

export function ProgressiveWallpaperImage({
  wallpaper,
  thumbnailRevision,
  thumbnailBroken,
}: Props) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const thumbnailUrl = wallpaperAssetUrl(
    thumbnailBroken ? wallpaper.filePath : wallpaper.thumbnailPath,
    thumbnailBroken ? 0 : thumbnailRevision,
  );
  const fullUrl = wallpaperAssetUrl(wallpaper.filePath);

  useEffect(() => {
    let active = true;

    setReady(false);
    setFailed(false);

    void preloadWallpaperAsset(fullUrl)
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [fullUrl]);

  return (
    <div
      className={styles.frame}
      data-ready={ready && !failed}
      data-failed={failed}
    >
      <img
        className={styles.placeholder}
        src={thumbnailUrl}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
      />

      <img
        className={styles.full}
        src={fullUrl}
        alt={wallpaper.name}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
