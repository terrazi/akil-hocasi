"""Sınav tanımı: bilgiler, sorular, cevap anahtarı, sınıf listesi."""
from __future__ import annotations

import datetime as _dt
import re
import uuid

from . import layout as L

INFO_FIELDS = [
    ("birim", "Üniversite / Okul"),
    ("bolum", "Bölüm"),
    ("program", "Program"),
    ("ders_kodu", "Ders Kodu"),
    ("ders_adi", "Ders Adı"),
    ("sinav_turu", "Sınav Türü"),
    ("sinav_adi", "Sınav Tanımı"),
    ("tarih", "Sınav Tarihi"),
    ("saat", "Sınav Saati"),
    ("sure", "Süre (dk)"),
    ("akademik_yil", "Akademik Yıl"),
    ("donem", "Dönem"),
    ("unvan", "Unvan"),
    ("ogretim_elemani", "Öğretim Elemanı"),
    ("derslik", "Derslik"),
    ("aciklama", "Açıklama"),
]
UNVANLAR = ["Öğr. Gör.", "Öğr. Gör. Dr.", "Dr. Öğr. Üyesi", "Doç. Dr.", "Prof. Dr.", "Arş. Gör.", "Arş. Gör. Dr."]
SINAV_TURLERI = ["Ara Sınav", "Final", "Bütünleme", "Mazeret Sınavı", "Kısa Sınav", "Tek Ders Sınavı", "Diğer"]

KEY_CANCEL = "*"   # iptal edilen soru: herkes tam puan alır


def new_exam(n_questions: int = 20, n_options: int = 5, id_digits: int = 9) -> dict:
    today = _dt.date.today()
    year = today.year if today.month >= 8 else today.year - 1
    exam = {
        "uid": uuid.uuid4().hex[:10],
        "created": _dt.datetime.now().isoformat(timespec="seconds"),
        "updated": _dt.datetime.now().isoformat(timespec="seconds"),
        "info": {k: "" for k, _ in INFO_FIELDS},
        "n_options": n_options,
        "id_digits": id_digits,
        "questions": [],
        "key": [],
        "booklets": 1,      # kitapçık türü sayısı (1 = yok)
        "keys": {},         # A dışındaki kitapçıkların anahtarları: {"B": [...], ...}; A'nınki "key"
        "roster": [],
    }
    exam["info"].update({
        "sinav_turu": "Ara Sınav",
        "tarih": today.isoformat(),
        "akademik_yil": f"{year}-{year + 1}",
        "donem": "Güz" if today.month >= 8 or today.month == 1 else "Bahar",
    })
    set_question_count(exam, n_questions)
    distribute_points(exam, 100.0)
    return exam


def set_question_count(exam: dict, n: int) -> None:
    """Soru sayısını değiştirir; var olan soruların türü, puanı ve anahtarı korunur."""
    n = int(n)
    qs = exam.setdefault("questions", [])
    key = exam.setdefault("key", [])
    default_points = qs[-1]["points"] if qs else 0.0
    while len(qs) < n:
        qs.append({"type": "M", "points": default_points})
    del qs[n:]
    while len(key) < n:
        key.append("")
    del key[n:]


def distribute_points(exam: dict, total: float = 100.0) -> None:
    n = len(exam["questions"])
    for q in exam["questions"]:
        q["points"] = total / n if n else 0.0


def types_string(exam: dict) -> str:
    return "".join("T" if q.get("type") == "T" else "M" for q in exam["questions"])


def form_spec(exam: dict, kind: int = L.KIND_STUDENT) -> L.FormSpec:
    return L.FormSpec(
        n_questions=len(exam["questions"]),
        n_options=int(exam["n_options"]),
        types=types_string(exam),
        id_digits=int(exam["id_digits"]),
        exam_code=L.exam_code_from_uid(exam["uid"]),
        kind=kind,
        n_booklets=n_booklets(exam),
    )


def n_booklets(exam: dict) -> int:
    try:
        return int(exam.get("booklets") or 1)
    except (TypeError, ValueError):
        return 1


def booklet_letters(exam: dict) -> str:
    """Sınavın kitapçık harfleri; kitapçık türü yoksa boş."""
    n = n_booklets(exam)
    return L.BOOKLET_LETTERS[:n] if 1 < n <= L.MAX_BOOKLETS else ""


def is_booklet(exam: dict, booklet) -> bool:
    """Verilen değer bu sınavın kitapçık harflerinden biri mi?"""
    return isinstance(booklet, str) and len(booklet) == 1 and booklet in booklet_letters(exam)


def key_for(exam: dict, booklet: str = "") -> list:
    """Verilen kitapçığın cevap anahtarı (kitapçık yoksa ya da A ise ana anahtar)."""
    if booklet != "A" and is_booklet(exam, booklet):
        return (exam.get("keys") or {}).get(booklet) or []
    return exam.get("key", [])


def set_key(exam: dict, booklet: str, key: list) -> None:
    if booklet != "A" and is_booklet(exam, booklet):
        exam.setdefault("keys", {})[booklet] = list(key)
    else:
        exam["key"] = list(key)


