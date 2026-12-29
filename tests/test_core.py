"""Çekirdek testler: form düzeni, okuma, puanlama, Excel ve sunucu uçtan uca."""
from __future__ import annotations

import dataclasses
import io
import json
import os
import sys
import urllib.request

import cv2
import numpy as np
import openpyxl
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ["SINAVDEG_NO_OPEN"] = "1"

from sinavdeg import excel, formpdf, grading, omr, pdfio, roster, server, synth  # noqa: E402
from sinavdeg import layout as L  # noqa: E402
from sinavdeg import model as M  # noqa: E402
from sinavdeg.store import Store  # noqa: E402


def test_marker_patterns_match_opencv():
    d = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    for i in range(4):
        bits = (cv2.aruco.generateImageMarker(d, i, 6, borderBits=1) > 127).astype(int).tolist()
        assert bits == L.MARKER_BITS[i]


def test_strip_roundtrip_and_corruption():
    spec = L.FormSpec(40, 5, "M" * 30 + "T" * 10, 9, exam_code=1234)
    bits = spec.strip_bits()
    assert len(bits) == L.STRIP_BITS
    info = L.decode_strip(bits)
    assert info == {"kind": 0, "n_questions": 40, "n_options": 5, "id_digits": 9,
                    "types_hash": L.types_hash(spec.types), "exam_code": 1234}
    for i in range(len(bits)):
        bad = list(bits)
        bad[i] ^= 1
        assert L.decode_strip(bad) is None


@pytest.mark.parametrize("n,opts,cols,density", [(1, 5, 1, "normal"), (20, 5, 1, "normal"), (40, 5, 2, "normal"),
                                                (100, 5, 4, "normal"), (101, 5, 4, "sik"), (150, 5, 5, "sik"),
                                                (125, 4, 5, "normal")])
def test_layout_fits_page(n, opts, cols, density):
    lay = L.Layout(L.FormSpec(n, opts, "M" * n, 9))
    assert lay.n_cols == cols and lay.density.name == density
    xs = [x for row in lay.answer_bubbles for x, _ in row]
    ys = [y for row in lay.answer_bubbles for _, y in row]
    assert min(xs) - lay.radius > L.ANS_X0 and max(xs) + lay.radius < L.ANS_X0 + L.ANS_W + 0.01
    assert max(ys) + lay.radius < L.STRIP_Y - 2
    pts = sorted((round(x, 2), round(y, 2)) for row in lay.answer_bubbles for x, y in row)
    for a, b in zip(pts, pts[1:]):
        assert a != b


def test_capacity_limit():
    with pytest.raises(ValueError):
        L.FormSpec(151, 5, "M" * 151, 9)
    assert L.capacity(5) == 150


def _sheet(exam, rng, dpi=200, **kw):
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    truth = synth.random_answers(spec, rng, blank=0.1, double=0.05)
    no = synth.random_no(spec.id_digits, rng)
    img = synth.fill_sheet(synth.render_form(exam, dpi=dpi), lay, dpi, truth, no, rng, **kw)
    return img, truth, no


@pytest.mark.parametrize("n,tf,dpi", [(40, 10, 200), (100, 0, 150), (150, 0, 200), (12, 12, 200)])
def test_read_scan(n, tf, dpi):
    rng = np.random.default_rng(n + dpi)
    exam = synth.demo_exam(n, 5, 9, n_tf=tf)
    spec = M.form_spec(exam)
    for _ in range(3):
        img, truth, no = _sheet(exam, rng, dpi)
        res = omr.read_page(synth.scan_distort(img, rng), spec)
        assert res.ok and res.markers == 4
        assert res.student_no == no
        assert res.answers == truth
        assert all(s != omr.DOUBT for s in res.status)


def test_read_photo_any_rotation():
    rng = np.random.default_rng(7)
    exam = synth.demo_exam(40, 5, 11, n_tf=5)
    spec = M.form_spec(exam)
    for rot in range(4):
        img, truth, no = _sheet(exam, rng)
        res = omr.read_page(synth.photo_distort(img, rng, rot90=rot, curl_mm=0.8), spec)
        assert res.ok, res.error
        assert res.student_no == no and res.answers == truth


def test_blank_other_and_mismatch_pages():
    exam = synth.demo_exam(40, 5, 9)
    spec = M.form_spec(exam)
    white = np.full((2339, 1654, 3), 255, np.uint8)
    assert omr.read_page(white, spec).code == "blank"
    text = white.copy()
    for y in range(200, 2000, 60):
        cv2.putText(text, "Bu bir form degildir " * 3, (100, y), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 0), 2)
    assert omr.read_page(text, spec).code == "no_form"
    other = synth.demo_exam(30, 5, 9)
    res = omr.read_page(synth.render_form(other), spec)
    assert res.code == "mismatch" and "30 soru" in res.error
    key_page = synth.render_form(exam, L.KIND_KEY)
    assert omr.read_page(key_page, spec).code == "key_sheet"
    assert omr.read_page(key_page, spec, accept_any_kind=True).ok


def test_faint_and_double_marks_are_flagged():
    rng = np.random.default_rng(3)
    exam = synth.demo_exam(20, 5, 9)
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    blank = synth.render_form(exam)
    truth = ["A"] * 20
    img = synth.fill_sheet(blank, lay, 200, truth, "123456789", rng)
    k = 200 / 25.4
    x, y = lay.bubble(4, 2)                                   # 5. soruya ikinci, tam bir işaret
    synth._pencil(img, x * k, y * k, lay.radius * k, 0.8, rng)
    x, y = lay.bubble(9, 3)                                   # 10. soruya çarpı
    synth._pencil(img, x * k, y * k, lay.radius * k, 0.8, rng, "cross")
    res = omr.read_page(img, spec)
    assert res.answers[4] == "AC" and res.status[4] == omr.MULTI
    assert res.status[9] in (omr.DOUBT, omr.MULTI)
    assert res.answers[0] == "A" and res.status[0] == omr.OK


def test_grading_and_cancelled_question():
    exam = synth.demo_exam(4, 5, 9)
    exam["key"] = ["A", "B", M.KEY_CANCEL, "D"]
    for q, p in zip(exam["questions"], (10, 20, 30, 40)):
        q["points"] = p
    g = grading.grade(exam, ["A", "C", "", "DE"])
    assert g["scores"] == [10, 0, 30, 0] and g["total"] == 40
    assert g["marks"] == ["dogru", "yanlis", "iptal", "cift"]
    assert (g["dogru"], g["yanlis"], g["bos"]) == (1, 2, 0)


def test_roster_parsing():
    rows = [["Sıra", "Öğrenci No", "Adı", "Soyadı"], [1, 202601001, "Ayşe", "Yılmaz"], [2, "202601002", "Ömer", "Çelik"]]
    assert roster.rows_to_roster(rows) == [{"no": "202601001", "ad": "Ayşe Yılmaz"}, {"no": "202601002", "ad": "Ömer Çelik"}]
    assert roster.parse_text("202601001\tAyşe Yılmaz\n202601002\tÖmer Çelik") == roster.rows_to_roster(rows)
    assert roster.parse_text("202601001 Ayşe Yılmaz\n202601002 Ömer Çelik")[1] == {"no": "202601002", "ad": "Ömer Çelik"}
    assert roster.parse_text("Numara;Adı Soyadı\n123456;Ali Veli")[0] == {"no": "123456", "ad": "Ali Veli"}


def test_instructor_title_is_separate_and_editable():
    exam = synth.demo_exam(5, 5, 9)
    exam["info"].update(unvan="Dr. Öğr. Üyesi", ogretim_elemani="Ayşe Yılmaz")
    assert M.instructor_label(exam) == "Dr. Öğr. Üyesi Ayşe Yılmaz"
    exam["info"]["unvan"] = ""
    assert M.instructor_label(exam) == "Ayşe Yılmaz"
    exam["info"].update(unvan="Öğr. Gör.", ogretim_elemani="Öğr. Gör. Ayşe Yılmaz")
    assert M.instructor_label(exam) == "Öğr. Gör. Ayşe Yılmaz"
    old = {"info": {"ogretim_elemani": "Ali Veli"}}          # unvan alanı olmayan eski kayıt
    assert M.instructor_label(old) == "Ali Veli"


def test_form_pdf_variants_render():
    exam = synth.demo_exam(40, 5, 9, n_tf=10)
    exam["roster"] = [{"no": "123456789", "ad": "Şule Öztürk"}, {"no": "987654321", "ad": "İsmail Çağlar"}]
    exam["key"] = ["A"] * 30 + ["D"] * 10
    assert pdfio.pdf_page_count(formpdf.build_form_pdf(exam)) == 1
    assert pdfio.pdf_page_count(formpdf.build_form_pdf(exam, students=exam["roster"])) == 2
    spec = M.form_spec(exam)
    pages = list(pdfio.render_pdf_pages(formpdf.build_form_pdf(exam, students=exam["roster"])))
    assert [omr.read_page(p, spec).student_no for p in pages] == ["123456789", "987654321"]
    keypdf = formpdf.build_form_pdf(exam, L.KIND_KEY, marks=exam["key"])
    res = omr.read_page(next(pdfio.render_pdf_pages(keypdf)), M.form_spec(exam, L.KIND_KEY))
    assert res.ok and res.answers == exam["key"]


# ------------------------------------------------------------------ uçtan uca (HTTP)

class Client:
    def __init__(self, srv, app):
        self.base = f"http://127.0.0.1:{srv.server_address[1]}"
        self.token = app.token

    def call(self, method, path, body=None, raw=False):
        data = None
        if body is not None:
            data = body if isinstance(body, (bytes, bytearray)) else json.dumps(body).encode("utf-8")
        req = urllib.request.Request(self.base + path, data=data, method=method)
        req.add_header("X-SD-Token", self.token)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                out = r.read()
                return out if raw else json.loads(out)
        except urllib.error.HTTPError as e:
            return {"_status": e.code, **json.loads(e.read() or b"{}")}


@pytest.fixture()
def client(tmp_path):
    srv, app = server.make_server(Store(str(tmp_path / "veri")))
    server.serve_in_thread(srv)
    c = Client(srv, app)
    c.app = app
    yield c
    srv.shutdown()
    srv.server_close()


