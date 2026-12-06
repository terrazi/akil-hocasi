"""Ders not çizelgesi: bir dersin dönem içindeki sınavlarından (ara sınav, mazeret, kısa sınav,
final, bütünleme, tek ders) ağırlıklı başarı notu, harf notu ve başarı durumu hesaplar.
Öğrenci bazında not dökümü ve Excel çıktıları da buradadır."""
from __future__ import annotations

import datetime as _dt
import math
import statistics
from collections import Counter, OrderedDict

import xlsxwriter
from xlsxwriter.utility import xl_rowcol_to_cell

from . import APP_NAME, __version__
from . import model as M
from . import settings as ST

# sınav türü → hesap bileşeni
COMPONENT = {"Ara Sınav": "ara", "Mazeret Sınavı": "mazeret", "Kısa Sınav": "kisa", "Diğer": "kisa",
             "Final": "final", "Bütünleme": "but", "Tek Ders Sınavı": "tek"}
COMP_ORDER = {"ara": 0, "mazeret": 1, "kisa": 2, "final": 3, "but": 4, "tek": 5}
STATUS_LABEL = {"basarili": "Başarılı", "basarisiz": "Başarısız", "girmedi": "Girmedi", "bekliyor": "Final bekleniyor",
                "devamsiz": "Devamsız"}
EMPTY = "(belirtilmemiş)"


def round_half_up(x: float, decimals: int = 0) -> float:
    """Buçuk ve üzerini yukarı yuvarlar (59,5 → 60)."""
    q = 10 ** int(decimals)
    v = math.floor(x * q + 0.5 + 1e-9) / q
    return float(int(v)) if decimals == 0 else v


def letter_for(score: float, letters: list) -> tuple[str, float]:
    for bound, letter, coef in letters:          # büyükten küçüğe
        if score >= bound - 1e-9:
            return letter, coef
    return letters[-1][1], letters[-1][2]


def _valid_no(no: str) -> bool:
    return bool(no) and no.isdigit()


def collect(store) -> tuple[OrderedDict, list[dict]]:
    """Sınavları ders + dönem bazında gruplar.  Dönen değer: (dersler, hesaba girmeyen sınavlar)."""
    courses: OrderedDict = OrderedDict()
    skipped = []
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
        ders = " – ".join(v for v in (g("ders_kodu"), g("ders_adi")) if v) or EMPTY
        donem = " ".join(v for v in (g("akademik_yil"), g("donem")) if v) or EMPTY
        key = M.fold(ders) + "|" + M.fold(donem)
        total_points = M.total_points(exam)
        scores, names, unread = {}, {}, 0
        for r in rows:
            no = r["student_no"]
            if not _valid_no(no):
                unread += 1
                continue
            pct = (r["total"] / total_points * 100.0) if total_points > 0 else 0.0
            scores[no] = max(pct, scores.get(no, -1.0))
            if r["name"]:
                names.setdefault(no, r["name"])
        roster = {M.normalize_no(x.get("no")): (x.get("ad") or "").strip() for x in exam.get("roster", [])
                  if M.normalize_no(x.get("no"))}
        tur = g("sinav_turu") or "Diğer"
        course = courses.setdefault(key, {"key": key, "ders": ders, "donem": donem, "label": f"{ders}  |  {donem}",
                                          "exams": []})
        course["exams"].append({
            "id": eid, "tur": tur, "comp": COMPONENT.get(tur, "kisa"), "sinav": M.sinav_label(exam) or tur,
            "tarih": g("tarih"), "tarih_label": M.format_date(g("tarih")), "program": g("program") or EMPTY,
            "bolum": g("bolum"), "birim": g("birim"), "ogretim": M.instructor_label(exam),
            "scores": scores, "names": names, "roster": roster, "unread": unread, "papers": len(rows),
        })
    for course in courses.values():
        course["exams"].sort(key=lambda e: (e["tarih"] or "9999", COMP_ORDER[e["comp"]]))
        course["latest"] = max((e["tarih"] for e in course["exams"]), default="")
    ordered = OrderedDict(sorted(courses.items(), key=lambda kv: (kv[1]["latest"], kv[1]["label"]), reverse=True))
    return ordered, skipped


