"""Kullanım kılavuzu için ekran görüntülerini alır (programı örnek bir sınavla baştan sona kullanır).

Kullanım:  python tools/kilavuz_ekran.py <çıktı klasörü> [telefon sitesinin adresi]
Gerekenler: playwright (ve bir Chromium).  Çıktı, tools/kilavuz_uret.py'nin girdisidir.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from sinavdeg import layout as L, model as M, synth  # noqa: E402

OUT = os.path.abspath(sys.argv[1])
PHONE = sys.argv[2] if len(sys.argv) > 2 else ""
os.makedirs(OUT, exist_ok=True)
WORK = tempfile.mkdtemp(prefix="kilavuz-")
DATA = os.path.join(WORK, "Sınav Değerlendirme")
os.makedirs(DATA)
SHOWN = "C:\\Users\\Kullanıcı\\Documents\\Sınav Değerlendirme"       # ekranda görünen klasör adı

NAMES = ["Ayşe Yılmaz", "Ömer Çelik", "Zeynep Kaya", "Mehmet Demir", "Elif Şahin", "Mustafa Öztürk", "Fatma Aydın",
         "Ahmet Yıldız", "Büşra Arslan", "Emre Doğan", "Hatice Kılıç", "İbrahim Aslan", "Gülşen Çetin", "Okan Güneş"]
ROSTER = [{"no": str(202601001 + i * 7), "ad": n} for i, n in enumerate(NAMES)]


def samples(exam: dict, out: str) -> None:
    """Örnek cevap anahtarı fotoğrafı ve taranmış sınıf dosyası."""
    rng = np.random.default_rng(42)
    spec = M.form_spec(exam)
    lay = L.Layout(spec)
    key = synth.random_answers(spec, rng, blank=0.0)
    kspec = M.form_spec(exam, L.KIND_KEY)
    kimg = synth.fill_sheet(synth.render_form(exam, L.KIND_KEY), L.Layout(kspec), 200, key, None, rng)
    cv2.imwrite(os.path.join(out, "anahtar.jpg"), synth.photo_distort(kimg, rng, rot90=0))
    blank = synth.render_form(exam)
    pages = []
    for i, r in enumerate(ROSTER[:12]):
        ans = [k if rng.random() < 0.7 else a for k, a in zip(key, synth.random_answers(spec, rng, blank=0.12, double=0.02))]
        no = r["no"]
        if i == 3:
            no = no[:-1] + str((int(no[-1]) + 1) % 10)                    # bir hane yanlış kodlanmış
        pages.append(synth.scan_distort(synth.fill_sheet(blank, lay, 200, ans, no, rng, erased=0.15, sloppy=0.1), rng))
    junk = np.full_like(blank, 255)
    for y in range(300, 1800, 70):
        cv2.putText(junk, "Soru kagidi - bu sayfa form degildir", (120, y), cv2.FONT_HERSHEY_SIMPLEX, 1.1, (0, 0, 0), 2)
    pages.insert(6, junk)
    with open(os.path.join(out, "sinif-tarama.pdf"), "wb") as f:
        f.write(synth.images_to_pdf(pages[:-1]))
    cv2.imwrite(os.path.join(out, "foto.jpg"), synth.photo_distort(pages[-1], rng))


env = dict(os.environ, SINAVDEG_DATA=DATA, SINAVDEG_NO_OPEN="1", SINAVDEG_STATE=os.path.join(WORK, "durum"),
           SINAVDEG_RANDOM_PORT="1", PYTHONUNBUFFERED="1")
srv = subprocess.Popen([sys.executable, "main.py", "--no-window"], cwd=ROOT, env=env, stdout=subprocess.PIPE,
                       stderr=subprocess.STDOUT, text=True)
url = ""
for _ in range(100):
    line = srv.stdout.readline()
    if line.startswith("Adres:"):
        url = line.split(" ", 1)[1].strip()
        break
assert url, "program başlamadı"
base, token = url.split("/?")[0], url.split("t=")[1]


def api(path):
    import urllib.request
    return json.loads(urllib.request.urlopen(urllib.request.Request(base + path, headers={"X-SD-Token": token})).read())


MASK = """(args) => { const [from, to] = args; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to).replace(/\\//g, '\\\\'); }"""

try:
    with sync_playwright() as p:
        chrome = "/usr/bin/google-chrome"
        br = p.chromium.launch(**({"executable_path": chrome, "args": ["--no-sandbox"]} if os.path.exists(chrome) else {}))
        pg = br.new_page(viewport={"width": 1280, "height": 800}, device_scale_factor=1.25, locale="tr-TR")
        n = [0]

        def shot(name, selector=None):
            pg.add_style_tag(content="#toasts{display:none!important}")
            pg.evaluate(MASK, [DATA, SHOWN])
            time.sleep(0.25)
            n[0] += 1
            path = os.path.join(OUT, f"{n[0]:02d}-{name}.png")
            if selector:
                pg.locator(selector).first.scroll_into_view_if_needed()
                time.sleep(0.2)
            pg.screenshot(path=path)
            print("görüntü:", os.path.basename(path))

        pg.goto(url)
        pg.wait_for_selector(".home")
        shot("ana-bos")
        pg.click("text=İlk sınavı tanımla")
        pg.fill("#n-kod", "BNK101"); pg.fill("#n-ad", "Bankacılığa Giriş"); pg.fill("#n-saat", "14:00"); pg.fill("#n-soru", "25")
        shot("yeni-sinav")
        pg.click("text=Sınavı oluştur"); pg.wait_for_selector(".shell")
        pg.fill("[data-info=birim]", "Örnek Üniversitesi Meslek Yüksekokulu")
        pg.fill("[data-info=bolum]", "Finans-Bankacılık ve Sigortacılık"); pg.fill("[data-info=program]", "Bankacılık ve Sigortacılık")
        pg.fill("[data-info=unvan]", "Öğr. Gör."); pg.fill("[data-info=ogretim_elemani]", "Ad Soyad")
        pg.fill("[data-info=sure]", "40"); pg.fill("[data-info=derslik]", "D-204")
        pg.wait_for_function("document.querySelector('#saved').textContent === 'Kaydedildi'")
        shot("bilgiler")
        pg.click("text=Devam: Sorular ve formlar"); pg.wait_for_selector("#qcount")
        pg.fill("#bfrom", "21"); pg.fill("#bto", "25"); pg.select_option("#btype", "T"); pg.click("[data-act=bulk]")
        pg.wait_for_function("document.querySelectorAll('.qtable .seg button.on[data-type=T]').length === 5")
        pg.click("[data-act=equalize]"); pg.wait_for_function("document.querySelector('#ptotal').textContent === '100'")
        pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        shot("sorular")
        eid = api("/api/exams")["exams"][0]["id"]
        samples(api(f"/api/exams/{eid}")["exam"], WORK)
        pg.click('[data-act=step][data-step="3"]'); pg.wait_for_selector("[data-file=key]", state="attached")
        pg.set_input_files("[data-file=key]", os.path.join(WORK, "anahtar.jpg"))
        pg.wait_for_selector("text=Cevap anahtarı tamam", timeout=60000); pg.wait_for_load_state("networkidle"); time.sleep(0.6)
        shot("anahtar")
        pg.click('[data-act=step][data-step="4"]'); pg.wait_for_selector("#roster-text")
        pg.fill("#roster-text", "\n".join(f"{r['no']}\t{r['ad']}" for r in ROSTER)); pg.click("[data-act=roster-paste]")
        pg.wait_for_selector("text=14 öğrenci"); time.sleep(0.3)
        shot("sinif-listesi")
        pg.click('[data-act=step][data-step="5"]'); pg.wait_for_selector("[data-file=papers]", state="attached")
        shot("kagitlar-bos")
        pg.set_input_files("[data-file=papers]", [os.path.join(WORK, "sinif-tarama.pdf"), os.path.join(WORK, "foto.jpg")])
        pg.wait_for_selector("text=Okunan kâğıtlar (12)", timeout=180000)
        pg.wait_for_function("!document.querySelector('.bar')", timeout=180000); time.sleep(1.0)
        pg.evaluate("window.scrollTo(0, 0)")
        shot("kagitlar-dosyalar")
        shot("kagitlar-liste", "[data-act=review-first]")
        pg.click("[data-act=review-first]"); pg.wait_for_selector(".rv-sheet img"); pg.wait_for_load_state("networkidle"); time.sleep(0.8)
        shot("kontrol")
        for _ in range(10):
            if pg.query_selector("[data-act=rv-suggest]"):
                pg.click("[data-act=rv-suggest]"); time.sleep(0.5)
            pg.click("[data-act=rv-done]"); time.sleep(0.8)
            if not pg.query_selector("#overlay .rv-head"):
                break
        pg.wait_for_selector("text=Kontrol bekleyen kâğıt yok", timeout=10000)
        pg.click('[data-act=step][data-step="6"]'); pg.wait_for_selector("[data-act=export]")
        pg.click("[data-act=export]"); pg.wait_for_selector("text=Rapor hazır", timeout=60000); time.sleep(0.3)
        shot("rapor")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list"); time.sleep(0.3)
        shot("ana")
        pg.click("[data-act=grades]"); pg.wait_for_selector("#gr-course"); pg.wait_for_selector("#gr-body table"); time.sleep(0.5)
        shot("ders-notlari")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click("[data-act=reports]"); pg.wait_for_selector("#rep-body table"); time.sleep(0.5)
        shot("raporlar")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click("[data-act=settings]"); pg.wait_for_selector(".mk-lib .mk"); time.sleep(0.4)
        pg.evaluate("window.scrollTo(0, 0)")
        shot("ayarlar-sablon")
        pg.click('.mk-lib [data-key="simge-kep"]'); time.sleep(0.2)
        shot("ayarlar-kose", ".mk-top")
        pg.click('.mk-lib [data-key="kare-39"]'); time.sleep(0.2)
        shot("ayarlar-yedek", "[data-act=backup]")
        pg.click("[data-act=home]"); pg.wait_for_selector(".exam-list")
        pg.click("[data-act=about]"); pg.wait_for_selector(".dialog.about"); time.sleep(0.2)
        shot("hakkinda")
        if PHONE:
            ph = br.new_page(**p.devices["iPhone 12 Mini"], locale="tr-TR")
            ph.goto(PHONE); ph.wait_for_selector(".home", timeout=120000)
            ph.evaluate("""async () => { const B = window.SD_BACKEND;
                const ex = await B.api('POST', '/api/exams', { info: { ders_kodu: 'BNK101', ders_adi: 'Bankacılığa Giriş' }, n_questions: 25 }); return ex.id; }""")
            ph.reload(); ph.wait_for_selector(".exam-item", timeout=120000); time.sleep(0.5)
            if ph.query_selector("text=Kapat"):                      # “ana ekrana ekleyin” ipucu yalnızca web sürümünde çıkar
                ph.click("text=Kapat"); time.sleep(0.3)
            ph.screenshot(path=os.path.join(OUT, "t1-telefon-ana.png"))
            ph.click(".exam-item"); ph.wait_for_selector(".shell")
            ph.click('[data-act=step][data-step="5"]'); ph.wait_for_selector("[data-file=papers]", state="attached"); time.sleep(0.5)
            ph.screenshot(path=os.path.join(OUT, "t2-telefon-kagitlar.png"))
            print("görüntü: telefon")
        br.close()
finally:
    srv.terminate()
    shutil.rmtree(WORK, ignore_errors=True)