def test_end_to_end(client, tmp_path):
    from urllib.parse import quote
    c = client
    assert c.call("GET", "/api/exams")["exams"] == []
    bad = urllib.request.Request(c.base + "/api/exams")
    with pytest.raises(urllib.error.HTTPError):
        urllib.request.urlopen(bad)

    created = c.call("POST", "/api/exams", {"info": {"ders_kodu": "BNK101", "ders_adi": "Bankacılığa Giriş",
                                                     "sinav_turu": "Ara Sınav", "tarih": "2026-12-06", "saat": "14:00"},
                                            "n_questions": 25, "n_options": 5, "id_digits": 9})
    eid = created["id"]
    exam = created["exam"]
    qs = exam["questions"]
    for q in qs[20:]:
        q["type"] = "T"
    exam = c.call("PUT", f"/api/exams/{eid}", {"questions": qs})["exam"]
    assert abs(sum(q["points"] for q in exam["questions"]) - 100) < 1e-6

    assert c.call("GET", f"/api/exams/{eid}/form.pdf?kind=student", raw=True)[:4] == b"%PDF"
    assert c.call("GET", f"/api/exams/{eid}/form.png?kind=key", raw=True)[:4] == b"\x89PNG"
    saved = c.call("POST", f"/api/exams/{eid}/form/save?kind=key")
    assert os.path.isfile(saved["path"]) and saved["name"].endswith(".pdf")

    # cevap anahtarı: şablonu doldurup fotoğraf olarak yükle
    rng = np.random.default_rng(11)
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    key = synth.random_answers(spec, rng, blank=0.0)
    key_img = synth.fill_sheet(synth.render_form(exam, L.KIND_KEY), L.Layout(M.form_spec(exam, L.KIND_KEY)), 200,
                               key, None, rng)
    ok, enc = cv2.imencode(".jpg", synth.photo_distort(key_img, rng))
    out = c.call("POST", f"/api/exams/{eid}/key/upload?name=anahtar.jpg", enc.tobytes())
    assert out["ok"] and out["key"] == key and out["empty"] == []

    # sınıf listesi
    students = [(synth.random_no(9, rng), f"Öğrenci {i + 1}") for i in range(8)]
    text = "\n".join(f"{no}\t{ad}" for no, ad in students)
    assert c.call("PUT", f"/api/exams/{eid}/roster", {"text": text})["count"] == 8

    # kâğıtlar: 6 öğrenci tek PDF'de (+1 boş sayfa, +1 ilgisiz sayfa), 1 öğrenci fotoğraf
    blank = synth.render_form(exam)
    truths, pages = {}, []
    for no, _ad in students[:6]:
        ans = synth.random_answers(spec, rng, blank=0.1, double=0.04)
        truths[no] = ans
        pages.append(synth.scan_distort(synth.fill_sheet(blank, lay, 200, ans, no, rng), rng))
    pages.insert(3, np.full_like(blank, 255))
    junk = np.full_like(blank, 255)
    for y in range(300, 1800, 70):
        cv2.putText(junk, "sinav sorulari sayfasi " * 2, (120, y), cv2.FONT_HERSHEY_SIMPLEX, 1.1, (0, 0, 0), 2)
    pages.append(junk)
    pdf = synth.images_to_pdf(pages)
    name = c.call("POST", f"/api/exams/{eid}/papers/upload?name={quote('3. şube tarama.pdf')}", pdf)["name"]
    no7 = students[6][0]
    truths[no7] = synth.random_answers(spec, rng)
    photo = synth.photo_distort(synth.fill_sheet(blank, lay, 200, truths[no7], no7, rng), rng)
    ok, enc = cv2.imencode(".jpg", photo)
    c.call("POST", f"/api/exams/{eid}/papers/upload?name=foto.jpg", enc.tobytes())
    assert c.app.reader.wait_idle(300)

    res = c.call("GET", f"/api/exams/{eid}/papers")
    assert res["summary"]["papers"] == 7
    assert [p["code"] for p in res["problems"]] == ["no_form"]
    assert {f["name"]: (f["status"], f["read"]) for f in res["files"]} == {name: ("tamam", 6), "foto.jpg": ("tamam", 1)}
    by_no = {r["student_no"]: r for r in res["rows"]}
    assert set(by_no) == set(truths)
    exam = c.call("GET", f"/api/exams/{eid}")["exam"]
    for no, ans in truths.items():
        row = by_no[no]
        detail = c.call("GET", f"/api/exams/{eid}/papers/{row['id']}")["paper"]
        assert detail["answers"] == ans
        assert abs(detail["total"] - grading.grade(exam, ans)["total"]) < 1e-9
        assert row["name"].startswith("Öğrenci")
    assert len(c.call("GET", f"/api/exams/{eid}/page/{res['rows'][0]['id']}.jpg", raw=True)) > 10000

    # elle düzeltme: bir cevabı ve numarayı değiştir
    pid = by_no[no7]["id"]
    new_ans = list(truths[no7])
    new_ans[0] = "B" if new_ans[0] != "B" else "C"
    upd = c.call("PUT", f"/api/exams/{eid}/papers/{pid}", {"answers": new_ans, "reviewed": True})
    assert upd["paper"]["answers"] == new_ans and upd["paper"]["edited"]

    # yapı değişikliği kâğıt varken engellenir, puan değişikliği serbest
    qs2 = exam["questions"] + [{"type": "M", "points": 1}]
    assert c.call("PUT", f"/api/exams/{eid}", {"questions": qs2})["_status"] == 409
    qs3 = [dict(q, points=4) for q in exam["questions"]]
    assert c.call("PUT", f"/api/exams/{eid}", {"questions": qs3})["total_points"] == 100

    # Excel
    exp = c.call("POST", f"/api/exams/{eid}/export", {"open": False})
    assert exp["summary"]["papers"] == 7 and exp["summary"]["absent"] == 1
    wb = openpyxl.load_workbook(exp["path"])
    ws = wb["Sonuçlar"]
    head = [cell.value for cell in ws[excel.HEAD_ROW + 1]]
    assert head[:3] == ["Öğrenci No", "Adı Soyadı", "1. Soru"] and head[26] == "25. Soru" and head[27] == "Toplam Puan"
    assert ws.cell(excel.HEAD_ROW + 2, 28).value.startswith("=SUM(C7:AA7)")
    wv = openpyxl.load_workbook(exp["path"], data_only=True)["Sonuçlar"]
    exam = c.call("GET", f"/api/exams/{eid}")["exam"]
    truths[no7] = new_ans
    seen = 0
    for r in range(excel.HEAD_ROW + 2, wv.max_row + 1):
        no = wv.cell(r, 1).value
        if no in truths:
            g = grading.grade(exam, truths[no])
            assert [wv.cell(r, 3 + q).value for q in range(25)] == g["scores"]
            assert wv.cell(r, 28).value == g["total"]
            seen += 1
        else:
            assert wv.cell(r, 29).value == "Kâğıt yok"
    assert seen == 7
    assert c.call("GET", f"/api/exams/{eid}/download?name={quote(exp['name'])}", raw=True)[:2] == b"PK"

    # dosyayı sil → kâğıtları da gider
    c.call("DELETE", f"/api/exams/{eid}/files?name=foto.jpg")
    assert c.call("GET", f"/api/exams/{eid}/papers")["summary"]["papers"] == 6
    copy = c.call("POST", f"/api/exams/{eid}/copy")
    assert copy["id"] != eid and copy["n_papers"] == 0 and copy["exam"]["key"] == [""] * 25
    assert len(c.call("GET", "/api/exams")["exams"]) == 2


def test_window_close_logic():
    from sinavdeg.launcher import should_exit
    t = 1000.0
    # pencere açık, sayfa yoklama gönderiyor → kapanma
    assert not should_exit(t, t - 60, t - 3, 0.0, False, False)
    # pencere süreci bitti, son yoklama eski → kapan
    assert should_exit(t, t - 60, t - 20, 0.0, True, False)
    # sayfa "kapanıyorum" dedi ve yenilenmedi → kapan; yenilendiyse (yeni yoklama) kapanma
    assert should_exit(t, t - 60, t - 9, t - 8, False, False)
    assert not should_exit(t, t - 60, t - 1, 0.0, False, False)
    # okuma sürerken asla kapanma
    assert not should_exit(t, t - 60, t - 500, t - 400, True, True)
    # simge durumunda yoklamalar seyrekleşir (dakikada bir): kapanma
    assert not should_exit(t, t - 3600, t - 70, 0.0, False, False)
    assert should_exit(t, t - 3600, t - 300, 0.0, False, False)


def test_store_keeps_other_exam_data_separate(tmp_path):
    store = Store(str(tmp_path))
    a, _ = store.create_exam({"ders_kodu": "A1"}, 10, 5, 9)
    b, _ = store.create_exam({"ders_kodu": "B1"}, 12, 4, 7)
    assert a != b and {e["id"] for e in store.list_exams()} == {a, b}
    store.delete_exam(a)
    assert [e["id"] for e in store.list_exams()] == [b]
    with pytest.raises(Exception):
        store.load("../" + b)


def test_very_faint_sheet_is_flagged_not_silently_blank():
    rng = np.random.default_rng(21)
    exam = synth.demo_exam(30, 5, 9)
    spec = M.form_spec(exam)
    img, truth, no = _sheet(exam, rng, darkness=(0.14, 0.18))
    res = omr.read_page(synth.scan_distort(img, rng), spec)
    assert res.ok and any("silik" in w for w in res.warnings)
    wrong_unflagged = [q for q, (t, g, s) in enumerate(zip(truth, res.answers, res.status)) if t != g and s != omr.DOUBT]
    assert len(wrong_unflagged) <= 1


# ------------------------------------------------------------------ raporlar ve arama

def _add_exam(store, info, key, points, students):
    """Okuma yapmadan, cevapları doğrudan yazarak bir sınav oluşturur."""
    eid, ex = store.create_exam(info, len(key), 5, 9)
    ex["key"] = list(key)
    for q, p in zip(ex["questions"], points):
        q["points"] = p
    store.save(eid, ex)
    data = store.papers(eid)
    for i, (no, name, answers) in enumerate(students, 1):
        data["papers"].append({"id": f"k{i:05d}", "file": "x.pdf", "page": i, "student_no": no, "no_raw": no, "name": name,
                               "answers": list(answers), "status": ["ok"] * len(key), "fills": [], "warnings": [],
                               "edited": False, "reviewed": False})
    store.save_papers(eid, data)
    return eid


@pytest.fixture()
def report_store(tmp_path):
    from sinavdeg.store import Store as _Store
    store = _Store(str(tmp_path / "veri"))
    common = {"birim": "Örnek Üniversitesi MYO", "bolum": "Finans-Bankacılık ve Sigortacılık", "akademik_yil": "2026-2027",
              "unvan": "Öğr. Gör.", "ogretim_elemani": "Ad Soyad"}
    ayse, omer, sule = ("100000001", "Ayşe Şahin"), ("100000002", "Ömer Çelik"), ("100000003", "Şule IŞIK")
    ids = {}
    ids["vize"] = _add_exam(store, {**common, "program": "Bankacılık ve Sigortacılık", "ders_kodu": "BNK101",
                                    "ders_adi": "Bankacılığa Giriş", "sinav_turu": "Ara Sınav", "tarih": "2026-11-10",
                                    "donem": "Güz"},
                            "ABCD", [25, 25, 25, 25],
                            [(*ayse, ["A", "B", "C", "D"]), (*omer, ["A", "B", "", "A"]), (*sule, ["B", "B", "C", "D"])])
    ids["final"] = _add_exam(store, {**common, "program": "Bankacılık ve Sigortacılık", "ders_kodu": "BNK101",
                                     "ders_adi": "Bankacılığa Giriş", "sinav_turu": "Final", "tarih": "2027-01-12",
                                     "donem": "Güz"},
                             "AAAA", [25, 25, 25, 25],
                             [(*ayse, ["A", "A", "A", "B"]), (*omer, ["A", "A", "A", "A"])])
    ids["sgr"] = _add_exam(store, {**common, "program": "Sigortacılık", "ders_kodu": "SGR202", "ders_adi": "Sigorta Hukuku",
                                   "sinav_turu": "Ara Sınav", "tarih": "2027-03-20", "donem": "Bahar",
                                   "unvan": "Dr. Öğr. Üyesi", "ogretim_elemani": "Başka Hoca"},
                           "AB", [20, 30],
                           [(*ayse, ["A", "B"]), (*sule, ["A", "C"])])
    ids["eksik"] = _add_exam(store, {**common, "ders_kodu": "XYZ", "sinav_turu": "Kısa Sınav"}, ["A", ""], [50, 50],
                             [(*ayse, ["A", "B"])])
    return store, ids


def test_reports_search_and_grouping(report_store):
    from sinavdeg import reports
    store, ids = report_store
    out = reports.build(store)
    assert out["summary"]["papers"] == 7 and out["summary"]["students"] == 3 and out["summary"]["exams"] == 3
    assert [s["id"] for s in out["skipped"]] == [ids["eksik"]]                 # anahtarı eksik sınav rapora girmez

    by_student = {g["key"]: g for g in out["groups"]["ogrenci"]}
    ayse = by_student["100000001"]                                              # 100, 75, 100 → 100 üzerinden
    assert ayse["name"] == "Ayşe Şahin" and ayse["exams"] == 3
    assert ayse["avg"] == pytest.approx((100 + 75 + 100) / 3) and ayse["max"] == 100 and ayse["min"] == 75
    assert by_student["100000003"]["avg"] == pytest.approx((75 + 40) / 2)      # 20/50 puan = 40

    by_course = {g["key"]: g for g in out["groups"]["ders"]}
    bnk = by_course["BNK101 – Bankacılığa Giriş"]
    assert (bnk["exams"], bnk["students"], bnk["papers"]) == (2, 3, 5)
    assert bnk["avg"] == pytest.approx((100 + 50 + 75 + 75 + 100) / 5)
    by_prog = {g["key"]: g for g in out["groups"]["program"]}
    assert by_prog["Sigortacılık"]["papers"] == 2 and by_prog["Bankacılık ve Sigortacılık"]["papers"] == 5
    assert [g["papers"] for g in out["groups"]["bolum"]] == [7]
    assert {g["key"]: g["papers"] for g in out["groups"]["donem"]} == {"2026-2027 Güz": 5, "2026-2027 Bahar": 2}
    assert {g["key"]: g["papers"] for g in out["groups"]["ogretim"]} == {"Öğr. Gör. Ad Soyad": 5, "Dr. Öğr. Üyesi Başka Hoca": 2}
    assert [g["key"] for g in out["groups"]["sinav"]] == [ids["sgr"], ids["final"], ids["vize"]]    # yeniden eskiye

    # arama: Türkçe karakter ve büyük/küçük harf fark etmez; birden fazla kelime birlikte aranır
    assert reports.build(store, {"q": "sahin"})["summary"]["papers"] == 3
    assert reports.build(store, {"q": "ŞULE ışık"})["summary"]["papers"] == 2
    assert reports.build(store, {"q": "sule bnk101"})["summary"]["papers"] == 1
    assert reports.build(store, {"q": "100000002"})["summary"]["exams"] == 2
    assert reports.build(store, {"ders": "SGR202 – Sigorta Hukuku"})["summary"]["papers"] == 2
    assert reports.build(store, {"tur": "Final"})["summary"]["papers"] == 2
    assert reports.build(store, {"d1": "2027-01-01", "d2": "2027-01-31"})["summary"]["exams"] == 1
    assert reports.build(store, {"pmin": "80"})["summary"]["papers"] == 3
    assert reports.build(store, {"pmin": "50", "pmax": "75"})["summary"]["papers"] == 3
    assert reports.build(store, {"q": "yok böyle biri"})["summary"]["papers"] == 0
    assert reports.build(store)["options"]["program"] == ["Bankacılık ve Sigortacılık", "Sigortacılık"]


