"""Telefon sürümünün sitesini derler: arayüz + Python çekirdeği (app.zip) + Pyodide + pdf.js.

    python mobil/build.py --out site --pdfjs node_modules/pdfjs-dist --pyodide pyodide-dagitim

Saf Python kitaplıkları (reportlab, xlsxwriter, openpyxl, et_xmlfile) çalışan Python ortamından alınır.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib
import json
import os
import shutil
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)

PURE_LIBS = ["reportlab", "xlsxwriter", "openpyxl", "et_xmlfile"]
SKIP_DIRS = {"__pycache__", "web", "tests", "test"}
BINARY = (".so", ".pyd", ".dylib", ".dll")


def add_tree(z: zipfile.ZipFile, src: str, arc: str, skip_files=()) -> int:
    n = 0
    for base, dirs, files in os.walk(src):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for fn in sorted(files):
            if fn.endswith((".pyc", ".pyo")) or fn in skip_files:
                continue
            if fn.endswith(BINARY):
                raise SystemExit(f"Derlenmiş dosya tarayıcıda çalışmaz: {os.path.join(base, fn)}")
            full = os.path.join(base, fn)
            rel = os.path.join(arc, os.path.relpath(full, src)).replace(os.sep, "/")
            info = zipfile.ZipInfo(rel, date_time=(2026, 1, 1, 0, 0, 0))      # tarih sabit: aynı içerik, aynı dosya
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(full, "rb") as f:
                z.writestr(info, f.read())
            n += 1
    return n


def build_app_zip(path: str) -> None:
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        n = add_tree(z, os.path.join(ROOT, "sinavdeg"), "sinavdeg", skip_files=("icon.ico", "launcher.py", "selftest.py"))
        for lib in PURE_LIBS:
            mod = importlib.import_module(lib)
            n += add_tree(z, os.path.dirname(mod.__file__), lib)
    print(f"app.zip: {n} dosya, {os.path.getsize(path) / 1048576:.1f} MB")


def copy_tree(src: str, dst: str, keep=lambda rel: True) -> None:
    for base, _dirs, files in os.walk(src):
        for fn in files:
            full = os.path.join(base, fn)
            rel = os.path.relpath(full, src).replace(os.sep, "/")
            if keep(rel):
                os.makedirs(os.path.dirname(os.path.join(dst, rel)), exist_ok=True)
                shutil.copyfile(full, os.path.join(dst, rel))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--pdfjs", required=True, help="pdfjs-dist klasörü")
    ap.add_argument("--pyodide", default="", help="Pyodide çalışma dosyaları ve paketleri (pyodide_indir.py çıktısı)")
    a = ap.parse_args()
    out = os.path.abspath(a.out)
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)

    copy_tree(os.path.join(HERE, "site"), out)
    for fn in ("app.js", "app.css", "icon.svg"):
        shutil.copyfile(os.path.join(ROOT, "sinavdeg", "web", fn), os.path.join(out, fn))
    build_app_zip(os.path.join(out, "app.zip"))

    pj = os.path.join(out, "pdfjs")
    os.makedirs(pj)
    for fn in ("pdf.min.mjs", "pdf.worker.min.mjs"):          # eski telefon tarayıcılarında da çalışan derleme
        shutil.copyfile(os.path.join(a.pdfjs, "legacy", "build", fn), os.path.join(pj, fn))
    copy_tree(os.path.join(a.pdfjs, "wasm"), os.path.join(pj, "wasm"), keep=lambda rel: not rel.endswith(".map") and not rel.startswith("quickjs"))
    shutil.copyfile(os.path.join(a.pdfjs, "LICENSE"), os.path.join(pj, "LICENSE"))

    if a.pyodide:
        copy_tree(a.pyodide, os.path.join(out, "pyodide"))
    else:
        print("UYARI: Pyodide eklenmedi; site yalnızca sınama amaçlı (sahte arka uçla) kullanılabilir.")

    from sinavdeg import __version__
    files, digest = [], hashlib.sha256()
    for base, _dirs, names in os.walk(out):
        for fn in sorted(names):
            full = os.path.join(base, fn)
            rel = os.path.relpath(full, out).replace(os.sep, "/")
            if rel == "sw.js":
                continue
            with open(full, "rb") as f:
                h = hashlib.sha256(f.read()).hexdigest()
            digest.update((rel + ":" + h + "\n").encode())
            files.append([rel, os.path.getsize(full)])
    files.sort()
    version = f"{__version__}-{digest.hexdigest()[:10]}"
    sw = os.path.join(out, "sw.js")
    with open(sw, encoding="utf-8") as f:
        text = f.read()
    text = text.replace("__SURUM__", version).replace("__DOSYALAR__", json.dumps(files, ensure_ascii=False))
    with open(sw, "w", encoding="utf-8") as f:
        f.write(text)
    open(os.path.join(out, ".nojekyll"), "w").close()
    total = sum(s for _p, s in files)
    print(f"Site hazır: {out} — sürüm {version}, {len(files)} dosya, {total / 1048576:.1f} MB")


if __name__ == "__main__":
    main()
