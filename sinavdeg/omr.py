"""Taranmış ya da fotoğrafı çekilmiş formu okur: köşe işaretçilerini bulur,
sayfayı düzeltir, öğrenci numarasını ve cevap işaretlerini çıkarır."""
from __future__ import annotations

import dataclasses
import itertools
from dataclasses import dataclass, field

import cv2
import numpy as np

from . import layout as L
from . import markers as MK
from . import symbols as SY

S = 10.0                      # düzeltilmiş sayfada milimetre başına piksel
VIEW_S = 6.0                  # kontrol ekranı görüntüsünde milimetre başına piksel
CANON_W = int(round(L.PAGE_W * S))
CANON_H = int(round(L.PAGE_H * S))
INNER = 0.70                  # yuvarlağın ölçülen iç bölümü (yarıçap oranı)

# Durum kodları
OK, EMPTY, MULTI, DOUBT = "ok", "bos", "cift", "supheli"

_DICT = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)


@dataclass
class ReadResult:
    ok: bool = False
    code: str = ""                 # '', 'blank', 'no_form', 'mismatch', 'key_sheet', 'student_sheet'
    error: str = ""
    kind: int | None = None
    strip: dict | None = None
    markers: int = 0
    student_no: str = ""           # okunamayan hane '?'
    id_status: list = field(default_factory=list)
    booklet: str = ""              # okunan kitapçık türü ('' = yok / işaretlenmemiş / birden fazla)
    booklet_status: str = ""       # '', 'ok', 'bos', 'cift', 'supheli'
    booklet_fills: list = field(default_factory=list)
    answers: list = field(default_factory=list)   # '' boş, 'A' tek işaret, 'AC' çift işaret
    status: list = field(default_factory=list)
    fills: list = field(default_factory=list)
    warnings: list = field(default_factory=list)
    view: np.ndarray | None = None  # düzeltilmiş sayfa (BGR, VIEW_S)


# ------------------------------------------------------------------ işaretçiler

def _params():
    p = cv2.aruco.DetectorParameters()
    p.cornerRefinementMethod = cv2.aruco.CORNER_REFINE_SUBPIX
    p.adaptiveThreshWinSizeMin = 5
    p.adaptiveThreshWinSizeMax = 53
    p.adaptiveThreshWinSizeStep = 12
    p.minMarkerPerimeterRate = 0.02
    p.polygonalApproxAccuracyRate = 0.05
    return p


_DETECTOR = None


# --- Köşe kodlarının tanınması --------------------------------------------------------------------------------
# Köşe kodu siyah bir karedir.  İçi ya sade bir koddur (4x4 hücre; ArUco çözer, yönü kesindir) ya da bir simgedir
# (16x16 hücre; symbols.py).  Simgeler, bulunan kare adaylarının kalıplarla karşılaştırılmasıyla tanınır.  Dört
# köşede aynı kod da, her köşede ayrı kod da olabilir; okuyucunun hangisinin basıldığını bilmesi gerekmez.
# Kâğıdın yönü sade koddan kesin okunur.  Simgede kanıta (benzerlik puanına) bakılır ve yön ayrıca alttaki şeritle
# doğrulanır; şerit okunamıyorsa sayfa okunmaz (yanlış yönde okuma riski alınmaz).
SYM_CELL = 2                                   # kalıpta hücre başına piksel
SYM_W = SY.SIZE * SYM_CELL                     # kalıbın kenarı (çerçeve dahil)
PLAIN_W = 6 * 6                                # sade kod kalıbının kenarı (6x6 hücre)
SYM_MIN = 0.42                                 # bir adayın bir kalıba benzerliği en az bu kadar olmalı
SYM_MEAN = 0.50                                # seçilen köşelerin ortalama benzerliği en az bu kadar olmalı
LOOSE = 0.45                                   # kamera yoklamasında: siyah çerçeveli her kare aday sayılır
_SYM_T: dict = {}
_PLAIN_T: dict = {}


def _unit(t: np.ndarray) -> np.ndarray:
    t = t.astype(np.float32).ravel()
    t = t - t.mean()
    return t / (np.linalg.norm(t) + 1e-9)


def _sym_templates(soft: bool) -> np.ndarray:
    """Simge kalıpları: satır başına bir simge (sıfır ortalamalı, birim uzunlukta).  soft: küçük/bulanık kodlar için."""
    if soft not in _SYM_T:
        rows = []
        for sym in SY.SYMBOLS:
            full = np.zeros((SY.SIZE, SY.SIZE), np.float32)
            full[SY.FRAME:-SY.FRAME, SY.FRAME:-SY.FRAME] = np.array(sym["bits"], np.float32)
            t = cv2.resize(full, (SYM_W, SYM_W), interpolation=cv2.INTER_NEAREST)
            rows.append(_unit(cv2.GaussianBlur(t, (0, 0), 1.9 if soft else 0.9)))
        _SYM_T[soft] = np.stack(rows)
    return _SYM_T[soft]


def _plain_template(n: int, soft: bool) -> np.ndarray:
    if (n, soft) not in _PLAIN_T:
        full = np.array(MK.cells(f"kare-{n}"), np.float32)
        t = cv2.resize(full, (PLAIN_W, PLAIN_W), interpolation=cv2.INTER_NEAREST)
        _PLAIN_T[(n, soft)] = _unit(cv2.GaussianBlur(t, (0, 0), 2.6 if soft else 1.2))
    return _PLAIN_T[(n, soft)]


