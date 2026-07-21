# WallDrop architecture

## Source ownership

- `src/app` owns application composition, startup recovery, error boundaries,
  view registration and motion presets.
- `src/components/layout` owns the desktop shell and navigation.
- `src/components/ui` owns reusable interface primitives and modal behavior.
- `src/components/wallpaper` owns wallpaper cards, previews and hover backdrop.
- `src/data` owns disk persistence and serializes writes.
- `src/features` owns complete screens and feature controllers.
- `src/hooks` owns reusable user actions.
- `src/lib` owns pure validation and error helpers.
- `src/native` is the only frontend layer that invokes Tauri commands.
- `src/stores` owns application state and coordinates optimistic updates.
- `src/styles` contains tokens, browser-level rules and reusable transitions.

Each component keeps visual rules in one colocated CSS Module. Feature styles do
not override another feature's selectors.

## Library lifecycle

1. Rust checks whether `library.json` is valid before the Store plugin opens it.
2. The repository loads and sanitizes persisted records.
3. Rust validates that managed originals and thumbnails still exist inside the
   WallDrop application-data folder.
4. The Zustand store exposes the validated library to the interface.
5. Disk writes run through one serialized queue to prevent out-of-order saves.

Strict Mode can mount effects twice during development. Library hydration and
file-dialog state are therefore explicitly idempotent.

## Native boundary

Rust owns:

- source-path canonicalization and duplicate detection
- image decoding and thumbnail generation
- managed file validation
- managed deletion
- corrupt library-file backup

The renderer never reads or writes arbitrary files directly.

## Performance rules

- Wallpaper cards do not resize the grid on hover.
- Card callbacks are passed by reference and cards are memoized.
- Hover backgrounds use generated thumbnails.
- Hover state is transient and never persisted.
- Page and card motion uses transforms and opacity instead of layout animation.
- Persistence writes are serialized.


## Performance model

- Home remains eagerly loaded; Library, Favorites, Settings and Preview are
  split into lazy chunks.
- Wallpaper cards use one Motion wrapper. Image zoom and action reveal are
  handled by CSS to avoid nested animation work per card.
- Off-screen cards use `content-visibility: auto`.
- Hover wallpaper changes use a short intent delay, preventing rapid image
  decoding when the pointer crosses several cards.
- The backdrop crossfades opacity only and uses an 8px blur on thumbnails.
- Decorative hero motion is compositor-friendly CSS animation rather than
  several continuously running Motion values.
- Image decoding and thumbnail creation run on Rust's blocking worker pool,
  keeping the WebView responsive during large imports.
