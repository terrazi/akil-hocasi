import json

from akil_hocasi.library.ayristirici import atiflari_bul, maddelere_bol
from akil_hocasi.library.sozluk import birim_oner, genislet
from conftest import ORNEK_KANUN


def test_maddelere_bolme():
    parcalar = maddelere_bol(ORNEK_KANUN)
    nolar = [p.madde_no for p in parcalar]
    assert nolar == ["Giriş", "1", "2", "3", "Ek 1", "Geçici 1"]
    md2 = parcalar[2]
    assert md2.baslik == "Aylıksız izin"
    assert "657/108" in md2.atiflar
    assert "Yıllık izin" not in md2.metin            # kenar başlığı sonraki maddeye taşındı
    assert parcalar[3].baslik == "Yıllık izin"
    assert parcalar[4].mulga
    assert "./2" in parcalar[5].atiflar


def test_atif_bulma():
    assert atiflari_bul("2547 sayılı Kanunun 39 uncu maddesi uyarınca") == ["2547/39"]
    assert atiflari_bul("bu Kanunun 64 üncü maddesinde") == ["./64"]


def test_sozluk():
    assert "aylıksız izin" in genislet("Ücretsiz izin nasıl alınır?")
    assert birim_oner("harcırah ödemesi") == "Strateji Geliştirme Daire Başkanlığı"
    assert birim_oner("aylıksız izin dönüşü") == "Personel Daire Başkanlığı"


def test_arama_esanlamli_ve_turkce_karakter(kutuphane):
    sonuc = kutuphane.ara("ücretsiz izin süresi", ek_terimler=genislet("ücretsiz izin"))
    assert sonuc and sonuc[0].madde_no == "2"
    assert kutuphane.ara("AYLIKSIZ IZIN")[0].madde_no == "2"       # büyük harf, noktasız yazım
    assert kutuphane.ara("yillik izin suresi")[0].madde_no == "3"


def test_surumleme_ve_tarihli_madde(kutuphane):
    ilk = kutuphane.madde_getir("9999", "2")
    assert "6 ay" in ilk.metin and ilk.yururlukte
    yeni = ORNEK_KANUN.replace("en fazla 6 ay", "en fazla 12 ay")
    assert kutuphane.belge_kaydet(tur="kanun", kimlik="9999", baslik="9999 sayılı Örnek Personel Kanunu",
                                  metin=yeni, sha256="a2", kaynak_url="https://www.mevzuat.gov.tr/ornek/9999") == "guncellendi"
    assert kutuphane.belge_kaydet(tur="kanun", kimlik="9999", baslik="x", metin=yeni, sha256="a2") == "ayni"
    guncel = kutuphane.madde_getir("9999", "2")
    assert "12 ay" in guncel.metin
    eski = kutuphane.madde_getir("9999", "2", tarih=ilk.son_kontrol)
    assert eski is not None and "6 ay" in eski.metin and not eski.yururlukte
    # Aramada yalnızca güncel sürüm döner
    assert all("6 ay" not in p.metin for p in kutuphane.ara("aylıksız izin"))


def test_bagimli_kart_ve_soru_cevap_isaretlenir(kutuphane):
    kutuphane.kart_kaydet("KART-IZIN", "Aylıksız izin", {"adimlar": []}, ["9999/2"], onaylayan="Uzman")
    kutuphane.soru_cevap_kaydet("Aylıksız izin kaç ay?", "Kısa cevap", ["9999/2"], [])
    kutuphane.belge_kaydet(tur="kanun", kimlik="9999", baslik="9999 sayılı Örnek Personel Kanunu",
                           metin=ORNEK_KANUN + "\nMADDE 4 – (1) Yeni madde.", sha256="a3")
    kart = kutuphane.db.execute("SELECT durum FROM islem_kartlari").fetchone()
    sc = kutuphane.db.execute("SELECT durum FROM soru_cevap").fetchone()
    assert kart["durum"] == "inceleme_bekliyor"
    assert sc["durum"] == "yeniden_dogrulanacak"
    turler = [r["tur"] for r in kutuphane.son_degisiklikler()]
    assert "inceleme" in turler and "guncellendi" in turler