def test_reports_excel_and_http(report_store, tmp_path):
    from urllib.parse import quote
    from sinavdeg import reports
    store, ids = report_store
    path = str(tmp_path / "rapor.xlsx")
    assert reports.export(store, {"program": "Bankacılık ve Sigortacılık"}, path) == {"papers": 5, "students": 3, "exams": 2}
    wb = openpyxl.load_workbook(path)
    assert wb.sheetnames == ["Kayıtlar", "Öğrenci Bazında", "Ders Bazında", "Bölüm Bazında", "Program Bazında",
                             "Sınav Bazında", "Dönem Bazında", "Öğretim Elemanı Bazında", "Rapor Bilgisi"]
    ws = wb["Öğrenci Bazında"]
    assert [c.value for c in ws[1]][:3] == ["Öğrenci No", "Adı Soyadı", "Sınav Sayısı"]
    rows = {r[0]: r for r in ws.iter_rows(min_row=2, values_only=True)}
    assert rows["100000002"][1] == "Ömer Çelik" and rows["100000002"][2] == 2
    assert [c.value for c in ws[1]][3:] == ["Kâğıt Sayısı", "Ortalama (100 üzerinden)", "En Yüksek", "En Düşük"]
    assert rows["100000002"][4] == pytest.approx(75) and rows["100000002"][5] == 100 and rows["100000002"][6] == 50
    assert wb["Kayıtlar"].max_row == 6
    info = [r for r in wb["Rapor Bilgisi"].iter_rows(values_only=True)]
    assert ("Program", "Bankacılık ve Sigortacılık") in info

    srv, app = server.make_server(store)
    server.serve_in_thread(srv)
    try:
        c = Client(srv, app)
        got = c.call("GET", "/api/reports?q=" + quote("çelik") + "&tur=" + quote("Ara Sınav"))
        assert got["summary"]["papers"] == 1 and got["records"][0]["student_no"] == "100000002"
        assert "_hay" not in got["records"][0]
        exp = c.call("POST", "/api/reports/export", {"filters": {"q": "ayşe"}, "open": False})
        assert exp["summary"] == {"papers": 3, "students": 1, "exams": 3} and os.path.isfile(exp["path"])
        assert c.call("GET", "/api/reports/download?name=" + quote(exp["name"]), raw=True)[:2] == b"PK"
        assert c.call("POST", "/api/reports/export", {"filters": {"q": "bulunmayan"}, "open": False})["_status"] == 400
        listed = c.call("GET", "/api/exams")["exams"]
        assert len(listed) == 4 and all("sigortacilik" in e["search"] or "xyz" in e["search"] for e in listed)
    finally:
        srv.shutdown()
        srv.server_close()


# ------------------------------------------------------------------ ders notları, ağırlıklar, ayarlar

def _res(by_comp, slots=None, has_final=True, weights=None, **over):
    from collections import Counter
    from sinavdeg import grades, settings as ST
    st = ST.clean(over)
    slots = Counter(slots if slots is not None else {k: 1 for k in by_comp})
    return grades.student_result(by_comp, slots, has_final, st, weights or st["weights"])


def test_grade_rules_follow_regulation_defaults():
    r = _res({"ara": [80], "final": [70]})
    assert (r["basari"], r["harf"], r["status"]) == (74, "CB", "basarili")
    r = _res({"ara": [100], "final": [45]})                       # yarıyıl sonu 50'nin altında → başarısız
    assert (r["basari"], r["harf"], r["status"]) == (67, "FF", "basarisiz") and "50" in r["reason"]
    r = _res({"ara": [30], "final": [70]})                        # başarı notu 60'ın altında
    assert (r["basari"], r["harf"], r["status"]) == (54, "DD", "basarisiz")
    r = _res({"ara": [58], "final": [60.5]})                      # 59,5 → 60 (buçuk yukarı)
    assert (r["basari"], r["harf"], r["status"]) == (60, "CC", "basarili")
    r = _res({"ara": [57], "final": [61]})                        # 59,4 → 59
    assert (r["basari"], r["status"]) == (59, "basarisiz")
    r = _res({"ara": [50], "final": [30], "but": [80]})           # bütünleme finalin yerine geçer
    assert (r["final"], r["final_src"], r["basari"], r["status"]) == (80, "Bütünleme", 68, "basarili")
    r = _res({"ara": [50], "final": [30], "but": [80]}, butunleme_replaces_final=False)
    assert (r["final_src"], r["basari"], r["status"]) == ("Final", 38, "basarisiz")
    r = _res({"mazeret": [90], "final": [60]}, slots={"ara": 1, "mazeret": 1, "final": 1})   # mazeret = ara sınav
    assert (r["ara"], r["basari"], r["harf"]) == (90, 72, "CB")
    r = _res({"ara": [90]}, slots={"ara": 1, "final": 1})          # finale girmedi
    assert (r["basari"], r["harf"], r["status"]) == (None, "GR", "girmedi")
    r = _res({"ara": [90]}, slots={"ara": 1}, has_final=False)     # final henüz yapılmadı
    assert (r["basari"], r["harf"], r["status"]) == (None, "", "bekliyor")
    r = _res({"ara": [60], "final": [80]}, slots={"ara": 2, "final": 1})   # iki ara sınavdan birine girmedi → 0
    assert r["ara"] == 30 and r["basari"] == 60
    assert _res({"tek": [65]}, slots={"tek": 1})["status"] == "basarili"
    assert _res({"tek": [55]}, slots={"tek": 1})["status"] == "basarisiz"
    r = _res({"ara": [80], "kisa": [100], "final": [50]}, weights={"ara": 30, "kisa": 10, "final": 60})
    assert r["basari"] == 64 and r["status"] == "basarili"         # 24 + 10 + 30
    r = _res({"ara": [80], "final": [70]}, decimals=2, pass_mark=75, show_letters=False)
    assert (r["basari"], r["status"], r["harf"]) == (74.0, "basarisiz", "")


def test_settings_validation():
    from sinavdeg import settings as ST
    with pytest.raises(ValueError):
        ST.clean({"weights": {"ara": 50, "kisa": 0, "final": 60}})
    with pytest.raises(ValueError):
        ST.clean({"letters": [[90, "AA", 4], [50, "FF", 0]]})        # 0'dan başlamıyor
    st = ST.clean({"weights": {"ara": "30", "kisa": "20", "final": "50"}, "letters": [[0, "ff", 0], [60, "cc", 2]],
                   "courses": {"x": {"weights": {"ara": 50, "kisa": 0, "final": 50}}}})
    assert st["weights"] == {"ara": 30, "kisa": 20, "final": 50} and st["letters"] == [[60, "CC", 2], [0, "FF", 0]]
    assert ST.weights_for(st, "x") == ({"ara": 50, "kisa": 0, "final": 50}, True)
    assert ST.weights_for(st, "y") == ({"ara": 30, "kisa": 20, "final": 50}, False)


def test_course_gradebook_and_student_transcript(report_store, tmp_path):
    from sinavdeg import grades, settings as ST
    store, ids = report_store
    st = ST.load(store.root)
    courses, skipped = grades.collect(store)
    assert [s["id"] for s in skipped] == [ids["eksik"]]
    bnk = next(c for c in courses.values() if c["ders"].startswith("BNK101"))
    table = grades.compute_course(bnk, st)
    rows = {r["no"]: r for r in table["rows"]}
    assert [e["tur"] for e in table["exams"]] == ["Ara Sınav", "Final"] and table["has_final"]
    assert (rows["100000001"]["basari"], rows["100000001"]["harf"], rows["100000001"]["status"]) == (85, "BA", "basarili")
    assert (rows["100000002"]["basari"], rows["100000002"]["harf"]) == (80, "BB")
    assert (rows["100000003"]["status"], rows["100000003"]["harf"], rows["100000003"]["basari"]) == ("girmedi", "GR", None)
    assert table["summary"]["basarili"] == 2 and table["summary"]["girmedi"] == 1 and table["summary"]["average"] == 82.5

    # bütünleme eklenince Şule'nin notu hesaplanır
    info = {"ders_kodu": "BNK101", "ders_adi": "Bankacılığa Giriş", "sinav_turu": "Bütünleme", "tarih": "2027-02-01",
            "akademik_yil": "2026-2027", "donem": "Güz"}
    _add_exam(store, info, "AAAA", [25, 25, 25, 25], [("100000003", "Şule IŞIK", ["A", "A", "A", "B"])])
    courses, _ = grades.collect(store)
    bnk = next(c for c in courses.values() if c["ders"].startswith("BNK101"))
    table = grades.compute_course(bnk, st)
    sule = next(r for r in table["rows"] if r["no"] == "100000003")
    assert (sule["final_src"], sule["basari"], sule["harf"], sule["status"]) == ("Bütünleme", 75, "BB", "basarili")

    # derse özel ağırlık
    st2 = ST.save(store.root, {"courses": {bnk["key"]: {"weights": {"ara": 50, "kisa": 0, "final": 50}}}})
    t2 = grades.compute_course(bnk, st2)
    assert t2["custom_weights"] and next(r for r in t2["rows"] if r["no"] == "100000001")["basari"] == 88   # 87,5 → 88
    sgr = next(c for c in courses.values() if c["ders"].startswith("SGR202"))
    assert {r["status"] for r in grades.compute_course(sgr, st2)["rows"]} == {"bekliyor"}

    # öğrenci dökümü
    tr = grades.student_transcript(store, st, "100000001")
    assert tr["name"] == "Ayşe Şahin" and tr["summary"]["courses"] == 2 and tr["summary"]["bekliyor"] == 1
    assert [c["basari"] for c in tr["courses"] if c["ders"].startswith("BNK101")] == [85]
    assert grades.find_students(store, "isik") == [{"no": "100000003", "name": "Şule IŞIK"}]

    # Excel: formüller ve önbellek değerleri
    path = str(tmp_path / "cizelge.xlsx")
    grades.export_course(table, st, path)
    wf = openpyxl.load_workbook(path)["Not Çizelgesi"]
    wv = openpyxl.load_workbook(path, data_only=True)["Not Çizelgesi"]
    head = [c.value for c in wf[6]]
    assert head[:2] == ["Öğrenci No", "Adı Soyadı"] and head[-3:] == ["Başarı Notu", "Harf Notu", "Durum"]
    c_bas = head.index("Başarı Notu") + 1
    got = {wv.cell(r, 1).value: (wv.cell(r, c_bas).value, wv.cell(r, c_bas + 1).value, wv.cell(r, c_bas + 2).value)
           for r in range(7, 10)}
    assert got == {"100000001": (85, "BA", "Başarılı"), "100000002": (80, "BB", "Başarılı"), "100000003": (75, "BB", "Başarılı")}
    assert str(wf.cell(7, c_bas).value).startswith("=IF(ISNUMBER(") and "Ayarlar!$B$2" in wf.cell(7, c_bas).value
    p2 = str(tmp_path / "dokum.xlsx")
    grades.export_student(tr, st, p2)
    assert openpyxl.load_workbook(p2)["Öğrenci Not Dökümü"].cell(6, 1).value.startswith(("BNK101", "SGR202"))


def test_parallel_sections_count_as_one_sitting():
    from sinavdeg import grades
    a = {"comp": "ara", "scores": {"1": 80.0, "2": 60.0}}
    b = {"comp": "ara", "scores": {"3": 70.0, "4": 50.0}}          # başka şube: öğrenciler farklı
    c = {"comp": "ara", "scores": {"1": 40.0, "2": 90.0, "3": 20.0}}   # ikinci ara sınav: aynı öğrenciler
    slot_of, slots = grades.assign_slots([a, b, c])
    assert slot_of == [0, 0, 1] and slots["ara"] == 2


