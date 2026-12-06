"""Excel / CSV / yapıştırılmış metinden içe aktarma: sınav notları ve cevap anahtarı."""
from __future__ import annotations

import csv
import io
import os
import re

from . import model as M
from . import roster as R

SCORE_WORDS = ("puan", "puanı", "not", "notu", "sonuç", "sonuc", "toplam", "başarı", "basari", "vize", "final",
               "bütünleme", "butunleme", "ödev", "odev", "proje", "uygulama", "sınav", "sinav")
SKIP_WORDS = ("gr", "girmedi", "dz", "devamsız", "devamsiz", "-", "—", "–", "")


def table_from_text(text: str) -> list[list]:
    """Yapıştırılmış metni satır/sütunlara ayırır (sekme, noktalı virgül, dikey çizgi ya da virgül)."""
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n").lstrip("﻿")
    lines = [ln for ln in text.split("\n") if ln.strip()]
    if not lines:
        return []
    for d in ("\t", ";", "|"):
        if sum(1 for ln in lines[:30] if d in ln) >= max(1, 0.7 * min(30, len(lines))):
            return [[c.strip() for c in row] for row in csv.reader(io.StringIO("\n".join(lines)), delimiter=d)]
    rows = []
    for ln in lines:      # ayraç yok: "numara ad soyad puan" ya da "soru cevap"
        rows.append(ln.split())
    return rows


def tables_from_file(name: str, data: bytes) -> list[list[list]]:
    """Dosyadaki tabloları (Excel'de her sayfa ayrı) hücre listeleri olarak döndürür."""
    ext = os.path.splitext(name)[1].lower()
    if ext in (".xlsx", ".xlsm"):
        import openpyxl
        try:
            wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
        except Exception as e:
            raise ValueError(f"Excel dosyası açılamadı: {e}")
        tables = [[list(r) for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets]
        wb.close()
        return tables
    if ext == ".xls":
        raise ValueError("Eski biçimli .xls dosyası okunamıyor. Dosyayı Excel'de açıp .xlsx olarak kaydedin "
                         "ya da hücreleri kopyalayıp yapıştırın.")
    if ext in (".csv", ".txt", ".tsv"):
        for enc in ("utf-8-sig", "cp1254", "latin-1"):
            try:
                text = data.decode(enc)
            except UnicodeDecodeError:
                continue
            if ext == ".csv" and "\t" not in text and ";" not in text and "|" not in text:
                return [[[c.strip() for c in row] for row in csv.reader(io.StringIO(text)) if row]]
            return [table_from_text(text)]
    raise ValueError("Excel (.xlsx) ya da .csv dosyası yükleyin.")


def _number(v):
    if v is None or isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v)
    s = str(v).strip().replace(" ", "")
    if not s:
        return None
    if "," in s and "." not in s:
        s = s.replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return None


# ---------------------------------------------------------------- sınav notları

def scores_from_table(rows: list[list], max_points: float = 100.0) -> tuple[list[dict], int]:
    """Tablodan (numara, ad, puan) üçlülerini çıkarır.  Dönen değer: (notlar, puanı okunamayan satır sayısı)."""
    rows = [[("" if c is None else c) for c in r] for r in rows if r and any(str(c or "").strip() for c in r)]
    if not rows:
        return [], 0
    width = max(len(r) for r in rows)
    rows = [list(r) + [""] * (width - len(r)) for r in rows]
    # ayraçsız yapıştırma: "202601001 Ayşe Yılmaz 85" → ortadaki kelimeler ad
    if all(len([c for c in r if str(c).strip()]) >= 2 for r in rows) and all(R._looks_like_no(r[0]) for r in rows) \
            and all(_number(next(c for c in reversed(r) if str(c).strip())) is not None for r in rows) and width > 3:
        packed = []
        for r in rows:
            cells = [str(c).strip() for c in r if str(c).strip()]
            packed.append([cells[0], " ".join(cells[1:-1]), cells[-1]])
        rows, width = packed, 3

    no_col = score_col = None
    name_cols: list[int] = []
    start = 0
    for i, r in enumerate(rows[:20]):
        cells = [R._norm(c) for c in r]
        hit = [j for j, c in enumerate(cells) if c in ("no", "numara", "öğrenci no", "ogrenci no", "öğrenci numarası",
                                                       "okul no", "öğr. no", "öğr no", "numarası", "öğrenci no.")
               or (("öğrenci" in c or "ogrenci" in c or "okul" in c) and ("no" in c.split() or "numara" in c))]
        if not hit:
            continue
        no_col, start = hit[0], i + 1
        for j, c in enumerate(cells):
            if j == no_col:
                continue
            words = re.split(r"[\s/()\-.:]+", c)
            if c in ("ad soyad", "adı soyadı", "adi soyadi", "ad-soyad", "isim", "ad soyadı", "adı ve soyadı", "ad",
                     "adı", "adi", "soyad", "soyadı", "soyadi", "öğrenci adı soyadı", "öğrenci adı", "öğrenci soyadı"):
                name_cols.append(j)
            elif any(w in SCORE_WORDS for w in words) and "no" not in words:
                score_col = j if score_col is None else score_col
        break
    data_rows = rows[start:]
    if no_col is None:
        best, best_n = None, 0
        for j in range(width):
            n = sum(1 for r in rows if R._looks_like_no(r[j]))
            if n > best_n:
                best, best_n = j, n
        if best is None:
            return [], 0
        no_col = best
    if not name_cols:
        for j in range(width):
            if j != no_col and sum(1 for r in data_rows if R._is_name(r[j])) >= max(1, 0.6 * len(data_rows)):
                name_cols.append(j)
                if len(name_cols) == 2:
                    break
    if score_col is None:      # başlık yok: sağdan başlayarak çoğu sayı olan ilk sütun
        for j in range(width - 1, -1, -1):
            if j == no_col or j in name_cols:
                continue
            nums = [_number(r[j]) for r in data_rows]
            ok = [x for x in nums if x is not None]
            if ok and len(ok) >= 0.6 * len(data_rows) and max(ok) <= max(max_points, 100.0) * 1.0001:
                score_col = j
                break
    if score_col is None:
        raise ValueError("Puan sütunu bulunamadı. Tabloda öğrenci numarası ile birlikte bir puan sütunu olmalı.")

    out, seen, skipped = [], set(), 0
    for r in data_rows:
        no = M.normalize_no(r[no_col])
        if not no or len(no) < 3:
            continue
        raw = r[score_col]
        val = _number(raw)
        if val is None:
            if R._norm(raw) not in SKIP_WORDS:
                skipped += 1
            continue
        if val < 0 or val > max_points + 1e-9:
            raise ValueError(f"{no} numaralı öğrencinin puanı ({val:g}) 0 ile {max_points:g} arasında değil. "
                             "Sınav 100 üzerinden değilse “tam not” kutusunu düzeltin.")
        if no in seen:
            continue
        seen.add(no)
        name = re.sub(r"\s+", " ", " ".join(str(r[c] or "").strip() for c in name_cols)).strip()
        out.append({"no": no, "ad": name, "puan": val})
    return out, skipped


