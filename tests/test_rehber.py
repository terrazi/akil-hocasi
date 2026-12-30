"""Sistem Rehberi: katalog, kılavuz ayrıştırma, güvenli toplama, ekran tanıma, cevapta arayüz adı doğrulaması.

Kılavuz metinleri sentetiktir (gerçek kılavuz metni değildir).
"""

import io
from urllib.parse import urlparse

import pytest

from akil_hocasi.crawler import beyaz_liste
from akil_hocasi.rehber import SistemRehberi, kullanim_sorusu_mu
from akil_hocasi.rehber.ekran import ekrani_coz
from akil_hocasi.rehber.kilavuz import (Sayfa, Satir, arayuz_adlari, ayristir, bolumlere_ayir, etiketleri_bul,
                                        kilavuz_etiketi, yollari_bul)
from akil_hocasi.rehber.sistemler import SISTEMLER, sistem, sistem_bul
from akil_hocasi.rehber.toplayici import KilavuzToplayici, adres_izinli, sistem_alani_mi

# ---------------------------------------------------------------------------- sentetik kılavuz


def _sayfalar():
    ust = Satir("Örnek Harcama Yönetim Sistemi Kullanıcı Kılavuzu", 8)
    return [
        Sayfa(1, [Satir("HARCAMA YÖNETİM SİSTEMİ", 20, True), Satir("KULLANICI KILAVUZU", 18, True),
                  Satir("Muhasebat Genel Müdürlüğü", 11), Satir("Versiyon 1.2", 11), Satir("26/03/2019", 11)]),
        Sayfa(2, [ust, Satir("İÇİNDEKİLER", 14, True), Satir("A. Sisteme Giriş ........ 3", 11),
                  Satir("B. Ödeme Emri Belgesi Oluşturma ........ 4", 11), Satir("C. Sık Hatalar ........ 5", 11),
                  Satir("D. Raporlar ........ 5", 11), Satir("Sayfa 2 / 5", 8)]),
        Sayfa(3, [ust, Satir("A. Sisteme Giriş", 14, True), Satir("1- Giriş sayfasında e-Devlet ile giriş yapılır.", 11),
                  Satir("2- Rol seçimi ekranından harcama birimi rolü seçilir.", 11), Satir("Sayfa 3 / 5", 8)]),
        Sayfa(4, [ust, Satir("B. Ödeme Emri Belgesi Oluşturma", 14, True),
                  Satir("Harcama Yönetimi > Ödeme Emri Belgesi > Yeni menüsünden işlem başlatılır.", 11),
                  Satir("1. “Ödeme Türü” alanından ödeme türü seçilir.", 11),
                  Satir("2. Kaydet butonuna basılır ve belge ekranda görüntülenir.", 11),
                  Satir("3. E-İmzaya Gönder düğmesine tıklanır.", 11), Satir("Sayfa 4 / 5", 8)]),
        Sayfa(5, [ust, Satir("C. Sık Hatalar", 14, True),
                  Satir("“Kullanıcının bu birimde yetkisi bulunmamaktadır” uyarısı alınırsa Harcama Birimi Kimlik", 11),
                  Satir("Yöneticisine başvurularak rol tanımlatılır.", 11), Satir("Sayfa 5 / 5", 8)]),
    ]


def _pdf_bayti() -> bytes:
    pytest.importorskip("reportlab")
    try:
        import fitz  # noqa: F401
    except ImportError:
        pytest.importorskip("pdfplumber")
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.pdfgen import canvas
    import glob
    yazilar = sorted(glob.glob("/usr/share/fonts/truetype/dejavu/DejaVuSans*.ttf")
                     + glob.glob("C:/Windows/Fonts/arial*.ttf"))
    normal = next((y for y in yazilar if y.lower().endswith(("dejavusans.ttf", "arial.ttf"))), None)
    kalin = next((y for y in yazilar if y.lower().endswith(("dejavusans-bold.ttf", "arialbd.ttf"))), normal)
    if not normal:
        pytest.skip("Türkçe yazı tipi yok")
    pdfmetrics.registerFont(TTFont("TN", normal))
    pdfmetrics.registerFont(TTFont("TB", kalin))
    tampon = io.BytesIO()
    c = canvas.Canvas(tampon, pagesize=A4)
    for s in _sayfalar():
        y = 800
        for x in s.satirlar:
            c.setFont("TB" if x.kalin else "TN", x.boyut)
            c.drawString(50, y, x.metin)
            y -= x.boyut + 8
        c.showPage()
    c.save()
    return tampon.getvalue()


# ---------------------------------------------------------------------------- katalog


