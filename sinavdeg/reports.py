"""Bütün sınavlar üzerinde arama ve raporlama: öğrenci, bölüm, program, ders,
sınav, dönem ve öğretim elemanı bazında özetler; Excel'e aktarma."""
from __future__ import annotations

import datetime as _dt
import os
import statistics
from collections import Counter, OrderedDict

import xlsxwriter

from . import APP_NAME, __version__
from . import grading as G
from . import model as M

EMPTY = "(belirtilmemiş)"
fold = M.fold

# gruplama anahtarı → (kayıt alanı, başlık)
GROUPS = OrderedDict([
    ("ogrenci", ("student_no", "Öğrenci")),
    ("ders", ("ders", "Ders")),
    ("bolum", ("bolum", "Bölüm")),
    ("program", ("program", "Program")),
    ("sinav", ("exam_id", "Sınav")),
    ("donem", ("donem", "Dönem")),
    ("ogretim", ("ogretim", "Öğretim Elemanı")),
])
FILTER_FIELDS = ("bolum", "program", "ders", "donem", "tur", "ogretim")


def collect(store) -> tuple[list[dict], list[dict]]:
    """Bütün sınavlardaki değerlendirilmiş kâğıtları tek listede toplar.

    Dönen değer: (kayıtlar, rapora girmeyen sınavlar).
    """
    records, skipped = [], []
    for item in store.list_exams():
        eid = item["id"]
        try:
            exam, rows, _ = store.rows(eid)
        except Exception:
            continue
        if not rows:
            continue
        if M.key_problems(exam):
            skipped.append({"id": eid, "title": item["title"], "reason": "Cevap anahtarı eksik", "papers": len(rows)})
            continue
        info = exam["info"]
        g = lambda k: (info.get(k) or "").strip()   # noqa: E731
        total_points = M.total_points(exam)
        ders = " – ".join(v for v in (g("ders_kodu"), g("ders_adi")) if v) or EMPTY
        base = {
            "exam_id": eid,
            "exam": M.exam_title(exam),
            "birim": g("birim"),
            "bolum": g("bolum") or EMPTY,
            "program": g("program") or EMPTY,
            "ders": ders,
            "sinav": M.sinav_label(exam) or EMPTY,
            "tur": g("sinav_turu") or EMPTY,
            "tarih": g("tarih"),
            "tarih_label": M.date_time_label(exam),
            "donem": " ".join(v for v in (g("akademik_yil"), g("donem")) if v) or EMPTY,
            "ogretim": M.instructor_label(exam) or EMPTY,
            "total_points": total_points,
        }
        for r in rows:
            pct = (r["total"] / total_points * 100.0) if total_points > 0 else None
            rec = dict(base)
            rec.update({
                "paper_id": r["id"],
                "student_no": r["student_no"] or "",
                "name": r["name"] or "",
                "total": r["total"],
                "pct": pct,
                "dogru": r["dogru"], "yanlis": r["yanlis"], "bos": r["bos"],
                "needs_review": r["needs_review"],
            })
            rec["_hay"] = fold(" ".join([rec["student_no"], rec["name"], ders, rec["sinav"], rec["bolum"],
                                         rec["program"], rec["birim"], rec["donem"], rec["ogretim"]]))
            records.append(rec)
    return records, skipped


def _num(v):
    try:
        return float(str(v).replace(",", "."))
    except (TypeError, ValueError):
        return None


def clean_filters(f: dict | None) -> dict:
    f = f or {}
    out = {"q": str(f.get("q") or "").strip()}
    for k in FILTER_FIELDS:
        out[k] = str(f.get(k) or "").strip()
    out["d1"] = str(f.get("d1") or "").strip()
    out["d2"] = str(f.get("d2") or "").strip()
    out["pmin"] = _num(f.get("pmin")) if str(f.get("pmin") or "").strip() != "" else None
    out["pmax"] = _num(f.get("pmax")) if str(f.get("pmax") or "").strip() != "" else None
    return out


