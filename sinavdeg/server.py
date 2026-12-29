"""Yerel arayüz sunucusu: yalnızca bu bilgisayardan (127.0.0.1) erişilir."""
from __future__ import annotations

import datetime as _dt
import json
import mimetypes
import os
import shutil
import re
import secrets
import socket
import sys
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

import cv2

from . import ABOUT, APP_NAME, GUIDE_FILE, GUIDE_NAME, __version__
import zipfile

from . import excel, formpdf, grades, grading as G, importers, layout as L, markers as MK, model as M, omr, paths, pdfio, reports, roster
from . import settings as ST
import numpy as np

from .store import (Conflict, InlineReader, NotFound, Reader, Store, key_from_image, key_image_name, read_key_file,
                    safe_name)

MAX_BODY = 400 * 1024 * 1024


class HttpError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def open_path(path: str) -> bool:
    """Dosyayı ya da klasörü varsayılan programla açar (yalnızca Windows)."""
    if os.environ.get("SINAVDEG_NO_OPEN"):
        return False
    try:
        if os.name == "nt":
            os.startfile(path)  # type: ignore[attr-defined]
            return True
    except OSError:
        return False
    return False


class Req:
    """Taşıma katmanından bağımsız istek: tarayıcı içi sürüm sunucuyu ağ olmadan bununla çağırır."""

    def __init__(self, query: dict | None = None, body: bytes = b""):
        self._query = query or {}
        self._b = bytes(body or b"")

    def q(self, name: str, default: str = "") -> str:
        v = self._query.get(name)
        if isinstance(v, (list, tuple)):
            v = v[0] if v else None
        return default if v is None else str(v)

    def length(self) -> int:
        return len(self._b)

    def body(self) -> bytes:
        return self._b

    def json(self) -> dict:
        if not self._b:
            return {}
        try:
            data = json.loads(self._b.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            raise HttpError(400, "Geçersiz istek.")
        if not isinstance(data, dict):
            raise HttpError(400, "Geçersiz istek.")
        return data


def rgba_to_bgr(body: bytes, w: int, h: int) -> np.ndarray:
    """Tarayıcının çözdüğü ham görüntüyü (RGBA) OpenCV görüntüsüne çevirir."""
    if w <= 0 or h <= 0 or w * h > 40_000_000 or len(body) != w * h * 4:
        raise HttpError(400, "Görüntü verisi boyutlarıyla uyuşmuyor.")
    arr = np.frombuffer(body, dtype=np.uint8).reshape(h, w, 4)
    return cv2.cvtColor(arr, cv2.COLOR_RGBA2BGR)


class App:
    def __init__(self, store: Store, token: str | None = None, threaded: bool = True):
        self.store = store
        self.web = not threaded          # tarayıcı içi sürüm: iş parçacığı yok, dosyalar sayfa sayfa gelir
        self.reader = Reader(store) if threaded else InlineReader(store)
        self.token = token or secrets.token_urlsafe(18)
        self.last_ping = 0.0
        self.bye_at = 0.0
        self.started = time.time()
        self.routes = []
        r = self.route
        r("GET", r"/api/ping", self.ping)
        r("POST", r"/api/bye", self.bye)
        r("GET", r"/api/app", self.app_info)
        r("GET", r"/api/help\.pdf", self.help_pdf)
        r("GET", r"/api/markers", self.markers)
        r("GET", r"/api/exams", self.exams_list)
        r("POST", r"/api/exams", self.exams_create)
        r("GET", r"/api/exams/(?P<eid>[^/]+)", self.exam_get)
        r("PUT", r"/api/exams/(?P<eid>[^/]+)", self.exam_put)
        r("DELETE", r"/api/exams/(?P<eid>[^/]+)", self.exam_delete)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/copy", self.exam_copy)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/form\.pdf", self.form_pdf)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/form\.png", self.form_png)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/form/save", self.form_save)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/key/upload", self.key_upload)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/key\.jpg", self.key_image)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/scores/upload", self.scores_upload)
        r("PUT", r"/api/exams/(?P<eid>[^/]+)/scores", self.scores_put)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/roster/upload", self.roster_upload)
        r("PUT", r"/api/exams/(?P<eid>[^/]+)/roster", self.roster_put)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/papers/upload", self.papers_upload)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/papers/begin", self.papers_begin)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/images/export", self.images_export)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/images\.zip", self.images_zip)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/papers/page", self.papers_page)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/papers/end", self.papers_end)
        r("POST", r"/api/camera/probe", self.camera_probe)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/key/page", self.key_page)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/reference", self.reference_get)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/reference", self.reference_post)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/reference\.pdf", self.reference_pdf)
        r("GET", r"/api/backup/download", self.backup_download)
        r("POST", r"/api/backup/restore", self.backup_restore)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/papers", self.papers_list)
        r("DELETE", r"/api/exams/(?P<eid>[^/]+)/papers", self.papers_clear)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/papers/(?P<pid>[A-Za-z0-9]+)", self.paper_get)
        r("PUT", r"/api/exams/(?P<eid>[^/]+)/papers/(?P<pid>[A-Za-z0-9]+)", self.paper_put)
        r("DELETE", r"/api/exams/(?P<eid>[^/]+)/papers/(?P<pid>[A-Za-z0-9]+)", self.paper_delete)
        r("DELETE", r"/api/exams/(?P<eid>[^/]+)/files", self.file_delete)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/files/reread", self.file_reread)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/page/(?P<name>[A-Za-z0-9_]+\.jpg)", self.page_image)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/export", self.export)
        r("GET", r"/api/exams/(?P<eid>[^/]+)/download", self.download)
        r("POST", r"/api/exams/(?P<eid>[^/]+)/open", self.open_item)
        r("GET", r"/api/settings", self.settings_get)
        r("PUT", r"/api/settings", self.settings_put)
        r("POST", r"/api/settings/reset", self.settings_reset)
        r("POST", r"/api/settings/logo", self.logo_post)
        r("DELETE", r"/api/settings/logo", self.logo_delete)
        r("GET", r"/api/settings/logo\.jpg", self.logo_get)
        r("GET", r"/api/settings/form\.pdf", self.settings_form_pdf)
        r("POST", r"/api/backup", self.backup)
        r("GET", r"/api/grades", self.grades_list)
        r("GET", r"/api/grades/course", self.grades_course)
        r("PUT", r"/api/grades/course/weights", self.grades_weights)
        r("PUT", r"/api/grades/course/absent", self.grades_absent)
        r("POST", r"/api/grades/course/export", self.grades_course_export)
        r("GET", r"/api/grades/students", self.grades_students)
        r("GET", r"/api/grades/student", self.grades_student)
        r("POST", r"/api/grades/student/export", self.grades_student_export)
        r("GET", r"/api/reports", self.reports_get)
        r("POST", r"/api/reports/export", self.reports_export)
        r("GET", r"/api/reports/download", self.reports_download)
        r("POST", r"/api/reports/open", self.reports_open)

    def route(self, method: str, pattern: str, fn) -> None:
        self.routes.append((method, re.compile("^" + pattern + "$"), fn))

    def dispatch(self, method: str, path: str, query: dict | None = None, body: bytes = b"") -> tuple:
        """Bir isteği ağ olmadan işler.  Dönen değer: (durum, içerik türü, baytlar, dosya adı)."""
        rq = Req(query, body)
        try:
            for m_, rx, fn in self.routes:
                if m_ != method:
                    continue
                m = rx.match(path)
                if m:
                    out = fn(rq, **m.groupdict())
                    if isinstance(out, Raw):
                        return 200, out.ctype, out.data, out.filename or ""
                    return 200, "application/json", json.dumps(out, ensure_ascii=False).encode("utf-8"), ""
            raise HttpError(404, "Bulunamadı.")
        except HttpError as e:
            status, message = e.status, e.message
        except NotFound as e:
            status, message = 404, str(e)
        except Conflict as e:
            status, message = 409, str(e)
        except ValueError as e:
            status, message = 400, str(e)
        except Exception as e:
            traceback.print_exc()
            status, message = 500, f"Beklenmeyen hata: {e}"
        return status, "application/json", json.dumps({"error": message}, ensure_ascii=False).encode("utf-8"), ""

    # ------------------------------------------------------------ genel
    def ping(self, rq):
        self.last_ping = time.time()
        self.bye_at = 0.0
        return {"ok": True}

    def bye(self, rq):
        self.bye_at = time.time()
        return {"ok": True}

    def app_info(self, rq):
        return {"name": APP_NAME, "version": __version__, "data_root": self.store.root, "web": self.web,
                "can_open": os.name == "nt" and not os.environ.get("SINAVDEG_NO_OPEN"),
                "sinav_turleri": M.SINAV_TURLERI, "unvanlar": M.UNVANLAR, "info_fields": M.INFO_FIELDS,
                "max_id_digits": L.MAX_ID_DIGITS, "max_booklets": L.MAX_BOOKLETS,
                "about": ABOUT, "help": os.path.isfile(paths.asset_path(GUIDE_FILE))}

    def markers(self, rq):
        """Köşe kodu kütüphanesi (Ayarlar'daki seçim penceresi)."""
        return MK.library()

    def help_pdf(self, rq):
        """Kullanım kılavuzu (Yardım düğmesi)."""
        try:
            with open(paths.asset_path(GUIDE_FILE), "rb") as f:
                return Raw(f.read(), "application/pdf", GUIDE_NAME, inline=True)
        except OSError:
            raise HttpError(404, "Kullanım kılavuzu bu kurulumda bulunamadı.")

    # ------------------------------------------------------------ sınavlar
    def exams_list(self, rq):
        return {"exams": self.store.list_exams()}

    def exams_create(self, rq):
        body = rq.json()
        info = dict(body.get("info") or {})
        st = ST.load(self.store.root)
        # Birim, program, öğretim elemanı gibi değişmeyen bilgiler: önce Ayarlar'daki tanımlama bilgileri
        # (web sürümünde telefon ve bilgisayar hesabında ortaktır), yoksa son sınav.
        recent = self.store.list_exams()
        last = self.store.load(recent[0]["id"])["info"] if recent else {}
        tanim = st.get("tanim") or {}
        for k in ST.TANIM_KEYS:
            if not str(info.get(k) or "").strip():
                if tanim.get(k):
                    info[k] = tanim[k]
                elif last.get(k):
                    info[k] = last[k]
        if body.get("external"):
            eid, _ = self.store.create_exam(info=info, external=True)
            return self._exam_payload(eid)
        # hane ve kitapçık sayısı verilmediyse Ayarlar'daki değerler
        eid, _ = self.store.create_exam(info=info,
                                        n_questions=int(body.get("n_questions") or 20),
                                        n_options=int(body.get("n_options") or 5),
                                        id_digits=int(body.get("id_digits") or st.get("id_digits") or 9))
        booklets = int(body.get("booklets") or st.get("booklets") or 1)
        if booklets > 1:
            self.store.update_definition(eid, {"booklets": booklets})
        return self._exam_payload(eid)

    def exam_copy(self, rq, eid):
        ex = self.store.load(eid)
        if ex.get("external"):
            new_id, _ = self.store.create_exam(info=ex["info"], external=True)
            return self._exam_payload(new_id)
        base = {k: ex[k] for k in ("info", "n_options", "id_digits", "questions", "roster", "booklets") if k in ex}
        base["keys"] = {}
        base["key"] = [""] * len(ex["questions"])
        base["uid"] = base["created"] = base["updated"] = ""
        new_id, _ = self.store.create_exam(base=base)
        return self._exam_payload(new_id)

    def _exam_payload(self, eid: str) -> dict:
        ex = self.store.load(eid)
        spec = M.form_spec(ex)
        lay = L.Layout(spec)
        data = self.store.papers(eid)
        if ex.get("external"):
            data = {"papers": ex.get("scores", [])}
        return {
            "id": eid,
            "exam": ex,
            "external": bool(ex.get("external")),
            "title": M.exam_title(ex),
            "layout": lay.to_json(),
            "capacity": L.capacity(int(ex["n_options"]), M.types_string(ex)),
            "capacity_mc": L.capacity(int(ex["n_options"]), None),
            "total_points": M.total_points(ex),
            "key_problems": M.key_problems(ex),
            "has_key_image": os.path.isfile(self.store.page_path(eid, "anahtar.jpg")),
            "booklets": M.booklet_letters(ex),
            "key_images": {b: os.path.isfile(self.store.page_path(eid, key_image_name(b))) for b in M.booklet_letters(ex)},
            "n_papers": len(data["papers"]),
            "folder": self.store.exam_dir(eid),
        }

    def exam_get(self, rq, eid):
        return self._exam_payload(eid)

    def exam_put(self, rq, eid):
        body = rq.json()
        self.store.update_definition(eid, body)
        if isinstance(body.get("info"), dict):
            self._remember_tanim(self.store.load(eid)["info"])
        return self._exam_payload(eid)

    def _remember_tanim(self, info: dict) -> None:
        """Sınav bilgilerindeki tanımlama bilgilerini Ayarlar'a yazar; sonraki sınavlar bunlarla açılır."""
        new = ST.clean_tanim(info)
        if not new:
            return
        with self.store.lock:
            st = ST.load(self.store.root)
            merged = {**(st.get("tanim") or {}), **new}
            if merged != (st.get("tanim") or {}):
                st["tanim"] = merged
                ST.save(self.store.root, st)

    def exam_delete(self, rq, eid):
        self.store.delete_exam(eid)
        return {"ok": True}

    # ------------------------------------------------------------ formlar
    def _optical(self, eid: str) -> dict:
        ex = self.store.load(eid)
        if ex.get("external"):
            raise HttpError(400, "Bu sınavın notları Excel'den aktarılıyor; form, cevap anahtarı ve okuma adımları yok.")
        return ex

    def _logo_path(self, side: str) -> str:
        return os.path.join(self.store.root, "sablon", "logo-sag.jpg" if side == "sag" else "logo-sol.jpg")

    def _form_style(self) -> dict:
        """Ayarlar'daki form şablonu: başlık satırları, bilgi alanları, kurallar ve varsa logo dosyaları."""
        st = dict(ST.load(self.store.root).get("form") or {})
        for side, name in (("sol", "logo_left"), ("sag", "logo_right")):
            path = self._logo_path(side)
            st[name] = path if os.path.isfile(path) else None
        return st

    def _pdf(self, ex: dict, kind: int = L.KIND_STUDENT, **kw) -> bytes:
        return formpdf.build_form_pdf(ex, kind, style=self._form_style(), **kw)

    def _form(self, eid: str, kind: str, booklet: str = "") -> tuple[bytes, str]:
        ex = self._optical(eid)
        title = M.exam_title(ex)
        if not M.is_booklet(ex, booklet):
            booklet = ""
        if kind == "key":
            return self._pdf(ex, L.KIND_KEY), f"{title} - Cevap Anahtarı Şablonu.pdf"
        if kind == "filled-key":
            problems = M.key_problems(ex)
            if problems:
                raise HttpError(400, "Cevap anahtarı tamamlanmadan dolu anahtar basılamaz. " + " ".join(problems))
            marks = ["" if k == M.KEY_CANCEL else k for k in M.key_for(ex, booklet)]
            if M.booklet_letters(ex) and not booklet:
                booklet = "A"
            return (self._pdf(ex, L.KIND_KEY, marks=marks, booklet=booklet),
                    f"{title} - Cevap Anahtarı{' ' + booklet if booklet else ''}.pdf")
        if kind == "personal":
            if not ex.get("roster"):
                raise HttpError(400, "Kişiye özel form için önce sınıf listesini yükleyin.")
            d = int(ex["id_digits"])
            bad = [r["no"] for r in ex["roster"] if len(M.normalize_no(r.get("no"))) != d]
            if bad:
                raise HttpError(400, f"Sınıf listesindeki {len(bad)} numara {d} haneli değil (ör. {bad[0]}). "
                                     "Numara hane sayısını listeye göre ayarlayın.")
            return (self._pdf(ex, L.KIND_STUDENT, students=ex["roster"]),
                    f"{title} - Kişiye Özel Cevap Formları.pdf")
        return self._pdf(ex, L.KIND_STUDENT), f"{title} - Cevap Formu.pdf"

    def form_pdf(self, rq, eid):
        pdf, name = self._form(eid, rq.q("kind", "student"), rq.q("booklet", ""))
        return Raw(pdf, "application/pdf", name, inline=True)

    def form_png(self, rq, eid):
        kind = rq.q("kind", "student")
        pdf, _ = self._form(eid, kind if kind in ("student", "key") else "student")
        img = next(pdfio.render_pdf_pages(pdf, dpi=96))
        ok, buf = cv2.imencode(".png", img)
        return Raw(buf.tobytes(), "image/png")

    def form_save(self, rq, eid):
        pdf, name = self._form(eid, rq.q("kind", "student"), rq.q("booklet", ""))
        path = _write_out(self.store, eid, name, pdf)
        return {"name": os.path.basename(path), "path": path, "opened": open_path(path)}

    # ------------------------------------------------------------ cevap anahtarı
    def key_upload(self, rq, eid):
        name = rq.q("name", "anahtar.pdf")
        self._optical(eid)
        if os.path.splitext(name)[1].lower() in (".xlsx", ".xlsm", ".xls", ".csv", ".txt", ".tsv"):
            return self._key_from_table(eid, name, rq.body(), rq.q("booklet", ""))
        out = read_key_file(self.store, eid, name, rq.body(), rq.q("booklet", ""))
        if not out.get("ok"):
            raise HttpError(400, "Cevap anahtarı okunamadı. " + out.get("error", ""))
        out["exam"] = self._exam_payload(eid)
        return out

    def _key_from_table(self, eid: str, name: str, content: bytes, booklet: str = "") -> dict:
        """Cevap anahtarını Excel / CSV dosyasından alır (soru no, cevap, isteğe bağlı puan)."""
        with self.store.lock:
            ex = self.store.load(eid)
            spec = M.form_spec(ex)
            try:
                key, points, notes = importers.key_from_file(name, content, spec)
            except ValueError as e:
                raise HttpError(400, str(e))
            booklet = booklet if M.is_booklet(ex, booklet) else ("A" if M.booklet_letters(ex) else "")
            M.set_key(ex, booklet, key)
            if booklet:
                notes.append(f"Anahtar {booklet} kitapçığına kaydedildi.")
            for q, pts in points.items():
                ex["questions"][q]["points"] = float(pts)
            self.store.save(eid, ex)
        if points:
            notes.append(f"{len(points)} sorunun puanı da dosyadan alındı.")
        return {"ok": True, "page": 0, "key": key, "status": [], "notes": notes, "booklet": booklet,
                "empty": [q + 1 for q, k in enumerate(key) if not k], "exam": self._exam_payload(eid)}

    # ------------------------------------------------------------ dışarıdan not aktarma
    def _scores_result(self, eid: str, scores: list[dict], skipped: int, max_points: float) -> dict:
        if not scores:
            raise HttpError(400, "Öğrenci numarası ve puan bulunamadı. Tabloda numara ve puan sütunu olmalı.")
        self.store.set_scores(eid, scores, max_points)
        return {"count": len(scores), "skipped": skipped, "exam": self._exam_payload(eid)}

    def _max_points(self, value) -> float:
        try:
            v = float(str(value or 100).replace(",", "."))
        except ValueError:
            raise HttpError(400, "Tam not sayı olmalı.")
        if not (0 < v <= 1000):
            raise HttpError(400, "Tam not 0'dan büyük olmalı.")
        return v

    def scores_upload(self, rq, eid):
        max_points = self._max_points(rq.q("max", "100"))
        try:
            scores, skipped = importers.scores_from_file(rq.q("name", "notlar.xlsx"), rq.body(), max_points)
        except ValueError as e:
            raise HttpError(400, str(e))
        return self._scores_result(eid, scores, skipped, max_points)

    def scores_put(self, rq, eid):
        body = rq.json()
        max_points = self._max_points(body.get("max"))
        if "text" in body:
            try:
                scores, skipped = importers.scores_from_table(importers.table_from_text(body["text"]), max_points)
            except ValueError as e:
                raise HttpError(400, str(e))
        else:
            scores, skipped = list(body.get("scores") or []), 0
            if not scores:                      # yalnızca tam not değişti ya da liste temizlendi
                ex = self.store.load(eid)
                scores = ex.get("scores", []) if body.get("keep") else []
                if not scores:
                    self.store.set_scores(eid, [], max_points)
                    return {"count": 0, "skipped": 0, "exam": self._exam_payload(eid)}
        return self._scores_result(eid, scores, skipped, max_points)

    def key_image(self, rq, eid):
        return self._send_page(eid, key_image_name(rq.q("booklet", "")))

    # ------------------------------------------------------------ sınıf listesi
    def roster_upload(self, rq, eid):
        name = rq.q("name", "liste.xlsx")
        try:
            lst = roster.parse_file(name, rq.body())
        except ValueError as e:
            raise HttpError(400, str(e))
        except Exception as e:
            raise HttpError(400, f"Sınıf listesi okunamadı: {e}")
        if not lst:
            raise HttpError(400, "Dosyada öğrenci numarası bulunamadı. Bir sütunda numaralar, yanında ad soyad olmalı.")
        return self._set_roster(eid, lst)

    def roster_put(self, rq, eid):
        body = rq.json()
        if "text" in body:
            lst = roster.parse_text(body["text"])
            if body["text"].strip() and not lst:
                raise HttpError(400, "Metinde öğrenci numarası bulunamadı. Her satıra numara ve ad soyad yazın.")
        else:
            lst = [{"no": M.normalize_no(r.get("no")), "ad": str(r.get("ad") or "").strip()}
                   for r in body.get("roster", []) if M.normalize_no(r.get("no"))]
        return self._set_roster(eid, lst)

    def _set_roster(self, eid: str, lst: list[dict]) -> dict:
        with self.store.lock:
            ex = self.store.load(eid)
            ex["roster"] = lst
            self.store.save(eid, ex)
        lens = sorted({len(r["no"]) for r in lst})
        return {"roster": lst, "count": len(lst), "lengths": lens, "exam": self._exam_payload(eid)}

    # ------------------------------------------------------------ kâğıtlar
    def papers_upload(self, rq, eid):
        self._optical(eid)
        name = self.store.add_upload(eid, rq.q("name", "tarama.pdf"), rq.body())
        self.reader.enqueue(eid, name)
        return {"name": name}

    # ------------------------------------------------------------ kâğıt görüntüleri (öğrenci adıyla, düzenli)
    def _named_images(self, eid: str) -> list[tuple[str, str]]:
        """Okunan kâğıtların görüntüleri: (dosya yolu, “öğrenci no - adı soyadı.jpg”)."""
        _ex, rows, _data = self.store.rows(eid)
        out, used = [], set()
        for r in G.sort_rows(rows):
            src = self.store.page_path(eid, r["id"] + ".jpg")
            if not os.path.isfile(src):
                continue
            base = " - ".join(v for v in (r["student_no"] or "numarasız", r["name"]) if v)
            if r.get("booklet"):
                base += f" - {r['booklet']} kitapçığı"
            name, k = safe_name(base + ".jpg"), 2
            while name.lower() in used:
                name, k = safe_name(f"{base} ({k}).jpg"), k + 1
            used.add(name.lower())
            out.append((src, name))
        if not out:
            raise HttpError(400, "Henüz okunmuş kâğıt yok.")
        return out

    def images_export(self, rq, eid):
        """Kâğıt görüntülerini sınavın çıktı klasöründe “Kâğıt Görüntüleri” altına, öğrenci adıyla kaydeder."""
        items = self._named_images(eid)
        folder = os.path.join(self.store.sub(eid, "cikti"), "Kâğıt Görüntüleri")
        os.makedirs(folder, exist_ok=True)
        for old in os.listdir(folder):                 # önceki çıkarmadan kalanlar (numarası düzeltilmiş olabilir)
            if old.lower().endswith(".jpg"):
                try:
                    os.remove(os.path.join(folder, old))
                except OSError:
                    pass
        for src, name in items:
            shutil.copyfile(src, os.path.join(folder, name))
        return {"count": len(items), "path": folder, "opened": open_path(folder)}

    def images_zip(self, rq, eid):
        import io
        ex = self.store.load(eid)
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_STORED) as z:
            for src, name in self._named_images(eid):
                z.write(src, name)
        return Raw(buf.getvalue(), "application/zip", safe_name(f"{M.exam_title(ex)} - Kâğıt Görüntüleri.zip"))

    def papers_begin(self, rq, eid):
        """Sayfaları tek tek gönderilecek dosyayı kaydeder (tarayıcı içi sürüm)."""
        self._optical(eid)
        return {"name": self.store.begin_file(eid, rq.q("name", "tarama"), int(rq.q("pages", "0") or 0))}

    def _int(self, rq, name: str) -> int:
        try:
            return int(rq.q(name, "0") or 0)
        except ValueError:
            raise HttpError(400, "Geçersiz istek.")

    def papers_page(self, rq, eid):
        """Tarayıcının çözdüğü tek sayfayı (ham RGBA) okur."""
        self._optical(eid)
        img = rgba_to_bgr(rq.body(), self._int(rq, "w"), self._int(rq, "h"))
        out = self.store.read_image(eid, safe_name(rq.q("name", "tarama")), self._int(rq, "page") or 1,
                                    self._int(rq, "total"), img, dedupe=bool(rq.q("dedupe", "")),
                                    keep_problem=not rq.q("quiet", ""))
        if out.get("paper") and rq.q("detail", ""):     # kamerayla okumada sonuç hemen gösterilir
            _ex, rows, _data = self.store.rows(eid)
            row = next((r for r in rows if r["id"] == out["paper"]), None)
            if row:
                out.update(name=row["name"], total=row["total"], booklet=row.get("booklet", ""),
                           needs_review=row["needs_review"], flags=row["flags"])
        return out

    def camera_probe(self, rq):
        """Canlı kamera görüntüsünün küçültülmüş karesinde formun köşe karelerini arar.

        Arayüz bununla formun görüş alanında ve sabit olduğunu anlar; okuma tam çözünürlüklü kareyle yapılır."""
        img = rgba_to_bgr(rq.body(), self._int(rq, "w"), self._int(rq, "h"))
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        found = omr.detect_markers(gray, loose=True)      # simgeli kodlar küçük karede seçilemez: siyah kareler yeter
        h, w = gray.shape[:2]
        centers = {str(i): [round(float(np.mean(c[:, 0])) / w, 4), round(float(np.mean(c[:, 1])) / h, 4)]
                   for i, c in ((i, np.asarray(c, dtype=np.float32).reshape(-1, 2)) for i, c in found.items())}
        span = 0.0                                  # üst iki karenin arası (181 mm), kare genişliğine oranla
        for a, b in (("0", "1"), ("3", "2")):
            if a in centers and b in centers:
                span = float(np.hypot((centers[a][0] - centers[b][0]) * w, (centers[a][1] - centers[b][1]) * h)) / max(w, 1)
                break
        return {"markers": len(found), "centers": centers, "span": round(span, 4),
                "span_mm": L.PAGE_W - 2 * L.MARKER_EDGE - L.MARKER_SIZE}

    def papers_end(self, rq, eid):
        self.store.end_file(eid, rq.q("name", ""), rq.q("error", ""))
        return {}

    def key_page(self, rq, eid):
        self._optical(eid)
        img = rgba_to_bgr(rq.body(), self._int(rq, "w"), self._int(rq, "h"))
        out = key_from_image(self.store, eid, img, self._int(rq, "page") or 1, rq.q("booklet", ""))
        if out.get("ok"):
            out["exam"] = self._exam_payload(eid)
        return out

    def _ref_spec(self, rq, eid):
        ex = self._optical(eid)
        return M.form_spec(ex, L.KIND_KEY if rq.q("kind", "student") == "key" else L.KIND_STUDENT)

    def reference_get(self, rq, eid):
        """Kaba hizalama şablonu hazır mı?  Değilse tarayıcı boş formu çizip gönderir."""
        return {"have": omr.has_reference(self._ref_spec(rq, eid)), "w": omr.REF_W, "h": omr.REF_H}

    def reference_pdf(self, rq, eid):
        return Raw(omr.reference_pdf(self._ref_spec(rq, eid)), "application/pdf", "sablon.pdf", inline=True)

    def reference_post(self, rq, eid):
        spec = self._ref_spec(rq, eid)
        omr.set_reference(spec, rgba_to_bgr(rq.body(), self._int(rq, "w"), self._int(rq, "h")))
        return {"have": True}

    def papers_list(self, rq, eid):
        ex, rows, data = self.store.rows(eid)
        rows = G.sort_rows(rows) if rq.q("sort", "no") == "no" else rows
        slim = [{k: v for k, v in r.items() if k not in ("scores", "marks", "answers", "status")} for r in rows]
        totals = [r["total"] for r in rows]
        job = self.reader.status()
        return {
            "rows": slim,
            "problems": data["problems"],
            "files": [{"name": n, **st} for n, st in data["files"].items()],
            "job": job if job["exam"] == eid or not job["running"] else {**job, "other": True},
            "busy": self.reader.busy(),
            "summary": {
                "papers": len(rows),
                "needs_review": sum(1 for r in rows if r["needs_review"]),
                "average": (sum(totals) / len(totals)) if totals else None,
                "max": max(totals) if totals else None,
                "min": min(totals) if totals else None,
                "total_points": M.total_points(ex),
                "key_problems": M.key_problems(ex),
                "roster": len(ex.get("roster", [])),
                "key_suspects": (G.key_suspects(ex, rows)
                                 if rows and not ex.get("external") and not M.key_problems(ex) else []),
            },
        }

    def papers_clear(self, rq, eid):
        if self.reader.busy():
            raise HttpError(409, "Okuma sürüyor; bitince yeniden deneyin.")
        self.store.clear_papers(eid)
        return {"ok": True}

    @staticmethod
    def _unmatched(ex: dict, rows: list[dict]) -> list[dict]:
        """Sınıf listesinde olup henüz hiçbir kâğıtla eşleşmemiş öğrenciler (numarası okunamayan kâğıda seçmek için)."""
        have = {r["student_no"] for r in rows}
        out = [{"no": M.normalize_no(s.get("no")), "ad": (s.get("ad") or "").strip()} for s in ex.get("roster", [])]
        return sorted((s for s in out if s["no"] and s["no"] not in have), key=lambda s: (M.fold(s["ad"]), s["no"]))

    def paper_get(self, rq, eid, pid):
        ex, rows, data = self.store.rows(eid)
        for r, p in zip(rows, data["papers"]):
            if r["id"] == pid:
                order = [x["id"] for x in G.sort_rows(rows)]
                review = [x["id"] for x in G.sort_rows(rows) if x["needs_review"]]
                i = order.index(pid)
                return {"paper": {**r, "fills": p.get("fills", []), "no_raw": p.get("no_raw", "")},
                        "key": M.key_for(ex, r.get("booklet", "")),
                        "booklets": M.booklet_letters(ex),
                        "unmatched": self._unmatched(ex, rows),
                        "prev": order[i - 1] if i > 0 else "",
                        "next": order[i + 1] if i + 1 < len(order) else "",
                        "next_review": next((x for x in review if x != pid), ""),
                        "position": i + 1, "count": len(order)}
        raise NotFound("Kâğıt bulunamadı.")

    def paper_put(self, rq, eid, pid):
        self.store.update_paper(eid, pid, rq.json())
        return self.paper_get(rq, eid, pid)

    def paper_delete(self, rq, eid, pid):
        self.store.delete_paper(eid, pid)
        return {"ok": True}

    def file_delete(self, rq, eid):
        if self.reader.busy():
            raise HttpError(409, "Okuma sürüyor; bitince yeniden deneyin.")
        self.store.remove_file(eid, rq.q("name", ""))
        return {"ok": True}

    def file_reread(self, rq, eid):
        if self.reader.busy():
            raise HttpError(409, "Okuma sürüyor; bitince yeniden deneyin.")
        name = safe_name(rq.q("name", ""))
        if not os.path.isfile(self.store.upload_path(eid, name)):
            raise NotFound("Dosya bulunamadı.")
        self.store.remove_file(eid, name, keep_upload=True)
        self.reader.enqueue(eid, name)
        return {"ok": True}

    def page_image(self, rq, eid, name):
        return self._send_page(eid, name)

    def _send_page(self, eid: str, name: str):
        path = self.store.page_path(eid, name)
        if not os.path.isfile(path):
            raise NotFound("Görüntü bulunamadı.")
        with open(path, "rb") as f:
            return Raw(f.read(), "image/jpeg")

    # ------------------------------------------------------------ rapor
    def export(self, rq, eid):
        if self.reader.busy():
            raise HttpError(409, "Okuma sürüyor; bitince yeniden deneyin.")
        self._optical(eid)
        ex, rows, _ = self.store.rows(eid)
        problems = M.key_problems(ex)
        if problems:
            raise HttpError(400, "Cevap anahtarı eksik olduğu için rapor üretilmedi. " + " ".join(problems))
        if not rows:
            raise HttpError(400, "Henüz okunmuş kâğıt yok.")
        body = rq.json() if rq.length() else {}
        name = f"{M.exam_title(ex)} - Sonuçlar.xlsx"
        path = self.store.out_path(eid, name)
        try:
            summary = excel.export_results(ex, rows, path, include_absent=bool(body.get("include_absent", True)))
        except PermissionError:
            stamp = _dt.datetime.now().strftime("%H.%M.%S")
            path = self.store.out_path(eid, f"{M.exam_title(ex)} - Sonuçlar {stamp}.xlsx")
            summary = excel.export_results(ex, rows, path, include_absent=bool(body.get("include_absent", True)))
        return {"name": os.path.basename(path), "path": path, "summary": summary,
                "opened": open_path(path) if body.get("open", True) else False}

    def download(self, rq, eid):
        name = safe_name(rq.q("name", ""))
        path = self.store.out_path(eid, name)
        if not os.path.isfile(path):
            raise NotFound("Dosya bulunamadı.")
        with open(path, "rb") as f:
            ctype = mimetypes.guess_type(name)[0] or "application/octet-stream"
            return Raw(f.read(), ctype, name)

    def open_item(self, rq, eid):
        body = rq.json() if rq.length() else {}
        target = self.store.out_path(eid, body["name"]) if body.get("name") else self.store.sub(eid, "cikti")
        if not os.path.exists(target):
            raise NotFound("Dosya bulunamadı.")
        return {"opened": open_path(target), "path": target}


    # ------------------------------------------------------------ ayarlar ve yedek
    def _settings_payload(self, st: dict) -> dict:
        logos = {}
        for side in ("sol", "sag"):
            path = self._logo_path(side)
            logos[side] = int(os.path.getmtime(path)) if os.path.isfile(path) else 0
        return {"settings": st, "defaults": ST.DEFAULTS, "weight_labels": ST.WEIGHT_LABELS,
                "form_fields": ST.FORM_FIELDS, "form_max_fields": ST.FORM_MAX_FIELDS, "logos": logos}

    def logo_post(self, rq):
        """Form başlığına basılacak logoyu kaydeder (PNG / JPG; saydam zemin beyaza çevrilir)."""
        arr = np.frombuffer(rq.body(), dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_UNCHANGED) if len(arr) else None
        if img is None:
            raise HttpError(400, "Logo açılamadı. PNG ya da JPG biçiminde bir görüntü yükleyin.")
        if img.dtype != np.uint8:
            img = (img.astype(np.float32) / 257.0).astype(np.uint8)
        if img.ndim == 2:
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        elif img.shape[2] == 4:
            a = img[:, :, 3:4].astype(np.float32) / 255.0
            img = (img[:, :, :3].astype(np.float32) * a + 255.0 * (1.0 - a)).astype(np.uint8)
        k = 900.0 / max(img.shape[:2])
        if k < 1:
            img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        ok, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 93])
        if not ok:
            raise HttpError(400, "Logo kaydedilemedi.")
        path = self._logo_path(rq.q("side", "sol"))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(buf.tobytes())
        return self._settings_payload(ST.load(self.store.root))

    def logo_delete(self, rq):
        try:
            os.remove(self._logo_path(rq.q("side", "sol")))
        except OSError:
            pass
        return self._settings_payload(ST.load(self.store.root))

    def logo_get(self, rq):
        path = self._logo_path(rq.q("side", "sol"))
        if not os.path.isfile(path):
            raise NotFound("Logo yok.")
        with open(path, "rb") as f:
            return Raw(f.read(), "image/jpeg")

    def settings_form_pdf(self, rq):
        """Şablonun nasıl göründüğünü gösteren örnek form (Ayarlar'daki hane ve kitapçık sayısıyla)."""
        st = ST.load(self.store.root)
        ex = M.new_exam(25, 5, int(st.get("id_digits") or 9))
        ex["booklets"] = int(st.get("booklets") or 1)
        recent = self.store.list_exams()
        if recent:
            ex["info"].update({k: v for k, v in self.store.load(recent[0]["id"])["info"].items() if v})
        else:
            ex["info"].update({"birim": "Üniversite / Yüksekokul adı", "bolum": "Bölüm", "program": "Program",
                               "ders_kodu": "DRS101", "ders_adi": "Örnek Ders", "unvan": "Öğr. Gör.",
                               "ogretim_elemani": "Adı Soyadı", "saat": "10:00", "sure": "40", "derslik": "D-101"})
        return Raw(self._pdf(ex, L.KIND_STUDENT), "application/pdf", "Örnek Cevap Formu.pdf", inline=True)

    def settings_get(self, rq):
        return self._settings_payload(ST.load(self.store.root))

    def settings_put(self, rq):
        with self.store.lock:
            current = ST.load(self.store.root)
            data = rq.json()
            data.setdefault("courses", current.get("courses", {}))      # derse özel ağırlıklar korunur
            data.setdefault("tanim", current.get("tanim", {}))
            return self._settings_payload(ST.save(self.store.root, data))

    def settings_reset(self, rq):
        with self.store.lock:
            current = ST.load(self.store.root)
            keep = {k: current[k] for k in ("courses", "form", "id_digits", "booklets", "tanim") if k in current}
            return self._settings_payload(ST.save(self.store.root, keep))

    def backup(self, rq):
        """Bütün sınav verisini tek zip dosyasına yedekler."""
        root = self.store.root
        target_dir = self._backup_dir()
        os.makedirs(target_dir, exist_ok=True)
        if self.web:                               # telefonda eski yedekler yer tutmasın
            for old in os.listdir(target_dir):
                try:
                    os.remove(os.path.join(target_dir, old))
                except OSError:
                    pass
        name = f"Yedek {_dt.datetime.now().strftime('%Y-%m-%d %H.%M.%S')}.zip"
        path = os.path.join(target_dir, name)
        count = 0
        with self.store.lock, zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
            for base, dirs, files in os.walk(root):
                dirs[:] = [d for d in dirs if d != "_Silinenler"]
                for fn in files:
                    if fn.endswith(".tmp"):
                        continue
                    full = os.path.join(base, fn)
                    z.write(full, os.path.relpath(full, root))
                    count += 1
        return {"name": name, "path": path, "files": count, "size": os.path.getsize(path),
                "opened": open_path(target_dir)}

    def _backup_dir(self) -> str:
        if self.web:                               # telefonda yedek kalıcı depoda yer tutmasın
            import tempfile
            return os.path.join(tempfile.gettempdir(), "sinavdeg-yedek")
        root = self.store.root
        return os.path.join(os.path.dirname(os.path.abspath(root)), os.path.basename(root) + " Yedekleri")

    def backup_download(self, rq):
        path = os.path.join(self._backup_dir(), safe_name(rq.q("name", "")))
        if not os.path.isfile(path):
            raise NotFound("Yedek bulunamadı.")
        with open(path, "rb") as f:
            return Raw(f.read(), "application/zip", os.path.basename(path))

    def backup_restore(self, rq):
        """Yedek zip dosyasını veri klasörüne açar; aynı adlı sınavların üzerine yazar."""
        import io
        try:
            z = zipfile.ZipFile(io.BytesIO(rq.body()))
        except zipfile.BadZipFile:
            raise HttpError(400, "Bu dosya geçerli bir yedek (zip) değil.")
        names = [n for n in z.namelist() if not n.endswith("/")]
        if not any(n.replace("\\", "/").endswith("/sinav.json") for n in names):
            raise HttpError(400, "Zip dosyasında sınav verisi bulunamadı; bu bir Sınav Değerlendirme yedeği değil.")
        root = os.path.abspath(self.store.root)
        count = 0
        with self.store.lock:
            for n in names:
                rel = n.replace("\\", "/")
                target = os.path.abspath(os.path.join(root, *rel.split("/")))
                if not target.startswith(root + os.sep) or ".." in rel.split("/"):
                    continue
                if self.web and "/yuklenen/" in "/" + rel:
                    continue                       # telefonda özgün taramalar saklanmaz
                os.makedirs(os.path.dirname(target), exist_ok=True)
                with open(target, "wb") as f:
                    f.write(z.read(n))
                count += 1
        return {"files": count, "exams": len(self.store.list_exams())}

    # ------------------------------------------------------------ ders notları
    def _course(self, key: str) -> dict:
        courses, _ = grades.collect(self.store)
        if key not in courses:
            raise NotFound("Ders bulunamadı.")
        return courses[key]

    def grades_list(self, rq):
        out = grades.course_list(self.store)
        out["settings"] = ST.load(self.store.root)
        return out

    def grades_course(self, rq):
        st = ST.load(self.store.root)
        table = grades.compute_course(self._course(rq.q("key")), st, rq.q("program"))
        table["rules"] = {k: st[k] for k in ("final_min", "pass_mark", "decimals", "show_letters",
                                             "butunleme_replaces_final", "mazeret_replaces_ara")}
        table["default_weights"] = st["weights"]
        return table

    def grades_weights(self, rq):
        body = rq.json()
        key = str(body.get("key") or "")
        self._course(key)
        with self.store.lock:
            st = ST.load(self.store.root)
            courses = dict(st.get("courses") or {})
            item = dict(courses.get(key) or {})
            if body.get("weights"):
                item["weights"] = ST.clean_weights(body["weights"])
            else:
                item.pop("weights", None)
            courses[key] = item
            st["courses"] = courses
            ST.save(self.store.root, st)
        return {"ok": True}

    def grades_absent(self, rq):
        """Bir öğrenciyi o derste devamsız (DZ) olarak işaretler ya da işareti kaldırır."""
        body = rq.json()
        key = str(body.get("key") or "")
        no = M.normalize_no(body.get("no"))
        self._course(key)
        if not no:
            raise HttpError(400, "Öğrenci numarası gerekli.")
        with self.store.lock:
            st = ST.load(self.store.root)
            courses = dict(st.get("courses") or {})
            item = dict(courses.get(key) or {})
            dz = set(item.get("dz") or [])
            if body.get("absent"):
                dz.add(no)
            else:
                dz.discard(no)
            item["dz"] = sorted(dz)
            courses[key] = item
            st["courses"] = courses
            ST.save(self.store.root, st)
        return {"ok": True, "absent": bool(body.get("absent"))}

    def _export_name(self, prefix: str, label: str) -> str:
        stamp = _dt.datetime.now().strftime("%Y-%m-%d %H.%M.%S")
        return os.path.join(reports.report_dir(self.store), safe_name(f"{prefix} - {label} {stamp}.xlsx"))

    def grades_course_export(self, rq):
        body = rq.json()
        st = ST.load(self.store.root)
        table = grades.compute_course(self._course(str(body.get("key") or "")), st, str(body.get("program") or ""))
        if not table["rows"]:
            raise HttpError(400, "Bu derste öğrenci yok; çizelge üretilmedi.")
        path = self._export_name("Not çizelgesi", f"{table['ders']} {table['donem']}".replace("|", " "))
        summary = grades.export_course(table, st, path)
        return {"name": os.path.basename(path), "path": path, "summary": summary,
                "opened": open_path(path) if body.get("open", True) else False}

    def grades_students(self, rq):
        return {"students": grades.find_students(self.store, rq.q("q"))}

    def grades_student(self, rq):
        tr = grades.student_transcript(self.store, ST.load(self.store.root), rq.q("no"))
        if not tr["courses"]:
            raise NotFound("Bu numarayla değerlendirilmiş kâğıt bulunamadı.")
        return tr

    def grades_student_export(self, rq):
        body = rq.json()
        st = ST.load(self.store.root)
        tr = grades.student_transcript(self.store, st, str(body.get("no") or ""))
        if not tr["courses"]:
            raise NotFound("Bu numarayla değerlendirilmiş kâğıt bulunamadı.")
        path = self._export_name("Not dökümü", f"{tr['no']} {tr['name']}".strip())
        grades.export_student(tr, st, path)
        return {"name": os.path.basename(path), "path": path,
                "opened": open_path(path) if body.get("open", True) else False}

    # ------------------------------------------------------------ raporlar ve arama (bütün sınavlar)
    _REPORT_KEYS = ("q", "bolum", "program", "ders", "donem", "tur", "ogretim", "d1", "d2", "pmin", "pmax")

    def reports_get(self, rq):
        return reports.build(self.store, {k: rq.q(k) for k in self._REPORT_KEYS})

    def reports_export(self, rq):
        body = rq.json() if rq.length() else {}
        name = f"Sınav raporu {_dt.datetime.now().strftime('%Y-%m-%d %H.%M.%S')}.xlsx"
        path = os.path.join(reports.report_dir(self.store), name)
        summary = reports.export(self.store, body.get("filters") or {}, path)
        if not summary["papers"]:
            os.remove(path)
            raise HttpError(400, "Bu ölçütlere uyan kayıt yok; rapor üretilmedi.")
        return {"name": name, "path": path, "summary": summary,
                "opened": open_path(path) if body.get("open", True) else False}

    def reports_download(self, rq):
        name = safe_name(rq.q("name", ""))
        path = os.path.join(reports.report_dir(self.store), name)
        if not os.path.isfile(path):
            raise NotFound("Dosya bulunamadı.")
        with open(path, "rb") as f:
            return Raw(f.read(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name)

    def reports_open(self, rq):
        body = rq.json() if rq.length() else {}
        target = reports.report_dir(self.store)
        if body.get("name"):
            target = os.path.join(target, safe_name(body["name"]))
        if not os.path.exists(target):
            raise NotFound("Dosya bulunamadı.")
        return {"opened": open_path(target), "path": target}


def _write_out(store: Store, eid: str, name: str, content: bytes) -> str:
    path = store.out_path(eid, name)
    try:
        with open(path, "wb") as f:
            f.write(content)
    except PermissionError:
        stem, ext = os.path.splitext(name)
        path = store.out_path(eid, f"{stem} {_dt.datetime.now().strftime('%H.%M.%S')}{ext}")
        with open(path, "wb") as f:
            f.write(content)
    return path


class Raw:
    def __init__(self, data: bytes, ctype: str, filename: str | None = None, inline: bool = False):
        self.data, self.ctype, self.filename, self.inline = data, ctype, filename, inline


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "SinavDeg"
    app: App = None  # type: ignore[assignment]

    def log_message(self, fmt, *args):  # sessiz
        pass

    # --- istek yardımcıları
    def q(self, name: str, default: str = "") -> str:
        v = self._query.get(name)
        return v[0] if v else default

    def length(self) -> int:
        try:
            return int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return 0

    def body(self) -> bytes:
        if self._body is None:
            n = self.length()
            if n > MAX_BODY:
                raise HttpError(413, "Dosya çok büyük (en fazla 400 MB).")
            self._body = self.rfile.read(n) if n else b""
        return self._body

    def json(self) -> dict:
        raw = self.body()
        if not raw:
            return {}
        try:
            data = json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            raise HttpError(400, "Geçersiz istek.")
        if not isinstance(data, dict):
            raise HttpError(400, "Geçersiz istek.")
        return data

    # --- yanıt yardımcıları
    def _send(self, status: int, data: bytes, ctype: str, extra: dict | None = None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def _json(self, status: int, obj):
        self._send(status, json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def _static(self, path: str) -> bool:
        if path in ("/", "/index.html"):
            name = "index.html"
        elif path.startswith("/static/"):
            name = os.path.basename(path)
        else:
            return False
        full = os.path.join(paths.web_dir(), name)
        if not os.path.isfile(full):
            return False
        with open(full, "rb") as f:
            data = f.read()
        ctype = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
                 ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
                 ".ico": "image/x-icon"}.get(os.path.splitext(name)[1].lower(), "application/octet-stream")
        self._send(200, data, ctype)
        return True

    def _handle(self):
        self._body = None
        u = urlparse(self.path)
        self._query = parse_qs(u.query)
        path = unquote(u.path)
        try:
            host = (self.headers.get("Host") or "").split(":")[0]
            if host not in ("127.0.0.1", "localhost"):
                raise HttpError(403, "Erişim reddedildi.")
            if not path.startswith("/api/"):
                if self.command in ("GET", "HEAD") and self._static(path):
                    return
                raise HttpError(404, "Bulunamadı.")
            token = self.headers.get("X-SD-Token") or self.q("t")
            if not token or not secrets.compare_digest(token, self.app.token):
                raise HttpError(403, "Oturum doğrulanamadı; programı yeniden açın.")
            for method, rx, fn in self.app.routes:
                if method != self.command:
                    continue
                m = rx.match(path)
                if m:
                    out = fn(self, **m.groupdict())
                    if isinstance(out, Raw):
                        extra = {}
                        if out.filename:
                            from urllib.parse import quote
                            disp = "inline" if out.inline else "attachment"
                            extra["Content-Disposition"] = f"{disp}; filename*=UTF-8''{quote(out.filename)}"
                        self._send(200, out.data, out.ctype, extra)
                    else:
                        self._json(200, out)
                    return
            raise HttpError(404, "Bulunamadı.")
        except HttpError as e:
            self._drain()
            self._json(e.status, {"error": e.message})
        except NotFound as e:
            self._drain()
            self._json(404, {"error": str(e)})
        except Conflict as e:
            self._drain()
            self._json(409, {"error": str(e)})
        except ValueError as e:
            self._drain()
            self._json(400, {"error": str(e)})
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            traceback.print_exc()
            self._drain()
            try:
                self._json(500, {"error": f"Beklenmeyen hata: {e}"})
            except Exception:
                pass

    def _drain(self):
        """Okunmamış gövdeyi tüketir ki bağlantı bozulmasın."""
        try:
            if self._body is None:
                n = self.length()
                if 0 < n <= MAX_BODY:
                    self.rfile.read(n)
                elif n > MAX_BODY:
                    self.close_connection = True
                self._body = b""
        except Exception:
            self.close_connection = True

    do_GET = do_POST = do_PUT = do_DELETE = do_HEAD = _handle


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False


PREFERRED_PORTS = range(47611, 47621)      # adres her açılışta aynı kalsın: tarayıcı kamera iznini hatırlar


def make_server(store: Store | None = None, port: int = 0, token: str | None = None) -> tuple[Server, App]:
    store = store or Store(paths.data_root())
    app = App(store, token)
    handler = type("BoundHandler", (Handler,), {"app": app})
    if port == 0 and not os.environ.get("SINAVDEG_RANDOM_PORT"):
        for p in PREFERRED_PORTS:
            try:
                return Server(("127.0.0.1", p), handler), app
            except OSError:
                continue
    srv = Server(("127.0.0.1", port), handler)
    return srv, app


def server_url(srv: Server, app: App) -> str:
    return f"http://127.0.0.1:{srv.server_address[1]}/?t={app.token}"


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def serve_in_thread(srv: Server) -> threading.Thread:
    t = threading.Thread(target=srv.serve_forever, name="sunucu", daemon=True)
    t.start()
    return t


if __name__ == "__main__":  # geliştirme: python -m sinavdeg.server
    srv, app = make_server(port=int(sys.argv[1]) if len(sys.argv) > 1 else 0)
    print(server_url(srv, app), flush=True)
    srv.serve_forever()
