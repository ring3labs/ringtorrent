<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="assets/ringtorrent_light.png" />
    <source media="(prefers-color-scheme: dark)" srcset="assets/ringtorrent_dark.png" />
    <img src="assets/ringtorrent_dark.png" width="96" height="96" alt="RingTorrent Triple Ring logo" />
  </picture>
</p>

<h1 align="center">RingTorrent</h1>

<p align="center">
  A clean, fast, completely free, ad-free BitTorrent client for Windows.<br />
  No installer required — download one executable and run.
</p>

<p align="center">
  <a href="https://github.com/ring3labs/ringtorrent/releases/latest">
    <img src="https://img.shields.io/github/v/release/ring3labs/ringtorrent?color=1ed6a4&label=Download" alt="Latest release" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078d4.svg" alt="Windows" />
</p>

---

## Features

- **1-click portable `.exe`** — powered by the built-in Microsoft Edge WebView2 runtime (~18 MB, no Electron bloat, no installer).
- **Solid BitTorrent engine** — uses [libtorrent](https://www.libtorrent.org/) (the same C++ engine behind qBittorrent and Deluge) with full DHT, PEX, LSD, UPnP/NAT-PMP, and protocol encryption.
- **Zero ads, zero paid tiers** — free and open source under MIT.
- **Full `.torrent` & `magnet:` support** — drag-and-drop onto the window, file picker, clipboard auto-fill for magnet links, and selective file download before or during transfer.
- **Live telemetry & inspector** — real-time speed graph (`↓` / `↑`), piece progress map, trackers, peers, sequential download mode, speed limits, and force recheck.
- **Windows integration** — registers in Windows 11 *Open With* and *Default Apps* without admin rights, and brings the existing window to the front when you open another `.torrent` file.
- **Auto-updates via GitHub Releases** — checks `ring3labs/ringtorrent` on startup (optional) with one-click download, `MZ` + `SHA-256` verification, and safe replacement with `.bak` rollback.
- **English & Russian UI** — English by default, switchable anytime in Settings.
- **Auto / Dark / Light themes** — follows your Windows system theme (including the matching **Triple Ring** window icon and titlebar), or override manually in Settings.
- **Safe with OneDrive** — config and fastresume state live in `%LOCALAPPDATA%\RingTorrent` to avoid cloud-sync file locks.

## Download

Grab the latest standalone `RingTorrent.exe` from [GitHub Releases](https://github.com/ring3labs/ringtorrent/releases/latest) and run it directly — no installation needed.

> **Note:** `RingTorrent.exe` is currently unsigned, so Windows SmartScreen may show a warning on first run. You can also build it yourself from source in under a minute using `build.ps1`.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+O` | Open `.torrent` file |
| `Ctrl+M` | Add `magnet:` link |
| `Space` | Pause / resume selected torrent |
| `Delete` | Remove selected torrent |
| `Esc` | Close modal or hide inspector panel |

## Build from Source

Requirements: Windows 10/11, Python 3.11, and Microsoft Edge WebView2 (pre-installed on Windows 11).

```powershell
git clone https://github.com/ring3labs/ringtorrent.git
cd ringtorrent
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

This creates a standalone `RingTorrent.exe` in the project directory (while keeping the Python venv and PyInstaller cache in `%LOCALAPPDATA%\RingTorrentBuild`).

## Releasing a New Version

1. Bump `APP_VERSION` in `updater.py`.
2. Commit and push a version tag:
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```
3. GitHub Actions (`.github/workflows/release.yml`) automatically builds `RingTorrent.exe`, generates `RingTorrent.exe.sha256`, and publishes the release. Installed clients pick it up automatically via **Settings → Updates**.

## Project Structure

- `app.py` — desktop shell (`pywebview`), native dialogs, single-instance IPC, Windows file association, foreground focus
- `engine.py` — `libtorrent` session wrapper, fastresume persistence, selective priorities
- `updater.py` — GitHub Releases & JSON manifest auto-updater with SHA-256 verification
- `ui/` — vanilla HTML/CSS/JS dark interface with live canvas sparkline and EN/RU i18n
- `make_icon.py` — anti-aliased multi-size `.ico` and `.png` generator
- `build.ps1` — repeatable PyInstaller single-file build script

## License

[MIT](LICENSE) — © 2026 ring3labs