def _component(scores: list[float], slots: int):
    """Aynı türden birden fazla sınav varsa ortalaması alınır; girilmeyen sınav 0 sayılır."""
    if not scores and not slots:
        return None
    if not scores:
        return None
    return sum(scores) / max(slots, len(scores))


def student_result(by_comp: dict, slots: Counter, has_final: bool, st: dict, weights: dict) -> dict:
    """Bir öğrencinin bir dersteki başarı notunu hesaplar.

    by_comp: {'ara': [puanlar], 'mazeret': [...], 'kisa': [...], 'final': [...], 'but': [...], 'tek': [...]}
    """
    dec = int(st["decimals"])
    ara_scores = list(by_comp.get("ara", []))
    ara_slots = slots.get("ara", 0)
    if st["mazeret_replaces_ara"]:
        ara_scores += list(by_comp.get("mazeret", []))
        if not ara_slots and slots.get("mazeret", 0):
            ara_slots = 1
    ara = _component(ara_scores, ara_slots)
    kisa = _component(list(by_comp.get("kisa", [])), slots.get("kisa", 0))

    final, src = None, ""
    if by_comp.get("tek"):
        final, src = by_comp["tek"][-1], "Tek ders"
    elif by_comp.get("but") and st["butunleme_replaces_final"]:
        final, src = by_comp["but"][-1], "Bütünleme"
    elif by_comp.get("final"):
        final, src = by_comp["final"][-1], "Final"

    basari = None
    if final is not None:
        if src == "Tek ders":
            basari = round_half_up(final, dec)
        else:
            basari = round_half_up(((ara or 0.0) * weights["ara"] + (kisa or 0.0) * weights["kisa"]
                                    + final * weights["final"]) / 100.0, dec)
    reason = ""
    if not has_final:
        status = "bekliyor"
    elif final is None:
        status, reason = "girmedi", "Yarıyıl sonu sınavına girmedi"
    elif final < st["final_min"] - 1e-9:
        status, reason = "basarisiz", f"Yarıyıl sonu notu {st['final_min']:g} puanın altında"
    elif basari >= st["pass_mark"] - 1e-9:
        status = "basarili"
    else:
        status, reason = "basarisiz", f"Başarı notu {st['pass_mark']:g} puanın altında"

    harf, katsayi = "", None
    if st["show_letters"]:
        if status == "girmedi":
            harf, katsayi = "GR", 0.0
        elif status in ("basarili", "basarisiz"):
            if final < st["final_min"] - 1e-9:
                harf, katsayi = st["letters"][-1][1], st["letters"][-1][2]
            else:
                harf, katsayi = letter_for(basari, st["letters"])
    return {"ara": ara, "kisa": kisa, "final": final, "final_src": src, "basari": basari, "status": status,
            "status_label": STATUS_LABEL[status], "reason": reason, "harf": harf, "katsayi": katsayi}


def assign_slots(exams: list[dict]) -> tuple[list[int], Counter]:
    """Aynı türden sınavları oturumlara ayırır.

    Aynı öğrencilerin girdiği iki ara sınav iki ayrı oturumdur (ortalaması alınır).  Öğrencileri
    farklı olan iki ara sınav ise aynı sınavın ayrı şubelerde yapılmış halidir, tek oturum sayılır.
    """
    groups: dict = {}
    slot_of = []
    for e in exams:
        nos = set(e["scores"])
        lst = groups.setdefault(e["comp"], [])
        for i, seen in enumerate(lst):
            if not nos or len(nos & seen) <= 0.2 * len(nos):
                seen |= nos
                slot_of.append(i)
                break
        else:
            lst.append(set(nos))
            slot_of.append(len(lst) - 1)
    return slot_of, Counter({comp: len(lst) for comp, lst in groups.items()})


