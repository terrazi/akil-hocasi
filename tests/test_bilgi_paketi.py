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


def test_word_akis_semasi_kutulari_okunur():
    """İş akışlarında yazı şekil kutularındadır: her kutu bir kez, yukarıdan aşağı sırayla okunmalı."""
    import io

    import docx
    from docx.oxml import parse_xml

    from akil_hocasi.crawler.depo import metin_cikar
    ns = ('xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml" '
          'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
          'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
          'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"')

    def sekil(y, yazi):
        kutu = f"<w:txbxContent><w:p><w:r><w:t>{yazi}</w:t></w:r></w:p></w:txbxContent>"
        return (f'<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:anchor><wp:positionV><wp:posOffset>{y}'
                f"</wp:posOffset></wp:positionV><wps:wsp><wps:txbx>{kutu}</wps:txbx></wps:wsp></wp:anchor></w:drawing>"
                f"</mc:Choice><mc:Fallback><v:textbox>{kutu}</v:textbox></mc:Fallback></mc:AlternateContent></w:r>")
    d = docx.Document()
    d.add_paragraph("Jüri Ödemeleri İş Akışı")
    d.element.body.insert(1, parse_xml(f"<w:p {ns}>{sekil(900, 'Ödeme yapılır')}{sekil(100, 'Dilekçe verilir')}</w:p>"))
    b = io.BytesIO()
    d.save(b)
    m = metin_cikar(b.getvalue())
    assert m.count("Dilekçe verilir") == m.count("Ödeme yapılır") == 1
    assert m.index("Jüri") < m.index("Dilekçe verilir") < m.index("Ödeme yapılır")


def test_birim_sayfasinin_gereksiz_belgeleri_atlanir():
    from akil_hocasi.crawler.kaynaklar import birim_belgesi_gereksiz as g
    from akil_hocasi.crawler.kaynaklar import mevzuat_baglantisi
    uzun = "Madde 1 " * 4000
    assert g("2015 Yılı Performans Programı", uzun, 2026) and not g("2026 Yılı Performans Programı", uzun, 2026)
    assert g("2547 SAYILI YÜKSEKÖĞRETİM KANUNU", uzun, 2026) and g("5018 Kamu Mali Yönetimi ve Kontrol Kanunu", uzun, 2026)
    assert g("Kamu İhale Genel Tebliği", uzun, 2026) and g("Misyon ve Vizyon", "x", 2026)
    assert not g("TOGÜ BAP YÖNERGESİ 2026", uzun, 2026) and not g("BAP USUL VE ESASLARI", uzun, 2026)
    assert not g("7592 Sayılı Kanun ile 2547 Sayılı Kanuna Eklenen Geçici Madde 85 Uygulama İlkeleri", uzun, 2026)
    assert not g("TOGÜ.YÖN.012 Akademik Teşvik Yönergesi", uzun, 2026) and not g("Yolluk İş Akışı", "x", 2026)
    assert mevzuat_baglantisi("http://www.mevzuat.gov.tr/MevzuatMetin/1.5.2547.pdf") == ("2547", 1, 5)
    assert mevzuat_baglantisi("https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=15405&amp;MevzuatTur=8&amp;MevzuatTertip=5") \
        == ("15405", 8, 5)
    assert mevzuat_baglantisi("https://ogr.gop.edu.tr/a.pdf") is None


def test_birim_mevzuati_kendi_kimligiyle_alinir(tmp_path):
    """TOGÜ Sınav Yönetmeliği gibi mevzuat.gov.tr bağlantıları 'TOGÜ belgesi' değil, resmî mevzuat olarak girer."""
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.crawler.kaynaklar import Baglanti
    from akil_hocasi.crawler.tarayici import Tarayici, TaramaRaporu
    from akil_hocasi.library.db import Kutuphane
    t = Tarayici(Kutuphane(tmp_path / "k.db"), BelgeDeposu(tmp_path / "d"), indirici=object())
    istenen = []
    t._getir = lambda url, rapor, kosullu=True: istenen.append(url) or type(
        "S", (), {"degismedi": False, "basarili": False})()
    r = TaramaRaporu("derin")
    for u in ("1.5.657.pdf", "1.3.1111.pdf"):
        t._birim_mevzuati(Baglanti(f"http://www.mevzuat.gov.tr/MevzuatMetin/{u}", "x", "", "", ""), r)
    assert not istenen                                   # çekirdekteki ve mülga kanun indirilmez
    t._birim_mevzuati(Baglanti("https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=15405&MevzuatTur=8&MevzuatTertip=5",
                               "Sınav Yönetmeliği", "", "", ""), r)
    assert "/yonetmelik/8.5.15405.pdf" in istenen[0]


def test_genelge_hazir_metinden_bolumlu_yuklenir(tmp_path):
    """Tasarruf Genelgesi yalnız taranmış yayımlandı: denetlenmiş metin pakete girer, başlıklarına göre aranır."""
    import hashlib
    import json
    from pathlib import Path
    from types import SimpleNamespace

    from akil_hocasi.library.bilgi_paketi import paketi_yukle
    from akil_hocasi.library.db import Kutuphane
    kaynak = Path(__file__).parents[1] / "paketleme" / "mevzuat_metin" / "MEV_20.5.20247.txt"
    b = kaynak.read_bytes().replace(b"\r\n", b"\n")
    (tmp_path / kaynak.name).write_bytes(b)
    (tmp_path / "manifest.json").write_text(json.dumps({"belgeler": [{
        "kimlik": "MEV:20.5.20247", "baslik": "Tasarruf Tedbirleri Genelgesi", "tur": "genelge", "url": "https://x",
        "dosya": kaynak.name, "sha256": hashlib.sha256(b).hexdigest()}]}), "utf-8")
    k = Kutuphane(tmp_path / "k.db")
    assert paketi_yukle(SimpleNamespace(kutuphane=k), tmp_path)["yeni"] == 1
    p = k.madde_getir("MEV:20.5.20247", "Bölüm: PERSONEL GİDERLERİ")
    assert "68 inci maddesinin (B)" in p.metin and p.etiket.endswith("“PERSONEL GİDERLERİ” bölümü")