def test_item_analysis_flags_probable_key_error():
    exam = synth.demo_exam(3, 5, 9)
    exam["key"] = ["A", "B", "C"]
    rows = grading.annotate(exam, [{"id": f"k{i}", "student_no": str(1000 + i), "answers": ans, "status": ["ok"] * 3}
                                   for i, ans in enumerate([["A", "D", "C"]] * 7 + [["B", "D", "C"]] * 2 + [["A", "B", "E"]] * 3)])
    out = grading.item_stats(exam, rows)
    assert [s["q"] for s in out["suspects"]] == [2] and out["suspects"][0]["top"] == "D"
    assert out["items"][0]["p"] == pytest.approx(10 / 12) and out["items"][1]["d"] is not None
    assert "anahtarını kontrol" in out["items"][1]["note"]


def test_grades_settings_backup_http(report_store):
    from urllib.parse import quote
    store, ids = report_store
    srv, app = server.make_server(store)
    server.serve_in_thread(srv)
    try:
        c = Client(srv, app)
        st = c.call("GET", "/api/settings")["settings"]
        assert st["weights"] == {"ara": 40, "kisa": 0, "final": 60} and st["pass_mark"] == 60 and st["final_min"] == 50
        assert c.call("PUT", "/api/settings", {"weights": {"ara": 50, "kisa": 0, "final": 40}})["_status"] == 400
        lst = c.call("GET", "/api/grades")
        assert len(lst["courses"]) == 2 and [s["id"] for s in lst["skipped"]] == [ids["eksik"]]
        key = next(x["key"] for x in lst["courses"] if x["ders"].startswith("BNK101"))
        table = c.call("GET", "/api/grades/course?key=" + quote(key))
        assert table["summary"]["students"] == 3 and table["weights"] == {"ara": 40, "kisa": 0, "final": 60}
        assert c.call("PUT", "/api/grades/course/weights", {"key": key, "weights": {"ara": 30, "kisa": 0, "final": 70}})["ok"]
        t2 = c.call("GET", "/api/grades/course?key=" + quote(key))
        assert t2["custom_weights"] and next(r for r in t2["rows"] if r["no"] == "100000001")["basari"] == 83   # 30 + 52,5
        new = c.call("PUT", "/api/settings", {"weights": {"ara": 40, "kisa": 0, "final": 60}, "pass_mark": 50})["settings"]
        assert new["pass_mark"] == 50 and key in new["courses"]              # derse özel ağırlık silinmez
        assert c.call("PUT", "/api/grades/course/weights", {"key": key, "weights": None})["ok"]
        assert not c.call("GET", "/api/grades/course?key=" + quote(key))["custom_weights"]
        exp = c.call("POST", "/api/grades/course/export", {"key": key, "open": False})
        assert os.path.isfile(exp["path"]) and exp["summary"]["students"] == 3
        assert c.call("GET", "/api/grades/students?q=" + quote("ömer"))["students"] == [{"no": "100000002", "name": "Ömer Çelik"}]
        tr = c.call("GET", "/api/grades/student?no=100000002")
        assert tr["summary"]["courses"] == 1 and tr["courses"][0]["basari"] == 80
        assert os.path.isfile(c.call("POST", "/api/grades/student/export", {"no": "100000002", "open": False})["path"])
        assert c.call("GET", "/api/grades/student?no=999")["_status"] == 404
        assert c.call("POST", "/api/settings/reset")["settings"]["pass_mark"] == 60
        b = c.call("POST", "/api/backup")
        import zipfile
        names = zipfile.ZipFile(b["path"]).namelist()
        assert b["files"] == len(names) and any(n.endswith("sinav.json") for n in names) and "ayarlar.json" in names
    finally:
        srv.shutdown()
        srv.server_close()


def test_absent_students_get_dz(report_store, tmp_path):
    from urllib.parse import quote
    from sinavdeg import grades, settings as ST
    store, ids = report_store
    srv, app = server.make_server(store)
    server.serve_in_thread(srv)
    try:
        c = Client(srv, app)
        key = next(x["key"] for x in c.call("GET", "/api/grades")["courses"] if x["ders"].startswith("BNK101"))
        assert c.call("PUT", "/api/grades/course/absent", {"key": key, "no": "100000002", "absent": True})["absent"]
        assert c.call("PUT", "/api/grades/course/weights", {"key": key, "weights": {"ara": 50, "kisa": 0, "final": 50}})["ok"]
        table = c.call("GET", "/api/grades/course?key=" + quote(key))
        omer = next(r for r in table["rows"] if r["no"] == "100000002")
        assert (omer["status"], omer["harf"], omer["basari"], omer["dz"]) == ("devamsiz", "DZ", None, True)
        assert table["summary"]["devamsiz"] == 1 and table["summary"]["basarili"] == 1 and table["custom_weights"]
        tr = c.call("GET", "/api/grades/student?no=100000002")
        assert tr["courses"][0]["status"] == "devamsiz" and tr["summary"]["devamsiz"] == 1
        exp = c.call("POST", "/api/grades/course/export", {"key": key, "open": False})
        ws = openpyxl.load_workbook(exp["path"], data_only=True)["Not Çizelgesi"]
        head = [x.value for x in ws[6]]
        row = next(r for r in ws.iter_rows(min_row=7, values_only=True) if r[0] == "100000002")
        assert (row[head.index("Başarı Notu")], row[head.index("Harf Notu")], row[head.index("Durum")]) == (None, "DZ", "Devamsız")
        # ağırlığı varsayılana döndürmek DZ işaretini silmez; işaret kaldırılınca not yeniden hesaplanır
        assert c.call("PUT", "/api/grades/course/weights", {"key": key, "weights": None})["ok"]
        assert next(r for r in c.call("GET", "/api/grades/course?key=" + quote(key))["rows"] if r["no"] == "100000002")["dz"]
        c.call("PUT", "/api/grades/course/absent", {"key": key, "no": "100000002", "absent": False})
        omer = next(r for r in c.call("GET", "/api/grades/course?key=" + quote(key))["rows"] if r["no"] == "100000002")
        assert (omer["status"], omer["basari"], omer["dz"]) == ("basarili", 80, False)
        assert ST.load(store.root)["courses"] == {}
    finally:
        srv.shutdown()
        srv.server_close()


# ------------------------------------------------------------------ Excel'den içe aktarma

def _xlsx(rows):
    wb = openpyxl.Workbook()
    ws = wb.active
    for r in rows:
        ws.append(r)
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def test_import_tables():
    from sinavdeg import importers
    rows = [["2026-2027 Güz BNK101"], [], ["Sıra", "Öğrenci No", "Adı", "Soyadı", "Vize Notu"],
            [1, 202601001, "Ayşe", "Yılmaz", 85], [2, "202601002", "Ömer", "Çelik", "72,5"],
            [3, 202601003, "Şule", "Işık", "GR"], [4, 202601004, "Ali", "Kaya", "?"]]
    got, skipped = importers.scores_from_table(rows)
    assert got == [{"no": "202601001", "ad": "Ayşe Yılmaz", "puan": 85.0}, {"no": "202601002", "ad": "Ömer Çelik", "puan": 72.5}]
    assert skipped == 1                                             # "GR" not sayılmaz, "?" okunamayan
    assert importers.scores_from_table(importers.table_from_text("202601001\tAyşe Yılmaz\t40\n202601002\tÖmer Çelik\t35,5"), 50)[0][1]["puan"] == 35.5
    assert importers.scores_from_table(importers.table_from_text("202601001 Ayşe Nur Yılmaz 90\n202601002 Ömer Çelik 60"))[0] == [
        {"no": "202601001", "ad": "Ayşe Nur Yılmaz", "puan": 90.0}, {"no": "202601002", "ad": "Ömer Çelik", "puan": 60.0}]
    assert importers.scores_from_table([["202601001", 77], ["202601002", 55]])[0][0] == {"no": "202601001", "ad": "", "puan": 77.0}
    with pytest.raises(ValueError):
        importers.scores_from_table([["Öğrenci No", "Puan"], ["202601001", 120]])
    with pytest.raises(ValueError):
        importers.tables_from_file("eski.xls", b"x")

    spec = M.form_spec(synth.demo_exam(6, 5, 9, n_tf=2))
    key, points, notes = importers.key_from_table([["Soru", "Cevap", "Puan"], [1, "a", 10], ["2.", "E", 10], [3, "iptal", 20],
                                                   [4, "F", 20], [5, "Doğru", 20], [6, "Y", 20], [9, "A", 5]], spec)
    assert key == ["A", "E", "*", "", "D", "Y"] and points == {0: 10, 1: 10, 2: 20, 3: 20, 4: 20, 5: 20}
    assert len(notes) == 2 and "4. sorunun" in notes[0] and "9. soru" in notes[1]
    assert importers.key_from_table([["ABCD"], ["DY"]], spec)[0] == ["A", "B", "C", "D", "D", "Y"]
    assert importers.key_from_table(importers.table_from_text("1 B\n2 C\n3 A\n4 E\n5 D\n6 Y"), spec)[0] == ["B", "C", "A", "E", "D", "Y"]


def test_external_scores_exam_and_key_import_http(client):
    from urllib.parse import quote
    c = client
    info = {"ders_kodu": "BNK101", "ders_adi": "Bankacılığa Giriş", "akademik_yil": "2026-2027", "donem": "Güz"}
    ext = c.call("POST", "/api/exams", {"external": True, "info": {**info, "sinav_turu": "Ara Sınav", "tarih": "2026-11-10"}})
    eid = ext["id"]
    assert ext["external"] and ext["n_papers"] == 0
    data = _xlsx([["Öğrenci No", "Adı Soyadı", "Puan"], [100000001, "Ayşe Şahin", 40], [100000002, "Ömer Çelik", 25],
                  [100000003, "Şule Işık", "GR"]])
    out = c.call("POST", f"/api/exams/{eid}/scores/upload?name=vize.xlsx&max=50", data)
    assert out["count"] == 2 and out["skipped"] == 0 and out["exam"]["n_papers"] == 2 and out["exam"]["exam"]["external_max"] == 50
    assert c.call("POST", f"/api/exams/{eid}/scores/upload?name=vize.xlsx&max=30", data)["_status"] == 400    # 40 > 30
    assert c.call("GET", f"/api/exams/{eid}/form.pdf?kind=student")["_status"] == 400
    assert c.call("POST", f"/api/exams/{eid}/papers/upload?name=a.pdf", b"x")["_status"] == 400
    rows = c.call("GET", f"/api/exams/{eid}/papers")["rows"]
    assert [(r["student_no"], r["total"]) for r in rows] == [("100000001", 40), ("100000002", 25)]
    assert c.call("PUT", f"/api/exams/{eid}", {"info": {"derslik": "D-1"}, "questions": []})["exam"]["scores"]   # yalnızca bilgi değişir
    listed = {e["id"]: e for e in c.call("GET", "/api/exams")["exams"]}
    assert listed[eid]["external"] and listed[eid]["n_papers"] == 2

    # aynı dersin optik formla okunan finali + Excel'den gelen vize → başarı notu
    _add_exam(c.app.store, {**info, "sinav_turu": "Final", "tarih": "2027-01-12"}, "AAAA", [25, 25, 25, 25],
              [("100000001", "", ["A", "A", "A", "B"]), ("100000002", "", ["A", "A", "A", "A"])])
    key = c.call("GET", "/api/grades")["courses"][0]["key"]
    table = c.call("GET", "/api/grades/course?key=" + quote(key))
    got = {r["no"]: (r["ara"], r["final"], r["basari"], r["name"]) for r in table["rows"]}
    assert got == {"100000001": (80, 75, 77, "Ayşe Şahin"), "100000002": (50, 100, 80, "Ömer Çelik")}
    rep = c.call("GET", "/api/reports?tur=" + quote("Ara Sınav"))
    assert rep["summary"]["papers"] == 2 and sorted(r["pct"] for r in rep["records"]) == [50, 80]
    assert os.path.isfile(c.call("POST", "/api/reports/export", {"filters": {}, "open": False})["path"])
    paste = c.call("PUT", f"/api/exams/{eid}/scores", {"text": "100000001;Ayşe Şahin;45\n100000002;Ömer Çelik;30", "max": 50})
    assert paste["count"] == 2 and paste["exam"]["exam"]["scores"][0]["puan"] == 45
    assert c.call("PUT", f"/api/exams/{eid}/scores", {"scores": [], "max": 50})["count"] == 0
    assert c.call("POST", f"/api/exams/{eid}/copy")["external"]

    # optik sınavda cevap anahtarını Excel'den alma
    opt = c.call("POST", "/api/exams", {"info": {"ders_kodu": "X1"}, "n_questions": 4, "n_options": 5})
    kx = _xlsx([["Soru", "Cevap", "Puan"], [1, "B", 10], [2, "D", 20], [3, "iptal", 30], [4, "E", 40]])
    res = c.call("POST", f"/api/exams/{opt['id']}/key/upload?name=anahtar.xlsx", kx)
    assert res["key"] == ["B", "D", "*", "E"] and res["empty"] == [] and res["exam"]["total_points"] == 100
    assert [q["points"] for q in res["exam"]["exam"]["questions"]] == [10, 20, 30, 40]
    res = c.call("POST", f"/api/exams/{opt['id']}/key/upload?name=anahtar.csv", "ACEB".encode())
    assert res["key"] == ["A", "C", "E", "B"]
    assert c.call("POST", f"/api/exams/{opt['id']}/key/upload?name=bos.csv", b"merhaba")["_status"] == 400
    assert c.call("POST", f"/api/exams/{opt['id']}/scores/upload?name=n.xlsx&max=100", data)["_status"] == 400


