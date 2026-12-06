"""Dosya konumları: program dosyaları, kullanıcı verisi, günlük."""
from __future__ import annotations

import os
import sys

from . import APP_NAME


def base_dir() -> str:
    if getattr(sys, "frozen", False):
        return os.path.join(getattr(sys, "_MEIPASS", os.path.dirname(sys.executable)), "sinavdeg")
    return os.path.dirname(os.path.abspath(__file__))


def asset_path(name: str) -> str:
    return os.path.join(base_dir(), "assets", name)


def web_dir() -> str:
    return os.path.join(base_dir(), "web")


def _windows_documents() -> str | None:
    try:
        import ctypes
        from ctypes import wintypes

        class GUID(ctypes.Structure):
            _fields_ = [("a", wintypes.DWORD), ("b", wintypes.WORD), ("c", wintypes.WORD), ("d", ctypes.c_ubyte * 8)]

        # FOLDERID_Documents {FDD39AD0-238F-46AF-ADB4-6C85480369C7}
        fid = GUID(0xFDD39AD0, 0x238F, 0x46AF, (ctypes.c_ubyte * 8)(0xAD, 0xB4, 0x6C, 0x85, 0x48, 0x03, 0x69, 0xC7))
        out = ctypes.c_wchar_p()
        if ctypes.windll.shell32.SHGetKnownFolderPath(ctypes.byref(fid), 0, None, ctypes.byref(out)) == 0:
            path = out.value
            ctypes.windll.ole32.CoTaskMemFree(out)
            return path
    except Exception:
        return None
    return None


def data_root() -> str:
    """Sınavların saklandığı klasör (Belgeler\\Sınav Değerlendirme)."""
    override = os.environ.get("SINAVDEG_DATA")
    if override:
        root = override
    else:
        docs = _windows_documents() if os.name == "nt" else None
        if not docs:
            docs = os.path.join(os.path.expanduser("~"), "Documents")
        root = os.path.join(docs, APP_NAME)
    os.makedirs(root, exist_ok=True)
    return root


def state_dir() -> str:
    """Günlük ve pencere profili gibi iç dosyalar."""
    override = os.environ.get("SINAVDEG_STATE")
    if override:
        root = override
    elif os.name == "nt":
        root = os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), "SinavDegerlendirme")
    else:
        root = os.path.join(os.path.expanduser("~"), ".sinavdegerlendirme")
    os.makedirs(root, exist_ok=True)
    return root
