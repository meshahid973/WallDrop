use image::{codecs::jpeg::JpegEncoder, GenericImageView, ImageReader};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashSet,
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
    duplicates: usize,
    rejected: Vec<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LibraryPreparation {
    recovered: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct WallpaperFileReference {
    id: String,
    file_path: String,
    thumbnail_path: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LibraryValidation {
    invalid_ids: Vec<String>,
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

fn timestamp_millis() -> Result<u128, String> {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .map_err(|error| error.to_string())
}

fn path_key(path: &Path) -> String {
    let value = path.to_string_lossy().replace('\\', "/");

    if cfg!(windows) {
        value.to_lowercase()
    } else {
        value
    }
}

fn canonical_source(path: &Path) -> Result<PathBuf, String> {
    path.canonicalize()
        .map_err(|error| format!("Could not access {}: {error}", path.display()))
}

fn create_thumbnail(image: &image::DynamicImage, destination: &Path) -> Result<(), String> {
    let thumbnail = image.thumbnail(800, 500).to_rgb8();
    let file = File::create(destination).map_err(|error| error.to_string())?;
    let mut writer = BufWriter::new(file);

    JpegEncoder::new_with_quality(&mut writer, 80)
        .encode(
            thumbnail.as_raw(),
            thumbnail.width(),
            thumbnail.height(),
            image::ExtendedColorType::Rgb8,
        )
        .map_err(|error| error.to_string())
}

fn import_one(
    source: PathBuf,
    originals: &Path,
    thumbnails: &Path,
) -> Result<WallpaperRecord, String> {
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

    let result = (|| -> Result<WallpaperRecord, String> {
        fs::copy(&source, &destination)
            .map_err(|error| format!("Could not copy {}: {error}", source.display()))?;

        create_thumbnail(&image, &thumbnail_path).map_err(|error| {
            format!(
                "Could not create thumbnail for {}: {error}",
                source.display()
            )
        })?;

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

        Ok(WallpaperRecord {
            id,
            name,
            source_path: source.to_string_lossy().into_owned(),
            file_path: destination.to_string_lossy().into_owned(),
            thumbnail_path: thumbnail_path.to_string_lossy().into_owned(),
            width,
            height,
            file_size,
            format,
            favorite: false,
            added_at: timestamp_millis()?,
        })
    })();

    if result.is_err() {
        let _ = fs::remove_file(&destination);
        let _ = fs::remove_file(&thumbnail_path);
    }

    result
}

fn managed_file_exists(path: &str, root: &Path) -> bool {
    let candidate = PathBuf::from(path);

    if !candidate.is_file() {
        return false;
    }

    let Ok(candidate) = candidate.canonicalize() else {
        return false;
    };
    let Ok(root) = root.canonicalize() else {
        return false;
    };

    candidate.starts_with(root)
}

#[tauri::command]
fn prepare_library_store(app: AppHandle) -> Result<LibraryPreparation, String> {
    let app_data = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    fs::create_dir_all(&app_data).map_err(|error| error.to_string())?;

    let library = app_data.join("library.json");

    if !library.is_file() {
        return Ok(LibraryPreparation { recovered: false });
    }

    let content = fs::read_to_string(&library).map_err(|error| error.to_string())?;

    if serde_json::from_str::<serde_json::Value>(&content).is_ok() {
        return Ok(LibraryPreparation { recovered: false });
    }

    let backup = app_data.join(format!("library.corrupt-{}.json", timestamp_millis()?));

    fs::rename(&library, backup).map_err(|error| error.to_string())?;

    Ok(LibraryPreparation { recovered: true })
}

#[tauri::command]
fn validate_wallpaper_files(
    wallpapers: Vec<WallpaperFileReference>,
    app: AppHandle,
) -> Result<LibraryValidation, String> {
    let root = managed_root(&app)?;
    let invalid_ids = wallpapers
        .into_iter()
        .filter(|wallpaper| {
            !managed_file_exists(&wallpaper.file_path, &root)
                || !managed_file_exists(&wallpaper.thumbnail_path, &root)
        })
        .map(|wallpaper| wallpaper.id)
        .collect();

    Ok(LibraryValidation { invalid_ids })
}

fn import_wallpapers_blocking(
    paths: Vec<String>,
    existing_sources: Vec<String>,
    root: PathBuf,
) -> Result<ImportBatch, String> {
    let originals = root.join("originals");
    let thumbnails = root.join("thumbnails");

    fs::create_dir_all(&originals).map_err(|error| error.to_string())?;
    fs::create_dir_all(&thumbnails).map_err(|error| error.to_string())?;

    let mut seen = HashSet::new();

    for value in existing_sources {
        let path = PathBuf::from(value);
        let normalized = path.canonicalize().unwrap_or(path);
        seen.insert(path_key(&normalized));
    }

    let mut wallpapers = Vec::new();
    let mut duplicates = 0;
    let mut rejected = Vec::new();

    for value in paths {
        let source = PathBuf::from(&value);

        let source = match canonical_source(&source) {
            Ok(path) => path,
            Err(error) => {
                rejected.push(error);
                continue;
            }
        };

        let key = path_key(&source);

        if !seen.insert(key) {
            duplicates += 1;
            continue;
        }

        match import_one(source, &originals, &thumbnails) {
            Ok(wallpaper) => wallpapers.push(wallpaper),
            Err(error) => rejected.push(error),
        }
    }

    Ok(ImportBatch {
        wallpapers,
        duplicates,
        rejected,
    })
}

#[tauri::command]
async fn import_wallpapers(
    paths: Vec<String>,
    existing_sources: Vec<String>,
    app: AppHandle,
) -> Result<ImportBatch, String> {
    let root = managed_root(&app)?;

    tauri::async_runtime::spawn_blocking(move || {
        import_wallpapers_blocking(paths, existing_sources, root)
    })
    .await
    .map_err(|error| format!("Wallpaper import worker failed: {error}"))?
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
    let mut errors = Vec::new();

    if let Err(error) = remove_managed_file(&file_path, &root) {
        errors.push(error);
    }

    if let Err(error) = remove_managed_file(&thumbnail_path, &root) {
        errors.push(error);
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(errors.join(" "))
    }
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
        .invoke_handler(tauri::generate_handler![
            prepare_library_store,
            validate_wallpaper_files,
            import_wallpapers,
            delete_wallpaper
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
