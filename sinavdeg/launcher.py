"""Programı başlatır: yerel sunucuyu açar ve arayüzü kendi penceresinde gösterir."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import traceback
import urllib.request
import webbrowser

from . import APP_NAME, __version__, paths

LOCK_FILE = "calisan.json"


def _setup_log() -> None:
    """Penceresiz (konsolsuz) çalışırken çıktıları günlük dosyasına yönlendirir."""
    if sys.stdout is not None and sys.stderr is not None and not getattr(sys, "frozen", False):
        return
    try:
        path = os.path.join(paths.state_dir(), "gunluk.txt")
        if os.path.exists(path) and os.path.getsize(path) > 2_000_000:
            os.replace(path, path + ".eski")
        f = open(path, "a", encoding="utf-8", buffering=1)
        f.write(f"\n--- {time.strftime('%Y-%m-%d %H:%M:%S')}  {APP_NAME} {__version__} ---\n")
        sys.stdout = sys.stderr = f
    except Exception:
        pass


def _message_box(text: str, title: str = APP_NAME) -> None:
    if os.name == "nt":
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(None, text, title, 0x10)
            return
        except Exception:
            pass
    print(text, file=sys.stderr)


def _reg_app_path(exe: str) -> str | None:
    try:
        import winreg
    except ImportError:
        return None
    for hive in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
        try:
            with winreg.OpenKey(hive, rf"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\{exe}") as k:
                value, _ = winreg.QueryValueEx(k, None)
                if value and os.path.isfile(value):
                    return value
        except OSError:
            continue
    return None


def find_app_browser() -> str | None:
    """Uygulama penceresi açabilen bir tarayıcı (Edge, yoksa Chrome) bulur."""
    override = os.environ.get("SINAVDEG_BROWSER")
    if override and os.path.isfile(override):
        return override
    if os.name != "nt":
        return None
    roots = [os.environ.get(k) for k in ("PROGRAMFILES(X86)", "PROGRAMFILES", "LOCALAPPDATA")]
    for exe, sub in (("msedge.exe", r"Microsoft\Edge\Application"), ("chrome.exe", r"Google\Chrome\Application")):
        found = _reg_app_path(exe)
        if found:
            return found
        for root in roots:
            if root:
                cand = os.path.join(root, sub, exe)
                if os.path.isfile(cand):
                    return cand
    return None


def open_window(url: str):
    """Arayüzü adres çubuğu olmayan ayrı bir pencerede açar; olmazsa varsayılan tarayıcıda."""
    exe = find_app_browser()
    if exe:
        profile = os.path.join(paths.state_dir(), "pencere")
        os.makedirs(profile, exist_ok=True)
        args = [exe, f"--app={url}", f"--user-data-dir={profile}", "--no-first-run",
                "--no-default-browser-check", "--disable-sync", "--window-size=1360,900",
                "--disable-features=Translate,msEdgeTranslate"]
        try:
            return subprocess.Popen(args, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                    stderr=subprocess.DEVNULL)
        except OSError:
            traceback.print_exc()
    webbrowser.open(url)
    return None


def _running_instance() -> str | None:
    """Program zaten açıksa adresini döndürür."""
    path = os.path.join(paths.state_dir(), LOCK_FILE)
    try:
        with open(path, "r", encoding="utf-8") as f:
            info = json.load(f)
        req = urllib.request.Request(f"http://127.0.0.1:{info['port']}/api/ping",
                                     headers={"X-SD-Token": info["token"]})
        with urllib.request.urlopen(req, timeout=1.5) as r:
            if r.status == 200:
                return f"http://127.0.0.1:{info['port']}/?t={info['token']}"
    except Exception:
        return None
    return None


def _write_lock(port: int, token: str) -> None:
    try:
        with open(os.path.join(paths.state_dir(), LOCK_FILE), "w", encoding="utf-8") as f:
            json.dump({"port": port, "token": token, "pid": os.getpid()}, f)
    except OSError:
        pass


def _clear_lock() -> None:
    try:
        os.remove(os.path.join(paths.state_dir(), LOCK_FILE))
    except OSError:
        pass


def should_exit(now: float, started: float, last_ping: float, bye_at: float, window_closed: bool, busy: bool) -> bool:
    """Pencere kapandıktan sonra programın kapanıp kapanmayacağına karar verir."""
    if busy:
        return False
    since_ping = now - last_ping if last_ping else None
    if window_closed and (since_ping is None or since_ping > 12):
        return True
    if bye_at and now - bye_at > 6 and (since_ping is None or since_ping > 6):
        return True
    if since_ping is not None and since_ping > 240:      # simge durumunda zamanlayıcılar yavaşlar; cömert davran
        return True
    if since_ping is None and not window_closed and now - started > 600:
        return True
    return False


def run(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="SinavDegerlendirme", description=APP_NAME)
    parser.add_argument("--no-window", action="store_true", help="yalnızca sunucuyu başlat, adresi yaz")
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("--selftest", action="store_true", help="kurulumu sına ve çık")
    parser.add_argument("--selftest-out", default="", help="sınama sonucunun yazılacağı dosya")
    parser.add_argument("--version", action="store_true")
    args = parser.parse_args(argv)

    if args.version:
        print(__version__)
        return 0
    if args.selftest:
        from . import selftest
        return selftest.run(args.selftest_out)

    _setup_log()
    try:
        if not args.no_window:
            existing = _running_instance()
            if existing:
                open_window(existing)
                return 0
        from . import server
        srv, app = server.make_server(port=args.port)
        url = server.server_url(srv, app)
        server.serve_in_thread(srv)
        _write_lock(srv.server_address[1], app.token)
        print("Adres:", url, flush=True)
        proc = None if args.no_window else open_window(url)
        started = time.time()
        try:
            while True:
                time.sleep(1.0)
                if args.no_window:
                    continue
                closed = proc is not None and proc.poll() is not None
                if should_exit(time.time(), started, app.last_ping, app.bye_at, closed, app.reader.busy()):
                    break
        except KeyboardInterrupt:
            pass
        finally:
            _clear_lock()
            srv.shutdown()
        return 0
    except Exception:
        traceback.print_exc()
        _message_box("Program başlatılamadı.\n\n" + traceback.format_exc()[-900:])
        return 1