def _patch(gray: np.ndarray, quad: np.ndarray, w: int) -> np.ndarray | None:
    """Kare adayını w x w piksele açar (0 koyu … 1 açık).  Karşıtlığı yoksa None."""
    side = float(np.mean([np.linalg.norm(quad[(i + 1) % 4] - quad[i]) for i in range(4)]))
    W = 2 * w                                   # iki kat açıp alan ortalamasıyla küçült: örtüşme olmasın
    dst = np.array([[0, 0], [W, 0], [W, W], [0, W]], np.float32) - 0.5
    src = gray
    if side > 2.5 * W:
        k = int(side / W)
        src = cv2.blur(gray, (k, k))
    big = cv2.warpPerspective(src, cv2.getPerspectiveTransform(quad.astype(np.float32), dst), (W, W),
                              flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    p = cv2.resize(big, (w, w), interpolation=cv2.INTER_AREA).astype(np.float32)
    lo, hi = np.percentile(p, (5, 95))
    if hi - lo < 40:
        return None
    return np.clip((p - lo) / (hi - lo), 0, 1)


def _side(quad: np.ndarray) -> float:
    return float(np.mean([np.linalg.norm(quad[(i + 1) % 4] - quad[i]) for i in range(4)]))


def _sym_evidence(gray: np.ndarray, quad: np.ndarray, loose: bool = False) -> np.ndarray | None:
    """Kare adayının, dört yönün her biri için en çok benzediği simgeye benzerliği: (4,).  Çerçevesi koyu değilse None.

    Yön r: adayın r. köşesi simgenin sol üst köşesi sayılır."""
    patch = _patch(gray, quad, SYM_W)
    if patch is None:
        return None
    c = SY.FRAME * SYM_CELL - 1
    ring = np.concatenate([patch[:c].ravel(), patch[-c:].ravel(), patch[:, :c].ravel(), patch[:, -c:].ravel()])
    if ring.mean() > 0.45:                      # çerçeve koyu değil: bu bir köşe kodu olamaz
        return None
    T = _sym_templates(_side(quad) < 3.0 * SY.SIZE)
    e = np.array([float((T @ _unit(np.rot90(patch, r))).max()) for r in range(4)], np.float32)
    return np.maximum(e, LOOSE) if loose else e


def _refine(gray: np.ndarray, pts: np.ndarray) -> np.ndarray:
    """Simgeli kodun köşelerini alt piksel duyarlığında düzeltir (sade kodlarda bunu ArUco yapar)."""
    w = int(np.clip(_side(pts) / 12.0, 2, 8))
    p = pts.astype(np.float32).reshape(-1, 1, 2).copy()
    try:
        cv2.cornerSubPix(gray, p, (w, w), (-1, -1), (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.01))
    except cv2.error:
        return pts
    out = p.reshape(4, 2).astype(np.float64)
    return out if np.abs(out - pts).max() <= w + 1 else pts


def _detect_once(gray: np.ndarray, scale: float = 1.0, loose: bool = False) -> tuple[dict, list]:
    """Bir görüntüdeki köşe kodları.

    Döner: (eski formların köşeye özel kodları {0..3: köşeler}, öteki kodların adayları).
    Aday: {"pts": köşeler (4x2), "e": dört yön için kanıt (4,), "exact": yön kesin mi (sade kod)}."""
    global _DETECTOR
    if _DETECTOR is None:
        _DETECTOR = cv2.aruco.ArucoDetector(_DICT, _params())
    corners, ids, rejected = _DETECTOR.detectMarkers(gray)
    found, cands, unknown = {}, [], [np.asarray(q, np.float64).reshape(4, 2) for q in (rejected or ())]
    for c, i in zip(corners or (), np.asarray(ids).flatten().tolist() if ids is not None else ()):
        raw = np.asarray(c).reshape(4, 2).astype(np.float64)
        if i in MK.LEGACY_IDS:
            pts = raw / scale
            per = cv2.arcLength(pts.astype(np.float32), True)
            if i not in found or per > found[i][1]:
                found[i] = (pts, per)
            continue
        if i in MK.WEAK_IDS:                    # yalın desenli kod: sayfadaki başka kareler de böyle çözülebiliyor
            unknown.append(raw)
            continue
        # ArUco bir simgeyi de yanlışlıkla sade kod sanabilir: sade kalıba, simgelere benzediğinden daha çok benzemeli
        patch = _patch(gray, raw, PLAIN_W)
        plain = float(_plain_template(i, _side(raw) < 30) @ _unit(patch)) if patch is not None else 1.0
        sym = _sym_evidence(gray, raw) if plain < 0.9 else None
        if sym is not None and float(sym.max()) > plain + 0.05:
            unknown.append(raw)
        else:
            cands.append({"pts": raw / scale, "e": np.array([1.0, 0.0, 0.0, 0.0], np.float32), "exact": True})
    if len(found) < 4 and sum(1 for c in cands if c["exact"]) < 4:
        for q in unknown:
            sides = [np.linalg.norm(q[(i + 1) % 4] - q[i]) for i in range(4)]
            if min(sides) < 9 or max(sides) > 1.6 * min(sides):
                continue
            e = _sym_evidence(gray, q, loose)
            if e is not None and float(e.max()) >= SYM_MIN:
                cands.append({"pts": _refine(gray, q) / scale, "e": e, "exact": False})
    return {i: v[0] for i, v in found.items()}, cands


def _place_uniform(marks: list) -> dict:
    """Köşe sırası kendi duruşuna göre verilmiş kodların her birinin sayfanın hangi köşesi olduğunu bulur:
    {0: sol üst, 1: sağ üst, 2: sağ alt, 3: sol alt}.

    Sayfanın "sağ" ve "aşağı" yönleri kodların kendi köşe sırasından okunur; köşe, kodun bu eksenlerdeki konumundan
    belirlenir (kâğıt ters ya da yan dursa da doğru çıkar)."""
    if len(marks) < 3:
        return {}
    P = np.asarray(marks, dtype=np.float64)                     # n x 4 x 2: sol üst, sağ üst, sağ alt, sol alt
    rights = (P[:, 1] - P[:, 0]) + (P[:, 2] - P[:, 3])
    downs = (P[:, 3] - P[:, 0]) + (P[:, 2] - P[:, 1])
    right, down = np.median(rights, axis=0), np.median(downs, axis=0)
    side = (np.linalg.norm(right) + np.linalg.norm(down)) / 4.0  # kod kenarı (piksel)
    if side < 2:
        return {}
    ru, dv = right / np.linalg.norm(right), down / np.linalg.norm(down)
    c = P.mean(axis=1)
    u, v = c @ ru, c @ dv
    k = side / L.MARKER_SIZE                                     # milimetre başına piksel (yaklaşık)
    col = np.clip(np.rint((u - u.min()) / (k * (L.PAGE_W - 2 * L.MARKER_EDGE - L.MARKER_SIZE))), 0, 1).astype(int)
    row = np.clip(np.rint((v - v.min()) / (k * (L.PAGE_H - 2 * L.MARKER_EDGE - L.MARKER_SIZE))), 0, 1).astype(int)
    out = {}
    for j in range(len(marks)):
        pos = {(0, 0): 0, (0, 1): 1, (1, 1): 2, (1, 0): 3}[(int(row[j]), int(col[j]))]
        if pos in out:
            return {}                                            # iki kod aynı köşeye düştü: güvenilmez
        out[pos] = P[j]
    return out


def _best_corner_set(picks: list) -> tuple[dict, float, bool] | None:
    """Adaylar (kanıt, köşeler, yön, kesin mi) arasından sayfanın köşelerine oturan dörtlüyü (yoksa üçlüyü) seçer.

    Kodlar aynı boyda olmalı ve aralarındaki uzaklık formdaki ölçülere uymalıdır; böylece sayfadaki başka kareler
    (harfler, kutular) köşe kodu sanılmaz, kâğıdın yan durduğu varsayım da elenir.
    Döner: (köşeler, ortalama kanıt, yön kesin mi: hepsi sade kod mu)."""
    for size in (4, 3):
        for combo in itertools.combinations(picks, size):
            marks = [np.roll(q, -r, axis=0) for _e, q, r, _x in combo]
            sides = [_side(m) for m in marks]
            if max(sides) > 1.5 * min(sides):
                continue
            placed = _place_uniform(marks)
            if len(placed) != size:
                continue
            k = float(np.median(sides)) / L.MARKER_SIZE               # milimetre başına piksel
            cen = {i: p.mean(axis=0) for i, p in placed.items()}
            ok = True
            for a, b, mm in ((0, 1, L.PAGE_W), (3, 2, L.PAGE_W), (0, 3, L.PAGE_H), (1, 2, L.PAGE_H)):
                if a in cen and b in cen:
                    want = (mm - 2 * L.MARKER_EDGE - L.MARKER_SIZE) * k
                    if not (0.7 * want <= float(np.linalg.norm(cen[a] - cen[b])) <= 1.4 * want):
                        ok = False
            if ok:
                return placed, float(np.mean([e for e, _q, _r, _x in combo])), all(x for _e, _q, _r, x in combo)
    return None


def _hypotheses(cands: list) -> list[tuple[dict, bool, float]]:
    """Adaylardan sayfanın olası duruşlarını çıkarır; en güçlü kanıtlı olan başta: [(köşeler, kesin mi, kanıt), …]."""
    if len(cands) < 3:
        return []
    # Köşe kodları sayfadaki en büyük siyah karelerdir; onlardan belirgin biçimde küçük kareler (harfler, kutular,
    # yuvarlaklar) bir simgeye benzese de köşe kodu olamaz.
    big = max(_side(c["pts"]) for c in cands)
    cands = [c for c in cands if _side(c["pts"]) >= 0.55 * big]
    if len(cands) < 3:
        return []

    def ang(v):
        return float(np.arctan2(v[1], v[0]))

    base = ang(cands[0]["pts"][1] - cands[0]["pts"][0])
    out = []
    for k in range(4):                           # sayfanın "sağ" yönü için dört olasılık
        want = base + k * np.pi / 2
        picks = []
        for c in cands:
            q = c["pts"]
            d = [abs(np.angle(np.exp(1j * (ang(q[(r + 1) % 4] - q[r]) - want)))) for r in range(4)]
            r = int(np.argmin(d))
            if c["e"][r] >= SYM_MIN:
                picks.append((float(c["e"][r]), q, r, bool(c["exact"])))
        if len(picks) < 3:
            continue
        picks.sort(key=lambda t: (-t[3], -t[0]))                      # önce kesin (sade) kodlar, sonra kanıta göre
        hit = _best_corner_set(picks[:6])
        if hit is not None and hit[1] >= SYM_MEAN:
            out.append((hit[0], hit[2], hit[1]))
    out.sort(key=lambda h: (-len(h[0]), -int(h[1]), -h[2]))
    return out


def _merge_cands(have: list, new: list) -> None:
    """Aynı kodun farklı denemelerde yeniden bulunan kopyalarını eler (kesin olan ya da kanıtı güçlü olan kalır)."""
    for c in new:
        cen, side = c["pts"].mean(axis=0), _side(c["pts"])
        for i, o in enumerate(have):
            if np.linalg.norm(cen - o["pts"].mean(axis=0)) <= 0.5 * side:
                if (c["exact"], float(c["e"].max())) > (o["exact"], float(o["e"].max())):
                    have[i] = c
                break
        else:
            have.append(c)


def detect_page(gray: np.ndarray, loose: bool = False) -> list[tuple[dict, bool]]:
    """Köşe kodlarından sayfanın olası duruşlarını bulur: [(köşeler {0 sol üst, 1 sağ üst, 2 sağ alt, 3 sol alt}, kesin mi)].

    İlk öğe en güçlü olasılıktır.  "Kesin": yön sade koddan (ya da eski formların köşeye özel kodlarından) okundu.
    Kesin değilse (simgeli kodlar) çağıran, alttaki şeridi okuyarak doğru duruşu seçer."""
    found, cands = {}, []

    def result() -> list[tuple[dict, bool]]:
        hyps = [(p, x) for p, x, _e in _hypotheses(cands)]
        n = len(hyps[0][0]) if hyps else 0
        if len(found) > n or (found and not hyps):
            return [(dict(found), True)] + hyps
        return hyps

    def variants():
        yield gray, 1.0
        yield cv2.GaussianBlur(gray, (5, 5), 0), 1.0
        yield cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8)).apply(gray), 1.0
        m = max(gray.shape[:2])
        if m > 1800:
            sc = 1400.0 / m
            yield cv2.resize(gray, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA), sc
        if m < 1500:
            yield cv2.resize(gray, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC), 2.0

    res: list = []
    for img, sc in variants():
        old, new = _detect_once(img, sc, loose)
        for i, pts in old.items():
            found.setdefault(i, pts)
        _merge_cands(cands, new)
        res = result()
        if res and len(res[0][0]) == 4:
            break
    return res


