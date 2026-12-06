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


def item_stats(exam: dict, rows: list[dict]) -> dict:
    """Madde analizi: güçlük (p), ayırt edicilik (D, üst–alt %27), şık dağılımı, KR-20 ve
    cevap anahtarında hata olabileceğini düşündüren sorular."""
    n = len(rows)
    key = exam.get("key", [])
    n_q = len(exam["questions"])
    ranked = sorted(rows, key=lambda r: -r["total"])
    k = max(1, int(round(n * 0.27))) if n >= 10 else 0
    upper, lower = ranked[:k], ranked[-k:] if k else []
    items, suspects = [], []
    pq_sum, counted = 0.0, 0
    for q in range(n_q):
        kq = key[q] if q < len(key) else ""
        cancelled = kq == M.KEY_CANCEL
        correct = sum(1 for r in rows if r["marks"][q] == DOGRU)
        dist = Counter()
        for r in rows:
            a = r["answers"][q] if q < len(r["answers"]) else ""
            if len(a) == 1:
                dist[a] += 1
        p = (correct / n) if n and not cancelled else None
        d = None
        if k and not cancelled:
            d = (sum(1 for r in upper if r["marks"][q] == DOGRU) - sum(1 for r in lower if r["marks"][q] == DOGRU)) / k
        note = ""
        top = dist.most_common(1)
        if not cancelled and kq and n >= 8 and top and top[0][0] != kq and top[0][1] >= 0.5 * n:
            note = (f"Öğrencilerin %{round(100 * top[0][1] / n)}'i {top[0][0]} şıkkını işaretledi, anahtarda {kq} var; "
                    "cevap anahtarını kontrol edin")
            suspects.append({"q": q + 1, "key": kq, "top": top[0][0], "share": top[0][1] / n, "note": note})
        elif d is not None and d < 0:
            note = "Ayırt edicilik negatif; soruyu ve cevap anahtarını kontrol edin"
        elif p is not None and p < 0.2:
            note = "Çok zor"
        elif p is not None and p > 0.9:
            note = "Çok kolay"
        elif d is not None and d < 0.2:
            note = "Ayırt ediciliği düşük"
        items.append({"p": p, "d": d, "note": note, "dist": dict(dist), "correct": correct})
        if p is not None:
            pq_sum += p * (1 - p)
            counted += 1
    kr20 = None
    if n >= 10 and counted > 1:
        totals = [sum(1 for q in range(n_q) if r["marks"][q] == DOGRU) for r in rows]
        mean = sum(totals) / n
        var = sum((t - mean) ** 2 for t in totals) / n
        if var > 0:
            kr20 = counted / (counted - 1) * (1 - pq_sum / var)
    return {"items": items, "suspects": suspects, "kr20": kr20, "group_size": k}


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


def external_rows(exam: dict) -> list[dict]:
    """Notları Excel'den aktarılan sınav için (kâğıt okunmadan) satırlar üretir."""
    roster = roster_map(exam)
    rows = []
    for i, s in enumerate(exam.get("scores", []), 1):
        no = M.normalize_no(s.get("no"))
        rows.append({
            "id": f"d{i:05d}", "file": "", "page": 0, "student_no": no,
            "name": (s.get("ad") or "").strip() or roster.get(no, ""), "name_from_roster": False, "suggest_no": "",
            "answers": [], "status": [], "flags": [], "reviewed": True, "edited": False, "needs_review": False,
            "scores": [float(s.get("puan") or 0)], "marks": [], "total": float(s.get("puan") or 0),
            "dogru": None, "yanlis": None, "bos": None, "iptal": 0,
        })
    return rows


def sort_rows(rows: list[dict]) -> list[dict]:
    def k(r):
        no = r.get("student_no", "")
        return (0 if no.isdigit() else 1, no.zfill(20), r.get("name", ""))
    return sorted(rows, key=k)
