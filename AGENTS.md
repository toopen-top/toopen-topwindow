# 前言
⚠️前言和用户编写部分只能由用户修改
⚠️会话中断重新连接或上下文过长导致无法压缩开启新会话时，重新阅读本文档，以用户编写部分为准，OpenCode编写部分为参考。
⚠️根据用户编写部分，实时更新OpenCode编写部分，使上下文过长导致会话中断时，新会话可以继续之前的工作。
⚠️保持当前所在目录为工作目录，未指定输出位置时保存到工作目录。
⚠️对操作对象以外的目录或文件进行改动时（写操作），要经过用户同意。

# 用户编写部分
## 环境信息
* **工作目录**：本文件所在目录
* **宿主环境**：Arch Linux（GNOME/Wayland）
* **操作对象**：工作目录
## 任务及要求
- 边实操边完善OpenCode编写部分，以免进度丢失。
- 将OpenCode编写部分不合理和不需要的地方重新排版和修改。
- 对宿主机进行操作时，要查看宿主机信息，确认运行环境。
- 如果涉及程序开发工作，要撰写README.md帮助文档，包含功能介绍、技术栈和详细的使用说明。
- README.md文档要提供中英两个版本。另外代码注释以英文为主，注释句尾可以跟中文翻译。

---
# OpenCode编写部分

## 工作环境

**当前所在目录的绝对路径**：

- /home/xavier/Desktop/Agents/toopen-topwindow

**拥有写权限目录的绝对路径**：

- /home/xavier/Desktop/Agents/toopen-topwindow

**宿主环境信息**：

- Arch Linux（GNOME/Wayland，`XDG_SESSION_TYPE=wayland`）
- GNOME Shell 51.1（`gnome-shell 1:51.1-1`）

## 用户想做的事情

制作一个简单的 GNOME 扩展插件，在顶栏显示图标：
- 左键：最小化/最大化当前工作区所有窗口（已确认：仅恢复本次由扩展最小化的窗口）。
- 右键：置顶/取消置顶当前窗口。
- 图标：默认窗口图标；置顶时显示窗口+图钉图标（不再使用应用网格图标）。
- 扩展标识：`toopen-topwindow@toopen.top`。
- 位置：默认放在顶栏左侧最开始位置，但要兼容 Top Bar Organizer 管理。

## 执行进度

### 已完成

- 确认宿主环境：GNOME Shell 51.1 + Wayland。
- 创建扩展源码目录：`toopen-topwindow@toopen.top/`。
- 实现 `metadata.json`、`extension.js`、`stylesheet.css`、`icons/`、`prefs.js`、`schemas/`。
- 默认位置调整为左侧 `index 1`（避免遮挡 Activities），并新增 GSettings 设置项：`panel-box`、`panel-position`。
- 扩展设置页可配置默认顶栏区域和位置索引；设置作为默认初始位置，Top Bar Organizer 管理时仍可重排。
- 实现左键逻辑：当前工作区普通窗口最小化；再次点击仅恢复本次由扩展最小化的窗口。
- 实现右键逻辑：对当前焦点普通窗口执行 `make_above()/unmake_above()`。
- 实现置顶状态图标：默认窗口图标 `icons/window-symbolic.svg`，置顶时窗口+图钉 `icons/window-pinned-symbolic.svg`；监听焦点与窗口 `above` 状态变化。
- 编写文档：仓库根目录 `README.md`、`README_zh.md`（含功能、技术栈、安装/使用/调试说明）。
- 项目记录 `AGENTS.md` 放在仓库根目录；扩展目录仅保留扩展运行所需文件。
- 已将更新复制安装到 `~/.local/share/gnome-shell/extensions/toopen-topwindow@toopen.top/`。
- 已初始化 Git 仓库并推送到 `https://github.com/toopen-top/toopen-topwindow.git`（`main`）。

### 进行中

- 等待用户注销重登 Wayland 会话后验证位置设置和 TBO 兼容性。

### 代办项

- 验证默认位置为左侧 index 1，不遮挡 Activities。
- 验证扩展设置修改默认位置后，重启扩展/重登后生效。
- 验证 Top Bar Organizer 是否正常工作并可管理该图标排序。
- 验证窗口/窗口+图钉图标切换、焦点切换更新、左键最小化/恢复无回归。

### 风险项

- Wayland 下 GNOME Shell 无法热重启，修改后通常需要注销重登才能生效。
- `notify::above` 在部分窗口对象上可能不触发；已在右键切换后主动刷新，并在焦点变化时刷新作为兜底。
- Top Bar Organizer 可能按其保存的顺序覆盖初始位置；这是兼容预期，可在 TBO 中重新排序。

## 笔记整理

- 参考了现有扩展 `~/.local/share/gnome-shell/extensions/toopen-crosshair@toopen.top` 的 ESM 结构。
- `Meta.Window` 在 GNOME 51 可用方法已确认：`minimize/unminimize/make_above/unmake_above/is_above`。
- Top Bar Organizer 通过覆写 `Panel._addToPanelBox` 并维护 box order 排序；强制插入最右端可能干扰其行为，改用默认 `addToStatusArea` 更稳妥。