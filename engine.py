from __future__ import annotations

import json
import os
import shutil
import threading
import time
import uuid
from pathlib import Path
from typing import Any

import libtorrent as lt

from updater import APP_VERSION, DEFAULT_UPDATE_REPO


def get_default_downloads_dir() -> str:
    """Return user's Windows Downloads folder, falling back safely."""
    try:
        import winreg  # type: ignore

        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders",
        ) as key:
            val, _ = winreg.QueryValueEx(
                key, "{374DE290-123F-4565-9164-39C4925E467B}"
            )
            expanded = os.path.expandvars(val)
            if expanded:
                return expanded
    except Exception:
        pass
    home_dl = Path.home() / "Downloads"
    return str(home_dl)


def get_data_dir() -> Path:
    """Store state outside OneDrive by default to prevent sync locks."""
    local = os.environ.get("LOCALAPPDATA")
    if local:
        base = Path(local) / "RingTorrent"
    else:
        base = Path.home() / ".ringtorrent"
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
        ih = handle.info_hashes()
        return str(ih.get_best())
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
    if st in (
        lt.torrent_status.checking_files,
        lt.torrent_status.checking_resume_data,
    ):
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


DEFAULT_SETTINGS: dict[str, Any] = {
    "language": "en",
    "theme": "auto",
    "save_path": "",
    "dl_limit_kbps": 0,
    "ul_limit_kbps": 0,
    "max_active_downloads": 5,
    "max_connections": 200,
    "listen_port": 0,
    "encryption": "enabled",
    "enable_dht": True,
    "enable_pex": True,
    "enable_lsd": True,
    "stop_on_complete": False,
    "auto_check_updates": True,
    "update_url": DEFAULT_UPDATE_REPO,
}


