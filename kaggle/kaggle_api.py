"""Kaggle defterlerini GitHub Actions'tan başlatma ve izleme (Kaggle API).

Gerekenler: depo ayarlarında gizli değerler (Settings → Secrets and variables → Actions):
  KAGGLE_USERNAME   — Kaggle kullanıcı adı (kaggle.com/<kullanıcı adı>)
  KAGGLE_API_TOKEN  — kaggle.com → Settings → API → "Generate New Token" ile verilen anahtar
  (eski tür: "Create Legacy API Key" ile inen kaggle.json'daki key → KAGGLE_KEY)
Kaggle hesabı telefonla doğrulanmış olmalıdır (GPU ve internet için).

  python kaggle/kaggle_api.py baslat veri --tur 1 --sure-saat 10.5
  python kaggle/kaggle_api.py baslat egit --ogrenci 4B
  python kaggle/kaggle_api.py durum veri --tur 1      # bitmişse çıktıyı ve günlüğü indirir

Defterler "GPU T4 x2" (NvidiaTeslaT4) ve internet açık çalışır. Veri turları ayrı defterlerdir
(akilhocasi-veri-1, -2, …); her tur öncekilerin çıktısını girdi olarak alır ve veriyi kaldığı yerden büyütür.
Eğitim defteri bütün veri turlarını girdi olarak alır.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

KOK = Path(__file__).resolve().parent


def kullanici() -> str:
    """Kaggle kullanıcı adı. Kimlik: yeni tür API anahtarı (KAGGLE_API_TOKEN) ya da eski tür (KAGGLE_KEY)."""
    for ad in ("KAGGLE_USERNAME", "KAGGLE_API_TOKEN", "KAGGLE_KEY"):
        if not os.environ.get(ad, "").strip():
            os.environ.pop(ad, None)                  # boş gizli değer Kaggle aracını yanıltmasın
    k = os.environ.get("KAGGLE_USERNAME", "").strip()
    if not k and os.environ.get("KAGGLE_API_TOKEN"):
        k = _kullanici_bul()                          # yeni tür anahtar kullanıcı adını kendisi taşır
        if k:
            os.environ["KAGGLE_USERNAME"] = k
    if not k or not (os.environ.get("KAGGLE_API_TOKEN") or os.environ.get("KAGGLE_KEY")):
        sys.exit("Kaggle kimliği eksik. GitHub › Settings › Secrets and variables › Actions altına KAGGLE_USERNAME "
                 "ve KAGGLE_API_TOKEN (ya da eski tür anahtar için KAGGLE_KEY) ekleyin.")
    return k


_BULUNAN: dict[str, str] = {}


def _kullanici_bul() -> str:
    """KAGGLE_USERNAME verilmemişse kullanıcı adını anahtardan bulur (Kaggle aracı 1.8+)."""
    if "ad" in _BULUNAN:
        return _BULUNAN["ad"]
    ad = ""
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi
        api = KaggleApi()
        api.authenticate()
        for kaynak in (lambda: api.get_config_value("username"), lambda: api.config_values.get("username"),
                       lambda: getattr(api, "username", "")):
            try:
                ad = str(kaynak() or "").strip()
            except Exception:  # noqa: BLE001
                ad = ""
            if ad:
                break
    except Exception as e:  # noqa: BLE001
        print(f"(kullanıcı adı API'den alınamadı: {type(e).__name__}: {e})")
    if not ad:
        for komut in (["kaggle", "config", "view"], ["kaggle", "kernels", "list", "--mine", "--csv"]):
            c = subprocess.run(komut, capture_output=True, text=True)
            print(f"$ {' '.join(komut)} → {c.returncode}\n{(c.stdout + c.stderr)[-800:]}")
            m = re.search(r"username:\s*(\S+)", c.stdout) or re.search(r"^([\w-]+)/[\w-]+,", c.stdout, re.M)
            if m and m.group(1).lower() not in ("none", "ref"):
                ad = m.group(1)
                break
    if ad:
        print(f"Kaggle kullanıcı adı anahtardan bulundu: {ad}")
    _BULUNAN["ad"] = ad
    return ad


def kaggle(*argumanlar: str, yakala: bool = False) -> str:
    print("$ kaggle " + " ".join(argumanlar), flush=True)
    c = subprocess.run(["kaggle", *argumanlar], capture_output=True, text=True)
    if c.stdout:
        print(c.stdout.strip())
    if c.returncode != 0:
        print(c.stderr.strip(), file=sys.stderr)
        if not yakala:
            sys.exit(c.returncode)
    return c.stdout


def kimlik(asama: str, tur: int, veri_turu: int = 1) -> str:
    if asama == "veri":
        return f"{kullanici()}/akilhocasi-veri-{tur}"
    if asama == "sinav":
        return f"{kullanici()}/akilhocasi-sinav"
    return f"{kullanici()}/akilhocasi-egitim" + ("-deneme" if veri_turu == 0 else "")


def defter_hazirla(asama: str, ayarlar: dict[str, object]) -> dict:
    ad = "1_veri_uretimi.ipynb" if asama == "veri" else "2_egitim_ve_sinama.ipynb"
    d = json.loads((KOK / ad).read_text("utf-8"))
    for h in d["cells"]:
        if h["cell_type"] != "code":
            continue
        kaynak = "".join(h["source"])
        for anahtar, deger in ayarlar.items():
            kaynak = re.sub(rf"^{anahtar} = .*?(\s+#.*)?$", lambda m, a=anahtar, v=deger: f"{a} = {v!r}{m.group(1) or ''}",
                            kaynak, flags=re.M)
        h["source"] = kaynak.splitlines(keepends=True)
    return d


def model_veri_seti() -> str:
    return f"{kullanici()}/akilhocasi-model"


def model_veri_seti_hazir() -> bool:
    c = subprocess.run(["kaggle", "datasets", "status", model_veri_seti()], capture_output=True, text=True)
    return c.returncode == 0 and "ready" in c.stdout.lower()


def paylas(arg) -> None:
    """Eğitim defterinin (hata verse bile) son çıktısındaki modeli özel 'akilhocasi-model' veri setine koyar.
    Kaggle, defter girdisi olarak son başarılı sürümün çıktısını bağladığından sınav doğru modeli böyle alır."""
    k = f"{kullanici()}/akilhocasi-egitim"
    hedef = Path("kaggle_cikti") / "paylas"
    shutil.rmtree(hedef, ignore_errors=True)
    hedef.mkdir(parents=True)
    kaggle("kernels", "output", k, "-p", str(hedef))
    ggufler = sorted(p for p in hedef.rglob("akilhocasi-*.gguf") if "mmproj" not in p.name)
    if not ggufler:
        raise SystemExit("Eğitim çıktısında model yok")
    gguf = max(ggufler, key=lambda p: p.stem)
    klasor = Path("kaggle_gonder") / "akilhocasi_model_ds"
    shutil.rmtree(klasor, ignore_errors=True)
    klasor.mkdir(parents=True)
    shutil.copy2(gguf, klasor / gguf.name)
    ozet = next(iter(hedef.rglob("egitim_ozeti.json")), None)
    if ozet:
        shutil.copy2(ozet, klasor / f"{gguf.stem}.ozet.json")
    # Uyarlayıcı (sonraki eğitim ısınarak sürebilsin): veri seti alt klasör almaz, düz adlarla
    lora = next((d for d in hedef.rglob("lora") if (d / "adapter_config.json").is_file()), None)
    if lora is not None:
        for f in lora.iterdir():
            if f.is_file() and (f.name.startswith("adapter_") or f.suffix in (".json", ".jinja")):
                shutil.copy2(f, klasor / f"lora__{f.name}")
    (klasor / "dataset-metadata.json").write_text(json.dumps(
        {"title": "akilhocasi-model", "id": model_veri_seti(), "licenses": [{"name": "other"}]}), "utf-8")
    if model_veri_seti_hazir():
        kaggle("datasets", "version", "-p", str(klasor), "-m", f"{gguf.stem}", yakala=True)
    else:
        kaggle("datasets", "create", "-p", str(klasor), yakala=True)
    print(f"Paylaşıldı: {model_veri_seti()} ← {gguf.name} ({gguf.stat().st_size / 1e9:.2f} GB)")
    derleme_paylas(hedef)        # defter llama.cpp'yi yeniden derlediyse derleme veri seti de yenilenir


def kutuphane_ozeti(yol: Path) -> tuple[int, int]:
    """(belge sayısı, yürürlükteki madde sayısı); dosya geçerli bir kütüphane değilse hata verir."""
    import sqlite3
    b = sqlite3.connect(Path(yol).resolve().as_uri() + "?mode=ro", uri=True)
    try:
        belge = b.execute("SELECT COUNT(*) FROM belgeler").fetchone()[0]
        madde = b.execute("SELECT COUNT(*) FROM maddeler WHERE yururluk_bitis IS NULL").fetchone()[0]
    finally:
        b.close()
    return belge, madde


def kutuphane_indir(arg) -> None:
    """Veri turunun çıktısındaki kütüphaneyi (kutuphane.db) indirir: web motorları sınavda ölçülen kütüphaneyle
    çalışır. Yalnız bu dosya istenir (defter çıktısının geri kalanı indirilmez)."""
    k = f"{kullanici()}/akilhocasi-veri-{arg.tur}"
    hedef = Path(arg.hedef)
    shutil.rmtree(hedef, ignore_errors=True)
    hedef.mkdir(parents=True)
    kaggle("kernels", "output", k, "-p", str(hedef), "--file-pattern", r"kutuphane\.db$")
    bulunan = sorted(hedef.rglob("kutuphane.db"), key=lambda y: y.stat().st_size, reverse=True)
    if not bulunan:
        raise SystemExit(f"{k} çıktısında kutuphane.db yok")
    if bulunan[0] != hedef / "kutuphane.db":
        shutil.move(str(bulunan[0]), hedef / "kutuphane.db")
    belge, madde = kutuphane_ozeti(hedef / "kutuphane.db")
    if not madde:
        raise SystemExit("İndirilen kütüphane boş (yürürlükte madde yok)")
    boyut = (hedef / "kutuphane.db").stat().st_size / 1e6
    print(f"Kütüphane: {belge} belge, {madde} yürürlükte madde, {boyut:.0f} MB ← {k}")


def gorus_veri_seti() -> str:
    return f"{kullanici()}/akilhocasi-gorusler"


def gorus_veri_seti_hazir() -> bool:
    c = subprocess.run(["kaggle", "datasets", "status", gorus_veri_seti()], capture_output=True, text=True)
    return c.returncode == 0 and "ready" in c.stdout.lower()


def gorus_topla(arg) -> None:
    """Resmî görüş yazılarını burada (GitHub, GPU'suz) toplar ve özel 'akilhocasi-gorusler' veri setine koyar;
    veri turu toplamayı atlayıp GPU süresini öğretmene ayırır."""
    gorusler = _gorusleri_derle(arg)
    klasor = Path("kaggle_gonder") / "gorusler_ds"
    shutil.rmtree(klasor, ignore_errors=True)
    klasor.mkdir(parents=True)
    (klasor / "gorusler.jsonl").write_text("".join(json.dumps(g, ensure_ascii=False) + "\n" for g in gorusler),
                                           "utf-8")
    (klasor / "dataset-metadata.json").write_text(json.dumps(
        {"title": "akilhocasi-gorusler", "id": gorus_veri_seti(), "licenses": [{"name": "other"}]}), "utf-8")
    if gorus_veri_seti_hazir():
        kaggle("datasets", "version", "-p", str(klasor), "-m", f"{len(gorusler)} görüş", yakala=True)
    else:
        kaggle("datasets", "create", "-p", str(klasor), yakala=True)
    print(f"Paylaşıldı: {gorus_veri_seti()} ← {len(gorusler)} görüş")


def _gorusleri_derle(arg) -> list[dict]:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from akil_hocasi.ogrenme.gorus import GorusToplayici
    return GorusToplayici(bekleme=0.5).topla(sure_sn=max(300.0, arg.sure_saat * 3600))


def gorus_dene(arg) -> None:
    """Görüş yazısı toplayıcısını ve ayrıştırıcısını gerçek belgelerde dener (GPU/Kaggle gerekmez)."""
    gorusler = _gorusleri_derle(arg)
    print(f"AYRIŞTIRILAN GÖRÜŞ: {len(gorusler)}")
    for g in gorusler:
        print(json.dumps({"kaynak": g["kaynak"], "tarih": g["tarih"], "konu": g["konu"][:120],
                          "talep": g["talep"][:300], "sonuc": g["sonuc"][:300], "dayanaklar": g["dayanaklar"],
                          "alinti": len(g["alintilar"])}, ensure_ascii=False))


def kilavuz_veri_seti() -> str:
    return f"{kullanici()}/akilhocasi-kilavuzlar"


def kilavuz_veri_seti_hazir() -> bool:
    c = subprocess.run(["kaggle", "datasets", "status", kilavuz_veri_seti()], capture_output=True, text=True)
    return c.returncode == 0 and "ready" in c.stdout.lower()


def _kilavuzlari_derle(arg) -> list[dict]:
    """Sistem kullanım kılavuzlarını resmî sitelerden toplar (programın kendi toplayıcısıyla, GPU'suz)."""
    import tempfile
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.library.db import Kutuphane
    from akil_hocasi.rehber.toplayici import KilavuzToplayici
    gecici = Path(tempfile.mkdtemp())
    k = Kutuphane(gecici / "k.db")
    t = KilavuzToplayici(k, BelgeDeposu(gecici / "depo"), sayfa_siniri=arg.sayfa_siniri, belge_siniri=arg.belge_siniri)
    sistemler = [s.strip().upper() for s in arg.sistem.split(",") if s.strip()] or None
    rapor = t.topla(sistemler, ilerleme=lambda m: print("·", m, flush=True))
    print(f"\nKILAVUZ TOPLAMA: {rapor.ozet()}")
    for s, d in sorted(rapor.sistemler.items()):
        print(f"  {s}: {json.dumps(d, ensure_ascii=False)}")
    for h in rapor.hatalar[:60]:
        print("  HATA", h[:240])
    from akil_hocasi.rehber import kilavuz_sorulari
    ks = kilavuz_sorulari(k)
    print(f"KILAVUZ SORULARI: {len(ks)} ({sum(1 for x in ks if x['tur'] == 'kilavuz_islem')} işlem, "
          f"{sum(1 for x in ks if x['tur'] == 'kilavuz_hata')} hata iletisi)")
    for x in ks[:: max(1, len(ks) // 12)][:12]:
        print("  ·", x["soru"][:150])
    belgeler = []
    for b in k.belgeleri_listele("KLV:"):
        bolumler = [{"no": p.madde_no, "baslik": p.baslik, "metin": p.metin} for p in k.belge_maddeleri(b["kimlik"])]
        belgeler.append({"kimlik": b["kimlik"], "sistem": b["birim"], "baslik": b["baslik"], "url": b["kaynak_url"],
                         "tarih": b["yayin_tarihi"], "surum": b["rv"], "bolumler": bolumler})
    return belgeler


def _genelge_oku() -> list[dict]:
    """Tasarruf Tedbirleri Genelgesi (2024/7) yalnız taranmış PDF olarak yayımlandı: GitHub makinesinde yazı tanıma
    (tesseract, Türkçe) ile okunur. Sonuç günlüğe de basılır; gözle denetlenmeden pakete konmaz."""
    import hashlib
    import fitz
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.crawler.kaynaklar import Mevzuat
    url = Mevzuat().metin_adaylari("20247", 20, 5)[0]
    s = Indirici().getir(url)
    if not s.basarili:
        print("Genelge indirilemedi", s.hata)
        return []
    subprocess.run("sudo apt-get update -qq && sudo apt-get install -y -qq tesseract-ocr tesseract-ocr-tur",
                   shell=True, check=True, stdout=subprocess.DEVNULL)
    sayfalar = []
    with fitz.open(stream=s.icerik, filetype="pdf") as d:
        for sayfa in d:
            c = subprocess.run(["tesseract", "stdin", "stdout", "-l", "tur", "--psm", "4"],
                               input=sayfa.get_pixmap(dpi=300).tobytes("png"), capture_output=True, check=True)
            sayfalar.append(c.stdout.decode("utf-8", "replace"))
    metin = "\n".join(sayfalar)
    print(f"\nGENELGE METNİ ({len(sayfalar)} sayfa, {len(metin)} karakter)\n<<<\n{metin}\n>>>")
    return [{"tur": "genelge", "kimlik": "MEV:20.5.20247", "baslik": "Tasarruf Tedbirleri Genelgesi (Cumhurbaşkanlığı, 2024/7)",
             "metin": metin, "sha256": hashlib.sha256(s.icerik).hexdigest(), "kaynak_url": url, "kaynak_turu": "Mevzuat",
             "birim": "", "rv": ""}] if "tasarruf" in metin.lower() else []


def _togu_derle(arg) -> list[dict]:
    """TOGÜ kalite belgeleri (form, iş akışı, görev tanımı, talimat) ve birim/koordinatörlük yönergeleri: programın
    kendi tarayıcısıyla GitHub'da toplanır; Kaggle'da GPU süresi harcanmaz, tarama yarıda kalmaz."""
    import tempfile
    import threading
    from collections import Counter
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.crawler.tarayici import Tarayici
    from akil_hocasi.library.db import Kutuphane
    gecici = Path(tempfile.mkdtemp())
    k = Kutuphane(gecici / "t.db")
    kayitlar: dict[str, dict] = {}
    asil = k.belge_kaydet

    def kaydet(**b):
        if b.get("kaynak_turu") == "TOGÜ belgesi" or b["kimlik"] not in cekirdek:
            kayitlar[b["kimlik"]] = {a: b.get(a, "") for a in ("tur", "kimlik", "baslik", "metin", "sha256", "kaynak_url",
                                                               "kaynak_turu", "birim", "rv")}
        return asil(**b)

    from akil_hocasi.crawler.kaynaklar import CEKIRDEK_KANUNLAR, CEKIRDEK_YONETMELIKLER
    cekirdek = {n for n, _ in CEKIRDEK_KANUNLAR} | {f"MEV:{t_}.{te}.{n}" for n, _, t_, te in CEKIRDEK_YONETMELIKLER}
    k.belge_kaydet = kaydet
    t = Tarayici(k, BelgeDeposu(gecici / "depo"), Indirici(istek_arasi_sn=1.0))
    durum: dict = {}
    is_ = threading.Thread(target=lambda: durum.update(rapor=t.calistir("derin", lambda m: None)), daemon=True)
    is_.start()
    is_.join(arg.togu_dk * 60)
    t.durdur.set()
    is_.join(120)
    belgeler = list(kayitlar.values())
    turler = Counter(b["kimlik"].split(".")[1] if b["kimlik"].startswith("TOGÜ.") else "adres" for b in belgeler)
    kisa = Counter(b["kimlik"].split(".")[1] for b in belgeler
                   if b["kimlik"].startswith("TOGÜ.") and len(b["metin"]) < 200)
    print(f"\nTOGÜ BELGELERİ: {len(belgeler)} {dict(turler)}; 200 karakterden kısa: {dict(kisa)}")
    print("Birimler:", dict(Counter(b["birim"] or "kalite" for b in belgeler)))
    rapor = durum.get("rapor")
    print("Tarama", f"tamamlandı; atlanan {rapor.atlanan}, okunamayan {len(rapor.notlar)}" if rapor is not None
          else "SÜREDE BİTMEDİ")
    for b in [b for b in belgeler if b["kaynak_turu"] == "Mevzuat"]:
        print(f"  MEVZUAT {b['kimlik']} | {b['baslik'][:110]} | {len(b['metin'])}")
    for b in [b for b in belgeler if ".YÖN." in b["kimlik"]]:
        print(f"  YÖNERGE {b['baslik'][:120]} | {len(b['metin'])}")
    for n in (rapor.notlar if rapor else [])[:25]:
        print("  NOT", n[:200])
    for b in [b for b in belgeler if ".İŞA." in b["kimlik"]][::25][:14]:
        print(f"  · {b['kimlik']} {b['baslik'][:60]} ({len(b['metin'])}): {' '.join(b['metin'].split())[:420]}")
    for b in [b for b in belgeler if not b["kimlik"].startswith("TOGÜ.")]:
        print(f"  + {b['birim']} | {b['baslik'][:100]} | {len(b['metin'])} | {b['kaynak_url'][:140]}")
    return belgeler


def _kararlari_topla(arg, eldeki: list[dict]) -> list[dict]:
    """Sayıştay'ın yükseköğretim kararları: önce Temyiz Kurulu, sonra Daireler; en yeniden eskiye. Elde olanlar yeniden
    istenmez; süre yetmezse kalanı sonraki çalıştırma alır."""
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.crawler.kararlar import SAYFALAR, liste_sayfasi, topla
    bitis = time.monotonic() + arg.karar_dk * 60
    ind = Indirici(istek_arasi_sn=1.2)
    var = {b["url"] for b in eldeki}
    kayitlar = list(eldeki)
    for kurul in ("tkk", "dk"):
        kimlikler, bas = [], 0
        while time.monotonic() < bitis:
            v = liste_sayfasi(ind, kurul, bas, 100)
            kimlikler += [int(x["Id"]) for x in v.get("data", [])]
            bas += 100
            if not v.get("data") or bas >= int(v.get("recordsFiltered", 0)):
                break
        kalan = [n for n in dict.fromkeys(kimlikler)
                 if f"https://www.sayistay.gov.tr/{SAYFALAR[kurul]}/Detay/{n}/" not in var]
        print(f"{kurul}: listede {len(kimlikler)}, alınacak {len(kalan)}", flush=True)
        yeni, sayac = topla(ind, kurul, kalan, print, lambda: time.monotonic() > bitis)
        print(f"{kurul}: {len(yeni)} karar alındı; {sayac}", flush=True)
        for k in yeni[:: max(1, len(yeni) // 6)][:6]:
            print(f"  · {k.kimlik} | {k.tarih} | {k.konu[:150]} | {','.join(k.dayanaklar)} | {len(k.metin)}")
        kayitlar += [{"kimlik": k.kimlik, "kurul": k.kurul, "url": k.url, "konu": k.konu, "metin": k.metin,
                      "tarih": k.tarih, "bilgiler": k.bilgiler, "dayanaklar": k.dayanaklar} for k in yeni]
    return kayitlar


def _karar_dizini(kararlar: list[dict]) -> None:
    """Programın kullandığı küçük dizini üretip depoya işler; personel sorularında ne bulduğunu günlüğe basar."""
    kok = Path(__file__).resolve().parents[1]
    from akil_hocasi.answer.kararlar import DOSYA, KararDizini, dizin_yaz
    n = dizin_yaz(kararlar)
    print(f"\nKARAR DİZİNİ: {n} karar, {DOSYA.stat().st_size // 1024} KB")
    d = KararDizini()
    sorular = json.loads((kok / "kaggle" / "kullanici_sorulari.json").read_text("utf-8"))
    bulunan = [(s, d.bul(s["soru"], s["beklenen_dayanak"])) for s in sorular]
    print(f"Personel sorularının {sum(bool(b) for _, b in bulunan)}/{len(sorular)} tanesinde karar bulundu")
    for s, b in [x for x in bulunan if x[1]][::9][:45]:
        print(f"  ? {s['soru'][:130]}")
        for k in b:
            print(f"      {k['tarih']} {k['kimlik'][4:7]} {','.join(k['hukum'][:3])} | {k['konu'][:150]}")
    git = ["git", "-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"]
    subprocess.run([*git, "add", str(DOSYA)], cwd=kok, check=True)
    if subprocess.run([*git, "diff", "--cached", "--quiet"], cwd=kok).returncode:
        subprocess.run([*git, "commit", "-qm", f"Sayıştay karar dizini: {n} yükseköğretim kararı"], cwd=kok, check=True)
        subprocess.run([*git, "pull", "-q", "--rebase", "origin", "main"], cwd=kok, check=True)
        subprocess.run([*git, "push", "-q", "origin", "HEAD:main"], cwd=kok, check=True)
        print("Dizin depoya işlendi")


def _karar_dene(arg) -> None:
    """Sayıştay karar sayfalarını dener: --karar tkk:23335-23350,dk:25735-25745"""
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.crawler.kararlar import topla
    ind = Indirici(istek_arasi_sn=2.0)
    for parca in arg.karar.split(","):
        kurul, _, aralik = parca.partition(":")
        if kurul in ("liste-dk", "liste-tkk"):     # arama formu: kaç yükseköğretim kararı var, satırda ne geliyor
            from akil_hocasi.crawler.kararlar import liste_sayfasi
            v = liste_sayfasi(ind, kurul[6:], 0, int(aralik or 5))
            print(f"\nLİSTE {kurul}: { {a: b for a, b in v.items() if a != 'data'} }")
            for x in v.get("data", [])[:3]:
                print("  SATIR", {a: (len(str(b)), str(b)[:120]) for a, b in x.items()})
            continue
        if kurul == "ham":                         # bir sayfanın metni (etiketleri görmek için)
            from bs4 import BeautifulSoup
            r = ind.getir(f"https://www.sayistay.gov.tr/{aralik}/")
            m = " | ".join(x.strip() for x in BeautifulSoup(r.icerik or b"", "lxml").get_text("\n").splitlines() if x.strip())
            i = m.rfind("Karar Detay")
            print(f"\nHAM {aralik}: {m[max(0, i - 50):i + 1200]}")
            continue
        bas, _, son = aralik.partition("-")
        kararlar, sayac = topla(ind, kurul, range(int(bas), int(son or bas) + 1), print)
        print(f"\nKARAR {parca}: yükseköğretim {len(kararlar)}; {sayac}")
        for k in kararlar[:12]:
            print(f"  · {k.kimlik} | {k.tarih} | {k.bilgiler.get('Kararın Konusu', '')} | {k.konu[:160]} | "
                  f"{','.join(k.dayanaklar)} | {len(k.metin)}")


def kilavuz_dene(arg) -> None:
    """Kılavuz toplayıcıyı ve ayrıştırıcıyı gerçek resmî sitelerde dener (Kaggle gerekmez)."""
    if arg.karar:
        _karar_dene(arg)
        return
    if arg.togu:
        _togu_derle(arg)
        return
    belgeler = _kilavuzlari_derle(arg)
    from akil_hocasi.rehber.kilavuz import adimlari_bul, etiketleri_bul, yollari_bul
    print(f"\nKÜTÜPHANEYE GİREN KILAVUZ: {len(belgeler)}")
    for b in belgeler:
        print(json.dumps({"sistem": b["sistem"], "baslik": b["baslik"][:110], "url": b["url"], "tarih": b["tarih"],
                          "surum": b["surum"], "bolum": len(b["bolumler"])}, ensure_ascii=False))
        for x in b["bolumler"][:: max(1, len(b["bolumler"]) // 3)][:3]:
            tum = x["baslik"] + "\n" + x["metin"]
            print("   ·", x["no"], "|", x["baslik"][:80], "| adım:", [a[:70] for a in adimlari_bul(x["metin"].splitlines())[:3]],
                  "| etiket:", etiketleri_bul(tum)[:6], "| yol:", yollari_bul(tum)[:2])


def kilavuz_topla(arg) -> None:
    """Kılavuzları toplar ve özel 'akilhocasi-kilavuzlar' veri setine koyar: veri turunda sistem kullanımı soruları
    ve kılavuz kaynaklı eğitim örnekleri buradan üretilir."""
    eski_kararlar, togu = [], None
    if arg.togu or arg.karar_dk:               # kılavuzlar veri setindeki gibi kalır, yalnız TOGÜ belgeleri yenilenir
        eski = Path("kaggle_cikti") / "kilavuz_eski"
        kaggle("datasets", "download", kilavuz_veri_seti(), "-p", str(eski), "--unzip", yakala=True)
        belgeler = [json.loads(s) for s in (eski / "kilavuzlar.jsonl").read_text("utf-8").splitlines() if s.strip()]
        print(f"Veri setindeki kılavuz: {len(belgeler)}")
        oku = lambda ad: [json.loads(s) for s in (eski / ad).read_text("utf-8").splitlines() if s.strip()] \
            if (eski / ad).is_file() else []  # noqa: E731
        eski_kararlar = oku("kararlar.jsonl")
        if arg.karar_dk:
            togu = oku("togu.jsonl")           # TOGÜ belgeleri olduğu gibi kalır
            if len(togu) < 500:
                sys.exit("Veri setindeki TOGÜ belgeleri okunamadı; üzerine yazılmadı")
    else:
        belgeler = _kilavuzlari_derle(arg)
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    if togu is None:
        togu = _genelge_oku() + _togu_derle(arg)
    kararlar = _kararlari_topla(arg, eski_kararlar) if arg.karar_dk else eski_kararlar
    klasor = Path("kaggle_gonder") / "kilavuzlar_ds"
    shutil.rmtree(klasor, ignore_errors=True)
    klasor.mkdir(parents=True)
    (klasor / "kilavuzlar.jsonl").write_text("".join(json.dumps(b, ensure_ascii=False) + "\n" for b in belgeler),
                                             "utf-8")
    (klasor / "dataset-metadata.json").write_text(json.dumps(
        {"title": "akilhocasi-kilavuzlar", "id": kilavuz_veri_seti(), "licenses": [{"name": "other"}]}), "utf-8")
    (klasor / "togu.jsonl").write_text("".join(json.dumps(b, ensure_ascii=False) + "\n" for b in togu), "utf-8")
    if kararlar:
        (klasor / "kararlar.jsonl").write_text("".join(json.dumps(b, ensure_ascii=False) + "\n" for b in kararlar), "utf-8")
    print(f"Yüklenecek: {len(belgeler)} kılavuz, {len(togu)} TOGÜ belgesi, {len(kararlar)} karar")
    if not belgeler:
        print("Kılavuz bulunamadı; veri seti güncellenmedi")
        return
    if kilavuz_veri_seti_hazir():
        kaggle("datasets", "version", "-p", str(klasor), "-m", f"{len(belgeler)} kılavuz", yakala=True)
    else:
        kaggle("datasets", "create", "-p", str(klasor), yakala=True)
    print(f"Paylaşıldı: {kilavuz_veri_seti()} ← {len(belgeler)} kılavuz")
    if arg.karar_dk:
        _karar_dizini(kararlar)


def ayrinti_satiri(satir: str) -> str:
    """sinav_ayrinti.jsonl satırının günlükte okunur özeti: beklenen dayanak, iki modelin durumu ve kaynakları,
    doğru maddenin aday havuzundaki ve modele sunulan kaynaklardaki sırası (h/s; 0 = yok)."""
    try:
        x = json.loads(satir)
    except ValueError:
        return satir[:300]
    parcalar = [f"[{x.get('tur')}] {x.get('id', '')} beklenen={','.join(x.get('beklenen', []))[:80]}"]
    for ad in ("temel", "yeni"):
        m = x.get(ad) or {}
        isaret = "KRİTİK" if m.get("kritik") else ("geçti" if m.get("gecti") else "kaldı")
        gerekce = m.get("muhakeme", "")
        parcalar.append(f"{ad}: {isaret} ({m.get('durum', '')}) h{m.get('havuz_sira', 0)} s{m.get('sunulan_sira', 0)}"
                        + (f" u{m.get('uygulama', 0)}" + (f"[{gerekce}]" if gerekce not in ("gerekceli", "hukum_yok")
                                                         else "") if gerekce else "")
                        + (f" ham={(m.get('iz') or {}).get('ham', '')[:90]!r}" if gerekce == "model_yazmadi" else "")
                        + (f" neden={str((m.get('iz') or {}).get('bos_cikti', ''))[:70]!r}" if gerekce == "bos_cikti"
                           else "")
                        + (" onarıldı" if (m.get("iz") or {}).get("onarildi") else "")
                        + f" kaynak={','.join(m.get('kaynak', []))[:120]}")
    parcalar.append("soru: " + str(x.get("soru", "")).replace("\n", " ")[:160])
    return " | ".join(parcalar)


def derleme_veri_seti() -> str:
    return f"{kullanici()}/akilhocasi-llama-bin"


def derleme_hazir() -> bool:
    c = subprocess.run(["kaggle", "datasets", "status", derleme_veri_seti()], capture_output=True, text=True)
    return c.returncode == 0 and "ready" in c.stdout.lower()


def _sha256(dosya: Path) -> str:
    import hashlib
    h = hashlib.sha256()
    with dosya.open("rb") as f:
        for parca in iter(lambda: f.read(1 << 20), b""):
            h.update(parca)
    return h.hexdigest()


def _derleme_ozeti() -> str:
    """Veri setindeki derlemenin SHA-256 özeti (llama_bin.sha256; eski sürümlerde yok → "")."""
    import tempfile
    import zipfile
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["kaggle", "datasets", "download", derleme_veri_seti(), "-f", "llama_bin.sha256", "-p", d],
                       capture_output=True, text=True)
        for f in Path(d).iterdir():
            if f.suffix == ".zip":
                with zipfile.ZipFile(f) as z:
                    return z.read(z.namelist()[0]).decode("utf-8", "replace").strip()
            return f.read_text("utf-8", errors="replace").strip()
    return ""


def derleme_paylas(cikti: Path) -> None:
    """Defter çıktısındaki llama.cpp derlemesini özel bir veri seti yapar; sonraki defterler yeniden derlemez
    (her defterde ~30 dk kazanç). Çıktının kökündeki arşiv, eski derleme modeli açamadığı için en yeni kaynaktan
    yeniden derlenmiştir: veri seti onunla yenilenir (yoksa sonraki defterler de 40 dk derlemeyle yitirir)."""
    taze = cikti / "llama_bin.tar.gz"
    arsiv = taze if taze.is_file() else next(iter(cikti.rglob("llama_bin.tar.gz")), None)
    if arsiv is None:
        return
    if derleme_hazir():
        if arsiv != taze or _derleme_ozeti() == _sha256(arsiv):
            return
        print(f"Yeni llama.cpp derlemesi ({arsiv.stat().st_size / 1e6:.0f} MB) veri setine yükleniyor")
    klasor = Path("kaggle_gonder") / "llama_bin"
    shutil.rmtree(klasor, ignore_errors=True)
    klasor.mkdir(parents=True)
    shutil.copy2(arsiv, klasor / arsiv.name)
    (klasor / "llama_bin.sha256").write_text(_sha256(arsiv), "utf-8")
    (klasor / "dataset-metadata.json").write_text(json.dumps(
        {"title": "akilhocasi-llama-bin", "id": derleme_veri_seti(), "licenses": [{"name": "other"}]}), "utf-8")
    c = subprocess.run(["kaggle", "datasets", "status", derleme_veri_seti()], capture_output=True, text=True)
    if c.returncode == 0:
        kaggle("datasets", "version", "-p", str(klasor), "-m", "llama.cpp CUDA derlemesi", yakala=True)
    else:
        kaggle("datasets", "create", "-p", str(klasor), yakala=True)


def baslat(arg) -> None:
    k = kimlik(arg.asama, arg.tur, arg.veri_turu)
    klasor = Path("kaggle_gonder") / k.split("/")[1]
    shutil.rmtree(klasor, ignore_errors=True)
    klasor.mkdir(parents=True)
    if arg.asama == "veri":
        ayar = {"SURE_SAAT": arg.sure_saat, "SORU": arg.soru, "PARALEL": arg.paralel, "TARAMA_DK": arg.tarama_dk}
        girdiler = [f"{kullanici()}/akilhocasi-veri-{i}" for i in range(1, arg.tur)]
    else:
        ayar = {"OGRENCI": arg.ogrenci, "SURE_SAAT": arg.sure_saat, "EPOCH": arg.epoch, "SINAV": arg.sinav,
                "SINAV_PAYI": arg.sinav_payi}
        girdiler = [f"{kullanici()}/akilhocasi-veri-{i}" for i in range(1, arg.veri_turu + 1)] \
            or [f"{kullanici()}/akilhocasi-veri-0"]              # veri turu 0: eğitim hattının denemesi
        if arg.asama == "egit" and arg.isinma:                    # önceki modelin uyarlayıcısından sür
            ayar["EK"] = f"--isinma {arg.isinma}"
        if arg.asama == "sinav":                                  # yalnız sınav
            ayar["KOMUT"] = "sinav"
            ayar["EK"] = " ".join((["--islemci"] if arg.islemci else [])
                                  + ([f"--model-adi {arg.model_adi}"] if arg.model_adi else [])
                                  + (["--teshis"] if arg.teshis else [])
                                  + (["--yalniz-tarama"] if arg.yalniz_tarama else [])
                                  + (["--deneme"] if arg.deneme else [])
                                  + (["--siralama"] if arg.siralama else []))
            # Model: paylaşılmış model veri seti (Kaggle, hata veren defterin çıktısı yerine son BAŞARILI sürümünü
            # bağlıyor; veri seti doğru dosyayı garanti eder), yoksa eğitim defterinin çıktısı.
            if arg.egitim_ciktisi or not model_veri_seti_hazir():
                girdiler.append(f"{kullanici()}/akilhocasi-egitim")
    defter = defter_hazirla(arg.asama, ayar)
    dosya = f"{k.split('/')[1]}.ipynb"
    (klasor / dosya).write_text(json.dumps(defter, ensure_ascii=False), "utf-8")
    kalan, yenilenme = (None, "") if getattr(arg, "islemci", False) else kalan_gpu_saat()
    if kalan is not None:
        print(f"Kalan GPU kotası: {kalan:.1f} saat (yenilenme {yenilenme}); istenen süre {arg.sure_saat} saat")
        if kalan < arg.sure_saat:
            print("UYARI: kota yetmiyor; Kaggle defteri kota yenilenene dek kuyrukta bekletir. Süreyi kotaya sığdırın.")
    veri_setleri = [x for x in arg.veri_seti if x] + ([derleme_veri_seti()] if derleme_hazir() else []) \
        + ([model_veri_seti()] if (arg.asama == "sinav" and not arg.egitim_ciktisi or getattr(arg, "isinma", ""))
           and model_veri_seti_hazir()
           else []) \
        + ([gorus_veri_seti()] if arg.asama == "veri" and gorus_veri_seti_hazir() else []) \
        + ([kilavuz_veri_seti()] if arg.asama == "veri" and kilavuz_veri_seti_hazir() else [])
    gpu = not getattr(arg, "islemci", False)
    meta = {"id": k, "title": k.split("/")[1], "code_file": dosya, "language": "python", "kernel_type": "notebook",
            "is_private": True, "enable_gpu": gpu, "enable_internet": True,
            "dataset_sources": veri_setleri, "kernel_sources": girdiler,
            "competition_sources": [], "model_sources": []}
    if gpu:
        meta["machine_shape"] = arg.hizlandirici
    (klasor / "kernel-metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), "utf-8")
    print(json.dumps(meta, ensure_ascii=False, indent=1))
    kaggle("kernels", "push", "-p", str(klasor), *(["--accelerator", arg.hizlandirici] if gpu else []))
    print(f"Başlatıldı: https://www.kaggle.com/code/{k}")


def durum(arg) -> None:
    k = kimlik(arg.asama, arg.tur, arg.veri_turu)
    cikti = kaggle("kernels", "status", k, yakala=True)
    print(f"Defter: https://www.kaggle.com/code/{k}")
    durum_metni = cikti.lower()
    hedef = Path("kaggle_cikti") / k.split("/")[1]
    if "complete" in durum_metni or "error" in durum_metni or "cancel" in durum_metni:
        shutil.rmtree(hedef, ignore_errors=True)
        hedef.mkdir(parents=True)
        kaggle("kernels", "output", k, "-p", str(hedef), yakala=True)
        for g in hedef.rglob("*.log"):                  # defter günlüğünün sonu Actions günlüğünde görünsün
            print(f"===== {g.name} (önemli satırlar) =====")
            try:
                satirlar = []
                for kayit in json.loads(g.read_text("utf-8", errors="replace")):
                    satirlar += str(kayit.get("data", "")).splitlines()
            except ValueError:
                satirlar = g.read_text("utf-8", errors="replace").splitlines()
            satirlar = [s for s in satirlar if "%|" not in s and s.strip() and not s.startswith("INFO:hf-to-gguf")]
            onemli = [s for s in satirlar if re.match(r"^\[\d\d:\d\d:\d\d\]", s) or any(
                a in s for a in ("Error", "Traceback", "'loss'", "train_runtime", "Unsloth:", "Exception", "Num examples",
                                 "Total steps", "Trainable parameters"))]
            print("\n".join(onemli[-300:]))
            print("----- günlüğün sonu -----")
            print("\n".join(satirlar[-120:]))
        if "complete" in durum_metni:
            derleme_paylas(hedef)
        for ad in ("manifest.json", "rapor.json", "EGITIM_RAPORU.md"):
            for f in hedef.rglob(ad):
                print(f"===== {f} =====\n{f.read_text('utf-8', errors='replace')[:6000]}")
        for f in hedef.rglob("sinav_ayrinti.jsonl"):       # sınav teşhisi (Actions eki indirilemeyebilir: günlüğe)
            print(f"===== {f.name} =====")
            for satir in f.read_text("utf-8", errors="replace").splitlines()[:200]:
                print(ayrinti_satiri(satir))
        for f in hedef.rglob("atilan_ornekler.jsonl"):     # tanılama (Actions eki indirilemeyebilir: günlüğe)
            print(f"===== {f.name} =====")
            for satir in f.read_text("utf-8", errors="replace").splitlines()[:80]:
                try:
                    d = json.loads(satir)
                except ValueError:
                    print(satir[:1500])
                    continue
                ozet = {a: d.get(a) for a in ("neden", "bitis", "belirtec", "sure", "durum", "altin", "dayanak_yok",
                                              "cikarilan", "model", "hata") if a in d}
                ozet["cevap"] = str(d.get("cevap", ""))[:1400]
                if "bozuk" in str(d.get("neden")) or not ozet["cevap"]:
                    ozet["ham"] = str(d.get("ham", ""))[:900]
                print(json.dumps(ozet, ensure_ascii=False))
        for f in sorted(hedef.rglob("sunucu_*.txt")):
            print(f"===== {f.name} (son 80 satır) =====")
            print("\n".join(f.read_text("utf-8", errors="replace").splitlines()[-80:]))
        for f in hedef.rglob("ornekler.jsonl"):
            satirlar = f.read_text("utf-8", errors="replace").splitlines()
            print(f"===== {f.name}: {len(satirlar)} örnek; ilk üçü =====")
            sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
            try:
                subprocess.run([sys.executable, "-m", "pip", "install", "-q", "numpy"], check=False)
                from akil_hocasi.yz.damitma import hukum_yok_siniri, ornekleri_oku
                print("HÜKÜM YOK PAYI (önce, sınırla, toplam):", hukum_yok_siniri(ornekleri_oku([f]))[1])
            except Exception as e:  # noqa: BLE001 - yalnız bilgi satırı
                print(f"(hüküm yok payı hesaplanamadı: {e})")
            for satir in satirlar[:3]:
                print(satir[:3000])
        for f in hedef.rglob("akilhocasi-*.json"):
            print(f"===== {f.name} =====\n{f.read_text('utf-8')[:4000]}")
    Path(os.environ.get("GITHUB_OUTPUT", os.devnull)).open("a").write(
        f"durum={'bitti' if 'complete' in durum_metni else 'hata' if 'error' in durum_metni else 'suruyor'}\n")


def dogrula(arg) -> None:
    """Kimliği sınar: hesaptaki defterleri listeler (hiçbir şey başlatmaz)."""
    print(f"Kaggle kullanıcısı: {kullanici()}")
    kaggle("kernels", "list", "--mine", "--page-size", "20")
    print("Kaggle kimliği çalışıyor.")
    kota_goster()
    paylasilanlar()


def paylasilanlar() -> None:
    """Başkalarının bu hesapla paylaştığı defterler ve durumları (yalnız okuma). Günlükler herkese açık olduğundan
    defter sahibinin adı yazılmaz."""
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi
        from kagglesdk.kernels.types.kernels_api_service import (
            ApiGetKernelRequest, ApiGetKernelSessionStatusRequest, ApiListKernelSessionOutputRequest,
            ApiListKernelsRequest)
        from kagglesdk.kernels.types.kernels_enums import KernelsListViewType
        api = KaggleApi()
        api.authenticate()
        with api.build_kaggle_client() as istemci:
            hizmet = istemci.kernels.kernels_api_client
            istek = ApiListKernelsRequest()
            istek.group, istek.page_size = KernelsListViewType.COLLABORATION, 50
            ben = kullanici().lower()
            digerleri = [k for k in hizmet.list_kernels(istek).kernels or [] if not str(k.ref).lower().startswith(ben + "/")]
            print(f"PAYLAŞILAN DEFTER: {len(digerleri)}")
            for k in digerleri:
                sahip, ad = str(k.ref).split("/")[-2:]
                try:
                    d = ApiGetKernelSessionStatusRequest()
                    d.user_name, d.kernel_slug = sahip, ad
                    y = hizmet.get_kernel_session_status(d)
                    durum_ = f"{getattr(y.status, 'name', y.status)} {str(y.failure_message or '')[:200]}"
                except Exception as e:  # noqa: BLE001
                    durum_ = f"durum okunamadı ({getattr(getattr(e, 'response', None), 'status_code', type(e).__name__)})"
                print(f"  {ad} · son çalışma {k.last_run_time} · {durum_}")
                try:
                    g = ApiGetKernelRequest()
                    g.user_name, g.kernel_slug = sahip, ad
                    y = hizmet.get_kernel(g)
                    m, kaynak = y.metadata, str(getattr(y.blob, "source", "") or "")
                    print(f"    sürüm {getattr(m, 'current_version_number', '?')} · GPU {m.enable_gpu} "
                          f"{getattr(m, 'machine_shape', '')} · internet {m.enable_internet} · "
                          f"katkı defteri {'akilhocasi_katki.zip' in kaynak} · kaynak {len(kaynak)} harf")
                except Exception as e:  # noqa: BLE001
                    print(f"    defter okunamadı ({getattr(getattr(e, 'response', None), 'status_code', type(e).__name__)})")
                try:
                    c = ApiListKernelSessionOutputRequest()
                    c.user_name, c.kernel_slug = sahip, ad
                    y = hizmet.list_kernel_session_output(c)
                    print("    çıktı:", [f.file_name for f in y.files or []][:10])
                    print("    günlük sonu:", str(y.log or "")[-1500:].replace(sahip, "…"))
                except Exception as e:  # noqa: BLE001
                    print(f"    çıktı okunamadı ({getattr(getattr(e, 'response', None), 'status_code', type(e).__name__)})")
    except Exception as e:  # noqa: BLE001
        print(f"(paylaşılan defterler okunamadı: {type(e).__name__}: {str(e)[:200]})")


def kota_goster() -> dict | None:
    """Hızlandırıcı (GPU) kotası: kullanılan ve kalan süre (yalnız okuma)."""
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi
        from kagglesdk.kernels.types.kernels_api_service import ApiGetAcceleratorQuotaStatisticsRequest
        api = KaggleApi()
        api.authenticate()
        with api.build_kaggle_client() as istemci:
            hizmet = istemci.kernels.kernels_api_client
            yanit = hizmet.get_accelerator_quota_statistics(ApiGetAcceleratorQuotaStatisticsRequest())
        veri = yanit.to_dict() if hasattr(yanit, "to_dict") else {a: getattr(yanit, a) for a in dir(yanit)
                                                                    if not a.startswith("_")}
        print("GPU KOTASI:", json.dumps(veri, ensure_ascii=False, default=str)[:3000])
        return veri
    except Exception as e:  # noqa: BLE001
        print(f"(kota bilgisi alınamadı: {type(e).__name__}: {e})")
        return None


def kalan_gpu_saat() -> tuple[float | None, str]:
    """(Kalan GPU saati, yenilenme zamanı). Kaggle kotası haftalıktır; oturum bitince düşülür."""
    veri = kota_goster() or {}
    g = veri.get("gpuQuota") or {}

    def sn(x) -> float:
        m = re.match(r"^(\d+(?:\.\d+)?)", str(x or "0"))
        return float(m.group(1)) if m else 0.0
    if not g:
        return None, ""
    return (sn(g.get("totalTimeAllowed")) - sn(g.get("timeUsed")) - sn(g.get("timeReserved"))) / 3600, \
        str(veri.get("quotaRefreshTime", ""))


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("islem", choices=["baslat", "durum", "dogrula", "paylas", "gorus_dene", "gorus_topla",
                                     "kilavuz_dene", "kilavuz_topla", "kutuphane"])
    p.add_argument("asama", choices=["veri", "egit", "sinav"], nargs="?", default="veri")
    p.add_argument("--tur", type=int, default=1, help="veri turu numarası (1, 2, 3…)")
    p.add_argument("--veri-turu", type=int, default=1, help="eğitimde kullanılacak veri turu sayısı")
    p.add_argument("--sure-saat", type=float, default=10.5)
    p.add_argument("--soru", type=int, default=4000)
    p.add_argument("--paralel", type=int, default=8)
    p.add_argument("--tarama-dk", type=float, default=40)
    p.add_argument("--togu", action="store_true", help="kilavuz_dene/kilavuz_topla: yalnız TOGÜ belgeleri")
    p.add_argument("--karar", default="", help="kilavuz_dene: Sayıştay kararları (tkk:23340-23348)")
    p.add_argument("--karar-dk", type=float, default=0, help="kilavuz_topla: Sayıştay kararlarını bu kadar dakika topla")
    p.add_argument("--togu-dk", type=float, default=75)
    p.add_argument("--ogrenci", default="4B")
    p.add_argument("--epoch", type=float, default=2)
    p.add_argument("--hizlandirici", default="NvidiaTeslaT4", choices=["NvidiaTeslaT4", "NvidiaTeslaP100"],
                   help="T4 x2 (varsayılan; eğitim iki kartta) ya da P100 (tek kart; T4 kuyruğu uzunsa)")
    p.add_argument("--sinav", type=int, default=150, help="eğitim sonrası sınavdaki en çok soru")
    p.add_argument("--sinav-payi", type=float, default=1.75, help="dönüştürme ve sınava ayrılan saat")
    p.add_argument("--islemci", action="store_true", help="sınav GPU'suz (Kaggle CPU oturumu GPU kotası harcamaz)")
    p.add_argument("--model-adi", default="", help="sınanacak model (ör. akilhocasi-4b-20261114)")
    p.add_argument("--isinma", default="",
                   help="egit: önceki modelin uyarlayıcısından sür (önce 'paylas' ile model veri setine konmuş olmalı)")
    p.add_argument("--egitim-ciktisi", action="store_true",
                   help="sinav: veri setindeki model yerine eğitim defterinin son başarılı çıktısındaki modeli sına")
    p.add_argument("--siralama", action="store_true", help="--yalniz-tarama ile: yeniden sıralama modellerini ölç")
    p.add_argument("--deneme", action="store_true", help="--yalniz-tarama ile: arama ayarlarını karşılaştır")
    p.add_argument("--yalniz-tarama", action="store_true",
                   help="hızlı tarama testi (işlemci, dil modeli yok): doğru kaynak bulunup modele sunuluyor mu")
    p.add_argument("--teshis", action="store_true",
                   help="teşhis sınavı: soru başına ayrıntı; yayımlı sürüm yeniden yayımlanmaz, kapı kararı değişmez")
    p.add_argument("--veri-seti", nargs="*", default=[], help="kullanıcı eğitim paketi veri seti (kullanici/ad)")
    p.add_argument("--sistem", default="", help="kılavuz: yalnız bu sistemler (ör. EBYS,MYS)")
    p.add_argument("--sayfa-siniri", type=int, default=40, help="kılavuz: sistem başına en çok keşif sayfası")
    p.add_argument("--belge-siniri", type=int, default=20, help="kılavuz: sistem başına en çok kılavuz")
    p.add_argument("--hedef", default="kaggle_cikti/kutuphane", help="kutuphane: dosyanın ineceği klasör")
    arg = p.parse_args()
    {"baslat": baslat, "durum": durum, "dogrula": dogrula, "paylas": paylas, "gorus_dene": gorus_dene,
     "gorus_topla": gorus_topla, "kilavuz_dene": kilavuz_dene, "kilavuz_topla": kilavuz_topla,
     "kutuphane": kutuphane_indir}[arg.islem](arg)


if __name__ == "__main__":
    main()