def apply_filters(records: list[dict], f: dict) -> list[dict]:
    f = clean_filters(f)
    tokens = [t for t in fold(f["q"]).split() if t]
    out = []
    for r in records:
        if tokens and not all(t in r["_hay"] for t in tokens):
            continue
        if any(f[k] and r[k] != f[k] for k in FILTER_FIELDS):
            continue
        if f["d1"] and (not r["tarih"] or r["tarih"] < f["d1"]):
            continue
        if f["d2"] and (not r["tarih"] or r["tarih"] > f["d2"]):
            continue
        if f["pmin"] is not None and (r["pct"] is None or r["pct"] < f["pmin"] - 1e-9):
            continue
        if f["pmax"] is not None and (r["pct"] is None or r["pct"] > f["pmax"] + 1e-9):
            continue
        out.append(r)
    return out


def options(records: list[dict]) -> dict:
    """Süzgeç listelerinde gösterilecek seçenekler."""
    return {k: sorted({r[k] for r in records}, key=fold) for k in FILTER_FIELDS}


def _stats(recs: list[dict]) -> dict:
    pcts = [r["pct"] for r in recs if r["pct"] is not None]
    return {
        "papers": len(recs),
        "students": len({r["student_no"] for r in recs if r["student_no"]}),
        "exams": len({r["exam_id"] for r in recs}),
        "avg": statistics.fmean(pcts) if pcts else None,
        "max": max(pcts) if pcts else None,
        "min": min(pcts) if pcts else None,
    }


def group(records: list[dict], by: str) -> list[dict]:
    """Kayıtları verilen ölçüte göre gruplar; her grup için sayı ve puan özetleri üretir.

    Puanlar sınavlar arasında karşılaştırılabilsin diye 100 üzerinden hesaplanır.
    """
    field = GROUPS[by][0]
    buckets: OrderedDict = OrderedDict()
    for r in records:
        buckets.setdefault(r[field] or "", []).append(r)
    out = []
    for key, recs in buckets.items():
        row = {"key": key, **_stats(recs)}
        first = recs[0]
        if by == "ogrenci":
            names = Counter(r["name"] for r in recs if r["name"])
            row["label"] = key or "(numarasız)"
            row["name"] = names.most_common(1)[0][0] if names else ""
        elif by == "sinav":
            row.update(label=first["exam"], ders=first["ders"], sinav=first["sinav"], tarih=first["tarih"],
                       tarih_label=first["tarih_label"], total_points=first["total_points"], donem=first["donem"])
        else:
            row["label"] = key
        out.append(row)
    if by == "sinav":
        out.sort(key=lambda g: (g["tarih"] or "", fold(g["label"])), reverse=True)
    elif by == "ogrenci":
        out.sort(key=lambda g: (0 if g["key"].isdigit() else 1, g["key"].zfill(20)))
    else:
        out.sort(key=lambda g: fold(g["label"]))
    return out


def sort_records(records: list[dict]) -> list[dict]:
    return sorted(records, key=lambda r: (r["tarih"] or "", fold(r["ders"]), fold(r["sinav"]),
                                          0 if r["student_no"].isdigit() else 1, r["student_no"].zfill(20)))


def build(store, filters: dict | None = None, limit: int = 2000) -> dict:
    """Arayüz için: süzülmüş kayıtlar, bütün gruplamalar ve özet."""
    all_records, skipped = collect(store)
    f = clean_filters(filters)
    recs = sort_records(apply_filters(all_records, f))
    public = [{k: v for k, v in r.items() if not k.startswith("_")} for r in recs[:limit]]
    return {
        "filters": f,
        "options": options(all_records),
        "summary": {**_stats(recs), "all_papers": len(all_records)},
        "records": public,
        "truncated": max(0, len(recs) - limit),
        "groups": {by: group(recs, by) for by in GROUPS},
        "skipped": skipped,
    }


