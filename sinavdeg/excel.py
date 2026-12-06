"""Değerlendirme sonuçlarını Excel dosyasına yazar."""
from __future__ import annotations

import statistics
from collections import Counter

import xlsxwriter
from xlsxwriter.utility import xl_range, xl_rowcol_to_cell

from . import APP_NAME, __version__
from . import grading as G
from . import model as M

FONT = "Arial"
HEAD_ROW = 5          # başlık satırı (0'dan başlar) → Excel'de 6. satır
SHEET_RESULTS = "Sonuçlar"


def _fmt_points(exam: dict) -> str:
    pts = [float(q.get("points") or 0) for q in exam["questions"]]
    return "0" if all(abs(p - round(p)) < 1e-9 for p in pts) else "0.00"


def export_results(exam: dict, rows: list[dict], path: str, include_absent: bool = True) -> dict:
    """rows: grading.annotate çıktısı.  Dönen değer: özet bilgiler."""
    rows = G.sort_rows(rows)
    n_q = len(exam["questions"])
    info = exam["info"]
    spec = M.form_spec(exam)
    letters = M.booklet_letters(exam)          # kitapçık türü varsa "AB…", yoksa boş
    numfmt = _fmt_points(exam)

    absent = []
    if include_absent:
        have = {r["student_no"] for r in rows}
        absent = [r for r in exam.get("roster", []) if M.normalize_no(r.get("no")) not in have]

    wb = xlsxwriter.Workbook(path)
    wb.set_properties({"title": M.exam_title(exam), "author": M.instructor_label(exam),
                       "comments": f"{APP_NAME} {__version__} ile üretildi"})
    base = {"font_name": FONT, "font_size": 10, "valign": "vcenter"}
    f = lambda **kw: wb.add_format({**base, **kw})   # noqa: E731
    f_title = f(bold=True, font_size=14)
    f_info = f(font_size=10)
    f_head = f(bold=True, font_color="#FFFFFF", bg_color="#1F4E78", border=1, align="center", text_wrap=True)
    f_text = f(border=1, border_color="#BFBFBF", num_format="@")
    f_name = f(border=1, border_color="#BFBFBF")
    f_num = f(border=1, border_color="#BFBFBF", align="center", num_format=numfmt)
    f_zero = f(border=1, border_color="#BFBFBF", align="center", num_format=numfmt, font_color="#A6A6A6")
    f_total = f(border=1, border_color="#BFBFBF", align="center", num_format=numfmt, bold=True, bg_color="#DDEBF7")
    f_blank = f(border=1, border_color="#BFBFBF", bg_color="#F2F2F2")
    f_note = f(border=1, border_color="#BFBFBF", font_color="#7F6000", text_wrap=True)
    f_label = f(bold=True)
    f_plain = f()
    f_stat = f(num_format="0.00")
    f_int = f(num_format="0")
    f_pct = f(border=1, border_color="#BFBFBF", align="center", num_format="0%")
    f_d = f(border=1, border_color="#BFBFBF", align="center", num_format="0.00")
    f_cell = f(border=1, border_color="#BFBFBF", align="center")
    f_ok = f(border=1, border_color="#BFBFBF", align="center", bg_color="#C6EFCE", font_color="#006100")
    f_bad = f(border=1, border_color="#BFBFBF", align="center", bg_color="#FFC7CE", font_color="#9C0006")
    f_dbl = f(border=1, border_color="#BFBFBF", align="center", bg_color="#FFEB9C", font_color="#9C5700")
    f_can = f(border=1, border_color="#BFBFBF", align="center", bg_color="#E7E6E6", font_color="#595959")
    f_key = f(border=1, border_color="#BFBFBF", align="center", bold=True, bg_color="#DDEBF7")
    f_keyl = f(border=1, border_color="#BFBFBF", bold=True, bg_color="#DDEBF7")

    # ------------------------------------------------------------ Sonuçlar
    ws = wb.add_worksheet(SHEET_RESULTS)
    c_no, c_name = 0, 1
    c_bk = 2 if letters else None
    c_q0 = 3 if letters else 2
    c_total = c_q0 + n_q
    c_note = c_total + 1
    ders = " – ".join(v for v in (info.get("ders_kodu", "").strip(), info.get("ders_adi", "").strip()) if v)
    unit = M.unit_label(exam)
    donem = " ".join(v for v in (info.get("akademik_yil", "").strip(), info.get("donem", "").strip()) if v)
    ws.write(0, 0, "SINAV DEĞERLENDİRME SONUÇLARI", f_title)
    ws.write(1, 0, f"Ders: {ders or '—'}", f_info)
    line3 = [f"Sınav: {M.sinav_label(exam) or '—'}", f"Tarih / Saat: {M.date_time_label(exam) or '—'}"]
    if info.get("derslik", "").strip():
        line3.append(f"Derslik: {info['derslik'].strip()}")
    ws.write(2, 0, "     ".join(line3), f_info)
    line4 = [f"Öğretim Elemanı: {M.instructor_label(exam) or '—'}"]
    if donem:
        line4.append(f"Dönem: {donem}")
    if unit:
        line4.append(unit)
    ws.write(3, 0, "     ".join(line4), f_info)

    ws.set_row(HEAD_ROW, 30)
    ws.write(HEAD_ROW, c_no, "Öğrenci No", f_head)
    ws.write(HEAD_ROW, c_name, "Adı Soyadı", f_head)
    if letters:
        ws.write(HEAD_ROW, c_bk, "Kitapçık", f_head)
    for q in range(n_q):
        ws.write(HEAD_ROW, c_q0 + q, f"{q + 1}. Soru", f_head)
    ws.write(HEAD_ROW, c_total, "Toplam Puan", f_head)
    any_note = bool(absent) or any(_note(r) for r in rows)
    if any_note:
        ws.write(HEAD_ROW, c_note, "Açıklama", f_head)

    r0 = HEAD_ROW + 1
    r = r0
    for row in rows:
        ws.write_string(r, c_no, row["student_no"] or "", f_text)
        ws.write_string(r, c_name, row["name"] or "", f_name)
        if letters:
            ws.write_string(r, c_bk, row.get("booklet", ""), f_cell)
        for q in range(n_q):
            v = row["scores"][q]
            ws.write_number(r, c_q0 + q, v, f_num if v else f_zero)
        ws.write_formula(r, c_total, f"=SUM({xl_range(r, c_q0, r, c_total - 1)})", f_total, row["total"])
        if any_note:
            ws.write_string(r, c_note, _note(row), f_note)
        r += 1
    last_scored = r - 1
    for a in absent:
        ws.write_string(r, c_no, M.normalize_no(a.get("no")), f_text)
        ws.write_string(r, c_name, (a.get("ad") or "").strip(), f_name)
        if letters:
            ws.write_blank(r, c_bk, None, f_blank)
        for q in range(n_q):
            ws.write_blank(r, c_q0 + q, None, f_blank)
        ws.write_blank(r, c_total, None, f_blank)
        ws.write_string(r, c_note, "Kâğıt yok", f_note)
        r += 1
    last = max(r - 1, r0)
    ws.set_column(c_no, c_no, 16)
    ws.set_column(c_name, c_name, 30)
    if letters:
        ws.set_column(c_bk, c_bk, 9)
    ws.set_column(c_q0, c_total - 1, 7.5)
    ws.set_column(c_total, c_total, 12)
    if any_note:
        ws.set_column(c_note, c_note, 44)
    ws.freeze_panes(r0, c_q0)
    if r > r0:
        ws.autofilter(HEAD_ROW, 0, last, c_note if any_note else c_total)
    ws.set_landscape()
    ws.set_paper(9)
    ws.fit_to_pages(1, 0)
    ws.repeat_rows(HEAD_ROW)
    ws.set_footer(f"&L&8{M.exam_title(exam)}&R&8Sayfa &P / &N")

    # ------------------------------------------------------------ Cevaplar
    wc = wb.add_worksheet("Cevaplar")
    o = 1 if letters else 0                    # kitapçık sütunu varsa sorular bir sütun sağa kayar
    q0 = 2 + o
    wc.set_row(0, 22)
    wc.write(0, 0, "Öğrenci No", f_head)
    wc.write(0, 1, "Adı Soyadı", f_head)
    if letters:
        wc.write(0, 2, "Kitapçık", f_head)
    for q in range(n_q):
        wc.write(0, q0 + q, q + 1, f_head)
    for j, title in enumerate(("Doğru", "Yanlış", "Boş")):
        wc.write(0, q0 + n_q + j, title, f_head)
    rr = 1
    for b_ in (letters or [""]):               # her kitapçığın anahtarı ayrı satırda
        key = M.key_for(exam, b_)
        wc.write(rr, 0, "", f_keyl)
        wc.write(rr, 1, "CEVAP ANAHTARI", f_keyl)
        if letters:
            wc.write(rr, 2, b_, f_key)
        for q in range(n_q):
            k = key[q] if q < len(key) else ""
            wc.write(rr, q0 + q, "İptal" if k == M.KEY_CANCEL else k, f_key)
        for j in range(3):
            wc.write_blank(rr, q0 + n_q + j, None, f_key)
        rr += 1
    key_rows = rr
    styles = {G.DOGRU: f_ok, G.YANLIS: f_bad, G.CIFT: f_dbl, G.IPTAL: f_can, G.BOS: f_cell, G.ANAHTAR_YOK: f_cell}
    for row in rows:
        wc.write_string(rr, 0, row["student_no"] or "", f_text)
        wc.write_string(rr, 1, row["name"] or "", f_name)
        if letters:
            wc.write_string(rr, 2, row.get("booklet", ""), f_cell)
        for q in range(n_q):
            a = row["answers"][q] if q < len(row["answers"]) else ""
            wc.write_string(rr, q0 + q, a, styles[row["marks"][q]])
        wc.write_number(rr, q0 + n_q, row["dogru"], f_cell)
        wc.write_number(rr, q0 + n_q + 1, row["yanlis"], f_cell)
        wc.write_number(rr, q0 + n_q + 2, row["bos"], f_cell)
        rr += 1
    wc.set_column(0, 0, 16)
    wc.set_column(1, 1, 30)
    if letters:
        wc.set_column(2, 2, 9)
    wc.set_column(q0, q0 + n_q - 1, 5)
    wc.set_column(q0 + n_q, q0 + n_q + 2, 8)
    wc.freeze_panes(key_rows, q0)
    wc.write(rr + 1, 1, "Yeşil: doğru   Kırmızı: yanlış   Sarı: birden fazla işaret   Boş hücre: işaretlenmemiş", f_plain)
    wc.set_landscape()
    wc.set_paper(9)
    wc.fit_to_pages(1, 0)
    wc.repeat_rows(0, key_rows - 1)

    # ------------------------------------------------------------ Soru Analizi
    wa = wb.add_worksheet("Soru Analizi")
    heads = ["Soru", "Tür", "Puan", "Doğru Cevap", "Doğru", "Yanlış", "Boş", "Güçlük (doğru oranı)",
             "Ayırt Edicilik", "Şık Dağılımı", "Değerlendirme"]
    if letters:
        heads = ["Kitapçık"] + heads
    analyses = G.item_stats_all(exam, rows)
    wa.set_row(0, 22)
    for j, h in enumerate(heads):
        wa.write(0, j, h, f_head)
    rq = 1
    for b_, analysis in analyses:
        sub = [row for row in rows if row.get("booklet") == b_] if letters else rows
        key = M.key_for(exam, b_)
        for q in range(n_q):
            marks = Counter(row["marks"][q] for row in sub)
            dist = Counter()
            for row in sub:
                for ch in (row["answers"][q] if q < len(row["answers"]) else ""):
                    dist[ch] += 1
            k = key[q] if q < len(key) else ""
            d, y, b = marks[G.DOGRU] + marks[G.IPTAL], marks[G.YANLIS] + marks[G.CIFT], marks[G.BOS]
            if letters:
                wa.write_string(rq, 0, b_, f_cell)
            wa.write_number(rq, o, q + 1, f_cell)
            wa.write_string(rq, o + 1, "Doğru–Yanlış" if spec.types[q] == "T" else "Çoktan seçmeli", f_name)
            wa.write_number(rq, o + 2, float(exam["questions"][q].get("points") or 0), f_num)
            wa.write_string(rq, o + 3, "İptal" if k == M.KEY_CANCEL else k, f_cell)
            wa.write_number(rq, o + 4, d, f_cell)
            wa.write_number(rq, o + 5, y, f_cell)
            wa.write_number(rq, o + 6, b, f_cell)
            cells = [xl_rowcol_to_cell(rq, c) for c in (o + 4, o + 5, o + 6)]
            tot = d + y + b
            wa.write_formula(rq, o + 7,
                             f"=IF(({cells[0]}+{cells[1]}+{cells[2]})>0,{cells[0]}/({cells[0]}+{cells[1]}+{cells[2]}),0)",
                             f_pct, (d / tot) if tot else 0)
            item = analysis["items"][q]
            if item["d"] is None:
                wa.write_blank(rq, o + 8, None, f_cell)
            else:
                wa.write_number(rq, o + 8, item["d"], f_d)
            wa.write_string(rq, o + 9, "   ".join(f"{ch}: {dist[ch]}" for ch in spec.options(q)), f_name)
            wa.write_string(rq, o + 10, item["note"], f_note if item["note"] else f_name)
            rq += 1
    rq += 1
    wa.write(rq, 0, "Güçlük: soruyu doğru yanıtlayanların oranı. Ayırt edicilik: en yüksek puanlı %27 ile en düşük "
                    "puanlı %27'nin doğru oranları farkı (en az 10 kâğıt gerekir); 0,20'nin altı zayıf, eksi değer "
                    "sorunun ya da anahtarın hatalı olabileceğini gösterir.", f_plain)
    if letters:
        wa.write(rq + 1, 0, "Kitapçık türü olan sınavda her kitapçık ayrı çözümlenir: aynı sıra numarası kitapçıklarda "
                            "farklı sorudur.", f_plain)
        wa.set_column(0, 0, 9)
    wa.set_column(o, o, 7)
    wa.set_column(o + 1, o + 1, 16)
    wa.set_column(o + 2, o + 8, 11)
    wa.set_column(o + 9, o + 9, 34)
    wa.set_column(o + 10, o + 10, 60)
    wa.freeze_panes(1, 0)

    # ------------------------------------------------------------ Özet
    wo = wb.add_worksheet("Özet")
    wo.write(0, 0, "SINAV BİLGİLERİ", f_title)
    rr = 2
    for k_, label in M.INFO_FIELDS:
        val = info.get(k_, "")
        if k_ == "tarih":
            val = M.format_date(val)
        wo.write(rr, 0, label, f_label)
        wo.write_string(rr, 1, str(val or ""), f_plain)
        rr += 1
    wo.write(rr, 0, "Soru Sayısı", f_label)
    wo.write_number(rr, 1, n_q, f_int)
    rr += 1
    wo.write(rr, 0, "Sınavın Toplam Puanı", f_label)
    wo.write_number(rr, 1, M.total_points(exam), f_stat)
    rr += 2
    wo.write(rr, 0, "SONUÇ ÖZETİ", f_title)
    rr += 2
    totals = [row["total"] for row in rows]
    n = len(totals)
    if n:
        rng = f"'{SHEET_RESULTS}'!{xl_range(r0, c_total, last_scored, c_total)}"
        stats = [
            ("Değerlendirilen Kâğıt", f"=COUNT({rng})", n, f_int),
            ("Ortalama", f"=AVERAGE({rng})", statistics.fmean(totals), f_stat),
            ("En Yüksek Puan", f"=MAX({rng})", max(totals), f_stat),
            ("En Düşük Puan", f"=MIN({rng})", min(totals), f_stat),
            ("Standart Sapma", f"=IF(COUNT({rng})>1,STDEV({rng}),0)", statistics.stdev(totals) if n > 1 else 0.0, f_stat),
            ("Ortanca (medyan)", f"=MEDIAN({rng})", statistics.median(totals), f_stat),
        ]
        for label, formula, value, fmt in stats:
            wo.write(rr, 0, label, f_label)
            wo.write_formula(rr, 1, formula, fmt, value)
            rr += 1
    else:
        wo.write(rr, 0, "Değerlendirilen Kâğıt", f_label)
        wo.write_number(rr, 1, 0, f_int)
        rr += 1
    for b_, analysis in analyses:
        if analysis["kr20"] is not None:
            wo.write(rr, 0, "Güvenirlik (KR-20)" + (f" – {b_} kitapçığı" if b_ else ""), f_label)
            wo.write_number(rr, 1, analysis["kr20"], f_stat)
            rr += 1
    if letters:
        for b_ in letters:
            wo.write(rr, 0, f"{b_} Kitapçığı ile Girilen Kâğıt", f_label)
            wo.write_number(rr, 1, sum(1 for row in rows if row.get("booklet") == b_), f_int)
            rr += 1
    if exam.get("roster"):
        wo.write(rr, 0, "Sınıf Listesindeki Öğrenci", f_label)
        wo.write_number(rr, 1, len(exam["roster"]), f_int)
        rr += 1
        wo.write(rr, 0, "Kâğıdı Olmayan Öğrenci", f_label)
        wo.write_number(rr, 1, len(absent), f_int)
        rr += 1
    wo.set_column(0, 0, 30)
    wo.set_column(1, 1, 48)

    wb.close()
    return {
        "papers": n,
        "absent": len(absent),
        "average": statistics.fmean(totals) if n else None,
        "max": max(totals) if n else None,
        "min": min(totals) if n else None,
    }


def _note(row: dict) -> str:
    notes = []
    for fl in row.get("flags", []):
        if fl.startswith(("Öğrenci numarası", "Öğrenci numarasında", "Aynı numara", "Numara sınıf")):
            notes.append(fl)
    if row.get("needs_review"):
        rest = [fl for fl in row.get("flags", []) if fl not in notes]
        if rest:
            notes.append("Kontrol önerilir: " + "; ".join(rest))
    return "; ".join(notes)