def test_katalog_adresleri_ve_tohumlar_guvenli():
    kimlikler = [s.kimlik for s in SISTEMLER]
    assert len(kimlikler) == len(set(kimlikler))
    for gerekli in ("EBYS", "MYS", "KBS", "HITAP", "SGK", "YOKSIS", "PBS", "EKAP", "KARIYER", "OSYM", "TOGU"):
        assert sistem(gerekli) is not None
    for s in SISTEMLER:
        if s.adres:
            assert s.adres.startswith("https://")
        for t in s.tohumlar:                       # tohumlar yalnız resmî (beyaz liste) alanlarda
            assert beyaz_liste.kilavuz_izinli_mi(t), t
            assert adres_izinli(t, s, tohum=True), t
        for d in s.dosya_tohumlari:                # bilinen dosyalar: resmî site ya da kamu kurumu kopyası
            assert d.lower().endswith((".pdf", ".docx", ".doc")) and adres_izinli(d, s), d


def test_sistem_bul_ve_kullanim_sorusu():
    assert sistem_bul("ebys.gop.edu.tr Ana Sayfa Evrak Yaz Kurum İçi Gidecek Evrak")[0][0].kimlik == "EBYS"
    assert sistem_bul("Hizmet Takip Programı — Hizmet Cetveli")[0][0].kimlik == "HITAP"
    assert sistem_bul("mysv2.hmb.gov.tr Ödeme Emri Belgesi")[0][0].kimlik == "MYS"
    assert not sistem_bul("kbsx tablosu")          # kısa kısaltma yalnız bütün sözcük olarak sayılır
    s, kalip = kullanim_sorusu_mu("KBS'de ek ders bordrosu nasıl hazırlanır?")
    assert s.kimlik == "KBS" and kalip
    s, kalip = kullanim_sorusu_mu("Aylıksız izin süresi ne kadardır?")
    assert s is None


# ---------------------------------------------------------------------------- ayrıştırma


def test_bolumlere_ayirma_basliklar_adimlar_etiketler_yollar():
    bolumler = bolumlere_ayir(_sayfalar())
    basliklar = [b.baslik for b in bolumler]
    assert basliklar[:3] == ["A. Sisteme Giriş", "B. Ödeme Emri Belgesi Oluşturma", "C. Sık Hatalar"]
    tum = "\n".join(b.metin for b in bolumler)
    assert "Kullanıcı Kılavuzu" not in tum and "Sayfa 3 / 5" not in tum      # üst/alt bilgi atıldı
    assert "........" not in tum                                              # içindekiler atıldı
    oeb = bolumler[1]
    assert oeb.no == "4"
    assert oeb.yollar == ["Harcama Yönetimi > Ödeme Emri Belgesi > Yeni"]
    assert {"Ödeme Türü", "Kaydet", "E-İmzaya Gönder"} <= set(oeb.etiketler)
    assert len(oeb.adimlar) == 4 and oeb.adimlar[1].startswith("“Ödeme Türü”")


def test_pdf_kilavuzu_ayristirilir():
    b = ayristir(_pdf_bayti(), "hys_kilavuz.pdf")
    o = b.ozet()
    assert o["tur"] == "pdf" and o["sayfa"] == 5 and not o["taranmis"]
    assert b.yayimlayan == "Muhasebat Genel Müdürlüğü" and b.tarih == "26/03/2019" and b.surum == "1.2"
    assert any(x.baslik.startswith("B. Ödeme Emri") and x.no == "4" for x in b.bolumler)


def test_html_ve_docx_kilavuz():
    html = ("<html><body><nav>Menü</nav><h2>Kurum Dışı Gidecek Evrak Yaz</h2>"
            "<p>Ana Sayfa >> Kısayollar >> Evrak Yaz menüsü kullanılır.</p>"
            "<ol><li>“Evrakın Gittiği Yer” alanı seçilir.</li><li>E-İmzaya Sun butonuna basılır.</li></ol>"
            "<h2>Sık Sorulan Sorular</h2><p>İmza sırasında “paket özet bilgisi alınamadı” hatası alınırsa ek adındaki "
            "çift tırnak kaldırılır.</p></body></html>").encode()
    b = ayristir(html, "sss.html")
    assert b.tur == "html" and b.bolumler[0].no == "b1"
    assert "Ana Sayfa > Kısayollar > Evrak Yaz" in b.bolumler[0].yollar
    assert "E-İmzaya Sun" in b.bolumler[0].etiketler
    docx = pytest.importorskip("docx")
    belge = docx.Document()
    belge.add_heading("Hizmet Cetveli Girişi", level=1)
    belge.add_paragraph("1. Hizmet Bilgileri sekmesine tıklanır.")
    belge.add_paragraph("2. Kaydet düğmesine basılır ve kayıt listede görüntülenir.")
    tampon = io.BytesIO()
    belge.save(tampon)
    b = ayristir(tampon.getvalue(), "hitap.docx")
    assert b.tur == "docx" and b.bolumler[0].baslik == "Hizmet Cetveli Girişi"
    assert "Kaydet" in b.bolumler[0].etiketler


