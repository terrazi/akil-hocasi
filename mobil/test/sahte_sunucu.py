"""Yerel sınama sunucusu: siteyi sunar; Pyodide yerine isteği bilgisayardaki Python çekirdeğine iletir.

Arayüzün ve köprünün (fotoğraf/PDF çözme, paylaşım, telefon düzeni) Pyodide olmadan hızlıca denenmesi içindir.

    python mobil/test/sahte_sunucu.py SITE_KLASORU [KAPI]
"""
from __future__ import annotations

import json
import mimetypes
import os
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))

from sinavdeg import server  # noqa: E402
from sinavdeg.store import Store  # noqa: E402

STUB = b"""// sahte isci: istekleri yerel Python sunucusuna iletir (yalnizca sinama)
self.postMessage({ type: 'boot', text: 'Sahte arka uc', pct: 50 });
self.postMessage({ type: 'ready', info: { version: 'sinama', exams: 0 } });
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.type === 'flush') return self.postMessage({ type: 'flushed', id: m.id });
  const u = '/__sd?method=' + m.method + '&path=' + encodeURIComponent(m.path) + '&query=' + encodeURIComponent(JSON.stringify(m.query || {}));
  const r = await fetch(u, { method: 'POST', body: m.body || new ArrayBuffer(0) });
  const data = await r.arrayBuffer();
  self.postMessage({ type: 'res', id: m.id, status: Number(r.headers.get('X-SD-Status')), ctype: r.headers.get('X-SD-Ctype'),
    name: decodeURIComponent(r.headers.get('X-SD-Name') || ''), data }, [data]);
};
"""


def main() -> None:
    site = os.path.abspath(sys.argv[1])
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
    app = server.App(Store(tempfile.mkdtemp()), threaded=False)
    mimetypes.add_type("text/javascript", ".mjs")
    mimetypes.add_type("application/wasm", ".wasm")
    mimetypes.add_type("application/manifest+json", ".webmanifest")

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _send(self, status, ctype, data, extra=None):
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            u = urlparse(self.path)
            q = parse_qs(u.query)
            body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            st, ctype, data, name = app.dispatch(q["method"][0], q["path"][0], json.loads(q["query"][0]), body)
            self._send(200, "application/octet-stream", data, {"X-SD-Status": str(st), "X-SD-Ctype": ctype, "X-SD-Name": quote(name)})

        def do_GET(self):
            path = unquote(urlparse(self.path).path)
            if path == "/worker.js":
                return self._send(200, "text/javascript", STUB)
            full = os.path.normpath(os.path.join(site, path.lstrip("/") or "index.html"))
            if os.path.isdir(full):
                full = os.path.join(full, "index.html")
            if not full.startswith(site) or not os.path.isfile(full):
                return self._send(404, "text/plain", b"yok")
            with open(full, "rb") as f:
                self._send(200, mimetypes.guess_type(full)[0] or "application/octet-stream", f.read())

    print(f"http://127.0.0.1:{port}/?nosw=1", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()


if __name__ == "__main__":
    main()
