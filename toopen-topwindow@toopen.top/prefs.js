// Preferences for ToOpen Top Window.
// ToOpen Top Window 的设置界面。

import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class ToOpenTopWindowPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'General',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(page);

        const group = new Adw.PreferencesGroup({
            title: 'Default Position',
            description: 'Used when the extension is enabled. If Top Bar Organizer manages this indicator, its order takes precedence.',
        });
        page.add(group);

        const boxRow = new Adw.ComboRow({
            title: 'Top Bar Box',
            subtitle: 'Default box for the indicator',
            model: Gtk.StringList.new(['Left', 'Center', 'Right']),
        });

        const boxes = ['left', 'center', 'right'];
        const currentBox = settings.get_string('panel-box');
        boxRow.selected = Math.max(0, boxes.indexOf(currentBox));
        boxRow.connect('notify::selected', () => {
            settings.set_string('panel-box', boxes[boxRow.selected] ?? 'left');
        });
        group.add(boxRow);

        const posAdjustment = new Gtk.Adjustment({
            lower: 0,
            upper: 50,
            step_increment: 1,
            page_increment: 5,
            value: settings.get_int('panel-position'),
        });

        const posRow = new Adw.SpinRow({
            title: 'Position Index',
            subtitle: 'Default index in the selected box (0 is first). Use 1 on left to avoid covering Activities.',
            adjustment: posAdjustment,
            numeric: true,
        });
        posRow.connect('notify::value', () => {
            settings.set_int('panel-position', posRow.value);
        });
        group.add(posRow);

        const note = new Adw.ActionRow({
            title: 'Apply Changes',
            subtitle: 'Disable and re-enable the extension, or log out and back in on Wayland, to apply the default position.',
        });
        group.add(note);
    }
}