def detect_markers(gray: np.ndarray, loose: bool = False) -> dict:
    """Köşe kodlarını bulur: {köşe (0 sol üst, 1 sağ üst, 2 sağ alt, 3 sol alt): 4x2 köşe dizisi}.

    Simgeli kodlarda yön kesin olmayabilir; okuma için detect_page kullanılır.  loose: canlı kamera görüntüsünün
    küçültülmüş karesinde formun görünüp görünmediğini anlamak için (simge seçilemese de siyah kareler sayılır)."""
    res = detect_page(gray, loose)
    return res[0][0] if res else {}


def _flip_half_turn(found: dict) -> dict:
    """Aynı köşeler, kâğıt baş aşağı varsayılarak."""
    return {(i + 2) % 4: np.roll(p, -2, axis=0) for i, p in found.items()}


def _homography(found: dict) -> tuple[np.ndarray | None, float]:
    src, dst = [], []
    for i, pts in found.items():
        for (x, y), (mx, my) in zip(pts, L.marker_corners(i)):
            src.append([x, y])
            dst.append([mx * S, my * S])
    src = np.array(src, dtype=np.float64)
    dst = np.array(dst, dtype=np.float64)
    H, _ = cv2.findHomography(src, dst, 0)
    if H is None:
        return None, 1e9
    proj = cv2.perspectiveTransform(src.reshape(-1, 1, 2), H).reshape(-1, 2)
    err = float(np.sqrt(((proj - dst) ** 2).sum(axis=1)).mean())
    return H, err


