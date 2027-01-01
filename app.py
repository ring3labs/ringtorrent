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
from scanner import test_virustotal_key
from updater import APP_VERSION, DEFAULT_UPDATE_REPO, UpdateManager
from win_integration import (
    TrayController,
    abort_shutdown,
    apply_native_theme_chrome,
    associate_magnet_protocol,
    associate_torrent_ext,
    bring_window_to_front,
    clamp_window_position,
    execute_power_action,
    get_window_rect_safe,
    get_windows_system_theme,
    is_autostart_enabled,
    is_magnet_associated,
    is_torrent_associated,
    resolve_theme,
    resource_path,
    set_autostart,
)

SINGLE_INSTANCE_PORT = 47831


def try_forward_to_existing_instance(args: list[str]) -> bool:
    payload = json.dumps({"args": args}, ensure_ascii=False).encode("utf-8")
    try:
        if os.name == "nt":
            try:
                import ctypes

                ctypes.windll.user32.AllowSetForegroundWindow(-1)
            except Exception:
                pass
        with socket.create_connection(("127.0.0.1", SINGLE_INSTANCE_PORT), timeout=0.6) as sock:
            sock.sendall(payload)
            return sock.recv(16) == b"OK"
    except Exception:
        return False


class RingTorrentAPI:
    def __init__(
        self,
        engine: TorrentEngine,
        updater: UpdateManager,
        tray: TrayController,
        initial_args: list[str],
    ) -> None:
        self._engine = engine
        self._updater = updater
        self._tray = tray
        self._window: webview.Window | None = None
        self._pending_opens: list[dict[str, Any]] = []
        self._lock = threading.Lock()
        self._quitting = False
        self._is_maximized = False
        self._power_timer: threading.Timer | None = None
        self._power_state: dict[str, Any] = {"action": "none", "deadline": 0}
        for arg in initial_args:
            if arg.strip() != "--minimized":
                self._queue_cli_arg(arg, push_live=False)

    def attach_window(self, window: webview.Window) -> None:
        self._window = window

    def is_quitting(self) -> bool:
        return self._quitting

    def _emit_js(self, expr: str) -> None:
        if self._window is None:
            return
        try:
            self._window.evaluate_js(expr)
        except Exception:
            pass

    def notify_native(self, title: str, message: str) -> dict[str, Any]:
        if self._engine.get_settings().get("native_notifications", True):
            self._tray.notify(title, message)
        return {"ok": True}

    def on_engine_event(self, kind: str, payload: dict[str, Any]) -> None:
        if kind == "torrent_finished":
            name = payload.get("name", "Torrent")
            if self._engine.get_settings().get("native_notifications", True):
                self._tray.notify("RingTorrent — Download Complete", name)
        elif kind == "watch_added":
            name = payload.get("name", "Torrent")
            if self._engine.get_settings().get("native_notifications", True):
                self._tray.notify("RingTorrent — Watch Folder", f"Added: {name}")
        elif kind == "scan_alert":
            name = payload.get("name", "Torrent")
            scan = payload.get("scan") or {}
            verdict = scan.get("verdict", "warning")
            summary = scan.get("summary", "")
            if self._engine.get_settings().get("native_notifications", True):
                title = "RingTorrent — THREAT DETECTED" if verdict == "infected" else "RingTorrent — Security Notice"
                self._tray.notify(title, f"{name}: {summary}")
        elif kind == "queue_completed":
            action = str(payload.get("action") or "none")
            if action == "notify":
                self._tray.notify("RingTorrent", "All downloads completed.")
            elif action in ("sleep", "shutdown"):
                import time

                delay = 60 if action == "shutdown" else 20
                deadline = int(time.time()) + delay
                self._power_state = {"action": action, "deadline": deadline}
                self._tray.notify(
                    "RingTorrent",
                    f"All downloads finished — {action} in {delay}s (open app to cancel).",
                )
                js = json.dumps(self._power_state)
                self._emit_js(f"window.__ringTorrentPowerEvent && window.__ringTorrentPowerEvent({js});")
                if self._power_timer:
                    self._power_timer.cancel()
                self._power_timer = threading.Timer(delay, lambda: self._run_power(action))
                self._power_timer.daemon = True
                self._power_timer.start()

    def _run_power(self, action: str) -> None:
        self._power_state = {"action": "none", "deadline": 0}
        execute_power_action(action)

    def cancel_power_action(self) -> dict[str, Any]:
        if self._power_timer:
            self._power_timer.cancel()
            self._power_timer = None
        self._power_state = {"action": "none", "deadline": 0}
        abort_shutdown()
        return {"ok": True}

    def get_power_state(self) -> dict[str, Any]:
        return dict(self._power_state)

    def _build_payload_for_arg(self, arg: str) -> dict[str, Any] | None:
        s = (arg or "").strip()
        if not s or s == "--minimized":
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
            js_data = json.dumps(payload, ensure_ascii=False)
            self._emit_js(f"window.__ringTorrentOpenPayload && window.__ringTorrentOpenPayload({js_data});")
            bring_window_to_front(self._window)
            return
        with self._lock:
            self._pending_opens.append(payload)

    def handle_forwarded_args(self, args: list[str]) -> None:
        for arg in args:
            if arg.strip() != "--minimized":
                self._queue_cli_arg(arg, push_live=True)
        bring_window_to_front(self._window)

    def save_geometry(self) -> None:
        rect = get_window_rect_safe("RingTorrent")
        if rect:
            self._engine.save_window_geometry(rect)

    def request_quit(self) -> None:
        self._quitting = True
        self.save_geometry()
        self._tray.stop()
        if self._window is not None:
            try:
                self._window.destroy()
            except Exception:
                pass

    # ---- JS API: core ----
    def consume_pending_opens(self) -> list[dict[str, Any]]:
        with self._lock:
            out = list(self._pending_opens)
            self._pending_opens.clear()
        if out:
            bring_window_to_front(self._window)
        return out

    def get_snapshot(self) -> dict[str, Any]:
        snap = self._engine.get_snapshot()
        st = snap.get("stats", {})
        dl = st.get("dl_speed", 0) / 1024.0
        ul = st.get("ul_speed", 0) / 1024.0
        if dl > 0 or ul > 0:
            self._tray.update_tooltip(f"RingTorrent — ↓ {dl:.0f} KB/s · ↑ {ul:.0f} KB/s")
        else:
            self._tray.update_tooltip("RingTorrent")
        return snap

    def get_torrent_details(self, ih: str) -> dict[str, Any] | None:
        return self._engine.get_torrent_details(ih)

    def get_settings(self) -> dict[str, Any]:
        s = self._engine.get_settings()
        s["start_with_windows"] = is_autostart_enabled()
        return s

    def save_settings(self, payload: dict[str, Any]) -> dict[str, Any]:
        try:
            if "start_with_windows" in payload:
                set_autostart(bool(payload["start_with_windows"]))
            saved = self._engine.update_settings(payload)
            saved["start_with_windows"] = is_autostart_enabled()
            return {"ok": True, "settings": saved}
        except Exception as exc:
            return {"error": str(exc)}

    def reset_settings(self) -> dict[str, Any]:
        try:
            set_autostart(False)
            saved = self._engine.reset_settings()
            return {"ok": True, "settings": saved}
        except Exception as exc:
            return {"error": str(exc)}

    def toggle_turtle(self) -> dict[str, Any]:
        return self._engine.toggle_turtle()

    def get_free_space(self, path_str: str) -> int:
        return get_free_space(path_str)

    # ---- JS API: file dialogs ----
    def pick_and_inspect_torrent(self) -> dict[str, Any] | None:
        if not self._window:
            return None
        dt = getattr(getattr(webview, "FileDialog", None), "OPEN", webview.OPEN_DIALOG)
        res = self._window.create_file_dialog(dt, allow_multiple=False, file_types=("Torrent files (*.torrent)", "All files (*.*)"))
        if not res:
            return None
        return self._engine.inspect_torrent_file(res[0] if isinstance(res, (list, tuple)) else str(res))

    def inspect_torrent_bytes(self, filename: str, content_b64: str) -> dict[str, Any]:
        try:
            return self._engine.inspect_torrent_bytes(filename, base64.b64decode(content_b64))
        except Exception as exc:
            return {"error": str(exc)}

    def pick_folder(self, initial_dir: str = "") -> str | None:
        if not self._window:
            return None
        dt = getattr(getattr(webview, "FileDialog", None), "FOLDER", webview.FOLDER_DIALOG)
        start = initial_dir if (initial_dir and Path(initial_dir).exists()) else ""
        res = self._window.create_file_dialog(dt, directory=start)
        if not res:
            return None
        return res[0] if isinstance(res, (list, tuple)) else str(res)

    def pick_any_file(self) -> str | None:
        if not self._window:
            return None
        dt = getattr(getattr(webview, "FileDialog", None), "OPEN", webview.OPEN_DIALOG)
        res = self._window.create_file_dialog(dt, allow_multiple=False)
        if not res:
            return None
        return res[0] if isinstance(res, (list, tuple)) else str(res)

    def pick_save_torrent_path(self, default_name: str = "output.torrent") -> str | None:
        if not self._window:
            return None
        dt = getattr(getattr(webview, "FileDialog", None), "SAVE", getattr(webview, "SAVE_DIALOG", webview.OPEN_DIALOG))
        res = self._window.create_file_dialog(dt, save_filename=default_name, file_types=("Torrent files (*.torrent)",))
        if not res:
            return None
        return res[0] if isinstance(res, (list, tuple)) else str(res)

    # ---- JS API: torrents ----
    def add_torrent(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._engine.add_torrent(
            token=str(payload.get("token", "")),
            save_path=str(payload.get("save_path", "")),
            selected_indices=payload.get("selected_indices"),
            start_now=bool(payload.get("start_now", True)),
            sequential=bool(payload.get("sequential", False)),
            category=str(payload.get("category", "")),
        )

    def add_magnet(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._engine.add_magnet(
            uri=str(payload.get("uri", "")),
            save_path=str(payload.get("save_path", "")),
            start_now=bool(payload.get("start_now", True)),
            sequential=bool(payload.get("sequential", False)),
            category=str(payload.get("category", "")),
        )

    def create_torrent(self, payload: dict[str, Any]) -> dict[str, Any]:
        raw_trackers = str(payload.get("trackers", "") or "")
        trackers = [line.strip() for line in raw_trackers.splitlines() if line.strip()]
        return self._engine.create_torrent_async(
            source_path=str(payload.get("source_path", "")),
            out_path=str(payload.get("out_path", "")),
            trackers=trackers,
            piece_size_kb=int(payload.get("piece_size_kb", 0) or 0),
            comment=str(payload.get("comment", "")),
            is_private=bool(payload.get("is_private", False)),
            seed_after=bool(payload.get("seed_after", False)),
        )

    def get_create_state(self) -> dict[str, Any]:
        return self._engine.get_create_state()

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

    def force_reannounce(self, ih: str) -> dict[str, Any]:
        return self._engine.force_reannounce(ih)

    def add_tracker(self, ih: str, url: str) -> dict[str, Any]:
        return self._engine.add_tracker(ih, url)

    def remove_tracker(self, ih: str, url: str) -> dict[str, Any]:
        return self._engine.remove_tracker(ih, url)

    def set_sequential(self, ih: str, enabled: bool) -> dict[str, Any]:
        return self._engine.set_sequential(ih, bool(enabled))

    def set_torrent_limits(self, payload: dict[str, Any]) -> dict[str, Any]:
        return self._engine.set_torrent_limits(
            ih=str(payload.get("id", "")),
            dl_limit_kbps=int(payload.get("dl_limit_kbps", 0) or 0),
            ul_limit_kbps=int(payload.get("ul_limit_kbps", 0) or 0),
            ratio_limit=float(payload.get("ratio_limit", 0.0) or 0.0),
            seed_time_min=int(payload.get("seed_time_min", 0) or 0),
        )

    def set_torrent_category(self, ih: str, category: str) -> dict[str, Any]:
        return self._engine.set_torrent_category(ih, category)

    def move_storage(self, ih: str, new_path: str) -> dict[str, Any]:
        return self._engine.move_storage(ih, new_path)

    def get_magnet_uri(self, ih: str) -> str:
        return self._engine.get_magnet_uri(ih)

    def set_file_priorities(self, ih: str, priorities: list[int] | dict[str, int]) -> dict[str, Any]:
        return self._engine.set_file_priorities(ih, priorities)

    def scan_torrent(self, ih: str) -> dict[str, Any]:
        return self._engine.scan_torrent(ih)

    def test_vt_key(self, api_key: str) -> dict[str, Any]:
        return test_virustotal_key(api_key)

    def open_target(self, ih: str) -> dict[str, Any]:
        target = self._engine.get_open_target(ih)
        if not target:
            return {"error": "File does not exist on disk yet."}
        try:
            os.startfile(target)  # type: ignore[attr-defined]
            return {"ok": True}
        except Exception as exc:
            return {"error": str(exc)}

    def open_folder(self, ih: str) -> dict[str, Any]:
        target = self._engine.get_open_target(ih)
        if not target:
            return {"error": "Folder does not exist on disk yet."}
        try:
            p = Path(target)
            if p.is_file():
                subprocess.Popen(f'explorer.exe /select,"{p}"')
            else:
                os.startfile(str(p))  # type: ignore[attr-defined]
            return {"ok": True}
        except Exception as exc:
            return {"error": str(exc)}

    def open_data_dir(self) -> dict[str, Any]:
        try:
            os.startfile(str(self._engine.data_dir))  # type: ignore[attr-defined]
            return {"ok": True}
        except Exception as exc:
            return {"error": str(exc)}

    # ---- JS API: Windows associations ----
    def is_associated(self) -> bool:
        return is_torrent_associated()

    def associate_torrent_ext(self) -> dict[str, Any]:
        return associate_torrent_ext()

    def is_magnet_associated(self) -> bool:
        return is_magnet_associated()

    def associate_magnet_protocol(self) -> dict[str, Any]:
        return associate_magnet_protocol()

    def get_windows_status(self) -> dict[str, bool]:
        return {
            "torrent": is_torrent_associated(),
            "magnet": is_magnet_associated(),
            "autostart": is_autostart_enabled(),
        }

    # ---- JS API: updater ----
    def get_app_info(self) -> dict[str, Any]:
        return {"version": APP_VERSION, "is_frozen": bool(getattr(sys, "frozen", False))}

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
        if res.get("ok"):
            threading.Timer(0.25, self.request_quit).start()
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

    # ---- JS API: theme & custom window controls ----
    def get_system_theme(self) -> str:
        return get_windows_system_theme()

    def apply_theme_chrome(self, resolved_theme: str) -> dict[str, Any]:
        theme = "light" if str(resolved_theme).lower() == "light" else "dark"
        apply_native_theme_chrome(theme)
        self._tray.update_icon_theme(theme)
        return {"ok": True, "theme": theme}

    def win_minimize(self) -> dict[str, Any]:
        if self._window is not None:
            try:
                if self._engine.get_settings().get("minimize_to_tray", False):
                    self._window.hide()
                else:
                    self._window.minimize()
            except Exception:
                pass
        return {"ok": True}

    def win_is_maximized(self) -> bool:
        if os.name == "nt":
            try:
                import ctypes
                from ctypes import wintypes

                from win_integration import find_window_hwnd

                hwnd = find_window_hwnd("RingTorrent")
                if hwnd:
                    u32 = ctypes.windll.user32
                    u32.IsZoomed.argtypes = [wintypes.HWND]
                    u32.IsZoomed.restype = wintypes.BOOL
                    return bool(u32.IsZoomed(hwnd))
            except Exception:
                pass
        return self._is_maximized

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
        if self._window is not None and self._engine.get_settings().get("close_to_tray", False):
            self.save_geometry()
            try:
                self._window.hide()
                return {"ok": True, "hidden": True}
            except Exception:
                pass
        self.request_quit()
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
    start_minimized = "--minimized" in cli_args
    if try_forward_to_existing_instance(cli_args):
        return

    if getattr(sys, "frozen", False):
        if not is_torrent_associated():
            try:
                associate_torrent_ext()
            except Exception:
                pass
        if not is_magnet_associated():
            try:
                associate_magnet_protocol()
            except Exception:
                pass

    stop_event = threading.Event()
    api_holder: dict[str, RingTorrentAPI] = {}

    engine = TorrentEngine(
        on_event=lambda k, p: api_holder["api"].on_engine_event(k, p) if "api" in api_holder else None
    )
    updater = UpdateManager(engine.data_dir)
    s = engine.get_settings()
    initial_theme = resolve_theme(str(s.get("theme", "auto")))

    tray = TrayController(
        on_open=lambda: bring_window_to_front(api_holder["api"]._window) if "api" in api_holder else None,
        on_pause_all=lambda: engine.pause_all(),
        on_resume_all=lambda: engine.resume_all(),
        on_toggle_turtle=lambda: engine.toggle_turtle(),
        on_exit=lambda: api_holder["api"].request_quit() if "api" in api_holder else None,
        get_turtle_state=lambda: bool(engine.get_settings().get("turtle_enabled", False)),
    )
    api = RingTorrentAPI(engine, updater, tray, cli_args)
    api_holder["api"] = api
    tray.start(initial_theme)
    start_ipc_server(api, stop_event)

    x, y, w, h = clamp_window_position(s.get("win_x"), s.get("win_y"), int(s.get("win_w", 1180)), int(s.get("win_h", 760)))
    initial_bg = "#f3f6fa" if initial_theme == "light" else "#0a0c10"
    icon_name = "ringtorrent_light.ico" if initial_theme == "light" else "ringtorrent_dark.ico"
    icon_file = resource_path(f"assets/{icon_name}")
    if not icon_file.exists():
        icon_file = resource_path("assets/ringtorrent.ico")

    kwargs: dict[str, Any] = {
        "title": "RingTorrent",
        "url": str(resource_path("ui/index.html")),
        "js_api": api,
        "width": w,
        "height": h,
        "min_size": (880, 580),
        "frameless": True,
        "easy_drag": False,
        "resizable": True,
        "background_color": initial_bg,
        "hidden": start_minimized,
    }
    if x is not None and y is not None:
        kwargs["x"] = x
        kwargs["y"] = y

    window = webview.create_window(**kwargs)
    api.attach_window(window)

    def _on_closed() -> None:
        api.save_geometry()
        stop_event.set()
        tray.stop()
        engine.shutdown()

    def _on_shown() -> None:
        apply_native_theme_chrome(initial_theme)
        if s.get("win_max") and not start_minimized:
            try:
                window.maximize()
            except Exception:
                pass
        if any(a.strip() != "--minimized" for a in cli_args):
            bring_window_to_front(window)

    window.events.closed += _on_closed
    window.events.shown += _on_shown

    try:
        webview.start(
            gui="edgechromium",
            http_server=True,
            icon=str(icon_file) if icon_file.exists() else None,
            debug=False,
        )
    finally:
        stop_event.set()
        tray.stop()
        engine.shutdown()


if __name__ == "__main__":
    main()
