use image::{codecs::jpeg::JpegEncoder, GenericImageView, ImageReader};
use serde::Serialize;
use std::{
    fs::{self, File},
    io::BufWriter,
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};
use uuid::Uuid;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct WallpaperRecord {
    id: String,
    name: String,
    source_path: String,
    file_path: String,
    thumbnail_path: String,
    width: u32,
    height: u32,
    file_size: u64,
    format: String,
    favorite: bool,
    added_at: u128,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ImportBatch {
    wallpapers: Vec<WallpaperRecord>,
    rejected: Vec<String>,
}

fn supported_extension(path: &Path) -> Result<String, String> {
    let extension = path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase();

    match extension.as_str() {
        "jpg" | "jpeg" | "png" | "webp" | "bmp" => Ok(extension),
        _ => Err(format!("Unsupported image type: {}", path.display())),
    }
}

fn managed_root(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|path| path.join("wallpapers"))
        .map_err(|error| error.to_string())
}

fn import_one(
    source_value: String,
    originals: &Path,
    thumbnails: &Path,
) -> Result<WallpaperRecord, String> {
    let source = PathBuf::from(&source_value);
    if !source.is_file() {
        return Err(format!("File not found: {}", source.display()));
    }

    let extension = supported_extension(&source)?;
    let reader = ImageReader::open(&source)
        .map_err(|error| format!("Could not open {}: {error}", source.display()))?
        .with_guessed_format()
        .map_err(|error| format!("Could not inspect {}: {error}", source.display()))?;
    let image = reader
        .decode()
        .map_err(|error| format!("Invalid image {}: {error}", source.display()))?;
    let (width, height) = image.dimensions();
    let id = Uuid::new_v4().to_string();
    let destination = originals.join(format!("{id}.{extension}"));
    let thumbnail_path = thumbnails.join(format!("{id}.jpg"));

    fs::copy(&source, &destination)
        .map_err(|error| format!("Could not copy {}: {error}", source.display()))?;

    let thumbnail_result = (|| -> Result<(), String> {
        let thumbnail = image.thumbnail(960, 600).to_rgb8();
        let file = File::create(&thumbnail_path).map_err(|error| error.to_string())?;
        let mut writer = BufWriter::new(file);
        JpegEncoder::new_with_quality(&mut writer, 84)
            .encode(
                thumbnail.as_raw(),
                thumbnail.width(),
                thumbnail.height(),
                image::ExtendedColorType::Rgb8,
            )
            .map_err(|error| error.to_string())
    })();

    if let Err(error) = thumbnail_result {
        let _ = fs::remove_file(&destination);
        let _ = fs::remove_file(&thumbnail_path);
        return Err(format!(
            "Could not create thumbnail for {}: {error}",
            source.display()
        ));
    }

    let name = source
        .file_stem()
        .and_then(|value| value.to_str())
        .unwrap_or("Wallpaper")
        .to_string();
    let format = if extension == "jpg" {
        "JPEG".to_string()
    } else {
        extension.to_uppercase()
    };
    let file_size = fs::metadata(&destination)
        .map_err(|error| error.to_string())?
        .len();
    let added_at = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|error| error.to_string())?
        .as_millis();

    Ok(WallpaperRecord {
        id,
        name,
        source_path: source_value,
        file_path: destination.to_string_lossy().into_owned(),
        thumbnail_path: thumbnail_path.to_string_lossy().into_owned(),
        width,
        height,
        file_size,
        format,
        favorite: false,
        added_at,
    })
}

#[tauri::command]
fn import_wallpapers(paths: Vec<String>, app: AppHandle) -> Result<ImportBatch, String> {
    let root = managed_root(&app)?;
    let originals = root.join("originals");
    let thumbnails = root.join("thumbnails");
    fs::create_dir_all(&originals).map_err(|error| error.to_string())?;
    fs::create_dir_all(&thumbnails).map_err(|error| error.to_string())?;

    let mut wallpapers = Vec::new();
    let mut rejected = Vec::new();

    for source_value in paths {
        match import_one(source_value, &originals, &thumbnails) {
            Ok(wallpaper) => wallpapers.push(wallpaper),
            Err(error) => rejected.push(error),
        }
    }

    Ok(ImportBatch {
        wallpapers,
        rejected,
    })
}

fn remove_managed_file(path: &str, root: &Path) -> Result<(), String> {
    let candidate = PathBuf::from(path);
    if !candidate.exists() {
        return Ok(());
    }

    let candidate = candidate
        .canonicalize()
        .map_err(|error| error.to_string())?;
    let root = root.canonicalize().map_err(|error| error.to_string())?;
    if !candidate.starts_with(&root) {
        return Err("WallDrop refused to delete a file outside its managed library.".into());
    }

    fs::remove_file(candidate).map_err(|error| error.to_string())
}

#[tauri::command]
fn delete_wallpaper(
    file_path: String,
    thumbnail_path: String,
    app: AppHandle,
) -> Result<(), String> {
    let root = managed_root(&app)?;
    remove_managed_file(&file_path, &root)?;
    remove_managed_file(&thumbnail_path, &root)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(tauri_plugin_log::log::LevelFilter::Info)
                .build(),
        )
        .plugin(tauri_plugin_window_state::Builder::new().build())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            import_wallpapers,
            delete_wallpaper
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