def describe_filters(f: dict) -> list[tuple[str, str]]:
    f = clean_filters(f)
    labels = {"bolum": "Bölüm", "program": "Program", "ders": "Ders", "donem": "Dönem", "tur": "Sınav türü",
              "ogretim": "Öğretim elemanı"}
    out = []
    if f["q"]:
        out.append(("Arama", f["q"]))
    for k in FILTER_FIELDS:
        if f[k]:
            out.append((labels[k], f[k]))
    if f["d1"] or f["d2"]:
        out.append(("Tarih aralığı", f"{M.format_date(f['d1']) or '…'} – {M.format_date(f['d2']) or '…'}"))
    if f["pmin"] is not None or f["pmax"] is not None:
        lo = "…" if f["pmin"] is None else f"{f['pmin']:g}"
        hi = "…" if f["pmax"] is None else f"{f['pmax']:g}"
        out.append(("Puan aralığı (100 üzerinden)", f"{lo} – {hi}"))
    return out


def export(store, filters: dict | None, path: str) -> dict:
    """Süzülmüş kayıtları ve bütün gruplamaları tek Excel dosyasına yazar."""
    all_records, skipped = collect(store)
    f = clean_filters(filters)
    recs = sort_records(apply_filters(all_records, f))
    summary = _stats(recs)

    wb = xlsxwriter.Workbook(path)
    wb.set_properties({"title": "Sınav raporu", "comments": f"{APP_NAME} {__version__} ile üretildi"})
    base = {"font_name": "Arial", "font_size": 10, "valign": "vcenter"}
    fm = lambda **kw: wb.add_format({**base, **kw})   # noqa: E731
    f_title = fm(bold=True, font_size=14)
    f_head = fm(bold=True, font_color="#FFFFFF", bg_color="#1F4E78", border=1, align="center", text_wrap=True)
    f_text = fm(border=1, border_color="#BFBFBF")
    f_no = fm(border=1, border_color="#BFBFBF", num_format="@")
    f_int = fm(border=1, border_color="#BFBFBF", align="center", num_format="0")
    f_num = fm(border=1, border_color="#BFBFBF", align="center", num_format="0.00")
    f_label = fm(bold=True)
    f_plain = fm()
    f_stat = fm(num_format="0.00")
    f_cnt = fm(num_format="0")

    def table(ws, top: int, heads: list[tuple[str, float]], rows: list[list], kinds: str) -> None:
        ws.set_row(top, 30)
        for c, (h, width) in enumerate(heads):
            ws.write(top, c, h, f_head)
            ws.set_column(c, c, width)
        for i, row in enumerate(rows, top + 1):
            for c, (v, kind) in enumerate(zip(row, kinds)):
                if v is None or v == "":
                    ws.write_blank(i, c, None, f_text)
                elif kind == "n":
                    ws.write_string(i, c, str(v), f_no)
                elif kind == "i":
                    ws.write_number(i, c, v, f_int)
                elif kind == "f":
                    ws.write_number(i, c, v, f_num)
                else:
                    ws.write_string(i, c, str(v), f_text)
        ws.freeze_panes(top + 1, 0)
        if rows:
            ws.autofilter(top, 0, top + len(rows), len(heads) - 1)
        ws.set_landscape()
        ws.set_paper(9)
        ws.fit_to_pages(1, 0)
        ws.repeat_rows(top)

    # --- Kayıtlar
    ws = wb.add_worksheet("Kayıtlar")
    heads = [("Öğrenci No", 15), ("Adı Soyadı", 26), ("Bölüm", 26), ("Program", 26), ("Ders", 30), ("Sınav", 18),
             ("Tarih", 16), ("Dönem", 16), ("Öğretim Elemanı", 24), ("Doğru", 8), ("Yanlış", 8), ("Boş", 8),
             ("Puan", 9), ("Sınavın Toplam Puanı", 12), ("100 Üzerinden", 11)]
    rows = [[r["student_no"], r["name"], r["bolum"], r["program"], r["ders"], r["sinav"], r["tarih_label"], r["donem"],
             r["ogretim"], r["dogru"], r["yanlis"], r["bos"], r["total"], r["total_points"], r["pct"]] for r in recs]
    table(ws, 0, heads, rows, "nssssssssiiifff")

    # --- gruplamalar
    def group_sheet(name: str, by: str, first_heads: list[tuple[str, float]], first_cols) -> None:
        ws_ = wb.add_worksheet(name)
        per_student = by == "ogrenci"           # öğrenci sayfasında "öğrenci sayısı" sütunu anlamsız
        counts = [("Sınav Sayısı", 9)] + ([] if per_student else [("Öğrenci Sayısı", 9)]) + [("Kâğıt Sayısı", 9)]
        hs = first_heads + counts + [("Ortalama (100 üzerinden)", 13), ("En Yüksek", 10), ("En Düşük", 10)]
        rs = [list(first_cols(g_)) + [g_["exams"]] + ([] if per_student else [g_["students"]])
              + [g_["papers"], g_["avg"], g_["max"], g_["min"]] for g_ in group(recs, by)]
        kinds = "".join("n" if h == "Öğrenci No" else "s" for h, _ in first_heads) + "i" * len(counts) + "fff"
        table(ws_, 0, hs, rs, kinds)

    group_sheet("Öğrenci Bazında", "ogrenci", [("Öğrenci No", 15), ("Adı Soyadı", 28)], lambda g_: (g_["key"], g_["name"]))
    group_sheet("Ders Bazında", "ders", [("Ders", 40)], lambda g_: (g_["label"],))
    group_sheet("Bölüm Bazında", "bolum", [("Bölüm", 40)], lambda g_: (g_["label"],))
    group_sheet("Program Bazında", "program", [("Program", 40)], lambda g_: (g_["label"],))
    group_sheet("Sınav Bazında", "sinav", [("Tarih", 16), ("Ders", 34), ("Sınav", 20), ("Dönem", 16)],
                lambda g_: (g_["tarih_label"], g_["ders"], g_["sinav"], g_["donem"]))
    group_sheet("Dönem Bazında", "donem", [("Dönem", 24)], lambda g_: (g_["label"],))
    group_sheet("Öğretim Elemanı Bazında", "ogretim", [("Öğretim Elemanı", 36)], lambda g_: (g_["label"],))

    # --- Ölçütler
    wo = wb.add_worksheet("Rapor Bilgisi")
    wo.write(0, 0, "SINAV RAPORU", f_title)
    wo.write(2, 0, "Oluşturulma", f_label)
    wo.write(2, 1, _dt.datetime.now().strftime("%d.%m.%Y %H:%M"), f_plain)
    r_ = 4
    wo.write(r_, 0, "Uygulanan ölçütler", f_label)
    r_ += 1
    crit = describe_filters(f)
    if not crit:
        wo.write(r_, 0, "Ölçüt yok: bütün kayıtlar", f_plain)
        r_ += 1
    for k, v in crit:
        wo.write(r_, 0, k, f_plain)
        wo.write_string(r_, 1, v, f_plain)
        r_ += 1
    r_ += 1
    for label, value, fmt in (("Kâğıt sayısı", summary["papers"], f_cnt), ("Öğrenci sayısı", summary["students"], f_cnt),
                              ("Sınav sayısı", summary["exams"], f_cnt),
                              ("Ortalama (100 üzerinden)", summary["avg"], f_stat),
                              ("En yüksek", summary["max"], f_stat), ("En düşük", summary["min"], f_stat)):
        wo.write(r_, 0, label, f_label)
        if value is None:
            wo.write(r_, 1, "–", f_plain)
        else:
            wo.write_number(r_, 1, value, fmt)
        r_ += 1
    if skipped:
        r_ += 1
        wo.write(r_, 0, "Rapora girmeyen sınavlar", f_label)
        r_ += 1
        for s in skipped:
            wo.write(r_, 0, s["title"], f_plain)
            wo.write(r_, 1, f"{s['reason']} ({s['papers']} kâğıt)", f_plain)
            r_ += 1
    wo.set_column(0, 0, 34)
    wo.set_column(1, 1, 60)
    wb.close()
    return {"papers": summary["papers"], "students": summary["students"], "exams": summary["exams"]}


def report_dir(store) -> str:
    d = os.path.join(store.root, "Raporlar")
    os.makedirs(d, exist_ok=True)
    return d
