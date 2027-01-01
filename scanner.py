from __future__ import annotations

import hashlib
import json
import mimetypes
import os
import queue
import subprocess
import threading
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Callable

VT_API_BASE = "https://www.virustotal.com/api/v3"
VT_MAX_UPLOAD_BYTES = 32 * 1024 * 1024  # Free tier direct upload cap (32 MB)

RISKY_EXTENSIONS = {
    ".exe", ".msi", ".msp", ".bat", ".cmd", ".ps1", ".psm1", ".vbs", ".vbe",
    ".js", ".jse", ".wsf", ".wsh", ".scr", ".hta", ".dll", ".sys", ".drv",
    ".com", ".pif", ".jar", ".lnk", ".reg", ".inf", ".cpl", ".iso", ".img",
}
DECOY_EXTENSIONS = {
    ".txt", ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png",
    ".gif", ".webp", ".mp3", ".mp4", ".mkv", ".avi", ".mov", ".zip", ".rar", ".7z",
}


def find_mpcmdrun() -> Path | None:
    if os.name != "nt":
        return None
    plat_root = Path(os.environ.get("ProgramData", r"C:\ProgramData")) / "Microsoft" / "Windows Defender" / "Platform"
    if plat_root.exists():
        dirs = sorted([d for d in plat_root.iterdir() if d.is_dir()], key=lambda d: d.name, reverse=True)
        for d in dirs:
            cand = d / "MpCmdRun.exe"
            if cand.exists():
                return cand
    prog = Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Windows Defender" / "MpCmdRun.exe"
    return prog if prog.exists() else None


def compute_sha256(file_path: Path) -> str:
    h = hashlib.sha256()
    with file_path.open("rb") as fh:
        while True:
            chunk = fh.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest().lower()


def inspect_filenames_static(target: Path) -> tuple[list[str], list[str], list[Path]]:
    """Return (risky_rel_paths, spoofed_rel_paths, executable_candidates_sorted)."""
    risky: list[str] = []
    spoofed: list[str] = []
    candidates: list[Path] = []

    if target.is_file():
        files = [(target, target.name)]
    elif target.is_dir():
        files = []
        count = 0
        for p in target.rglob("*"):
            if p.is_file():
                count += 1
                if count > 4000:
                    break
                try:
                    rel = str(p.relative_to(target)).replace("\\", "/")
                except Exception:
                    rel = p.name
                files.append((p, rel))
    else:
        return ([], [], [])

    for p, rel in files:
        name = p.name
        lower_name = name.lower()
        ext = p.suffix.lower()

        # Check right-to-left override trick (e.g. photo\u202e4pm.exe -> displays as photoexe.mp4)
        if "\u202e" in name or "\u202d" in name or "\u2066" in name or "\u2069" in name:
            spoofed.append(rel)

        # Check double extension spoofing (e.g. movie.mp4.exe, report.pdf.scr)
        parts = lower_name.split(".")
        if len(parts) >= 3 and ext in RISKY_EXTENSIONS:
            prev_ext = "." + parts[-2]
            if prev_ext in DECOY_EXTENSIONS:
                spoofed.append(rel)

        if ext in RISKY_EXTENSIONS:
            risky.append(rel)
            candidates.append(p)

    # Deduplicate spoofed preserving order
    spoofed = list(dict.fromkeys(spoofed))
    # Prefer smaller-to-upload executables, fallback to largest if all big
    def _cand_key(fp: Path) -> tuple[int, int]:
        try:
            sz = fp.stat().st_size
        except Exception:
            sz = 0
        pri = 0 if fp.suffix.lower() in (".exe", ".msi", ".dll", ".scr", ".bat", ".ps1", ".cmd", ".vbs") else 1
        return (pri, -sz)

    candidates.sort(key=_cand_key)
    return (risky[:30], spoofed[:20], candidates)


