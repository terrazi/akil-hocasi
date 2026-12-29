"""Sesli anlatım paketini üretir (index.html, metin.html, anlatim_metni.txt, OKUBENI.txt, Anlatimi_Ac.bat, görseller).

Kullanım:  python tools/anlatim_uret.py <ekran klasörü> <çıktı klasörü>
  ekran klasörü: tools/anlatim_ekran.py çıktısı (PNG görüntüler ve kutular.json)
Çıktı klasöründe Sinav_Degerlendirme_Sesli_Anlatim/ klasörü ve aynı adlı zip oluşur.
"""
from __future__ import annotations

import html
import json
import os
import re
import shutil
import sys
import zipfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anlatim_icerik as I  # noqa: E402

SRC = os.path.abspath(sys.argv[1])
DEST = os.path.abspath(sys.argv[2])
NAME = "Sinav_Degerlendirme_Sesli_Anlatim"
PKG = os.path.join(DEST, NAME)
BASLIK = "Sınav Değerlendirme"

EK_CSS = """
.ak.alti .ak-liste{grid-template-columns:repeat(3,1fr)}
.kk-alti{grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr}
.kk-dort{grid-template-columns:repeat(4,1fr)}
.kk-alti .kk-kutu{padding:1.05em 1.2em}
.kk-alti .kk-kutu h3{font-size:1.5em;margin-bottom:.35em}
.kk-alti .kk-kutu p{font-size:1.08em;margin:0}
.kabarcik{display:block;height:2.3em;width:auto;max-width:100%;margin:.15em 0 .8em}
.kk-buyuk{font:700 1.45em/1.3 var(--yazi)!important;letter-spacing:.06em;margin:.1em 0 .55em!important;color:var(--murekkep)}
"""


def tr_upper(s: str) -> str:
    return s.replace("i", "İ").replace("ı", "I").upper()


def sentences(bl):
    for sh in bl["sahneler"]:
        for cm in sh["c"]:
            yield cm


def check(kutular: dict) -> None:
    errors = []
    for bl in I.BOLUMLER:
        for sh in bl["sahneler"]:
            for cm in sh["c"]:
                for v in cm.get("v", []):
                    if "kart" in sh:
                        if f'data-v="{v}"' not in sh["kart"]:
                            errors.append(f"{bl['b']}: kartta {v} yok")
                    elif v not in kutular.get(sh["g"], {}):
                        errors.append(f"{bl['b']} / {sh['g']}: alan {v} yok")
            if "g" in sh and not os.path.isfile(os.path.join(SRC, sh["g"] + ".png")):
                errors.append(f"görüntü yok: {sh['g']}")
    if errors:
        raise SystemExit("Anlatım denetimi:\n  " + "\n  ".join(errors))


