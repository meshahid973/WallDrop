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

## Wallpaper application

- `src/services/wallpaperApplication.ts` owns current, next and previous
  wallpaper selection.
- `src/stores/runtimeStore.ts` persists the current wallpaper and rotation
  preferences but never persists transient apply progress.
- `src-tauri/src/desktop.rs` validates managed paths before calling the Windows
  desktop wallpaper COM API in Fill mode.
- Applying is serialized in the frontend so repeated card or tray actions do
  not race each other.

## Tray lifecycle

- `src-tauri/src/tray.rs` owns the native tray icon and native menu state.
- Tray menu actions emit narrow application events to the renderer.
- `src/hooks/useTrayIntegration.ts` translates those events into existing
  import, navigation and rotation actions.
- Closing the main window hides it; only the tray Quit command ends WallDrop.

## Wallpaper actions

- `WallpaperContextMenu` exclusively owns right-click actions.
- `RenameWallpaperModal` owns display-name editing.
- `WallpaperGrid` connects stable store state to memoized cards.
- Broken thumbnail state is transient; repaired thumbnails use revisioned asset
  URLs to avoid stale WebView cache entries.


## Interaction and motion ownership

- `src/app/motion.ts` is the only source of spring presets. `quickSpring`
  handles button and menu feedback, `softSpring` handles cards and modals, and
  `layoutSpring` handles shared highlights and layout indicators.
- `ApplyIndicator` owns loading dots and applied checks so card and Preview
  controls do not duplicate animation CSS.
- `EmptyState` owns the shared full-page empty container; `EmptyPanel` owns the
  compact message, icon and optional action.
- `useViewScrollRestoration` preserves each screen's scroll position while
  synchronized page transitions overlap briefly.
- `useStickyToolbar` observes the Library sentinel without a per-frame scroll
  handler.
- `useDocumentVisibility` pauses the Home poster and ticker while the WebView is
  hidden.
- Wallpaper-card entrance staggering runs only for the first grid mounted in a
  renderer session. Repeated navigation uses immediate card rendering.
- Card choreography uses one Motion transform on the card and CSS
  transform/opacity transitions for the image, scrim and action sequence.
- Preview image changes crossfade inside one persistent modal instead of
  rebuilding the modal shell.
- Context-menu positioning, roving keyboard focus and the shared row highlight
  are owned entirely by `WallpaperContextMenu`.

## Fast-preview and grid ownership

- `src/services/wallpaperPreload.ts` owns delayed original-image decoding and
  cancels pending work when pointer intent or window activity ends.
- `ProgressiveWallpaperImage` shows the managed thumbnail immediately and
  crossfades the decoded original over it without rebuilding Preview.
- `WallpaperCardContainer` owns per-wallpaper runtime subscriptions, thumbnail
  retry state and delayed original-image preloading.
- `WallpaperGrid` owns only stable records, roving keyboard focus and geometric
  arrow-key navigation.
- `librarySessionStore` keeps Library query, orientation and focused-card state
  for the current renderer session only; it is intentionally not persisted.
- Thumbnail failures receive one cache-busted retry before the wallpaper enters
  the manual repair state.
- `useDocumentVisibility` treats an unfocused or hidden WebView as inactive so
  Home motion, hover backgrounds and scheduled preloads stop while WallDrop is
  in the tray.
- The title bar listens for native resize and focus events and queries the
  maximized state so its Maximize/Restore control reflects Windows accurately.


## Visual system ownership

- `src/styles/tokens.css` defines the four-level black surface hierarchy,
  three-radius scale and shared four-pixel spacing rhythm.
- Wallpaper media uses a stable 16:10 editorial ratio so grid rows do not
  change proportions while the window resizes.
- Current-wallpaper state is represented by the card edge and metadata rather
  than a floating artwork badge.
- Configuration controls use restrained motion; lively springs remain reserved
  for wallpaper actions and success feedback.
- Component CSS consumes shared surface, radius and spacing tokens instead of
  introducing new near-black values.

## Preview navigation and sizing

- `App` snapshots the visible Home, Library or Favorites sequence when Preview
  opens, so Previous and Next follow the collection the user was actually
  browsing rather than the full library.
- `WallpaperPreviewModal` owns adaptive landscape, ultrawide, balanced and
  portrait layouts, keyboard navigation and immersive inspection state.
- Neighboring originals are decoded through the existing wallpaper preload
  cache before navigation.
- `ModalShell` exposes a narrow dialog-key hook so immersive Preview can consume
  Escape before the shared close behavior without duplicating modal logic.
- The progressive image component owns only the thumbnail-to-original handoff;
  Preview owns framing and shadows to prevent duplicate visual layers.