def check_authenticode_signature(file_path: Path) -> dict[str, Any]:
    if os.name != "nt" or not file_path.exists() or file_path.suffix.lower() not in (".exe", ".msi", ".dll", ".sys", ".ps1", ".scr"):
        return {"checked": False, "status": "n/a", "signer": ""}
    try:
        escaped = str(file_path).replace("'", "''")
        ps = (
            f"$s = Get-AuthenticodeSignature -LiteralPath '{escaped}' -ErrorAction SilentlyContinue; "
            "if ($s) { [PSCustomObject]@{ Status = [string]$s.Status; Signer = if ($s.SignerCertificate) { [string]$s.SignerCertificate.Subject } else { '' } } | ConvertTo-Json -Compress }"
        )
        res = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps],
            capture_output=True,
            text=True,
            timeout=15,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        out = (res.stdout or "").strip()
        if not out:
            return {"checked": True, "status": "unknown", "signer": ""}
        data = json.loads(out)
        status = str(data.get("Status") or "unknown").lower()
        signer = str(data.get("Signer") or "")
        return {"checked": True, "status": status, "signer": signer[:160]}
    except Exception:
        return {"checked": False, "status": "error", "signer": ""}


def run_defender_scan(target: Path, timeout_sec: int = 180) -> dict[str, Any]:
    mp = find_mpcmdrun()
    if not mp:
        return {"status": "unavailable", "detail": "Windows Defender MpCmdRun.exe not found."}
    if not target.exists():
        return {"status": "error", "detail": "Target path does not exist."}
    try:
        proc = subprocess.run(
            [str(mp), "-Scan", "-ScanType", "3", "-File", str(target), "-DisableRemediation"],
            capture_output=True,
            text=True,
            timeout=timeout_sec,
            errors="ignore",
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        combined = ((proc.stdout or "") + "\n" + (proc.stderr or "")).strip()
        lines = [ln.strip() for ln in combined.splitlines() if ln.strip()]
        snippet = " | ".join(lines[-4:])[:360] if lines else ""
        if proc.returncode == 0:
            return {"status": "clean", "detail": snippet or "No threats found."}
        if proc.returncode == 2:
            return {"status": "infected", "detail": snippet or "Threat detected by Windows Defender."}
        return {"status": "error", "detail": snippet or f"MpCmdRun exit code {proc.returncode}"}
    except subprocess.TimeoutExpired:
        return {"status": "error", "detail": "Defender scan timed out."}
    except Exception as exc:
        return {"status": "error", "detail": str(exc)}


def _vt_request_json(url: str, api_key: str, data: bytes | None = None, content_type: str | None = None, timeout: int = 20) -> tuple[int, dict[str, Any]]:
    headers = {"x-apikey": api_key.strip(), "Accept": "application/json", "User-Agent": "RingTorrent-Scanner"}
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read(4 * 1024 * 1024)
            return (resp.status, json.loads(raw.decode("utf-8")) if raw else {})
    except urllib.error.HTTPError as exc:
        try:
            body = exc.read().decode("utf-8", errors="ignore")
            parsed = json.loads(body) if body else {}
        except Exception:
            parsed = {"error": {"message": f"HTTP {exc.code}"}}
        return (exc.code, parsed)
    except Exception as exc:
        return (0, {"error": {"message": str(exc)}})


def _parse_vt_report(data: dict[str, Any], sha256: str) -> dict[str, Any]:
    attrs = (data.get("data") or {}).get("attributes") or {}
    stats = attrs.get("last_analysis_stats") or attrs.get("stats") or {}
    malicious = int(stats.get("malicious", 0) or 0)
    suspicious = int(stats.get("suspicious", 0) or 0)
    undetected = int(stats.get("undetected", 0) or 0)
    harmless = int(stats.get("harmless", 0) or 0)
    total = malicious + suspicious + undetected + harmless

    results = attrs.get("last_analysis_results") or attrs.get("results") or {}
    detections: list[str] = []
    for eng, info in results.items():
        if not isinstance(info, dict):
            continue
        cat = str(info.get("category") or "")
        if cat in ("malicious", "suspicious"):
            label = str(info.get("result") or cat)
            detections.append(f"{eng}: {label}")
            if len(detections) >= 6:
                break

    sandbox_out: list[str] = []
    sv = attrs.get("sandbox_verdicts") or {}
    if isinstance(sv, dict):
        for sname, sinfo in list(sv.items())[:4]:
            if isinstance(sinfo, dict):
                cat = str(sinfo.get("category") or "")
                m_names = sinfo.get("malware_names") or []
                if cat or m_names:
                    extra = f" ({', '.join(str(m) for m in m_names[:2])})" if m_names else ""
                    sandbox_out.append(f"{sname}: {cat}{extra}")

    status = "infected" if malicious > 0 else ("suspicious" if suspicious > 0 else "clean")
    return {
        "status": status,
        "malicious": malicious,
        "suspicious": suspicious,
        "total": total,
        "detections": detections,
        "sandbox": sandbox_out,
        "url": f"https://www.virustotal.com/gui/file/{sha256}",
        "detail": f"{malicious}/{total} engines flagged malicious" if total > 0 else "Report ready",
    }


def _upload_file_vt(file_path: Path, api_key: str, sha256: str) -> dict[str, Any]:
    size = file_path.stat().st_size
    if size > VT_MAX_UPLOAD_BYTES:
        return {
            "status": "unknown_too_large",
            "malicious": 0,
            "suspicious": 0,
            "total": 0,
            "detections": [],
            "sandbox": [],
            "url": f"https://www.virustotal.com/gui/file/{sha256}",
            "detail": f"Hash not found on VirusTotal; file ({size // (1024 * 1024)} MB) exceeds 32 MB free upload limit.",
        }
    boundary = f"----RingTorrentVT{uuid.uuid4().hex}"
    ctype = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
    file_bytes = file_path.read_bytes()
    head = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
        f"Content-Type: {ctype}\r\n\r\n"
    ).encode("utf-8")
    tail = f"\r\n--{boundary}--\r\n".encode("utf-8")
    body = head + file_bytes + tail

    code, resp = _vt_request_json(
        f"{VT_API_BASE}/files",
        api_key,
        data=body,
        content_type=f"multipart/form-data; boundary={boundary}",
        timeout=90,
    )
    if code == 429:
        return {"status": "rate_limited", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "url": "", "detail": "VirusTotal rate limit reached (4 req/min free tier)."}
    if code not in (200, 201):
        msg = ((resp.get("error") or {}).get("message")) or f"HTTP {code}"
        return {"status": "error", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "url": "", "detail": msg}

    analysis_id = str((resp.get("data") or {}).get("id") or "")
    if not analysis_id:
        return {"status": "pending", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "url": f"https://www.virustotal.com/gui/file/{sha256}", "detail": "Uploaded to VirusTotal; analysis queued."}

    # Poll briefly (up to 45s) for completion
    for _ in range(9):
        time.sleep(5)
        acode, adata = _vt_request_json(f"{VT_API_BASE}/analyses/{analysis_id}", api_key, timeout=20)
        if acode == 200:
            st = str(((adata.get("data") or {}).get("attributes") or {}).get("status") or "")
            if st == "completed":
                # Fetch full file report to include sandbox_verdicts if ready
                fcode, fdata = _vt_request_json(f"{VT_API_BASE}/files/{sha256}", api_key, timeout=20)
                if fcode == 200:
                    return _parse_vt_report(fdata, sha256)
                return _parse_vt_report(adata, sha256)
    return {
        "status": "pending",
        "malicious": 0,
        "suspicious": 0,
        "total": 0,
        "detections": [],
        "sandbox": [],
        "url": f"https://www.virustotal.com/gui/file/{sha256}",
        "detail": "Uploaded to VirusTotal; analysis still running — open report link to view.",
    }


