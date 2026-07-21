export type Wallpaper = {
  id: string;
  name: string;
  sourcePath: string;
  filePath: string;
  thumbnailPath: string;
  width: number;
  height: number;
  fileSize: number;
  format: string;
  favorite: boolean;
  addedAt: number;
};

export type OrientationFilter = "all" | "landscape" | "portrait";

export type WallpaperContextRequest = {
  wallpaperId: string;
  x: number;
  y: number;
};