def main() -> None:
    kutular = json.load(open(os.path.join(SRC, "kutular.json"), encoding="utf-8"))
    check(kutular)
    if os.path.isdir(PKG):
        shutil.rmtree(PKG)
    os.makedirs(os.path.join(PKG, "gorseller"))
    names: dict[str, str] = {}
    veri = {"bolumler": []}
    for bl in I.BOLUMLER:
        out_b = {"b": bl["b"], "sahneler": []}
        for sh in bl["sahneler"]:
            o = {"c": sh["c"]}
            if "g" in sh:
                g = sh["g"]
                if g not in names:
                    names[g] = f"g{len(names) + 1:02d}_{g.replace('-', '_')}.webp"
                    im = Image.open(os.path.join(SRC, g + ".png")).convert("RGB")
                    im.save(os.path.join(PKG, "gorseller", names[g]), "WEBP", quality=84, method=6)
                im = Image.open(os.path.join(PKG, "gorseller", names[g]))
                used = {v for cm in sh["c"] for v in cm.get("v", [])}
                o.update({"g": "gorseller/" + names[g], "w": im.width, "h": im.height,
                          "k": {k: kutular[g][k] for k in sorted(used)}})
            else:
                o["kart"] = sh["kart"]
            if sh.get("ornek"):
                o["ornek"] = sh["ornek"]
            out_b["sahneler"].append(o)
        veri["bolumler"].append(out_b)

    tpl = open(os.path.join(HERE, "anlatim_sablon.html"), encoding="utf-8").read()
    data = json.dumps(veri, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    page = tpl.replace("/*VERI*/", data).replace("/*EK_CSS*/", EK_CSS.strip())
    with open(os.path.join(PKG, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)

    n_b = len(I.BOLUMLER)
    n_c = sum(1 for bl in I.BOLUMLER for _ in sentences(bl))
    secs = sum(sum(len(cm.get("s", cm["m"])) * 0.068 + 0.4 for cm in sh["c"]) + 0.5
               for bl in I.BOLUMLER for sh in bl["sahneler"])
    dk = round(secs / 60)

    # metin.html: yazdırılabilir metin (görseller ve kartlarla)
    css_kart = re.search(r"\.kartSahne\{.*?(?=\n\.)", tpl, re.S)
    kart_css = "\n".join(line for line in tpl[tpl.index("<style>") + 7:tpl.index("</style>")].split("\n")
                         if re.match(r"\s*\.(kk|ak|vurgulu)", line) and "@media" not in line)
    nav = "\n".join(f'<a href="#b{i + 1}">{i + 1}. {html.escape(bl["b"])}</a>' for i, bl in enumerate(I.BOLUMLER))
    body = []
    for i, bl in enumerate(I.BOLUMLER):
        body.append(f'<h2 id="b{i + 1}"><span>{i + 1}.</span>{html.escape(bl["b"])}</h2>')
        for sh in bl["sahneler"]:
            if "g" in sh:
                body.append(f'<figure><img src="gorseller/{names[sh["g"]]}" width="2000" height="1125" loading="lazy" '
                            f'alt="{html.escape(bl["b"])} – ekran görüntüsü"></figure>')
            else:
                body.append(f'<figure class="kartFig"><div class="kartKutu">{sh["kart"]}</div></figure>')
            for cm in sh["c"]:
                body.append(f"<p>{html.escape(cm['m'])}</p>")
            if sh.get("ornek"):
                body.append(f'<p class="ornek"><b>Örnek:</b> {html.escape(sh["ornek"])}</p>')
    metin = f"""<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{BASLIK} – Anlatım Metni</title><style>
:root{{--kagit:#FBFBF8;--murekkep:#18243F;--kursun:#5B6472;--cizgi:#D5DAE3;--kirmizi:#D12B2B;--yazi:"Segoe UI",system-ui,sans-serif;--not:Georgia,Cambria,"Times New Roman",serif}}
body{{font:18px/1.62 Georgia,Cambria,"Times New Roman",serif;color:#18243F;background:#FBFBF8;margin:0}}
main{{max-width:860px;margin:0 auto;padding:48px 28px 80px}}h1{{font-size:38px;line-height:1.1;margin:0 0 10px}}
.alt{{color:#5B6472;margin:0 0 34px;font:15.5px/1.5 "Segoe UI",system-ui,sans-serif}}
h2{{font-size:26px;margin:54px 0 6px;padding-top:18px;border-top:1px solid #D5DAE3}}h2 span{{color:#D12B2B;margin-right:8px}}
figure{{margin:22px 0 10px}}figure img{{display:block;width:100%;height:auto;border:1px solid #D5DAE3;border-radius:4px}}
.kartKutu{{aspect-ratio:16/9;font-size:calc(min(860px,100vw - 56px) / 64);background:#FBFBF8;border:1px solid #D5DAE3;border-radius:4px;overflow:hidden;font-family:var(--yazi);line-height:1.3}}
{kart_css}
{EK_CSS.strip()}
p{{margin:0 0 10px}}.ornek{{font:15px/1.5 "Segoe UI",system-ui,sans-serif;background:#fff;border:1px solid #D5DAE3;border-radius:6px;padding:10px 14px;margin:12px 0 0}}
.ornek b{{color:#D12B2B}}a{{color:#1B4FBF}}nav{{font:15.5px/1.7 "Segoe UI",system-ui,sans-serif;columns:2;margin:0 0 10px}}nav a{{display:block}}
@media print{{body{{background:#fff}}figure{{break-inside:avoid}}h2{{break-after:avoid}}}}@media (max-width:640px){{nav{{columns:1}}main{{padding:28px 16px 60px}}}}
</style></head><body><main>
<h1>{BASLIK}</h1>
<p class="alt">Sesli anlatımın metni. {n_b} bölüm. Ekranlardaki sınav, öğrenciler, üniversite ve logo kurgusaldır. <a href="index.html">Sesli anlatıma dön</a></p><nav>
{nav}
</nav>
{chr(10).join(body)}
</main></body></html>
"""
    with open(os.path.join(PKG, "metin.html"), "w", encoding="utf-8") as f:
        f.write(metin)

    # anlatim_metni.txt
    lines = [f"{tr_upper(BASLIK)} - SESLİ ANLATIM METNİ", ""]
    for i, bl in enumerate(I.BOLUMLER):
        lines += ["", f"{i + 1}. {tr_upper(bl['b'])}", ""]
        for j, sh in enumerate(bl["sahneler"]):
            if j:
                lines.append("")
            lines += [cm["m"] for cm in sh["c"]]
            if sh.get("ornek"):
                lines.append(f"   (Örnek: {sh['ornek']})")
    crlf = lambda t: "\r\n".join(t.split("\n")) + "\r\n"          # noqa: E731
    with open(os.path.join(PKG, "anlatim_metni.txt"), "w", encoding="utf-8-sig", newline="") as f:
        f.write(crlf("\n".join(lines)))

    okubeni = f"""{tr_upper(BASLIK)} - SESLİ ANLATIM

NASIL AÇILIR
1. Zip dosyasını bir klasöre çıkarın (zip içinden doğrudan açmayın; görseller yüklenmez).
2. Anlatimi_Ac.bat dosyasına çift tıklayın. Anlatım Microsoft Edge ile açılır.
   (İsterseniz index.html dosyasını Edge ile kendiniz de açabilirsiniz.)
3. "Anlatımı başlat" düğmesine basın.

SES HAKKINDA
- Anlatımı, tarayıcınızın Türkçe sesi okur. En iyi ses Microsoft Edge ile, internet bağlıyken gelir
  ("Microsoft Emel" ya da "Microsoft Ahmet" doğal sesleri). Sayfa bulduğu en iyi Türkçe sesi kendisi seçer.
- Sesi alttaki "Ses" düğmesinden değiştirebilir, "Hız" kutusundan okuma hızını ayarlayabilirsiniz.
- Chrome ile açarsanız "Google Türkçe" sesi kullanılır (internet ister).
- İnternet yoksa bilgisayarda kurulu Türkçe ses kullanılır; hiç Türkçe ses yoksa anlatım metinle, sessiz ilerler.
- Telefon ve tablette cihazın kendi Türkçe sesi kullanılır.

KULLANIM
- Boşluk tuşu: oynat / duraklat.   Sağ - sol ok: sonraki / önceki cümle.   PageDown - PageUp: sonraki / önceki bölüm.
- Görsele tıklarsanız büyür. Metindeki bir cümleye tıklarsanız anlatım oradan sürer.
- Anlatım, vurgulanan alana kendiliğinden yaklaşır; görselin altındaki düğmeden bunu kapatabilirsiniz.
- "Bölümler" düğmesi bölüm listesini, "Metnin tamamı" bağlantısı yazdırılabilir metni açar.
- Anlatım kaldığınız yeri hatırlar; yeniden açtığınızda "Kaldığım yerden sürdür" düğmesi çıkar.

DOSYALAR
- index.html          : sesli anlatım
- metin.html          : anlatım metninin tamamı (görsellerle, yazdırılabilir)
- anlatim_metni.txt   : yalnızca metin
- gorseller klasörü   : ekran görüntüleri

Anlatım {n_b} bölüm, {n_c} cümle; yaklaşık {dk} dakika sürer.
Anlatılan sürüm: Sınav Değerlendirme 1.6.0 (bilgisayar ve telefon).
Ekranlardaki sınav, öğrenciler, üniversite ve logo kurgusaldır; gerçek bir kişiye ya da kuruma ait değildir.
"""
    with open(os.path.join(PKG, "OKUBENI.txt"), "w", encoding="utf-8-sig", newline="") as f:
        f.write(crlf(okubeni))
    bat = ('@echo off\nrem Sesli anlatimi Microsoft Edge ile acar (dogal Turkce ses Edge ile gelir).\n'
           'start "" msedge "%~dp0index.html"\nif errorlevel 1 start "" "%~dp0index.html"\n')
    with open(os.path.join(PKG, "Anlatimi_Ac.bat"), "w", encoding="ascii", newline="") as f:
        f.write(crlf(bat.rstrip("\n")))

    zpath = os.path.join(DEST, NAME + ".zip")
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for root, _dirs, files in os.walk(PKG):
            for fn in sorted(files):
                full = os.path.join(root, fn)
                z.write(full, os.path.relpath(full, DEST))
    size = os.path.getsize(zpath)
    print(f"{n_b} bölüm, {n_c} cümle, yaklaşık {dk} dk; {len(names)} görsel; zip {size / 1048576:.1f} MB -> {zpath}")


if __name__ == "__main__":
    main()
