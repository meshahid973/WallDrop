const decodedAssets = new Map<string, Promise<void>>();
const scheduledPreloads = new Set<number>();
const MAX_DECODED_ASSETS = 32;

function trimDecodedAssets() {
  while (decodedAssets.size > MAX_DECODED_ASSETS) {
    const oldest = decodedAssets.keys().next().value as string | undefined;
    if (!oldest) return;
    decodedAssets.delete(oldest);
  }
}

async function decodeAsset(url: string): Promise<void> {
  const image = new Image();
  image.decoding = "async";
  image.src = url;

  if (typeof image.decode === "function") {
    await image.decode();
    return;
  }

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Wallpaper image could not be loaded."));
  });
}

export function preloadWallpaperAsset(url: string): Promise<void> {
  const cached = decodedAssets.get(url);
  if (cached) return cached;

  const request = decodeAsset(url).catch((error) => {
    decodedAssets.delete(url);
    throw error;
  });

  decodedAssets.set(url, request);
  trimDecodedAssets();
  return request;
}

export function scheduleWallpaperPreload(
  url: string,
  delay = 400,
): () => void {
  let active = true;

  const timer = window.setTimeout(() => {
    scheduledPreloads.delete(timer);

    if (active) {
      void preloadWallpaperAsset(url).catch(() => undefined);
    }
  }, delay);

  scheduledPreloads.add(timer);

  return () => {
    active = false;
    scheduledPreloads.delete(timer);
    window.clearTimeout(timer);
  };
}

export function cancelScheduledWallpaperPreloads() {
  for (const timer of scheduledPreloads) {
    window.clearTimeout(timer);
  }

  scheduledPreloads.clear();
}
