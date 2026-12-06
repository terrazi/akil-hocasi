"""Telefon sürümünün uçtan uca sınaması için veri üretir (bilgisayarda, programın kendi koduyla):
bir sınavın yedeği, doldurulmuş cevap anahtarının fotoğrafı, öğrenci kâğıtları (fotoğraf + taranmış PDF)
ve beklenen sonuçlar.

    python mobil/test/hazirla.py CIKTI_KLASORU
"""
from __future__ import annotations

import json
import os
import sys
import tempfile

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))

from sinavdeg import grading as G  # noqa: E402
from sinavdeg import layout as L  # noqa: E402
from sinavdeg import model as M  # noqa: E402
from sinavdeg import server, synth  # noqa: E402
from sinavdeg.store import Store  # noqa: E402


def main(out: str) -> None:
    os.makedirs(out, exist_ok=True)
    rng = np.random.default_rng(20261206)
    app = server.App(Store(tempfile.mkdtemp()), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, _ = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        assert status == 200, (path, data[:200])
        return json.loads(data) if ctype.startswith("application/json") else data

    info = {"ders_kodu": "MOB101", "ders_adi": "Telefon Sınaması", "sinav_turu": "Ara Sınav", "tarih": "2026-12-06",
            "donem": "Güz", "akademik_yil": "2026-2027", "bolum": "Finans, Bankacılık ve Sigortacılık"}
    eid = call("POST", "/api/exams", body={"info": info, "n_questions": 24, "n_options": 5})["id"]
    ex = app.store.load(eid)
    for q in ex["questions"][20:]:
        q["type"] = "T"                                   # son dört soru doğru–yanlış
    M.clean_key(ex)
    names = ["Ayşe Yılmaz", "Ömer Çelik", "Zeynep Kaya", "İbrahim Aslan", "Gülşen Çetin"]
    nos = [str(202612001 + 7 * i) for i in range(len(names))]
    ex["roster"] = [{"no": n, "ad": a} for n, a in zip(nos, names)]
    app.store.save(eid, ex)
    ex = app.store.load(eid)
    spec, kspec = M.form_spec(ex), M.form_spec(ex, L.KIND_KEY)
    lay = L.Layout(spec)

    key = synth.random_answers(spec, rng, blank=0.0)
    kimg = synth.fill_sheet(synth.render_form(ex, L.KIND_KEY), L.Layout(kspec), 200, key, None, rng)
    cv2.imwrite(os.path.join(out, "anahtar.jpg"), synth.photo_distort(kimg, rng), [cv2.IMWRITE_JPEG_QUALITY, 88])

    blank = synth.render_form(ex)
    keyed = dict(ex, key=key)
    students = {}

    def sheet(no):
        ans = synth.random_answers(spec, rng, blank=0.1)
        students[no] = {"answers": ans, "total": G.grade(keyed, ans)["total"]}
        return synth.fill_sheet(blank, lay, 200, ans, no, rng)

    cv2.imwrite(os.path.join(out, "kagit1.jpg"), synth.photo_distort(sheet(nos[0]), rng), [cv2.IMWRITE_JPEG_QUALITY, 88])
    cv2.imwrite(os.path.join(out, "kagit2.jpg"), synth.photo_distort(sheet(nos[1]), rng, curl_mm=1.5, rot90=1), [cv2.IMWRITE_JPEG_QUALITY, 85])
    cv2.imwrite(os.path.join(out, "kagit3.png"), synth.scan_distort(sheet(nos[2]), rng))
    junk = np.full((2339, 1654, 3), 255, np.uint8)
    cv2.putText(junk, "Bu sayfa sinav formu degil", (120, 1100), cv2.FONT_HERSHEY_SIMPLEX, 2.6, (0, 0, 0), 5)
    pages = [synth.scan_distort(sheet(nos[3]), rng), junk, synth.scan_distort(sheet(nos[4]), rng, bw=True)]
    with open(os.path.join(out, "sinif.pdf"), "wb") as f:
        f.write(synth.images_to_pdf(pages))

    b = call("POST", "/api/backup")
    with open(os.path.join(out, "yedek.zip"), "wb") as f:
        f.write(call("GET", "/api/backup/download", {"name": b["name"]}))
    with open(os.path.join(out, "beklenen.json"), "w", encoding="utf-8") as f:
        json.dump({"exam": eid, "title": M.exam_title(ex), "key": key, "students": students,
                   "names": dict(zip(nos, names)), "junk": 1}, f, ensure_ascii=False, indent=1)
    print("Sınama verisi hazır:", sorted(os.listdir(out)))


if __name__ == "__main__":
    main(sys.argv[1])
