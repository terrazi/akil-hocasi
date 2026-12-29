"""Program ayarları: sınav ağırlıkları, geçme kuralları ve harf notu tablosu.

Varsayılanlar Tokat Gaziosmanpaşa Üniversitesi Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav
Yönetmeliğindeki değerlerdir (dönem içi %40, dönem sonu %60, yarıyıl sonu/bütünleme en az 50,
başarı notu en az 60, buçuk ve üzeri yukarı yuvarlanır).  Hepsi Ayarlar ekranından değiştirilebilir.
"""
from __future__ import annotations

import copy
import json
import os

from . import markers as MK

FILE = "ayarlar.json"

DEFAULTS = {
    "weights": {"ara": 40.0, "kisa": 0.0, "final": 60.0},   # yüzde; toplamı 100
    "final_min": 50.0,                 # yarıyıl sonu / bütünleme sınavından alınması gereken en düşük not
    "pass_mark": 60.0,                 # başarılı sayılmak için en düşük başarı notu
    "decimals": 0,                     # başarı notu kaç ondalığa yuvarlanır (buçuk yukarı)
    "butunleme_replaces_final": True,  # bütünleme notu yarıyıl sonu notunun yerine geçer
    "mazeret_replaces_ara": True,      # mazeret sınavı notu ara sınav notu sayılır
    "show_letters": True,
    # alt sınır (dahil), harf, katsayı — büyükten küçüğe
    "letters": [[90, "AA", 4.0], [85, "BA", 3.5], [75, "BB", 3.0], [70, "CB", 2.5], [60, "CC", 2.0],
                [55, "DC", 1.5], [45, "DD", 1.0], [40, "FD", 0.5], [0, "FF", 0.0]],
    "courses": {},                     # derse özel: {ders anahtarı: {"weights": {...}, "dz": [öğrenci no, ...]}}
    "tanim": {},                       # tanımlama bilgileri (birim, bölüm, unvan…): yeni sınavlara kendiliğinden yazılır
    "id_digits": 9,                    # yeni sınavlarda öğrenci numarası hane sayısı
    "booklets": 1,                     # yeni sınavlarda kitapçık türü sayısı (1 = yok, 2–4 = A–B … A–D)
    "form": {                          # cevap kâğıdı şablonu
        "header1": "",                 # üst başlık; boşsa sınav bilgilerindeki üniversite / okul
        "header2": "",                 # ikinci başlık; boşsa bölüm – program
        "title": "",                   # form başlığı; boşsa "ÖĞRENCİ CEVAP FORMU"
        "class_label": "",             # ad kutusunun altındaki elle doldurulan kutunun etiketi; boşsa "SINIF"
        "footer": "",                  # formun sağ altındaki yazı; boşsa "BAŞARILAR DİLERİZ."
        "markers": [MK.DEFAULT] * 4,   # köşe kodları: sol üst, sağ üst, sağ alt, sol alt (bkz. markers.py)
        "fields": ["ders_kodu", "ders_adi", "sinav", "tarih", "donem", "ogretim"],   # bilgi kutusundaki alanlar
        "rules": [],                   # işaretleme kuralları; boşsa varsayılan metin
    },
}
FORM_FIELDS = [("ders_kodu", "Ders kodu"), ("ders_adi", "Ders adı"), ("sinav", "Sınav"), ("tarih", "Tarih, saat ve süre"),
               ("donem", "Dönem"), ("ogretim", "Öğretim elemanı"), ("derslik", "Derslik"), ("bolum", "Bölüm"),
               ("program", "Program"), ("birim", "Üniversite / okul")]
FORM_MAX_FIELDS = 6
FORM_MAX_RULES = 6
WEIGHT_KEYS = ("ara", "kisa", "final")
WEIGHT_LABELS = {"ara": "Ara sınav", "kisa": "Kısa sınav ve diğer", "final": "Yarıyıl sonu (final / bütünleme)"}


def _num(v, name: str, lo: float = 0.0, hi: float = 100.0) -> float:
    try:
        x = float(str(v).replace(",", "."))
    except (TypeError, ValueError):
        raise ValueError(f"{name} sayı olmalı.")
    if not (lo <= x <= hi):
        raise ValueError(f"{name} {lo:g} ile {hi:g} arasında olmalı.")
    return x


# Yeni sınavlara kendiliğinden yazılan tanımlama bilgileri (sınav bilgisi alanlarının adlarıyla)
TANIM_KEYS = ("birim", "bolum", "program", "unvan", "ogretim_elemani", "akademik_yil", "donem")


def clean_tanim(data) -> dict:
    out = {}
    for k in TANIM_KEYS:
        v = " ".join(str((data or {}).get(k) or "").split())[:120]
        if v:
            out[k] = v
    return out


def clean_weights(w: dict) -> dict:
    out = {k: _num((w or {}).get(k, 0), WEIGHT_LABELS[k] + " ağırlığı") for k in WEIGHT_KEYS}
    total = sum(out.values())
    if abs(total - 100.0) > 1e-6:
        raise ValueError(f"Ağırlıkların toplamı 100 olmalı (şu an {total:g}).")
    return out


