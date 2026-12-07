"""Okuma doğruluğunu yapay taramalarla ölçer.  Kullanım: python tests/eval_omr.py [sayfa_sayısı]"""
from __future__ import annotations

import os
import sys
import time

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sinavdeg import layout as L          # noqa: E402
from sinavdeg import model as M           # noqa: E402
from sinavdeg import omr, synth           # noqa: E402


# Köşe kodu: SD_MARKER ortam değişkeniyle seçilir (ör. simge-kep); verilmezse varsayılan sade kod
STYLE = {"marker": os.environ["SD_MARKER"]} if os.environ.get("SD_MARKER") else None


def run_condition(name, exam, n, seed, dpi=200, fill_kw=None, distort=None, save_fail=None, double=0.03):
    rng = np.random.default_rng(seed)
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    blank = synth.render_form(exam, dpi=dpi, style=STYLE)
    st = dict(sheets=n, unread=0, q_total=0, q_silent=0, q_flagged=0, q_wrong_flag=0, id_silent=0, id_flag=0, t=0.0, warned=0)
    for i in range(n):
        truth = synth.random_answers(spec, rng, blank=0.08, double=double)
        no = synth.random_no(spec.id_digits, rng)
        img = synth.fill_sheet(blank, lay, dpi, truth, no, rng, **(fill_kw or {}))
        img = distort(img, rng) if distort else img
        t0 = time.perf_counter()
        res = omr.read_page(img, spec)
        st["t"] += time.perf_counter() - t0
        if not res.ok:
            st["unread"] += 1
            if save_fail:
                cv2.imwrite(os.path.join(save_fail, f"{name}_{i}_unread.jpg"), img)
            continue
        page_warned = any("kontrol edin" in w for w in res.warnings)
        st["warned"] += int(page_warned)
        for q, t in enumerate(truth):
            st["q_total"] += 1
            got, s = res.answers[q], res.status[q]
            good = (got == t)
            flagged = s in (omr.DOUBT,) or (s == omr.MULTI and len(t) < 2)
            if not good and s != omr.DOUBT and not page_warned:
                st["q_silent"] += 1
                if save_fail and st["q_silent"] <= 3:
                    cv2.imwrite(os.path.join(save_fail, f"{name}_{i}_q{q + 1}_{t or '-'}_{got or '-'}.jpg"), res.view)
                    print("   sessiz hata", name, i, "soru", q + 1, "doğru:", repr(t), "okunan:", repr(got), s, res.fills[q])
            elif not good:
                st["q_wrong_flag"] += 1
            elif flagged:
                st["q_flagged"] += 1
        if res.student_no != no:
            if "?" in res.student_no or page_warned:
                st["id_flag"] += 1
            else:
                st["id_silent"] += 1
                print("   numara hatası", name, i, no, res.student_no)
    return st


def cover_corner(img, rng):
    """Bir köşe işaretçisini kapatır (zımba, parmak, katlanmış köşe)."""
    h, w = img.shape[:2]
    c = int(rng.integers(0, 4))
    sz = int(0.13 * w)
    x = 0 if c in (0, 3) else w - sz
    y = 0 if c in (0, 1) else h - sz
    out = img.copy()
    out[y:y + sz, x:x + sz] = (235, 235, 235) if rng.random() < 0.5 else (60, 60, 60)
    return out


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 20
    out = "/tmp/sd/fail"
    os.makedirs(out, exist_ok=True)
    e40 = synth.demo_exam(40, 5, 9, n_tf=10)
    e100 = synth.demo_exam(100, 5, 11)
    e150 = synth.demo_exam(150, 5, 12)
    e20 = synth.demo_exam(20, 4, 7)
    S, P = synth.scan_distort, synth.photo_distort
    conds = [
        ("tarama-200", e40, 200, {}, lambda im, r: S(im, r)),
        ("tarama-150", e40, 150, {}, lambda im, r: S(im, r, blur=1.0, noise=8)),
        ("tarama-300", e100, 300, {}, lambda im, r: S(im, r)),
        ("tarama-sb", e40, 200, {}, lambda im, r: S(im, r, bw=True)),
        ("tarama-100dpi", e40, 100, {}, lambda im, r: S(im, r, blur=0.6)),
        ("silik-kalem", e40, 200, dict(darkness=(0.30, 0.45)), lambda im, r: S(im, r)),
        ("silinmis-iz", e40, 200, dict(erased=0.25), lambda im, r: S(im, r)),
        ("ozensiz", e40, 200, dict(sloppy=0.5), lambda im, r: S(im, r)),
        ("foto", e40, 200, {}, lambda im, r: P(im, r)),
        ("foto-dusuk", e40, 200, {}, lambda im, r: P(im, r, long_side=1500, blur=1.0)),
        ("foto-kivrik", e40, 200, {}, lambda im, r: P(im, r, curl_mm=1.0)),
        ("foto-100soru", e100, 200, {}, lambda im, r: P(im, r, long_side=3200)),
        ("sik-150-tarama", e150, 200, {}, lambda im, r: S(im, r)),
        ("sik-150-foto", e150, 200, {}, lambda im, r: P(im, r, long_side=3600, persp=0.04)),
        ("kisa-20", e20, 200, {}, lambda im, r: S(im, r)),
        # --- zorlayıcı koşullar: hata olacaksa uyarıyla gelmeli
        ("foto-kivrik-2mm", e40, 200, {}, lambda im, r: P(im, r, curl_mm=2.0)),
        ("kose-kapali", e40, 200, {}, lambda im, r: cover_corner(S(im, r), r)),
        ("cok-bulanik", e40, 200, {}, lambda im, r: P(im, r, blur=2.6, long_side=1800)),
        ("cok-silik", e40, 200, dict(darkness=(0.18, 0.26)), lambda im, r: S(im, r)),
        ("foto-egik", e40, 200, {}, lambda im, r: P(im, r, persp=0.12)),
    ]
    only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
    print(f"{'koşul':16s} sayfa okunmayan  soru  sessiz_hata  işaretli_hata  gereksiz_uyarı  no_hata  no_uyarı  uyarılı_sayfa  sn/sayfa")
    total_silent = 0
    for k, (name, exam, dpi, fkw, dist) in enumerate(conds):
        if only and name not in only:
            continue
        st = run_condition(name, exam, n, 1000 + k, dpi=dpi, fill_kw=fkw, distort=dist, save_fail=out)
        total_silent += st["q_silent"] + st["id_silent"]
        print(f"{name:16s} {st['sheets']:5d} {st['unread']:9d} {st['q_total']:5d} {st['q_silent']:12d} "
              f"{st['q_wrong_flag']:14d} {st['q_flagged']:15d} {st['id_silent']:8d} {st['id_flag']:9d} {st['warned']:13d} "
              f"{st['t'] / max(1, st['sheets']):9.2f}")
    print("TOPLAM SESSİZ HATA:", total_silent)


if __name__ == "__main__":
    main()
