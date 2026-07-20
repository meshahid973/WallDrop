import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import type { Wallpaper } from "../types/wallpaper";

export type NativeImportResult = {
  wallpapers: Wallpaper[];
  rejected: string[];
};

export async function importWallpaperFiles(paths: string[]): Promise<NativeImportResult> {
  return invoke<NativeImportResult>("import_wallpapers", { paths });
}

export async function deleteWallpaperFiles(wallpaper: Wallpaper): Promise<void> {
  await invoke("delete_wallpaper", {
    filePath: wallpaper.filePath,
    thumbnailPath: wallpaper.thumbnailPath,
  });
}

export function wallpaperAssetUrl(path: string): string {
  return convertFileSrc(path);
}
