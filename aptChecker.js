import Gio from "gi://Gio";

export function checkApt(callback) {
  try {
    let launcher = new Gio.SubprocessLauncher({
      flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_MERGE,
    });

    launcher.setenv("LC_ALL", "C", true);

    let proc = launcher.spawnv(["pkcon", "get-updates"]);

    proc.communicate_utf8_async(null, null, (obj, res) => {
      let packages = [];
      try {
        let [success, stdout] = obj.communicate_utf8_finish(res);
        if (success && stdout) {
          let lines = stdout.split("\n");

          let updateTypes = [
            "Security",
            "Normal",
            "Bugfix",
            "Enhancement",
            "Important",
            "Low",
            "Critical",
          ];

          for (let line of lines) {
            let parts = line.trim().split(/\s+/);

            if (parts.length >= 2 && updateTypes.includes(parts[0])) {
              packages.push(parts[1]);
            }
          }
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