def compute_course(course: dict, st: dict, program: str = "") -> dict:
    """Bir dersin not çizelgesini üretir."""
    exams = [e for e in course["exams"] if not program or e["program"] == program]
    weights, custom = ST.weights_for(st, course["key"])
    slot_of, slots = assign_slots(exams)
    dz = ST.absent_for(st, course["key"])
    has_final = any(e["comp"] in ("final", "tek") or (e["comp"] == "but" and st["butunleme_replaces_final"])
                    for e in exams)
    students: dict = {}
    for e in exams:
        for no in list(e["scores"]) + list(e["roster"]):
            students.setdefault(no, "")
    for no in students:
        for e in exams:
            name = e["names"].get(no) or e["roster"].get(no)
            if name:
                students[no] = name
                break
    rows = []
    for no in sorted(students, key=lambda n: n.zfill(20)):
        in_slot: dict = {}
        per_exam = []
        for e, slot in zip(exams, slot_of):
            s = e["scores"].get(no)
            per_exam.append(s)
            if s is not None:
                k = (e["comp"], slot)
                in_slot[k] = max(s, in_slot.get(k, -1.0))
        by_comp: dict = {}
        for (comp, _slot), s in sorted(in_slot.items(), key=lambda kv: kv[0][1]):
            by_comp.setdefault(comp, []).append(s)
        res = student_result(by_comp, slots, has_final, st, weights)
        if no in dz:      # devam şartını sağlamayan öğrenci: sınav notlarına bakılmaz
            res.update(basari=None, status="devamsiz", status_label=STATUS_LABEL["devamsiz"],
                       reason="Devam şartını yerine getirmedi", harf="DZ" if st["show_letters"] else "",
                       katsayi=0.0 if st["show_letters"] else None)
        rows.append({"no": no, "name": students[no], "scores": per_exam, "dz": no in dz, **res})
    done = [r for r in rows if r["status"] in ("basarili", "basarisiz")]
    counts = Counter(r["status"] for r in rows)
    programs = sorted({e["program"] for e in course["exams"]}, key=M.fold)
    return {
        "key": course["key"], "label": course["label"], "ders": course["ders"], "donem": course["donem"],
        "program": program, "programs": programs,
        "ogretim": next((e["ogretim"] for e in exams if e["ogretim"]), ""),
        "unit": " – ".join(v for v in (next((e["birim"] for e in exams if e["birim"]), ""),
                                       next((e["bolum"] for e in exams if e["bolum"]), "")) if v),
        "exams": [{"id": e["id"], "tur": e["tur"], "comp": e["comp"], "sinav": e["sinav"], "tarih_label": e["tarih_label"],
                   "program": e["program"], "papers": e["papers"], "unread": e["unread"]} for e in exams],
        "weights": weights, "custom_weights": custom, "has_final": has_final,
        "has_kisa": slots.get("kisa", 0) > 0 or weights["kisa"] > 0,
        "rows": rows,
        "summary": {
            "students": len(rows), "basarili": counts["basarili"], "basarisiz": counts["basarisiz"],
            "girmedi": counts["girmedi"], "bekliyor": counts["bekliyor"], "devamsiz": counts["devamsiz"],
            "average": statistics.fmean(r["basari"] for r in done) if done else None,
            "unread": sum(e["unread"] for e in exams),
        },
    }


def course_list(store) -> dict:
    courses, skipped = collect(store)
    return {
        "courses": [{"key": c["key"], "label": c["label"], "ders": c["ders"], "donem": c["donem"],
                     "exams": [f"{e['tur']}" for e in c["exams"]],
                     "students": len({no for e in c["exams"] for no in e["scores"]})} for c in courses.values()],
        "skipped": skipped,
    }


def find_students(store, q: str, limit: int = 60) -> list[dict]:
    courses, _ = collect(store)
    people: dict = {}
    for c in courses.values():
        for e in c["exams"]:
            for no in e["scores"]:
                name = e["names"].get(no) or e["roster"].get(no) or ""
                if no not in people or (name and not people[no]):
                    people[no] = name
    tokens = [t for t in M.fold(q).split() if t]
    out = [{"no": no, "name": name} for no, name in people.items()
           if all(t in M.fold(no + " " + name) for t in tokens)]
    out.sort(key=lambda p: p["no"].zfill(20))
    return out[:limit]


