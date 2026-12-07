"""Kurulu programın kendi kendini sınaması: form üretir, yapay tarama okur,
sunucu üzerinden değerlendirir ve Excel raporunu denetler."""
from __future__ import annotations

import json
import os
import sys
import tempfile
import traceback
import urllib.request


def _call(base: str, token: str, method: str, path: str, body=None, raw: bool = False):
    data = None
    if body is not None:
        data = body if isinstance(body, (bytes, bytearray)) else json.dumps(body).encode("utf-8")
    req = urllib.request.Request(base + path, data=data, method=method, headers={"X-SD-Token": token})
    with urllib.request.urlopen(req, timeout=180) as r:
        out = r.read()
    return out if raw else json.loads(out)


def _check() -> list[str]:
    import cv2
    import numpy as np
    import openpyxl

    from . import __version__, excel, grading, server, synth
    from . import layout as L
    from . import model as M
    from .store import Store

    log = [f"sürüm {__version__}", f"python {sys.version.split()[0]}", f"opencv {cv2.__version__}", f"numpy {np.__version__}"]
    os.environ["SINAVDEG_NO_OPEN"] = "1"
    with tempfile.TemporaryDirectory() as tmp:
        srv, app = server.make_server(Store(os.path.join(tmp, "veri")))
        server.serve_in_thread(srv)
        base = f"http://127.0.0.1:{srv.server_address[1]}"
        try:
            for path in ("/", "/static/app.js", "/static/app.css", "/static/icon.svg"):
                with urllib.request.urlopen(base + path, timeout=30) as r:
                    assert r.status == 200 and len(r.read()) > 200, path
            log.append("arayüz dosyaları tamam")

            ex = _call(base, app.token, "POST", "/api/exams", {
                "info": {"ders_kodu": "TST101", "ders_adi": "Sınama Dersi", "sinav_turu": "Ara Sınav"},
                "n_questions": 30, "n_options": 5, "id_digits": 9})
            eid, exam = ex["id"], ex["exam"]
            qs = exam["questions"]
            for q in qs[24:]:
                q["type"] = "T"
            exam = _call(base, app.token, "PUT", f"/api/exams/{eid}", {"questions": qs})["exam"]
            assert _call(base, app.token, "GET", f"/api/exams/{eid}/form.pdf?kind=student", raw=True)[:4] == b"%PDF"
            log.append("form PDF üretimi tamam")

            rng = np.random.default_rng(2026)
            spec = M.form_spec(exam)
            lay = L.Layout(spec)
            key = synth.random_answers(spec, rng, blank=0.0)
            key_spec = M.form_spec(exam, L.KIND_KEY)
            key_img = synth.fill_sheet(synth.render_form(exam, L.KIND_KEY), L.Layout(key_spec), 200, key, None, rng)
            ok, enc = cv2.imencode(".png", synth.scan_distort(key_img, rng))
            out = _call(base, app.token, "POST", f"/api/exams/{eid}/key/upload?name=anahtar.png", enc.tobytes())
            assert out["key"] == key, "cevap anahtarı yanlış okundu"
            log.append("cevap anahtarı okuma tamam")

            # öğrenci formunun köşelerine karışık kodlar basılır: simge, ters dönünce aynı görünen simge ve sade kod
            blank = synth.render_form(exam, style={"markers": ["simge-ayyildiz", "simge-kep", "simge-u25cf", "kare-7"]})
            truths, pages = {}, []
            for i in range(5):
                no = synth.random_no(9, rng)
                truths[no] = synth.random_answers(spec, rng, blank=0.1)
                page = synth.fill_sheet(blank, lay, 200, truths[no], no, rng)
                pages.append(synth.photo_distort(page, rng) if i % 2 else synth.scan_distort(page, rng))
            pdf = synth.images_to_pdf(pages)
            _call(base, app.token, "POST", f"/api/exams/{eid}/papers/upload?name=sinif.pdf", pdf)
            assert app.reader.wait_idle(600), "okuma zaman aşımına uğradı"
            res = _call(base, app.token, "GET", f"/api/exams/{eid}/papers")
            assert res["summary"]["papers"] == 5 and not res["problems"], res["problems"]
            got = {}
            for row in res["rows"]:
                got[row["student_no"]] = _call(base, app.token, "GET", f"/api/exams/{eid}/papers/{row['id']}")["paper"]
            assert set(got) == set(truths), "öğrenci numaraları yanlış okundu"
            for no, ans in truths.items():
                assert got[no]["answers"] == ans, f"{no}: cevaplar yanlış okundu"
            log.append("kâğıt okuma tamam (5 sayfa)")

            exp = _call(base, app.token, "POST", f"/api/exams/{eid}/export", {"open": False})
            ws = openpyxl.load_workbook(exp["path"], data_only=True)["Sonuçlar"]
            exam = _call(base, app.token, "GET", f"/api/exams/{eid}")["exam"]
            n = 0
            for r in range(excel.HEAD_ROW + 2, ws.max_row + 1):
                no = ws.cell(r, 1).value
                g = grading.grade(exam, truths[no])
                assert abs(ws.cell(r, 3 + 30).value - g["total"]) < 1e-6, f"{no}: toplam puan yanlış"
                n += 1
            assert n == 5
            log.append("Excel raporu tamam")

            rep = _call(base, app.token, "GET", "/api/reports?q=tst101")
            assert rep["summary"]["papers"] == 5 and len(rep["groups"]["ogrenci"]) == 5, rep["summary"]
            rx = _call(base, app.token, "POST", "/api/reports/export", {"filters": {}, "open": False})
            names = openpyxl.load_workbook(rx["path"]).sheetnames
            assert "Öğrenci Bazında" in names and "Bölüm Bazında" in names and "Ders Bazında" in names, names
            log.append("raporlar ve arama tamam")

            from urllib.parse import quote
            st = _call(base, app.token, "GET", "/api/settings")["settings"]
            assert abs(sum(st["weights"].values()) - 100) < 1e-6, st["weights"]
            gl = _call(base, app.token, "GET", "/api/grades")
            assert len(gl["courses"]) == 1, gl["courses"]
            key = gl["courses"][0]["key"]
            table = _call(base, app.token, "GET", "/api/grades/course?key=" + quote(key))
            assert table["summary"]["students"] == 5 and table["summary"]["bekliyor"] == 5, table["summary"]
            gx = _call(base, app.token, "POST", "/api/grades/course/export", {"key": key, "open": False})
            assert "Not Çizelgesi" in openpyxl.load_workbook(gx["path"]).sheetnames
            log.append("ders notları ve ayarlar tamam")
        finally:
            srv.shutdown()
            srv.server_close()
    return log


def run(out_path: str = "") -> int:
    try:
        lines = _check()
        text, code = "SINAMA BAŞARILI\n" + "\n".join(lines), 0
    except Exception:
        text, code = "SINAMA BAŞARISIZ\n" + traceback.format_exc(), 1
    if out_path:
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(text + "\n")
    try:
        print(text)
    except Exception:
        pass
    return code
