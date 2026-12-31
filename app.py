from __future__ import annotations

import base64
import json
import os
import socket
import subprocess
import sys
import threading
import webbrowser
from pathlib import Path
from typing import Any

import webview

from engine import TorrentEngine, get_free_space
from updater import APP_VERSION, DEFAULT_UPDATE_REPO, UpdateManager

SINGLE_INSTANCE_PORT = 47831
APP_PROG_ID = "Ring3Labs.RingTorrent.TorrentFile"


def resource_path(rel: str) -> Path:
    base = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    return base / rel


def _launch_command_str() -> str:
    if getattr(sys, "frozen", False):
        return f'"{sys.executable}" "%1"'
    script = str(Path(__file__).resolve())
    return f'"{sys.executable}" "{script}" "%1"'


def is_torrent_associated() -> bool:
    if os.name != "nt":
        return False
    try:
        import winreg

        exe_name = Path(sys.executable).name if getattr(sys, "frozen", False) else "RingTorrent.exe"
        expected_cmd = _launch_command_str()

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent"
        ) as key:
            val, _ = winreg.QueryValueEx(key, "")
            if val != APP_PROG_ID:
                return False

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            rf"Software\Classes\Applications\{exe_name}\shell\open\command",
        ) as key:
            cmd, _ = winreg.QueryValueEx(key, "")
            if cmd != expected_cmd:
                return False

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, r"Software\RegisteredApplications"
        ) as key:
            winreg.QueryValueEx(key, "RingTorrent")

        return True
    except Exception:
        return False


def associate_torrent_ext() -> dict[str, Any]:
    if os.name != "nt":
        return {"error": "Доступно только в Windows"}
    try:
        import ctypes
        import winreg

        exe_name = Path(sys.executable).name if getattr(sys, "frozen", False) else "RingTorrent.exe"
        icon_target = sys.executable if getattr(sys, "frozen", False) else str(
            resource_path("assets/ringtorrent.ico")
        )
        cmd_str = _launch_command_str()

        # 1. File extension & OpenWithProgids
        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent"
        ) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, APP_PROG_ID)
            winreg.SetValueEx(
                key, "Content Type", 0, winreg.REG_SZ, "application/x-bittorrent"
            )

        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent\OpenWithProgids"
        ) as key:
            winreg.SetValueEx(key, APP_PROG_ID, 0, winreg.REG_SZ, "")

        # 2. ProgID definition
        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER, rf"Software\Classes\{APP_PROG_ID}"
        ) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "RingTorrent (.torrent)")
            winreg.SetValueEx(key, "FriendlyTypeName", 0, winreg.REG_SZ, "Торрент-файл RingTorrent")

        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER,
            rf"Software\Classes\{APP_PROG_ID}\DefaultIcon",
        ) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')

        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER,
            rf"Software\Classes\{APP_PROG_ID}\shell\open\command",
        ) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        # 3. Applications registration (makes RingTorrent appear in Windows 11 "Open With")
        app_key_path = rf"Software\Classes\Applications\{exe_name}"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, app_key_path) as key:
            winreg.SetValueEx(key, "FriendlyAppName", 0, winreg.REG_SZ, "RingTorrent")

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key_path}\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key_path}\SupportedTypes") as key:
            winreg.SetValueEx(key, ".torrent", 0, winreg.REG_SZ, "")

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key_path}\shell\open\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        # 4. Windows Default Apps Capabilities registration
        cap_path = r"Software\Ring3Labs\RingTorrent\Capabilities"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, cap_path) as key:
            winreg.SetValueEx(key, "ApplicationName", 0, winreg.REG_SZ, "RingTorrent")
            winreg.SetValueEx(
                key,
                "ApplicationDescription",
                0,
                winreg.REG_SZ,
                "Бесплатный лёгкий BitTorrent-клиент от ring3labs",
            )
            winreg.SetValueEx(key, "ApplicationIcon", 0, winreg.REG_SZ, f'"{icon_target}",0')

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{cap_path}\FileAssociations") as key:
            winreg.SetValueEx(key, ".torrent", 0, winreg.REG_SZ, APP_PROG_ID)

        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER, r"Software\RegisteredApplications"
        ) as key:
            winreg.SetValueEx(key, "RingTorrent", 0, winreg.REG_SZ, cap_path)

        # Notify Windows Shell to refresh file associations
        ctypes.windll.shell32.SHChangeNotify(0x08000000, 0x0000, None, None)
        return {"ok": True}
    except Exception as exc:
        return {"error": f"Не удалось привязать .torrent: {exc}"}


