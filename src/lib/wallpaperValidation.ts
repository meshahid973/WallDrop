import type { Wallpaper } from "../types/wallpaper";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isWallpaper(value: unknown): value is Wallpaper {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    typeof value.sourcePath === "string" &&
    typeof value.filePath === "string" &&
    value.filePath.length > 0 &&
    typeof value.thumbnailPath === "string" &&
    value.thumbnailPath.length > 0 &&
    isFiniteNumber(value.width) &&
    value.width > 0 &&
    isFiniteNumber(value.height) &&
    value.height > 0 &&
    isFiniteNumber(value.fileSize) &&
    value.fileSize >= 0 &&
    typeof value.format === "string" &&
    typeof value.favorite === "boolean" &&
    isFiniteNumber(value.addedAt)
  );
}

export function sanitizeWallpapers(value: unknown): Wallpaper[] {
  if (!Array.isArray(value)) return [];

  const ids = new Set<string>();
  const files = new Set<string>();
  const sanitized: Wallpaper[] = [];

  for (const item of value) {
    if (!isWallpaper(item)) continue;

    const fileKey = item.filePath.toLocaleLowerCase();

    if (ids.has(item.id) || files.has(fileKey)) continue;

    ids.add(item.id);
    files.add(fileKey);
    sanitized.push(item);
  }

  return sanitized.sort((a, b) => b.addedAt - a.addedAt);
}
