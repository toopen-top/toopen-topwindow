# ToOpen Top Window

一个简单的 GNOME Shell 顶栏扩展。

## 功能

- **顶栏图标**：默认显示在顶栏左侧状态区域 `index 1`（避免遮挡 GNOME Activities），可在扩展设置中调整默认位置；兼容 Top Bar Organizer，可由其管理排序。
  - 当前焦点窗口未置顶：显示窗口图标。
  - 当前焦点窗口已置顶：显示窗口+图钉图标。
- **左键**：最小化/恢复**当前工作区**的所有普通窗口。
  - 如果当前工作区有未最小化的普通窗口：全部最小化，并记录本次由扩展最小化的窗口。
  - 如果当前工作区普通窗口都已最小化：仅恢复本次由扩展最小化的窗口（不会恢复你之前手动最小化的窗口）。
- **右键**：置顶/取消置顶当前焦点窗口。
- **设置**：可配置默认顶栏区域（左/中/右）和默认位置索引。

## 环境要求

- GNOME Shell 45–51（已在 GNOME Shell 51.1 / Arch Linux Wayland 环境下编写）
- Wayland 或 X11（行为依赖 Mutter/GNOME Shell 窗口管理 API）

## 安装

将扩展目录复制到 GNOME Shell 用户扩展目录：

```bash
cp -r toopen-topwindow@toopen.top ~/.local/share/gnome-shell/extensions/
```

> 请在仓库根目录执行该命令。如果你已在 `toopen-topwindow@toopen.top` 目录内，请先返回上一级目录。

## 启用/禁用

```bash
gnome-extensions enable toopen-topwindow@toopen.top
gnome-extensions disable toopen-topwindow@toopen.top
```

启用后如果没看到图标：

- **X11**：按 `Alt+F2`，输入 `r` 回车重启 GNOME Shell。
- **Wayland**：通常需要注销并重新登录。

## 使用说明

1. 启用扩展后，顶栏左侧状态区域默认位置（index 1）会出现窗口图标。
2. **左键点击图标**：切换当前工作区窗口的最小化/恢复。
3. **右键点击图标**：切换当前焦点窗口的“始终置顶”；置顶后图标会变为窗口+图钉。
4. **调整默认位置**：打开扩展设置，修改“Top Bar Box / Position Index”。设置在扩展重新启用后生效（Wayland 下可能需要注销重登）。
5. **Top Bar Organizer**：若使用 Top Bar Organizer 管理顶栏顺序，以 TBO 的排序为准；可在 TBO 中自由调整该图标位置。

## 调试

查看 GNOME Shell 日志：

```bash
journalctl --user -f -o cat /usr/bin/gnome-shell
```

## 已知行为/限制

- 只处理普通窗口（`Meta.WindowType.NORMAL`），忽略 `skip_taskbar` 窗口。
- “仅恢复本次最小化”的记录保存在扩展运行内存中；扩展禁用/重启后记录会清空。
- 置顶行为依赖窗口管理器支持；某些特殊窗口可能不响应置顶。
- Wayland 下无法热重启 GNOME Shell，验证修改通常需要注销重登。

## 技术栈

- GNOME Shell Extension (ESM, GNOME 45+)
- GJS / GI bindings: `Clutter`, `GObject`, `Meta`, `St`
- GNOME Shell UI: `PanelMenu`, `Main`
