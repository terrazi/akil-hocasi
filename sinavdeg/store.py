"""Sınavların diskte saklanması ve kâğıt okuma kuyruğu."""
from __future__ import annotations

import datetime as _dt
import json
import os
import queue
import re
import threading
import time
import traceback

import cv2

from . import grading as G
from . import layout as L
from . import model as M
from . import omr, pdfio

EXAM_FILE = "sinav.json"
PAPERS_FILE = "kagitlar.json"
DIR_UPLOADS = "yuklenen"
DIR_PAGES = "sayfalar"
DIR_OUT = "cikti"
TRASH = "_Silinenler"
_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,90}$")


class NotFound(Exception):
    pass


class Conflict(Exception):
    pass


def _now() -> str:
    return _dt.datetime.now().isoformat(timespec="seconds")


def _write_json(path: str, data) -> None:
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    for attempt in range(8):          # Windows'ta virüs tarayıcı dosyayı kısa süre kilitleyebilir
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            if attempt == 7:
                raise
            time.sleep(0.05 * (attempt + 1))


def _read_json(path: str, default=None):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return default


def safe_name(name: str) -> str:
    """Yüklenen dosya adını klasör dışına çıkamayacak hale getirir."""
    name = os.path.basename((name or "").replace("\\", "/"))
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", name).strip(" .")
    stem, ext = os.path.splitext(name)
    if len(ext) > 10:
        stem, ext = name, ""
    return (stem[:140].rstrip(" .") + ext) or "dosya"


def _full_no(no: str) -> bool:
    """Öğrenci numarası eksiksiz okunmuş mu (boş değil, okunamayan hanesi yok)."""
    return bool(no) and no.isdigit()


def _same_paper(papers: list[dict], name: str, res, camera: bool = False) -> dict | None:
    """Bu okuma, daha önce kaydedilmiş bir kâğıdın aynısı mı?

    Numara eksiksiz okunmuşsa sınavın bütün kâğıtlarında aynı numara + aynı kitapçık + aynı işaretler aranır. Numarası
    okunamayan kâğıtlar dosya yüklemede tekrar sayılmaz (iki öğrencinin işaretleri aynı olabilir); kamerayla seri okumada
    aynı oturumda ham numarası ve işaretleri aynı olan kare aynı kâğıttır."""
    if not any(res.answers):
        return None
    no = G.clean_student_no(res.student_no)
    for old in papers:
        if old.get("answers") != res.answers:
            continue
        if _full_no(no) and old.get("student_no") == no and (old.get("booklet") or "") == (res.booklet or ""):
            return old
        if camera and old.get("file") == name and (old.get("no_raw") == res.student_no or old.get("student_no") == no):
            return old
    return None


