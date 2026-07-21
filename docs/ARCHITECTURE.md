# WallDrop architecture

## Source ownership

- `src/app` owns application composition, view registration and shared motion presets.
- `src/components/layout` owns the desktop shell and navigation.
- `src/components/ui` owns reusable interface primitives.
- `src/components/wallpaper` owns wallpaper presentation.
- `src/features` owns complete screens and feature controllers.
- `src/hooks` owns reusable application behavior.
- `src/native` is the only frontend layer that invokes Tauri commands.
- `src/stores` owns persistent and transient application state.
- `src/styles` contains only tokens, browser-level styles and reusable transition primitives.

Each component keeps its visual rules in one colocated CSS Module. Feature styles do not override another feature's selectors.