def test_heic_photo_if_library_present(tmp_path):
    pillow_heif = pytest.importorskip("pillow_heif")
    rng = np.random.default_rng(1)
    exam = synth.demo_exam(10, 5, 9)
    img, truth, no = _sheet(exam, rng, dpi=150)
    path = tmp_path / "foto.heic"
    try:
        from PIL import Image
        pillow_heif.register_heif_opener()
        Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).save(str(path), format="HEIF", quality=90)
    except Exception as e:      # kodlayıcı yoksa okuma yolu sınanamaz
        pytest.skip(f"HEIC yazılamadı: {e}")
    pages = list(pdfio.iter_pages(str(path)))
    assert len(pages) == 1
    res = omr.read_page(pages[0][2], M.form_spec(exam))
    assert res.ok and res.answers == truth and res.student_no == no


# ------------------------------------------------------------------ tarayıcı içi (telefon) sürümün kullandığı yol

def _rgba(img):
    return cv2.cvtColor(img, cv2.COLOR_BGR2RGBA).tobytes(), img.shape[1], img.shape[0]


def test_inline_app_reads_pages_without_threads(tmp_path):
    import zipfile
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data), name

    assert call("GET", "/api/app")[1]["web"] is True
    st, created, _ = call("POST", "/api/exams", body={"info": {"ders_kodu": "MOB1", "sinav_turu": "Ara Sınav"}, "n_questions": 20})
    eid, exam = created["id"], created["exam"]
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    rng = np.random.default_rng(8)

    st, pdf, name = call("GET", f"/api/exams/{eid}/form.pdf", {"kind": "student"})
    assert st == 200 and pdf[:4] == b"%PDF" and name.endswith(".pdf")
    # kaba hizalama şablonu: tarayıcı boş formu çizip gönderir
    omr._REFERENCES.clear()
    assert call("GET", f"/api/exams/{eid}/reference", {"kind": "student"})[1]["have"] is False
    blank_ref = next(pdfio.render_pdf_pages(pdf, dpi=127))
    data, w, h = _rgba(cv2.resize(blank_ref, (omr.REF_W, omr.REF_H)))
    assert call("POST", f"/api/exams/{eid}/reference", {"kind": "student", "w": w, "h": h}, data)[1]["have"]
    assert call("GET", f"/api/exams/{eid}/reference", {"kind": "student"})[1]["have"] is True

    # cevap anahtarı sayfa olarak
    key = synth.random_answers(spec, rng, blank=0.0)
    kimg = synth.fill_sheet(synth.render_form(exam, L.KIND_KEY), L.Layout(M.form_spec(exam, L.KIND_KEY)), 200, key, None, rng)
    data, w, h = _rgba(synth.photo_distort(kimg, rng, long_side=2400))
    st, out, _ = call("POST", f"/api/exams/{eid}/key/page", {"w": w, "h": h}, data)
    assert st == 200 and out["ok"] and out["key"] == key and out["exam"]["exam"]["key"] == key

    # kâğıtlar: aynı adla iki ayrı çekim (telefon kamerası hep "image.jpg" verir) + ilgisiz bir sayfa
    blank = synth.render_form(exam)
    truths = {}
    for i in range(2):
        fname = call("POST", f"/api/exams/{eid}/papers/begin", {"name": "image.jpg", "pages": 1})[1]["name"]
        no = synth.random_no(9, rng)
        truths[no] = synth.random_answers(spec, rng, blank=0.1)
        data, w, h = _rgba(synth.photo_distort(synth.fill_sheet(blank, lay, 200, truths[no], no, rng), rng, curl_mm=1.0))
        st, out, _ = call("POST", f"/api/exams/{eid}/papers/page", {"name": fname, "page": 1, "total": 1, "w": w, "h": h}, data)
        assert st == 200 and out["code"] == "ok" and out["student_no"] == no
    fname = call("POST", f"/api/exams/{eid}/papers/begin", {"name": "belge.pdf", "pages": 2})[1]["name"]
    junk = np.full((1200, 900, 3), 255, np.uint8)
    cv2.putText(junk, "form degil", (100, 600), cv2.FONT_HERSHEY_SIMPLEX, 3, (0, 0, 0), 5)
    data, w, h = _rgba(junk)
    assert call("POST", f"/api/exams/{eid}/papers/page", {"name": fname, "page": 1, "total": 2, "w": w, "h": h}, data)[1]["code"] == "no_form"
    white = np.full((1200, 900, 3), 255, np.uint8)
    data, w, h = _rgba(white)
    assert call("POST", f"/api/exams/{eid}/papers/page", {"name": fname, "page": 2, "total": 2, "w": w, "h": h}, data)[1]["code"] == "blank"
    assert call("POST", f"/api/exams/{eid}/papers/page", {"name": fname, "page": 1, "total": 1, "w": 5, "h": 5}, b"xx")[0] == 400

    st, res, _ = call("GET", f"/api/exams/{eid}/papers")
    assert res["summary"]["papers"] == 2 and not res["busy"] and len(res["problems"]) == 1
    assert {f["name"]: (f["status"], f["read"]) for f in res["files"]} == {"image.jpg": ("tamam", 1), "image (2).jpg": ("tamam", 1), "belge.pdf": ("tamam", 0)}
    for row in res["rows"]:
        detail = call("GET", f"/api/exams/{eid}/papers/{row['id']}")[1]["paper"]
        assert detail["answers"] == truths[row["student_no"]]
    st, exp, _ = call("POST", f"/api/exams/{eid}/export", body={"open": False})
    assert st == 200
    st, xlsx, name = call("GET", f"/api/exams/{eid}/download", {"name": exp["name"]})
    assert xlsx[:2] == b"PK" and name.endswith(".xlsx")

    # yedek al → başka bir (boş) kuruluma geri yükle
    st, b, _ = call("POST", "/api/backup")
    st, zdata, zname = call("GET", "/api/backup/download", {"name": b["name"]})
    assert zdata[:2] == b"PK" and zipfile.ZipFile(io.BytesIO(zdata)).testzip() is None
    app2 = server.App(Store(str(tmp_path / "yeni")), threaded=False)
    assert json.loads(app2.dispatch("POST", "/api/backup/restore", {}, zdata)[2])["exams"] == 1
    assert json.loads(app2.dispatch("GET", f"/api/exams/{eid}/papers", {}, b"")[2])["summary"]["papers"] == 2
    assert app2.dispatch("POST", "/api/backup/restore", {}, b"zip degil")[0] == 400
    assert app2.dispatch("GET", "/api/yok", {}, b"")[0] == 404


# ------------------------------------------------------------------ kitapçık türü, form şablonu, varsayılan hane sayısı

def test_strip_unchanged_without_booklets():
    old = L.FormSpec(20, 5, "M" * 20, 9, 77)
    assert old.strip_bits() == L.FormSpec(20, 5, "M" * 20, 9, 77, L.KIND_STUDENT, 1).strip_bits()
    assert old.code_hash() == L.types_hash("M" * 20)                      # eski sürümde basılmış formlar okunmaya devam eder
    assert old.strip_bits() != L.FormSpec(20, 5, "M" * 20, 9, 77, n_booklets=4).strip_bits()
    assert L.Layout(old).booklet_bubbles == [] and len(L.Layout(L.FormSpec(20, 5, "M" * 20, 12, 1, n_booklets=4)).booklet_bubbles) == 4


