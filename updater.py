from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

APP_VERSION = "1.4.0"
DEFAULT_UPDATE_REPO = "ring3labs/ringtorrent"
USER_AGENT = f"RingTorrent/{APP_VERSION}"


def _clean_pyinstaller_env() -> dict[str, str]:
    """Strip inherited PyInstaller --onefile env vars so the restarted exe unpacks fresh."""
    env = {}
    for k, v in os.environ.items():
        ku = k.upper()
        if ku.startswith("_MEI") or ku.startswith("_PYI_") or ku.startswith("PYINSTALLER_"):
            continue
        env[k] = v
    env["PYINSTALLER_RESET_ENVIRONMENT"] = "1"
    return env


def parse_version(raw: str) -> tuple[int, ...]:
    cleaned = (raw or "").strip().lstrip("vV")
    parts = re.findall(r"\d+", cleaned.split("-")[0].split("+")[0])
    return tuple(int(p) for p in parts) if parts else (0,)


def is_newer_version(remote: str, current: str = APP_VERSION) -> bool:
    r = parse_version(remote)
    c = parse_version(current)
    max_len = max(len(r), len(c))
    r_pad = r + (0,) * (max_len - len(r))
    c_pad = c + (0,) * (max_len - len(c))
    return r_pad > c_pad


def _is_allowed_url(url: str) -> bool:
    try:
        parsed = urllib.parse.urlparse(url)
    except Exception:
        return False
    if parsed.scheme == "https" and parsed.netloc:
        return True
    if parsed.scheme == "http" and parsed.hostname in ("127.0.0.1", "localhost"):
        return True
    return False


def resolve_update_source(raw: str) -> tuple[str, str] | tuple[None, None]:
    """Return ('github', api_url) or ('manifest', url), or (None, None) if empty/invalid."""
    s = (raw or "").strip()
    if not s:
        return (None, None)

    # Shorthand: owner/repo
    if re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", s):
        return ("github", f"https://api.github.com/repos/{s}/releases/latest")

    # Full GitHub repo URL
    m = re.match(r"^https://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?/?$", s)
    if m:
        return ("github", f"https://api.github.com/repos/{m.group(1)}/{m.group(2)}/releases/latest")

    # Direct GitHub API URL
    if s.startswith("https://api.github.com/repos/") and "/releases" in s:
        return ("github", s)

    if _is_allowed_url(s):
        return ("manifest", s)

    return (None, None)