def get_windows_system_theme() -> str:
    """Return 'light' or 'dark' based on Windows app theme preference."""
    if os.name != "nt":
        return "dark"
    try:
        import winreg

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize",
        ) as key:
            val, _ = winreg.QueryValueEx(key, "AppsUseLightTheme")
            return "light" if int(val) == 1 else "dark"
    except Exception:
        return "dark"


def resolve_theme(pref: str) -> str:
    p = (pref or "auto").lower()
    if p in ("light", "dark"):
        return p
    return get_windows_system_theme()


def _find_window_hwnd(title: str = "RingTorrent") -> int:
    import ctypes
    from ctypes import wintypes

    user32 = ctypes.windll.user32
    user32.IsWindowVisible.argtypes = [wintypes.HWND]
    user32.IsWindowVisible.restype = wintypes.BOOL
    user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
    user32.GetWindowThreadProcessId.restype = wintypes.DWORD
    user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
    user32.GetWindowTextLengthW.restype = ctypes.c_int
    user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
    user32.GetWindowTextW.restype = ctypes.c_int
    user32.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
    user32.FindWindowW.restype = wintypes.HWND

    target_hwnd = 0
    my_pid = os.getpid()
    WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)

    def _enum_cb(hwnd: int, _lparam: int) -> bool:
        nonlocal target_hwnd
        if not user32.IsWindowVisible(hwnd):
            return True
        pid = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        if pid.value != my_pid:
            return True
        length = user32.GetWindowTextLengthW(hwnd)
        if length > 0:
            buf = ctypes.create_unicode_buffer(length + 1)
            user32.GetWindowTextW(hwnd, buf, length + 1)
            if title.lower() in buf.value.lower():
                target_hwnd = int(hwnd)
                return False
        return True

    user32.EnumWindows(WNDENUMPROC(_enum_cb), 0)
    if not target_hwnd:
        found = user32.FindWindowW(None, title)
        target_hwnd = int(found) if found else 0
    return target_hwnd


def apply_native_theme_chrome(resolved_theme: str, title: str = "RingTorrent") -> None:
    """Update Windows 11 titlebar dark/light mode and window/taskbar icon live."""
    if os.name != "nt":
        return
    try:
        import ctypes
        from ctypes import wintypes

        hwnd = _find_window_hwnd(title)
        if not hwnd:
            return

        dark_val = ctypes.c_int(0 if resolved_theme == "light" else 1)
        try:
            dwmapi = ctypes.windll.dwmapi
            dwmapi.DwmSetWindowAttribute.argtypes = [
                wintypes.HWND, ctypes.c_uint, ctypes.c_void_p, ctypes.c_uint
            ]
            # DWMWA_USE_IMMERSIVE_DARK_MODE = 20
            dwmapi.DwmSetWindowAttribute(
                wintypes.HWND(hwnd), 20, ctypes.byref(dark_val), ctypes.sizeof(dark_val)
            )
            # DWMWA_WINDOW_CORNER_PREFERENCE = 33 -> DWMWCP_ROUND = 2 (Windows 11 rounded corners)
            corner_pref = ctypes.c_int(2)
            dwmapi.DwmSetWindowAttribute(
                wintypes.HWND(hwnd), 33, ctypes.byref(corner_pref), ctypes.sizeof(corner_pref)
            )
        except Exception:
            pass

        ico_name = "ringtorrent_light.ico" if resolved_theme == "light" else "ringtorrent_dark.ico"
        ico_path = resource_path(f"assets/{ico_name}")
        if not ico_path.exists():
            return

        user32 = ctypes.windll.user32
        user32.LoadImageW.argtypes = [
            wintypes.HINSTANCE, wintypes.LPCWSTR, ctypes.c_uint,
            ctypes.c_int, ctypes.c_int, ctypes.c_uint,
        ]
        user32.LoadImageW.restype = wintypes.HANDLE
        user32.SendMessageW.argtypes = [
            wintypes.HWND, ctypes.c_uint, wintypes.WPARAM, wintypes.LPARAM
        ]
        user32.SendMessageW.restype = wintypes.LPARAM

        h_small = user32.LoadImageW(None, str(ico_path), 1, 16, 16, 0x0010)
        h_big = user32.LoadImageW(None, str(ico_path), 1, 32, 32, 0x0010)
        if h_small:
            user32.SendMessageW(wintypes.HWND(hwnd), 0x0080, 0, h_small)
        if h_big:
            user32.SendMessageW(wintypes.HWND(hwnd), 0x0080, 1, h_big)
    except Exception:
        pass


