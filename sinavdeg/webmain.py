"""Telefon sürümünün giriş noktası: program tarayıcının içinde (Pyodide) çalışır, ağ ve iş parçacığı yoktur."""
from __future__ import annotations

import gc
import json
import os

from . import __version__, server
from .store import Store

APP: server.App | None = None


def start(root: str) -> str:
    """Veri klasörünü açar; uygulama bilgisini JSON olarak döndürür."""
    global APP
    os.makedirs(root, exist_ok=True)
    APP = server.App(Store(root), threaded=False)
    return json.dumps({"version": __version__, "exams": len(APP.store.list_exams())})


def handle(method: str, path: str, query_json: str = "{}", body=None):
    """Bir isteği işler.  Dönen değer: (durum, içerik türü, baytlar, dosya adı)."""
    if body is None:
        data = b""
    elif hasattr(body, "to_bytes"):
        data = body.to_bytes()              # tarayıcıdan gelen bayt dizisi
    else:
        data = bytes(body)
    big = len(data) > 1_000_000
    try:
        return APP.dispatch(method, path, json.loads(query_json or "{}"), data)
    finally:
        del data
        if big:
            gc.collect()                    # telefonda bellek dar: büyük görüntüleri hemen bırak