def scores_from_file(name: str, data: bytes, max_points: float = 100.0) -> tuple[list[dict], int]:
    best, best_skipped, error = [], 0, None
    for table in tables_from_file(name, data):
        try:
            got, skipped = scores_from_table(table, max_points)
        except ValueError as e:
            error = e
            continue
        if len(got) > len(best):
            best, best_skipped = got, skipped
    if not best and error:
        raise error
    return best, best_skipped


# ---------------------------------------------------------------- cevap anahtarı

def key_from_table(rows: list[list], spec) -> tuple[list[str], dict, list[str]]:
    """Tablodan cevap anahtarını (ve varsa puanları) çıkarır.

    Kabul edilen biçimler: (soru no, cevap[, puan]) satırları ya da tek hücrede/satırda harf dizisi
    ("ABCDA…").  Dönen değer: (anahtar, {soru: puan}, notlar).
    """
    rows = [[("" if c is None else str(c).strip()) for c in r] for r in rows if r and any(str(c or "").strip() for c in r)]
    n = spec.n_questions
    key = [""] * n
    points: dict = {}
    notes: list[str] = []
    if not rows:
        raise ValueError("Dosyada cevap anahtarı bulunamadı.")

    def norm_answer(q: int, raw: str) -> str:
        a = raw.strip().upper().replace("İ", "I")
        if a in ("*", "IPTAL", "İPTAL", "X"):
            return M.KEY_CANCEL
        if spec.types[q] == "T":
            a = {"DOGRU": "D", "DOĞRU": "D", "YANLIS": "Y", "YANLIŞ": "Y", "TRUE": "D", "FALSE": "Y", "T": "D", "F": "Y"}.get(a, a)
        return a

    flat = [c for r in rows for c in r if c]
    joined = "".join(flat).upper().replace(" ", "")
    if re.fullmatch(r"[A-EY*]+", joined) and len(joined) == n:
        seq = list(joined)          # harf dizisi
        pairs = [(q, seq[q], None) for q in range(n)]
    else:
        pairs = []
        for r in rows:
            cells = [c for c in r]
            num = next((i for i, c in enumerate(cells) if re.fullmatch(r"\d{1,3}\.?", c)), None)
            if num is None:
                continue            # başlık ya da açıklama satırı
            q = int(cells[num].rstrip(".")) - 1
            rest = [c for c in cells[num + 1:] if c]
            if not rest:
                continue
            pairs.append((q, rest[0], _number(rest[1]) if len(rest) > 1 else None))
    if not pairs:
        raise ValueError("Cevap anahtarı okunamadı. Her satırda soru numarası ve doğru şık olmalı (ör. 1, A).")
    for q, raw, pts in pairs:
        if not (0 <= q < n):
            notes.append(f"{q + 1}. soru sınav tanımında yok; atlandı.")
            continue
        a = norm_answer(q, raw)
        if a == M.KEY_CANCEL or a in spec.options(q):
            key[q] = a
        else:
            notes.append(f"{q + 1}. sorunun cevabı ({raw}) bu sorunun şıklarında yok; boş bırakıldı.")
        if pts is not None and pts >= 0:
            points[q] = pts
    return key, points, notes


def key_from_file(name: str, data: bytes, spec) -> tuple[list[str], dict, list[str]]:
    error = None
    for table in tables_from_file(name, data):
        try:
            return key_from_table(table, spec)
        except ValueError as e:
            error = e
    raise error or ValueError("Dosyada cevap anahtarı bulunamadı.")