class TorrentEngine:
    def __init__(self, data_dir: Path | None = None) -> None:
        self.data_dir = data_dir or get_data_dir()
        self.resume_dir = self.data_dir / "resume"
        self.resume_dir.mkdir(parents=True, exist_ok=True)
        self.settings_path = self.data_dir / "settings.json"
        self.meta_path = self.data_dir / "torrents.json"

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

        self._session = lt.session(self._build_settings_pack(self._settings))
        self._restore_torrents()

        self._thread = threading.Thread(target=self._pump_loop, daemon=True)
        self._thread.start()

    # ---- Config & persistence ----
    def _load_settings(self) -> dict[str, Any]:
        s = dict(DEFAULT_SETTINGS)
        s["save_path"] = get_default_downloads_dir()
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
        return s

    def _save_settings_file(self) -> None:
        tmp = self.settings_path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(self._settings, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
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
        tmp.write_text(
            json.dumps(self._meta, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        tmp.replace(self.meta_path)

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
            "download_rate_limit": max(0, int(s.get("dl_limit_kbps", 0))) * 1024,
            "upload_rate_limit": max(0, int(s.get("ul_limit_kbps", 0))) * 1024,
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
            return dict(self._settings)

    def update_settings(self, new_settings: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            save_path = str(new_settings.get("save_path", "")).strip()
            if not save_path:
                save_path = get_default_downloads_dir()
            Path(save_path).mkdir(parents=True, exist_ok=True)
            lang = str(new_settings.get("language", self._settings.get("language", "en"))).lower()
            if lang not in ("en", "ru"):
                lang = "en"
            theme = str(new_settings.get("theme", self._settings.get("theme", "auto"))).lower()
            if theme not in ("auto", "dark", "light"):
                theme = "auto"
            self._settings.update(
                {
                    "language": lang,
                    "theme": theme,
                    "save_path": save_path,
                    "dl_limit_kbps": max(0, int(new_settings.get("dl_limit_kbps", 0) or 0)),
                    "ul_limit_kbps": max(0, int(new_settings.get("ul_limit_kbps", 0) or 0)),
                    "max_active_downloads": max(1, int(new_settings.get("max_active_downloads", 5) or 5)),
                    "max_connections": max(20, int(new_settings.get("max_connections", 200) or 200)),
                    "listen_port": max(0, min(65535, int(new_settings.get("listen_port", 0) or 0))),
                    "encryption": str(new_settings.get("encryption", "enabled")),
                    "enable_dht": bool(new_settings.get("enable_dht", True)),
                    "enable_pex": bool(new_settings.get("enable_pex", True)),
                    "enable_lsd": bool(new_settings.get("enable_lsd", True)),
                    "stop_on_complete": bool(new_settings.get("stop_on_complete", False)),
                    "auto_check_updates": bool(new_settings.get("auto_check_updates", True)),
                    "update_url": str(new_settings.get("update_url", "") or "").strip() or DEFAULT_UPDATE_REPO,
                }
            )
            self._save_settings_file()
            self._session.apply_settings(self._build_settings_pack(self._settings))
            # Apply PEX toggle to existing handles if supported
            disable_pex_flag = getattr(lt.torrent_flags, "disable_pex", None)
            if disable_pex_flag is not None:
                for h in self._handles.values():
                    if not h.is_valid():
                        continue
                    if self._settings["enable_pex"]:
                        h.unset_flags(disable_pex_flag)
                    else:
                        h.set_flags(disable_pex_flag)
            return dict(self._settings)

    # ---- Restoration & background loop ----
    def _restore_torrents(self) -> None:
        with self._lock:
            for ih, meta in list(self._meta.items()):
                try:
                    resume_file = self.resume_dir / f"{ih}.fastresume"
                    torrent_file = self.resume_dir / f"{ih}.torrent"
                    params = None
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

                    save_path = meta.get("save_path") or self._settings["save_path"]
                    params.save_path = save_path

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
                    with self._lock:
                        if self._settings.get("stop_on_complete") and ih in self._meta:
                            a.handle.unset_flags(lt.torrent_flags.auto_managed)
                            a.handle.pause()
                            self._meta[ih]["manually_paused"] = True
                            meta_dirty = True
                        if a.handle.is_valid():
                            a.handle.save_resume_data()
                except Exception:
                    pass
            elif hasattr(lt, "session_stats_alert") and isinstance(a, lt.session_stats_alert):
                try:
                    vals = a.values
                    # Find dht.dht_nodes metric safely if exposed
                    if isinstance(vals, dict) and "dht.dht_nodes" in vals:
                        self._dht_nodes = int(vals["dht.dht_nodes"])
                except Exception:
                    pass
        if meta_dirty:
            with self._lock:
                self._save_meta_file()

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
                if now - self._last_resume_save >= 30.0:
                    self._request_save_resume_all()
            except Exception:
                pass
            self._stop_event.wait(0.45)

    def shutdown(self) -> None:
        if self._stop_event.is_set():
            return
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
            return {"error": f"Не удалось прочитать .torrent файл: {exc}"}

        ih = _ti_hash(ti)
        fs = ti.files()
        files = []
        for idx in range(fs.num_files()):
            files.append(
                {
                    "index": idx,
                    "path": fs.file_path(idx).replace("\\", "/"),
                    "size": int(fs.file_size(idx)),
                }
            )

        token = uuid.uuid4().hex
        with self._lock:
            # Keep pending cache bounded
            if len(self._pending_tokens) > 20:
                oldest = next(iter(self._pending_tokens))
                self._pending_tokens.pop(oldest, None)
            self._pending_tokens[token] = {
                "raw": raw,
                "info_hash": ih,
                "filename": filename,
            }
            default_save = self._settings["save_path"]

        return {
            "type": "torrent",
            "token": token,
            "default_save_path": default_save,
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
            return {"error": f"Файл не найден: {path_str}"}
        try:
            raw = p.read_bytes()
        except Exception as exc:
            return {"error": f"Ошибка чтения файла: {exc}"}
        return self.inspect_torrent_bytes(p.name, raw)

    def add_torrent(
        self,
        token: str,
        save_path: str,
        selected_indices: list[int] | None = None,
        start_now: bool = True,
        sequential: bool = False,
    ) -> dict[str, Any]:
        with self._lock:
            entry = self._pending_tokens.pop(token, None)
            if not entry:
                return {"error": "Данные торрента устарели. Выберите файл заново."}
            raw = entry["raw"]
            try:
                ti = lt.torrent_info(raw)
            except Exception as exc:
                return {"error": f"Ошибка парсинга торрента: {exc}"}

            ih = _ti_hash(ti)
            if ih in self._handles and self._handles[ih].is_valid():
                return {"error": "Этот торрент уже добавлен в список.", "id": ih}

            dest = (save_path or self._settings["save_path"]).strip()
            Path(dest).mkdir(parents=True, exist_ok=True)

            params = lt.add_torrent_params()
            params.ti = ti
            params.save_path = dest

            num_files = ti.files().num_files()
            if selected_indices is not None:
                selected_set = {int(i) for i in selected_indices}
                params.file_priorities = [
                    4 if i in selected_set else 0 for i in range(num_files)
                ]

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

            # Persist original .torrent bytes for reliable restarts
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
    ) -> dict[str, Any]:
        clean = (uri or "").strip()
        if not clean.lower().startswith("magnet:?"):
            return {"error": "Неверный формат magnet-ссылки."}
        try:
            params = lt.parse_magnet_uri(clean)
        except Exception as exc:
            return {"error": f"Не удалось разобрать magnet-ссылку: {exc}"}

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
                return {"error": "Эта раздача уже добавлена.", "id": ih}
            self._handles[ih] = handle

            name = getattr(params, "name", "") or f"magnet:{ih[:10]}"
            self._meta[ih] = {
                "name": name,
                "save_path": dest,
                "added_at": time.time(),
                "manually_paused": not start_now,
                "sequential": bool(sequential),
                "magnet_uri": clean,
            }
            self._save_meta_file()
            return {"id": ih, "ok": True}

    # ---- Per-torrent operations ----
    def toggle_pause(self, ih: str) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Торрент не найден"}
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
                    opts = getattr(lt.options_t, "delete_files", 1)
                    self._session.remove_torrent(h, opts)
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
                return {"error": "Торрент не найден"}
            h.force_recheck()
            return {"ok": True}

    def set_sequential(self, ih: str, enabled: bool) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Торрент не найден"}
            if enabled:
                h.set_flags(lt.torrent_flags.sequential_download)
            else:
                h.unset_flags(lt.torrent_flags.sequential_download)
            self._meta.setdefault(ih, {})["sequential"] = bool(enabled)
            self._save_meta_file()
            return {"ok": True}

    def set_file_priorities(self, ih: str, priorities: list[int]) -> dict[str, Any]:
        with self._lock:
            h = self._handles.get(ih)
            if not h or not h.is_valid():
                return {"error": "Торрент не найден"}
            clean = [4 if int(p) > 0 else 0 for p in priorities]
            h.prioritize_files(clean)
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

                name = st.name or meta.get("name") or ih[:12]
                torrents.append(
                    {
                        "id": ih,
                        "name": name,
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
                        "num_files": num_files,
                        "error": err_msg,
                    }
                )

            save_dir = self._settings["save_path"]
            dht_enabled = bool(self._settings.get("enable_dht", True))
            dl_limit = int(self._settings.get("dl_limit_kbps", 0))
            ul_limit = int(self._settings.get("ul_limit_kbps", 0))

        return {
            "torrents": torrents,
            "stats": {
                "dl_speed": total_dl,
                "ul_speed": total_ul,
                "dht_enabled": dht_enabled,
                "dht_nodes": int(self._dht_nodes),
                "disk_free": get_free_space(save_dir),
                "dl_limit": dl_limit,
                "ul_limit": ul_limit,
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
                    trackers.append(
                        {"url": url, "tier": tier, "verified": verified, "message": msg}
                    )
            except Exception:
                pass

            peers: list[dict[str, Any]] = []
            try:
                for p in h.get_peer_info():
                    ip_raw = getattr(p, "ip", ("", 0))
                    ip = f"{ip_raw[0]}:{ip_raw[1]}" if isinstance(ip_raw, tuple) else str(ip_raw)
                    client_raw = getattr(p, "client", b"")
                    if isinstance(client_raw, bytes):
                        client = client_raw.decode("utf-8", errors="ignore")
                    else:
                        client = str(client_raw)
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
            }