def test_atif_zinciri(kutuphane):
    p = kutuphane.madde_getir("TOGÜ.USE.999", "1")
    assert "657/108" in p.atiflar
    # Geçici 1, aynı belgenin 2. maddesine atıf yapar → md. 2'nin geri atıflarında görünür
    md2 = kutuphane.madde_getir("9999", "2")
    zincir = kutuphane.atif_zinciri(md2)
    assert any(z.madde_no == "Geçici 1" for z in zincir)


def test_takip_ve_istatistik(kutuphane):
    sid = kutuphane.takibe_al("Mevzuatta olmayan bir durum?")
    assert kutuphane.takibe_al("Mevzuatta olmayan bir durum?") == sid
    ist = kutuphane.istatistik()
    assert ist["belge"] == 2 and ist["takip"] == 1 and ist["madde"] >= 6
    json.dumps(ist)


def test_mulga_yalniz_butunuyle_kaldirilan_madde(tmp_path):
    from akil_hocasi.library.ayristirici import madde_mulga
    from akil_hocasi.library.db import Kutuphane
    assert madde_mulga("Madde 24 – (Mülga: 23/12/1972 - KHK-2/5 md.)")
    assert madde_mulga("Madde 24 – (1) (Değişik: 1/1/1980 - 5/1 md.) (Mülga: 23/12/1990 - 6/5 md.) \nBÖLÜM: 4\nGenel hükümler")
    canli = ("Madde 22 – (Mülga: 23/12/1972 - KHK-2/5 md.; Yeniden düzenleme: 12/6/1997 - 4275/1 md.) Devlet memurları "
             "sendikalar kurabilir ve bunlara üye olabilirler.")
    assert not madde_mulga(canli)
    assert not madde_mulga("Madde 23 – (Mülga birinci fıkra: 1/1/2010 - 5/3 md.) Memur, amirine yazılı başvurur.")
    assert not madde_mulga("Madde 25 – (Değişik: 1/1/1980 - 5/1 md.) a) (Mülga: 1/1/1990 - 6/1 md.) b) Memur başvurur.")
    yol = tmp_path / "k.db"                          # eski kütüphane açılışta bir kez onarılır
    k = Kutuphane(yol)
    k.belge_kaydet(tur="kanun", kimlik="657", baslik="DMK", metin=canli, sha256="a")
    k.db.execute("UPDATE maddeler SET mulga=1")
    k.db.execute("PRAGMA user_version=0")
    k.db.commit()
    k.kapat()
    assert not Kutuphane(yol).madde_getir("657", "22").mulga


def test_konu_rehberi_maddeyi_metniyle_dogrular(tmp_path):
    from akil_hocasi.library.db import Kutuphane
    from akil_hocasi.library.konu_rehberi import KONULAR, hukumler, konular
    assert len({k.ad for k in KONULAR}) == len(KONULAR) > 60
    assert konular("Babalık izni kaç gün?")[0].ad == "Mazeret izni"
    k = Kutuphane(tmp_path / "k.db")
    metin = ("Mazeret izni\nMadde 104 – Memura eşinin doğum yapması hâlinde on gün babalık izni verilir.\n"
             "Hastalık\nMadde 105 – Bu madde bütünüyle başka bir konuyu düzenler.\n")
    k.belge_kaydet(tur="kanun", kimlik="657", baslik="657", metin=metin, sha256="a")
    assert [p.madde_no for _, p in hukumler("Babalık izni kaç gün?", k)] == ["104"]
    assert hukumler("Refakat izni kaç aydır?", k) == []            # madde metni konuyu taşımıyor: eşleme kullanılmaz