# ------------------------------------------------------------------ görüntü hazırlığı

def _normalize(gray: np.ndarray) -> np.ndarray:
    """Aydınlatma farklarını giderir: 1.0 = kâğıt beyazı, 0.0 = siyah."""
    small = cv2.resize(gray, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))   # ≈ 7,6 mm: dolu yuvarlaktan büyük
    bg = cv2.morphologyEx(small, cv2.MORPH_CLOSE, k)
    bg = cv2.GaussianBlur(bg, (0, 0), 6)
    bg = cv2.resize(bg, (gray.shape[1], gray.shape[0]), interpolation=cv2.INTER_LINEAR)
    bg = np.maximum(bg.astype(np.float32), 40.0)
    norm = gray.astype(np.float32) / bg
    return np.clip(norm, 0.0, 1.0)


def _disc_mask(r: int) -> np.ndarray:
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    return (xx * xx + yy * yy) <= r * r


def _measure(norm: np.ndarray, centers_px, r_px: float) -> np.ndarray:
    """Her yuvarlağın iç bölümünün koyuluğunu (0 beyaz … 1 siyah) ölçer."""
    r = max(2, int(round(r_px * INNER)))
    mask = _disc_mask(r)
    h, w = norm.shape
    out = np.zeros(len(centers_px), dtype=np.float32)
    for i, (cx, cy) in enumerate(centers_px):
        x, y = int(round(float(cx))), int(round(float(cy)))
        if x - r < 0 or y - r < 0 or x + r + 1 > w or y + r + 1 > h:
            continue
        patch = norm[y - r:y + r + 1, x - r:x + r + 1]
        out[i] = 1.0 - float(patch[mask].mean())
    return out


def _ring_offsets(dark: np.ndarray, centers_px: np.ndarray, r_px: float, search_px: int):
    """Her yuvarlağın basılı çemberini beklenen yerin çevresinde arar.

    Dönen değer: (kayma[N,2], skor[N]).  Skor, çember şablonuyla benzerliktir.
    """
    n = len(centers_px)
    disp = np.zeros((n, 2), dtype=np.float32)
    score = np.zeros(n, dtype=np.float32)
    if n == 0:
        return disp, score
    half = int(round(r_px)) + 4
    tpl = np.zeros((2 * half + 1, 2 * half + 1), dtype=np.float32)
    cv2.circle(tpl, (half, half), int(round(r_px)), 1.0, 2, cv2.LINE_AA)
    pad = half + search_px + 2
    h, w = dark.shape
    x0 = max(0, int(centers_px[:, 0].min()) - pad)
    y0 = max(0, int(centers_px[:, 1].min()) - pad)
    x1 = min(w, int(centers_px[:, 0].max()) + pad + 1)
    y1 = min(h, int(centers_px[:, 1].max()) + pad + 1)
    roi = dark[y0:y1, x0:x1]
    if roi.shape[0] <= tpl.shape[0] or roi.shape[1] <= tpl.shape[1]:
        return disp, score
    resp = cv2.matchTemplate(roi, tpl, cv2.TM_CCOEFF_NORMED)
    rh, rw = resp.shape
    for i, (cx, cy) in enumerate(centers_px):
        # resp[y, x] → çember merkezi (x0 + x + half, y0 + y + half)
        px = int(round(float(cx))) - x0 - half
        py = int(round(float(cy))) - y0 - half
        ax, bx = px - search_px, px + search_px + 1
        ay, by = py - search_px, py + search_px + 1
        if ax < 0 or ay < 0 or bx > rw or by > rh:
            continue
        _, peak, _, loc = cv2.minMaxLoc(resp[ay:by, ax:bx])
        disp[i] = (loc[0] - search_px, loc[1] - search_px)
        score[i] = peak
    return disp, score


def _poly_terms(x: np.ndarray, y: np.ndarray, deg: int) -> np.ndarray:
    cols = [np.ones_like(x)]
    if deg >= 1:
        cols += [x, y]
    if deg >= 2:
        cols += [x * x, x * y, y * y]
    if deg >= 3:
        cols += [x ** 3, x * x * y, x * y * y, y ** 3]
    return np.stack(cols, axis=1)


def _nx(v):
    return (v - CANON_W / 2.0) / (CANON_W / 2.0)


def _ny(v):
    return (v - CANON_H / 2.0) / (CANON_H / 2.0)