def clean(data: dict) -> dict:
    """Arayüzden gelen ayarları doğrular; eksikleri varsayılanla tamamlar."""
    data = data or {}
    out = copy.deepcopy(DEFAULTS)
    if "weights" in data:
        out["weights"] = clean_weights(data["weights"])
    if "final_min" in data:
        out["final_min"] = _num(data["final_min"], "Yarıyıl sonu alt sınırı")
    if "pass_mark" in data:
        out["pass_mark"] = _num(data["pass_mark"], "Geçme notu")
    if "decimals" in data:
        out["decimals"] = int(_num(data["decimals"], "Ondalık basamak", 0, 2))
    for k in ("butunleme_replaces_final", "mazeret_replaces_ara", "show_letters"):
        if k in data:
            out[k] = bool(data[k])
    if "letters" in data:
        rows = []
        for row in data["letters"]:
            if not row or str(row[1] if len(row) > 1 else "").strip() == "":
                continue
            rows.append([_num(row[0], "Harf notu alt sınırı"), str(row[1]).strip().upper()[:4],
                         _num(row[2] if len(row) > 2 else 0, "Katsayı", 0, 4)])
        rows.sort(key=lambda r: -r[0])
        if not rows:
            raise ValueError("Harf notu tablosu boş olamaz.")
        if rows[-1][0] != 0:
            raise ValueError("Harf notu tablosunun en alt satırı 0'dan başlamalı (ör. 0 – FF).")
        if len({r[0] for r in rows}) != len(rows):
            raise ValueError("Harf notu tablosunda aynı alt sınır iki kez yazılmış.")
        out["letters"] = rows
    if "id_digits" in data:
        out["id_digits"] = int(_num(data["id_digits"], "Öğrenci numarası hane sayısı", 1, 12))
    if "booklets" in data:
        out["booklets"] = int(_num(data["booklets"], "Kitapçık türü sayısı", 1, 4))
    if isinstance(data.get("form"), dict):
        src, form = data["form"], out["form"]
        for k, n in (("header1", 110), ("header2", 110), ("title", 110), ("class_label", 24), ("footer", 40)):
            if k in src:
                form[k] = " ".join(str(src[k] or "").split())[:n]
        if "markers" in src:
            form["markers"] = MK.normalize_set(src["markers"])
        if "fields" in src:
            valid = [k for k, _ in FORM_FIELDS]
            fields = []
            for k in (src["fields"] or []):
                if k in valid and k not in fields:
                    fields.append(k)
            if len(fields) > FORM_MAX_FIELDS:
                raise ValueError(f"Formdaki bilgi kutusuna en fazla {FORM_MAX_FIELDS} alan sığar.")
            form["fields"] = fields
        if "rules" in src:
            raw = src["rules"]
            lines = raw.splitlines() if isinstance(raw, str) else list(raw or [])
            lines = [" ".join(str(x).split())[:105] for x in lines]
            lines = [x for x in lines if x]
            if len(lines) > FORM_MAX_RULES:
                raise ValueError(f"İşaretleme kuralları en fazla {FORM_MAX_RULES} satır olabilir.")
            form["rules"] = lines
    if isinstance(data.get("tanim"), dict):
        out["tanim"] = clean_tanim(data["tanim"])
    if isinstance(data.get("courses"), dict):
        courses = {}
        for key, val in data["courses"].items():
            if not isinstance(val, dict):
                continue
            item = {}
            if val.get("weights"):
                item["weights"] = clean_weights(val["weights"])
            dz = sorted({"".join(ch for ch in str(n) if ch.isdigit()) for n in (val.get("dz") or [])} - {""})
            if dz:
                item["dz"] = dz
            if item:
                courses[str(key)] = item
        out["courses"] = courses
    return out


def load(root: str) -> dict:
    try:
        with open(os.path.join(root, FILE), "r", encoding="utf-8") as f:
            return clean(json.load(f))
    except FileNotFoundError:
        return copy.deepcopy(DEFAULTS)
    except (ValueError, OSError):
        return copy.deepcopy(DEFAULTS)


def save(root: str, data: dict) -> dict:
    out = clean(data)
    tmp = os.path.join(root, FILE + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(root, FILE))
    return out


def absent_for(settings: dict, course_key: str | None) -> set:
    """Bir derste devamsız (DZ) işaretlenen öğrenci numaraları."""
    return set(((settings.get("courses") or {}).get(course_key or "") or {}).get("dz") or [])


def weights_for(settings: dict, course_key: str | None) -> tuple[dict, bool]:
    """Bir ders için geçerli ağırlıklar ve bunların derse özel olup olmadığı."""
    override = (settings.get("courses") or {}).get(course_key or "")
    if override and override.get("weights"):
        return dict(override["weights"]), True
    return dict(settings["weights"]), False
