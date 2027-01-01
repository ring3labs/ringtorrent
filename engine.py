from __future__ import annotations

import json
import os
import shutil
import threading
import time
import uuid
from pathlib import Path
from typing import Any, Callable

import libtorrent as lt

from updater import APP_VERSION, DEFAULT_UPDATE_REPO
from scanner import ScanQueue

DEFAULT_CATEGORIES: list[dict[str, str]] = [
    {"id": "games", "name": "Games", "save_path": ""},
    {"id": "movies", "name": "Movies", "save_path": ""},
    {"id": "software", "name": "Software", "save_path": ""},
    {"id": "music", "name": "Music", "save_path": ""},
]

VALID_ACCENTS = ("emerald", "cyan", "violet", "amber", "rose")
VALID_POWER_ACTIONS = ("none", "notify", "sleep", "shutdown")


def get_default_downloads_dir() -> str:
    try:
        import winreg  # type: ignore

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders",
        ) as key:
            val, _ = winreg.QueryValueEx(key, "{374DE290-123F-4565-9164-39C4925E467B}")
            expanded = os.path.expandvars(val)
            if expanded:
                return expanded
    except Exception:
        pass
    return str(Path.home() / "Downloads")


def get_data_dir() -> Path:
    local = os.environ.get("LOCALAPPDATA")
    base = (Path(local) / "RingTorrent") if local else (Path.home() / ".ringtorrent")
    base.mkdir(parents=True, exist_ok=True)
    return base


def get_free_space(path_str: str) -> int:
    try:
        p = Path(path_str or get_default_downloads_dir()).expanduser()
        while not p.exists() and p != p.parent:
            p = p.parent
        return int(shutil.disk_usage(str(p)).free)
    except Exception:
        return -1


def _best_hash(handle: Any) -> str:
    try:
        return str(handle.info_hashes().get_best())
    except Exception:
        try:
            return str(handle.info_hash())
        except Exception:
            return ""


def _ti_hash(ti: lt.torrent_info) -> str:
    try:
        return str(ti.info_hashes().get_best())
    except Exception:
        return str(ti.info_hash())


def _state_name(status: Any, manually_paused: bool) -> str:
    errc = getattr(status, "errc", None)
    if errc is not None:
        try:
            if errc.value() != 0:
                return "error"
        except Exception:
            pass
    if manually_paused or bool(status.flags & lt.torrent_flags.paused):
        if status.progress >= 0.9999 and status.total_wanted > 0:
            return "completed"
        return "paused"

    st = status.state
    if st in (lt.torrent_status.checking_files, lt.torrent_status.checking_resume_data):
        return "checking"
    if st == lt.torrent_status.downloading_metadata:
        return "metadata"
    if st == lt.torrent_status.downloading:
        return "downloading"
    if st == lt.torrent_status.seeding:
        return "seeding"
    if st == lt.torrent_status.finished:
        return "completed"
    if status.progress >= 0.9999 and status.total_wanted > 0:
        return "completed"
    return "queued"


def _downsample_pieces(pieces: Any, buckets: int = 140) -> list[int]:
    try:
        total = len(pieces)
        if total == 0:
            return []
        if total <= buckets:
            return [1 if pieces[i] else 0 for i in range(total)]
        out: list[int] = []
        for b in range(buckets):
            start = (b * total) // buckets
            end = ((b + 1) * total) // buckets
            if end <= start:
                end = start + 1
            have = sum(1 for i in range(start, end) if pieces[i])
            out.append(1 if have >= (end - start) * 0.5 else 0)
        return out
    except Exception:
        return []


def _is_pad_file(fs: Any, idx: int) -> bool:
    try:
        flag = getattr(lt.file_storage, "flag_pad_file", None)
        if flag is not None and bool(fs.file_flags(idx) & flag):
            return True
    except Exception:
        pass
    try:
        p = fs.file_path(idx).replace("\\", "/")
        return "/.pad/" in p or p.startswith(".pad/")
    except Exception:
        return False


def _default_settings() -> dict[str, Any]:
    return {
        "language": "en",
        "theme": "auto",
        "accent": "emerald",
        "save_path": get_default_downloads_dir(),
        "dl_limit_kbps": 0,
        "ul_limit_kbps": 0,
        "turtle_enabled": False,
        "turtle_dl_kbps": 500,
        "turtle_ul_kbps": 100,
        "max_active_downloads": 5,
        "max_connections": 200,
        "listen_port": 0,
        "encryption": "enabled",
        "enable_dht": True,
        "enable_pex": True,
        "enable_lsd": True,
        "stop_on_complete": False,
        "default_ratio_limit": 0.0,
        "default_seed_time_min": 0,
        "watch_folder_enabled": False,
        "watch_folder": "",
        "after_complete_action": "none",
        "minimize_to_tray": False,
        "close_to_tray": False,
        "start_with_windows": False,
        "native_notifications": True,
        "auto_check_updates": True,
        "update_url": DEFAULT_UPDATE_REPO,
        "auto_scan_on_complete": True,
        "scan_defender": True,
        "scan_vt_enabled": False,
        "scan_vt_api_key": "",
        "scan_vt_upload": False,
        "scan_warn_before_open": True,
        "categories": [dict(c) for c in DEFAULT_CATEGORIES],
        "win_x": None,
        "win_y": None,
        "win_w": 1180,
        "win_h": 760,
        "win_max": False,
    }


DEFAULT_SETTINGS: dict[str, Any] = _default_settings()


