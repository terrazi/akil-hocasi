"""Çekirdek bilgi paketi: bütünlük denetimi, kütüphaneye işleme, tekrar çalıştırmada atlama."""

import hashlib
import json

from akil_hocasi.crawler.depo import BelgeDeposu
from akil_hocasi.crawler.tarayici import Tarayici
from akil_hocasi.library.bilgi_paketi import paketi_yukle

YONETMELIK = ("<html><body><h1>RESMÎ YAZIŞMALARDA UYGULANACAK USUL VE ESASLAR HAKKINDA YÖNETMELİK</h1>"
              "<p>Metin</p><p>MADDE 16 – (1) Metin, belgenin konusunu oluşturan bölümdür. "
              "Paragraf başlarına 1,25 cm içeriden başlanır.</p>"
              "<p>MADDE 17 – (1) İmza bölümü metnin bitiminden itibaren 2-4 satır boşluk bırakılarak yazılır.</p>"
              "</body></html>").encode("utf-8")


def _paket(klasor, icerik, sha=None):
    klasor.mkdir(parents=True, exist_ok=True)
    (klasor / "MEV_21.5.2646.html").write_bytes(icerik)
    (klasor / "manifest.json").write_text(json.dumps({"belgeler": [{
        "kimlik": "MEV:21.5.2646", "baslik": "Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik",
        "tur": "yonetmelik", "url": "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2646&MevzuatTur=21&MevzuatTertip=5",
        "dosya": "MEV_21.5.2646.html", "sha256": sha or hashlib.sha256(icerik).hexdigest()}]}), "utf-8")
    return klasor


def test_paket_islenir_ve_tekrarda_atlanir(kutuphane, tmp_path):
    t = Tarayici(kutuphane, BelgeDeposu(tmp_path / "depo"))
    klasor = _paket(tmp_path / "paket", YONETMELIK)
    s = paketi_yukle(t, klasor)
    assert s == {"yeni": 1, "atlanan": 0, "hata": []}
    m = kutuphane.madde_getir("MEV:21.5.2646", "16")
    assert m is not None and "1,25 cm" in m.metin
    assert paketi_yukle(t, klasor)["atlanan"] == 1


def test_bozuk_paket_reddedilir(kutuphane, tmp_path):
    t = Tarayici(kutuphane, BelgeDeposu(tmp_path / "depo"))
    s = paketi_yukle(t, _paket(tmp_path / "paket", YONETMELIK, sha="0" * 64))
    assert s["yeni"] == 0 and "bütünlük" in s["hata"][0]
    assert kutuphane.belge_bilgisi("MEV:21.5.2646") is None


def test_mevzuat_metni_gecerliligi():
    from akil_hocasi.crawler.kaynaklar import Mevzuat, mevzuat_metni_gecerli
    kanun = "HARCIRAH KANUNU\nKanun Numarası : 6245\n" + "".join(f"Madde {i} – Hüküm metni. " * 20 + "\n" for i in range(1, 6))
    assert mevzuat_metni_gecerli(kanun, "6245")
    assert not mevzuat_metni_gecerli(kanun, "5434")                                  # başka kanunun metni
    assert not mevzuat_metni_gecerli("Mevzuat Bilgi Sistemi " * 200, "6245")          # genel sayfa
    adres = Mevzuat().kanun_adaylari("6245")
    assert adres[0].endswith("1.5.6245.pdf") and any(a.endswith("1.3.6245.pdf") for a in adres)


def test_kurum_yonetmeligi_ve_genelge_dogrulamasi():
    from akil_hocasi.crawler.kaynaklar import CEKIRDEK_YONETMELIKLER, MEVZUAT_ADI, Mevzuat, mevzuat_metni_gecerli
    maddeler = " ".join(f"MADDE {i} – Harcama belgeleri şunlardır." for i in range(1, 80))
    assert mevzuat_metni_gecerli("MERKEZÎ YÖNETİM HARCAMA BELGELERİ YÖNETMELİĞİ " + maddeler, "9815")   # numara metinde yok
    assert not mevzuat_metni_gecerli("BAŞKA BİR YÖNETMELİK " + maddeler, "9815")
    genelge = "Konu: Tasarruf Tedbirleri GENELGE 2024/7 " + "Kamu kaynakları tasarrufla kullanılır. " * 60
    assert mevzuat_metni_gecerli(genelge, "20247")
    assert not mevzuat_metni_gecerli(genelge.replace("2024/7", "2021/14"), "20247")                     # eski genelge
    assert "/yonetmelik/7.5.9815.pdf" in Mevzuat().metin_adaylari("9815", 7)[0]
    for no, ad, tur, tertip in CEKIRDEK_YONETMELIKLER:
        assert Mevzuat().metin_adaylari(no, tur, tertip) and (no == "2646" or no in MEVZUAT_ADI), ad


def test_koordinatorluk_adresleri_sayfadan_bulunur():
    from akil_hocasi.crawler.kaynaklar import Togu
    html = ("Web Adresi:http://bkb.gop.edu.tr <a href='http://farabi.gop.edu.tr/'>x</a> https://ebys.gop.edu.tr "
            "http://farabi.gop.edu.tr https://baska.edu.tr https://www.gop.edu.tr")
    assert Togu().koordinatorluk_birimleri(html.encode()) == ["farabi"]