def test_etiket_yol_ve_cevap_adlari():
    assert "Personel Listesi Yenile" in etiketleri_bul("Açılan ekranda Personel Listesi Yenile butonuna basılır.")
    assert yollari_bul("ilgili harcama biriminin KBS Saymanlık İşlemleri>Saymanlık Memur Maaş İşlemleri ekranından") == [
        "KBS Saymanlık İşlemleri > Saymanlık Memur Maaş İşlemleri"]
    adlar = arayuz_adlari("Personel İşlemleri > Özgeçmiş İşlemleri menüsünden “Kişisel Bilgiler” düğmesine basın.")
    assert {"Personel İşlemleri", "Özgeçmiş İşlemleri", "Kişisel Bilgiler"} <= set(adlar)
    assert arayuz_adlari("KBS'de işlem 'Maaş' menüsünden yapılır.") == []      # kesme işareti tırnak sayılmaz
    assert kilavuz_etiketi("EBYS Sunumu", "12", "Olur Evrakı Yaz") == "EBYS Sunumu, s. 12 (Olur Evrakı Yaz)"
    assert kilavuz_etiketi("SSS", "b3") == "SSS, bölüm 3"


# ---------------------------------------------------------------------------- güvenli toplama


def test_adres_kurallari():
    kbs, hitap = sistem("KBS"), sistem("HITAP")
    assert sistem_alani_mi("https://www.kbs.gov.tr/x") and sistem_alani_mi("https://ebys.gop.edu.tr/")
    assert not sistem_alani_mi("https://ebysyardim.gop.edu.tr/")
    assert not adres_izinli("https://www.kbs.gov.tr/gen/login.htm", kbs)                 # giriş sayfası
    assert not adres_izinli("https://www.kbs.gov.tr/TMYS/uygulama", kbs)                 # sistem sayfası
    assert adres_izinli("https://www.kbs.gov.tr/kilavuz/ekders.pdf", kbs)                # statik belge
    assert adres_izinli("https://hitap.sgk.gov.tr/HitapWeb/dosyalar/kilavuz.pdf", hitap)
    assert not adres_izinli("https://ornek-forum.com/kilavuz.pdf", kbs)                  # beyaz liste dışı
    assert not adres_izinli("https://www.sgk.gov.tr/logout", kbs)
    assert adres_izinli("https://www.osym.gov.tr/kpss-kilavuz", sistem("OSYM"))          # kılavuz için ek alan
    assert not beyaz_liste.izinli_mi("https://www.osym.gov.tr/")                          # genel taramaya girmez


class _Yanit:
    def __init__(self, durum, icerik=b"", basliklar=None, url=""):
        self.status_code, self._icerik, self.headers, self.url = durum, icerik, basliklar or {}, url
        self.text = icerik.decode("utf-8", "ignore")

    def iter_content(self, n):
        for i in range(0, len(self._icerik), n):
            yield self._icerik[i:i + n]


class _Oturum:
    def __init__(self, sayfalar):
        self.sayfalar, self.headers, self.istekler = sayfalar, {}, []

    def get(self, url, headers=None, timeout=None, stream=False):
        self.istekler.append(url)
        if url.endswith("/robots.txt") or url not in self.sayfalar:
            return _Yanit(404, url=url)
        icerik, etag, tur = self.sayfalar[url]
        if headers and headers.get("If-None-Match") == etag:
            return _Yanit(304, url=url)
        return _Yanit(200, icerik, {"ETag": etag, "Content-Type": tur}, url=url)


