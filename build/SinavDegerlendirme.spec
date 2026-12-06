# -*- mode: python ; coding: utf-8 -*-
# PyInstaller tarifi: Python ve bütün kitaplıklar tek klasöre gömülür.
import os
from PyInstaller.utils.hooks import collect_all, collect_submodules

ROOT = os.path.abspath(os.path.join(SPECPATH, ".."))

datas = [
    (os.path.join(ROOT, "sinavdeg", "web"), os.path.join("sinavdeg", "web")),
    (os.path.join(ROOT, "sinavdeg", "assets"), os.path.join("sinavdeg", "assets")),
]
binaries = []
hiddenimports = collect_submodules("reportlab") + collect_submodules("xlsxwriter")
for pkg in ("pypdfium2", "pypdfium2_raw"):
    d, b, h = collect_all(pkg)
    datas += d
    binaries += b
    hiddenimports += h
try:                                  # isteğe bağlı: iPhone HEIC fotoğrafları
    import pillow_heif  # noqa: F401
    d, b, h = collect_all("pillow_heif")
    datas += d
    binaries += b
    hiddenimports += h
except Exception:
    pass

a = Analysis(
    [os.path.join(ROOT, "main.py")],
    pathex=[ROOT],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    excludes=["tkinter", "matplotlib", "scipy", "pandas", "pytest", "IPython", "PyQt5", "PySide6"],
    noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="SinavDegerlendirme",
    icon=os.path.join(ROOT, "sinavdeg", "assets", "icon.ico"),
    console=False,
    upx=False,
)
coll = COLLECT(exe, a.binaries, a.datas, strip=False, upx=False, name="SinavDegerlendirme")