class Store:
    def __init__(self, root: str):
        self.root = root
        os.makedirs(root, exist_ok=True)
        self.lock = threading.RLock()

    # ------------------------------------------------------------ yollar
    def exam_dir(self, exam_id: str) -> str:
        if not _ID_RE.match(exam_id or ""):
            raise NotFound("Sınav bulunamadı.")
        d = os.path.join(self.root, exam_id)
        if not os.path.isfile(os.path.join(d, EXAM_FILE)):
            raise NotFound("Sınav bulunamadı.")
        return d

    def sub(self, exam_id: str, name: str) -> str:
        d = os.path.join(self.exam_dir(exam_id), name)
        os.makedirs(d, exist_ok=True)
        return d

    def upload_path(self, exam_id: str, name: str) -> str:
        return os.path.join(self.sub(exam_id, DIR_UPLOADS), safe_name(name))

    def out_path(self, exam_id: str, name: str) -> str:
        return os.path.join(self.sub(exam_id, DIR_OUT), safe_name(name))

    def page_path(self, exam_id: str, name: str) -> str:
        return os.path.join(self.sub(exam_id, DIR_PAGES), safe_name(name))

    # ------------------------------------------------------------ sınavlar
    def list_exams(self) -> list[dict]:
        with self.lock:
            return self._list_exams()

    def _list_exams(self) -> list[dict]:
        out = []
        for name in os.listdir(self.root):
            p = os.path.join(self.root, name, EXAM_FILE)
            if name.startswith("_") or not os.path.isfile(p):
                continue
            try:
                ex = _read_json(p)
                pj = _read_json(os.path.join(self.root, name, PAPERS_FILE), {}) or {}
                if ex.get("external"):
                    pj = {"papers": ex.get("scores", [])}
                out.append({
                    "id": name,
                    "title": M.exam_title(ex),
                    "ders_kodu": ex["info"].get("ders_kodu", ""),
                    "ders_adi": ex["info"].get("ders_adi", ""),
                    "sinav": M.sinav_label(ex),
                    "tarih": M.date_time_label(ex),
                    "n_questions": len(ex.get("questions", [])),
                    "n_papers": len(pj.get("papers", [])),
                    "updated": ex.get("updated", ""),
                    "external": bool(ex.get("external")),
                    "search": M.fold(" ".join([M.exam_title(ex), M.date_time_label(ex), M.unit_label(ex),
                                               M.instructor_label(ex), ex["info"].get("akademik_yil", ""),
                                               ex["info"].get("donem", ""), ex["info"].get("sinav_adi", "")])),
                })
            except Exception:
                continue
        out.sort(key=lambda e: e["updated"], reverse=True)
        return out

    def create_exam(self, info: dict | None = None, n_questions: int = 20, n_options: int = 5,
                    id_digits: int = 9, base: dict | None = None, external: bool = False) -> tuple[str, dict]:
        with self.lock:
            if base is not None:
                ex = json.loads(json.dumps(base))
                fresh = M.new_exam(1)
                ex["uid"], ex["created"] = fresh["uid"], fresh["created"]
            elif external:      # notları Excel'den aktarılacak sınav: form, anahtar ve okuma yok
                ex = M.new_exam(1, 5, 9)
                ex.update(external=True, external_max=100.0, scores=[], key=["A"])
                ex["questions"] = [{"type": "M", "points": 100.0}]
            else:
                ex = M.new_exam(n_questions, n_options, id_digits)
            for k, v in (info or {}).items():
                if k in ex["info"]:
                    ex["info"][k] = str(v or "").strip()
            problems = M.validate(ex)
            if problems:
                raise ValueError(" ".join(problems))
            slug = M.slugify(" ".join(v for v in (ex["info"].get("ders_kodu"), ex["info"].get("sinav_turu"),
                                                  ex["info"].get("tarih")) if v))
            exam_id = f"{slug}_{ex['uid'][:6]}"
            d = os.path.join(self.root, exam_id)
            os.makedirs(d, exist_ok=False)
            ex["updated"] = _now()
            _write_json(os.path.join(d, EXAM_FILE), ex)
            _write_json(os.path.join(d, PAPERS_FILE), {"papers": [], "problems": [], "files": {}, "seq": 0})
            return exam_id, ex

    def load(self, exam_id: str) -> dict:
        with self.lock:
            ex = _read_json(os.path.join(self.exam_dir(exam_id), EXAM_FILE))
            if ex is None:
                raise NotFound("Sınav bulunamadı.")
            return ex

    def save(self, exam_id: str, ex: dict) -> None:
        with self.lock:
            ex["updated"] = _now()
            _write_json(os.path.join(self.exam_dir(exam_id), EXAM_FILE), ex)

    def update_definition(self, exam_id: str, data: dict) -> dict:
        """Arayüzden gelen tanımı doğrulayıp kaydeder."""
        with self.lock:
            ex = self.load(exam_id)
            old_spec = M.form_spec(ex)
            new = json.loads(json.dumps(ex))
            if "info" in data:
                for k, _ in M.INFO_FIELDS:
                    if k in data["info"]:
                        new["info"][k] = str(data["info"][k] or "").strip()
            if ex.get("external"):      # dışarıdan aktarılan sınavda yalnızca bilgiler değişir
                self.save(exam_id, new)
                return new
            if "n_options" in data:
                new["n_options"] = int(data["n_options"])
            if "id_digits" in data:
                new["id_digits"] = int(data["id_digits"])
            if "questions" in data:
                qs = []
                for q in data["questions"]:
                    try:
                        pts = float(str(q.get("points", 0)).replace(",", "."))
                    except ValueError:
                        raise ValueError("Puanlar sayı olmalı.")
                    qs.append({"type": "T" if q.get("type") == "T" else "M", "points": pts})
                new["questions"] = qs
            if "key" in data:
                new["key"] = [str(k or "") for k in data["key"]]
            if "booklets" in data:
                new["booklets"] = int(data["booklets"] or 1)
            if isinstance(data.get("keys"), dict):
                new["keys"] = {str(b): [str(k or "") for k in (v or [])] for b, v in data["keys"].items()}
            problems = M.validate(new)
            if problems:
                raise ValueError(" ".join(problems))
            M.clean_key(new)
            new_spec = M.form_spec(new)
            if new_spec != old_spec and self.papers(exam_id)["papers"]:
                raise Conflict("Kâğıtlar okunduktan sonra soru sayısı, şık sayısı, soru türü, numara hanesi ya da "
                               "kitapçık türü sayısı değiştirilemez. Önce okunan kâğıtları silin.")
            self.save(exam_id, new)
            return new

    def delete_exam(self, exam_id: str) -> None:
        with self.lock:
            d = self.exam_dir(exam_id)
            trash = os.path.join(self.root, TRASH)
            os.makedirs(trash, exist_ok=True)
            try:
                os.rename(d, os.path.join(trash, f"{exam_id}_{int(time.time())}"))
            except OSError:
                raise Conflict("Sınav silinemedi: klasöründeki bir dosya (ör. Excel raporu) başka bir programda açık. "
                               "Dosyayı kapatıp yeniden deneyin.")

    # ------------------------------------------------------------ kâğıtlar
    def papers(self, exam_id: str) -> dict:
        with self.lock:
            data = _read_json(os.path.join(self.exam_dir(exam_id), PAPERS_FILE), None)
            if data is None:
                data = {"papers": [], "problems": [], "files": {}, "seq": 0}
            data.setdefault("papers", [])
            data.setdefault("problems", [])
            data.setdefault("files", {})
            data.setdefault("seq", 0)
            return data

    def save_papers(self, exam_id: str, data: dict) -> None:
        with self.lock:
            _write_json(os.path.join(self.exam_dir(exam_id), PAPERS_FILE), data)

    def update_paper(self, exam_id: str, pid: str, changes: dict) -> dict:
        with self.lock:
            ex = self.load(exam_id)
            spec = M.form_spec(ex)
            data = self.papers(exam_id)
            for p in data["papers"]:
                if p["id"] == pid:
                    if "student_no" in changes:
                        p["student_no"] = re.sub(r"[^0-9?]", "", str(changes["student_no"] or ""))
                        p["edited"] = True
                    if "name" in changes:
                        p["name"] = str(changes["name"] or "").strip()
                    if "booklet" in changes:
                        b = str(changes["booklet"] or "").strip().upper()
                        if not M.is_booklet(ex, b):
                            raise ValueError("Bu sınavda böyle bir kitapçık türü yok.")
                        p["booklet"], p["booklet_status"], p["edited"] = b, omr.OK, True
                    if "answers" in changes:
                        ans = list(changes["answers"])
                        if len(ans) != spec.n_questions:
                            raise ValueError("Cevap sayısı soru sayısıyla uyuşmuyor.")
                        clean = []
                        for q, a in enumerate(ans):
                            a = "".join(ch for ch in spec.options(q) if ch in str(a or ""))
                            clean.append(a)
                        for q in range(spec.n_questions):
                            if clean[q] != p["answers"][q]:
                                p["status"][q] = omr.OK if len(clean[q]) == 1 else (omr.EMPTY if not clean[q] else omr.MULTI)
                                p["edited"] = True
                        p["answers"] = clean
                    if "reviewed" in changes:
                        p["reviewed"] = bool(changes["reviewed"])
                    self.save_papers(exam_id, data)
                    return p
            raise NotFound("Kâğıt bulunamadı.")

    def delete_paper(self, exam_id: str, pid: str) -> None:
        with self.lock:
            data = self.papers(exam_id)
            n = len(data["papers"])
            data["papers"] = [p for p in data["papers"] if p["id"] != pid]
            if len(data["papers"]) == n:
                raise NotFound("Kâğıt bulunamadı.")
            self.save_papers(exam_id, data)
            _silent_remove(self.page_path(exam_id, pid + ".jpg"))

    def remove_file(self, exam_id: str, name: str, keep_upload: bool = False) -> None:
        """Bir yüklemeyi ve ondan okunan bütün kâğıtları siler."""
        with self.lock:
            name = safe_name(name)
            data = self.papers(exam_id)
            for p in data["papers"]:
                if p.get("file") == name:
                    _silent_remove(self.page_path(exam_id, p["id"] + ".jpg"))
            for pr in data["problems"]:
                if pr.get("file") == name and pr.get("image"):
                    _silent_remove(self.page_path(exam_id, pr["image"]))
            data["papers"] = [p for p in data["papers"] if p.get("file") != name]
            data["problems"] = [p for p in data["problems"] if p.get("file") != name]
            if keep_upload:
                data["files"][name] = {"status": "bekliyor", "pages": 0, "read": 0, "error": ""}
            else:
                data["files"].pop(name, None)
                _silent_remove(self.upload_path(exam_id, name))
            self.save_papers(exam_id, data)

    def clear_papers(self, exam_id: str) -> None:
        with self.lock:
            data = self.papers(exam_id)
            for name in list(data["files"]):
                self.remove_file(exam_id, name)
            data = self.papers(exam_id)
            data["papers"], data["problems"] = [], []
            self.save_papers(exam_id, data)

    def add_upload(self, exam_id: str, name: str, content: bytes) -> str:
        with self.lock:
            name = safe_name(name)
            ext = os.path.splitext(name)[1].lower()
            if ext not in pdfio.SUPPORTED_EXTS and ext not in (".heic", ".heif"):
                raise ValueError(f"Desteklenmeyen dosya türü: {ext or '(uzantısız)'}. PDF, JPG, PNG, TIFF, BMP yükleyin.")
            data = self.papers(exam_id)
            stem, e = os.path.splitext(name)
            k = 2
            while name in data["files"] or os.path.exists(self.upload_path(exam_id, name)):
                name = f"{stem} ({k}){e}"
                k += 1
            with open(self.upload_path(exam_id, name), "wb") as f:
                f.write(content)
            data["files"][name] = {"status": "bekliyor", "pages": 0, "read": 0, "error": ""}
            self.save_papers(exam_id, data)
            return name

    def begin_file(self, exam_id: str, name: str, pages: int = 0) -> str:
        """Sayfaları tek tek gönderilecek bir dosyayı kaydeder; benzersiz adını döndürür."""
        with self.lock:
            name = safe_name(name)
            data = self.papers(exam_id)
            stem, e = os.path.splitext(name)
            k = 2
            while name in data["files"]:
                name = f"{stem} ({k}){e}"
                k += 1
            data["files"][name] = {"status": "okunuyor", "pages": int(pages or 0), "read": 0, "error": ""}
            self.save_papers(exam_id, data)
            return name

    def end_file(self, exam_id: str, name: str, error: str = "") -> None:
        """Sayfaları tek tek gönderilen dosyayı kapatır (yarıda kalan dosya “okunuyor” görünmesin)."""
        with self.lock:
            data = self.papers(exam_id)
            f = data["files"].get(safe_name(name))
            if f:
                f["status"] = "hata" if error else "tamam"
                f["error"] = str(error or "")[:300]
                self.save_papers(exam_id, data)

    def read_image(self, exam_id: str, name: str, page_no: int, total: int, img, spec=None,
                   dedupe: bool = False, keep_problem: bool = True) -> dict:
        """Tek sayfayı okur ve kâğıdı kaydeder.

        Aynı kâğıt ikinci kez gelirse (aynı öğrenci numarası, aynı kitapçık ve aynı işaretler) yeniden kaydedilmez;
        'duplicate' döner ve dosyanın "dup" sayacı artar. Numara aynı, işaretler farklıysa kâğıt kaydedilir, iki kâğıt
        da “Aynı numara birden fazla kâğıtta” uyarısıyla kontrol listesine düşer ('same_no').
        dedupe: kamerayla seri okuma; aynı oturumda aynı kare ikinci kez çekilirse numara okunamasa da kaydedilmez."""
        if spec is None:
            spec = M.form_spec(self.load(exam_id))
        res = omr.read_page(img, spec)
        with self.lock:
            data = self.papers(exam_id)
            if name not in data["files"]:
                return {"code": "removed"}          # okuma sırasında dosya silindi
            out = {"code": res.code or "ok"}
            old = _same_paper(data["papers"], name, res, camera=dedupe) if res.ok else None
            if old is not None:
                out = {"code": "duplicate", "paper": old["id"], "student_no": old.get("student_no", "")}
                if not dedupe:                      # kamerada aynı kare defalarca gelebilir; sayaç yalnızca dosyalarda tutulur
                    data["files"][name]["dup"] = int(data["files"][name].get("dup", 0)) + 1
            elif res.ok:
                data["seq"] += 1
                pid = f"k{data['seq']:05d}"
                with open(self.page_path(exam_id, pid + ".jpg"), "wb") as f:
                    f.write(omr.encode_view(res.view))
                data["papers"].append({
                    "id": pid, "file": name, "page": page_no,
                    "student_no": G.clean_student_no(res.student_no),
                    "no_raw": res.student_no, "name": "",
                    "answers": res.answers, "status": res.status, "fills": res.fills,
                    "booklet": res.booklet, "booklet_status": res.booklet_status,
                    "warnings": res.warnings, "edited": False, "reviewed": False,
                })
                data["files"][name]["read"] = int(data["files"][name].get("read", 0)) + 1
                no = G.clean_student_no(res.student_no)
                out.update(paper=pid, student_no=no, warnings=res.warnings,
                           same_no=bool(_full_no(no) and sum(1 for q in data["papers"] if q.get("student_no") == no) > 1))
            elif res.code != "blank" and not keep_problem:
                return {"code": res.code, "error": res.error}       # kamera denemesi: okunamayan kare kaydedilmez
            elif res.code != "blank":
                data["seq"] += 1
                image = f"s{data['seq']:05d}.jpg"
                h, w = img.shape[:2]
                sc = 900.0 / max(h, w)
                thumb = cv2.resize(img, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA) if sc < 1 else img
                with open(self.page_path(exam_id, image), "wb") as f:
                    f.write(omr.encode_view(thumb, 70))
                data["problems"].append({"file": name, "page": page_no, "code": res.code,
                                         "error": res.error, "image": image})
                out["error"] = res.error
            data["files"][name]["pages"] = int(total or page_no)
            if total and page_no >= total:
                data["files"][name]["status"] = "tamam"
            self.save_papers(exam_id, data)
            return out

    def rows(self, exam_id: str) -> tuple[dict, list[dict], dict]:
        ex = self.load(exam_id)
        data = self.papers(exam_id)
        if ex.get("external"):
            return ex, G.external_rows(ex), data
        return ex, G.annotate(ex, data["papers"]), data

    def set_scores(self, exam_id: str, scores: list[dict], max_points: float) -> dict:
        """Dışarıdan aktarılan sınavın notlarını kaydeder."""
        with self.lock:
            ex = self.load(exam_id)
            if not ex.get("external"):
                raise ValueError("Bu sınav optik formla okunuyor; notları dışarıdan aktarılamaz.")
            max_points = float(max_points)
            if not (0 < max_points <= 1000):
                raise ValueError("Tam not 0'dan büyük olmalı.")
            clean, seen = [], set()
            for s in scores:
                no = M.normalize_no(s.get("no"))
                if not no or no in seen:
                    continue
                puan = float(s.get("puan"))
                if puan < 0 or puan > max_points + 1e-9:
                    raise ValueError(f"{no} numaralı öğrencinin puanı ({puan:g}) 0 ile {max_points:g} arasında değil.")
                seen.add(no)
                clean.append({"no": no, "ad": str(s.get("ad") or "").strip(), "puan": puan})
            ex["scores"] = clean
            ex["external_max"] = max_points
            ex["questions"] = [{"type": "M", "points": max_points}]
            ex["key"] = ["A"]
            self.save(exam_id, ex)
            return ex