def test_toplayici_yalniz_guvenli_belgeleri_alir(tmp_path, kutuphane):
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.crawler.indirici import Indirici

    html = ("<html><body>"
            "<a href='/depo/ebys_kullanim_kilavuzu.html'>EBYS Kullanım Kılavuzu</a>"
            "<a href='https://ebys.gop.edu.tr/giris'>EBYS Giriş</a>"
            "<a href='https://ebys.gop.edu.tr/Login.aspx'>Sisteme gir</a>"
            "<a href='/haberler'>Haberler</a>"
            "<a href='https://ornek-forum.com/ebys-kilavuz.pdf'>EBYS kılavuz (forum)</a>"
            "<a href='/depo/parola.html'>EBYS yardım kılavuzu (oturum)</a>"
            "</body></html>").encode()
    kilavuz = ("<html><body><h2>Olur Evrakı Yaz</h2><p>Ana Sayfa >> Kısayollar >> Evrak Yaz >> Olur Evrakı Yaz</p>"
               "<ol><li>“Gönderilen Makam” alanı seçilir.</li><li>E-İmzaya Sun butonuna basılır.</li></ol>"
               "<h2>Kurum Dışı Gelen Evrak</h2><ol><li>Tara ve Ekle butonuna basılır.</li>"
               "<li>“Evrak Tarihi” alanı doldurulur.</li></ol></body></html>").encode()
    parola = b"<html><form><input type='password' name='p'></form><p>EBYS kullanim kilavuzu gizli</p></html>"
    kok = "https://ebysyardim.gop.edu.tr/"
    oturum = _Oturum({kok: (html, "e1", "text/html"),
                      kok + "depo/ebys_kullanim_kilavuzu.html": (kilavuz, "k1", "text/html"),
                      kok + "depo/parola.html": (parola, "p1", "text/html")})
    t = KilavuzToplayici(kutuphane, BelgeDeposu(tmp_path / "depo"), Indirici(0, oturum=oturum))
    rapor = t.topla(["EBYS"])
    istenen = {u for u in oturum.istekler if not u.endswith("robots.txt")}
    assert not any(urlparse(u).hostname == "ebys.gop.edu.tr" for u in istenen)          # sisteme hiç gidilmedi
    assert not any("ornek-forum" in u for u in istenen)
    assert rapor.yeni == 1, rapor.belgeler
    kilavuzlar = kutuphane.belgeleri_listele("KLV:EBYS:")
    assert len(kilavuzlar) == 1 and kilavuzlar[0]["bolum"] >= 2
    assert not kutuphane.ara("gizli", turler=("kilavuz",))                               # parolalı sayfa saklanmadı
    # ikinci tur: değişmeyen kılavuz yeniden işlenmez
    rapor2 = t.topla(["EBYS"])
    assert rapor2.yeni == 0 and rapor2.guncellenen == 0


# ---------------------------------------------------------------------------- rehber, ekran, cevap


def _rehber(kutuphane, tmp_path):
    from akil_hocasi.crawler.depo import BelgeDeposu
    r = SistemRehberi(kutuphane, BelgeDeposu(tmp_path / "depo"))
    html = ("<html><body><h1>Harcama Yönetim Sistemi Kılavuzu</h1>"
            "<h2>Ödeme Emri Belgesi Oluşturma</h2><p>Harcama Yönetimi > Ödeme Emri Belgesi > Yeni menüsü açılır.</p>"
            "<ol><li>“Ödeme Türü” alanından tür seçilir.</li><li>Kaydet butonuna basılır.</li>"
            "<li>E-İmzaya Gönder düğmesine tıklanır.</li></ol>"
            "<h2>Sık Karşılaşılan Hatalar</h2><p>“Kullanıcının bu birimde yetkisi bulunmamaktadır” uyarısı alınırsa "
            "Harcama Birimi Kimlik Yöneticisine başvurularak MYSV2 rolü tanımlatılır.</p></body></html>").encode()
    sonuc = r.toplayici().dosya_ekle(html, "hys_kilavuz.html")
    assert sonuc["sonuc"] == "yeni" and sonuc["sistem"] == "MYS"
    return r


def test_rehber_arama_sik_islemler(kutuphane, tmp_path):
    r = _rehber(kutuphane, tmp_path)
    bolumler = r.ara("MYS'de ödeme emri belgesi nasıl oluşturulur?")
    assert bolumler and bolumler[0].baslik == "Ödeme Emri Belgesi Oluşturma"
    assert bolumler[0].etiket.endswith("bölüm 1 (Ödeme Emri Belgesi Oluşturma)")
    assert any(i["baslik"] == "Ödeme Emri Belgesi Oluşturma" for i in r.sik_islemler("MYS"))
    d = {x["kimlik"]: x for x in r.sistemler()}
    assert d["MYS"]["kilavuz"] == 1 and d["EBYS"]["kilavuz"] == 0
    assert not kutuphane.ara("ödeme emri", turler=("kanun",))                            # tür süzgeci


def test_ekran_tanima_maskeler_ve_bolum_bulur(kutuphane, tmp_path):
    r = _rehber(kutuphane, tmp_path)
    ocr = ("https://mysv2.hmb.gov.tr/harcama\nHarcama Yönetim Sistemi\nÖdeme Emri Belgesi\nTC Kimlik: 12345678950\n"
           "Kullanıcının bu birimde yetkisi bulunmamaktadır\nKaydet")
    a = r.ekran(ocr)
    assert a.sistem.kimlik == "MYS" and "mysv2.hmb.gov.tr" in a.adresler
    assert "12345678950" not in a.metin
    assert a.hatalar == ["Kullanıcının bu birimde yetkisi bulunmamaktadır"]
    assert a.bolumler and a.bolumler[0].baslik == "Sık Karşılaşılan Hatalar"
    assert "yetkisi bulunmamaktadır" in a.soru_onerisi() and a.soru_onerisi().startswith("MYS ekranında")
    bos = ekrani_coz("Merhaba dünya")
    assert not bos.tanindi and bos.soru_onerisi() == "Ekranda takıldım. Sonraki adım nedir?"