def query_virustotal(file_path: Path, api_key: str, allow_upload: bool = False, api_base: str = VT_API_BASE, precomputed_sha256: str = "") -> dict[str, Any]:
    global VT_API_BASE
    old_base = VT_API_BASE
    VT_API_BASE = api_base.rstrip("/")
    try:
        key = (api_key or "").strip()
        if not key:
            return {"status": "no_key", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "url": "", "detail": "No VirusTotal API key configured."}
        sha256 = precomputed_sha256 or compute_sha256(file_path)
        code, data = _vt_request_json(f"{VT_API_BASE}/files/{sha256}", key, timeout=20)
        if code == 200:
            parsed = _parse_vt_report(data, sha256)
            parsed["sha256"] = sha256
            return parsed
        if code == 404:
            if allow_upload:
                up = _upload_file_vt(file_path, key, sha256)
                up["sha256"] = sha256
                return up
            return {
                "status": "unknown",
                "malicious": 0,
                "suspicious": 0,
                "total": 0,
                "detections": [],
                "sandbox": [],
                "sha256": sha256,
                "url": f"https://www.virustotal.com/gui/file/{sha256}",
                "detail": "Hash not seen on VirusTotal yet (upload disabled for privacy).",
            }
        if code == 401:
            return {"status": "error", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "sha256": sha256, "url": "", "detail": "Invalid VirusTotal API key (HTTP 401)."}
        if code == 429:
            return {"status": "rate_limited", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "sha256": sha256, "url": "", "detail": "VirusTotal rate limit reached (4 req/min free tier)."}
        msg = ((data.get("error") or {}).get("message")) or f"HTTP {code}"
        return {"status": "error", "malicious": 0, "suspicious": 0, "total": 0, "detections": [], "sandbox": [], "sha256": sha256, "url": "", "detail": msg}
    finally:
        VT_API_BASE = old_base