def _fit_field(pts: np.ndarray, disp: np.ndarray, score: np.ndarray, min_score: float = 0.30):
    """Çember kaymalarından sayfa üzerinde yumuşak bir düzeltme alanı kurar.

    Kâğıdın kıvrılması ya da mercek bozulması yüzünden köşe işaretçileriyle yapılan
    hizalamadan arta kalan kaymayı giderir.  Dönen değer: (işlev, kullanılan nokta sayısı);
    işlev(noktalar[N,2]) → kayma[N,2].
    """
    def zero(q):
        return np.zeros((len(q), 2), dtype=np.float32)

    if len(pts) == 0:
        return zero, 0
    good = score >= max(min_score, 0.6 * float(np.median(score)))
    if good.sum() < 4:
        return zero, 0
    P, D = pts[good].astype(np.float64), disp[good].astype(np.float64)
    keep = np.ones(len(P), dtype=bool)
    coef, deg = None, 0
    for _ in range(4):
        n = int(keep.sum())
        deg = 3 if n >= 90 else 2 if n >= 36 else 1 if n >= 10 else 0
        A = _poly_terms(_nx(P[keep, 0]), _ny(P[keep, 1]), deg)
        coef, *_ = np.linalg.lstsq(A, D[keep], rcond=None)
        resid = np.linalg.norm(_poly_terms(_nx(P[:, 0]), _ny(P[:, 1]), deg) @ coef - D, axis=1)
        tol = max(2.5, 3.0 * float(np.median(resid[keep])))
        new_keep = resid <= tol
        if new_keep.sum() < 4 or (new_keep == keep).all():
            break
        keep = new_keep
    final_coef, final_deg = coef, deg

    def fld(q):
        q = np.asarray(q, dtype=np.float64)
        return (_poly_terms(_nx(q[:, 0]), _ny(q[:, 1]), final_deg) @ final_coef).astype(np.float32)

    return fld, int(keep.sum())


_REFERENCES: dict = {}
REF_W, REF_H = CANON_W // 2, CANON_H // 2


def _ref_key(spec: L.FormSpec) -> tuple:
    return (spec.n_questions, spec.n_options, spec.types, spec.id_digits, spec.kind, spec.n_booklets)


def has_reference(spec: L.FormSpec) -> bool:
    return _ref_key(spec) in _REFERENCES


def set_reference(spec: L.FormSpec, image: np.ndarray) -> None:
    """Boş formun çizilmiş görüntüsünü (gri ya da renkli) şablon olarak kaydeder.

    Masaüstünde şablon PDF'ten kendiliğinden üretilir; tarayıcıda PDF'i çizen taraf burayı çağırır.
    """
    gray = image if image.ndim == 2 else cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    if gray.shape != (REF_H, REF_W):
        gray = cv2.resize(gray, (REF_W, REF_H), interpolation=cv2.INTER_AREA)
    if len(_REFERENCES) > 12:
        _REFERENCES.clear()
    _REFERENCES[_ref_key(spec)] = 1.0 - gray.astype(np.float32) / 255.0


def reference_pdf(spec: L.FormSpec) -> bytes:
    """Kaba hizalamada şablon olarak kullanılan, başlık bilgisi boş formun PDF'i."""
    from . import formpdf
    from . import model as M
    exam = M.new_exam(spec.n_questions, spec.n_options, spec.id_digits)
    for q, t in zip(exam["questions"], spec.types):
        q["type"] = t
    exam["booklets"] = spec.n_booklets
    return formpdf.build_form_pdf(exam, spec.kind)     # şablon yalnızca numara ve cevap bölgelerinde kullanılır; düzen (rev) fark etmez


def _reference_dark(spec: L.FormSpec) -> np.ndarray | None:
    """Boş formun ideal görüntüsü (koyuluk haritası, yarım çözünürlük); üretilemezse None."""
    key = _ref_key(spec)
    if key in _REFERENCES:
        return _REFERENCES[key]
    try:
        from . import pdfio
        img = next(pdfio.render_pdf_pages(reference_pdf(spec), dpi=int(round(25.4 * S / 2))))
    except Exception:
        return None                    # PDF çizici yok (tarayıcı): kaba hizalama atlanır
    set_reference(spec, img)
    return _REFERENCES[key]


def _tile_regions(lay: L.Layout, with_ids: bool) -> list[tuple[float, float, float, float]]:
    d = lay.density
    total = lay.n_cols * lay.col_content + (lay.n_cols - 1) * lay.col_gap
    regions = [(lay.ans_x - 1.0, L.ANS_HEAD_Y - 3.0, lay.ans_x + total + 1.0,
                lay.row_y(lay.rows - 1) + d.radius + 1.5)]
    if with_ids:
        regions.append((12.0, L.ID_TOP, lay.id_right, L.BLOCK_BOTTOM))
    return regions


def _coarse_field(dark: np.ndarray, spec: L.FormSpec, lay: L.Layout, with_ids: bool):
    """Sayfayı boş form şablonuyla karo karo eşleştirip büyük kaymaları (± 4,5 mm) bulur."""
    ref = _reference_dark(spec)
    if ref is None:
        return (lambda q: np.zeros((len(q), 2), dtype=np.float32)), 0, 0
    half = cv2.resize(dark, (ref.shape[1], ref.shape[0]), interpolation=cv2.INTER_AREA)
    k = S / 2.0                      # yarım çözünürlükte px/mm
    tile = int(round(20 * k))
    step = int(round(10 * k))
    m = int(round(4.5 * k))
    H, W = ref.shape
    pts, disp, score = [], [], []
    for (x0, y0, x1, y1) in _tile_regions(lay, with_ids):
        ax, ay, bx, by = int(x0 * k), int(y0 * k), int(x1 * k), int(y1 * k)
        nx = max(1, int(np.ceil((bx - ax - tile) / step)) + 1)     # karolar yarı yarıya örtüşür
        ny = max(1, int(np.ceil((by - ay - tile) / step)) + 1)
        xs = [ax] if nx == 1 else [int(round(ax + i * (bx - ax - tile) / (nx - 1))) for i in range(nx)]
        ys = [ay] if ny == 1 else [int(round(ay + i * (by - ay - tile) / (ny - 1))) for i in range(ny)]
        for ty in ys:
            for tx in xs:
                tw, th = min(tile, bx - tx), min(tile, by - ty)
                if tw < tile // 2 or th < tile // 2:
                    continue
                if tx - m < 0 or ty - m < 0 or tx + tw + m > W or ty + th + m > H:
                    continue
                tpl = ref[ty:ty + th, tx:tx + tw]
                if float(tpl.mean()) < 0.015 or float(tpl.std()) < 0.05:
                    continue
                res = cv2.matchTemplate(half[ty - m:ty + th + m, tx - m:tx + tw + m], tpl, cv2.TM_CCOEFF_NORMED)
                _, peak, _, loc = cv2.minMaxLoc(res)
                pts.append(((tx + tw / 2.0) * 2.0, (ty + th / 2.0) * 2.0))
                disp.append(((loc[0] - m) * 2.0, (loc[1] - m) * 2.0))
                score.append(peak)
    if not pts:
        return (lambda q: np.zeros((len(q), 2), dtype=np.float32)), 0, 0
    pts_a = np.array(pts, dtype=np.float32)
    fld, used = _fit_field(pts_a, np.array(disp, dtype=np.float32), np.array(score, dtype=np.float32), min_score=0.25)
    return fld, used, len(pts)