def test_dogrulama_kilavuzda_olmayan_dugmeyi_cikarir(kutuphane, tmp_path):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.modeller import Cevap, Cumle, Kaynak
    r = _rehber(kutuphane, tmp_path)
    p = r.ara("ödeme emri belgesi oluşturma", "MYS")[0]
    c = Cevap(soru="MYS'de ÖEB nasıl oluşturulur?", kaynaklar=[Kaynak("K1", p)])
    c.kisa_cevap = [Cumle("Harcama Yönetimi > Ödeme Emri Belgesi > Yeni menüsünden işlem başlatılır.", ["K1"])]
    c.adimlar = [Cumle("“Ödeme Türü” alanından tür seçilir ve “Kaydet” butonuna basılır.", ["K1"], "adim"),
                 Cumle("“Onayla” düğmesine basılır.", ["K1"], "adim"),                             # kılavuzda yok
                 Cumle("Harcama Yönetimi > Onay İşlemleri menüsü açılır.", ["K1"], "adim")]        # yol uydurma
    DogrulamaMotoru(kutuphane, beyaz_liste.BIRINCIL).dogrula(c)
    kalan = [x.metin for x in c.adimlar]
    assert kalan == ["“Ödeme Türü” alanından tür seçilir ve “Kaydet” butonuna basılır."]
    assert c.kisa_cevap and sum(u.test == "Arayüz" for u in c.uyarilar) == 2


def test_hat_kullanim_sorusunda_kilavuzu_kaynak_yapar(kutuphane, tmp_path):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import KILAVUZ_EKI, CevapHatti, sentez_gorevi
    r = _rehber(kutuphane, tmp_path)
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, beyaz_liste.BIRINCIL), rehber=r)
    c = hat.cevapla("MYS'de ödeme emri belgesi nasıl oluşturulur?", kayit=False)
    assert any(k.pasaj.belge_turu == "kilavuz_yerel" for k in c.kaynaklar)
    assert sentez_gorevi(c.kaynaklar).endswith(KILAVUZ_EKI)
    # mevzuat sorusunda kılavuz öne alınmaz
    c2 = hat.cevapla("Aylıksız izin ne kadar verilebilir?", kayit=False)
    assert c2.kaynaklar and c2.kaynaklar[0].pasaj.belge_turu != "kilavuz_yerel"


def test_kilavuz_sorulari_ve_veri_seti_kaydi(kutuphane, tmp_path):
    from akil_hocasi.library.db import Kutuphane
    from akil_hocasi.rehber import kilavuz_kaydi_yukle, kilavuz_sorulari
    _rehber(kutuphane, tmp_path)
    sorular = kilavuz_sorulari(kutuphane)
    turler = {s["tur"] for s in sorular}
    assert turler == {"kilavuz_islem", "kilavuz_hata"}
    islem = next(s for s in sorular if s["tur"] == "kilavuz_islem")
    assert "“Ödeme Emri Belgesi Oluşturma”" in islem["soru"] and islem["dayanak"][0].endswith("/b1")
    hata = next(s for s in sorular if s["tur"] == "kilavuz_hata")
    assert hata["soru"].startswith("MYS ekranında “Kullanıcının bu birimde yetkisi bulunmamaktadır” uyarısı")
    # kilavuz_topla çıktısı (bölümlü kayıt) başka kütüphaneye aynı bölümlerle yüklenir
    belge = kutuphane.belgeleri_listele("KLV:MYS:")[0]
    kayit = {"kimlik": "KLV:MYS:abc123", "sistem": "MYS", "baslik": belge["baslik"],
             "url": "https://muhasebat.hmb.gov.tr/kilavuz.pdf", "tarih": "", "surum": "",
             "bolumler": [{"no": p.madde_no, "baslik": p.baslik, "metin": p.metin}
                          for p in kutuphane.belge_maddeleri(belge["kimlik"])]}
    k2 = Kutuphane(tmp_path / "k2.db")
    assert kilavuz_kaydi_yukle(k2, kayit) == "yeni" and kilavuz_kaydi_yukle(k2, kayit) == "ayni"
    assert [x["soru"] for x in kilavuz_sorulari(k2)] == [x["soru"] for x in sorular]
    k2.kapat()