class UpdateManager:
    def __init__(self, data_dir: Path) -> None:
        self.updates_dir = data_dir / "updates"
        self.updates_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._download_state: dict[str, Any] = {
            "status": "idle",  # idle | downloading | ready | error
            "progress": 0.0,
            "error": "",
            "file_path": "",
        }

    def get_download_state(self) -> dict[str, Any]:
        with self._lock:
            return dict(self._download_state)

    def check_for_updates(self, source: str) -> dict[str, Any]:
        kind, url = resolve_update_source(source)
        if not (source or "").strip():
            return {
                "status": "unconfigured",
                "current_version": APP_VERSION,
            }
        if not kind or not url:
            return {
                "status": "error",
                "current_version": APP_VERSION,
                "error": "invalid_url",
            }

        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/vnd.github+json, application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                body = resp.read(2 * 1024 * 1024)
            data = json.loads(body.decode("utf-8"))
        except urllib.error.HTTPError as exc:
            return {
                "status": "error",
                "current_version": APP_VERSION,
                "error": f"HTTP {exc.code}",
            }
        except Exception as exc:
            return {
                "status": "error",
                "current_version": APP_VERSION,
                "error": str(exc),
            }

        if kind == "github":
            latest_ver = str(data.get("tag_name") or data.get("name") or "").strip()
            notes = str(data.get("body") or "").strip()
            release_page = str(data.get("html_url") or "")
            download_url = ""
            sha256 = ""
            for asset in data.get("assets") or []:
                aname = str(asset.get("name") or "").lower()
                if aname.endswith(".exe"):
                    download_url = str(asset.get("browser_download_url") or "")
                    digest = str(asset.get("digest") or "")
                    if digest.lower().startswith("sha256:"):
                        sha256 = digest.split(":", 1)[1].strip()
                    break
        else:
            latest_ver = str(data.get("version") or "").strip()
            notes = str(data.get("notes") or "").strip()
            release_page = str(data.get("release_url") or "")
            download_url = str(data.get("download_url") or "").strip()
            sha256 = str(data.get("sha256") or "").strip()

        if not latest_ver:
            return {
                "status": "error",
                "current_version": APP_VERSION,
                "error": "missing_version",
            }

        if is_newer_version(latest_ver, APP_VERSION):
            return {
                "status": "available",
                "current_version": APP_VERSION,
                "latest_version": latest_ver.lstrip("vV"),
                "notes": notes[:1200],
                "download_url": download_url if _is_allowed_url(download_url) else "",
                "release_url": release_page if _is_allowed_url(release_page) else "",
                "sha256": sha256.lower(),
            }

        return {
            "status": "up_to_date",
            "current_version": APP_VERSION,
            "latest_version": latest_ver.lstrip("vV"),
        }

    def start_download(self, download_url: str, expected_sha256: str = "") -> dict[str, Any]:
        if not _is_allowed_url(download_url):
            return {"error": "invalid_url"}
        with self._lock:
            if self._download_state["status"] == "downloading":
                return {"ok": True, "already_running": True}
            self._download_state = {
                "status": "downloading",
                "progress": 0.0,
                "error": "",
                "file_path": "",
            }

        def _worker() -> None:
            dest = self.updates_dir / "RingTorrent_new.exe"
            tmp = self.updates_dir / "RingTorrent_new.part"
            try:
                req = urllib.request.Request(download_url, headers={"User-Agent": USER_AGENT})
                hasher = hashlib.sha256()
                with urllib.request.urlopen(req, timeout=30) as resp:
                    total = int(resp.headers.get("Content-Length") or 0)
                    done = 0
                    with tmp.open("wb") as fh:
                        while True:
                            chunk = resp.read(65536)
                            if not chunk:
                                break
                            fh.write(chunk)
                            hasher.update(chunk)
                            done += len(chunk)
                            if total > 0:
                                with self._lock:
                                    self._download_state["progress"] = min(0.99, done / total)

                # Sanity-check Windows PE executable header
                with tmp.open("rb") as fh:
                    magic = fh.read(2)
                if magic != b"MZ":
                    tmp.unlink(missing_ok=True)
                    raise ValueError("Downloaded file is not a valid Windows executable")

                actual_sha = hasher.hexdigest().lower()
                if expected_sha256 and actual_sha != expected_sha256.strip().lower():
                    tmp.unlink(missing_ok=True)
                    raise ValueError("SHA-256 checksum mismatch")

                tmp.replace(dest)
                with self._lock:
                    self._download_state = {
                        "status": "ready",
                        "progress": 1.0,
                        "error": "",
                        "file_path": str(dest),
                    }
            except Exception as exc:
                try:
                    tmp.unlink(missing_ok=True)
                except Exception:
                    pass
                with self._lock:
                    self._download_state = {
                        "status": "error",
                        "progress": 0.0,
                        "error": str(exc),
                        "file_path": "",
                    }

        threading.Thread(target=_worker, daemon=True).start()
        return {"ok": True}

    def apply_update_and_restart(self) -> dict[str, Any]:
        if not getattr(sys, "frozen", False):
            return {"error": "not_frozen"}
        with self._lock:
            new_exe = Path(self._download_state.get("file_path") or "")
        if not new_exe.exists():
            return {"error": "missing_file"}

        target_exe = Path(sys.executable)
        backup_exe = target_exe.with_suffix(".exe.bak")
        pid = os.getpid()
        script_path = self.updates_dir / "apply_update.cmd"

        script = (
            "@echo off\r\n"
            "chcp 65001 >NUL\r\n"
            "setlocal\r\n"
            'set "_MEIPASS2="\r\n'
            'set "_PYI_APPLICATION_HOME_DIR="\r\n'
            'set "_PYI_PARENT_PROCESS_LEVEL="\r\n'
            'set "_PYI_ARCHIVE_FILE="\r\n'
            'set "_PYI_SPLASH_IPC="\r\n'
            'set "PYINSTALLER_RESET_ENVIRONMENT=1"\r\n'
            f"set PID={pid}\r\n"
            ":wait_loop\r\n"
            'tasklist /FI "PID eq %PID%" 2>NUL | find "%PID%" >NUL\r\n'
            "if not errorlevel 1 (\r\n"
            "  timeout /t 1 /nobreak >NUL\r\n"
            "  goto wait_loop\r\n"
            ")\r\n"
            "timeout /t 1 /nobreak >NUL\r\n"
            "set /a TRIES=0\r\n"
            ":replace_loop\r\n"
            "set /a TRIES+=1\r\n"
            f'if exist "{backup_exe}" del /f /q "{backup_exe}" >NUL 2>&1\r\n'
            f'move /y "{target_exe}" "{backup_exe}" >NUL 2>&1\r\n'
            "if errorlevel 1 (\r\n"
            "  if %TRIES% LSS 10 (\r\n"
            "    timeout /t 1 /nobreak >NUL\r\n"
            "    goto replace_loop\r\n"
            "  )\r\n"
            ")\r\n"
            f'copy /y "{new_exe}" "{target_exe}" >NUL\r\n'
            f'if not exist "{target_exe}" move /y "{backup_exe}" "{target_exe}" >NUL\r\n'
            f'start "" /D "{target_exe.parent}" "{target_exe}"\r\n'
            f'del /f /q "{new_exe}" >NUL 2>&1\r\n'
            'del /f /q "%~f0" >NUL 2>&1\r\n'
        )
        script_path.write_text(script, encoding="utf-8")
        subprocess.Popen(
            ["cmd.exe", "/c", str(script_path)],
            cwd=str(target_exe.parent),
            env=_clean_pyinstaller_env(),
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        return {"ok": True}