def test_sayistay_karari_ayristirilir():
    from akil_hocasi.crawler.kararlar import karar_adresi, karar_ayristir, topla
    html = ("<html><body><nav>Menü</nav><ul><li><b>Kamu İdaresi Türü</b>: Yüksek Öğretim Kurumları</li><li><b>Yılı</b>: 2019</li>"
            "<li><b>Tutanak No</b>: 41818</li><li><b>Tutanak Tarihi</b>: 26.4.2016</li><li><b>Kararın Konusu</b>: Personel Mevzuatı</li>"
            "</ul><p>Ek ders ücreti ödenmesi hk.</p><p>2914 sayılı Yükseköğretim Personel Kanununun 11 inci maddesinde "
            + "ek ders ücreti düzenlenmiştir. " * 15 + "</p></body></html>")
    k = karar_ayristir(html, karar_adresi("tkk", 7))
    assert k.yuksekogretim and k.tarih == "26.4.2016" and k.dayanaklar == ["2914/11"] and k.konu.startswith("Ek ders")
    yeni = ("<h2>Daire Karar Detayı</h2><b>Daire</b><p>6</p><b>Karar Tarihi</b><p>22.05.2025</p><b>Karar No</b><p>981</p>"
            "<b>Kamu İdaresi Türü</b><p>Yüksek Öğretim Kurumları</p><b>Konu</b><p>Personel Mevzuatı ile İlgili Kararlar</p>"
            "<b>KARAR</b><p>Geliştirme ödeneği</p><p>" + "2914 sayılı Kanunun 14’üncü maddesi uygulanır. " * 12 + "</p>")
    y = karar_ayristir(yeni, karar_adresi("dk", 40144))
    assert y.yuksekogretim and y.tarih == "22.05.2025" and y.konu == "Geliştirme ödeneği" and y.dayanaklar == ["2914/14"]
    temyiz = ("<title>Temyiz Karar Detayı</title><ul><li>Daire Kararları</li></ul><ol><li>Temyiz Karar Detayı</li></ol><a>Daire Kararı</a>"
              "<b>Kamu İdaresi</b><p>Yüksek Öğretim Kurumları</p><b>Yılı</b><p>2016</p><b>Tutanak No</b><p>49728</p>"
              "<b>Tutanak Tarihi</b><p>16.06.2021</p><b>Konu</b><p>Personel Mevzuatı ile İlgili Kararlar</p><b>KARAR</b>"
              "<p>Konu: Geliştirme ödeneği ödenmesi:</p><p>" + "Yılı içinde ödenen tutar hakkında karar verildi. " * 12 + "</p>")
    t = karar_ayristir(temyiz, karar_adresi("tkk", 23347))
    assert t.yuksekogretim and t.kimlik == "SAY:TKK:49728:23347" and t.konu.startswith("Geliştirme ödeneği")
    assert t.tarih == "16.06.2021"
    assert karar_ayristir("<p>Kayıt bulunamadı</p>", karar_adresi("tkk", 8)) is None

    class Kapali:
        n = 0

        def getir(self, url):
            self.n += 1
            return type("S", (), {"basarili": False, "hata": "zaman aşımı"})()
    i = Kapali()
    assert topla(i, "tkk", range(100))[0] == [] and i.n == 5       # yanıt vermeyen site zorlanmaz


def test_sayistay_karari_cevaba_ayri_bolum_olarak_eklenir(tmp_path):
    from akil_hocasi.answer.kararlar import KararDizini, dizin_yaz, karar_ekle
    def k(no, konu, hukum, tarih="01.02.2020", kurul="TKK"):
        return {"kimlik": f"SAY:{kurul}:{no}:{no}", "kurul": "Sayıştay Temyiz Kurulu", "tarih": tarih, "konu": konu,
                "url": f"https://www.sayistay.gov.tr/KararlarTemyiz/Detay/{no}/", "metin": konu + "\n" + "Gerekçe. " * 60,
                "dayanaklar": [hukum, "6085/55", "5018/71"]}
    kararlar = [k(1, "Başka kurumda görevlendirilen öğretim elemanlarına geliştirme ödeneği ödenmesi", "2914/14"),
                k(2, "Kantin taşınmazının kiraya verilmesinde gecikme cezası alınmaması", "2886/62"),
                k(3, "Dosya kapsamındaki bilgi ve belgelerin incelenmesi sonucunda;", "4734/22"),
                *[k(n, f"Yapım işinde imalat {n} için fazla hakediş", "4735/24") for n in range(10, 40)]]
    yol = tmp_path / "s.jsonl.gz"
    assert dizin_yaz(kararlar, yol) == len(kararlar)
    d = KararDizini(yol)
    s = karar_ekle({"duz_metin": "Cevap"}, "Başka üniversitede görevlendirilen hocanın geliştirme ödeneği kesilir mi?", ["2914/14"], d)
    assert [x["kimlik"] for x in s["kararlar"]] == ["SAY:TKK:1:1"] and s["kararlar"][0]["hukum"] == ["2914/14"]
    assert "dayanak değildir" in s["duz_metin"]
    assert "kararlar" not in karar_ekle({}, "Babalık izni kaç gündür?", ["657/104"], d)
    assert karar_ekle({}, "geliştirme ödeneği", [], KararDizini(tmp_path / "yok.gz")) == {}