def test_toplayici_yardimcilari():
    from akil_hocasi.crawler.indirici import _eski_tls_hatasi
    from akil_hocasi.rehber.kilavuz import KilavuzBelgesi, KilavuzBolumu
    from akil_hocasi.rehber.toplayici import KilavuzToplayici, _baslik_sec, _surum_anahtari, kanonik
    assert kanonik("https://ebysyardim.gop.edu.tr:443/a/b.pdf#s2") == "https://ebysyardim.gop.edu.tr/a/b.pdf"
    eski = _surum_anahtari("KPSS-2015/1 TERCİH KILAVUZU", "https://x/2015/KPSS/kilavuz.pdf")
    yeni = _surum_anahtari("KPSS-2026/1 TERCİH KILAVUZU", "https://x/2026/KPSS/kilavuz.pdf")
    assert eski[0] == yeni[0] and yeni[1] > eski[1]
    belge = KilavuzBelgesi("EBYS Eğitim Sunumu", "pdf", 3, [])
    assert _baslik_sec("buradan indiriniz.", belge) == "EBYS Eğitim Sunumu"
    assert _baslik_sec("19 ÇARŞAMBA 19 AĞUSTOS 2026 ÇARŞAMBA Office 365 Kılavuzu", belge) == "Office 365 Kılavuzu"
    ilan = KilavuzBelgesi("4/B Sözleşmeli Personel Alım İlanı", "pdf", 2,
                          [KilavuzBolumu("1", "Genel şartlar", 1, 1, "x" * 300,
                                         adimlar=["Türk vatandaşı olmak,", "Kamu haklarından mahrum olmamak,"])])
    assert not KilavuzToplayici._kilavuz_mu(ilan, "2025-2 Sözleşmeli Personel Alım İlanı")
    assert _eski_tls_hatasi(Exception("[SSL: SSLV3_ALERT_HANDSHAKE_FAILURE] ssl/tls alert handshake failure"))
    assert not _eski_tls_hatasi(Exception("Name or service not known"))


def test_html_site_kalintilari_atilir():
    html = ("<html><head><title>Kilit Çözme Yardım | Kamu SM</title></head><body>"
            "<div class='modal'>KAPAT [X] Yeni sertifika hiyerarşisi duyurusu</div>"
            "<div id='main-menu'><a href='/1'>Hakkımızda</a></div>"
            "<ul><li><a href='/a'>Ürünler</a></li><li><a href='/b'>Yardım</a></li><li><a href='/c'>İletişim</a></li>"
            "<li><a href='/d'>Duyurular</a></li></ul>"
            "<div class='icerik'><h2>PIN Kilidini Çözme</h2><ol><li>Online İşlemler sayfasında “Giriş” düğmesine "
            "basılır.</li><li>PIN Oluşturma/Kilit Çözme menüsünden kart seçilir.</li></ol></div></body></html>").encode()
    b = ayristir(html, "kilit.html")
    assert b.baslik == "Kilit Çözme Yardım"
    tum = b.metin
    assert "KAPAT" not in tum and "Hakkımızda" not in tum and "Ürünler" not in tum
    assert "PIN Kilidini Çözme" in tum and "Giriş" in b.bolumler[0].etiketler


def _docx(*paragraflar) -> bytes:
    docx = pytest.importorskip("docx")
    belge = docx.Document()
    for stil, metin in paragraflar:
        if stil == "b":
            belge.add_heading(metin, level=1)
        else:
            belge.add_paragraph(metin)
    tampon = io.BytesIO()
    belge.save(tampon)
    return tampon.getvalue()