def student_transcript(store, st: dict, no: str) -> dict:
    """Bir öğrencinin bütün derslerdeki notlarını ve özetini verir."""
    no = M.normalize_no(no)
    courses, _ = collect(store)
    items, name = [], ""
    for c in courses.values():
        if not any(no in e["scores"] for e in c["exams"]):
            continue
        table = compute_course(c, st)
        row = next((r for r in table["rows"] if r["no"] == no), None)
        if row is None:
            continue
        name = name or row["name"]
        exams = [{"tur": e["tur"], "tarih_label": e["tarih_label"], "score": s}
                 for e, s in zip(table["exams"], row["scores"]) if s is not None]
        items.append({"key": c["key"], "ders": c["ders"], "donem": c["donem"], "weights": table["weights"],
                      "exams": exams, **{k: row[k] for k in ("ara", "kisa", "final", "final_src", "basari", "status",
                                                              "status_label", "reason", "harf", "katsayi")}})
    done = [i for i in items if i["status"] in ("basarili", "basarisiz")]
    coefs = [i["katsayi"] for i in items if i["katsayi"] is not None]
    return {
        "no": no, "name": name, "courses": items,
        "summary": {
            "courses": len(items),
            "basarili": sum(1 for i in items if i["status"] == "basarili"),
            "basarisiz": sum(1 for i in items if i["status"] == "basarisiz"),
            "girmedi": sum(1 for i in items if i["status"] == "girmedi"),
            "devamsiz": sum(1 for i in items if i["status"] == "devamsiz"),
            "bekliyor": sum(1 for i in items if i["status"] == "bekliyor"),
            "average": statistics.fmean(i["basari"] for i in done) if done else None,
            "coef_average": statistics.fmean(coefs) if coefs else None,
        },
    }


# ---------------------------------------------------------------- Excel

def _formats(wb):
    base = {"font_name": "Arial", "font_size": 10, "valign": "vcenter"}
    f = lambda **kw: wb.add_format({**base, **kw})   # noqa: E731
    b = {"border": 1, "border_color": "#BFBFBF"}
    return {
        "title": f(bold=True, font_size=14), "info": f(), "label": f(bold=True),
        "head": f(bold=True, font_color="#FFFFFF", bg_color="#1F4E78", border=1, align="center", text_wrap=True),
        "no": f(**b, num_format="@"), "text": f(**b), "center": f(**b, align="center"),
        "num": f(**b, align="center", num_format="0.00"), "blank": f(**b, bg_color="#F2F2F2"),
        "calc": f(**b, align="center", num_format="0.00", bg_color="#EEF3FA"),
        "grade": f(**b, align="center", bold=True, bg_color="#DDEBF7"),
        "ok": f(**b, align="center", bg_color="#C6EFCE", font_color="#006100"),
        "bad": f(**b, align="center", bg_color="#FFC7CE", font_color="#9C0006"),
        "wait": f(**b, align="center", bg_color="#FFEB9C", font_color="#9C5700"),
        "input": f(**b, align="center", bg_color="#FFF2CC", num_format="0.##"),
        "plain_num": f(num_format="0.00"),
    }