def total_points(exam: dict) -> float:
    return float(sum(float(q.get("points") or 0) for q in exam["questions"]))


def validate(exam: dict) -> list[str]:
    """Tanımdaki sorunları Türkçe cümleler olarak döndürür (boş liste = sorun yok)."""
    problems = []
    n = len(exam.get("questions", []))
    if n < 1:
        problems.append("En az bir soru olmalı.")
        return problems
    try:
        form_spec(exam)
    except ValueError as e:
        problems.append(str(e))
    for i, q in enumerate(exam["questions"], 1):
        try:
            p = float(q.get("points"))
        except (TypeError, ValueError):
            problems.append(f"{i}. sorunun puanı sayı değil.")
            continue
        if p < 0:
            problems.append(f"{i}. sorunun puanı eksi olamaz.")
    return problems


def key_problems(exam: dict) -> list[str]:
    """Cevap anahtarındaki eksikleri döndürür."""
    problems = []
    spec = form_spec(exam)
    for b in (booklet_letters(exam) or [""]):
        key = key_for(exam, b)
        pre = f"{b} kitapçığı: " if b else ""
        missing = []
        for q in range(spec.n_questions):
            k = key[q] if q < len(key) else ""
            if k == KEY_CANCEL:
                continue
            if not k:
                missing.append(q + 1)
            elif k not in spec.options(q):
                problems.append(f"{pre}{q + 1}. sorunun anahtarı ({k}) bu sorunun şıklarında yok.")
        if len(missing) == spec.n_questions and b:
            problems.append(f"{pre}cevap anahtarı girilmemiş.")
        elif missing:
            nums = ", ".join(str(m) for m in missing[:15]) + (" …" if len(missing) > 15 else "")
            problems.append(f"{pre}{'c' if b else 'C'}evap anahtarında {len(missing)} soru boş: {nums}")
    return problems


def clean_key(exam: dict) -> None:
    """Soru türü değişince anahtardaki uyumsuz harfleri temizler."""
    spec = form_spec(exam)
    exam["booklets"] = spec.n_booklets
    extra = exam.get("keys") if isinstance(exam.get("keys"), dict) else {}
    exam["keys"] = {b: list(extra.get(b) or []) for b in spec.booklets[1:]}     # fazlalık kitapçıkların anahtarı atılır
    for key in [exam.setdefault("key", [])] + list(exam["keys"].values()):
        while len(key) < spec.n_questions:
            key.append("")
        del key[spec.n_questions:]
        for q in range(spec.n_questions):
            key[q] = str(key[q] or "")
            if key[q] not in ("", KEY_CANCEL) and key[q] not in spec.options(q):
                key[q] = ""


def format_date(value: str) -> str:
    """'2026-12-06' → '06.12.2026'; tanınmayan değer olduğu gibi kalır."""
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", (value or "").strip())
    return f"{m.group(3)}.{m.group(2)}.{m.group(1)}" if m else (value or "").strip()


def exam_title(exam: dict) -> str:
    info = exam["info"]
    parts = [info.get("ders_kodu", "").strip(), info.get("ders_adi", "").strip()]
    head = " ".join(p for p in parts if p)
    sinav = sinav_label(exam)
    return " – ".join(p for p in (head, sinav) if p) or "Adsız sınav"


def sinav_label(exam: dict) -> str:
    info = exam["info"]
    tur = info.get("sinav_turu", "").strip()
    ad = info.get("sinav_adi", "").strip()
    if tur and ad and ad.lower() != tur.lower():
        return f"{tur} – {ad}"
    return tur or ad


def instructor_label(exam: dict) -> str:
    """Unvan ve ad soyad birlikte: 'Öğr. Gör. Ad Soyad'."""
    info = exam["info"]
    unvan = (info.get("unvan") or "").strip()
    ad = (info.get("ogretim_elemani") or "").strip()
    if unvan and ad.lower().startswith(unvan.lower()):
        return ad                                  # unvan ad alanına da yazılmışsa yineleme
    return " ".join(p for p in (unvan, ad) if p)


def date_time_label(exam: dict) -> str:
    info = exam["info"]
    return " ".join(p for p in (format_date(info.get("tarih", "")), info.get("saat", "").strip()) if p)


_TR_MAP = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
_FOLD = str.maketrans("çğıöşüâîû", "cgiosuaiu")


def fold(text) -> str:
    """Aramada büyük/küçük harf ve Türkçe karakter farkını yok sayar: 'ŞAHİN' → 'sahin'."""
    s = str(text or "").replace("İ", "i").replace("I", "ı").lower()
    return s.translate(_FOLD)


def unit_label(exam: dict) -> str:
    info = exam["info"]
    return " – ".join(v for v in ((info.get(k) or "").strip() for k in ("birim", "bolum", "program")) if v)


def slugify(text: str, maxlen: int = 48) -> str:
    text = (text or "").translate(_TR_MAP)
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-")
    return text[:maxlen].strip("-") or "sinav"


def normalize_no(value) -> str:
    """Öğrenci numarasını yalnızca rakamlardan oluşan metne çevirir."""
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return re.sub(r"\D", "", str(value))