def test_kamu_kopyasi_yayimlayan_dogrulanir_ve_ortak_kalinti_ayiklanir(tmp_path, kutuphane, monkeypatch):
    from akil_hocasi.crawler.depo import BelgeDeposu
    from akil_hocasi.crawler.indirici import Indirici
    from akil_hocasi.rehber import sistemler as sm

    assert beyaz_liste.kamu_kopyasi_mi("https://strateji.ornek.edu.tr/a/hys.pdf")
    assert not beyaz_liste.kamu_kopyasi_mi("https://strateji.ornek.edu.tr/a/sayfa.html")
    assert not beyaz_liste.kamu_kopyasi_mi("https://ornek.com.tr/hys.pdf")
    dogru = _docx(("p", "T.C. Hazine ve Maliye Bakanlığı Muhasebat Genel Müdürlüğü"),
                  ("b", "Emanet İşlemleri Uygulama Kılavuzu"),
                  ("p", "Harcama Yönetim Sistemi > Emanet İşlemleri > Emanet Görüntüleme menüsü açılır."),
                  ("p", "1. Sorgula butonuna basılır."), ("p", "2. “İşlem Fişi Oluştur” düğmesine tıklanır."))
    yabanci = _docx(("b", "Birim Yazılım Notları"), ("p", "1. Raporlar butonuna basılır."),
                    ("p", "2. Listele düğmesine tıklanır."), ("p", "3. Kaydet butonuna basılır."))
    sayfa_ortak = "<h2>Dikkat</h2><p>Chrome ile Java eklentisi sorunu yaşayabilirsiniz, Firefox kullanın.</p>"
    s1 = ("<html><body><h1>PIN Kilit Çözme</h1>" + sayfa_ortak + "<h2>PIN Kilit Çözme Adımları</h2><ol>"
          "<li>Online İşlemler sayfasında “Giriş” düğmesine basılır.</li><li>Kilit Çözme menüsü seçilir.</li>"
          "<li>Yeni PIN alanına şifre yazılır.</li></ol></body></html>").encode()
    s2 = ("<html><body><h1>Sertifika Askıya Alma</h1>" + sayfa_ortak + "<h2>Askıya Alma Adımları</h2><ol>"
          "<li>Bireysel İşlemler menüsüne tıklanır.</li><li>Askıya Al butonuna basılır.</li>"
          "<li>Onay ekranında Evet seçilir.</li></ol></body></html>").encode()
    kok = "https://kamusm.bilgem.tubitak.gov.tr/"
    liste = (f"<html><body><a href='{kok}yardim/pin.html'>PIN kilit çözme yardım kılavuzu</a>"
             f"<a href='{kok}yardim/aski.html'>Askıya alma yardım kılavuzu</a></body></html>").encode()
    oturum = _Oturum({
        "https://strateji.ornek.edu.tr/emanet.docx": (dogru, "d1", "application/x"),
        "https://bim.ornek.edu.tr/notlar.docx": (yabanci, "d2", "application/x"),
        kok: (liste, "l1", "text/html"), kok + "yardim/pin.html": (s1, "s1", "text/html"),
        kok + "yardim/aski.html": (s2, "s2", "text/html")})
    mys = sm.sistem("MYS")
    eimza = sm.sistem("EIMZA")
    yeni_mys = sm.Sistem(**{**mys.__dict__, "tohumlar": (), "dosya_tohumlari": (
        "https://strateji.ornek.edu.tr/emanet.docx", "https://bim.ornek.edu.tr/notlar.docx")})
    yeni_eimza = sm.Sistem(**{**eimza.__dict__, "tohumlar": (kok,), "dosya_tohumlari": ()})
    katalog = tuple(yeni_mys if s.kimlik == "MYS" else yeni_eimza if s.kimlik == "EIMZA" else s for s in sm.SISTEMLER)
    from akil_hocasi.rehber import toplayici as tp
    monkeypatch.setattr(sm, "SISTEMLER", katalog)
    monkeypatch.setattr(sm, "_SOZLUK", {s.kimlik: s for s in katalog})
    monkeypatch.setattr(tp, "SISTEMLER", katalog)
    t = KilavuzToplayici(kutuphane, BelgeDeposu(tmp_path / "depo"), Indirici(0, oturum=oturum))
    rapor = t.topla(["MYS", "EIMZA"])
    assert rapor.sistemler["MYS"].get("yayimlayan_dogrulanamadi") == 1
    mys_k = kutuphane.belgeleri_listele("KLV:MYS:")
    assert len(mys_k) == 1 and mys_k[0]["kaynak_turu"].startswith("Kullanım kılavuzu (kamu kurumu")
    eimza_k = kutuphane.belgeleri_listele("KLV:EIMZA:")
    assert len(eimza_k) == 2
    for k in eimza_k:                                     # iki sayfada da olan "Dikkat" kutusu atıldı
        assert all(p.baslik != "Dikkat" for p in kutuphane.belge_maddeleri(k["kimlik"]))


def test_gorev_basligi_temizligi():
    from akil_hocasi.rehber import gorev_basligi
    assert gorev_basligi("C. Ödeme Emri Belgesi Oluşturma") == "Ödeme Emri Belgesi Oluşturma"
    assert gorev_basligi("5)DMO Katalog Alımı Kapsamında Kredi Mahsup İşlemleri").startswith("DMO Katalog")
    assert gorev_basligi("E-İmza İşlemleri — E-İmza İşlemleri") == "E-İmza İşlemleri"
    assert gorev_basligi("Kurum İçi Gidecek Evrak Yaz — NOT") == "Kurum İçi Gidecek Evrak Yaz"
    assert gorev_basligi("gün içinde de düzenlenmemesi veyahut HİTAP özlük bilgisinin girilmesi") == ""
    assert gorev_basligi("Ocak 2026 maaş dönemine ait maaş hesaplaması eski katsayı üzerinden hesaplanan") == ""


def test_baslik_eslesen_kilavuz_bolumu_sabitlenir(kutuphane, tmp_path):
    """Başlığı soruda birebir geçen bölüm (sınavda kılavuz sorusu böyle kurulur, kullanıcı da menü adını yazar)
    FTS sırası ne olursa olsun modele sunulan kaynakların başına gelir."""
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    r = _rehber(kutuphane, tmp_path)
    b = r.baslik_eslesenleri("MYS ekranında “Ödeme Emri Belgesi Oluşturma” işlemini nasıl tamamlarım?", "MYS")
    assert [p.baslik for p in b] == ["Ödeme Emri Belgesi Oluşturma"]
    assert not r.baslik_eslesenleri("MYS'de ödeme emri nasıl?", "MYS")              # başlığın tamamı geçmeli
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, beyaz_liste.BIRINCIL), rehber=r)
    c = hat.cevapla("MYS'de “Ödeme Emri Belgesi Oluşturma” işlemini adım adım nasıl yaparım?", kayit=False)
    assert c.tarama["sabit"] and c.tarama["sunulan"][0] == f"{b[0].belge_kimlik}/{b[0].madde_no}"


