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

- **1-click portable `.exe`** — powered by Windows' built-in Microsoft Edge WebView2 runtime (~20 MB, no Electron bloat, no installer).
- **Custom frameless UI** — custom rounded titlebar, custom dropdowns, toggles, checkboxes, right-click context menu, resizable inspector panel, collapsible folder trees, and 5 accent colors (`Emerald`, `Cyan`, `Violet`, `Amber`, `Rose`).
- **Auto / Dark / Light themes** — follows your Windows system theme including the matching **Triple Ring** window/tray icon and titlebar.
- **English & Russian UI** — English by default, instant live switch in Settings.
- **Full BitTorrent engine ([libtorrent](https://www.libtorrent.org/))** — DHT, PEX, LSD, UPnP/NAT-PMP, encryption, `.torrent` & `magnet:` support, drag-and-drop, selective file trees (virtual `.pad/` files hidden cleanly), and sequential download mode.
- **Power controls** — create your own `.torrent` files, add/remove trackers & force reannounce, per-torrent speed/ratio/seed-time limits, move storage, categories with custom folders, Alt/Turtle speed mode, watch folder auto-add, and cancelable sleep/shutdown after queue completion.
- **Windows integration** — `.torrent` & `magnet:` protocol associations (no admin rights), system tray (`pystray`) with quick menu, native notifications, optional autostart with Windows, window geometry memory, and automatic bring-to-front on open.
- **Deep security scanning** — automatic post-download scan combining **Windows Defender** (`MpCmdRun.exe`, offline & unlimited size), **static checks** (Authenticode digital signature, spoofed double extensions like `.mp4.exe`, RLO tricks), and optional **VirusTotal API v3** (SHA-256 hash check, cached sandbox verdicts, optional upload ≤ 32 MB with user's free API key).
- **Auto-updates via GitHub Releases** — checks `ring3labs/ringtorrent` on startup and every 6 hours, with banner notification, SHA-256 verification, `.bak` backup, and clean PyInstaller self-restart.
- **Safe with OneDrive** — settings and fastresume state live in `%LOCALAPPDATA%\RingTorrent`.

## Download

Grab the latest standalone `RingTorrent.exe` from [GitHub Releases](https://github.com/ring3labs/ringtorrent/releases/latest) and run it directly — no installation needed.

> **Note:** `RingTorrent.exe` is currently unsigned, so Windows SmartScreen may prompt on first run. You can also build it yourself from source using `build.ps1`.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+O` | Open `.torrent` file |
| `Ctrl+M` | Add `magnet:` link |
| `Space` | Pause / resume selected torrent |
| `Delete` | Remove selected torrent |
| `Esc` | Close menus, modals, Settings, or inspector |

## Build from Source

```powershell
git clone https://github.com/ring3labs/ringtorrent.git
cd ringtorrent
powershell -ExecutionPolicy Bypass -File .\build.ps1
```

## Releasing a New Version

1. Bump `APP_VERSION` in `updater.py`.
2. Push a tag (`git tag v2.x.x && git push origin v2.x.x`).
3. GitHub Actions (`.github/workflows/release.yml`) builds `RingTorrent.exe`, generates `RingTorrent.exe.sha256`, and publishes the release.

## Project Structure

- `app.py` — desktop shell (`pywebview`), IPC, JS API bridge, tray, and lifecycle
- `win_integration.py` — Windows registry associations, autostart, DWM chrome, geometry, power actions, and system tray
- `engine.py` — `libtorrent` session wrapper, watch folder, torrent creator, limits, categories, storage move
- `scanner.py` — Windows Defender, static checks, Authenticode signature & VirusTotal API v3 scanner
- `updater.py` — GitHub Releases & JSON manifest auto-updater with SHA-256 check and clean `--onefile` restart
- `ui/` — vanilla HTML/CSS/JS interface (`index.html`, `styles.css`, `features.js`, `app.js`)
- `make_icon.py` — anti-aliased Dark & Light **Triple Ring** icon generator
- `build.ps1` — repeatable PyInstaller single-file build script

## License

[MIT](LICENSE) — © 2026 ring3labs