def test_virustotal_key(api_key: str) -> dict[str, Any]:
    key = (api_key or "").strip()
    if not key:
        return {"ok": False, "error": "API key is empty."}
    # Check well-known EICAR SHA-256 test hash (read-only lookup, consumes 1 request)
    eicar_sha = "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f"
    code, data = _vt_request_json(f"{VT_API_BASE}/files/{eicar_sha}", key, timeout=15)
    if code == 200:
        return {"ok": True}
    if code == 401:
        return {"ok": False, "error": "Invalid API key (HTTP 401)."}
    if code == 429:
        return {"ok": True, "warning": "Key accepted, but rate limit (4 req/min) hit right now."}
    msg = ((data.get("error") or {}).get("message")) or f"HTTP {code}"
    return {"ok": False, "error": msg}


def perform_deep_scan(target_path: str, cfg: dict[str, Any]) -> dict[str, Any]:
    p = Path(target_path or "")
    if not p.exists():
        return {
            "verdict": "error",
            "summary": "Files not found on disk.",
            "defender_status": "skipped",
            "defender_detail": "",
            "vt_status": "skipped",
            "vt_detail": "",
            "vt_malicious": 0,
            "vt_suspicious": 0,
            "vt_total": 0,
            "vt_detections": [],
            "vt_sandbox": [],
            "vt_url": "",
            "signature_status": "n/a",
            "signature_signer": "",
            "risky_files": [],
            "spoofed_files": [],
            "sha256": "",
            "scanned_at": time.time(),
        }

    # 1. Static inspection: risky extensions, double-extension/RLO spoofing
    risky_files, spoofed_files, candidates = inspect_filenames_static(p)
    primary_file = p if p.is_file() else (candidates[0] if candidates else None)

    # 2. Digital signature check on primary executable
    sig = check_authenticode_signature(primary_file) if primary_file else {"checked": False, "status": "n/a", "signer": ""}

    # 3. SHA-256 of primary file (if file <= 4 GB for speed; single-file torrents always hashed)
    sha256 = ""
    if primary_file and primary_file.exists():
        try:
            if primary_file.stat().st_size <= 4 * 1024 * 1024 * 1024:
                sha256 = compute_sha256(primary_file)
        except Exception:
            pass

    # 4. Windows Defender deep local scan
    if cfg.get("scan_defender", True):
        def_res = run_defender_scan(p)
    else:
        def_res = {"status": "disabled", "detail": "Disabled in Settings."}

    # 5. VirusTotal API v3 check (optional)
    vt_res: dict[str, Any] = {
        "status": "disabled",
        "malicious": 0,
        "suspicious": 0,
        "total": 0,
        "detections": [],
        "sandbox": [],
        "url": f"https://www.virustotal.com/gui/file/{sha256}" if sha256 else "",
        "detail": "Disabled in Settings.",
    }
    vt_enabled = bool(cfg.get("scan_vt_enabled", False))
    vt_key = str(cfg.get("scan_vt_api_key") or "").strip()
    vt_upload = bool(cfg.get("scan_vt_upload", False))
    if vt_enabled and vt_key and primary_file:
        vt_res = query_virustotal(primary_file, vt_key, allow_upload=vt_upload, precomputed_sha256=sha256)
        if vt_res.get("sha256"):
            sha256 = vt_res["sha256"]
    elif vt_enabled and not vt_key:
        vt_res["status"] = "no_key"
        vt_res["detail"] = "Add your free VirusTotal API key in Settings → Security."
    elif vt_enabled and not primary_file:
        vt_res["status"] = "skipped"
        vt_res["detail"] = "No executable files found to hash for VirusTotal."

    # Aggregate verdict cleanly
    is_infected = (def_res["status"] == "infected") or (vt_res.get("status") == "infected") or (int(vt_res.get("malicious", 0)) > 0)
    is_warning = (
        bool(spoofed_files)
        or vt_res.get("status") == "suspicious"
        or (sig.get("checked") and sig.get("status") in ("notsigned", "hashmismatch", "unknownerror"))
    )

    if is_infected:
        verdict = "infected"
        parts = []
        if def_res["status"] == "infected":
            parts.append("Windows Defender")
        if int(vt_res.get("malicious", 0)) > 0:
            parts.append(f"VirusTotal ({vt_res['malicious']}/{vt_res['total']})")
        summary = "Threat detected: " + ", ".join(parts)
    elif is_warning:
        verdict = "warning"
        if spoofed_files:
            summary = f"Spoofed extension warning ({len(spoofed_files)})"
        elif vt_res.get("status") == "suspicious":
            summary = f"Suspicious on VirusTotal ({vt_res['suspicious']}/{vt_res['total']})"
        elif sig.get("status") == "hashmismatch":
            summary = "Invalid digital signature"
        else:
            summary = "Unsigned executable — verify source"
    elif def_res["status"] == "error" and vt_res.get("status") in ("disabled", "error", "no_key"):
        verdict = "error"
        summary = def_res.get("detail") or "Scan failed"
    else:
        verdict = "clean"
        summary = "No threats detected"

    return {
        "verdict": verdict,
        "summary": summary,
        "defender_status": def_res["status"],
        "defender_detail": def_res.get("detail", ""),
        "vt_status": vt_res.get("status", "disabled"),
        "vt_detail": vt_res.get("detail", ""),
        "vt_malicious": int(vt_res.get("malicious", 0)),
        "vt_suspicious": int(vt_res.get("suspicious", 0)),
        "vt_total": int(vt_res.get("total", 0)),
        "vt_detections": list(vt_res.get("detections") or []),
        "vt_sandbox": list(vt_res.get("sandbox") or []),
        "vt_url": str(vt_res.get("url") or ""),
        "signature_status": str(sig.get("status") or "n/a"),
        "signature_signer": str(sig.get("signer") or ""),
        "risky_files": risky_files,
        "spoofed_files": spoofed_files,
        "sha256": sha256,
        "scanned_at": time.time(),
    }


class ScanQueue:
    """Single-worker background scanner so Defender/VT never freeze UI or downloads."""

    def __init__(self, on_update: Callable[[str, dict[str, Any]], None]) -> None:
        self._on_update = on_update
        self._q: queue.Queue[tuple[str, str, dict[str, Any]] | None] = queue.Queue()
        self._stop = threading.Event()
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()

    def enqueue(self, ih: str, target_path: str, cfg: dict[str, Any]) -> None:
        self._on_update(ih, {
            "verdict": "scanning",
            "summary": "Scanning for threats…",
            "defender_status": "scanning" if cfg.get("scan_defender", True) else "disabled",
            "vt_status": "scanning" if (cfg.get("scan_vt_enabled") and cfg.get("scan_vt_api_key")) else "disabled",
        })
        self._q.put((ih, target_path, dict(cfg)))

    def _loop(self) -> None:
        while not self._stop.is_set():
            item = self._q.get()
            if item is None:
                break
            ih, target_path, cfg = item
            try:
                result = perform_deep_scan(target_path, cfg)
            except Exception as exc:
                result = {"verdict": "error", "summary": str(exc), "scanned_at": time.time()}
            self._on_update(ih, result)

    def stop(self) -> None:
        self._stop.set()
        self._q.put(None)