def export_course(table: dict, st: dict, path: str) -> dict:
    """Ders not çizelgesini Excel'e yazar.  Başarı notu, harf notu ve durum formüldür;
    'Ayarlar' sayfasındaki ağırlık ve sınırlar değiştirilirse yeniden hesaplanır."""
    wb = xlsxwriter.Workbook(path)
    wb.set_properties({"title": f"{table['ders']} not çizelgesi", "comments": f"{APP_NAME} {__version__} ile üretildi"})
    F = _formats(wb)
    w, dec = table["weights"], int(st["decimals"])
    grade_fmt = wb.add_format({"font_name": "Arial", "font_size": 10, "valign": "vcenter", "border": 1,
                               "border_color": "#BFBFBF", "align": "center", "bold": True, "bg_color": "#DDEBF7",
                               "num_format": "0" if dec == 0 else "0." + "0" * dec})
    S = "Ayarlar"
    asc = sorted(st["letters"], key=lambda r: r[0])
    n_let = len(asc)
    R = {"ara": f"{S}!$B$2", "kisa": f"{S}!$B$3", "final": f"{S}!$B$4", "fmin": f"{S}!$B$6", "pass": f"{S}!$B$7",
         "dec": f"{S}!$B$8", "bounds": f"{S}!$D$2:$D${n_let + 1}", "letters": f"{S}!$E$2:$E${n_let + 1}",
         "lowest": f"{S}!$E$2"}

    ws = wb.add_worksheet("Not Çizelgesi")
    ws.write(0, 0, "DERS NOT ÇİZELGESİ", F["title"])
    ws.write(1, 0, f"Ders: {table['ders']}     Dönem: {table['donem']}"
             + (f"     Program: {table['program']}" if table["program"] else ""), F["info"])
    line = [f"Öğretim Elemanı: {table['ogretim'] or '—'}"]
    if table["unit"]:
        line.append(table["unit"])
    ws.write(2, 0, "     ".join(line), F["info"])
    ws.write(3, 0, "Başarı notu, harf notu ve durum formüldür; ağırlıkları ve sınırları “Ayarlar” sayfasından "
                   "değiştirirseniz yeniden hesaplanır.", F["info"])

    top = 5
    exams = table["exams"]
    c_ex0 = 2
    c_ara = c_ex0 + len(exams)
    c_kisa = c_ara + 1 if table["has_kisa"] else None
    c_fin = (c_kisa if c_kisa is not None else c_ara) + 1
    c_src = c_fin + 1
    c_bas = c_src + 1
    c_harf = c_bas + 1 if st["show_letters"] else None
    c_dur = (c_harf if c_harf is not None else c_bas) + 1
    ws.set_row(top, 44)
    ws.write(top, 0, "Öğrenci No", F["head"])
    ws.write(top, 1, "Adı Soyadı", F["head"])
    for i, e in enumerate(exams):
        ws.write(top, c_ex0 + i, f"{e['tur']}\n{e['tarih_label']}".strip(), F["head"])
    ws.write(top, c_ara, "Ara Sınav Notu", F["head"])
    if c_kisa is not None:
        ws.write(top, c_kisa, "Kısa Sınav Notu", F["head"])
    ws.write(top, c_fin, "Yarıyıl Sonu Notu", F["head"])
    ws.write(top, c_src, "Yarıyıl Sonu Kaynağı", F["head"])
    ws.write(top, c_bas, "Başarı Notu", F["head"])
    if c_harf is not None:
        ws.write(top, c_harf, "Harf Notu", F["head"])
    ws.write(top, c_dur, "Durum", F["head"])

    r = top + 1
    for row in table["rows"]:
        ws.write_string(r, 0, row["no"], F["no"])
        ws.write_string(r, 1, row["name"] or "", F["text"])
        for i, s in enumerate(row["scores"]):
            if s is None:
                ws.write_blank(r, c_ex0 + i, None, F["blank"])
            else:
                ws.write_number(r, c_ex0 + i, s, F["num"])
        for col, val in ((c_ara, row["ara"]), (c_kisa, row["kisa"]), (c_fin, row["final"])):
            if col is None:
                continue
            if val is None:
                ws.write_blank(r, col, None, F["calc"])
            else:
                ws.write_number(r, col, val, F["calc"])
        ws.write_string(r, c_src, row["final_src"], F["center"])
        fin = xl_rowcol_to_cell(r, c_fin)
        ara = xl_rowcol_to_cell(r, c_ara)
        bas = xl_rowcol_to_cell(r, c_bas)
        kisa_term = f"+N({xl_rowcol_to_cell(r, c_kisa)})*{R['kisa']}" if c_kisa is not None else ""
        status_fmt = F["center"]
        if row["status"] == "devamsiz":
            ws.write_blank(r, c_bas, None, grade_fmt)
            if c_harf is not None:
                ws.write_string(r, c_harf, "DZ", F["grade"])
            ws.write_string(r, c_dur, "Devamsız", status_fmt)
        elif not table["has_final"]:
            ws.write_blank(r, c_bas, None, grade_fmt)
            if c_harf is not None:
                ws.write_blank(r, c_harf, None, F["center"])
            ws.write_string(r, c_dur, row["status_label"], status_fmt)
        else:
            if row["final_src"] == "Tek ders":
                f_bas = f'=IF(ISNUMBER({fin}),ROUND({fin},{R["dec"]}),"")'
            else:
                f_bas = (f'=IF(ISNUMBER({fin}),ROUND((N({ara})*{R["ara"]}{kisa_term}+{fin}*{R["final"]})/100,'
                         f'{R["dec"]}),"")')
            ws.write_formula(r, c_bas, f_bas, grade_fmt, "" if row["basari"] is None else row["basari"])
            if c_harf is not None:
                f_harf = (f'=IF(ISNUMBER({fin}),IF({fin}<{R["fmin"]},{R["lowest"]},'
                          f'INDEX({R["letters"]},MATCH({bas},{R["bounds"]},1))),"GR")')
                ws.write_formula(r, c_harf, f_harf, F["grade"], row["harf"])
            f_dur = (f'=IF(ISNUMBER({fin}),IF(AND({bas}>={R["pass"]},{fin}>={R["fmin"]}),"Başarılı","Başarısız"),'
                     f'"Girmedi")')
            ws.write_formula(r, c_dur, f_dur, status_fmt, row["status_label"])
        r += 1
    last = max(r - 1, top + 1)
    ws.set_column(0, 0, 15)
    ws.set_column(1, 1, 28)
    ws.set_column(c_ex0, c_fin, 11)
    ws.set_column(c_src, c_src, 13)
    ws.set_column(c_bas, c_dur, 12)
    ws.freeze_panes(top + 1, 2)
    if table["rows"]:
        ws.autofilter(top, 0, last, c_dur)
        for text, fmt in (("Başarılı", F["ok"]), ("Başarısız", F["bad"]), ("Girmedi", F["bad"]), ("Devamsız", F["bad"]),
                          ("bekleniyor", F["wait"])):
            ws.conditional_format(top + 1, c_dur, last, c_dur, {"type": "text", "criteria": "containing",
                                                                "value": text, "format": fmt})
    ws.set_landscape()
    ws.set_paper(9)
    ws.fit_to_pages(1, 0)
    ws.repeat_rows(top)

    # özet (çizelgenin altında)
    s = table["summary"]
    r += 1
    for label, value in (("Öğrenci sayısı", s["students"]), ("Başarılı", s["basarili"]), ("Başarısız", s["basarisiz"]),
                         ("Girmedi", s["girmedi"]), ("Devamsız", s["devamsiz"])):
        ws.write(r, 0, label, F["label"])
        ws.write_number(r, 1, value, F["info"])
        r += 1
    if table["has_final"] and table["rows"]:
        rng = f"{xl_rowcol_to_cell(top + 1, c_bas)}:{xl_rowcol_to_cell(last, c_bas)}"
        ws.write(r, 0, "Başarı notu ortalaması", F["label"])
        ws.write_formula(r, 1, f'=IF(COUNT({rng})>0,AVERAGE({rng}),"")', F["plain_num"],
                         "" if s["average"] is None else s["average"])

    # ayarlar sayfası
    wa = wb.add_worksheet(S)
    wa.write(0, 0, "Ağırlıklar (%)", F["label"])
    wa.write(1, 0, "Ara sınav", F["info"])
    wa.write_number(1, 1, w["ara"], F["input"])
    wa.write(2, 0, "Kısa sınav ve diğer", F["info"])
    wa.write_number(2, 1, w["kisa"], F["input"])
    wa.write(3, 0, "Yarıyıl sonu (final / bütünleme)", F["info"])
    wa.write_number(3, 1, w["final"], F["input"])
    wa.write(4, 0, "Kurallar", F["label"])
    wa.write(5, 0, "Yarıyıl sonu / bütünleme alt sınırı", F["info"])
    wa.write_number(5, 1, st["final_min"], F["input"])
    wa.write(6, 0, "Geçme notu (başarı notu en az)", F["info"])
    wa.write_number(6, 1, st["pass_mark"], F["input"])
    wa.write(7, 0, "Başarı notunda ondalık basamak", F["info"])
    wa.write_number(7, 1, dec, F["input"])
    wa.write(9, 0, "Sarı hücreleri değiştirirseniz “Not Çizelgesi” sayfası yeniden hesaplanır.", F["info"])
    wa.write(10, 0, "Bütünleme notu " + ("yarıyıl sonu notunun yerine geçer." if st["butunleme_replaces_final"]
                                         else "hesaba katılmaz."), F["info"])
    wa.write(11, 0, "Mazeret sınavı notu " + ("ara sınav notu sayılır." if st["mazeret_replaces_ara"]
                                              else "hesaba katılmaz."), F["info"])
    wa.write(0, 3, "Alt sınır", F["head"])
    wa.write(0, 4, "Harf", F["head"])
    wa.write(0, 5, "Katsayı", F["head"])
    for i, (bound, letter, coef) in enumerate(asc, 1):
        wa.write_number(i, 3, bound, F["input"])
        wa.write_string(i, 4, letter, F["center"])
        wa.write_number(i, 5, coef, F["num"])
    wa.set_column(0, 0, 40)
    wa.set_column(1, 1, 10)
    wa.set_column(3, 5, 10)
    wb.close()
    return {"students": s["students"], "basarili": s["basarili"], "basarisiz": s["basarisiz"]}