def _silent_remove(path: str) -> None:
    try:
        os.remove(path)
    except OSError:
        pass


# ---------------------------------------------------------------- okuma kuyruğu

class Reader:
    """Yüklenen dosyaları arka planda sayfa sayfa okur."""

    def __init__(self, store: Store):
        self.store = store
        self.q: queue.Queue = queue.Queue()
        self.state = {"running": False, "exam": "", "file": "", "page": 0, "pages": 0, "pending": 0}
        self._lock = threading.Lock()
        self._thread = threading.Thread(target=self._run, name="okuyucu", daemon=True)
        self._thread.start()

    def enqueue(self, exam_id: str, name: str) -> None:
        with self._lock:
            self.state["pending"] += 1
        self.q.put((exam_id, name))

    def status(self) -> dict:
        with self._lock:
            return dict(self.state)

    def busy(self) -> bool:
        s = self.status()
        return s["running"] or s["pending"] > 0

    def wait_idle(self, timeout: float = 600.0) -> bool:
        t0 = time.time()
        while time.time() - t0 < timeout:
            if not self.busy():
                return True
            time.sleep(0.05)
        return False

    def _set(self, **kw) -> None:
        with self._lock:
            self.state.update(kw)

    def _run(self) -> None:
        while True:
            exam_id, name = self.q.get()
            self._set(running=True, exam=exam_id, file=name, page=0, pages=0)
            try:
                self.read_file(exam_id, name)
            except Exception as e:  # beklenmeyen hata: dosyayı hatalı işaretle, kuyruğu sürdür
                traceback.print_exc()
                try:
                    with self.store.lock:
                        data = self.store.papers(exam_id)
                        if name in data["files"]:
                            data["files"][name].update(status="hata", error=f"Beklenmeyen hata: {e}")
                            self.store.save_papers(exam_id, data)
                except Exception:
                    pass
            finally:
                with self._lock:
                    self.state["pending"] = max(0, self.state["pending"] - 1)
                    self.state["running"] = False

    def read_file(self, exam_id: str, name: str) -> None:
        store = self.store
        name = safe_name(name)
        ex = store.load(exam_id)
        spec = M.form_spec(ex)
        path = store.upload_path(exam_id, name)

        def file_state(**kw):
            with store.lock:
                data = store.papers(exam_id)
                if name in data["files"]:
                    data["files"][name].update(**kw)
                    store.save_papers(exam_id, data)

        file_state(status="okunuyor", error="", read=0, pages=0, dup=0)
        n_pages = 0
        try:
            for page_no, total, img in pdfio.iter_pages(path):
                n_pages = total
                self._set(page=page_no, pages=total)
                if store.read_image(exam_id, name, page_no, 0, img, spec)["code"] == "removed":
                    return
        except pdfio.UnsupportedFile as e:
            file_state(status="hata", error=str(e))
            return
        file_state(status="tamam", pages=n_pages)


