"""Cevap anahtarına göre puanlama ve kâğıt üzerindeki uyarıların derlenmesi."""
from __future__ import annotations

from collections import Counter

from . import model as M

DOGRU, YANLIS, BOS, CIFT, IPTAL, ANAHTAR_YOK = "dogru", "yanlis", "bos", "cift", "iptal", "anahtar_yok"


def grade(exam: dict, answers: list[str]) -> dict:
    """Bir kâğıdın soru soru puanını hesaplar."""
    key = exam.get("key", [])
    scores, marks = [], []
    for q, question in enumerate(exam["questions"]):
        pts = float(question.get("points") or 0)
        k = key[q] if q < len(key) else ""
        a = answers[q] if q < len(answers) else ""
        if k == M.KEY_CANCEL:
            scores.append(pts)
            marks.append(IPTAL)
        elif not k:
            scores.append(0.0)
            marks.append(ANAHTAR_YOK)
        elif a == "":
            scores.append(0.0)
            marks.append(BOS)
        elif len(a) > 1:
            scores.append(0.0)
            marks.append(CIFT)
        elif a == k:
            scores.append(pts)
            marks.append(DOGRU)
        else:
            scores.append(0.0)
            marks.append(YANLIS)
    c = Counter(marks)
    return {
        "scores": scores,
        "marks": marks,
        "total": float(sum(scores)),
        "dogru": c[DOGRU],
        "yanlis": c[YANLIS] + c[CIFT],
        "bos": c[BOS],
        "iptal": c[IPTAL],
    }


def clean_student_no(raw: str) -> str:
    """Baştaki ve sondaki boş haneleri atar: '123456789??' → '123456789'."""
    return (raw or "").strip("?")


def roster_map(exam: dict) -> dict:
    return {M.normalize_no(r.get("no")): (r.get("ad") or "").strip() for r in exam.get("roster", []) if r.get("no")}


def suggest_no(no: str, roster: dict, used: set) -> str:
    """Okunan numara listede yoksa, tek bir yakın aday varsa onu önerir."""
    if not roster or not no or no in roster:
        return ""
    cands = []
    for r in roster:
        if r in used or len(r) != len(no):
            continue
        diff = sum(1 for a, b in zip(no, r) if a != b and a != "?")
        unknown = no.count("?")
        if diff == 0 and unknown:
            cands.append(r)
        elif diff == 1 and not unknown:
            cands.append(r)
    return cands[0] if len(cands) == 1 else ""


def annotate(exam: dict, papers: list[dict]) -> list[dict]:
    """Kâğıtlara puan, ad ve uyarıları ekleyerek arayüz/rapor için satırlar üretir."""
    roster = roster_map(exam)
    counts = Counter(p.get("student_no", "") for p in papers if p.get("student_no"))
    used = set(counts)
    rows = []
    for p in papers:
        g = grade(exam, p.get("answers", []))
        no = p.get("student_no", "")
        flags = []
        if not no:
            flags.append("Öğrenci numarası okunamadı")
        elif "?" in no:
            flags.append("Öğrenci numarasında okunamayan hane var")
        elif counts[no] > 1:
            flags.append("Aynı numara birden fazla kâğıtta")
        elif roster and no not in roster:
            flags.append("Numara sınıf listesinde yok")
        st = p.get("status", [])
        n_doubt = sum(1 for s in st if s == "supheli")
        n_multi = sum(1 for s in st if s == "cift")
        if n_doubt:
            flags.append(f"{n_doubt} soruda silik/şüpheli işaret")
        if n_multi:
            flags.append(f"{n_multi} soruda birden fazla işaret")
        flags.extend(p.get("warnings", []))
        name = (p.get("name") or "").strip() or roster.get(no, "")
        rows.append({
            "id": p["id"],
            "file": p.get("file", ""),
            "page": p.get("page", 1),
            "student_no": no,
            "name": name,
            "name_from_roster": not (p.get("name") or "").strip() and bool(roster.get(no)),
            "suggest_no": suggest_no(no, roster, used) if (no and no not in roster) else "",
            "answers": p.get("answers", []),
            "status": st,
            "flags": flags,
            "reviewed": bool(p.get("reviewed")),
            "edited": bool(p.get("edited")),
            "needs_review": bool(flags) and not p.get("reviewed"),
            **g,
        })
    return rows


def sort_rows(rows: list[dict]) -> list[dict]:
    def k(r):
        no = r.get("student_no", "")
        return (0 if no.isdigit() else 1, no.zfill(20), r.get("name", ""))
    return sorted(rows, key=k)
