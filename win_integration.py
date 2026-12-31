from __future__ import annotations

import os
import subprocess
import sys
import threading
from pathlib import Path
from typing import Any, Callable

APP_PROG_ID = "Ring3Labs.RingTorrent.TorrentFile"
MAGNET_PROG_ID = "Ring3Labs.RingTorrent.Magnet"
RUN_KEY_NAME = "RingTorrent"


def resource_path(rel: str) -> Path:
    base = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    return base / rel


def _launch_command_str(extra_args: str = '"%1"') -> str:
    if getattr(sys, "frozen", False):
        base = f'"{sys.executable}"'
    else:
        script = str(Path(__file__).resolve().parent / "app.py")
        base = f'"{sys.executable}" "{script}"'
    return f"{base} {extra_args}".strip()


def get_windows_system_theme() -> str:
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


def _notify_shell() -> None:
    if os.name != "nt":
        return
    try:
        import ctypes

        ctypes.windll.shell32.SHChangeNotify(0x08000000, 0x0000, None, None)
    except Exception:
        pass


# ---- .torrent association ----
def is_torrent_associated() -> bool:
    if os.name != "nt":
        return False
    try:
        import winreg

        exe_name = Path(sys.executable).name if getattr(sys, "frozen", False) else "RingTorrent.exe"
        expected_cmd = _launch_command_str('"%1"')

        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent") as key:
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

        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\RegisteredApplications") as key:
            winreg.QueryValueEx(key, "RingTorrent")

        return True
    except Exception:
        return False


def associate_torrent_ext() -> dict[str, Any]:
    if os.name != "nt":
        return {"error": "Windows only"}
    try:
        import winreg

        exe_name = Path(sys.executable).name if getattr(sys, "frozen", False) else "RingTorrent.exe"
        icon_target = sys.executable if getattr(sys, "frozen", False) else str(
            resource_path("assets/ringtorrent.ico")
        )
        cmd_str = _launch_command_str('"%1"')

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, APP_PROG_ID)
            winreg.SetValueEx(key, "Content Type", 0, winreg.REG_SZ, "application/x-bittorrent")

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\.torrent\OpenWithProgids") as key:
            winreg.SetValueEx(key, APP_PROG_ID, 0, winreg.REG_SZ, "")

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{APP_PROG_ID}") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "RingTorrent (.torrent)")
            winreg.SetValueEx(key, "FriendlyTypeName", 0, winreg.REG_SZ, "RingTorrent Torrent File")

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{APP_PROG_ID}\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')

        with winreg.CreateKey(
            winreg.HKEY_CURRENT_USER, rf"Software\Classes\{APP_PROG_ID}\shell\open\command"
        ) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        app_key = rf"Software\Classes\Applications\{exe_name}"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, app_key) as key:
            winreg.SetValueEx(key, "FriendlyAppName", 0, winreg.REG_SZ, "RingTorrent")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key}\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key}\SupportedTypes") as key:
            winreg.SetValueEx(key, ".torrent", 0, winreg.REG_SZ, "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{app_key}\shell\open\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        cap_path = r"Software\Ring3Labs\RingTorrent\Capabilities"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, cap_path) as key:
            winreg.SetValueEx(key, "ApplicationName", 0, winreg.REG_SZ, "RingTorrent")
            winreg.SetValueEx(key, "ApplicationDescription", 0, winreg.REG_SZ, "Free lightweight BitTorrent client by ring3labs")
            winreg.SetValueEx(key, "ApplicationIcon", 0, winreg.REG_SZ, f'"{icon_target}",0')
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{cap_path}\FileAssociations") as key:
            winreg.SetValueEx(key, ".torrent", 0, winreg.REG_SZ, APP_PROG_ID)
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\RegisteredApplications") as key:
            winreg.SetValueEx(key, "RingTorrent", 0, winreg.REG_SZ, cap_path)

        _notify_shell()
        return {"ok": True}
    except Exception as exc:
        return {"error": str(exc)}


# ---- magnet: protocol association ----
def is_magnet_associated() -> bool:
    if os.name != "nt":
        return False
    try:
        import winreg

        expected_cmd = _launch_command_str('"%1"')
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\magnet\shell\open\command") as key:
            cmd, _ = winreg.QueryValueEx(key, "")
            return cmd == expected_cmd
    except Exception:
        return False


def associate_magnet_protocol() -> dict[str, Any]:
    if os.name != "nt":
        return {"error": "Windows only"}
    try:
        import winreg

        icon_target = sys.executable if getattr(sys, "frozen", False) else str(
            resource_path("assets/ringtorrent.ico")
        )
        cmd_str = _launch_command_str('"%1"')

        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\magnet") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "URL:Magnet Protocol")
            winreg.SetValueEx(key, "URL Protocol", 0, winreg.REG_SZ, "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\magnet\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\magnet\shell\open\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        cap_path = r"Software\Ring3Labs\RingTorrent\Capabilities"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"{cap_path}\URLAssociations") as key:
            winreg.SetValueEx(key, "magnet", 0, winreg.REG_SZ, MAGNET_PROG_ID)
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{MAGNET_PROG_ID}") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, "RingTorrent Magnet Link")
            winreg.SetValueEx(key, "URL Protocol", 0, winreg.REG_SZ, "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{MAGNET_PROG_ID}\DefaultIcon") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, f'"{icon_target}",0')
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{MAGNET_PROG_ID}\shell\open\command") as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, cmd_str)

        _notify_shell()
        return {"ok": True}
    except Exception as exc:
        return {"error": str(exc)}


# ---- Auto-start with Windows ----
def is_autostart_enabled() -> bool:
    if os.name != "nt":
        return False
    try:
        import winreg

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            r"Software\Microsoft\Windows\CurrentVersion\Run",
        ) as key:
            val, _ = winreg.QueryValueEx(key, RUN_KEY_NAME)
            return bool(val)
    except Exception:
        return False