def test_booklets_end_to_end(tmp_path):
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data)

    # Ayarlar: yeni sınavlarda numara 10 haneli, dört kitapçık; şablon başlığı ve logo
    st, cur = call("GET", "/api/settings")
    s2 = dict(cur["settings"], id_digits=10, booklets=4)
    s2["form"] = dict(s2["form"], header1="ÖRNEK ÜNİVERSİTESİ", header2="Örnek Meslek Yüksekokulu", title="SINAV CEVAP KÂĞIDI",
                      fields=["ders_kodu", "ders_adi", "tarih", "derslik"], rules="Kurşun kalem kullanınız.\nSilgi izi bırakmayınız.")
    st, saved = call("PUT", "/api/settings", body={k: v for k, v in s2.items() if k != "courses"})
    assert st == 200 and saved["settings"]["id_digits"] == 10 and saved["settings"]["form"]["rules"] == ["Kurşun kalem kullanınız.", "Silgi izi bırakmayınız."]
    assert call("PUT", "/api/settings", body={"form": {"fields": [k for k, _ in saved["form_fields"]]}})[0] == 400      # en fazla 6 alan
    logo = np.full((300, 300, 4), 255, np.uint8)
    cv2.circle(logo, (150, 150), 120, (160, 60, 20, 255), -1)
    logo[:40, :, 3] = 0
    st, lg = call("POST", "/api/settings/logo", {"side": "sol"}, cv2.imencode(".png", logo)[1].tobytes())
    assert st == 200 and lg["logos"]["sol"] and not lg["logos"]["sag"]
    assert call("POST", "/api/settings/logo", {"side": "sag"}, b"resim degil")[0] == 400
    st, sample = call("GET", "/api/settings/form.pdf")
    assert st == 200 and sample[:4] == b"%PDF"
    st, back = call("POST", "/api/settings/reset")
    assert back["settings"]["id_digits"] == 10 and back["settings"]["form"]["title"] == "SINAV CEVAP KÂĞIDI"   # şablon korunur

    st, created = call("POST", "/api/exams", body={"info": {"ders_kodu": "KTP1", "sinav_turu": "Ara Sınav"}, "n_questions": 20})
    eid, ex = created["id"], created["exam"]
    assert ex["id_digits"] == 10 and ex["booklets"] == 4 and created["booklets"] == "ABCD"
    assert len(created["layout"]["booklets"]) == 4 and created["key_problems"]
    spec, kspec = M.form_spec(ex), M.form_spec(ex, L.KIND_KEY)
    assert spec.n_booklets == 4
    rng = np.random.default_rng(31)

    # form: şablon ayarlarıyla (logo dahil) üretilir ve okunabilir kalır
    st, pdf = call("GET", f"/api/exams/{eid}/form.pdf", {"kind": "student"})
    blank = next(pdfio.render_pdf_pages(pdf, dpi=200))
    plain = synth.render_form(ex)
    assert blank.shape == plain.shape and np.abs(blank.astype(int) - plain.astype(int)).mean() > 0.05      # başlık ve logo farklı
    st, kpdf = call("GET", f"/api/exams/{eid}/form.pdf", {"kind": "key"})
    kblank = next(pdfio.render_pdf_pages(kpdf, dpi=200))

    # anahtarlar: dört sayfalık tek PDF, her sayfada kendi kitapçığı işaretli
    keys = {b: synth.random_answers(spec, rng, blank=0.0) for b in "ABCD"}
    klay = L.Layout(kspec)
    pages = [synth.scan_distort(synth.fill_sheet(kblank, klay, 200, keys[b], None, rng, booklet=b), rng) for b in "DBAC"]
    st, out = call("POST", f"/api/exams/{eid}/key/upload", {"name": "anahtarlar.pdf", "booklet": "A"}, synth.images_to_pdf(pages))
    assert st == 200 and out["booklets_read"] == list("DBAC"), out
    ex = out["exam"]["exam"]
    assert ex["key"] == keys["A"] and ex["keys"] == {b: keys[b] for b in "BCD"} and not out["exam"]["key_problems"]
    assert out["exam"]["key_images"] == {b: True for b in "ABCD"}
    # işaretsiz anahtar sayfası ekranda seçili kitapçığa yazılır; tek tek sayfa (telefon) yolu
    img = synth.fill_sheet(kblank, klay, 200, keys["C"], None, rng)
    data, w, h = _rgba(img)
    st, one = call("POST", f"/api/exams/{eid}/key/page", {"w": w, "h": h, "booklet": "C"}, data)
    assert one["ok"] and one["booklet"] == "C" and any("işaretli değil" in n for n in one["notes"])
    st, none = call("POST", f"/api/exams/{eid}/key/page", {"w": w, "h": h}, data)
    assert not none["ok"] and none["code"] == "booklet"
    st, filled = call("GET", f"/api/exams/{eid}/form.pdf", {"kind": "filled-key", "booklet": "B"})
    res = omr.read_page(next(pdfio.render_pdf_pages(filled, dpi=200)), kspec, accept_any_kind=True)
    assert res.ok and res.booklet == "B" and res.answers == keys["B"]

    # kâğıtlar: her kitapçıktan biri + işaretsiz + çift işaretli
    lay = L.Layout(spec)
    name = app.store.begin_file(eid, "sinif.pdf", 6)
    truth = []
    cases = [("A", "A"), ("B", "B"), ("C", "C"), ("D", "D"), ("B", ""), ("C", "AC")]
    for i, (real, marked) in enumerate(cases, 1):
        no = synth.random_no(10, rng)
        ans = [k if rng.random() < 0.8 else "" for k in keys[real]]       # %80'i doğru, gerisi boş
        img = synth.scan_distort(synth.fill_sheet(blank, lay, 200, ans, no, rng, booklet=marked), rng)
        r = app.store.read_image(eid, name, i, 6, img)
        assert r["code"] == "ok" and r["student_no"] == no
        truth.append((no, real, marked, ans))
    st, P = call("GET", f"/api/exams/{eid}/papers")
    assert len(P["rows"]) == 6
    keyed = app.store.load(eid)
    for no, real, marked, ans in truth:
        row = next(r for r in P["rows"] if r["student_no"] == no)
        assert row["booklet"] == real, (real, marked, row["booklet"], row["flags"])
        assert abs(row["total"] - grading.grade(keyed, ans, real)["total"]) < 1e-6
        assert row["booklet_guessed"] == (len(marked) != 1)
        if len(marked) != 1:
            assert row["needs_review"] and any("Kitapçık türü" in f for f in row["flags"])
        else:
            assert not any("Kitapçık" in f for f in row["flags"])
    # yanlış kitapçıkla puan belirgin düşer; öğretmen kitapçığı elle düzeltebilir
    row = next(r for r in P["rows"] if r["student_no"] == truth[0][0])
    st, d = call("PUT", f"/api/exams/{eid}/papers/{row['id']}", body={"booklet": "D"})
    assert d["paper"]["booklet"] == "D" and d["paper"]["total"] < row["total"] and d["key"] == keys["D"] and d["booklets"] == "ABCD"
    assert call("PUT", f"/api/exams/{eid}/papers/{row['id']}", body={"booklet": "E"})[0] == 400
    call("PUT", f"/api/exams/{eid}/papers/{row['id']}", body={"booklet": "A"})
    # kâğıt okunduktan sonra kitapçık sayısı değiştirilemez
    assert call("PUT", f"/api/exams/{eid}", body={"booklets": 2})[0] == 409

    st, exp = call("POST", f"/api/exams/{eid}/export", body={"open": False})
    wb = openpyxl.load_workbook(exp["path"])
    ws = wb["Sonuçlar"]
    head = [c.value for c in ws[6]]
    assert head[:4] == ["Öğrenci No", "Adı Soyadı", "Kitapçık", "1. Soru"]
    got = {str(r[0].value): r[2].value for r in ws.iter_rows(min_row=7) if r[0].value}
    assert got == {no: real for no, real, _m, _a in truth}
    wc = wb["Cevaplar"]
    assert [wc.cell(r, 3).value for r in range(2, 6)] == list("ABCD") and wc.cell(3, 4).value == keys["B"][0]
    wa = wb["Soru Analizi"]
    assert wa.cell(1, 1).value == "Kitapçık" and wa.cell(2, 1).value == "A" and wa.cell(2 + 20, 1).value == "B"
    # kopyalanan sınav kitapçık sayısını taşır, anahtarları taşımaz
    st, cp = call("POST", f"/api/exams/{eid}/copy")
    assert cp["exam"]["booklets"] == 4 and not any(cp["exam"]["key"]) and all(not any(v) for v in cp["exam"]["keys"].values())


def test_old_forms_still_read_after_upgrade(tmp_path):
    """Kitapçıksız sınavda form ve okuma eskisiyle aynıdır; kitapçık bilgisi boş kalır."""
    ex = synth.demo_exam(20)
    spec = M.form_spec(ex)
    assert spec.n_booklets == 1 and M.booklet_letters(ex) == ""
    rng = np.random.default_rng(5)
    ans = synth.random_answers(spec, rng)
    img = synth.scan_distort(synth.fill_sheet(synth.render_form(ex), L.Layout(spec), 200, ans, "123456789", rng), rng)
    res = omr.read_page(img, spec)
    assert res.ok and res.answers == ans and res.booklet == "" and res.booklet_status == ""
    rows = grading.annotate(dict(ex, key=ans), [{"id": "k1", "answers": ans, "student_no": "123456789", "status": ["ok"] * 20}])
    assert rows[0]["booklet"] == "" and rows[0]["dogru"] == sum(1 for a in ans if a)


# ------------------------------------------------------------------ kamerayla seri okuma ve listeden eşleştirme

def test_camera_probe_dedupe_and_roster_pick(tmp_path):
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data)

    st, created = call("POST", "/api/exams", body={"info": {"ders_kodu": "KAM1"}, "n_questions": 20})
    eid, ex = created["id"], created["exam"]
    spec, lay = M.form_spec(ex), L.Layout(M.form_spec(ex))
    rng = np.random.default_rng(12)
    key = synth.random_answers(spec, rng, blank=0.0)
    call("PUT", f"/api/exams/{eid}", body={"key": key})
    call("PUT", f"/api/exams/{eid}/roster", body={"roster": [{"no": "202600001", "ad": "Zehra Ak"}, {"no": "202600002", "ad": "Ali Can"},
                                                                {"no": "202600003", "ad": "Çağla Öz"}]})
    blank = synth.render_form(ex)

    def cam_frame(sheet, w=1280, h=720):           # masada yatay duran kâğıdın kamera karesi
        bg = np.full((h, w, 3), (70, 95, 120), np.uint8)
        if sheet is not None:
            rot = cv2.rotate(sheet, cv2.ROTATE_90_CLOCKWISE)
            k = (h * 0.93) / rot.shape[0]
            small = cv2.resize(rot, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            y0, x0 = (h - small.shape[0]) // 2, (w - small.shape[1]) // 2
            bg[y0:y0 + small.shape[0], x0:x0 + small.shape[1]] = small
        return bg

    ans1 = synth.random_answers(spec, rng, blank=0.1)
    f1 = cam_frame(synth.fill_sheet(blank, lay, 200, ans1, "202600002", rng))
    # küçültülmüş karede köşe kareleri bulunur; boş masada bulunmaz
    small = cv2.resize(f1, (640, 360), interpolation=cv2.INTER_AREA)
    data, w, h = _rgba(small)
    st, pr = call("POST", "/api/camera/probe", {"w": w, "h": h}, data)
    assert st == 200 and pr["markers"] == 4 and abs(pr["span"] * 1280 / pr["span_mm"] - 0.93 * 720 / 210) < 0.15      # mm başına piksel
    data, w, h = _rgba(cv2.resize(cam_frame(None), (640, 360)))
    assert call("POST", "/api/camera/probe", {"w": w, "h": h}, data)[1]["markers"] == 0

    name = call("POST", f"/api/exams/{eid}/papers/begin", {"name": "Kamera 1.jpg", "pages": 0})[1]["name"]
    q = {"name": name, "page": 1, "total": 0, "dedupe": "1", "quiet": "1", "detail": "1"}
    data, w, h = _rgba(f1)
    st, out = call("POST", f"/api/exams/{eid}/papers/page", dict(q, w=w, h=h), data)
    assert out["code"] == "ok" and out["student_no"] == "202600002" and out["name"] == "Ali Can"
    assert abs(out["total"] - grading.grade(dict(ex, key=key), ans1)["total"]) < 1e-6
    # aynı kâğıt yeniden çekilirse kaydedilmez
    st, dup = call("POST", f"/api/exams/{eid}/papers/page", dict(q, page=2, w=w, h=h), data)
    assert dup["code"] == "duplicate" and dup["paper"] == out["paper"]
    # form olmayan kare sessizce geçilir (okunamayan sayfa olarak kaydedilmez)
    data, w, h = _rgba(cam_frame(None))
    st, none = call("POST", f"/api/exams/{eid}/papers/page", dict(q, page=2, w=w, h=h), data)
    assert none["code"] in ("blank", "no_form")
    # numarası kodlanmamış kâğıt: kaydedilir, uyarılır, sınıf listesinden seçilerek eşleştirilir
    ans2 = synth.random_answers(spec, rng, blank=0.1)
    data, w, h = _rgba(cam_frame(synth.fill_sheet(blank, lay, 200, ans2, "", rng)))
    st, out2 = call("POST", f"/api/exams/{eid}/papers/page", dict(q, page=2, w=w, h=h), data)
    assert out2["code"] == "ok" and out2["needs_review"] and any("numarası okunamadı" in f for f in out2["flags"])
    call("POST", f"/api/exams/{eid}/papers/end", {"name": name})
    st, P = call("GET", f"/api/exams/{eid}/papers")
    assert len(P["rows"]) == 2 and not P["problems"] and P["files"][0]["status"] == "tamam" and P["summary"]["needs_review"] == 1
    st, d = call("GET", f"/api/exams/{eid}/papers/{out2['paper']}")
    assert [u["no"] for u in d["unmatched"]] == ["202600003", "202600001"]          # ada göre sıralı, eşleşen öğrenci listede yok
    st, d = call("PUT", f"/api/exams/{eid}/papers/{out2['paper']}", body={"student_no": "202600003"})
    assert d["paper"]["name"] == "Çağla Öz" and not d["paper"]["needs_review"] and [u["no"] for u in d["unmatched"]] == ["202600001"]


# ------------------------------------------------------------------ köşe kodları: yeni (dördü aynı) ve eski (köşeye özel)

def test_uniform_corner_codes_any_rotation_and_legacy_forms():
    ex = synth.demo_exam(25)
    ex["booklets"] = 4
    spec, lay = M.form_spec(ex), L.Layout(M.form_spec(ex))
    rng = np.random.default_rng(3)
    new = synth.render_form(ex)                                               # yeni formlar: dört köşede aynı kod
    old = next(pdfio.render_pdf_pages(formpdf.build_form_pdf(ex, style={"legacy_markers": True}), dpi=200))
    assert np.abs(new.astype(int) - old.astype(int)).mean() > 0.01            # köşeler gerçekten farklı basılıyor
    # dört köşedeki kod aynı görüntü
    s = int(L.MARKER_SIZE * 200 / 25.4)
    tiles = []
    for i in range(4):
        x, y = L.marker_origin(i)
        px, py = int(round(x * 200 / 25.4)), int(round(y * 200 / 25.4))
        tile = cv2.cvtColor(new[py:py + s, px:px + s], cv2.COLOR_BGR2GRAY)
        tiles.append((cv2.resize(tile, (6, 6), interpolation=cv2.INTER_AREA) > 128).astype(int).tolist())
    assert tiles[0] == L.MARKER_UNIFORM and all(t == tiles[0] for t in tiles[1:])      # dört köşede aynı desen
    for blank, label in ((new, "yeni"), (old, "eski")):
        for k in range(4):                                                    # düz, yan, ters, öbür yan
            ans = synth.random_answers(spec, rng, blank=0.1)
            no = synth.random_no(9, rng)
            img = synth.scan_distort(synth.fill_sheet(blank, lay, 200, ans, no, rng, booklet="ABCD"[k]), rng)
            img = np.ascontiguousarray(np.rot90(img, k))
            res = omr.read_page(img, spec)
            assert res.ok and res.answers == ans and res.student_no == no and res.booklet == "ABCD"[k], (label, k, res.code, res.error)
    # bir köşe kapalıyken (üç kod) de köşeler doğru bulunur
    img = synth.fill_sheet(new, lay, 200, synth.random_answers(spec, rng), "123456789", rng, booklet="C")
    x, y = L.marker_origin(2)
    px, py = int(x * 200 / 25.4), int(y * 200 / 25.4)
    img[py - 10:py + s + 10, px - 10:px + s + 10] = 255
    found = omr.detect_markers(cv2.cvtColor(np.ascontiguousarray(np.rot90(img, 2)), cv2.COLOR_BGR2GRAY))
    assert sorted(found) == [0, 1, 3]
    assert omr.read_page(np.ascontiguousarray(np.rot90(img, 2)), spec).booklet == "C"


# ------------------------------------------------------------------ kitapçık kutusu: A–D + hazır işaretli T, alt yazı

def _ink(img, x_mm, y_mm, r_mm, dpi=200):
    """Yuvarlağın iç bölümündeki koyuluk (0 beyaz … 1 siyah)."""
    k = dpi / 25.4
    r = int(r_mm * k * 0.7)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)[int(y_mm * k) - r:int(y_mm * k) + r + 1, int(x_mm * k) - r:int(x_mm * k) + r + 1]
    return 1.0 - float(g.mean()) / 255.0