class TorrentEngine:
    def __init__(
        self,
        data_dir: Path | None = None,
        on_event: Callable[[str, dict[str, Any]], None] | None = None,
    ) -> None:
        self.data_dir = data_dir or get_data_dir()
        self.resume_dir = self.data_dir / "resume"
        self.resume_dir.mkdir(parents=True, exist_ok=True)
        self.settings_path = self.data_dir / "settings.json"
        self.meta_path = self.data_dir / "torrents.json"
        self._on_event = on_event

        self._lock = threading.RLock()
        self._stop_event = threading.Event()
        self._settings = self._load_settings()
        self._meta: dict[str, dict[str, Any]] = self._load_meta()
        self._handles: dict[str, Any] = {}
        self._pending_tokens: dict[str, dict[str, Any]] = {}
        self._dht_nodes = 0
        self._session_dl_rate = 0
        self._session_ul_rate = 0
        self._resume_pending = 0
        self._last_resume_save = time.time()
        self._last_stats_req = 0.0
        self._last_watch_scan = 0.0
        self._watched_seen: set[str] = set()
        self._prev_active_downloads = 0
        self._create_state: dict[str, Any] = {
            "status": "idle",  # idle | running | done | error
            "progress": 0.0,
            "error": "",
            "out_path": "",
        }

        self._session = lt.session(self._build_settings_pack(self._settings))
        self._scanner = ScanQueue(self._on_scan_update)
        self._restore_torrents()

        self._thread = threading.Thread(target=self._pump_loop, daemon=True)
        self._thread.start()

    def _emit(self, kind: str, payload: dict[str, Any]) -> None:
        if self._on_event:
            try:
                self._on_event(kind, payload)
            except Exception:
                pass

    # ---- Config & persistence ----
    def _load_settings(self) -> dict[str, Any]:
        s = _default_settings()
        if self.settings_path.exists():
            try:
                loaded = json.loads(self.settings_path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    s.update(loaded)
            except Exception:
                pass
        if not s.get("save_path"):
            s["save_path"] = get_default_downloads_dir()
        if not s.get("update_url"):
            s["update_url"] = DEFAULT_UPDATE_REPO
        if s.get("accent") not in VALID_ACCENTS:
            s["accent"] = "emerald"
        if s.get("theme") not in ("auto", "dark", "light"):
            s["theme"] = "auto"
        if s.get("language") not in ("en", "ru"):
            s["language"] = "en"
        if not isinstance(s.get("categories"), list):
            s["categories"] = [dict(c) for c in DEFAULT_CATEGORIES]
        return s

    def _save_settings_file(self) -> None:
        tmp = self.settings_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(self._settings, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(self.settings_path)

    def _load_meta(self) -> dict[str, dict[str, Any]]:
        if self.meta_path.exists():
            try:
                data = json.loads(self.meta_path.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    return data
            except Exception:
                pass
        return {}

    def _save_meta_file(self) -> None:
        tmp = self.meta_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(self._meta, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(self.meta_path)

    def _effective_rate_limits(self, s: dict[str, Any]) -> tuple[int, int]:
        if s.get("turtle_enabled"):
            return (
                max(0, int(s.get("turtle_dl_kbps", 500) or 0)) * 1024,
                max(0, int(s.get("turtle_ul_kbps", 100) or 0)) * 1024,
            )
        return (
            max(0, int(s.get("dl_limit_kbps", 0) or 0)) * 1024,
            max(0, int(s.get("ul_limit_kbps", 0) or 0)) * 1024,
        )

    def _build_settings_pack(self, s: dict[str, Any]) -> dict[str, Any]:
        port = int(s.get("listen_port", 0) or 0)
        enc = str(s.get("encryption", "enabled"))
        if enc == "forced":
            enc_policy = int(lt.enc_policy.forced)
            enc_level = int(lt.enc_level.rc4)
        elif enc == "disabled":
            enc_policy = int(lt.enc_policy.disabled)
            enc_level = int(lt.enc_level.plaintext)
        else:
            enc_policy = int(lt.enc_policy.enabled)
            enc_level = int(lt.enc_level.both)

        dl_lim, ul_lim = self._effective_rate_limits(s)
        alert_mask = (
            lt.alert.category_t.error_notification
            | lt.alert.category_t.status_notification
            | lt.alert.category_t.storage_notification
            | lt.alert.category_t.stats_notification
        )
        return {
            "user_agent": f"RingTorrent/{APP_VERSION} libtorrent",
            "alert_mask": alert_mask,
            "listen_interfaces": f"0.0.0.0:{port},[::]:{port}",
            "enable_dht": bool(s.get("enable_dht", True)),
            "enable_lsd": bool(s.get("enable_lsd", True)),
            "enable_upnp": True,
            "enable_natpmp": True,
            "dht_bootstrap_nodes": (
                "dht.transmissionbt.com:6881,"
                "router.bittorrent.com:6881,"
                "router.utorrent.com:6881,"
                "dht.libtorrent.org:25401"
            ),
            "download_rate_limit": dl_lim,
            "upload_rate_limit": ul_lim,
            "active_downloads": max(1, int(s.get("max_active_downloads", 5))),
            "active_seeds": 10,
            "active_limit": max(2, int(s.get("max_active_downloads", 5)) + 10),
            "connections_limit": max(20, int(s.get("max_connections", 200))),
            "in_enc_policy": enc_policy,
            "out_enc_policy": enc_policy,
            "allowed_enc_level": enc_level,
            "prefer_rc4": enc != "disabled",
        }

    def get_settings(self) -> dict[str, Any]:
        with self._lock:
            out = dict(self._settings)
            out["categories"] = [dict(c) for c in self._settings.get("categories", [])]
            return out

    def save_window_geometry(self, geom: dict[str, Any]) -> None:
        with self._lock:
            if geom.get("x") is not None:
                self._settings["win_x"] = int(geom["x"])
            if geom.get("y") is not None:
                self._settings["win_y"] = int(geom["y"])
            if geom.get("w"):
                self._settings["win_w"] = max(880, int(geom["w"]))
            if geom.get("h"):
                self._settings["win_h"] = max(580, int(geom["h"]))
            if "maximized" in geom:
                self._settings["win_max"] = bool(geom["maximized"])
            self._save_settings_file()

    def update_settings(self, new_settings: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            save_path = str(new_settings.get("save_path", self._settings.get("save_path", ""))).strip()
            if not save_path:
                save_path = get_default_downloads_dir()
            Path(save_path).mkdir(parents=True, exist_ok=True)

            lang = str(new_settings.get("language", self._settings.get("language", "en"))).lower()
            if lang not in ("en", "ru"):
                lang = "en"
            theme = str(new_settings.get("theme", self._settings.get("theme", "auto"))).lower()
            if theme not in ("auto", "dark", "light"):
                theme = "auto"
            accent = str(new_settings.get("accent", self._settings.get("accent", "emerald"))).lower()
            if accent not in VALID_ACCENTS:
                accent = "emerald"
            after_act = str(new_settings.get("after_complete_action", self._settings.get("after_complete_action", "none"))).lower()
            if after_act not in VALID_POWER_ACTIONS:
                after_act = "none"

            cats = new_settings.get("categories", self._settings.get("categories", DEFAULT_CATEGORIES))
            clean_cats: list[dict[str, str]] = []
            seen_ids: set[str] = set()
            if isinstance(cats, list):
                for c in cats:
                    if not isinstance(c, dict):
                        continue
                    cid = str(c.get("id") or "").strip().lower()
                    cname = str(c.get("name") or "").strip()
                    cpath = str(c.get("save_path") or "").strip()
                    if not cname:
                        continue
                    if not cid:
                        cid = "".join(ch for ch in cname.lower() if ch.isalnum()) or uuid.uuid4().hex[:6]
                    if cid in seen_ids:
                        continue
                    seen_ids.add(cid)
                    clean_cats.append({"id": cid, "name": cname[:32], "save_path": cpath})

            self._settings.update(
                {
                    "language": lang,
                    "theme": theme,
                    "accent": accent,
                    "save_path": save_path,
                    "dl_limit_kbps": max(0, int(new_settings.get("dl_limit_kbps", self._settings.get("dl_limit_kbps", 0)) or 0)),
                    "ul_limit_kbps": max(0, int(new_settings.get("ul_limit_kbps", self._settings.get("ul_limit_kbps", 0)) or 0)),
                    "turtle_enabled": bool(new_settings.get("turtle_enabled", self._settings.get("turtle_enabled", False))),
                    "turtle_dl_kbps": max(0, int(new_settings.get("turtle_dl_kbps", self._settings.get("turtle_dl_kbps", 500)) or 0)),
                    "turtle_ul_kbps": max(0, int(new_settings.get("turtle_ul_kbps", self._settings.get("turtle_ul_kbps", 100)) or 0)),
                    "max_active_downloads": max(1, int(new_settings.get("max_active_downloads", self._settings.get("max_active_downloads", 5)) or 5)),
                    "max_connections": max(20, int(new_settings.get("max_connections", self._settings.get("max_connections", 200)) or 200)),
                    "listen_port": max(0, min(65535, int(new_settings.get("listen_port", self._settings.get("listen_port", 0)) or 0))),
                    "encryption": str(new_settings.get("encryption", self._settings.get("encryption", "enabled"))),
                    "enable_dht": bool(new_settings.get("enable_dht", self._settings.get("enable_dht", True))),
                    "enable_pex": bool(new_settings.get("enable_pex", self._settings.get("enable_pex", True))),
                    "enable_lsd": bool(new_settings.get("enable_lsd", self._settings.get("enable_lsd", True))),
                    "stop_on_complete": bool(new_settings.get("stop_on_complete", self._settings.get("stop_on_complete", False))),
                    "default_ratio_limit": max(0.0, float(new_settings.get("default_ratio_limit", self._settings.get("default_ratio_limit", 0.0)) or 0.0)),
                    "default_seed_time_min": max(0, int(new_settings.get("default_seed_time_min", self._settings.get("default_seed_time_min", 0)) or 0)),
                    "watch_folder_enabled": bool(new_settings.get("watch_folder_enabled", self._settings.get("watch_folder_enabled", False))),
                    "watch_folder": str(new_settings.get("watch_folder", self._settings.get("watch_folder", "")) or "").strip(),
                    "after_complete_action": after_act,
                    "minimize_to_tray": bool(new_settings.get("minimize_to_tray", self._settings.get("minimize_to_tray", False))),
                    "close_to_tray": bool(new_settings.get("close_to_tray", self._settings.get("close_to_tray", False))),
                    "start_with_windows": bool(new_settings.get("start_with_windows", self._settings.get("start_with_windows", False))),
                    "native_notifications": bool(new_settings.get("native_notifications", self._settings.get("native_notifications", True))),
                    "auto_check_updates": bool(new_settings.get("auto_check_updates", self._settings.get("auto_check_updates", True))),
                    "update_url": str(new_settings.get("update_url", self._settings.get("update_url", "")) or "").strip() or DEFAULT_UPDATE_REPO,
                    "auto_scan_on_complete": bool(new_settings.get("auto_scan_on_complete", self._settings.get("auto_scan_on_complete", True))),
                    "scan_defender": bool(new_settings.get("scan_defender", self._settings.get("scan_defender", True))),
                    "scan_vt_enabled": bool(new_settings.get("scan_vt_enabled", self._settings.get("scan_vt_enabled", False))),
                    "scan_vt_api_key": str(new_settings.get("scan_vt_api_key", self._settings.get("scan_vt_api_key", "")) or "").strip(),
                    "scan_vt_upload": bool(new_settings.get("scan_vt_upload", self._settings.get("scan_vt_upload", False))),
                    "scan_warn_before_open": bool(new_settings.get("scan_warn_before_open", self._settings.get("scan_warn_before_open", True))),
                    "categories": clean_cats,
                }
            )
            self._save_settings_file()
            self._session.apply_settings(self._build_settings_pack(self._settings))
            disable_pex_flag = getattr(lt.torrent_flags, "disable_pex", None)
            if disable_pex_flag is not None:
                for h in self._handles.values():
                    if not h.is_valid():
                        continue
                    if self._settings["enable_pex"]:
                        h.unset_flags(disable_pex_flag)
                    else:
                        h.set_flags(disable_pex_flag)
            return self.get_settings()

    def reset_settings(self) -> dict[str, Any]:
        with self._lock:
            keep_geom = {k: self._settings.get(k) for k in ("win_x", "win_y", "win_w", "win_h", "win_max")}
            self._settings = _default_settings()
            self._settings.update(keep_geom)
            self._save_settings_file()
            self._session.apply_settings(self._build_settings_pack(self._settings))
            return self.get_settings()

    def toggle_turtle(self) -> dict[str, Any]:
        with self._lock:
            enabled = not bool(self._settings.get("turtle_enabled", False))
            self._settings["turtle_enabled"] = enabled
            self._save_settings_file()
            dl_lim, ul_lim = self._effective_rate_limits(self._settings)
            self._session.apply_settings({"download_rate_limit": dl_lim, "upload_rate_limit": ul_lim})
            return {"ok": True, "turtle_enabled": enabled}

    # ---- Restoration & background loop ----
    def _apply_handle_limits(self, h: Any, meta: dict[str, Any]) -> None:
        dl_kbps = max(0, int(meta.get("dl_limit_kbps", 0) or 0))
        ul_kbps = max(0, int(meta.get("ul_limit_kbps", 0) or 0))
        try:
            h.set_download_limit(dl_kbps * 1024 if dl_kbps > 0 else -1)
            h.set_upload_limit(ul_kbps * 1024 if ul_kbps > 0 else -1)
        except Exception:
            pass

    def _restore_torrents(self) -> None:
        with self._lock:
            for ih, meta in list(self._meta.items()):
                try:
                    resume_file = self.resume_dir / f"{ih}.fastresume"
                    torrent_file = self.resume_dir / f"{ih}.torrent"
                    if resume_file.exists():
                        params = lt.read_resume_data(resume_file.read_bytes())
                    elif meta.get("magnet_uri"):
                        params = lt.parse_magnet_uri(meta["magnet_uri"])
                    else:
                        params = lt.add_torrent_params()

                    if torrent_file.exists():
                        params.ti = lt.torrent_info(torrent_file.read_bytes())
                    elif getattr(params, "ti", None) is None and not meta.get("magnet_uri"):
                        continue

                    params.save_path = meta.get("save_path") or self._settings["save_path"]
                    if meta.get("manually_paused"):
                        params.flags |= lt.torrent_flags.paused
                        params.flags &= ~lt.torrent_flags.auto_managed
                    else:
                        params.flags &= ~lt.torrent_flags.paused
                        params.flags |= lt.torrent_flags.auto_managed

                    if meta.get("sequential"):
                        params.flags |= lt.torrent_flags.sequential_download

                    disable_pex_flag = getattr(lt.torrent_flags, "disable_pex", None)
                    if disable_pex_flag is not None and not self._settings.get("enable_pex", True):
                        params.flags |= disable_pex_flag

                    handle = self._session.add_torrent(params)
                    actual_hash = _best_hash(handle) or ih
                    self._handles[actual_hash] = handle
                    self._apply_handle_limits(handle, meta)
                except Exception:
                    continue

    def _request_save_resume_all(self) -> int:
        count = 0
        with self._lock:
            for h in self._handles.values():
                if not h.is_valid():
                    continue
                try:
                    h.save_resume_data(lt.save_resume_data_flags_t.save_info_dict)
                    count += 1
                except Exception:
                    try:
                        h.save_resume_data()
                        count += 1
                    except Exception:
                        pass
            self._resume_pending = count
            self._last_resume_save = time.time()
        return count

    def _handle_alerts(self) -> None:
        alerts = self._session.pop_alerts()
        if not alerts:
            return
        meta_dirty = False
        for a in alerts:
            if isinstance(a, lt.save_resume_data_alert):
                try:
                    ih = _best_hash(a.handle)
                    if ih:
                        out_path = self.resume_dir / f"{ih}.fastresume"
                        buf = lt.write_resume_data_buf(a.params)
                        tmp = out_path.with_suffix(".tmp")
                        tmp.write_bytes(bytes(buf))
                        tmp.replace(out_path)
                except Exception:
                    pass
                with self._lock:
                    self._resume_pending = max(0, self._resume_pending - 1)
            elif isinstance(a, lt.save_resume_data_failed_alert):
                with self._lock:
                    self._resume_pending = max(0, self._resume_pending - 1)
            elif isinstance(a, lt.metadata_received_alert):
                try:
                    ih = _best_hash(a.handle)
                    ti = a.handle.torrent_file()
                    if ih and ti is not None:
                        benc = lt.create_torrent(ti).generate()
                        (self.resume_dir / f"{ih}.torrent").write_bytes(lt.bencode(benc))
                        with self._lock:
                            if ih in self._meta:
                                self._meta[ih]["name"] = ti.name()
                                meta_dirty = True
                except Exception:
                    pass
            elif isinstance(a, lt.torrent_finished_alert):
                try:
                    ih = _best_hash(a.handle)
                    name = ""
                    all_dl = 0
                    with self._lock:
                        meta = self._meta.get(ih, {})
                        name = meta.get("name") or ih[:12]
                        st = a.handle.status()
                        all_dl = int(st.all_time_download)
                        if ih in self._meta and not self._meta[ih].get("finished_at"):
                            self._meta[ih]["finished_at"] = time.time()
                            meta_dirty = True
                        if self._settings.get("stop_on_complete") and ih in self._meta:
                            a.handle.unset_flags(lt.torrent_flags.auto_managed)
                            a.handle.pause()
                            self._meta[ih]["manually_paused"] = True
                            meta_dirty = True
                        if a.handle.is_valid():
                            a.handle.save_resume_data()
                    if all_dl > 0:
                        self._emit("torrent_finished", {"id": ih, "name": name})
                        if self._settings.get("auto_scan_on_complete", True):
                            self.scan_torrent(ih)
                except Exception:
                    pass
            elif hasattr(lt, "storage_moved_alert") and isinstance(a, lt.storage_moved_alert):
                try:
                    ih = _best_hash(a.handle)
                    new_path = str(a.storage_path())
                    with self._lock:
                        if ih in self._meta:
                            self._meta[ih]["save_path"] = new_path
                            meta_dirty = True
                        if a.handle.is_valid():
                            a.handle.save_resume_data()
                except Exception:
                    pass
        if meta_dirty:
            with self._lock:
                self._save_meta_file()

    def _enforce_seed_limits(self) -> None:
        dirty = False
        now = time.time()
        with self._lock:
            default_ratio = float(self._settings.get("default_ratio_limit", 0.0) or 0.0)
            default_mins = int(self._settings.get("default_seed_time_min", 0) or 0)
            for ih, h in list(self._handles.items()):
                if not h.is_valid():
                    continue
                meta = self._meta.get(ih)
                if not meta or meta.get("manually_paused"):
                    continue
                st = h.status()
                if st.progress < 0.9999 or bool(st.flags & lt.torrent_flags.paused):
                    continue
                ratio_lim = float(meta.get("ratio_limit", 0.0) or 0.0) or default_ratio
                time_lim_min = int(meta.get("seed_time_min", 0) or 0) or default_mins
                if ratio_lim <= 0 and time_lim_min <= 0:
                    continue

                dl = max(int(st.all_time_download), int(st.total_wanted_done))
                ul = int(st.all_time_upload)
                ratio = (ul / dl) if dl > 0 else 0.0
                finished_at = float(meta.get("finished_at") or meta.get("added_at") or now)
                seeded_min = (now - finished_at) / 60.0

                should_stop = False
                if ratio_lim > 0 and dl > 0 and ratio >= ratio_lim:
                    should_stop = True
                elif time_lim_min > 0 and seeded_min >= time_lim_min:
                    should_stop = True

                if should_stop:
                    h.unset_flags(lt.torrent_flags.auto_managed)
                    h.pause()
                    meta["manually_paused"] = True
                    dirty = True
            if dirty:
                self._save_meta_file()

    def _scan_watch_folder(self) -> None:
        with self._lock:
            if not self._settings.get("watch_folder_enabled"):
                return
            wf = str(self._settings.get("watch_folder") or "").strip()
            default_save = self._settings["save_path"]
        if not wf:
            return
        p = Path(wf)
        if not p.exists() or not p.is_dir():
            return
        for tf in p.glob("*.torrent"):
            key = f"{tf.resolve()}:{tf.stat().st_mtime_ns}"
            if key in self._watched_seen:
                continue
            self._watched_seen.add(key)
            try:
                raw = tf.read_bytes()
                insp = self.inspect_torrent_bytes(tf.name, raw)
                if "token" in insp:
                    res = self.add_torrent(
                        token=insp["token"],
                        save_path=default_save,
                        selected_indices=None,
                        start_now=True,
                        sequential=False,
                    )
                    if res.get("ok"):
                        self._emit("watch_added", {"name": insp["info"]["name"], "id": res["id"]})
            except Exception:
                continue

    def _check_queue_complete(self) -> None:
        active_dl = 0
        with self._lock:
            action = self._settings.get("after_complete_action", "none")
            for h in self._handles.values():
                if not h.is_valid():
                    continue
                st = h.status()
                if not bool(st.flags & lt.torrent_flags.paused) and st.progress < 0.9999:
                    active_dl += 1
        if self._prev_active_downloads > 0 and active_dl == 0 and action != "none":
            self._emit("queue_completed", {"action": action})
        self._prev_active_downloads = active_dl

    def _pump_loop(self) -> None:
        while not self._stop_event.is_set():
            try:
                self._handle_alerts()
                now = time.time()
                if now - self._last_stats_req >= 2.0:
                    self._last_stats_req = now
                    try:
                        st = self._session.status()
                        self._dht_nodes = int(getattr(st, "dht_nodes", self._dht_nodes))
                        self._session_dl_rate = int(getattr(st, "download_rate", 0))
                        self._session_ul_rate = int(getattr(st, "upload_rate", 0))
                    except Exception:
                        pass
                    self._enforce_seed_limits()
                    self._check_queue_complete()
                if now - self._last_watch_scan >= 3.0:
                    self._last_watch_scan = now
                    self._scan_watch_folder()
                if now - self._last_resume_save >= 30.0:
                    self._request_save_resume_all()
            except Exception:
                pass
            self._stop_event.wait(0.45)

    def _on_scan_update(self, ih: str, result: dict[str, Any]) -> None:
        name = ih[:12]
        with self._lock:
            meta = self._meta.get(ih)
            if meta is None:
                return
            meta["scan"] = result
            name = meta.get("name") or name
            if result.get("verdict") != "scanning":
                self._save_meta_file()
        if result.get("verdict") in ("infected", "warning"):
            self._emit("scan_alert", {"id": ih, "name": name, "scan": result})

    def scan_torrent(self, ih: str) -> dict[str, Any]:
        target = self.get_open_target(ih)
        if not target:
            return {"error": "Files not found on disk yet."}
        with self._lock:
            if ih not in self._meta:
                return {"error": "Torrent not found."}
            cfg = {
                "scan_defender": bool(self._settings.get("scan_defender", True)),
                "scan_vt_enabled": bool(self._settings.get("scan_vt_enabled", False)),
                "scan_vt_api_key": str(self._settings.get("scan_vt_api_key") or "").strip(),
                "scan_vt_upload": bool(self._settings.get("scan_vt_upload", False)),
            }
        self._scanner.enqueue(ih, target, cfg)
        return {"ok": True}

    def shutdown(self) -> None:
        if self._stop_event.is_set():
            return
        self._scanner.stop()
        with self._lock:
            self._save_meta_file()
        pending = self._request_save_resume_all()
        deadline = time.time() + 3.0
        self._stop_event.set()
        while pending > 0 and time.time() < deadline:
            try:
                self._handle_alerts()
                with self._lock:
                    pending = self._resume_pending
            except Exception:
                break
            time.sleep(0.05)

    # ---- Inspecting & adding ----
    def inspect_torrent_bytes(self, filename: str, raw: bytes) -> dict[str, Any]:
        try:
            ti = lt.torrent_info(raw)
        except Exception as exc:
            return {"error": f"Failed to parse .torrent file: {exc}"}

        ih = _ti_hash(ti)
        fs = ti.files()
        files = [
            {"index": idx, "path": fs.file_path(idx).replace("\\", "/"), "size": int(fs.file_size(idx))}
            for idx in range(fs.num_files())
            if not _is_pad_file(fs, idx)
        ]
        token = uuid.uuid4().hex
        with self._lock:
            if len(self._pending_tokens) > 20:
                self._pending_tokens.pop(next(iter(self._pending_tokens)), None)
            self._pending_tokens[token] = {"raw": raw, "info_hash": ih, "filename": filename}
            default_save = self._settings["save_path"]
            cats = [dict(c) for c in self._settings.get("categories", [])]

        return {
            "type": "torrent",
            "token": token,
            "default_save_path": default_save,
            "categories": cats,
            "info": {
                "name": ti.name() or Path(filename).stem,
                "info_hash": ih,
                "total_size": int(ti.total_size()),
                "files": files,
            },
        }

    def inspect_torrent_file(self, path_str: str) -> dict[str, Any]:
        p = Path(path_str)
        if not p.exists():
            return {"error": f"File not found: {path_str}"}
        try:
            return self.inspect_torrent_bytes(p.name, p.read_bytes())
        except Exception as exc:
            return {"error": f"Failed to read file: {exc}"}

    def add_torrent(
        self,
        token: str,
        save_path: str,
        selected_indices: list[int] | None = None,
        start_now: bool = True,
        sequential: bool = False,
        category: str = "",
    ) -> dict[str, Any]:
        with self._lock:
            entry = self._pending_tokens.pop(token, None)
            if not entry:
                return {"error": "Torrent preview expired. Please select the file again."}
            raw = entry["raw"]
            try:
                ti = lt.torrent_info(raw)
            except Exception as exc:
                return {"error": f"Failed to parse torrent: {exc}"}

            ih = _ti_hash(ti)
            if ih in self._handles and self._handles[ih].is_valid():
                return {"error": "This torrent is already in your list.", "id": ih}

            dest = (save_path or self._settings["save_path"]).strip()
            Path(dest).mkdir(parents=True, exist_ok=True)

            params = lt.add_torrent_params()
            params.ti = ti
            params.save_path = dest

            num_files = ti.files().num_files()
            if selected_indices is not None:
                sel = {int(i) for i in selected_indices}
                params.file_priorities = [4 if i in sel else 0 for i in range(num_files)]

            if start_now:
                params.flags &= ~lt.torrent_flags.paused
                params.flags |= lt.torrent_flags.auto_managed
            else:
                params.flags |= lt.torrent_flags.paused
                params.flags &= ~lt.torrent_flags.auto_managed

            if sequential:
                params.flags |= lt.torrent_flags.sequential_download

            disable_pex_flag = getattr(lt.torrent_flags, "disable_pex", None)
            if disable_pex_flag is not None and not self._settings.get("enable_pex", True):
                params.flags |= disable_pex_flag

            handle = self._session.add_torrent(params)
            actual_hash = _best_hash(handle) or ih
            self._handles[actual_hash] = handle

            try:
                (self.resume_dir / f"{actual_hash}.torrent").write_bytes(raw)
            except Exception:
                pass

            self._meta[actual_hash] = {
                "name": ti.name() or Path(entry["filename"]).stem,
                "save_path": dest,
                "added_at": time.time(),
                "manually_paused": not start_now,
                "sequential": bool(sequential),
                "category": str(category or "").strip(),
                "dl_limit_kbps": 0,
                "ul_limit_kbps": 0,
                "ratio_limit": 0.0,
                "seed_time_min": 0,
                "magnet_uri": "",
            }
            self._save_meta_file()
            try:
                handle.save_resume_data()
            except Exception:
                pass
            return {"id": actual_hash, "ok": True}

    def add_magnet(
        self,
        uri: str,
        save_path: str,
        start_now: bool = True,
        sequential: bool = False,
        category: str = "",
    ) -> dict[str, Any]:
        clean = (uri or "").strip()
        if not clean.lower().startswith("magnet:?"):
            return {"error": "Invalid magnet link format."}
        try:
            params = lt.parse_magnet_uri(clean)
        except Exception as exc:
            return {"error": f"Failed to parse magnet link: {exc}"}

        with self._lock:
            dest = (save_path or self._settings["save_path"]).strip()
            Path(dest).mkdir(parents=True, exist_ok=True)
            params.save_path = dest

            if start_now:
                params.flags &= ~lt.torrent_flags.paused
                params.flags |= lt.torrent_flags.auto_managed
            else:
                params.flags |= lt.torrent_flags.paused
                params.flags &= ~lt.torrent_flags.auto_managed

            if sequential:
                params.flags |= lt.torrent_flags.sequential_download

            disable_pex_flag = getattr(lt.torrent_flags, "disable_pex", None)
            if disable_pex_flag is not None and not self._settings.get("enable_pex", True):
                params.flags |= disable_pex_flag

            handle = self._session.add_torrent(params)
            ih = _best_hash(handle)
            if ih in self._handles and self._handles[ih] != handle:
                return {"error": "This torrent is already in your list.", "id": ih}
            self._handles[ih] = handle

            name = getattr(params, "name", "") or f"magnet:{ih[:10]}"
            self._meta[ih] = {
                "name": name,
                "save_path": dest,
                "added_at": time.time(),
                "manually_paused": not start_now,
                "sequential": bool(sequential),
                "category": str(category or "").strip(),
                "dl_limit_kbps": 0,
                "ul_limit_kbps": 0,
                "ratio_limit": 0.0,
                "seed_time_min": 0,
                "magnet_uri": clean,
            }
            self._save_meta_file()
            return {"id": ih, "ok": True}

    # ---- Create .torrent ----
    def get_create_state(self) -> dict[str, Any]:
        with self._lock:
            return dict(self._create_state)

    def create_torrent_async(
        self,
        source_path: str,
        out_path: str,
        trackers: list[str],
        piece_size_kb: int = 0,
        comment: str = "",
        is_private: bool = False,
        seed_after: bool = False,
    ) -> dict[str, Any]:
        src = Path(source_path or "")
        if not src.exists():
            return {"error": "Source path does not exist."}
        out = Path(out_path or "")
        if not str(out_path).strip():
            return {"error": "Output .torrent path is required."}
        if out.suffix.lower() != ".torrent":
            out = out.with_suffix(".torrent")

        with self._lock:
            if self._create_state["status"] == "running":
                return {"error": "Another torrent creation is already running."}
            self._create_state = {"status": "running", "progress": 0.0, "error": "", "out_path": str(out)}

        def _worker() -> None:
            try:
                piece_bytes = max(0, int(piece_size_kb or 0)) * 1024
                if hasattr(lt, "list_files"):
                    file_entries = lt.list_files(str(src))
                    if len(file_entries) == 0:
                        raise ValueError("Selected folder contains no files.")
                    ct = lt.create_torrent(file_entries, piece_size=piece_bytes)
                else:
                    fs = lt.file_storage()
                    lt.add_files(fs, str(src))
                    if fs.num_files() == 0:
                        raise ValueError("Selected folder contains no files.")
                    ct = lt.create_torrent(fs, piece_size=piece_bytes)
                ct.set_creator(f"RingTorrent/{APP_VERSION}")
                if comment.strip():
                    ct.set_comment(comment.strip())
                if is_private:
                    ct.set_priv(True)
                tier = 0
                for tr in trackers:
                    url = tr.strip()
                    if url:
                        ct.add_tracker(url, tier)
                        tier += 1

                total_pieces = max(1, ct.num_pieces())

                def _prog(idx: int) -> None:
                    with self._lock:
                        self._create_state["progress"] = min(0.99, (idx + 1) / total_pieces)

                lt.set_piece_hashes(ct, str(src.parent), _prog)
                raw = lt.bencode(ct.generate())
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_bytes(raw)

                if seed_after:
                    insp = self.inspect_torrent_bytes(out.name, raw)
                    if "token" in insp:
                        self.add_torrent(
                            token=insp["token"],
                            save_path=str(src.parent),
                            selected_indices=None,
                            start_now=True,
                            sequential=False,
                        )

                with self._lock:
                    self._create_state = {"status": "done", "progress": 1.0, "error": "", "out_path": str(out)}
            except Exception as exc:
                with self._lock:
                    self._create_state = {"status": "error", "progress": 0.0, "error": str(exc), "out_path": str(out)}

        threading.Thread(target=_worker, daemon=True).start()
        return {"ok": True}

    # ---- Per-torrent operations ----
    def toggle_pause(self, ih: str) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            meta = self._meta.setdefault(ih, {})
            st = h.status()
            is_paused = meta.get("manually_paused") or bool(st.flags & lt.torrent_flags.paused)
            if is_paused:
                h.set_flags(lt.torrent_flags.auto_managed)
                h.resume()
                meta["manually_paused"] = False
            else:
                h.unset_flags(lt.torrent_flags.auto_managed)
                h.pause()
                meta["manually_paused"] = True
            self._save_meta_file()
            try:
                h.save_resume_data()
            except Exception:
                pass
            return {"ok": True, "paused": not is_paused}

    def pause_all(self) -> None:
        with self._lock:
            for ih, h in self._handles.items():
                if not h.is_valid():
                    continue
                h.unset_flags(lt.torrent_flags.auto_managed)
                h.pause()
                self._meta.setdefault(ih, {})["manually_paused"] = True
            self._save_meta_file()

    def resume_all(self) -> None:
        with self._lock:
            for ih, h in self._handles.items():
                if not h.is_valid():
                    continue
                h.set_flags(lt.torrent_flags.auto_managed)
                h.resume()
                self._meta.setdefault(ih, {})["manually_paused"] = False
            self._save_meta_file()

    def remove_torrent(self, ih: str, delete_files: bool = False) -> dict[str, Any]:
        with self._lock:
            h = self._handles.pop(ih, None)
            self._meta.pop(ih, None)
            if h and h.is_valid():
                if delete_files:
                    self._session.remove_torrent(h, getattr(lt.options_t, "delete_files", 1))
                else:
                    self._session.remove_torrent(h)
            for ext in (".fastresume", ".torrent"):
                f = self.resume_dir / f"{ih}{ext}"
                if f.exists():
                    try:
                        f.unlink()
                    except Exception:
                        pass
            self._save_meta_file()
            return {"ok": True}

    def recheck_torrent(self, ih: str) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            h.force_recheck()
            return {"ok": True}

    def force_reannounce(self, ih: str) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            h.force_reannounce()
            return {"ok": True}

    def add_tracker(self, ih: str, url: str, tier: int = 0) -> dict[str, Any]:
        clean = (url or "").strip()
        if not clean:
            return {"error": "Tracker URL is empty."}
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            h.add_tracker({"url": clean, "tier": int(tier or 0)})
            try:
                h.force_reannounce()
                h.save_resume_data()
            except Exception:
                pass
            return {"ok": True}

    def remove_tracker(self, ih: str, url: str) -> dict[str, Any]:
        target = (url or "").strip()
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            kept = []
            for tr in h.trackers():
                t_url = tr.get("url", "") if isinstance(tr, dict) else getattr(tr, "url", "")
                t_tier = int(tr.get("tier", 0) if isinstance(tr, dict) else getattr(tr, "tier", 0))
                if t_url != target:
                    kept.append({"url": t_url, "tier": t_tier})
            h.replace_trackers(kept)
            try:
                h.save_resume_data()
            except Exception:
                pass
            return {"ok": True}

    def set_sequential(self, ih: str, enabled: bool) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            if enabled:
                h.set_flags(lt.torrent_flags.sequential_download)
            else:
                h.unset_flags(lt.torrent_flags.sequential_download)
            self._meta.setdefault(ih, {})["sequential"] = bool(enabled)
            self._save_meta_file()
            return {"ok": True}

    def set_torrent_limits(
        self,
        ih: str,
        dl_limit_kbps: int = 0,
        ul_limit_kbps: int = 0,
        ratio_limit: float = 0.0,
        seed_time_min: int = 0,
    ) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            meta = self._meta.setdefault(ih, {})
            meta["dl_limit_kbps"] = max(0, int(dl_limit_kbps or 0))
            meta["ul_limit_kbps"] = max(0, int(ul_limit_kbps or 0))
            meta["ratio_limit"] = max(0.0, float(ratio_limit or 0.0))
            meta["seed_time_min"] = max(0, int(seed_time_min or 0))
            self._apply_handle_limits(h, meta)
            self._save_meta_file()
            return {"ok": True}

    def set_torrent_category(self, ih: str, category: str) -> dict[str, Any]:
        with self._lock:
            if ih not in self._meta:
                return {"error": "Torrent not found"}
            self._meta[ih]["category"] = str(category or "").strip()
            self._save_meta_file()
            return {"ok": True}

    def move_storage(self, ih: str, new_path: str) -> dict[str, Any]:
        dest = (new_path or "").strip()
        if not dest:
            return {"error": "Destination folder is required."}
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            Path(dest).mkdir(parents=True, exist_ok=True)
            h.move_storage(dest)
            self._meta.setdefault(ih, {})["save_path"] = dest
            self._save_meta_file()
            return {"ok": True}

    def get_magnet_uri(self, ih: str) -> str:
        with self._lock:
            h = self._handles.get(ih)
            if h and h.is_valid():
                try:
                    return str(lt.make_magnet_uri(h))
                except Exception:
                    pass
            return str(self._meta.get(ih, {}).get("magnet_uri") or "")

    def set_file_priorities(self, ih: str, priorities: list[int] | dict[str, int]) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Torrent not found"}
            if isinstance(priorities, dict):
                cur = [int(p) for p in h.get_file_priorities()]
                ti = h.torrent_file()
                total = ti.files().num_files() if ti is not None else len(cur)
                if len(cur) < total:
                    cur.extend([4] * (total - len(cur)))
                for k, v in priorities.items():
                    idx = int(k)
                    if 0 <= idx < len(cur):
                        cur[idx] = 4 if int(v) > 0 else 0
                h.prioritize_files(cur)
            else:
                h.prioritize_files([4 if int(p) > 0 else 0 for p in priorities])
            try:
                h.save_resume_data()
            except Exception:
                pass
            return {"ok": True}

    def get_open_target(self, ih: str) -> str | None:
        with self._lock:
            h = self._handles.get(ih)
            meta = self._meta.get(ih, {})
            save_path = meta.get("save_path") or self._settings["save_path"]
            if h and h.is_valid():
                st = h.status()
                if st.save_path:
                    save_path = st.save_path
                try:
                    ti = h.torrent_file()
                    if ti is not None and ti.files().num_files() == 1:
                        single = Path(save_path) / ti.files().file_path(0)
                        if single.exists():
                            return str(single)
                    elif ti is not None:
                        root = Path(save_path) / ti.name()
                        if root.exists():
                            return str(root)
                except Exception:
                    pass
            return save_path if Path(save_path).exists() else None

    # ---- Snapshots ----
    def get_snapshot(self) -> dict[str, Any]:
        torrents: list[dict[str, Any]] = []
        total_dl = 0
        total_ul = 0
        with self._lock:
            for ih, h in list(self._handles.items()):
                if not h.is_valid():
                    continue
                st = h.status()
                meta = self._meta.get(ih, {})
                state_str = _state_name(st, bool(meta.get("manually_paused")))
                dl_rate = int(st.download_payload_rate)
                ul_rate = int(st.upload_payload_rate)
                total_dl += dl_rate
                total_ul += ul_rate

                total_wanted = int(st.total_wanted)
                total_done = int(st.total_wanted_done)
                remaining = max(0, total_wanted - total_done)
                eta = (remaining / dl_rate) if (dl_rate > 0 and remaining > 0) else -1

                uploaded = int(st.all_time_upload)
                downloaded = max(int(st.all_time_download), total_done)
                ratio = (uploaded / downloaded) if downloaded > 0 else 0.0

                err_msg = ""
                try:
                    if st.errc.value() != 0:
                        err_msg = st.errc.message()
                except Exception:
                    pass

                num_files = 0
                try:
                    ti = h.torrent_file()
                    if ti is not None:
                        num_files = ti.files().num_files()
                except Exception:
                    pass

                torrents.append(
                    {
                        "id": ih,
                        "name": st.name or meta.get("name") or ih[:12],
                        "state": state_str,
                        "progress": float(st.progress),
                        "total_size": total_wanted,
                        "done_size": total_done,
                        "all_time_download": int(st.all_time_download),
                        "total_uploaded": uploaded,
                        "ratio": round(ratio, 3),
                        "dl_speed": dl_rate,
                        "ul_speed": ul_rate,
                        "eta": eta,
                        "num_seeds": int(st.num_seeds),
                        "num_peers": int(st.num_peers),
                        "total_seeds": int(st.list_seeds),
                        "total_peers": int(st.list_peers),
                        "save_path": st.save_path or meta.get("save_path", ""),
                        "added_at": float(meta.get("added_at", 0)),
                        "sequential": bool(st.flags & lt.torrent_flags.sequential_download),
                        "category": str(meta.get("category") or ""),
                        "dl_limit_kbps": int(meta.get("dl_limit_kbps", 0) or 0),
                        "ul_limit_kbps": int(meta.get("ul_limit_kbps", 0) or 0),
                        "ratio_limit": float(meta.get("ratio_limit", 0.0) or 0.0),
                        "seed_time_min": int(meta.get("seed_time_min", 0) or 0),
                        "num_files": num_files,
                        "error": err_msg,
                        "scan": (
                            {
                                "verdict": meta["scan"].get("verdict", "idle"),
                                "summary": meta["scan"].get("summary", ""),
                                "vt_malicious": meta["scan"].get("vt_malicious", 0),
                                "vt_total": meta["scan"].get("vt_total", 0),
                            }
                            if isinstance(meta.get("scan"), dict)
                            else None
                        ),
                    }
                )

            save_dir = self._settings["save_path"]
            dht_enabled = bool(self._settings.get("enable_dht", True))
            turtle = bool(self._settings.get("turtle_enabled", False))
            dl_lim_b, ul_lim_b = self._effective_rate_limits(self._settings)
            cats = [dict(c) for c in self._settings.get("categories", [])]

        return {
            "torrents": torrents,
            "categories": cats,
            "stats": {
                "dl_speed": total_dl,
                "ul_speed": total_ul,
                "dht_enabled": dht_enabled,
                "dht_nodes": int(self._dht_nodes),
                "disk_free": get_free_space(save_dir),
                "dl_limit": dl_lim_b // 1024,
                "ul_limit": ul_lim_b // 1024,
                "turtle_enabled": turtle,
            },
        }

    def get_torrent_details(self, ih: str) -> dict[str, Any] | None:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return None
            st = h.status()
            files: list[dict[str, Any]] = []
            try:
                ti = h.torrent_file()
                if ti is not None:
                    fs = ti.files()
                    prios = [int(p) for p in h.get_file_priorities()]
                    fprog = h.file_progress()
                    for idx in range(fs.num_files()):
                        if _is_pad_file(fs, idx):
                            continue
                        sz = int(fs.file_size(idx))
                        got = int(fprog[idx]) if idx < len(fprog) else 0
                        p = (got / sz) if sz > 0 else 1.0
                        files.append(
                            {
                                "index": idx,
                                "path": fs.file_path(idx).replace("\\", "/"),
                                "size": sz,
                                "progress": min(1.0, max(0.0, p)),
                                "priority": prios[idx] if idx < len(prios) else 4,
                            }
                        )
            except Exception:
                pass

            trackers: list[dict[str, Any]] = []
            try:
                for tr in h.trackers():
                    if isinstance(tr, dict):
                        url = tr.get("url", "")
                        tier = int(tr.get("tier", 0))
                        verified = bool(tr.get("verified", False))
                        msg = str(tr.get("message", ""))
                    else:
                        url = getattr(tr, "url", "")
                        tier = int(getattr(tr, "tier", 0))
                        verified = bool(getattr(tr, "verified", False))
                        msg = str(getattr(tr, "message", ""))
                    trackers.append({"url": url, "tier": tier, "verified": verified, "message": msg})
            except Exception:
                pass

            peers: list[dict[str, Any]] = []
            try:
                for p in h.get_peer_info():
                    ip_raw = getattr(p, "ip", ("", 0))
                    ip = f"{ip_raw[0]}:{ip_raw[1]}" if isinstance(ip_raw, tuple) else str(ip_raw)
                    client_raw = getattr(p, "client", b"")
                    client = client_raw.decode("utf-8", errors="ignore") if isinstance(client_raw, bytes) else str(client_raw)
                    peers.append(
                        {
                            "ip": ip,
                            "client": client,
                            "progress": float(getattr(p, "progress", 0.0)),
                            "dl_speed": int(getattr(p, "payload_down_speed", 0)),
                            "ul_speed": int(getattr(p, "payload_up_speed", 0)),
                        }
                    )
            except Exception:
                pass

            return {
                "id": ih,
                "pieces": _downsample_pieces(st.pieces),
                "files": files,
                "trackers": trackers,
                "peers": peers[:60],
                "scan": dict(self._meta.get(ih, {}).get("scan")) if isinstance(self._meta.get(ih, {}).get("scan"), dict) else None,
            }