class InlineReader:
    """İş parçacığı olmayan ortamlar (tarayıcı) için: okuma, sayfa geldikçe çağıranın akışında yapılır."""

    def __init__(self, store: Store):
        self.store = store

    def enqueue(self, exam_id: str, name: str) -> None:
        raise RuntimeError("Bu ortamda dosyalar sayfa sayfa gönderilir.")

    def status(self) -> dict:
        return {"running": False, "exam": "", "file": "", "page": 0, "pages": 0, "pending": 0}

    def busy(self) -> bool:
        return False

    def wait_idle(self, timeout: float = 0.0) -> bool:
        return True


def key_image_name(booklet: str = "") -> str:
    return f"anahtar_{booklet}.jpg" if booklet and booklet != "A" else "anahtar.jpg"


def key_from_image(store: Store, exam_id: str, img, page_no: int = 1, booklet: str = "") -> dict:
    """Cevap anahtarı sayfasının görüntüsünü okur; okunan anahtarı sınava yazar.

    Kitapçık türü olan sınavda anahtar, sayfada işaretli kitapçığa; işaret yoksa verilen (ekranda seçili)
    kitapçığa kaydedilir."""
    ex = store.load(exam_id)
    spec = M.form_spec(ex, L.KIND_KEY)
    letters = M.booklet_letters(ex)
    res = omr.read_page(img, spec, accept_any_kind=True)
    if not res.ok:
        return {"ok": False, "code": res.code, "error": res.error or "Sayfa okunamadı."}
    key, notes = [], []
    target = ""
    if letters:
        asked = booklet if M.is_booklet(ex, booklet) else ""
        if res.booklet:
            target = res.booklet
            if asked and asked != target:
                notes.append(f"Sayfada {target} kitapçığı işaretli; anahtar {target} kitapçığına kaydedildi.")
        elif res.booklet_status == omr.MULTI:
            return {"ok": False, "code": "booklet", "error": "Anahtar sayfasında birden fazla kitapçık türü işaretli."}
        elif asked:
            target = asked
            notes.append(f"Sayfada kitapçık türü işaretli değil; anahtar ekranda seçili olan {target} kitapçığına kaydedildi.")
        else:
            return {"ok": False, "code": "booklet",
                    "error": "Anahtar sayfasında kitapçık türü işaretli değil; sağ üstteki yuvarlaklardan birini doldurun."}
    with open(store.page_path(exam_id, key_image_name(target)), "wb") as f:
        f.write(omr.encode_view(res.view))
    for q in range(spec.n_questions):
        a, st = res.answers[q], res.status[q]
        if len(a) == 1:
            key.append(a)
            if st == omr.DOUBT:
                notes.append(f"{q + 1}. soruda işaret silik; {a} olarak alındı, kontrol edin.")
        elif len(a) > 1:
            key.append("")
            notes.append(f"{q + 1}. soruda birden fazla şık işaretli ({', '.join(a)}); boş bırakıldı.")
        else:
            key.append("")
            if st == omr.DOUBT:
                notes.append(f"{q + 1}. soruda belirsiz işaret var; boş bırakıldı.")
    with store.lock:
        ex = store.load(exam_id)
        M.set_key(ex, target, key)
        store.save(exam_id, ex)
    return {"ok": True, "page": page_no, "key": key, "status": res.status, "booklet": target, "multi": bool(letters),
            "notes": notes + res.warnings, "empty": [q + 1 for q, k in enumerate(key) if not k]}


