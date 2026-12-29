"""Sesli anlatım paketini tarayıcıda sınar.

Kullanım:  python tools/anlatim_sina.py <paket klasörü> <ekran görüntüsü klasörü>
Her cümleye gidilir; görselin yüklendiği, vurgu halkalarının ve kart vurgularının çıktığı, konsolda hata olmadığı
denetlenir.  Masaüstü ve telefon görünümünden birkaç örnek ekran görüntüsü alınır.
"""
from __future__ import annotations

import os
import sys
import time

from playwright.sync_api import sync_playwright

PKG = os.path.abspath(sys.argv[1])
SHOTS = os.path.abspath(sys.argv[2])
os.makedirs(SHOTS, exist_ok=True)
URL = "file://" + os.path.join(PKG, "index.html") + "?test=1"

CHECK = """(i) => { const A = window.__ANLATIM; A.git(i); const x = A.sira[i];
  const sh = VERI.bolumler[x.bi].sahneler[x.si], cm = sh.c[x.ci], v = cm.v || [];
  const img = document.getElementById('gorsel');
  const out = {i, kart: !!sh.kart, v: v.length, bolum: VERI.bolumler[x.bi].b};
  if (sh.kart) out.vurgu = document.querySelectorAll('#kartSahne .vurgulu').length;
  else { out.halka = document.querySelectorAll('#halkalar .halka').length; out.src = img.getAttribute('src'); }
  out.simdi = (document.querySelector('#cumleler .cumle.simdi') || {}).textContent === cm.m;
  return out; }"""

errors = []
with sync_playwright() as p:
    chrome = "/usr/bin/google-chrome"
    br = p.chromium.launch(**({"executable_path": chrome, "args": ["--no-sandbox"]} if os.path.exists(chrome) else {}))
    for label, ctx_args in (("masaustu", {"viewport": {"width": 1440, "height": 900}, "device_scale_factor": 1}),
                            ("telefon", dict(p.devices["iPhone 12 Mini"]))):
        ctx = br.new_context(**ctx_args, locale="tr-TR")
        pg = ctx.new_page()
        pg.on("console", lambda m, l=label: errors.append(f"{l} konsol: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e, l=label: errors.append(f"{l} hata: {e}"))
        pg.goto(URL)
        pg.wait_for_selector("#basla")
        pg.screenshot(path=os.path.join(SHOTS, f"{label}-kapak.png"))
        pg.click("#sessizBasla")
        time.sleep(0.3)
        total = pg.evaluate("window.__ANLATIM.toplam")
        bad_img = set()
        for i in range(total):
            r = pg.evaluate(CHECK, i)
            if not r["simdi"]:
                errors.append(f"{label} {i}: geçerli cümle işaretlenmedi")
            if r["kart"]:
                if r["vurgu"] != r["v"]:
                    errors.append(f"{label} {i} ({r['bolum']}): kartta {r['v']} vurgu beklendi, {r['vurgu']} var")
            else:
                if r["halka"] != r["v"]:
                    errors.append(f"{label} {i} ({r['bolum']}): {r['v']} halka beklendi, {r['halka']} var")
                if r["src"] not in bad_img:
                    ok = pg.wait_for_function("() => { const g = document.getElementById('gorsel'); return g.complete && g.naturalWidth > 0; }",
                                              timeout=8000)
                    if not ok:
                        bad_img.add(r["src"])
        for i in (0, 5, 12, 30, 47, 60, 75, 95, 120, 150, 170, total - 1):
            if i < total:
                pg.evaluate("(i) => { window.__ANLATIM.duraklat(); window.__ANLATIM.git(i); }", i)
                time.sleep(1.3)
                pg.screenshot(path=os.path.join(SHOTS, f"{label}-{i:03d}.png"))
        if bad_img:
            errors.append(f"{label}: yüklenmeyen görseller: {sorted(bad_img)}")
        print(label, "cümle:", total)
        # metin.html
        mp = ctx.new_page()
        mp.on("pageerror", lambda e: errors.append(f"metin hata: {e}"))
        mp.goto("file://" + os.path.join(PKG, "metin.html"))
        mp.evaluate("async () => { for (const im of document.images) { im.loading = 'eager'; } }")
        mp.wait_for_function("Array.from(document.images).every((im) => im.complete)", timeout=30000)
        broken = mp.evaluate("Array.from(document.images).filter((im) => !im.naturalWidth).map((im) => im.src)")
        if broken:
            errors.append(f"metin.html yüklenmeyen: {broken}")
        if label == "masaustu":
            mp.screenshot(path=os.path.join(SHOTS, "metin.png"), full_page=False)
            mp.evaluate("document.querySelector('.kartFig').scrollIntoView()")
            time.sleep(0.3)
            mp.screenshot(path=os.path.join(SHOTS, "metin-kart.png"))
        ctx.close()
    br.close()
print("SORUNLAR:" if errors else "Sorun yok.")
for e in errors[:60]:
    print(" ", e)
sys.exit(1 if errors else 0)
