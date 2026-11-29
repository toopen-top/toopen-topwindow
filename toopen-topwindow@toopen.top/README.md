# ToOpen Top Window

A simple GNOME Shell top bar extension.

## Features

- **Top bar icon**: Appears at left status area `index 1` by default (avoids covering GNOME Activities). Default placement is configurable; compatible with Top Bar Organizer and can be reordered there.
  - Focused window not always-on-top: window icon.
  - Focused window always-on-top: window + pin icon.
- **Left click**: Minimize/restore all normal windows in the **current workspace**.
  - If there are unminimized normal windows in the current workspace: minimize them all and record the windows minimized by this extension.
  - If all normal windows in the current workspace are minimized: restore only the windows previously minimized by this extension (it does not restore windows you minimized manually before).
- **Right click**: Toggle always-on-top for the currently focused window.
- **Settings**: Configure default top bar box (left/center/right) and default position index.

## Requirements

- GNOME Shell 45–51 (developed against GNOME Shell 51.1 / Arch Linux Wayland)
- Wayland or X11 (behavior depends on Mutter/GNOME Shell window management APIs)

## Installation

Copy the extension directory to the GNOME Shell user extensions directory:

```bash
cp -r toopen-topwindow@toopen.top ~/.local/share/gnome-shell/extensions/
```

> Run this command from the repository root. If you are inside `toopen-topwindow@toopen.top`, go up one directory first.

## Enable / Disable

```bash
gnome-extensions enable toopen-topwindow@toopen.top
gnome-extensions disable toopen-topwindow@toopen.top
```

If the icon does not appear after enabling:

- **X11**: Press `Alt+F2`, type `r`, and press Enter to restart GNOME Shell.
- **Wayland**: You usually need to log out and log back in.

## Usage

1. After enabling the extension, a window icon appears at the default left status area position (index 1).
2. **Left click the icon**: Toggle minimize/restore for windows in the current workspace.
3. **Right click the icon**: Toggle always-on-top for the currently focused window; the icon changes to a window + pin when pinned.
4. **Change default placement**: Open extension preferences and adjust "Top Bar Box / Position Index". The setting applies when the extension is re-enabled (or after log out/in on Wayland).
5. **Top Bar Organizer**: If Top Bar Organizer manages top bar order, TBO ordering takes precedence; you can reorder this icon in TBO.

## Debugging

Watch GNOME Shell logs:

```bash
journalctl --user -f -o cat /usr/bin/gnome-shell
```

## Known Behavior / Limitations

- Only handles normal windows (`Meta.WindowType.NORMAL`) and ignores `skip_taskbar` windows.
- The "restore only windows minimized by this extension" state is kept in memory; it is cleared when the extension is disabled/restarted.
- Always-on-top behavior depends on window manager support; some special windows may not respond.
- On Wayland, GNOME Shell cannot be hot-restarted, so testing changes usually requires logging out and back in.

## Tech Stack

- GNOME Shell Extension (ESM, GNOME 45+)
- GJS / GI bindings: `Clutter`, `GObject`, `Meta`, `St`
- GNOME Shell UI: `PanelMenu`, `Main`
