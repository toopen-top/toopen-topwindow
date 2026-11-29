// ToOpen Top Window — GNOME Shell extension
// Top bar button for workspace window minimize/restore and focused window always-on-top.
// 顶栏按钮：左键最小化/恢复当前工作区窗口，右键置顶/取消置顶当前焦点窗口。

import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GObject from 'gi://GObject';
import Meta from 'gi://Meta';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const WorkspaceWindowToggleButton = GObject.registerClass(
class WorkspaceWindowToggleButton extends PanelMenu.Button {
    _init(extension) {
        super._init(0.0, 'ToOpen Top Window', true);

        this._extension = extension;

        // Replace dummy menu behavior; we handle clicks ourselves.
        // 替换默认菜单行为，改为自行处理点击事件。
        if (this._clickGesture)
            this._clickGesture.set_enabled(false);
        this.menu?.close();

        this._icon = new St.Icon({
            gicon: this._extension._defaultIcon,
            style_class: 'system-status-icon',
        });
        this.add_child(this._icon);

        this._buttonPressId = this.connect('button-press-event', (_actor, event) => {
            return this._onButtonPress(event);
        });
    }

    setPinned(pinned) {
        const gicon = pinned ? this._extension._pinnedIcon : this._extension._defaultIcon;
        if (this._icon.gicon !== gicon)
            this._icon.gicon = gicon;
    }

    _onButtonPress(event) {
        const button = event.get_button();

        if (button === Clutter.BUTTON_PRIMARY) {
            this._extension._toggleWorkspaceWindows();
            return Clutter.EVENT_STOP;
        }

        if (button === Clutter.BUTTON_SECONDARY) {
            this._extension._toggleFocusedAlwaysOnTop();
            return Clutter.EVENT_STOP;
        }

        return Clutter.EVENT_PROPAGATE;
    }

    destroy() {
        if (this._buttonPressId) {
            this.disconnect(this._buttonPressId);
            this._buttonPressId = 0;
        }
        this._icon = null;
        this._extension = null;
        super.destroy();
    }
});

export default class ToOpenTopWindowExtension extends Extension {
    enable() {
        this._indicator = null;
        // Windows minimized by this extension; only these are restored.
        // 仅记录本扩展最小化的窗口，用于恢复。
        this._minimizedByExtension = [];
        this._focusWindowSignalId = 0;
        this._trackedWindow = null;
        this._trackedWindowAboveSignalId = 0;
        this._settings = this.getSettings();

        const iconsDir = this.dir.get_child('icons');
        this._defaultIcon = Gio.FileIcon.new(iconsDir.get_child('window-symbolic.svg'));
        this._pinnedIcon = Gio.FileIcon.new(iconsDir.get_child('window-pinned-symbolic.svg'));

        this._indicator = new WorkspaceWindowToggleButton(this);
        const {box, position} = this._getPanelPlacement();
        // Default placement is configurable; Top Bar Organizer can still manage/reorder it.
        // 默认位置可配置；Top Bar Organizer 仍可管理和排序。
        Main.panel.addToStatusArea(this.uuid, this._indicator, position, box);

        this._focusWindowSignalId = global.display.connect(
            'notify::focus-window',
            () => this._syncFocusedWindow());

        this._syncFocusedWindow();
    }

    disable() {
        this._minimizedByExtension = [];

        if (this._focusWindowSignalId) {
            global.display.disconnect(this._focusWindowSignalId);
            this._focusWindowSignalId = 0;
        }

        this._disconnectTrackedWindow();

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }

        this._defaultIcon = null;
        this._pinnedIcon = null;
        this._settings = null;
    }

    _getPanelPlacement() {
        const boxes = ['left', 'center', 'right'];
        let box = 'left';
        let position = 1;

        try {
            const configuredBox = this._settings?.get_string('panel-box');
            if (boxes.includes(configuredBox))
                box = configuredBox;
            position = this._settings?.get_int('panel-position') ?? 1;
        } catch (_e) {
            // Fall back to safe defaults. / 回退到安全默认值。
        }

        if (!Number.isInteger(position))
            position = 1;
        position = Math.max(0, Math.min(50, position));

        return {box, position};
    }

    _isManagedWindow(window) {
        return window &&
            !window.is_on_all_workspaces() &&
            window.get_window_type() === Meta.WindowType.NORMAL &&
            !window.skip_taskbar;
    }

    _disconnectTrackedWindow() {
        if (this._trackedWindow && this._trackedWindowAboveSignalId) {
            try {
                this._trackedWindow.disconnect(this._trackedWindowAboveSignalId);
            } catch (_e) {
                // Window may already be disposed. / 窗口可能已被销毁。
            }
        }
        this._trackedWindow = null;
        this._trackedWindowAboveSignalId = 0;
    }

    _syncFocusedWindow() {
        const window = global.display.get_focus_window();

        if (this._trackedWindow !== window) {
            this._disconnectTrackedWindow();
            this._trackedWindow = window;

            if (this._trackedWindow) {
                try {
                    this._trackedWindowAboveSignalId = this._trackedWindow.connect(
                        'notify::above',
                        () => this._updatePinnedIcon());
                } catch (_e) {
                    // Some window objects may not expose notify::above. / 部分窗口对象可能不支持 notify::above。
                    this._trackedWindowAboveSignalId = 0;
                }
            }
        }

        this._updatePinnedIcon();
    }

    _isNormalWindow(window) {
        if (!window)
            return false;
        try {
            return window.get_window_type() === Meta.WindowType.NORMAL;
        } catch (_e) {
            return false;
        }
    }

    _updatePinnedIcon() {
        const window = global.display.get_focus_window();
        let pinned = false;

        if (this._isNormalWindow(window)) {
            try {
                pinned = window.is_above();
            } catch (_e) {
                pinned = false;
            }
        }

        this._indicator?.setPinned(pinned);
    }

    _getCurrentWorkspaceNormalWindows() {
        const workspace = global.workspace_manager.get_active_workspace();
        if (!workspace)
            return [];

        return workspace.list_windows().filter(win => this._isManagedWindow(win));
    }

    _toggleWorkspaceWindows() {
        const windows = this._getCurrentWorkspaceNormalWindows();
        if (windows.length === 0)
            return;

        const unminimized = windows.filter(win => !win.minimized);

        if (unminimized.length > 0) {
            // Minimize all currently visible normal windows in this workspace.
            // 最小化当前工作区所有可见的普通窗口。
            this._minimizedByExtension = [];
            for (const win of unminimized) {
                try {
                    win.minimize();
                    this._minimizedByExtension.push(win);
                } catch (e) {
                    logError(e, '[toopen-topwindow] minimize failed');
                }
            }
            return;
        }

        // Restore only windows minimized by this extension.
        // 仅恢复本扩展之前最小化的窗口。
        const toRestore = this._minimizedByExtension.filter(win => {
            try {
                return win && !win.is_on_all_workspaces() && win.minimized;
            } catch (_e) {
                return false;
            }
        });

        this._minimizedByExtension = [];

        let lastRestored = null;
        for (const win of toRestore) {
            try {
                win.unminimize();
                lastRestored = win;
            } catch (e) {
                logError(e, '[toopen-topwindow] unminimize failed');
            }
        }

        if (lastRestored) {
            try {
                lastRestored.activate(global.get_current_time());
            } catch (e) {
                logError(e, '[toopen-topwindow] activate failed');
            }
        }
    }

    _toggleFocusedAlwaysOnTop() {
        const window = global.display.get_focus_window();
        if (!window)
            return;

        let isNormal = false;
        try {
            isNormal = window.get_window_type() === Meta.WindowType.NORMAL;
        } catch (_e) {
            return;
        }
        if (!isNormal)
            return;

        try {
            if (window.is_above()) {
                window.unmake_above();
            } else {
                window.make_above();
                // Keep focus on the target window after making it above.
                // 置顶后保持目标窗口焦点。
                window.activate(global.get_current_time());
            }
            this._updatePinnedIcon();
        } catch (e) {
            logError(e, '[toopen-topwindow] toggle always-on-top failed');
        }
    }
}