def set_autostart(enabled: bool) -> dict[str, Any]:
    if os.name != "nt":
        return {"error": "Windows only"}
    try:
        import winreg

        run_path = r"Software\Microsoft\Windows\CurrentVersion\Run"
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, run_path) as key:
            if enabled:
                cmd = _launch_command_str("--minimized")
                winreg.SetValueEx(key, RUN_KEY_NAME, 0, winreg.REG_SZ, cmd)
            else:
                try:
                    winreg.DeleteValue(key, RUN_KEY_NAME)
                except FileNotFoundError:
                    pass
        return {"ok": True, "enabled": bool(enabled)}
    except Exception as exc:
        return {"error": str(exc)}


# ---- Window Handle / Theme / Geometry ----
def find_window_hwnd(title: str = "RingTorrent") -> int:
    if os.name != "nt":
        return 0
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
    if os.name != "nt":
        return
    try:
        import ctypes
        from ctypes import wintypes

        hwnd = find_window_hwnd(title)
        if not hwnd:
            return

        dark_val = ctypes.c_int(0 if resolved_theme == "light" else 1)
        try:
            dwmapi = ctypes.windll.dwmapi
            dwmapi.DwmSetWindowAttribute.argtypes = [
                wintypes.HWND, ctypes.c_uint, ctypes.c_void_p, ctypes.c_uint
            ]
            dwmapi.DwmSetWindowAttribute(
                wintypes.HWND(hwnd), 20, ctypes.byref(dark_val), ctypes.sizeof(dark_val)
            )
            corner_pref = ctypes.c_int(2)  # DWMWCP_ROUND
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


def get_window_rect_safe(title: str = "RingTorrent") -> dict[str, Any] | None:
    if os.name != "nt":
        return None
    try:
        import ctypes
        from ctypes import wintypes

        hwnd = find_window_hwnd(title)
        if not hwnd:
            return None
        u32 = ctypes.windll.user32
        u32.IsZoomed.argtypes = [wintypes.HWND]
        u32.IsZoomed.restype = wintypes.BOOL
        u32.IsIconic.argtypes = [wintypes.HWND]
        u32.IsIconic.restype = wintypes.BOOL
        u32.GetWindowRect.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.RECT)]
        u32.GetWindowRect.restype = wintypes.BOOL

        if u32.IsIconic(hwnd):
            return None
        is_max = bool(u32.IsZoomed(hwnd))
        rect = wintypes.RECT()
        if not u32.GetWindowRect(hwnd, ctypes.byref(rect)):
            return None
        return {
            "x": int(rect.left),
            "y": int(rect.top),
            "w": int(rect.right - rect.left),
            "h": int(rect.bottom - rect.top),
            "maximized": is_max,
        }
    except Exception:
        return None