def bring_window_to_front(window: webview.Window | None, title: str = "RingTorrent") -> None:
    """Reliably restore and focus our window on Windows 10/11."""
    if window is not None:
        try:
            window.restore()
        except Exception:
            pass
        try:
            window.show()
        except Exception:
            pass
        try:
            window.on_top = True
            window.on_top = False
        except Exception:
            pass

    if os.name != "nt":
        return

    try:
        import ctypes
        from ctypes import wintypes

        user32 = ctypes.windll.user32
        kernel32 = ctypes.windll.kernel32

        # Proper 64-bit HWND signatures so -1/-2 and >32-bit handles never truncate
        user32.IsWindowVisible.argtypes = [wintypes.HWND]
        user32.IsWindowVisible.restype = wintypes.BOOL
        user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
        user32.GetWindowThreadProcessId.restype = wintypes.DWORD
        user32.GetWindowTextLengthW.argtypes = [wintypes.HWND]
        user32.GetWindowTextLengthW.restype = ctypes.c_int
        user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
        user32.GetWindowTextW.restype = ctypes.c_int
        user32.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
        user32.FindWindowW.restype = wintypes.HWND
        user32.IsIconic.argtypes = [wintypes.HWND]
        user32.IsIconic.restype = wintypes.BOOL
        user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
        user32.ShowWindow.restype = wintypes.BOOL
        user32.GetForegroundWindow.argtypes = []
        user32.GetForegroundWindow.restype = wintypes.HWND
        user32.AttachThreadInput.argtypes = [wintypes.DWORD, wintypes.DWORD, wintypes.BOOL]
        user32.AttachThreadInput.restype = wintypes.BOOL
        user32.SetWindowPos.argtypes = [
            wintypes.HWND, wintypes.HWND,
            ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int,
            ctypes.c_uint,
        ]
        user32.SetWindowPos.restype = wintypes.BOOL
        user32.BringWindowToTop.argtypes = [wintypes.HWND]
        user32.BringWindowToTop.restype = wintypes.BOOL
        user32.SetForegroundWindow.argtypes = [wintypes.HWND]
        user32.SetForegroundWindow.restype = wintypes.BOOL
        user32.SetActiveWindow.argtypes = [wintypes.HWND]
        user32.SetActiveWindow.restype = wintypes.HWND

        target_hwnd = None
        my_pid = os.getpid()
        WNDENUMPROC = ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)

        def _enum_cb(hwnd: int, _lparam: int) -> bool:
            nonlocal target_hwnd
            if not user32.IsWindowVisible(hwnd):
                return True
            pid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
            if pid.value != my_pid:
                return True
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buf = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buf, length + 1)
                if title.lower() in buf.value.lower():
                    target_hwnd = hwnd
                    return False
            return True

        user32.EnumWindows(WNDENUMPROC(_enum_cb), 0)
        if not target_hwnd:
            target_hwnd = user32.FindWindowW(None, title)
        if not target_hwnd:
            return

        SW_RESTORE = 9
        SW_SHOW = 5
        HWND_TOPMOST = wintypes.HWND(-1)
        HWND_NOTOPMOST = wintypes.HWND(-2)
        SWP_NOMOVE = 0x0002
        SWP_NOSIZE = 0x0001
        SWP_SHOWWINDOW = 0x0040

        if user32.IsIconic(target_hwnd):
            user32.ShowWindow(target_hwnd, SW_RESTORE)
        else:
            user32.ShowWindow(target_hwnd, SW_SHOW)

        fg_hwnd = user32.GetForegroundWindow()
        fg_tid = user32.GetWindowThreadProcessId(fg_hwnd, None) if fg_hwnd else 0
        my_tid = kernel32.GetCurrentThreadId()
        attached = False
        if fg_tid and fg_tid != my_tid:
            attached = bool(user32.AttachThreadInput(my_tid, fg_tid, True))
        try:
            user32.SetWindowPos(
                target_hwnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW
            )
            user32.SetWindowPos(
                target_hwnd, HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW
            )
            user32.BringWindowToTop(target_hwnd)
            user32.SetForegroundWindow(target_hwnd)
            user32.SetActiveWindow(target_hwnd)
        finally:
            if attached:
                user32.AttachThreadInput(my_tid, fg_tid, False)
    except Exception:
        pass


