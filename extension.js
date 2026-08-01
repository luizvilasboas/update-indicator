import Clutter from "gi://Clutter";
import GObject from "gi://GObject";
import St from "gi://St";
import GLib from "gi://GLib";
import {
  Extension,
  gettext as _,
} from "resource:///org/gnome/shell/extensions/extension.js";
import * as PanelMenu from "resource:///org/gnome/shell/ui/panelMenu.js";
import * as PopupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import { checkApt } from "./aptChecker.js";
import { checkFlatpak } from "./flatpakChecker.js";

const UpdateIndicator = GObject.registerClass(
  class UpdateIndicator extends PanelMenu.Button {
    _init() {
      super._init(0.5, _("Update Indicator"));

      this.box = new St.BoxLayout({
        style_class: "panel-status-menu-box",
        style: "padding-left: 6px; padding-right: 6px;",
      });

      this.icon = new St.Icon({
        icon_name: "package-x-generic-symbolic",
        style_class: "system-status-icon",
      });

      this.label = new St.Label({
        text: "",
        y_align: Clutter.ActorAlign.CENTER,
        style: "margin-left: 3px;",
      });

      this.box.add_child(this.icon);
      this.box.add_child(this.label);
      this.add_child(this.box);

      this.refreshItem = new PopupMenu.PopupMenuItem(_("Check updates"));

      this.refreshItem.activate = () => {
        this._checkUpdates();
      };

      this.menu.addMenuItem(this.refreshItem);
      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

      this.scrollView = new St.ScrollView({
        style_class: "nm-dialog-scroll-view",
        hscrollbar_policy: St.PolicyType.NEVER,
        vscrollbar_policy: St.PolicyType.AUTOMATIC,
        style: "max-height: 350px;",
      });

      this.listContainer = new St.BoxLayout({
        vertical: true,
        style_class: "extensions-list",
      });

      this.scrollView.set_child(this.listContainer);

      let menuSection = new PopupMenu.PopupMenuSection();
      menuSection.actor.add_child(this.scrollView);
      this.menu.addMenuItem(menuSection);

      this._checkUpdates();
      this._timeoutId = GLib.timeout_add_seconds(
        GLib.PRIORITY_DEFAULT,
        1800,
        () => {
          this._checkUpdates();
          return GLib.SOURCE_CONTINUE;
        },
      );
    }

    _createAccordion(title, packages) {
      let container = new St.BoxLayout({
        vertical: true,
        style: "margin-bottom: 4px;",
      });

      let headerBtn = new St.Button({
        style_class: "popup-menu-item",
        reactive: true,
        can_focus: true,
        x_expand: true,
      });

      let headerBox = new St.BoxLayout({ x_expand: true });

      let headerLabel = new St.Label({
        text: `${title} (${packages.length})`,
        y_align: Clutter.ActorAlign.CENTER,
        x_expand: true,
      });

      let toggleIcon = new St.Icon({
        icon_name: "pan-end-symbolic",
        style_class: "popup-menu-icon",
        y_align: Clutter.ActorAlign.CENTER,
      });

      headerBox.add_child(headerLabel);
      headerBox.add_child(toggleIcon);
      headerBtn.set_child(headerBox);

      let contentBox = new St.BoxLayout({
        vertical: true,
      });
      contentBox.hide();

      packages.forEach((pkg) => {
        let item = new St.Label({
          text: `${pkg}`,
          style: "padding: 2px 10px; text-decoration: underline;",
        });
        contentBox.add_child(item);
      });

      let isExpanded = false;
      headerBtn.connect("clicked", () => {
        isExpanded = !isExpanded;
        if (isExpanded) {
          contentBox.show();
          toggleIcon.icon_name = "pan-down-symbolic";
        } else {
          contentBox.hide();
          toggleIcon.icon_name = "pan-end-symbolic";
        }
      });

      container.add_child(headerBtn);
      container.add_child(contentBox);

      return container;
    }

    _checkUpdates() {
      this.label.set_text("...");
      this._clearList();

      let loadingLabel = new St.Label({
        text: _("Checking updates"),
        style: "padding: 10px;",
      });
      this.listContainer.add_child(loadingLabel);

      const DEBUG_MODE = false;

      if (DEBUG_MODE) {
        GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1500, () => {
          const fakeApt = [
            "curl (7.88.1-10+deb12u1)",
            "git (1:2.39.2-1.1)",
            "linux-image-amd64 (6.1.90-1)",
            "vlc-plugin-base (3.0.20-1)",
          ];

          const fakeFlatpak = [
            "org.gimp.GIMP (2.10.36)",
            "com.spotify.Client (1.2.31.1205)",
            "org.mozilla.firefox (124.0.1)",
            "org.videolan.VLC (3.0.20)",
          ];

          this._renderUpdates(fakeApt, fakeFlatpak);
          return GLib.SOURCE_REMOVE;
        });
        return;
      }

      checkApt((aptPackages) => {
        checkFlatpak((flatpakPackages) => {
          this._renderUpdates(aptPackages, flatpakPackages);
        });
      });
    }

    _renderUpdates(aptPackages, flatpakPackages) {
      this._clearList();

      let totalUpdates = aptPackages.length + flatpakPackages.length;
      this.label.set_text(`${totalUpdates}`);

      if (totalUpdates > 0) {
        this.icon.icon_name = "software-update-available-symbolic";

        if (aptPackages.length > 0) {
          let aptAccordion = this._createAccordion(
            "Debian Packages:",
            aptPackages,
          );
          this.listContainer.add_child(aptAccordion);
        }

        if (flatpakPackages.length > 0) {
          let flatpakAccordion = this._createAccordion(
            "Flatpak Apps:",
            flatpakPackages,
          );
          this.listContainer.add_child(flatpakAccordion);
        }
      } else {
        this.icon.icon_name = "package-x-generic-symbolic";

        let emptyLabel = new St.Label({
          text: _("Nothing to do"),
          style: "padding: 10px; font-style: italic; color: #888;",
        });
        this.listContainer.add_child(emptyLabel);
      }
    }

    _clearList() {
      let children = this.listContainer.get_children();
      for (let child of children) {
        child.destroy();
      }
    }

    destroy() {
      if (this._timeoutId) {
        GLib.Source.remove(this._timeoutId);
        this._timeoutId = null;
      }
      super.destroy();
    }
  },
);

export default class UpdateExtension extends Extension {
  enable() {
    this._indicator = new UpdateIndicator();
    Main.panel.addToStatusArea(this.uuid, this._indicator);
  }

  disable() {
    this._indicator.destroy();
    this._indicator = null;
  }
}