def clamp_window_position(x: int | None, y: int | None, w: int, h: int) -> tuple[int | None, int | None, int, int]:
    w = max(880, min(3840, int(w or 1180)))
    h = max(580, min(2160, int(h or 760)))
    if x is None or y is None or os.name != "nt":
        return (None, None, w, h)
    try:
        import ctypes

        u32 = ctypes.windll.user32
        vx = u32.GetSystemMetrics(76)  # SM_XVIRTUALSCREEN
        vy = u32.GetSystemMetrics(77)  # SM_YVIRTUALSCREEN
        vw = u32.GetSystemMetrics(78)  # SM_CXVIRTUALSCREEN
        vh = u32.GetSystemMetrics(79)  # SM_CYVIRTUALSCREEN
        if vw <= 0 or vh <= 0:
            return (None, None, w, h)
        if x < vx - 50 or y < vy - 20 or x > vx + vw - 200 or y > vy + vh - 120:
            return (None, None, w, h)
        return (int(x), int(y), w, h)
    except Exception:
        return (None, None, w, h)


def bring_window_to_front(window: Any, title: str = "RingTorrent") -> None:
    if window is not None:
        try:
            window.restore()
        except Exception:
            pass
        try:
            window.show()
        except Exception:
            pass

    if os.name != "nt":
        return
    try:
        import ctypes
        from ctypes import wintypes

        user32 = ctypes.windll.user32
        kernel32 = ctypes.windll.kernel32
        user32.IsIconic.argtypes = [wintypes.HWND]
        user32.IsIconic.restype = wintypes.BOOL
        user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
        user32.ShowWindow.restype = wintypes.BOOL
        user32.GetForegroundWindow.argtypes = []
        user32.GetForegroundWindow.restype = wintypes.HWND
        user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
        user32.GetWindowThreadProcessId.restype = wintypes.DWORD
        user32.AttachThreadInput.argtypes = [wintypes.DWORD, wintypes.DWORD, wintypes.BOOL]
        user32.AttachThreadInput.restype = wintypes.BOOL
        user32.SetWindowPos.argtypes = [
            wintypes.HWND, wintypes.HWND,
            ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint,
        ]
        user32.SetWindowPos.restype = wintypes.BOOL
        user32.BringWindowToTop.argtypes = [wintypes.HWND]
        user32.BringWindowToTop.restype = wintypes.BOOL
        user32.SetForegroundWindow.argtypes = [wintypes.HWND]
        user32.SetForegroundWindow.restype = wintypes.BOOL
        user32.SetActiveWindow.argtypes = [wintypes.HWND]
        user32.SetActiveWindow.restype = wintypes.HWND

        hwnd = find_window_hwnd(title)
        if not hwnd:
            return
        if user32.IsIconic(hwnd):
            user32.ShowWindow(hwnd, 9)
        else:
            user32.ShowWindow(hwnd, 5)

        fg_hwnd = user32.GetForegroundWindow()
        fg_tid = user32.GetWindowThreadProcessId(fg_hwnd, None) if fg_hwnd else 0
        my_tid = kernel32.GetCurrentThreadId()
        attached = bool(user32.AttachThreadInput(my_tid, fg_tid, True)) if (fg_tid and fg_tid != my_tid) else False
        try:
            user32.SetWindowPos(hwnd, wintypes.HWND(-1), 0, 0, 0, 0, 0x0002 | 0x0001 | 0x0040)
            user32.SetWindowPos(hwnd, wintypes.HWND(-2), 0, 0, 0, 0, 0x0002 | 0x0001 | 0x0040)
            user32.BringWindowToTop(hwnd)
            user32.SetForegroundWindow(hwnd)
            user32.SetActiveWindow(hwnd)
        finally:
            if attached:
                user32.AttachThreadInput(my_tid, fg_tid, False)
    except Exception:
        pass