def merge_key_results(results: list[dict]) -> dict:
    """Birden fazla anahtar sayfasının (kitapçık başına bir sayfa) sonucunu tek yanıtta toplar."""
    last = dict(results[-1])
    if len(results) > 1 or last.get("multi"):
        notes = []
        for r in results:
            pre = f"{r['booklet']} kitapçığı: " if r.get("booklet") else ""
            notes += [pre + n for n in r.get("notes", [])]
        last["notes"] = notes
        last["booklets_read"] = [r.get("booklet", "") for r in results]
    return last


def read_key_file(store: Store, exam_id: str, name: str, content: bytes, booklet: str = "") -> dict:
    """Cevap anahtarı dosyasını okur; okunan anahtarı sınava yazar.  Kitapçık türü olan sınavda dosyadaki
    bütün sayfalar okunur (her sayfa bir kitapçığın anahtarı olabilir)."""
    tmp = store.page_path(exam_id, "anahtar_yukleme" + os.path.splitext(safe_name(name))[1].lower())
    with open(tmp, "wb") as f:
        f.write(content)
    last_error = "Dosyada sayfa bulunamadı."
    done: list[dict] = []
    try:
        for page_no, _total, img in pdfio.iter_pages(tmp):
            out = key_from_image(store, exam_id, img, page_no, booklet)
            if out["ok"]:
                done.append(out)
                if not out.get("multi"):
                    break
                if out.get("booklet") == booklet:
                    booklet = ""            # ekranda seçili kitapçık bir kez kullanılır; işaretsiz diğer sayfalar atlanır
            elif out.get("code") != "blank":
                last_error = out["error"]
        if done:
            return merge_key_results(done)
    except pdfio.UnsupportedFile as e:
        last_error = str(e)
    finally:
        _silent_remove(tmp)
    return {"ok": False, "error": last_error}
