"""Pyodide'in çalışma dosyalarını ve gereken paketleri (bağımlılıklarıyla) tek klasöre toplar.

    python mobil/pyodide_indir.py --npm node_modules/pyodide --out pyodide-dagitim numpy opencv-python pillow

Çalışma dosyaları npm paketinden, paketler aynı sürümün resmî dağıtımından (jsDelivr) alınır;
her paketin SHA-256 özeti kilit dosyasındakiyle karşılaştırılır.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import urllib.request


def fetch(url: str) -> bytes:
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                return r.read()
        except Exception as e:  # ağ hatası: yeniden dene
            last = e
    raise SystemExit(f"İndirilemedi: {url} ({last})")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--npm", required=True, help="node_modules/pyodide")
    ap.add_argument("--out", required=True)
    ap.add_argument("packages", nargs="+")
    a = ap.parse_args()
    version = json.load(open(os.path.join(a.npm, "package.json"), encoding="utf-8"))["version"]
    cdn = f"https://cdn.jsdelivr.net/pyodide/v{version}/full/"
    shutil.rmtree(a.out, ignore_errors=True)
    os.makedirs(a.out)
    for fn in sorted(os.listdir(a.npm)):
        full = os.path.join(a.npm, fn)
        if os.path.isfile(full) and not fn.endswith((".d.ts", ".map", ".md", ".html")) and fn not in ("package.json", "console.html"):
            shutil.copyfile(full, os.path.join(a.out, fn))
    lock_path = os.path.join(a.out, "pyodide-lock.json")
    lock = json.load(open(lock_path, encoding="utf-8")) if os.path.exists(lock_path) else {"packages": {}}
    if any(p not in lock.get("packages", {}) for p in a.packages):
        data = fetch(cdn + "pyodide-lock.json")
        with open(lock_path, "wb") as f:
            f.write(data)
        lock = json.loads(data)
    pk = lock["packages"]
    by_name = {v.get("name", k).lower().replace("_", "-"): k for k, v in pk.items()}
    todo, seen = [p.lower().replace("_", "-") for p in a.packages], []
    while todo:
        name = todo.pop()
        key = name if name in pk else by_name.get(name)
        if key is None:
            raise SystemExit(f"Kilit dosyasında paket yok: {name}")
        if key in seen:
            continue
        seen.append(key)
        todo += [d.lower().replace("_", "-") for d in pk[key].get("depends", [])]
    total = 0
    for key in sorted(seen):
        fn = pk[key]["file_name"]
        url = fn if "://" in fn else cdn + fn
        data = fetch(url)
        want = pk[key].get("sha256")
        if want and hashlib.sha256(data).hexdigest() != want:
            raise SystemExit(f"Özet uyuşmuyor: {fn}")
        with open(os.path.join(a.out, os.path.basename(fn)), "wb") as f:
            f.write(data)
        total += len(data)
        print(f"  {key} {pk[key].get('version', '')}  {len(data) / 1048576:.1f} MB")
    print(f"Pyodide {version}: {len(seen)} paket, {total / 1048576:.1f} MB; çalışma dosyaları: {sorted(os.listdir(a.out))[:12]}")


if __name__ == "__main__":
    main()