def test_ayni_baslik_iki_sayfadaysa_adimli_bolum_once(kutuphane, tmp_path):
    """PDF kılavuzda başlık bir sayfada (yalnız ekran resmi), adımlar sonraki sayfada kalabilir: adımları içeren
    bölüm önce gelir (sınav sorusu da onu dayanak alır)."""
    from akil_hocasi.rehber import kilavuz_kaydi_yukle, kilavuz_sorulari
    adimlar = "1- Evrak menüsü açılır.\n2- İzin Talep seçilir.\n3- Kaydet butonuna basılır."
    kayit = {"kimlik": "KLV:EBYS:abc999", "sistem": "EBYS", "baslik": "EBYS Kullanım Kılavuzu",
             "url": "https://ebys.gop.edu.tr/kilavuz.pdf", "tarih": "", "surum": "",
             "bolumler": [{"no": "30", "baslik": "İzin Talep Evrakı Oluşturma", "metin": "Şekil 12"},
                          {"no": "31", "baslik": "İzin Talep Evrakı Oluşturma", "metin": adimlar},
                          {"no": "32", "baslik": "Evrak Arama", "metin": adimlar}]}
    assert kilavuz_kaydi_yukle(kutuphane, kayit) == "yeni"
    r = SistemRehberi(kutuphane)
    b = r.baslik_eslesenleri("EBYS üzerinde “İzin Talep Evrakı Oluşturma” işlemini adım adım nasıl yaparım?", "EBYS")
    assert [p.madde_no for p in b] == ["31", "30"]
    soru = next(s for s in kilavuz_sorulari(kutuphane) if "İzin Talep" in s["soru"])
    assert soru["dayanak"] == ["KLV:EBYS:abc999/31"]


def test_tirnakli_menu_adi_ve_baska_sistemin_kilavuzu(kutuphane, tmp_path):
    """Tırnaklı tek sözcüklü menü adı eşleşir; soruda anılan sistemin kılavuzunda yoksa diğer kılavuzlara bakılır
    ("KBS Taşınır (TKYS)" diye sorulan bölüm TKYS kılavuzunda)."""
    from akil_hocasi.rehber import kilavuz_kaydi_yukle
    adimlar = "1- Menü açılır.\n2- Seçim yapılır.\n3- Kaydet butonuna basılır."
    for kimlik, sis, bolumler in (
            ("KLV:TKYS:t1", "TKYS", [("5", "Onaylama İşlemleri"), ("6", "Tanımlar")]),
            ("KLV:MYS:m1", "MYS", [("2", "Tanımlar"), ("3", "Giriş")])):
        kilavuz_kaydi_yukle(kutuphane, {
            "kimlik": kimlik, "sistem": sis, "baslik": f"{sis} Kılavuzu", "url": "https://x.gov.tr/k.pdf",
            "tarih": "", "surum": "", "bolumler": [{"no": n, "baslik": b, "metin": adimlar} for n, b in bolumler]})
    r = SistemRehberi(kutuphane)
    assert [p.belge_kimlik + "/" + p.madde_no for p in r.baslik_eslesenleri(
        "KBS Taşınır (TKYS) ekranında “Onaylama İşlemleri” işlemini nasıl tamamlarım?", "KBS")] == ["KLV:TKYS:t1/5"]
    assert [p.belge_kimlik + "/" + p.madde_no for p in r.baslik_eslesenleri(
        "“Tanımlar” işlemi için MYS içinde hangi menüden başlamalıyım?", "MYS")] == ["KLV:MYS:m1/2"]
    assert r.baslik_eslesenleri("MYS tanımlar ekranı nerede?", "MYS") == []      # tırnaksız tek sözcük eşleşmez


def test_personelin_ekran_sorularinda_sistem_taninir():
    """Soruda kısaltmasıyla anılan sistem (MYS, UİS...) tanınır; ilk anılan sistem esastır."""
    import json
    from pathlib import Path
    sorular = [x for x in json.loads((Path(__file__).parents[1] / "kaggle" / "kullanici_sorulari.json")
                                     .read_text("utf-8")) if x.get("sistem")]
    dogru = sum(getattr(kullanim_sorusu_mu(x["soru"])[0], "kimlik", "") == x["sistem"] for x in sorular)
    assert len(sorular) > 60 and dogru >= len(sorular) - 2
    assert kullanim_sorusu_mu("MYS'de ödenek blokesi nasıl kaldırılır?")[0].kimlik == "MYS"
    assert kullanim_sorusu_mu("TKYS'de MYS'den çekilen fatura nasıl düzeltilir?")[0].kimlik == "TKYS"
    assert kullanim_sorusu_mu("UİS'te not girişi nasıl açılır?")[0].kimlik == "TOGU"
