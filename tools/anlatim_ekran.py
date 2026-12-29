"""Sesli anlatım için ekran görüntülerini ve vurgulanacak alanların konumlarını üretir.

Program örnek bir sınavla baştan sona kullanılır (bilgisayar sürümü, kamera ve telefon görünümü dahil).

Kullanım:  python tools/anlatim_ekran.py <çıktı klasörü> <telefon sitesi klasörü>
Çıktı:     <ad>.png (2000x1125) ve kutular.json  ({görüntü: {alan: [x, y, genişlik, yükseklik] (0–1)}})
Gerekenler: playwright + Chromium, LibreOffice (Excel görüntüsü için), pdftoppm.
"""
from __future__ import annotations

import glob
import json
import mimetypes
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from sinavdeg import layout as L, model as M, pdfio, server, synth  # noqa: E402
from sinavdeg.store import Store  # noqa: E402

OUT = os.path.abspath(sys.argv[1])
SITE = os.path.abspath(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
WORK = tempfile.mkdtemp(prefix="anlatim-")
DATA = os.path.join(WORK, "Sınav Değerlendirme")
os.makedirs(DATA)
SHOWN = "C:\\Users\\Kullanıcı\\Documents\\Sınav Değerlendirme"
VW, VH, DSF = 1280, 720, 1.5625            # 2000 x 1125 görüntü
GW, GH = 2000, 1125
MASA = (228, 232, 238)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

NAMES = ["Ayşe Yılmaz", "Ömer Çelik", "Zeynep Kaya", "Mehmet Demir", "Elif Şahin", "Mustafa Öztürk", "Fatma Aydın",
         "Ahmet Yıldız", "Büşra Arslan", "Emre Doğan", "Hatice Kılıç", "İbrahim Aslan", "Gülşen Çetin", "Okan Güneş"]
ROSTER = [{"no": str(202601001 + i * 7), "ad": n} for i, n in enumerate(NAMES)]
WRONG_NO, NO_BOOKLET, DOUBLE, CAMERA = 3, 5, 8, 12       # özel durumlu kâğıtlar (ROSTER sırası)
KUTULAR: dict[str, dict] = {}


def save_rects(name: str, rects: dict) -> None:
    bad = [k for k, v in rects.items() if v is None]
    if bad:
        print(f"  UYARI {name}: görünmeyen alan(lar): {', '.join(bad)}")
    KUTULAR[name] = {k: v for k, v in rects.items() if v is not None}


# ------------------------------------------------------------------ örnek dosyalar
def make_logo(path: str) -> None:
    """Kurgusal kurum logosu (gerçek bir kuruma ait değildir)."""
    s = 720
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([10, 10, s - 10, s - 10], fill=(27, 54, 104, 255))
    d.ellipse([46, 46, s - 46, s - 46], outline=(255, 255, 255, 255), width=10)
    cx, cy = s // 2, s // 2 + 40
    d.polygon([(cx, cy - 120), (cx - 190, cy - 170), (cx - 190, cy + 80), (cx, cy + 130)], fill=(255, 255, 255, 255))
    d.polygon([(cx, cy - 120), (cx + 190, cy - 170), (cx + 190, cy + 80), (cx, cy + 130)], fill=(232, 238, 248, 255))
    d.line([(cx, cy - 120), (cx, cy + 130)], fill=(27, 54, 104, 255), width=8)
    for k in range(4):
        y = cy - 110 + k * 50
        d.line([(cx - 160, y - 30), (cx - 30, y)], fill=(27, 54, 104, 255), width=7)
        d.line([(cx + 160, y - 30), (cx + 30, y)], fill=(27, 54, 104, 255), width=7)
    star = [(cx + 70 * np.cos(np.pi / 2 + i * np.pi / 5) * (1 if i % 2 == 0 else 0.42),
             cy - 250 - 70 * np.sin(np.pi / 2 + i * np.pi / 5) * (1 if i % 2 == 0 else 0.42)) for i in range(10)]
    d.polygon(star, fill=(246, 196, 60, 255))
    im.save(path)


def sheets(exam: dict) -> dict:
    """Cevap anahtarı (A ve B), taranmış sınıf dosyası, fotoğraf ve kamera kâğıdı."""
    rng = np.random.default_rng(7)
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    keys = {b: synth.random_answers(spec, rng, blank=0.0) for b in "AB"}
    kspec = M.form_spec(exam, L.KIND_KEY)
    kblank = synth.render_form(exam, L.KIND_KEY)
    kpages = [synth.scan_distort(synth.fill_sheet(kblank, L.Layout(kspec), 200, keys[b], None, rng, booklet=b), rng)
              for b in "AB"]
    key_pdf = os.path.join(WORK, "cevap-anahtari.pdf")
    with open(key_pdf, "wb") as f:
        f.write(synth.images_to_pdf(kpages))
    blank = synth.render_form(exam)
    pages, truth = [], {}
    for i, r in enumerate(ROSTER[:13]):
        bk = "AB"[i % 2]
        ans = [k if rng.random() < 0.72 else a for k, a in
               zip(keys[bk], synth.random_answers(spec, rng, blank=0.10, double=0.0))]
        no = r["no"]
        if i == WRONG_NO:
            no = no[:5] + "7" + no[6:]                                       # bir hane yanlış kodlanmış
        if i == DOUBLE:
            ans[6] = "AC" if keys[bk][6] not in "AC" else "BD"
        mark_bk = "" if i == NO_BOOKLET else bk
        img = synth.fill_sheet(blank, lay, 200, ans, no, rng, erased=0.12, sloppy=0.08, booklet=mark_bk)
        truth[r["no"]] = {"bk": bk, "ans": ans}
        pages.append(img)
    junk = np.full_like(blank, 255)
    for y in range(300, 1800, 70):
        cv2.putText(junk, "Soru kagidi - bu sayfa form degildir", (120, y), cv2.FONT_HERSHEY_SIMPLEX, 1.1, (0, 0, 0), 2)
    scan = [synth.scan_distort(p, rng) for p in pages[:11]]
    scan.insert(6, junk)
    class_pdf = os.path.join(WORK, "BNK101 ara sinav - tarama.pdf")
    with open(class_pdf, "wb") as f:
        f.write(synth.images_to_pdf(scan))
    photo = os.path.join(WORK, "IMG_2041.jpg")
    cv2.imwrite(photo, synth.photo_distort(pages[11], rng, rot90=0), [cv2.IMWRITE_JPEG_QUALITY, 90])
    return {"keys": keys, "key_pdf": key_pdf, "class_pdf": class_pdf, "photo": photo, "camera": pages[CAMERA],
            "truth": truth, "blank": blank}


def camera_video(sheet: np.ndarray, path: str, w: int = 1280, h: int = 720, fps: int = 30) -> None:
    rng = np.random.default_rng(3)
    bg = np.full((h, w, 3), (92, 104, 118), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    bg = np.clip(bg.astype(np.int16) + ((xx / w) * 18 - (yy / h) * 10)[..., None].astype(np.int16), 0, 255).astype(np.uint8)
    bg = cv2.add(bg, rng.integers(0, 8, bg.shape, dtype=np.uint8))
    rot = cv2.rotate(sheet, cv2.ROTATE_90_CLOCKWISE)
    k = (h * 0.92) / rot.shape[0]
    small = cv2.GaussianBlur(cv2.resize(rot, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), (3, 3), 0.6)
    small = cv2.addWeighted(small, 0.93, np.full_like(small, 240), 0.07, 0)
    y0, x0 = (h - small.shape[0]) // 2, (w - small.shape[1]) // 2
    bg[y0:y0 + small.shape[0], x0:x0 + small.shape[1]] = small
    data = cv2.imencode(".jpg", bg, [cv2.IMWRITE_JPEG_QUALITY, 88])[1].tobytes()
    with open(path, "wb") as f:
        for _ in range(40 * fps):
            f.write(data)


# ------------------------------------------------------------------ görüntü birleştirme
def desk(img: Image.Image, box_h: int = 1065, shadow: bool = True) -> tuple[Image.Image, float, int, int]:
    """Görüntüyü masa renginde 2000x1125 zemine ortalar; (zemin, ölçek, x0, y0) döner."""
    k = min(box_h / img.height, (GW - 60) / img.width)
    im = img.convert("RGB").resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    cv = Image.new("RGB", (GW, GH), MASA)
    x0, y0 = (GW - im.width) // 2, (GH - im.height) // 2
    if shadow:
        sh = Image.new("L", (GW, GH), 0)
        ImageDraw.Draw(sh).rectangle([x0 + 4, y0 + 8, x0 + im.width + 4, y0 + im.height + 8], fill=90)
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        cv.paste((150, 158, 170), (0, 0), sh)
    cv.paste(im, (x0, y0))
    return cv, k, x0, y0


def mm_rects(boxes: dict, k_px_per_mm: float, x0: int, y0: int, oy_mm: float = 0.0) -> dict:
    out = {}
    for name, (x, y, w, h) in boxes.items():
        px, py = x0 + x * k_px_per_mm, y0 + (y - oy_mm) * k_px_per_mm
        out[name] = [round(max(0, px) / GW, 4), round(max(0, py) / GH, 4),
                     round(w * k_px_per_mm / GW, 4), round(h * k_px_per_mm / GH, 4)]
    return out


def form_images(exam: dict, pdf: bytes) -> None:
    page = next(pdfio.render_pdf_pages(pdf, dpi=170))
    pil = Image.fromarray(cv2.cvtColor(page, cv2.COLOR_BGR2RGB))
    lay = L.Layout(M.form_spec(exam))
    s, m = L.MARKER_SIZE, L.MARKER_EDGE
    ids = lay.id_bubbles
    last_row = max(y for row in lay.answer_bubbles for _, y in row)
    ax0 = min(x for row in lay.answer_bubbles for x, _ in row)
    ax1 = max(x for row in lay.answer_bubbles for x, _ in row)
    nb = lay.name_box
    bb = lay.booklet_box
    boxes = {
        "k1": (m - 1.5, m - 1.5, s + 3, s + 3), "k2": (L.PAGE_W - m - s - 1.5, m - 1.5, s + 3, s + 3),
        "k3": (L.PAGE_W - m - s - 1.5, L.PAGE_H - m - s - 1.5, s + 3, s + 3), "k4": (m - 1.5, L.PAGE_H - m - s - 1.5, s + 3, s + 3),
        "baslik": (21.0, 8.5, L.PAGE_W - 42.0, 15.0),
        "bilgi": (11.0, 22.8, L.PAGE_W - 22.0, 21.6),
        "numara": (ids[0][0][0] - 5.5, L.ID_TOP - 1.0, lay.id_right - ids[0][0][0] + 8.0, L.BLOCK_BOTTOM - L.ID_TOP + 1.0),
        "numara_yazi": (ids[0][0][0] - 5.0, L.ID_BOX_Y - 1.0, lay.id_right - ids[0][0][0] + 7.0, L.ID_BOX_H + 2.0),
        "ad": (nb[0] - 1.5, nb[1] - 4.5, nb[2] + 3.0, nb[3] + 6.0),
        "sinif": (lay.panel_x - 1.5, lay.panel_row_y - 1.5, lay.class_w + 3.0, L.PANEL_ROW_H + 3.0),
        "kitapcik": (bb[0] - 1.5, bb[1] - 1.5, bb[2] + 3.0, bb[3] + 3.0),
        "cevaplar": (ax0 - 10.0, L.ANS_HEAD_Y - 4.0, ax1 - ax0 + 14.0, last_row - L.ANS_HEAD_Y + 8.5),
        "dy": (lay.bubble(20, 0)[0] - 9.0, lay.bubble(20, 0)[1] - 4.0, 30.0, lay.bubble(24, 0)[1] - lay.bubble(20, 0)[1] + 8.0),
        "serit": (L.STRIP_X - 2.0, L.STRIP_Y - 2.0, L.STRIP_BITS * L.STRIP_CELL + 4.0, L.STRIP_H + 4.0),
        "kurallar": (lay.panel_x - 1.5, lay.panel_row_y + L.PANEL_ROW_H + 0.5, L.PAGE_W - 12.0 - lay.panel_x + 3.0,
                     L.BLOCK_BOTTOM - lay.panel_row_y - L.PANEL_ROW_H + 1.0),
        "imza": (bb[0] + bb[2] + 0.5, lay.panel_row_y - 1.5, L.PAGE_W - 12.0 - bb[0] - bb[2] + 1.0, L.PANEL_ROW_H + 3.0),
    }
    cv, k, x0, y0 = desk(pil)
    cv.save(os.path.join(OUT, "form.png"))
    save_rects("form", mm_rects(boxes, k * pil.width / L.PAGE_W, x0, y0))
    top_mm = L.PAGE_W * GH / GW                             # 16:9 üst bölüm
    crop = pil.crop((0, 0, pil.width, round(top_mm * pil.width / L.PAGE_W)))
    crop = crop.resize((GW, GH), Image.LANCZOS)
    crop.save(os.path.join(OUT, "form-ust.png"))
    save_rects("form-ust", mm_rects({k_: v for k_, v in boxes.items() if v[1] + v[3] <= top_mm}, GW / L.PAGE_W, 0, 0))


def _cell_text(v) -> str:
    if v is None:
        return ""
    if isinstance(v, float):
        if abs(v - round(v)) < 1e-9:
            return str(int(round(v)))
        return f"{v:.2f}".rstrip("0").rstrip(".").replace(".", ",")
    return str(v)


def sheet_html(xlsx: str, sheet: str, max_rows: int = 22, first_col: int = 0) -> tuple[str, dict]:
    """Excel sayfasını hücre renkleri ve sütun genişlikleriyle, %100 yakınlıkta sade bir tablo görünümü olarak çizer.

    first_col verilirse sayfa sağa kaydırılmış gibi gösterilir: dondurulmuş sütunlar yerinde kalır (Excel'deki gibi)."""
    import html as H
    import openpyxl
    from openpyxl.utils import column_index_from_string, get_column_letter
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    ws = wb[sheet]
    n_rows = min(ws.max_row, max_rows)
    frozen = 0
    if ws.freeze_panes:
        frozen = column_index_from_string("".join(ch for ch in ws.freeze_panes if ch.isalpha())) - 1
    shown = list(range(1, frozen + 1)) + list(range(max(frozen + 1, first_col or 1), ws.max_column + 1))
    widths = {}
    for c in shown:
        d = ws.column_dimensions.get(get_column_letter(c))
        widths[c] = (d.width if d is not None and d.width else 8.43) * 7 + 5
    head_row = next((r for r in range(1, n_rows + 1)
                     if sum(1 for c in shown if ws.cell(r, c).font and ws.cell(r, c).font.b
                            and ws.cell(r, c).value is not None) >= 3), 1)
    k = 1.0
    n_cols = ws.max_column
    merged = {}
    covered = set()
    for rng in ws.merged_cells.ranges:
        merged[(rng.min_row, rng.min_col)] = rng.max_col - rng.min_col + 1
        for c in range(rng.min_col + 1, rng.max_col + 1):
            covered.add((rng.min_row, c))
    cols = "".join(f'<col style="width:{widths[c] * k:.1f}px">' for c in shown)
    head = '<tr class="ch"><th class="rn"></th>' + "".join(
        f'<th{" class=fz" if c == frozen else ""}>{get_column_letter(c)}</th>' for c in shown) + "</tr>"
    body = []
    for r in range(1, n_rows + 1):
        hgt = ws.row_dimensions[r].height if ws.row_dimensions.get(r) is not None and ws.row_dimensions[r].height else 15
        tds = [f'<th class="rn">{r}</th>']
        i = 0
        while i < len(shown):
            c = shown[i]
            if (r, c) in covered:
                i += 1
                continue
            cell = ws.cell(r, c)
            span = merged.get((r, c), 1)
            text = _cell_text(cell.value)
            if isinstance(cell.value, (int, float)) and "%" in (cell.number_format or ""):
                text = "%" + _cell_text(round(cell.value * 100))                  # Türkçe Excel yüzdeyi böyle gösterir
            if span == 1 and isinstance(cell.value, str) and r < head_row:       # Excel'deki gibi metin yandaki boş hücrelere taşar
                while i + span < len(shown) and ws.cell(r, shown[i + span]).value is None and (r, shown[i + span]) not in covered:
                    span += 1
            st = []
            fill = cell.fill
            if fill is not None and fill.patternType == "solid" and fill.fgColor is not None and fill.fgColor.type == "rgb":
                st.append(f"background:#{fill.fgColor.rgb[-6:]}")
            f = cell.font
            if f is not None:
                if f.b:
                    st.append("font-weight:700")
                if f.color is not None and f.color.type == "rgb" and f.color.rgb:
                    st.append(f"color:#{f.color.rgb[-6:]}")
                if f.sz and f.sz >= 13:
                    st.append(f"font-size:{f.sz * 1.33 * k:.1f}px")
            al = cell.alignment
            if al is not None and al.horizontal in ("center", "right"):
                st.append(f"text-align:{al.horizontal}")
            elif isinstance(cell.value, (int, float)):
                st.append("text-align:right")
            if al is not None and al.wrap_text:
                st.append("white-space:normal")
            if c == frozen and span == 1:
                st.append("border-right:2px solid #9AA3B0")
            tds.append(f'<td data-r="{r}" data-c="{c}" colspan="{span}" style="{";".join(st)}">{H.escape(text)}</td>')
            i += span
        body.append(f'<tr style="height:{hgt * 1.33 * k:.1f}px">' + "".join(tds) + "</tr>")
    tabs = "".join(f'<span class="{"on" if n == sheet else ""}">{H.escape(n)}</span>' for n in wb.sheetnames)
    name = os.path.basename(xlsx)
    page = f"""<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
html,body{{margin:0;height:100%;background:#E9ECF1;font-family:"Liberation Sans",Arial,sans-serif}}
.win{{position:absolute;inset:14px;display:flex;flex-direction:column;background:#fff;border:1px solid #C9CED6;border-radius:8px;overflow:hidden;box-shadow:0 6px 24px rgba(30,40,60,.16)}}
.bar{{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#F4F5F7;border-bottom:1px solid #D7DBE1;font-size:15px;color:#29303B}}
.ico{{width:20px;height:22px;border-radius:3px;background:#2F7D4F;position:relative}}.ico:after{{content:"";position:absolute;inset:5px 4px;border:2px solid #fff;border-width:2px 0}}
.grid{{flex:1;overflow:hidden}}table{{border-collapse:collapse;table-layout:fixed;font-size:{13 * k:.1f}px;color:#1d2330}}
td{{border:1px solid #D9DDE3;padding:0 {4 * k:.1f}px;white-space:nowrap;overflow:hidden;text-overflow:clip}}
th{{background:#F1F3F6;color:#5D6675;font-weight:400;border:1px solid #D2D7DE;font-size:{12 * k:.1f}px;height:{20 * k:.1f}px}}
th.rn{{width:{38 * k:.1f}px;text-align:center}}
.tabs{{display:flex;gap:2px;padding:0 10px;background:#F4F5F7;border-top:1px solid #D7DBE1;font-size:14px}}
.tabs span{{padding:8px 16px;color:#4B5463}}.tabs span.on{{background:#fff;color:#1F6B42;font-weight:700;border-bottom:3px solid #2F7D4F}}
</style></head><body><div class="win"><div class="bar"><span class="ico"></span><b>{H.escape(name)}</b></div>
<div class="grid"><table><colgroup><col style="width:{38 * k:.1f}px">{cols}</colgroup>{head}{"".join(body)}</table></div>
<div class="tabs">{tabs}</div></div></body></html>"""
    heads = {c: _cell_text(ws.cell(head_row, c).value) for c in shown}
    return page, {"head_row": head_row, "heads": heads, "n_rows": n_rows}


def excel_images(browser, xlsx: str) -> None:
    import openpyxl
    names = openpyxl.load_workbook(xlsx, read_only=True).sheetnames
    pg2 = browser.new_page(viewport={"width": VW, "height": VH}, device_scale_factor=DSF)
    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    total_col = next(c for c, v in enumerate(next(wb[names[0]].iter_rows(min_row=6, max_row=6, values_only=True)), 1)
                     if v == "Toplam Puan")
    for sheet, out, first in ((names[0], "excel", 0), (names[0], "excel-sag", total_col - 11),
                              (next((n for n in names if "Analiz" in n), names[-1]), "excel-analiz", 0)):
        html_, meta = sheet_html(xlsx, sheet, first_col=first)
        pg2.set_content(html_)
        time.sleep(0.3)
        pg2.screenshot(path=os.path.join(OUT, out + ".png"))
        hr = meta["head_row"]
        specs = [("sekmeler", ".tabs"), ("baslik", f'td[data-r="{hr}"]', None, True),
                 ("bilgi", ", ".join(f'td[data-r="{r}"]' for r in range(1, hr)) or "td.none", None, True)]
        for c, t in meta["heads"].items():
            if t:
                specs.append((f"s:{t}", f'td[data-c="{c}"]', None, True))
        rects = pg2.evaluate(RECTS_JS, [list(x) + [None] * (4 - len(x)) for x in specs])
        KUTULAR[out] = {k_: v for k_, v in rects.items() if v}
        KUTULAR["_" + out] = meta["heads"]
        print("görüntü:", out, flush=True)
    pg2.close()


def phone_board(shots: list[tuple[str, dict]], name: str) -> None:
    """Telefon ekranlarını yan yana tek görüntüde birleştirir."""
    cv = Image.new("RGB", (GW, GH), MASA)
    d = ImageDraw.Draw(cv)
    n = len(shots)
    ph = 1035
    imgs = [Image.open(p).convert("RGB") for p, _ in shots]
    pw = round(imgs[0].width * ph / imgs[0].height)
    gap = (GW - n * (pw + 28)) // (n + 1)
    rects = {}
    for i, (im, (_, rr)) in enumerate(zip(imgs, shots)):
        x = gap + i * (pw + 28 + gap) + 14
        y = (GH - ph) // 2
        sh = Image.new("L", (GW, GH), 0)
        ImageDraw.Draw(sh).rounded_rectangle([x - 14 + 6, y - 14 + 10, x + pw + 14 + 6, y + ph + 14 + 10], 58, fill=110)
        cv.paste((140, 148, 160), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
        d.rounded_rectangle([x - 14, y - 14, x + pw + 14, y + ph + 14], 58, fill=(24, 28, 36))
        mask = Image.new("L", (pw, ph), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, pw - 1, ph - 1], 46, fill=255)
        cv.paste(im.resize((pw, ph), Image.LANCZOS), (x, y), mask)
        rects[f"telefon{i + 1}"] = [round((x - 14) / GW, 4), round((y - 14) / GH, 4), round((pw + 28) / GW, 4), round((ph + 28) / GH, 4)]
        for k_, (rx, ry, rw, rh) in rr.items():
            rects[k_] = [round((x + rx * pw) / GW, 4), round((y + ry * ph) / GH, 4), round(rw * pw / GW, 4), round(rh * ph / GH, 4)]
    cv.save(os.path.join(OUT, name + ".png"))
    save_rects(name, rects)


# ------------------------------------------------------------------ sayfadaki alanların konumu
RECTS_JS = """(specs) => {
  const W = innerWidth, H = innerHeight, out = {};
  const clip = (el) => { const r = el.getBoundingClientRect(); let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll|hidden)/.test(cs.overflowX + ' ' + cs.overflowY)) { const q = p.getBoundingClientRect();
        x0 = Math.max(x0, q.left); y0 = Math.max(y0, q.top); x1 = Math.min(x1, q.right); y1 = Math.min(y1, q.bottom); } }
    return [Math.max(x0, 0), Math.max(y0, 0), Math.min(x1, W), Math.min(y1, H), r.width * r.height]; };
  for (const [name, sel, text, all] of specs) {
    let els = Array.from(document.querySelectorAll(sel)).filter((e) => e.getClientRects().length);
    if (text) els = els.filter((e) => e.textContent.includes(text));
    if (!all) els = els.slice(0, 1);
    let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9, A = 0, V = 0;
    for (const e of els) { const [x0, y0, x1, y1, a] = clip(e); A += a;
      if (x1 > x0 && y1 > y0) { V += (x1 - x0) * (y1 - y0); X0 = Math.min(X0, x0); Y0 = Math.min(Y0, y0); X1 = Math.max(X1, x1); Y1 = Math.max(Y1, y1); } }
    if (!els.length || !A || (V < 0.5 * A && V < 0.2 * W * H)) { out[name] = null; continue; }
    const p = 5; X0 = Math.max(0, X0 - p); Y0 = Math.max(0, Y0 - p); X1 = Math.min(W, X1 + p); Y1 = Math.min(H, Y1 + p);
    out[name] = [X0 / W, Y0 / H, (X1 - X0) / W, (Y1 - Y0) / H].map((v) => Math.round(v * 10000) / 10000);
  }
  return out; }"""

MASK = """(args) => { const [from, to] = args; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to).replace(/\\//g, '\\\\'); }"""

SCROLL = """([sel, text, block]) => { const e = Array.from(document.querySelectorAll(sel)).find((x) => !text || x.textContent.includes(text));
  if (e) e.scrollIntoView({block, inline: 'nearest'}); return !!e; }"""


# ------------------------------------------------------------------ telefon için sahte arka uç (aynı veriyle)
STUB = b"""self.postMessage({ type: 'boot', text: 'Hazirlaniyor', pct: 50 });
self.postMessage({ type: 'ready', info: { version: 'anlatim', exams: 0 } });
self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.type === 'flush') return self.postMessage({ type: 'flushed', id: m.id });
  const u = '/__sd?method=' + m.method + '&path=' + encodeURIComponent(m.path) + '&query=' + encodeURIComponent(JSON.stringify(m.query || {}));
  const r = await fetch(u, { method: 'POST', body: m.body || new ArrayBuffer(0) });
  const data = await r.arrayBuffer();
  self.postMessage({ type: 'res', id: m.id, status: Number(r.headers.get('X-SD-Status')), ctype: r.headers.get('X-SD-Ctype'),
    name: decodeURIComponent(r.headers.get('X-SD-Name') || ''), data }, [data]);
};
"""


def phone_server(root: str) -> str:
    app = server.App(Store(root), threaded=False)
    lock = threading.Lock()

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _send(self, status, ctype, data, extra=None):
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            q = parse_qs(urlparse(self.path).query)
            body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            with lock:
                st, ctype, data, name = app.dispatch(q["method"][0], q["path"][0], json.loads(q["query"][0]), body)
            self._send(200, "application/octet-stream", data, {"X-SD-Status": str(st), "X-SD-Ctype": ctype, "X-SD-Name": quote(name)})

        def do_GET(self):
            path = unquote(urlparse(self.path).path)
            if path == "/worker.js":
                return self._send(200, "text/javascript", STUB)
            full = os.path.normpath(os.path.join(SITE, path.lstrip("/") or "index.html"))
            if os.path.isdir(full):
                full = os.path.join(full, "index.html")
            if not full.startswith(SITE) or not os.path.isfile(full):
                return self._send(404, "text/plain", b"yok")
            with open(full, "rb") as f:
                self._send(200, mimetypes.guess_type(full)[0] or "application/octet-stream", f.read())

    mimetypes.add_type("text/javascript", ".mjs")
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    srv = ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_address[1]}/?nosw=1"


# ------------------------------------------------------------------ program
env = dict(os.environ, SINAVDEG_DATA=DATA, SINAVDEG_NO_OPEN="1", SINAVDEG_STATE=os.path.join(WORK, "durum"),
           SINAVDEG_RANDOM_PORT="1", PYTHONUNBUFFERED="1")
LOG = os.path.join(OUT, "_sunucu.log")
srv = subprocess.Popen([sys.executable, "main.py", "--no-window"], cwd=ROOT, env=env, stdout=open(LOG, "w"),
                       stderr=subprocess.STDOUT, text=True)
url = ""
for _ in range(200):
    time.sleep(0.1)
    for line in open(LOG, encoding="utf-8", errors="replace"):
        if line.startswith("Adres:"):
            url = line.split(" ", 1)[1].strip()
    if url:
        break
assert url, "program başlamadı"
base, token = url.split("/?")[0], url.split("t=")[1]


def api(method: str, path: str, body=None, raw: bytes | None = None, ctype: str = "application/json"):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    rq = urllib.request.Request(base + path, data=data, method=method,
                                headers={"X-SD-Token": token, **({"Content-Type": ctype} if data is not None else {})})
    out = urllib.request.urlopen(rq, timeout=120).read()
    try:
        return json.loads(out)
    except ValueError:
        return out


logo = os.path.join(WORK, "logo.png")
make_logo(logo)
with open(logo, "rb") as f:
    api("POST", "/api/settings/logo?side=sol", raw=f.read(), ctype="image/png")

try:
    with sync_playwright() as p:
        chrome = "/usr/bin/google-chrome"
        launch = {"executable_path": chrome, "args": ["--no-sandbox", "--lang=tr-TR"]} if os.path.exists(chrome) else {"args": ["--lang=tr-TR"]}
        launch["env"] = dict(os.environ, LANGUAGE="tr", LANG="tr_TR.UTF-8")          # tarih ve saat kutuları Türkçe biçimde
        br = p.chromium.launch(**launch)
        pg = br.new_page(viewport={"width": VW, "height": VH}, device_scale_factor=DSF, locale="tr-TR")
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))

        def shot(name, specs, center=None, top=None, page=None, settle=0.35):
            page = page or pg
            page.add_style_tag(content="#toasts{display:none!important} *{caret-color:transparent!important}")
            page.evaluate(MASK, [DATA, SHOWN])
            for target, block in ((center, "center"), (top, "start")):
                if target:
                    sel, text = (target, None) if isinstance(target, str) else target
                    if not page.evaluate(SCROLL, [sel, text, block]):
                        print("  UYARI kaydırılacak öğe yok:", target)
            time.sleep(settle)
            page.screenshot(path=os.path.join(OUT, name + ".png"))
            save_rects(name, page.evaluate(RECTS_JS, [list(s) + [None] * (4 - len(s)) for s in specs]))
            print("görüntü:", name, flush=True)

        pg.goto(url)
        pg.wait_for_selector(".home")
        shot("ana-bos", [("marka", ".home-head .brand"), ("ilk", ".empty button"),
                         ("ust", ".home-head [data-act=grades], .home-head [data-act=reports], .home-head [data-act=settings], .home-head [data-act=help], .home-head [data-act=about]", None, True),
                         ("yeni", "[data-act=new-exam]")])
        pg.click(".empty button")
        pg.wait_for_selector("#n-kod")
        pg.fill("#n-kod", "BNK101"); pg.fill("#n-ad", "Bankacılığa Giriş"); pg.select_option("#n-tur", "Ara Sınav")
        pg.fill("#n-tarih", "2026-11-12"); pg.fill("#n-saat", "10:00"); pg.fill("#n-soru", "25")
        shot("yeni-sinav", [("tur", ".dialog label.row", None, True), ("optik", ".dialog label.row"), ("dis", ".dialog label.row:has(input[value=dis])"),
                            ("kod", "label.f:has(#n-kod)"), ("ad", "label.f:has(#n-ad)"), ("sinav", "label.f:has(#n-tur)"),
                            ("soru", "label.f:has(#n-soru)"), ("sik", "label.f:has(#n-sik)"), ("olustur", "[data-act=create-exam]")])
        pg.click("[data-act=create-exam]"); pg.wait_for_selector(".shell")
        for k, v in (("birim", "Örnek Üniversitesi Meslek Yüksekokulu"), ("bolum", "Finans-Bankacılık ve Sigortacılık"),
                     ("program", "Bankacılık ve Sigortacılık"), ("sure", "40"), ("derslik", "D-204"),
                     ("akademik_yil", "2026-2027"), ("unvan", "Öğr. Gör."), ("ogretim_elemani", "Deniz Örnek")):
            pg.fill(f"[data-info={k}]", v)
        pg.select_option("[data-info=donem]", "Güz")
        pg.wait_for_function("document.querySelector('#saved').textContent === 'Kaydedildi'")
        pg.evaluate("document.activeElement && document.activeElement.blur()")
        shot("bilgiler", [("adimlar", "nav.side .steps"), ("birim", "label.f:has([data-info=birim])"),
                          ("ogretim", "label.f:has([data-info=unvan]), label.f:has([data-info=ogretim_elemani])", None, True),
                          ("kaydedildi", "#saved"), ("baslik", ".topbar")])

        # 2: sorular ve formlar
        pg.click('[data-act=step][data-step="2"]'); pg.wait_for_selector("#qcount")
        pg.select_option("#nbk", "2"); time.sleep(0.8); pg.wait_for_load_state("networkidle")
        for attempt in range(4):
            pg.wait_for_load_state("networkidle"); time.sleep(0.6)
            pg.fill("#bfrom", "21"); pg.fill("#bto", "25"); pg.select_option("#btype", "T"); pg.click("[data-act=bulk]")
            try:
                pg.wait_for_function("document.querySelectorAll('.qtable .seg button.on[data-type=T]').length === 5", timeout=8000)
                break
            except Exception:
                print("  toplu tür yeniden deneniyor")
        pg.click("[data-act=equalize]"); pg.wait_for_function("document.querySelector('#ptotal').textContent === '100'")
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        shot("sorular", [("yapi", ".card:has(#qcount)"), ("kitapcik", "label.f:has(#nbk)"), ("hane", "label.f:has(#iddig)"),
                         ("toplu", "#bfrom, #bto, #btype, #bpoints, [data-act=bulk]", None, True),
                         ("esit", "[data-act=equalize]"), ("toplam", "#ptotal"), ("tablo", ".qtable")], top=".card:has(#qcount)")
        shot("sorular-tablo", [("dy", ".qtable tbody tr:nth-child(n+21)", None, True), ("tur", ".qtable tbody tr:nth-child(18) .seg"),
                               ("puan", ".qtable tbody tr:nth-child(n+17):nth-child(-n+24) td:last-child", None, True)],
             center=".qtable tbody tr:nth-child(20)")
        shot("formlar", [("ogrenci", "[data-act=form][data-kind=student]"), ("anahtar", "[data-act=form][data-kind=key]"),
                         ("kisiye", "[data-act=form][data-kind=personal]"), ("onizleme", ".preview img"),
                         ("sekme", ".tabs [data-act=pv]", None, True)], top=".card:has([data-kind=personal])")
        eid = api("GET", "/api/exams")["exams"][0]["id"]
        exam = api("GET", f"/api/exams/{eid}")["exam"]
        form_images(exam, api("GET", f"/api/exams/{eid}/form.pdf?kind=student"))
        print("görüntü: form, form-ust", flush=True)
        S = sheets(exam)

        # 3: cevap anahtarı
        pg.click('[data-act=step][data-step="3"]'); pg.wait_for_selector("[data-file=key]", state="attached"); time.sleep(0.4)
        shot("anahtar-bos", [("yukle", ".drop"), ("dosya", ".drop label.btn"), ("sablon", ".drop [data-act=form][data-kind=key]"),
                             ("sekmeler", "#keytabs"), ("izgara", ".keygrid"), ("ilk", ".keygrid .krow:first-child"), ("iptal", ".keygrid .cancel")],
             top=".card:has([data-file=key])")
        pg.set_input_files("[data-file=key]", S["key_pdf"])
        pg.wait_for_function("document.querySelectorAll('#keytabs button').length === 2 && !document.querySelector('#keytabs .muted')", timeout=90000)
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        shot("anahtar", [("sekmeler", "#keytabs"), ("durum", "#keystatus"), ("izgara", ".keygrid"),
                         ("goruntu", ".preview img"), ("iptal", ".keygrid .krow:nth-child(4) .cancel")], top=".card:has(#keytabs)")

        # 4: sınıf listesi
        pg.click('[data-act=step][data-step="4"]'); pg.wait_for_selector("#roster-text")
        pg.fill("#roster-text", "\n".join(f"{r['no']}\t{r['ad']}" for r in ROSTER)); pg.click("[data-act=roster-paste]")
        pg.wait_for_selector("text=14 öğrenci"); time.sleep(0.4)
        shot("sinif-listesi", [("dosya", ".drop[data-drop=roster]"), ("yapistir", "#roster-text"),
                               ("kaydet", "[data-act=roster-paste]"), ("liste", ".card", "14 öğrenci")])

        # 5: kâğıtlar
        pg.click('[data-act=step][data-step="5"]'); pg.wait_for_selector("[data-file=papers]", state="attached"); time.sleep(0.4)
        shot("kagitlar-bos", [("birak", ".drop[data-drop=papers]"), ("sec", ".drop label.btn"), ("kamera", "[data-act=cam-open]")])
        pg.set_input_files("[data-file=papers]", [S["class_pdf"], S["photo"]])
        pg.wait_for_selector("text=Okunan kâğıtlar (12)", timeout=240000)
        pg.wait_for_function("!document.querySelector('#pz .bar')", timeout=240000); time.sleep(1.0)
        shot("kagitlar-dosyalar", [("dosyalar", "#pz .card", "Yüklenen dosyalar"),
                                   ("okunamayan", "#pz .card", "Okunamayan"), ("kucuk", ".thumbs .thumb")],
             top=("#pz .card", "Yüklenen dosyalar"))
        shot("kagitlar-liste", [("incele", "[data-act=review-first]"), ("ara", "#paper-q"), ("yalniz", "label:has(#only-review)"),
                                ("uyari", "#pz tr .tag.warn", None, True), ("puan", "#pz tbody tr td:nth-child(6)", None, True),
                                ("kitapcik", "#pz tbody tr td:nth-child(2) .tag", None, True)], top=".card:has(#paper-q)")
        papers = api("GET", f"/api/exams/{eid}/papers")["rows"]
        by_no = {r["student_no"]: r for r in papers}
        wrong = next(r for r in papers if r["student_no"] not in {x["no"] for x in ROSTER})
        print("  yanlış numara:", wrong["student_no"], wrong["flags"])
        for r in papers:
            if r["flags"]:
                print("  uyarı:", r["student_no"], r.get("booklet"), r["flags"])
        # kontrol: yanlış numara
        pg.click(f'#pz tr[data-id="{wrong["id"]}"]'); pg.wait_for_selector(".rv-sheet img")
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        pg.evaluate("document.querySelector('.rv-side').scrollTop = 0")
        shot("kontrol-numara", [("kagit", ".rv-sheet"), ("puan", ".score-line"), ("uyarilar", ".flags"),
                                ("kesit", ".rv-side .crop", None, True), ("no", "label.f:has(#rv-no)"),
                                ("oneri", ".notice:has([data-act=rv-suggest])"), ("tamam", "[data-act=rv-done]"), ("sec", "label.f:has(#rv-pick)"),
                                ("gezin", "[data-act=rv-go]", None, True)])
        pg.click("[data-act=rv-suggest]"); time.sleep(0.8)
        dbl = by_no[ROSTER[DOUBLE]["no"]]
        pg.click("[data-act=rv-close]"); pg.wait_for_selector("#pz table")
        pg.click(f'#pz tr[data-id="{dbl["id"]}"]'); pg.wait_for_selector(".rv-sheet img")
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        pg.evaluate("""() => { const p = document.querySelector('.rv-page'); const c = document.querySelector('.rv-sheet circle[data-q="6"]');
            if (p && c) { const r = c.getBoundingClientRect(), q = p.getBoundingClientRect(); p.scrollTop += r.top - q.top - q.height * 0.45; }
            const s = document.querySelector('.rv-side'), k = document.querySelector('.rv-side .keygrid'); if (s && k) s.scrollTop += k.getBoundingClientRect().top - s.getBoundingClientRect().top - 140; }""")
        shot("kontrol-cift", [("kagit_soru", '.rv-sheet circle[data-q="6"]', None, True), ("uyarilar", ".flags"),
                              ("izgara_soru", ".rv-side .keygrid .krow:nth-child(7)"), ("izgara", ".rv-side .keygrid"),
                              ("renkler", ".rv-side p.muted.small")])
        nob = by_no[ROSTER[NO_BOOKLET]["no"]]
        pg.click("[data-act=rv-close]"); pg.wait_for_selector("#pz table")
        pg.click(f'#pz tr[data-id="{nob["id"]}"]'); pg.wait_for_selector(".rv-sheet img")
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        pg.evaluate("""() => { const p = document.querySelector('.rv-page'); p.scrollTop = 0; const s = document.querySelector('.rv-side'); s.scrollTop = 0; }""")
        shot("kontrol-kitapcik", [("kagit_kitapcik", ".rv-sheet"), ("kitapcik", ".rv-side .row:has([data-act=rv-booklet])"),
                                  ("not", ".rv-side p.muted.small"), ("uyarilar", ".flags"), ("tamam", "[data-act=rv-done]"),
                                  ("gezin", "[data-act=rv-go]", None, True)])
        pg.click("[data-act=rv-close]"); pg.wait_for_selector("#pz table"); time.sleep(0.4)
        for _ in range(15):
            if not pg.query_selector("[data-act=review-first]"):
                break
            pg.click("[data-act=review-first]"); pg.wait_for_selector(".rv-sheet img"); time.sleep(0.6)
            if pg.query_selector("[data-act=rv-suggest]"):
                pg.click("[data-act=rv-suggest]"); time.sleep(0.5)
            pg.click("[data-act=rv-done]"); time.sleep(0.8)
            if pg.query_selector("#overlay .rv-head"):
                pg.click("[data-act=rv-close]"); time.sleep(0.6)
        pg.wait_for_selector("text=Kontrol bekleyen kâğıt yok", timeout=15000)
        # aynı kâğıt yeniden yüklenirse
        dup = os.path.join(WORK, "IMG_2047.jpg")
        shutil.copy(S["photo"], dup)
        pg.set_input_files("[data-file=papers]", [dup])
        pg.wait_for_selector("text=daha önce okunmuştu", timeout=120000)
        pg.wait_for_function("!document.querySelector('#pz .bar')", timeout=120000); time.sleep(0.8)
        shot("tekrar", [("satir", "#pz tr:has(td div.small)"), ("not", "#pz td div.small"),
                        ], top=("#pz .card", "Yüklenen dosyalar"))

        # kamera (sahte USB kamera ile ayrı tarayıcı)
        video = os.path.join(WORK, "kamera.mjpeg")
        camera_video(S["camera"], video)
        cb = p.chromium.launch(**{**launch, "args": launch.get("args", []) + [
            "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", f"--use-file-for-fake-video-capture={video}"]})
        cp = cb.new_page(viewport={"width": VW, "height": VH}, device_scale_factor=DSF, locale="tr-TR")
        cp.goto(url); cp.wait_for_selector(".home")
        cp.click(f'.exam-item[data-id="{eid}"]'); cp.wait_for_selector(".shell")
        cp.click('[data-act=step][data-step="5"]'); cp.click("[data-act=cam-open]")
        cp.wait_for_function("() => document.querySelector('#cam-video') && document.querySelector('#cam-video').videoWidth > 0", timeout=30000)
        cp.wait_for_function("() => /^1 kâğıt/.test(document.querySelector('#cam-status').textContent.trim())", timeout=120000)
        time.sleep(2.5)
        cp.evaluate("""() => { const o = document.querySelector('#cam-dev option:checked'); if (o) o.textContent = 'USB kamera'; }""")
        print("  kamera:", cp.inner_text("#cam-status").replace("\n", " | "), "|", cp.inner_text("#cam-guide"))
        shot("kamera", [("goruntu", ".cam-view"), ("rehber", "#cam-guide"), ("durum", "#cam-status"), ("cek", "[data-act=cam-shot]"),
                        ("otomatik", "label:has(#cam-auto)"), ("secim", "#cam-dev"), ("bitir", "[data-act=cam-close]")], page=cp)
        cp.click("[data-act=cam-close]"); time.sleep(1.0)
        cb.close()

        # 6: rapor
        pg.click('[data-act=step][data-step="6"]'); pg.wait_for_selector("[data-act=export]")
        pg.click("[data-act=export]"); pg.wait_for_selector("text=Rapor hazır", timeout=90000); time.sleep(0.4)
        shot("rapor", [("istatistik", ".stats"), ("olustur", "[data-act=export]"), ("hazir", ".notice.ok"),
                       ("goruntuler", "[data-act=images-export]"), ("yok", ".card label:has(input[type=checkbox])")], top=".card")
        xlsx = sorted(glob.glob(os.path.join(DATA, "**", "*Sonuçlar*.xlsx"), recursive=True))[-1]
        shutil.copy(xlsx, os.path.join(OUT, "_rapor.xlsx"))
        excel_images(br, xlsx)

        # Final: notları dışarıdan aktarılan sınav
        rng = np.random.default_rng(11)
        fin = api("POST", "/api/exams", {"info": {"ders_kodu": "BNK101", "ders_adi": "Bankacılığa Giriş", "sinav_turu": "Final",
                                                  "tarih": "2027-01-14"}, "external": True})
        fid = fin.get("id") or fin.get("exam", {}).get("id")
        txt = "\n".join(f"{r['no']}\t{r['ad']}\t{int(rng.integers(38, 96))}" for r in ROSTER[:13])
        api("PUT", f"/api/exams/{fid}/scores", {"text": txt, "max": 100})
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list"); time.sleep(0.4)
        shot("ana", [("liste", ".exam-list"), ("sinav", ".exam-item", None, False), ("ara", "#home-q"),
                     ("notlar", ".home-head [data-act=grades]"), ("raporlar", ".home-head [data-act=reports]"),
                     ("ayarlar", ".home-head [data-act=settings]"), ("yardim", ".home-head [data-act=help]"),
                     ("hakkinda", ".home-head [data-act=about]"), ("yeni", "[data-act=new-exam]"), ("marka", ".home-head .brand"),
                     ("kopya", ".exam-item button", "Kopyasını aç")])
        pg.click(".home-head [data-act=grades]"); pg.wait_for_selector("#gr-course"); pg.wait_for_selector("#gr-body table"); time.sleep(0.6)
        shot("ders-notlari", [("ders", "label.f:has(#gr-course), #gr-course"), ("agirlik", ".card", "ağırlık"),
                              ("tablo", "#gr-body table"), ("disa", "[data-act=gr-export]"),
                              ("agirliklar", "label.f:has([data-gw])", None, True), ("kaydet", "[data-act=gr-save-w]")])
        shot("ders-notlari-tablo", [("tablo", ".card:has([data-act=gr-export]) table"), ("disa", "[data-act=gr-export]"),
                                    ("ozet", ".stats"), ("harf", ".card:has([data-act=gr-export]) tbody td:nth-last-child(3)", None, True),
                                    ("durum", ".card:has([data-act=gr-export]) tbody td:nth-last-child(2)", None, True),
                                    ("devamsiz", ".card:has([data-act=gr-export]) tbody td:last-child", None, True)],
             top=".stats")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click(".home-head [data-act=reports]"); pg.wait_for_selector("#rep-body table"); time.sleep(0.6)
        shot("raporlar", [("suzgec", "[data-rf]", None, True), ("ara", "[data-rf]"), ("tablo", "#rep-body table"),
                          ("disa", "[data-act=rep-export]"), ("ozet", ".stats"), ("sekmeler", "[data-act=rep-tab]", None, True)])
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click(".home-head [data-act=settings]"); pg.wait_for_selector(".mk-lib .mk"); time.sleep(0.5)
        shot("ayarlar-sablon", [("basliklar", "[data-sf=header1], [data-sf=header2], [data-sf=title]", None, True),
                                ("alanlar", "[data-ff]", None, True), ("kurallar", "[data-sf=rules], textarea", None, False),
                                ("sinif", "[data-sf=class_label]"), ("altyazi", "[data-sf=footer]")], top=".card")
        shot("ayarlar-logo", [("logolar", ".logo-slot", None, True), ("sol", ".logo-slot"),
                              ("yeni", "label.f:has([data-st=id_digits]), label.f:has([data-st=booklets])", None, True)],
             center=".logo-slot")
        pg.click('.mk-lib [data-key="simge-kep"]'); time.sleep(0.3)
        shot("ayarlar-kose", [("sayfa", ".mk-page"), ("ayni", "label:has(#mk-same), #mk-same"), ("kutuphane", ".mk-lib"),
                              ("secili", ".mk-lib .on, .mk-lib [aria-pressed=true]"), ("kaydet", "[data-act=st-save]"),
                              ("ornek", "[data-act=st-sample]")], top=".mk-top")
        pg.click('.mk-lib [data-key="kare-39"]'); time.sleep(0.3)
        shot("ayarlar-kurallar", [("agirlik", ".card", "Sınav ağırlıkları"), ("gecme", ".card", "Geçme kuralları"),
                                  ("harf", ".card", "Harf notu")], top=(".card", "Sınav ağırlıkları"))
        shot("ayarlar-yedek", [("yedek", ".card:has([data-act=backup])"), ("al", "[data-act=backup]"),
                               ("geri", "label:has([data-file=restore])")], center="[data-act=backup]")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click(".home-head [data-act=about]"); pg.wait_for_selector(".dialog.about"); time.sleep(0.3)
        shot("hakkinda", [("kutu", ".dialog.about")])
        pg.keyboard.press("Escape")
        br.close()

        # telefon: aynı verinin kopyasıyla
        proot = os.path.join(WORK, "telefon")
        shutil.copytree(DATA, proot)
        purl = phone_server(proot)
        pb = p.chromium.launch(**launch)
        ph = pb.new_page(**p.devices["iPhone 12 Mini"], locale="tr-TR")
        ph.goto(purl); ph.wait_for_selector(".exam-item", timeout=120000); time.sleep(0.6)
        if ph.query_selector("text=Kapat"):
            ph.click("text=Kapat"); time.sleep(0.3)

        def pshot(name, specs):
            ph.add_style_tag(content="#toasts{display:none!important} *{caret-color:transparent!important}")
            time.sleep(0.4)
            path = os.path.join(WORK, name + ".png")
            ph.screenshot(path=path)
            return path, {k: v for k, v in ph.evaluate(RECTS_JS, [list(s) + [None] * (4 - len(s)) for s in specs]).items() if v}

        t1 = pshot("t1", [("t_liste", ".exam-list"), ("t_yeni", "[data-act=new-exam]")])
        ph.click(f'.exam-item[data-id="{eid}"]'); ph.wait_for_selector(".shell")
        ph.click('[data-act=step][data-step="5"]'); ph.wait_for_selector("[data-file=papers]", state="attached"); time.sleep(0.8)
        t2 = pshot("t2", [("t_cek", ".snapbar"), ("t_galeri", ".drop label.btn"), ("t_seri", "[data-act=cam-open]")])
        first = api("GET", f"/api/exams/{eid}/papers")["rows"][0]
        ph.evaluate("window.scrollTo(0, document.body.scrollHeight)"); time.sleep(0.4)
        ph.click(f'#pz tr[data-id="{first["id"]}"]'); ph.wait_for_selector(".rv-sheet img"); time.sleep(1.2)
        t3 = pshot("t3", [("t_kagit", ".rv-sheet"), ("t_tamam", "[data-act=rv-done]")])
        phone_board([t1, t2, t3], "telefon")
        pb.close()
        if errors:
            print("SAYFA HATALARI:", errors)
finally:
    srv.terminate()
    with open(os.path.join(OUT, "kutular.json"), "w", encoding="utf-8") as f:
        json.dump(KUTULAR, f, ensure_ascii=False, indent=1)
    shutil.rmtree(WORK, ignore_errors=True)
