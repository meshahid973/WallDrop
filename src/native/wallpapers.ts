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
  missingOriginalIds: string[];
  missingThumbnailIds: string[];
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

export async function repairWallpaperThumbnail(
  wallpaper: Wallpaper,
): Promise<void> {
  await invoke("repair_wallpaper_thumbnail", {
    filePath: wallpaper.filePath,
    thumbnailPath: wallpaper.thumbnailPath,
  });
}

export async function applyWallpaperFile(
  filePath: string,
): Promise<void> {
  await invoke("apply_wallpaper", { filePath });
}

export async function copyText(text: string): Promise<void> {
  await invoke("copy_text", { text });
}

export async function revealManagedFile(
  filePath: string,
): Promise<void> {
  await invoke("reveal_managed_file", { filePath });
}

export async function syncTrayState(options: {
  canNavigate: boolean;
  rotationEnabled: boolean;
  rotationPaused: boolean;
}): Promise<void> {
  await invoke("sync_tray_state", options);
}

export function wallpaperAssetUrl(
  path: string,
  revision = 0,
): string {
  const url = convertFileSrc(path);
  return revision ? `${url}?v=${revision}` : url;
}
