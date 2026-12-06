"""Sınıf listesi okuma: Excel (.xlsx), CSV/TXT ya da yapıştırılmış metin."""
from __future__ import annotations

import csv
import io
import os
import re

from . import model as M

_TR_LOWER = str.maketrans("IİŞĞÜÖÇ", "ıişğüöç")


def _norm(text) -> str:
    return re.sub(r"\s+", " ", str(text or "").translate(_TR_LOWER).lower()).strip()


def _looks_like_no(v) -> bool:
    s = M.normalize_no(v)
    return 4 <= len(s) <= 15 and len(s) >= len(re.sub(r"\s", "", str(v).split(".")[0])) - 1


def _is_name(v) -> bool:
    s = str(v or "").strip()
    letters = sum(1 for ch in s if ch.isalpha())
    digits = sum(1 for ch in s if ch.isdigit())
    return letters >= 2 and letters > digits


def rows_to_roster(rows: list[list]) -> list[dict]:
    """Tablo satırlarından (hücre listeleri) numara ve ad sütunlarını bulur."""
    rows = [[("" if c is None else c) for c in r] for r in rows if r and any(str(c or "").strip() for c in r)]
    if not rows:
        return []
    width = max(len(r) for r in rows)
    rows = [list(r) + [""] * (width - len(r)) for r in rows]

    no_col = name_col = ad_col = soyad_col = None
    start = 0
    for i, r in enumerate(rows[:20]):
        cells = [_norm(c) for c in r]
        hit_no = [j for j, c in enumerate(cells)
                  if c in ("no", "numara", "öğrenci no", "ogrenci no", "öğrenci numarası", "ogrenci numarasi",
                           "okul no", "öğr. no", "öğr no", "numarası", "öğrenci no.") or
                  (("öğrenci" in c or "ogrenci" in c or "okul" in c) and ("no" in c.split() or "numara" in c))]
        if not hit_no:
            continue
        no_col = hit_no[0]
        for j, c in enumerate(cells):
            if c in ("ad soyad", "adı soyadı", "adi soyadi", "ad-soyad", "ad / soyad", "adı-soyadı", "isim",
                     "ad soyadı", "öğrenci adı soyadı", "öğrenci ad soyad", "adı ve soyadı", "ad ve soyad"):
                name_col = j
            elif c in ("ad", "adı", "adi", "öğrenci adı", "isim"):
                ad_col = j
            elif c in ("soyad", "soyadı", "soyadi", "öğrenci soyadı"):
                soyad_col = j
        start = i + 1
        break

    if no_col is None:  # başlık yok: en çok numaraya benzeyen sütun
        best, best_n = None, 0
        for j in range(width):
            n = sum(1 for r in rows if _looks_like_no(r[j]))
            if n > best_n:
                best, best_n = j, n
        if best is None or best_n == 0:
            return []
        no_col = best
    if name_col is None and ad_col is None:
        # numaradan sonraki ilk iki metin sütunu
        cands = []
        for j in list(range(no_col + 1, width)) + list(range(0, no_col)):
            n = sum(1 for r in rows[start:] if _is_name(r[j]))
            if n >= max(1, 0.6 * len(rows[start:])):
                cands.append(j)
        if cands:
            ad_col = cands[0]
            if len(cands) > 1 and cands[1] == cands[0] + 1:
                soyad_col = cands[1]

    out, seen = [], set()
    for r in rows[start:]:
        no = M.normalize_no(r[no_col])
        if not no or len(no) < 3:
            continue
        if name_col is not None:
            name = str(r[name_col] or "").strip()
        else:
            parts = [str(r[c] or "").strip() for c in (ad_col, soyad_col) if c is not None]
            name = " ".join(p for p in parts if p)
        name = re.sub(r"\s+", " ", name)
        if no in seen:
            continue
        seen.add(no)
        out.append({"no": no, "ad": name})
    return out


def parse_text(text: str) -> list[dict]:
    """Yapıştırılmış metin: her satırda numara ve ad (sekme, noktalı virgül, virgül ya da boşlukla ayrılmış)."""
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n").lstrip("﻿")
    lines = [ln for ln in text.split("\n") if ln.strip()]
    if not lines:
        return []
    sample = "\n".join(lines[:20])
    delim = None
    for d in ("\t", ";", "|", ","):
        if sum(1 for ln in lines[:20] if d in ln) >= max(1, 0.7 * min(20, len(lines))):
            delim = d
            break
    if delim:
        rows = list(csv.reader(io.StringIO(text), delimiter=delim))
    else:
        rows = []
        for ln in lines:
            m = re.match(r"\s*(\d[\d\s]*\d|\d)\s+(.*)$", ln)
            rows.append([m.group(1), m.group(2)] if m else [ln.strip()])
    del sample
    return rows_to_roster(rows)


def parse_file(path: str, data: bytes | None = None) -> list[dict]:
    ext = os.path.splitext(path)[1].lower()
    if data is None:
        with open(path, "rb") as f:
            data = f.read()
    if ext in (".xlsx", ".xlsm"):
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
        best: list[dict] = []
        for ws in wb.worksheets:
            rows = [list(r) for r in ws.iter_rows(values_only=True)]
            got = rows_to_roster(rows)
            if len(got) > len(best):
                best = got
        wb.close()
        return best
    if ext == ".xls":
        raise ValueError("Eski biçimli .xls dosyası okunamıyor. Dosyayı Excel'de açıp .xlsx olarak kaydedin "
                         "ya da hücreleri kopyalayıp listeye yapıştırın.")
    if ext in (".csv", ".txt", ".tsv"):
        for enc in ("utf-8-sig", "cp1254", "latin-1"):
            try:
                return parse_text(data.decode(enc))
            except UnicodeDecodeError:
                continue
    raise ValueError("Sınıf listesi için .xlsx, .csv ya da .txt dosyası yükleyin.")
