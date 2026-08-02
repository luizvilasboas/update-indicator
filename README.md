# update-indicator

GNOME Shell extension that shows pending Debian and Flatpak package updates in your top bar.

## Appendix

Similar to the Debian Linux Updates Indicator extension, but tailored to track both Debian (via `pkcon`) and Flatpak updates simultaneously in GNOME Shell.

## Features

- Displays total count of pending updates in the GNOME top bar panel
- Checks for system package updates (Debian / APT via PackageKit `pkcon`)
- Checks for Flatpak application updates
- Collapsible accordion sections for Debian packages and Flatpak apps
- Manual update check trigger via drop-down menu
- Automatic periodic background check every 30 minutes

## Tech Stack

**Languages:** JavaScript (GNOME Shell / GJS)

## Installation

Clone the project

```bash
git clone https://codeberg.org/luizvilasboas/update-indicator.git
```

Go to the project directory

```bash
cd update-indicator
```

Install the extension to your GNOME Shell directory

```bash
mkdir -p ~/.local/share/gnome-shell/extensions/
cp -r . ~/.local/share/gnome-shell/extensions/update-indicator@luizvilasboas.codeberg.org
```

Enable the extension

```bash
gnome-extensions enable update-indicator@luizvilasboas.codeberg.org
```

## Contributing

If you have a suggestion that would make this better, please fork the repo and create a pull request.

## License

[LGPLv2.1](https://codeberg.org/luizvilasboas/update-indicator/src/branch/main/LICENSE)