# ---- System Power Actions ----
def execute_power_action(action: str) -> dict[str, Any]:
    if os.name != "nt":
        return {"error": "Windows only"}
    try:
        if action == "shutdown":
            subprocess.Popen(
                ["shutdown", "/s", "/t", "5", "/c", "RingTorrent: all downloads completed."],
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )
            return {"ok": True}
        if action == "sleep":
            subprocess.Popen(
                ["rundll32.exe", "powrprof.dll,SetSuspendState", "0,1,0"],
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )
            return {"ok": True}
        return {"error": "Unknown power action"}
    except Exception as exc:
        return {"error": str(exc)}


def abort_shutdown() -> None:
    if os.name != "nt":
        return
    try:
        subprocess.Popen(
            ["shutdown", "/a"],
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
    except Exception:
        pass


# ---- System Tray & Native Notifications ----
class TrayController:
    def __init__(
        self,
        on_open: Callable[[], None],
        on_pause_all: Callable[[], None],
        on_resume_all: Callable[[], None],
        on_toggle_turtle: Callable[[], None],
        on_exit: Callable[[], None],
        get_turtle_state: Callable[[], bool],
    ) -> None:
        self._on_open = on_open
        self._on_pause_all = on_pause_all
        self._on_resume_all = on_resume_all
        self._on_toggle_turtle = on_toggle_turtle
        self._on_exit = on_exit
        self._get_turtle_state = get_turtle_state
        self._icon: Any = None
        self._thread: threading.Thread | None = None
        self._available = False

    def start(self, resolved_theme: str = "dark") -> bool:
        try:
            import pystray
            from PIL import Image

            ico_name = "ringtorrent_light.png" if resolved_theme == "light" else "ringtorrent_dark.png"
            img_path = resource_path(f"assets/{ico_name}")
            if not img_path.exists():
                img_path = resource_path("assets/ringtorrent.png")
            img = Image.open(img_path).resize((64, 64), Image.Resampling.LANCZOS)

            menu = pystray.Menu(
                pystray.MenuItem("Open RingTorrent", lambda _i, _m: self._on_open(), default=True),
                pystray.Menu.SEPARATOR,
                pystray.MenuItem("Resume all", lambda _i, _m: self._on_resume_all()),
                pystray.MenuItem("Pause all", lambda _i, _m: self._on_pause_all()),
                pystray.MenuItem(
                    "Alt speed (Turtle)",
                    lambda _i, _m: self._on_toggle_turtle(),
                    checked=lambda _m: bool(self._get_turtle_state()),
                ),
                pystray.Menu.SEPARATOR,
                pystray.MenuItem("Exit", lambda _i, _m: self._on_exit()),
            )
            self._icon = pystray.Icon("RingTorrent", img, "RingTorrent", menu)
            self._thread = threading.Thread(target=self._icon.run, daemon=True)
            self._thread.start()
            self._available = True
            return True
        except Exception:
            self._available = False
            return False

    def update_icon_theme(self, resolved_theme: str) -> None:
        if not self._icon:
            return
        try:
            from PIL import Image

            ico_name = "ringtorrent_light.png" if resolved_theme == "light" else "ringtorrent_dark.png"
            img_path = resource_path(f"assets/{ico_name}")
            if img_path.exists():
                self._icon.icon = Image.open(img_path).resize((64, 64), Image.Resampling.LANCZOS)
        except Exception:
            pass

    def update_tooltip(self, text: str) -> None:
        if not self._icon:
            return
        try:
            self._icon.title = text[:120]
        except Exception:
            pass

    def notify(self, title: str, message: str) -> bool:
        if not self._icon or not self._available:
            return False
        try:
            self._icon.notify(message[:240], title[:64])
            return True
        except Exception:
            return False

    def stop(self) -> None:
        if self._icon:
            try:
                self._icon.stop()
            except Exception:
                pass
            self._icon = None
