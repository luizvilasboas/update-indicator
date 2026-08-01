import Gio from "gi://Gio";
import GLib from "gi://GLib";

export function checkFlatpak(callback) {
  if (!GLib.find_program_in_path("flatpak")) {
    callback([]);
    return;
  }

  try {
    let proc = new Gio.Subprocess({
      argv: ["flatpak", "update", "--no-deploy"],
      flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_MERGE,
    });
    proc.init(null);
    proc.communicate_utf8_async(null, null, (obj, res) => {
      let packages = [];
      try {
        let [success, stdout] = obj.communicate_utf8_finish(res);
        if (success && stdout) {
          let lines = stdout.split("\n");
          lines.forEach((line) => {
            let columns = line.trim().split(/\s+/);
            if (columns.length >= 2 && columns[0].includes(".")) {
              packages.push(`${columns[1]} (${columns[0]})`);
            }
          });
        }
      } catch (e) {
        console.error(e);
      }
      callback(packages);
    });
  } catch (e) {
    console.error(e);
    callback([]);
  }
}
