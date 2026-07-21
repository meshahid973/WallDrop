# WallDrop

WallDrop is a lightweight, local-first wallpaper library built with Tauri,
React, TypeScript and Rust.

## Current features

- Import multiple JPG, PNG, WebP and BMP images
- Drag and drop images into the desktop window
- Persistent local wallpaper library
- Search and orientation filters
- Favorites
- Full-size preview
- Managed deletion
- Multiple color themes
- Smooth keyboard-accessible desktop UI

WallDrop stores managed image copies and thumbnails inside its application data
directory. It does not require an account or upload wallpaper data to a server.

## Development

Requirements:

- Node.js
- pnpm
- Rust
- Visual Studio C++ Build Tools on Windows

```powershell
pnpm install
pnpm tauri dev
```

Validate the frontend and Rust backend:

```powershell
pnpm run check
cargo check --manifest-path "src-tauri\Cargo.toml"
```

## Source layout

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