def try_forward_to_existing_instance(args: list[str]) -> bool:
    """If RingTorrent is already running, hand off foreground permission, forward args, and exit."""
    payload = json.dumps({"args": args}, ensure_ascii=False).encode("utf-8")
    try:
        if os.name == "nt":
            try:
                import ctypes
                ctypes.windll.user32.AllowSetForegroundWindow(-1)  # ASFW_ANY
            except Exception:
                pass
        with socket.create_connection(("127.0.0.1", SINGLE_INSTANCE_PORT), timeout=0.6) as sock:
            sock.sendall(payload)
            ack = sock.recv(16)
            return ack == b"OK"
    except Exception:
        return False


class RingTorrentAPI:
    def __init__(self, engine: TorrentEngine, updater: UpdateManager, initial_args: list[str]) -> None:
        self._engine = engine
        self._updater = updater
        self._window: webview.Window | None = None
        self._pending_opens: list[dict[str, Any]] = []
        self._lock = threading.Lock()
        for arg in initial_args:
            self._queue_cli_arg(arg, push_live=False)

    def attach_window(self, window: webview.Window) -> None:
        self._window = window

    def _build_payload_for_arg(self, arg: str) -> dict[str, Any] | None:
        s = (arg or "").strip()
        if not s:
            return None
        if s.lower().startswith("magnet:?"):
            return {"type": "magnet", "uri": s}
        p = Path(s)
        if p.exists() and p.suffix.lower() == ".torrent":
            return self._engine.inspect_torrent_file(str(p))
        return None

    def _queue_cli_arg(self, arg: str, push_live: bool = True) -> None:
        payload = self._build_payload_for_arg(arg)
        if not payload:
            return
        if push_live and self._window is not None:
            try:
                js_data = json.dumps(payload, ensure_ascii=False)
                self._window.evaluate_js(
                    f"window.__ringTorrentOpenPayload && window.__ringTorrentOpenPayload({js_data});"
                )
                bring_window_to_front(self._window)
                return
            except Exception:
                pass
        with self._lock:
            self._pending_opens.append(payload)

    def handle_forwarded_args(self, args: list[str]) -> None:
        if args:
            for arg in args:
                self._queue_cli_arg(arg, push_live=True)
        bring_window_to_front(self._window)

    # ---- JS-callable methods ----
    def consume_pending_opens(self) -> list[dict[str, Any]]:
        with self._lock:
            out = list(self._pending_opens)
            self._pending_opens.clear()
        if out:
            bring_window_to_front(self._window)
        return out

    def get_snapshot(self) -> dict[str, Any]:
        return self._engine.get_snapshot()

    def get_torrent_details(self, ih: str) -> dict[str, Any] | None:
        return self._engine.get_torrent_details(ih)

    def get_settings(self) -> dict[str, Any]:
        return self._engine.get_settings()

    def save_settings(self, payload: dict[str, Any]) -> dict[str, Any]:
        try:
            saved = self._engine.update_settings(payload)
            return {"ok": True, "settings": saved}
        except Exception as exc:
            return {"error": str(exc)}

    def get_free_space(self, path_str: str) -> int:
        return get_free_space(path_str)

    def pick_and_inspect_torrent(self) -> dict[str, Any] | None:
        if not self._window:
            return None
        dialog_type = getattr(getattr(webview, "FileDialog", None), "OPEN", webview.OPEN_DIALOG)
        result = self._window.create_file_dialog(
            dialog_type,
            allow_multiple=False,
            file_types=("Torrent files (*.torrent)", "All files (*.*)"),
        )
        if not result:
            return None
        path = result[0] if isinstance(result, (list, tuple)) else str(result)
        return self._engine.inspect_torrent_file(path)

    def inspect_torrent_bytes(self, filename: str, content_b64: str) -> dict[str, Any]:
        try:
            raw = base64.b64decode(content_b64)
        except Exception as exc:
            return {"error": f"Ошибка декодирования файла: {exc}"}
        return self._engine.inspect_torrent_bytes(filename, raw)

    def pick_folder(self, initial_dir: str = "") -> str | None:
        if not self._window:
            return None
        start_dir = initial_dir if (initial_dir and Path(initial_dir).exists()) else ""
        dialog_type = getattr(getattr(webview, "FileDialog", None), "FOLDER", webview.FOLDER_DIALOG)
        result = self._window.create_file_dialog(
            dialog_type,
            directory=start_dir,
        )
        if not result:
            return None
        return result[0] if isinstance(result, (list, tuple)) else str(result)

    def add_torrent(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._engine.add_torrent(
            token=str(payload.get("token", "")),
            save_path=str(payload.get("save_path", "")),
            selected_indices=payload.get("selected_indices"),
            start_now=bool(payload.get("start_now", True)),
            sequential=bool(payload.get("sequential", False)),
        )

    def add_magnet(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._engine.add_magnet(
            uri=str(payload.get("uri", "")),
            save_path=str(payload.get("save_path", "")),
            start_now=bool(payload.get("start_now", True)),
            sequential=bool(payload.get("sequential", False)),
        )

    def toggle_pause(self, ih: str) -> dict[str, Any]:
        return self._engine.toggle_pause(ih)

    def pause_all(self) -> dict[str, Any]:
        self._engine.pause_all()
        return {"ok": True}

    def resume_all(self) -> dict[str, Any]:
        self._engine.resume_all()
        return {"ok": True}

    def remove_torrent(self, ih: str, delete_files: bool = False) -> dict[str, Any]:
        return self._engine.remove_torrent(ih, bool(delete_files))

    def recheck_torrent(self, ih: str) -> dict[str, Any]:
        return self._engine.recheck_torrent(ih)

    def set_sequential(self, ih: str, enabled: bool) -> dict[str, Any]:
        return self._engine.set_sequential(ih, bool(enabled))

    def set_file_priorities(self, ih: str, priorities: list[int]) -> dict[str, Any]:
        return self._engine.set_file_priorities(ih, priorities)

    def open_folder(self, ih: str) -> dict[str, Any]:
        target = self._engine.get_open_target(ih)
        if not target:
            return {"error": "Папка ещё не создана на диске"}
        try:
            p = Path(target)
            if p.is_file():
                subprocess.Popen(f'explorer.exe /select,"{p}"')
            else:
                os.startfile(str(p))  # type: ignore[attr-defined]
            return {"ok": True}
        except Exception as exc:
            return {"error": f"Не удалось открыть папку: {exc}"}

    def open_data_dir(self) -> dict[str, Any]:
        try:
            os.startfile(str(self._engine.data_dir))  # type: ignore[attr-defined]
            return {"ok": True}
        except Exception as exc:
            return {"error": str(exc)}

    def is_associated(self) -> bool:
        return is_torrent_associated()

    def associate_torrent_ext(self) -> dict[str, Any]:
        return associate_torrent_ext()

    # ---- App info & Auto-update ----
    def get_app_info(self) -> dict[str, Any]:
        return {
            "version": APP_VERSION,
            "is_frozen": bool(getattr(sys, "frozen", False)),
        }

    def check_for_updates(self, source: str = "") -> dict[str, Any]:
        url = (
            (source or "").strip()
            or str(self._engine.get_settings().get("update_url") or "").strip()
            or DEFAULT_UPDATE_REPO
        )
        return self._updater.check_for_updates(url)

    def start_update_download(self, download_url: str, sha256: str = "") -> dict[str, Any]:
        return self._updater.start_download(download_url, sha256)

    def get_update_download_state(self) -> dict[str, Any]:
        return self._updater.get_download_state()

    def apply_update_and_restart(self) -> dict[str, Any]:
        res = self._updater.apply_update_and_restart()
        if res.get("ok") and self._window is not None:
            def _close_soon() -> None:
                try:
                    self._window.destroy()
                except Exception:
                    pass
            threading.Timer(0.25, _close_soon).start()
        return res

    def open_external_url(self, url: str) -> dict[str, Any]:
        clean = (url or "").strip()
        if not (clean.startswith("https://") or clean.startswith("http://")):
            return {"error": "Invalid URL"}
        try:
            webbrowser.open(clean)
            return {"ok": True}
        except Exception as exc:
            return {"error": str(exc)}

    def get_system_theme(self) -> str:
        return get_windows_system_theme()

    def apply_theme_chrome(self, resolved_theme: str) -> dict[str, Any]:
        theme = "light" if str(resolved_theme).lower() == "light" else "dark"
        apply_native_theme_chrome(theme)
        return {"ok": True, "theme": theme}

    # ---- Custom Window Controls ----
    def win_minimize(self) -> dict[str, Any]:
        if self._window is not None:
            try:
                self._window.minimize()
            except Exception:
                pass
        return {"ok": True}

    def win_is_maximized(self) -> bool:
        if os.name == "nt":
            try:
                import ctypes
                from ctypes import wintypes

                hwnd = _find_window_hwnd("RingTorrent")
                if hwnd:
                    u32 = ctypes.windll.user32
                    u32.IsZoomed.argtypes = [wintypes.HWND]
                    u32.IsZoomed.restype = wintypes.BOOL
                    return bool(u32.IsZoomed(hwnd))
            except Exception:
                pass
        return bool(getattr(self, "_is_maximized", False))

    def win_toggle_maximize(self) -> dict[str, Any]:
        is_max = self.win_is_maximized()
        if self._window is not None:
            try:
                if is_max:
                    self._window.restore()
                else:
                    self._window.maximize()
                self._is_maximized = not is_max
                return {"ok": True, "maximized": not is_max}
            except Exception:
                pass
        return {"ok": False, "maximized": is_max}

    def win_close(self) -> dict[str, Any]:
        if self._window is not None:
            def _destroy() -> None:
                try:
                    self._window.destroy()
                except Exception:
                    pass
            threading.Timer(0.05, _destroy).start()
        return {"ok": True}


def start_ipc_server(api: RingTorrentAPI, stop_event: threading.Event) -> None:
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        srv.bind(("127.0.0.1", SINGLE_INSTANCE_PORT))
        srv.listen(5)
        srv.settimeout(0.5)
    except Exception:
        return

    def _serve() -> None:
        while not stop_event.is_set():
            try:
                conn, _ = srv.accept()
            except socket.timeout:
                continue
            except Exception:
                break
            try:
                data = conn.recv(65536)
                conn.sendall(b"OK")
                msg = json.loads(data.decode("utf-8"))
                args = msg.get("args", [])
                if isinstance(args, list):
                    api.handle_forwarded_args([str(x) for x in args])
            except Exception:
                pass
            finally:
                try:
                    conn.close()
                except Exception:
                    pass
        try:
            srv.close()
        except Exception:
            pass

    threading.Thread(target=_serve, daemon=True).start()


def main() -> None:
    cli_args = sys.argv[1:]
    if try_forward_to_existing_instance(cli_args):
        return

    # Register RingTorrent in Windows Open With / Default Apps automatically if missing or moved
    if getattr(sys, "frozen", False) and not is_torrent_associated():
        try:
            associate_torrent_ext()
        except Exception:
            pass

    stop_event = threading.Event()
    engine = TorrentEngine()
    updater = UpdateManager(engine.data_dir)
    api = RingTorrentAPI(engine, updater, cli_args)
    start_ipc_server(api, stop_event)

    initial_theme = resolve_theme(str(engine.get_settings().get("theme", "auto")))
    initial_bg = "#f3f6fa" if initial_theme == "light" else "#0a0c10"
    icon_name = "ringtorrent_light.ico" if initial_theme == "light" else "ringtorrent_dark.ico"

    ui_index = resource_path("ui/index.html")
    window = webview.create_window(
        title="RingTorrent",
        url=str(ui_index),
        js_api=api,
        width=1180,
        height=760,
        min_size=(880, 580),
        frameless=True,
        easy_drag=False,
        resizable=True,
        background_color=initial_bg,
    )
    api.attach_window(window)

    def _on_closed() -> None:
        stop_event.set()
        engine.shutdown()

    window.events.closed += _on_closed

    def _on_shown() -> None:
        apply_native_theme_chrome(initial_theme)
        if cli_args:
            bring_window_to_front(window)

    window.events.shown += _on_shown

    icon_file = resource_path(f"assets/{icon_name}")
    if not icon_file.exists():
        icon_file = resource_path("assets/ringtorrent.ico")
    try:
        webview.start(
            gui="edgechromium",
            http_server=True,
            icon=str(icon_file) if icon_file.exists() else None,
            debug=False,
        )
    finally:
        stop_event.set()
        engine.shutdown()


if __name__ == "__main__":
    main()