def test_booklet_box_single_T_and_crossed_types(tmp_path):
    """Tek kitapçıkta T hazır işaretli, A–D çarpılı basılır; çok kitapçıkta yalnızca o sınavın türleri basılır (T yoktur)."""
    one = synth.demo_exam(20)
    four = dict(synth.demo_exam(20), booklets=4)
    two = dict(synth.demo_exam(20), booklets=2)
    lay1, lay4, lay2 = (L.Layout(M.form_spec(e)) for e in (one, four, two))
    assert L.BK_SLOTS == "ABCDT" and lay1.booklet_bubbles == [] and len(lay1.booklet_slots) == 5
    assert lay4.booklet_bubbles == lay4.booklet_slots[:4] and lay2.booklet_bubbles == lay2.booklet_slots[:2]
    bx, _by, bw, _bh = lay4.booklet_box
    assert [round(x - bx, 3) for x, _ in lay4.booklet_bubbles] == [16.2, 22.6, 29.0, 35.4] and round(bw, 3) == 40.0
    assert round(lay1.booklet_box[2], 3) == 46.4 and lay4.class_w == 22.0
    name_x, _ny, name_w, _nh = lay4.name_box
    for lay in (lay1, lay4):                       # imza kutusu sınıf kutusundan geniştir
        kx, _ky, kw, _kh = lay.booklet_box
        assert name_x + name_w - (kx + kw + 2.0) > 2 * lay.class_w

    img1, img4, img2 = (synth.render_form(e) for e in (one, four, two))
    t1 = [_ink(img1, x, y, L.BK_R) for x, y in lay1.booklet_slots]
    assert t1[4] > 0.6 and all(0.08 < v < 0.45 for v in t1[:4])                   # T dolu (beyaz harfli), A–D çarpılı
    t4 = [_ink(img4, x, y, L.BK_R) for x, y in lay4.booklet_bubbles]
    assert max(t4) < min(t1[:4])                                                  # A–D açık, çarpısız
    assert round(lay2.booklet_box[2], 3) == 27.2 and lay2.booklet_slots[:2] == lay4.booklet_slots[:2]   # kutu, basılan yuvarlak kadar
    k = 200 / 25.4
    for cx, cy in lay4.booklet_slots[3:]:                                         # iki kitapçıkta D ve T basılmaz: yerleri (imza kutusunun içi) boş
        gap = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)[int((cy - 1.2) * k):int((cy + 1.2) * k), int((cx - 1.2) * k):int((cx + 1.2) * k)]
        assert gap.min() > 200
    for cx, cy in lay4.booklet_slots[4:]:                                         # dört kitapçıkta T basılmaz
        gap = cv2.cvtColor(img4, cv2.COLOR_BGR2GRAY)[int((cy - 1.2) * k):int((cy + 1.2) * k), int((cx + 0.8) * k):int((cx + 3.2) * k)]
        assert gap.min() > 200

    rng = np.random.default_rng(21)
    spec1 = M.form_spec(one)
    ans = synth.random_answers(spec1, rng, blank=0.0)
    res = omr.read_page(synth.photo_distort(synth.fill_sheet(img1, lay1, 200, ans, "202612345", rng), rng), spec1)
    assert res.ok and res.answers == ans and res.student_no == "202612345" and res.booklet == "" and res.booklet_status == ""
    spec2 = M.form_spec(two)
    ans2 = synth.random_answers(spec2, rng, blank=0.0)
    res2 = omr.read_page(synth.scan_distort(synth.fill_sheet(img2, lay2, 200, ans2, "202612346", rng, booklet="B"), rng), spec2)
    assert res2.ok and res2.answers == ans2 and res2.booklet == "B" and res2.booklet_status == "ok"


def test_forms_printed_with_previous_layout_still_read(tmp_path):
    """1.3.0–1.4.x ile basılmış çok kitapçıklı formlar (sınıf kutusu geniş, yuvarlaklar sağda) şeritten tanınıp okunur."""
    one = synth.demo_exam(20)
    s1 = M.form_spec(one)
    assert s1.rev == L.FORM_REV == 2 and dataclasses.replace(s1, rev=1).code_hash() == s1.code_hash()   # tek kitapçıkta şerit aynı
    rng = np.random.default_rng(33)
    for n, bk in ((4, "D"), (2, "A"), (3, "B")):
        ex = dict(synth.demo_exam(20), booklets=n)
        spec = M.form_spec(ex)
        old = dataclasses.replace(spec, rev=1)
        assert old.code_hash() != spec.code_hash()
        lay_old, lay_new = L.Layout(old), L.Layout(spec)
        bx = lay_old.booklet_box[0]
        assert round(bx - lay_old.panel_x, 3) == 32.0 and [round(x - bx, 3) for x, _ in lay_old.booklet_bubbles] == [18.2, 24.6, 31.0, 37.4][:n]
        shift = lay_old.booklet_bubbles[0][0] - lay_new.booklet_bubbles[0][0]
        assert abs(shift / L.BK_PITCH - round(shift / L.BK_PITCH)) > 0.3          # yeni yerler eski yuvarlakların üstüne denk gelmez
        ans = synth.random_answers(spec, rng, blank=0.0)
        sheet = synth.fill_sheet(synth.render_form(ex, rev=1), lay_old, 200, ans, "202600077", rng, booklet=bk)
        for img in (synth.scan_distort(sheet, rng), synth.photo_distort(sheet, rng)):
            res = omr.read_page(img, spec)                                       # sınav tanımı yeni düzende; kâğıt eski düzende
            assert res.ok and res.answers == ans and res.student_no == "202600077" and res.booklet == bk and res.booklet_status == "ok"
        new_sheet = synth.scan_distort(synth.fill_sheet(synth.render_form(ex), lay_new, 200, ans, "202600078", rng, booklet=bk), rng)
        res = omr.read_page(new_sheet, spec)
        assert res.ok and res.booklet == bk and res.answers == ans
    # başka düzenden (ör. soru türleri farklı) bir form yine reddedilir
    other = dict(synth.demo_exam(20, n_tf=3), booklets=4)
    spec4 = M.form_spec(dict(synth.demo_exam(20), booklets=4))
    res = omr.read_page(synth.render_form(other), spec4)
    assert not res.ok and res.code == "mismatch"


def test_form_footer_and_class_label_from_settings(tmp_path):
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data)

    st, cur = call("GET", "/api/settings")
    assert cur["settings"]["form"]["footer"] == "" and cur["settings"]["form"]["class_label"] == ""
    form = dict(cur["settings"]["form"], footer="  Hepinize   başarılar. ", class_label="ŞUBE / GRUP" + "x" * 40)
    st, saved = call("PUT", "/api/settings", body={"form": form})
    assert st == 200 and saved["settings"]["form"]["footer"] == "Hepinize başarılar." and len(saved["settings"]["form"]["class_label"]) == 24

    seen = []
    orig = formpdf.Pen.text

    def spy(self, x, y, s, **kw):
        seen.append(str(s))
        return orig(self, x, y, s, **kw)

    formpdf.Pen.text = spy
    try:
        ex = synth.demo_exam(20)
        formpdf.build_form_pdf(ex, L.KIND_STUDENT)
        assert formpdf.FOOTER_TEXT in seen and formpdf.CLASS_LABEL in seen and not any("Sınav Değerlendirme" in s for s in seen)
        seen.clear()
        formpdf.build_form_pdf(ex, L.KIND_STUDENT, style={"footer": "Hepinize başarılar.", "class_label": "ŞUBE"})
        assert "Hepinize başarılar." in seen and "ŞUBE" in seen and formpdf.FOOTER_TEXT not in seen
        seen.clear()
        formpdf.build_form_pdf(ex, L.KIND_KEY)
        assert formpdf.FOOTER_TEXT not in seen and any(s.startswith("Sınav Değerlendirme") for s in seen)
    finally:
        formpdf.Pen.text = orig


# ------------------------------------------------------------------ aynı kâğıdın ikinci kez okutulması

def test_same_paper_read_twice_is_not_saved_again(tmp_path):
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)
    store = app.store

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data)

    st, created = call("POST", "/api/exams", body={"info": {"ders_kodu": "TKR1"}, "n_questions": 20})
    eid, ex = created["id"], created["exam"]
    spec, lay = M.form_spec(ex), L.Layout(M.form_spec(ex))
    rng = np.random.default_rng(5)
    call("PUT", f"/api/exams/{eid}", body={"key": synth.random_answers(spec, rng, blank=0.0)})
    blank = synth.render_form(ex)
    ans1, ans2 = synth.random_answers(spec, rng, blank=0.0), synth.random_answers(spec, rng, blank=0.0)
    assert ans1 != ans2
    s1 = synth.fill_sheet(blank, lay, 200, ans1, "202600011", rng)
    s2 = synth.fill_sheet(blank, lay, 200, ans2, "202600012", rng)

    def send(name, sheets, total=None):                       # telefonun / taramanın gönderdiği gibi: dosya aç, sayfa sayfa oku
        fn = call("POST", f"/api/exams/{eid}/papers/begin", {"name": name, "pages": len(sheets)})[1]["name"]
        outs = []
        for i, sh in enumerate(sheets):
            data, w, h = _rgba(sh)
            outs.append(call("POST", f"/api/exams/{eid}/papers/page", {"name": fn, "page": i + 1, "total": len(sheets), "w": w, "h": h}, data)[1])
        return fn, outs

    f1, o1 = send("tarama.pdf", [synth.scan_distort(s1, rng), synth.scan_distort(s2, rng)])
    assert [o["code"] for o in o1] == ["ok", "ok"] and not any(o["same_no"] for o in o1)

    # aynı iki kâğıt başka bir dosyada (yeniden tarama, fotoğraf) bir daha gelir: kaydedilmez, dosyada sayılır
    f2, o2 = send("tarama yeniden.pdf", [synth.photo_distort(s1, rng), synth.scan_distort(s2, rng)])
    assert [o["code"] for o in o2] == ["duplicate", "duplicate"] and o2[0]["student_no"] == "202600011"
    st, pg = call("GET", f"/api/exams/{eid}/papers")
    files = {f["name"]: f for f in pg["files"]}
    assert len(pg["rows"]) == 2 and files[f2]["dup"] == 2 and files[f2]["read"] == 0 and files[f2]["status"] == "tamam"
    assert files[f1].get("dup", 0) == 0 and not any(r["needs_review"] for r in pg["rows"])

    # aynı numara, farklı işaretler: hangisinin doğru olduğu bilinemez; ikisi de kalır ve kontrol ister
    s1b = synth.fill_sheet(blank, lay, 200, ans2, "202600011", rng)
    f3, o3 = send("başka.jpg", [synth.scan_distort(s1b, rng)])
    assert o3[0]["code"] == "ok" and o3[0]["same_no"] is True
    st, pg = call("GET", f"/api/exams/{eid}/papers")
    same = [r for r in pg["rows"] if r["student_no"] == "202600011"]
    assert len(pg["rows"]) == 3 and len(same) == 2 and all("Aynı numara birden fazla kâğıtta" in r["flags"] and r["needs_review"] for r in same)

    # numarası kodlanmamış iki kâğıdın işaretleri aynı olabilir: dosya yüklemede ikisi de kaydedilir
    n1 = synth.fill_sheet(blank, lay, 200, ans1, "", rng)
    f4, o4 = send("numarasız.pdf", [synth.scan_distort(n1, rng), synth.scan_distort(n1, rng)])
    assert [o["code"] for o in o4] == ["ok", "ok"]
    assert len(call("GET", f"/api/exams/{eid}/papers")[1]["rows"]) == 5

    # bilgisayar yolu (yüklenen dosyayı arka plandaki okuyucu açar): aynı kâğıt yine kaydedilmez
    from sinavdeg.store import Reader
    ok, buf = cv2.imencode(".png", synth.scan_distort(s2, rng))
    fn = store.add_upload(eid, "masaüstü.png", buf.tobytes())
    Reader(store).read_file(eid, fn)
    st, pg = call("GET", f"/api/exams/{eid}/papers")
    files = {f["name"]: f for f in pg["files"]}
    assert len(pg["rows"]) == 5 and files[fn]["dup"] == 1 and files[fn]["read"] == 0 and files[fn]["status"] == "tamam"
    store.remove_file(eid, f1)                                # ilk dosya silinirse kâğıt yeniden okutulabilir
    Reader(store).read_file(eid, fn)
    st, pg = call("GET", f"/api/exams/{eid}/papers")
    files = {f["name"]: f for f in pg["files"]}
    assert files[fn]["dup"] == 0 and files[fn]["read"] == 1 and sum(1 for r in pg["rows"] if r["student_no"] == "202600012") == 1