# ------------------------------------------------------------------ işaret kararı

def _thresholds(groups: list[np.ndarray]) -> dict:
    """Sayfadaki bütün yuvarlaklardan o sayfaya özgü eşikleri çıkarır.

    base  : boş yuvarlağın tipik koyuluğu
    ref   : o öğrencinin tipik işaret koyuluğu (silik yazan öğrencide düşük çıkar)
    floor : gürültünün üstü sayılan en küçük koyuluk
    """
    allv = np.concatenate(groups) if groups else np.zeros(1, dtype=np.float32)
    base = float(np.median(allv))
    sigma = 1.4826 * float(np.median(np.abs(allv - base)))
    floor = float(np.clip(5.0 * sigma, 0.06, 0.12))
    tops = np.array([float(g.max()) - base for g in groups]) if groups else np.zeros(0)
    cand = tops[tops >= max(0.10, floor)]
    known = len(cand) >= 3
    ref = float(np.median(cand)) if known else 0.55
    ref = float(np.clip(ref, 0.12, 0.90))
    return {
        "base": base,
        "ref": ref,
        "floor": floor,
        "hi": max(0.10, floor, 0.45 * ref),
        "lo": max(floor, 0.22 * ref),
        "faint": known and ref < 0.20,
    }


def _decide(vals: np.ndarray, th: dict) -> tuple[list[int], str]:
    s = vals - th["base"]
    order = np.argsort(-s)
    marked = [int(i) for i in order if s[i] >= th["hi"]]
    if len(marked) == 1:
        rest = [int(i) for i in order if th["lo"] <= s[i] < th["hi"]]
        if rest and s[rest[0]] > 0.42 * s[marked[0]]:
            return marked, DOUBT            # ikinci, silik bir işaret var
        return marked, OK
    if len(marked) >= 2:
        return sorted(marked), MULTI
    # tam işaret yok: gürültünün üstündeki her iz kullanıcıya sorulur, sessizce boş sayılmaz
    weak = [int(i) for i in order if s[i] >= th["floor"]]
    if not weak:
        return [], EMPTY
    top = weak[0]
    clear = len(weak) == 1 or s[top] >= 1.8 * s[weak[1]]
    if clear and s[top] >= th["lo"]:
        return [top], DOUBT                  # silik ama belirgin tek işaret: cevap sayılır, kontrol istenir
    return [], DOUBT                         # çok hafif iz (silinmiş olabilir): boş sayılır, kontrol istenir


# ------------------------------------------------------------------ ana okuma

def _strip_bits(norm: np.ndarray, xs: list[float], ys: list[float]) -> dict | None:
    """Şeridin hücrelerini verilen merkezlerde (milimetre) okur."""
    vals = []
    hw, hh = L.STRIP_CELL * S * 0.25, L.STRIP_H * S * 0.30
    for x, y in zip(xs, ys):
        patch = norm[max(0, int(y * S - hh)):int(y * S + hh) + 1, max(0, int(x * S - hw)):int(x * S + hw) + 1]
        if patch.size == 0:
            return None
        vals.append(float(patch.mean()))
    lo, hi = min(vals), max(vals)
    if hi - lo < 0.25:
        return None
    thr = (lo + hi) / 2.0
    return L.decode_strip([1 if v < thr else 0 for v in vals])


def _read_strip(norm: np.ndarray) -> tuple[dict | None, bool]:
    """Alt kenardaki kod şeridini okur.  Döner: (şerit, yerinden kaymış mıydı).

    Önce şeridin formdaki yerinde okunur.  Okunamazsa (kâğıt kıvrık ya da fotoğraf eğikse şerit birkaç milimetre
    kayabilir) şeridin gerçek yeri görüntüden bulunur: siyah hücrelerin oluşturduğu bandın uçları ve eğrisi ölçülür,
    hücreler bu eğri üzerinde okunur.  Şeritte başlangıç/bitiş deseni ve sağlama olduğundan yanlış okuma kabul edilmez."""
    n = L.STRIP_BITS
    xs = [L.STRIP_X + (i + 0.5) * L.STRIP_CELL for i in range(n)]
    out = _strip_bits(norm, xs, [L.STRIP_Y + L.STRIP_H / 2] * n)
    if out is not None:
        return out, False
    pad_x, pad_y = 3.0, 4.5
    x0, x1 = int((L.STRIP_X - pad_x) * S), int((L.STRIP_X + n * L.STRIP_CELL + pad_x) * S)
    y0, y1 = int((L.STRIP_Y - pad_y) * S), min(norm.shape[0], int((L.STRIP_Y + L.STRIP_H + pad_y) * S))
    band = norm[y0:y1, x0:x1]
    if band.size == 0:
        return None, False
    dark = band < 0.5
    need = 0.55 * L.STRIP_H * S                               # sütunda şerit yüksekliğinin yarısından çoğu koyu olmalı (yazı elenir)
    cols = np.nonzero(dark.sum(axis=0) >= need)[0]
    if len(cols) < 0.2 * n * L.STRIP_CELL * S:
        return None, False
    rows = np.arange(band.shape[0], dtype=np.float64)[:, None]
    cy = (dark[:, cols] * rows).sum(axis=0) / dark[:, cols].sum(axis=0)        # her koyu sütunun düşey ağırlık merkezi
    fit = np.polyfit(cols.astype(np.float64), cy, 2)                           # kıvrık kâğıtta şerit hafif yay çizer
    keep = np.abs(np.polyval(fit, cols) - cy) < 0.25 * L.STRIP_H * S           # şeride ait olmayan sütunları at
    if keep.sum() < 0.6 * len(cols):
        return None, False
    cols, cy = cols[keep], cy[keep]
    fit = np.polyfit(cols.astype(np.float64), cy, 2)
    left, right = float(cols.min()), float(cols.max()) + 1.0                   # şerit iki ucunda da siyah hücreyle biter
    width = (right - left) / S
    if not (0.94 * n * L.STRIP_CELL <= width <= 1.06 * n * L.STRIP_CELL):
        return None, False
    cell = width / n
    cx = [(x0 + left) / S + (i + 0.5) * cell for i in range(n)]
    cyv = [(y0 + float(np.polyval(fit, x * S - x0))) / S for x in cx]
    return _strip_bits(norm, cx, cyv), True


