import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import type { Wallpaper } from "../types/wallpaper";

export type NativeImportResult = {
  wallpapers: Wallpaper[];
  duplicates: number;
  rejected: string[];
};

export type LibraryPreparation = {
  recovered: boolean;
};

export type LibraryValidation = {
  invalidIds: string[];
};

type WallpaperFileReference = Pick<
  Wallpaper,
  "id" | "filePath" | "thumbnailPath"
>;

export async function prepareLibraryStore(): Promise<LibraryPreparation> {
  return invoke<LibraryPreparation>("prepare_library_store");
}

export async function validateWallpaperFiles(
  wallpapers: WallpaperFileReference[],
): Promise<LibraryValidation> {
  return invoke<LibraryValidation>("validate_wallpaper_files", {
    wallpapers,
  });
}

export async function importWallpaperFiles(
  paths: string[],
  existingSources: string[],
): Promise<NativeImportResult> {
  return invoke<NativeImportResult>("import_wallpapers", {
    paths,
    existingSources,
  });
}

export async function deleteWallpaperFiles(
  wallpaper: Wallpaper,
): Promise<void> {
  await invoke("delete_wallpaper", {
    filePath: wallpaper.filePath,
    thumbnailPath: wallpaper.thumbnailPath,
  });
}

export function wallpaperAssetUrl(path: string): string {
  return convertFileSrc(path);
}