# ------------------------------------------------------------------ köşe kodları: sade kodlar, simgeler, köşe başına seçim

def _sheet_with(ex, style, rng, booklet=""):
    spec = M.form_spec(ex)
    lay = L.Layout(spec)
    ans = synth.random_answers(spec, rng, blank=0.0)
    kw = {"booklet": booklet} if booklet else {}
    return spec, ans, synth.fill_sheet(synth.render_form(ex, style=style), lay, 200, ans, "202612345", rng, **kw)


def test_marker_library_is_consistent():
    from sinavdeg import markers as MK, symbols as SY
    d = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    for n in range(50):                                   # sade kod tablosu OpenCV sözlüğüyle aynı
        want = (d.generateImageMarker(n, 6, borderBits=1) > 127).astype(int).tolist()
        got = MK.cells(f"kare-{n}") if n in MK.LEGACY_IDS else [[0] * 6] + [[0] + r + [0] for r in MK.plain_bits(n)] + [[0] * 6]
        assert got == want, n
    assert MK.cells(MK.DEFAULT) == L.MARKER_UNIFORM and MK.normalize("kare-2") == MK.DEFAULT == MK.normalize("yok")
    assert MK.normalize_set("simge-kep") == ["simge-kep"] * 4
    assert MK.normalize_set(["simge-kep", "kare-7", "x", "simge-u2605"]) == ["simge-kep", "kare-7", MK.DEFAULT, "simge-u2605"]
    keys = [s["key"] for s in SY.SYMBOLS]
    groups = dict(SY.GROUPS)
    assert len(keys) == len(set(keys)) >= 250 and SY.SIZE == 20
    assert all(len(s["bits"]) == 16 and all(len(r) == 16 for r in s["bits"]) and s["group"] in groups for s in SY.SYMBOLS)
    assert all(len(MK.cells("simge-" + k)) == 20 for k in keys[:5])
    for k in ("ayyildiz", "bayrak-tr", "anitkabir", "1881", "1923", "ata", "kep", "gulen", "u0041", "u262f"):
        assert k in SY.INDEX, k
    # sınav kâğıdına yakışmayanlar ve altı köşeli yıldızlar kütüphanede yok
    for cp in (0x2721, 0x2736, 0x2620, 0x2622, 0x2623, 0x262A, 0x262D, 0x2626, 0x271D, 0x2660, 0x2663, 0x2680, 0x2694, 0x2648):
        assert f"u{cp:04x}" not in SY.INDEX, hex(cp)
    lib = MK.library()
    assert [g for g, _t in lib["groups"]][0] == "turkiye" and lib["groups"][-1][0] == "sade"
    assert len(lib["items"]) == len(MK.choices()) == len(keys) + 45 and lib["default"] == MK.DEFAULT
    assert MK.normalize("kare-17") == MK.DEFAULT and "kare-17" not in {i["key"] for i in lib["items"]}      # yalın desen: kullanılmaz
    it = {i["key"]: i for i in lib["items"]}
    assert it["kare-39"]["n"] == 4 and it["kare-39"]["frame"] == 1 and len(it["kare-39"]["bits"]) == 4
    assert it["simge-kep"]["n"] == 16 and it["simge-kep"]["frame"] == 2 and len(it["simge-kep"]["bits"]) == 64


def test_symbol_corner_codes_read_in_any_rotation():
    """Sade, simgeli (ters dönünce aynı görünenler dahil) ve köşe başına ayrı kodlu formlar her yönde okunur."""
    ex = dict(synth.demo_exam(20), booklets=2)
    rng = np.random.default_rng(41)
    styles = [{"marker": k} for k in ("simge-ayyildiz", "simge-kep", "simge-u0041", "simge-u0038", "simge-u25cf", "simge-u2192",
                                      "simge-u2605", "simge-gulen", "simge-u221e", "simge-1923", "kare-7")]
    styles += [{"markers": ["simge-ayyildiz", "simge-anitkabir", "simge-1923", "kare-7"]},
               {"markers": ["simge-u25cf", "simge-u25a0", "simge-u271a", "simge-u25c6"]},      # dördü de simetrik
               {"markers": ["kare-7", "kare-12", "kare-30", "kare-44"]}]
    n = 0
    for style in styles:
        spec, ans, sheet = _sheet_with(ex, style, rng, booklet="B")
        for k in range(4):
            img = synth.photo_distort(sheet, rng) if (n + k) % 2 else synth.scan_distort(sheet, rng)
            res = omr.read_page(np.rot90(img, k).copy(), spec)
            assert res.ok and res.answers == ans and res.student_no == "202612345" and res.booklet == "B", (style, k, res.error)
            assert res.markers == 4 and res.strip is not None
        n += 1


def test_symbol_codes_need_the_strip_but_plain_codes_do_not():
    """Simgeli kodda yön alttaki şeritle doğrulanır: şerit okunamıyorsa sayfa okunmaz.  Sade kodda uyarıyla okunur."""
    ex = synth.demo_exam(20)
    rng = np.random.default_rng(42)
    k = 200 / 25.4
    y0, y1 = int((L.STRIP_Y - 1.0) * k), int((L.STRIP_Y + L.STRIP_H + 1.0) * k)
    x0, x1 = int((L.STRIP_X - 2.0) * k), int((L.STRIP_X + L.STRIP_BITS * L.STRIP_CELL + 2.0) * k)
    for key in ("simge-kep", "simge-u25cf"):
        spec, ans, sheet = _sheet_with(ex, {"marker": key}, rng)
        sheet[y0:y1, x0:x1] = 255                                    # şerit silinmiş
        for rot in (0, 2):
            res = omr.read_page(np.rot90(synth.scan_distort(sheet, rng), rot).copy(), spec)
            assert not res.ok and res.code == "no_form" and "kod şeridi okunamadı" in res.error, (key, rot)
    spec, ans, sheet = _sheet_with(ex, None, rng)
    sheet[y0:y1, x0:x1] = 255
    res = omr.read_page(synth.scan_distort(sheet, rng), spec)
    assert res.ok and res.answers == ans and any("Form kodu okunamadı" in w for w in res.warnings)


def test_marker_choice_in_settings_help_and_about(tmp_path):
    import sinavdeg
    from sinavdeg import markers as MK
    app = server.App(Store(str(tmp_path / "veri")), threaded=False)

    def call(method, path, query=None, body=b""):
        status, ctype, data, name = app.dispatch(method, path, query or {}, body if isinstance(body, bytes) else json.dumps(body).encode())
        return status, (json.loads(data) if ctype.startswith("application/json") else data), name

    st, info, _n = call("GET", "/api/app")
    assert info["about"] == sinavdeg.ABOUT == "Bu program, Hüseyin ÖZER tarafından Claude (yapay zekâ modeli) kullanılarak hazırlanmıştır."
    assert info["help"] is True
    st, pdf, name = call("GET", "/api/help.pdf")
    assert st == 200 and pdf[:5] == b"%PDF-" and name == sinavdeg.GUIDE_NAME and len(pdf) > 200_000

    st, lib, _n = call("GET", "/api/markers")
    assert st == 200 and len(lib["items"]) == len(MK.choices())
    st, cur, _n = call("GET", "/api/settings")
    assert cur["settings"]["form"]["markers"] == [MK.DEFAULT] * 4
    four = ["simge-ayyildiz", "simge-anitkabir", "bilinmeyen", "simge-u2605"]
    st, saved, _n = call("PUT", "/api/settings", body={"form": dict(cur["settings"]["form"], markers=four)})
    assert st == 200 and saved["settings"]["form"]["markers"] == four[:2] + [MK.DEFAULT, "simge-u2605"]

    # örnek form seçilen kodlarla basılır; kamera yoklaması küçük karede de dört köşeyi bulur
    st, created, _n = call("POST", "/api/exams", body={"info": {"ders_kodu": "KOD1"}, "n_questions": 20})
    eid, ex = created["id"], created["exam"]
    st, pdf, _n = call("GET", f"/api/exams/{eid}/form.pdf", {"kind": "student"})
    page = next(pdfio.render_pdf_pages(pdf, dpi=200))
    hyps = omr.detect_page(cv2.cvtColor(page, cv2.COLOR_BGR2GRAY))
    assert hyps and len(hyps[0][0]) == 4 and hyps[0][1] is False             # simge var: yön şeritle doğrulanacak
    spec, lay = M.form_spec(ex), L.Layout(M.form_spec(ex))
    rng = np.random.default_rng(8)
    ans = synth.random_answers(spec, rng, blank=0.0)
    res = omr.read_page(np.rot90(synth.photo_distort(synth.fill_sheet(page, lay, 200, ans, "202600001", rng), rng), 2).copy(), spec)
    assert res.ok and res.answers == ans
    frame = np.full((720, 1280, 3), (70, 95, 120), np.uint8)
    rot = cv2.rotate(page, cv2.ROTATE_90_CLOCKWISE)
    kk = (720 * 0.93) / rot.shape[0]
    small = cv2.resize(rot, None, fx=kk, fy=kk, interpolation=cv2.INTER_AREA)
    yy, xx = (720 - small.shape[0]) // 2, (1280 - small.shape[1]) // 2
    frame[yy:yy + small.shape[0], xx:xx + small.shape[1]] = small
    data, w, h = _rgba(cv2.resize(frame, (640, 360), interpolation=cv2.INTER_AREA))
    st, pr, _n = call("POST", "/api/camera/probe", {"w": w, "h": h}, data)
    assert st == 200 and pr["markers"] == 4 and pr["span"] > 0


def test_tanim_bilgileri_ayarlarda_tutulur(tmp_path):
    """Sınav bilgilerindeki birim, unvan gibi alanlar Ayarlar'a yazılır; başka bir cihazda (boş depoda)
    aynı ayarlarla açılan yeni sınav bu bilgilerle başlar.  Ayarlar ekranından kaydetmek bunları silmez."""
    from sinavdeg import server, settings as ST
    from sinavdeg.store import Store

    def caller(root):
        app = server.App(Store(str(root)), threaded=False)

        def call(method, path, body=None):
            data = b"" if body is None else json.dumps(body).encode()
            status, ctype, out, _ = app.dispatch(method, path, {}, data)
            assert status < 400, out
            return json.loads(out)
        return call

    a = caller(tmp_path / "telefon")
    eid = a("POST", "/api/exams", {"info": {"ders_kodu": "BNK101"}, "n_questions": 10})["id"]
    a("PUT", f"/api/exams/{eid}", {"info": {"birim": "Örnek MYO", "unvan": "Öğr. Gör.", "ogretim_elemani": "Deniz Örnek",
                                            "ders_adi": "Bankacılığa Giriş"}})
    st = a("GET", "/api/settings")["settings"]
    assert {k: st["tanim"].get(k) for k in ("birim", "unvan", "ogretim_elemani")} == \
        {"birim": "Örnek MYO", "unvan": "Öğr. Gör.", "ogretim_elemani": "Deniz Örnek"}
    st["pass_mark"] = 55
    assert a("PUT", "/api/settings", {k: v for k, v in st.items() if k != "tanim"})["settings"]["tanim"]["unvan"] == "Öğr. Gör."

    b = caller(tmp_path / "bilgisayar")                    # başka cihaz: sınav yok, ayarlar eşitlenmiş
    b("PUT", "/api/settings", a("GET", "/api/settings")["settings"])
    info = b("POST", "/api/exams", {"info": {"ders_kodu": "BNK102"}, "n_questions": 10})["exam"]["info"]
    assert info["birim"] == "Örnek MYO" and info["ogretim_elemani"] == "Deniz Örnek" and info["unvan"] == "Öğr. Gör."
    assert "ders_adi" not in ST.clean_tanim(info)