def export_student(tr: dict, st: dict, path: str) -> dict:
    """Öğrenci not dökümünü Excel'e yazar."""
    wb = xlsxwriter.Workbook(path)
    wb.set_properties({"title": f"{tr['no']} not dökümü", "comments": f"{APP_NAME} {__version__} ile üretildi"})
    F = _formats(wb)
    ws = wb.add_worksheet("Öğrenci Not Dökümü")
    ws.write(0, 0, "ÖĞRENCİ NOT DÖKÜMÜ", F["title"])
    ws.write(1, 0, f"Öğrenci No: {tr['no']}     Adı Soyadı: {tr['name'] or '—'}", F["info"])
    ws.write(2, 0, f"Oluşturulma: {_dt.datetime.now().strftime('%d.%m.%Y %H:%M')}", F["info"])
    heads = [("Ders", 34), ("Dönem", 16), ("Sınavlar", 46), ("Ara Sınav Notu", 11), ("Kısa Sınav Notu", 11),
             ("Yarıyıl Sonu Notu", 11), ("Kaynak", 12), ("Başarı Notu", 11)]
    if st["show_letters"]:
        heads.append(("Harf Notu", 9))
    heads += [("Durum", 16), ("Açıklama", 34)]
    top = 4
    ws.set_row(top, 32)
    for c, (h, width) in enumerate(heads):
        ws.write(top, c, h, F["head"])
        ws.set_column(c, c, width)
    r = top + 1
    for it in tr["courses"]:
        exams = "; ".join(f"{e['tur']} {e['score']:.2f}".replace(".", ",") for e in it["exams"])
        vals = [it["ders"], it["donem"], exams, it["ara"], it["kisa"], it["final"], it["final_src"], it["basari"]]
        kinds = "sssfffsf"
        if st["show_letters"]:
            vals.append(it["harf"])
            kinds += "c"
        vals += [it["status_label"], it["reason"]]
        kinds += "ds"
        for c, (v, k) in enumerate(zip(vals, kinds)):
            if v is None or v == "":
                ws.write_blank(r, c, None, F["text"])
            elif k == "f":
                ws.write_number(r, c, v, F["num"])
            elif k == "c":
                ws.write_string(r, c, str(v), F["grade"])
            elif k == "d":
                ws.write_string(r, c, str(v), {"basarili": F["ok"], "bekliyor": F["wait"]}.get(it["status"], F["bad"]))
            else:
                ws.write_string(r, c, str(v), F["text"])
        r += 1
    s = tr["summary"]
    r += 1
    for label, value in (("Ders sayısı", s["courses"]), ("Başarılı", s["basarili"]), ("Başarısız", s["basarisiz"]),
                         ("Girmedi", s["girmedi"]), ("Devamsız", s["devamsiz"]), ("Final bekleniyor", s["bekliyor"])):
        ws.write(r, 0, label, F["label"])
        ws.write_number(r, 1, value, F["info"])
        r += 1
    ws.write(r, 0, "Başarı notu ortalaması (kredisiz)", F["label"])
    if s["average"] is None:
        ws.write(r, 1, "–", F["info"])
    else:
        ws.write_number(r, 1, s["average"], F["plain_num"])
    ws.set_landscape()
    ws.set_paper(9)
    ws.fit_to_pages(1, 0)
    wb.close()
    return {"courses": s["courses"]}