def _ink_ratio(gray: np.ndarray) -> float:
    small = cv2.resize(gray, (0, 0), fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    blur = cv2.GaussianBlur(small, (0, 0), 15)
    return float(((blur.astype(np.int16) - small.astype(np.int16)) > 40).mean())


def read_page(img: np.ndarray, spec: L.FormSpec, accept_any_kind: bool = False,
              keep_view: bool = True) -> ReadResult:
    """Bir sayfayı okur. spec sınav tanımından gelen form düzenidir."""
    res = ReadResult()
    gray = img if img.ndim == 2 else cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    hyps = detect_page(gray)
    found, exact = hyps[0] if hyps else ({}, True)
    res.markers = len(found)
    ids = set(found)
    enough = len(found) >= 3 or ids in ({0, 2}, {1, 3})
    if not enough:
        if _ink_ratio(gray) < 0.004:
            res.code, res.error = "blank", "Boş sayfa."
        else:
            res.code = "no_form"
            res.error = ("Form bulunamadı: köşelerdeki siyah karelerin en az üçü görünmüyor. "
                         "Sayfanın tamamı görünecek şekilde yeniden tarayın ya da fotoğraflayın.")
        return res

    def flatten(marks: dict):
        H, _err = _homography(marks)
        if H is None:
            return None, None, None
        warped = cv2.warpPerspective(gray, H, (CANON_W, CANON_H), flags=cv2.INTER_LINEAR,
                                     borderMode=cv2.BORDER_CONSTANT, borderValue=255)
        norm = _normalize(warped)
        strip, moved = _read_strip(norm)
        return H, norm, (strip, moved)

    moved = False
    if exact:
        H, norm, sm = flatten(found)
        strip, moved = sm if sm else (None, False)
    else:
        # Simgeli köşe kodları: yön simgeden çıkarıldı, kesin değil.  Alttaki şeridin okunduğu duruş doğrudur;
        # hiçbir duruşta okunamıyorsa sayfa okunmaz (baş aşağı okuma riski alınmaz).
        H = norm = strip = None
        tried, spare = [], None
        for marks, _x in hyps[:4]:
            for cand in (marks, _flip_half_turn(marks)):
                sig = tuple(sorted((i, tuple(np.round(p[0]).tolist())) for i, p in cand.items()))
                if sig in tried:
                    continue
                tried.append(sig)
                h2, n2, sm = flatten(cand)
                s2, m2 = sm if sm else (None, False)
                if s2 is None:
                    continue
                if not m2:                       # şerit tam yerinde okundu: doğru duruş budur
                    H, norm, strip, moved, found = h2, n2, s2, False, cand
                    break
                if spare is None:                # şerit kaymış olarak okundu: yerinde okunan çıkmazsa buna dönülür
                    spare = (h2, n2, s2, cand)
            if strip is not None:
                break
        if strip is None and spare is not None:
            H, norm, strip, found = spare
            moved = True
        if strip is None:
            res.code = "no_form"
            res.error = ("Formun yönü anlaşılamadı: alt kenardaki kod şeridi okunamadı. "
                         "Sayfanın tamamı net görünecek şekilde yeniden tarayın ya da fotoğraflayın.")
            return res
    if H is None:
        res.code, res.error = "no_form", "Form hizalanamadı."
        return res
    if len(found) < 4:
        res.warnings.append("Köşe karelerinden biri okunamadı; hizalama daha az kesin.")
    if moved:                                   # şerit olması gereken yerde değil: sayfanın alt bölümü kaymış
        res.warnings.append("Kâğıt kıvrık ya da eğik görünüyor (alttaki kod şeridi yerinden kaymış); işaretleri kontrol edin.")
    if keep_view:
        Hv = np.diag([VIEW_S / S, VIEW_S / S, 1.0]) @ H
        src = img if img.ndim == 3 else cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        res.view = cv2.warpPerspective(src, Hv, (int(round(L.PAGE_W * VIEW_S)), int(round(L.PAGE_H * VIEW_S))),
                                       flags=cv2.INTER_AREA, borderMode=cv2.BORDER_CONSTANT,
                                       borderValue=(255, 255, 255))

    res.strip = strip
    if strip is None:
        res.warnings.append("Form kodu okunamadı; sınav tanımındaki düzen esas alındı.")
        res.kind = spec.kind
    else:
        res.kind = strip["kind"]
        diffs = []
        if strip["n_questions"] != spec.n_questions:
            diffs.append(f"formda {strip['n_questions']} soru var, sınav tanımında {spec.n_questions}")
        if strip["n_options"] != spec.n_options:
            diffs.append(f"formda {strip['n_options']} şık var, sınav tanımında {spec.n_options}")
        if strip["id_digits"] != spec.id_digits:
            diffs.append(f"formda numara {strip['id_digits']} haneli, sınav tanımında {spec.id_digits}")
        if not diffs and strip["types_hash"] != spec.code_hash():
            # önceki sürümle basılmış form: şeritteki özet eski düzeni gösteriyorsa kâğıt o düzenle okunur
            old = next((r for r in L.OLD_REVS if dataclasses.replace(spec, rev=r).code_hash() == strip["types_hash"]), None)
            if old is None:
                diffs.append("soru türleri (çoktan seçmeli / doğru–yanlış) ya da kitapçık türü alanı sınav tanımıyla aynı değil")
            else:
                spec = dataclasses.replace(spec, rev=old)
        if diffs:
            res.code = "mismatch"
            res.error = "Bu form bu sınav tanımına uymuyor: " + "; ".join(diffs) + "."
            return res
        if strip["kind"] != spec.kind and not accept_any_kind:
            res.code = "key_sheet" if strip["kind"] == L.KIND_KEY else "student_sheet"
            res.error = ("Bu sayfa cevap anahtarı; öğrenci kâğıdı olarak değerlendirilmedi."
                         if strip["kind"] == L.KIND_KEY else "Bu sayfa öğrenci formu.")
            return res
        if strip["exam_code"] != (spec.exam_code & 0xFFF):
            res.warnings.append("Bu form başka bir sınav tanımından basılmış olabilir (form kodu farklı).")

    if res.kind != spec.kind:                   # ör. öğrenci formu cevap anahtarı olarak yüklendi: o formun düzeni geçerli
        spec = dataclasses.replace(spec, kind=res.kind)
    lay = L.Layout(spec)
    dark = 1.0 - norm
    read_ids = res.kind == L.KIND_STUDENT

    # --- hizalama: (1) boş form şablonuyla kaba eşleştirme, (2) basılı çemberlerle iki tur ince ayar
    r_px = lay.radius * S
    id_r = L.ID_R * S
    base_ans = np.array([(x * S, y * S) for row in lay.answer_bubbles for (x, y) in row], dtype=np.float32)
    side = ([(x * S, y * S) for colb in lay.id_bubbles for (x, y) in colb] if read_ids else [])
    n_idb = len(side)
    side += [(x * S, y * S) for (x, y) in lay.booklet_bubbles]          # kitapçık yuvarlakları numara yuvarlaklarıyla aynı boyda
    base_ids = np.array(side, dtype=np.float32).reshape(-1, 2)
    base_all = np.vstack([base_ans, base_ids])
    n_ans = len(base_ans)
    fine_px = int(round(1.3 * S))

    def refine(start: np.ndarray) -> tuple[np.ndarray, float, int]:
        """Başlangıç konumlarından iki tur ince ayar yapar; (konumlar, çember skoru, kullanılan nokta) döner."""
        pts, used = start, 0
        for window in (fine_px, max(4, fine_px // 2)):
            a_disp, a_score = _ring_offsets(dark, pts[:n_ans], r_px, window)
            i_disp, i_score = _ring_offsets(dark, pts[n_ans:], id_r, window)
            fld, used = _fit_field(base_all, np.vstack([a_disp, i_disp]), np.concatenate([a_score, i_score]))
            pts = pts + fld(base_all)
        _, final = _ring_offsets(dark, pts[:n_ans], r_px, 2)
        return pts, (float(np.median(final)) if len(final) else 0.0), used

    coarse, c_used, c_total = _coarse_field(dark, spec, lay, read_ids)
    pts_c, q_c, used_c = refine(base_all + coarse(base_all))
    pts, align_q, n_used = pts_c, q_c, used_c
    if q_c < 0.55:                                  # kaba adım şüpheliyse onsuz da dene, iyisini al
        pts_0, q_0, used_0 = refine(base_all)
        if q_0 > q_c:
            pts, align_q, n_used = pts_0, q_0, used_0
    ans_pts, id_pts = pts[:n_ans], pts[n_ans:]
    _, a_score2 = _ring_offsets(dark, ans_pts, r_px, 2)

    ans_vals, k = [], 0
    for q in range(spec.n_questions):
        m = len(lay.answer_bubbles[q])
        ans_vals.append(_measure(norm, ans_pts[k:k + m], r_px))
        k += m
    id_vals: list[np.ndarray] = []
    if read_ids:
        for i in range(spec.id_digits):
            id_vals.append(_measure(norm, id_pts[i * 10:(i + 1) * 10], id_r))

    th = _thresholds(ans_vals + id_vals)
    # hizalama kalitesi: boş yuvarlakların basılı çemberi beklenen yerde mi?
    # (dolu yuvarlakta çember görünmez; onlar hesaba katılmaz)
    empty = (np.concatenate(ans_vals) - th["base"]) < th["floor"]
    rings = a_score2[empty] if int(empty.sum()) >= 6 else a_score2
    align_q = float(np.median(rings)) if len(rings) else 0.0
    weak_rings = float((rings < 0.25).mean()) if len(rings) else 1.0
    if n_used < 4 or align_q < 0.30 or weak_rings > 0.30:
        res.warnings.append("Yuvarlaklar net hizalanamadı (bulanık, kıvrık ya da katlanmış sayfa); işaretleri kontrol edin.")
    if th["faint"]:
        res.warnings.append("İşaretler çok silik; okunan cevapları kontrol edin.")

    for q in range(spec.n_questions):
        opts = spec.options(q)
        marked, st = _decide(ans_vals[q], th)
        res.answers.append("".join(opts[i] for i in marked))
        res.status.append(st)
        res.fills.append([round(float(v - th["base"]), 3) for v in ans_vals[q]])

    if lay.booklet_bubbles:
        bk_vals = _measure(norm, id_pts[n_idb:], id_r)
        marked, st = _decide(bk_vals, th)
        res.booklet_fills = [round(float(v - th["base"]), 3) for v in bk_vals]
        if len(marked) == 1:
            res.booklet, res.booklet_status = spec.booklets[marked[0]], st
        else:
            res.booklet_status = MULTI if len(marked) > 1 else (DOUBT if st == DOUBT else EMPTY)

    if read_ids:
        digits = []
        for v in id_vals:
            marked, st = _decide(v, th)
            if len(marked) == 1 and st == OK:
                digits.append(str(marked[0]))
                res.id_status.append(OK)
            else:
                digits.append("?")
                res.id_status.append(MULTI if len(marked) > 1 else (DOUBT if st == DOUBT else EMPTY))
        res.student_no = "".join(digits)

    res.ok = True
    return res


def encode_view(view: np.ndarray, quality: int = 72) -> bytes:
    ok, buf = cv2.imencode(".jpg", view, [cv2.IMWRITE_JPEG_QUALITY, quality])
    if not ok:
        raise RuntimeError("Görüntü kaydedilemedi.")
    return buf.tobytes()
