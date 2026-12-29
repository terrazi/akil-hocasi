from akil_hocasi.answer.dogrulama import DogrulamaMotoru
from akil_hocasi.answer.hat import CevapHatti
from akil_hocasi.answer.modeller import Cevap, Cumle, Durum, Kaynak
from akil_hocasi.crawler.beyaz_liste import BIRINCIL


def _cevap(kutuphane, *cumleler):
    p = kutuphane.madde_getir("9999", "2")
    c = Cevap(soru="Aylıksız izin ne kadar?", kaynaklar=[Kaynak("K1", p)])
    c.kisa_cevap = list(cumleler)
    return c


def test_dogrulama_testleri(kutuphane):
    motor = DogrulamaMotoru(kutuphane, BIRINCIL)
    c = _cevap(
        kutuphane,
        Cumle("Memura en fazla 6 ay aylıksız izin verilebilir.", ["K1"]),                 # geçer
        Cumle("“Memura isteği üzerine en fazla 6 ay aylıksız izin verilebilir.”", ["K1"]),  # birebir alıntı
        Cumle("“Memura isteği üzerine en fazla 24 ay izin verilir hükmü vardır.”", ["K1"]),  # uydurma alıntı
        Cumle("İzin süresi en fazla 18 aydır.", ["K1"]),                                    # kaynakta olmayan sayı
        Cumle("İlgili mevzuat çerçevesinde işlem yapılır.", ["K1"]),                        # afaki
        Cumle("Bu izin kıdemden sayılır.", []),                                             # kaynaksız
    )
    motor.dogrula(c)
    kalan = [x.metin for x in c.kisa_cevap]
    assert len(kalan) == 2
    assert c.durum == Durum.DOGRULANDI
    testler = {u.test for u in c.uyarilar}
    assert {"Alıntı", "Çapraz kontrol", "Somutluk", "Kaynak"} <= testler


def test_beyaz_liste_disi_kaynak_reddedilir(kutuphane):
    p = kutuphane.madde_getir("9999", "2")
    p.kaynak_url = "https://ornek-forum.com/konu/1"
    c = Cevap(soru="x", kaynaklar=[Kaynak("K1", p)])
    c.kisa_cevap = [Cumle("Memura en fazla 6 ay aylıksız izin verilebilir.", ["K1"])]
    DogrulamaMotoru(kutuphane, BIRINCIL).dogrula(c)
    assert c.durum == Durum.HUKUM_YOK and not c.kisa_cevap


def test_ekonomik_kod_duzeltilir(kutuphane):
    p = kutuphane.madde_getir("9999", "2")
    p.metin += " Gider 03.3.1.01 ekonomik koduna kaydedilir."
    c = Cevap(soru="x", kaynaklar=[Kaynak("K1", p)])
    c.kisa_cevap = [Cumle("Gider 03.3.1.1 koduna kaydedilir.", ["K1"])]
    DogrulamaMotoru(kutuphane, BIRINCIL).dogrula(c)
    assert c.kisa_cevap and "03.3.1.01" in c.kisa_cevap[0].metin


def test_hiyerarsi_uyarisi(kutuphane):
    # Üst norm (657/108) yönergeden sonra kütüphaneye yeni sürüm olarak girsin
    kutuphane.belge_kaydet(tur="kanun", kimlik="657", baslik="657 sayılı Devlet Memurları Kanunu",
                           metin="Aylıksız izin\nMADDE 108 – (1) Örnek metin.", sha256="z1",
                           kaynak_url="https://www.mevzuat.gov.tr/x")
    p = kutuphane.madde_getir("TOGÜ.USE.999", "1")
    c = Cevap(soru="x", kaynaklar=[Kaynak("K1", p)])
    c.kisa_cevap = [Cumle("Usul ve esaslar 657 sayılı Kanunun 108 inci maddesine dayanır.", ["K1"])]
    DogrulamaMotoru(kutuphane, BIRINCIL).dogrula(c)
    assert any(u.test == "Hiyerarşi" for u in c.uyarilar)
    assert c.durum == Durum.CELISKILI


def test_hat_dogrudan_cevap_model_yok(kutuphane):
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL))
    adimlar = []
    c = hat.cevapla("Aylıksız izin en fazla kaç ay verilebilir?", ilerleme=lambda a, t, m: adimlar.append(a))
    assert c.durum == Durum.DOGRULANDI
    assert adimlar == list(range(1, 8))
    assert any("6 ay" in x.metin for x in c.kisa_cevap)
    assert c.kaynaklar[0].pasaj.madde_no == "2"
    assert all(x.kaynaklar for x in c.kisa_cevap)
    assert "Kısa cevap" in c.duz_metin()


def test_hat_form_belgesi_bulunur(kutuphane):
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL))
    c = hat.cevapla("Aylıksız izin talebi hangi form ile birim amirine yapılır?")
    assert any(b.kod == "TOGÜ.FRM.396" for b in c.belgeler)


def test_hat_hukum_yok_takip_ve_somut_yol(kutuphane):
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL))
    c = hat.cevapla("Kurum kreşi aidatı bordrodan kesilebilir mi?")
    assert c.durum == Durum.HUKUM_YOK
    assert c.acik_nokta and c.takip_id is not None
    assert any("görüş" in s.metin for s in c.somut_yol)
    assert kutuphane.takipteki_sorular()


class SahteModel:
    hazir = True
    ad = "sahte"

    def __init__(self, taslak):
        self.taslak = taslak

    def sohbet(self, mesajlar, max_tokens=700, sicaklik=0.1, json_mod=False):
        if "SORU:" in mesajlar[-1]["content"]:
            return self.taslak
        return '{"terimler": ["aylıksız izin"]}'


def test_hat_modelin_uydurmasi_ayiklanir(kutuphane):
    taslak = ('{"dogrudan_cevap": true, "kisa_cevap": ['
              '{"metin": "Memura en fazla 6 ay aylıksız izin verilebilir.", "kaynaklar": ["K1"]},'
              '{"metin": "Bu süre 36 aya kadar uzatılabilir.", "kaynaklar": ["K1"]}],'
              '"adimlar": [{"metin": "Talep TOGÜ.FRM.396 formu ile yapılır.", "kaynaklar": ["K2"]}], "dikkat": []}')
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=SahteModel(taslak))
    c = hat.cevapla("Aylıksız izin ne kadar verilebilir ve hangi formla istenir?")
    metinler = " ".join(x.metin for x in c.kisa_cevap)
    assert "6 ay" in metinler and "36" not in metinler
    assert c.model_kullanildi


def test_capraz_kontrol_sayi_parcasini_kabul_etmez(kutuphane):
    """Kaynakta yalnızca "TOGÜ.FRM.396" varken "6 ay" uydurması geçmemeli (sayı sınırı denetimi)."""
    from akil_hocasi.answer.modeller import Cevap, Cumle, Kaynak
    p = kutuphane.madde_getir("TOGÜ.USE.999", "2")
    c = Cevap(soru="Aylıksız izin ne kadar?", kaynaklar=[Kaynak("K1", p)],
              kisa_cevap=[Cumle("Aylıksız izin en fazla 6 ay verilir.", ["K1"]),
                          Cumle("Talep TOGÜ.FRM.396 formu ile yapılır.", ["K1"])])
    DogrulamaMotoru(kutuphane, BIRINCIL).dogrula(c)
    metin = " ".join(x.metin for x in c.kisa_cevap)
    assert "6 ay" not in metin and "FRM.396" in metin
    assert c.denetim["dogruluk_cikarilan"] == 1


class _HukumuKaciranModel:
    """Doğrudan hüküm varken 'hüküm yok' diyen (küçük modellerde görülen) sahte model."""
    hazir = True
    ad = "kaciran"

    def sohbet(self, mesajlar, max_tokens=900, sicaklik=0.2, json_mod=False, json_sema=None, dusunme=False, akis=None):
        import json
        sistem = mesajlar[0]["content"]
        if "çözümle" in sistem:
            return json.dumps({"konu": "aylıksız izin", "niyet": "bilgi", "personel_turu": "657/4-A memur",
                               "olgular": [], "alt_sorular": [], "terimler": ["aylıksız izin"], "eksik": [],
                               "zorluk": "kolay"})
        if "denetçi olarak" in sistem:
            return json.dumps({"karar": "uygun", "sorunlar": []})
        return json.dumps({"dogrudan_cevap": False, "guven": "hukum_yok", "acik_nokta": "bulamadım",
                           "kisa_cevap": [], "uygulama": [], "adimlar": [], "dikkat": [], "degerlendirme": []})


def test_model_hukmu_kacirirsa_alintiya_donulur(kutuphane):
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=_HukumuKaciranModel())
    c = hat.cevapla("Memura isteği üzerine en fazla ne kadar aylıksız izin verilebilir?", "derin", kayit=False)
    assert c.durum == Durum.DOGRULANDI
    assert any("6 ay" in x.metin for x in c.kisa_cevap)
    assert any("alıntıya dayalı" in s for s in c.dusunce)


def test_soruda_anilan_madde_cozumlenir():
    from akil_hocasi.answer.hat import anilan_maddeler
    assert anilan_maddeler("657 sayılı Devlet Memurları Kanununa tabi personelin mezkur Kanununun 103 üncü "
                           "maddesinin ikinci fıkrası") == [("657", "103")]
    assert anilan_maddeler("28/10/2004 tarihinde atanan, 15/09/2005–06/07/2007 arasında 2547 sayılı Kanunun 39 uncu "
                           "maddesi uyarınca") == [("2547", "39")]
    assert anilan_maddeler("657 sayılı Kanunun 68/B maddesi kapsamında") == [("657", "68/B")]
    assert anilan_maddeler("6111 sayılı Kanunla 657 sayılı Kanunun 4 üncü maddesi") == [("657", "4")]
    assert anilan_maddeler("657 sayılı Kanunun geçici 5 inci maddesi ve ek 34 üncü maddesi") == \
        [("657", "Geçici 5"), ("657", "Ek 34")]
    assert anilan_maddeler("2547 sayılı ve 657 sayılı Kanunlar; 36 ncı madde") == []          # hangi kanun? belirsiz
    assert anilan_maddeler("yıllık izin 102 nci maddeye göre") == []


def test_soruda_anilan_madde_kaynaklarin_basina_sabitlenir(kutuphane):
    """Kullanıcının adıyla sorduğu madde aramada geride kalsa da modele ilk kaynak olarak sunulur."""
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()))
    c = hat.cevapla("Yıllık izin süresi nedir? 9999 sayılı Kanunun 1 inci maddesi de dikkate alınsın.", kayit=False)
    assert c.tarama["sunulan"][0] == "9999/1"
    assert kutuphane.kanun_maddesi("9999", "3/B").madde_no == "3"              # bent harfi yoksa madde
    assert kutuphane.kanun_maddesi("9999", "77") is None


def test_madde_basligi_soruda_ek_farkiyla_gecerse_bulunur(kutuphane):
    """Madde başlığı hükmün mevzuattaki adıdır: "yıllık izin süresinin" → "Yıllık izin"; "aylıksız izni" →
    "Aylıksız izin"; olumsuzluk eki anlamı değiştirdiği için "aylık" başlığı "aylıksız" ile eşleşmez."""
    bul = lambda m: [f"{p.belge_kimlik}/{p.madde_no}" for p in kutuphane.basligi_gecen_maddeler(m)]  # noqa: E731
    assert bul("Memurun yıllık izinlerinin süresi nasıl hesaplanır?") == ["9999/3"]
    assert bul("Aylıksız izne ayrılan personel") == ["9999/2"]
    assert bul("Kanunun amacı nedir?") == []                          # tek sözcüklü/genel başlık değil
    assert bul("İzin yıllık mı?") == []                               # sözcükler yan yana ve sırasıyla geçmeli
    from akil_hocasi.library.db import Kutuphane
    assert not Kutuphane._sozcuk_uyar("aylik", "ayliksiz") and Kutuphane._sozcuk_uyar("sureleri", "suresinin")


def test_basligi_gecen_madde_havuzun_basina_girer(kutuphane):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()))
    c = hat.cevapla("Personelin yıllık izin süresi kaç gün olmalı, hizmet yılına göre değişir mi?",
                    kayit=False, yalniz_tarama=True)
    assert c.tarama["sunulan"][0] == "9999/3"


def test_cesitle_kalip_belgeleri_geri_ceker():
    """Birim adı geçen soruda aynı kalıptan görev tanımları seçimi doldurmaz; yinelenen bölüm atlanır; mevzuat
    maddeleri ve sabitlenenler sınırlanmaz; yer kalırsa atlananlar sırayla döner."""
    from types import SimpleNamespace as N

    from akil_hocasi.answer.hat import cesitle
    def p(kimlik, metin, i):
        return N(belge_kimlik=kimlik, metin=metin, madde_id=i)
    isler = ["ihale dosyası hazırlar", "piyasa araştırması yapar", "muayene kabul tutanağı düzenler",
             "doğrudan temin evrakını arşivler", "tahakkuk belgesini imzalar"]
    gorev = [p(f"TOGÜ.GÖR.{i:03d}", f"Satın alma görev tanımı: {isler[i]} {isler[i].upper()} {i}", i)
             for i in range(5)]
    madde = [p("657", "Memurlara yıllık izin verilir hizmet süresi", 10), p("657", "Hastalık izni rapor süresi", 11)]
    kopya = p("KLV:OSYM:x", "Başvuru ekranında aday bilgileri girilir ve kaydedilir", 20)
    sec = cesitle(gorev[:3] + [kopya, kopya] + gorev[3:] + madde, 6, aile_siniri=2)
    kimlikler = [x.madde_id for x in sec]
    assert kimlikler == [0, 1, 20, 10, 11, 2]                  # 3. görev tanımı ve kopya bölüm geri çekildi
    assert [x.madde_id for x in cesitle(gorev, 4, sabit=3)] == [0, 1, 2, 3]   # sabitler sınırsız; yer kalınca döner
    assert [x.madde_id for x in cesitle(madde * 1, 2)] == [10, 11]


def test_anlam_aramasinin_ilk_sonucu_kelime_aramasiyla_esit_agirlikta(kutuphane):
    """Anlam aramasının birinci sonucu, kelime aramasında geride kalsa da öne geçer (sıra temelli birleştirme)."""
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    hedef = kutuphane.madde_getir("9999", "1")

    class Anlam:
        hazir = True

        def ara(self, sorgu, k):
            return [(hedef.madde_id, 0.42)]

    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()), anlam=Anlam())
    c = hat.cevapla("Aylıksız izin ve yıllık izin süreleri nelerdir?", kayit=False, yalniz_tarama=True)
    assert c.tarama["sunulan"][0] == "9999/1", c.tarama["sunulan"]


def test_cekirdek_soru_baglami_cikarir():
    from akil_hocasi.answer.hat import cekirdek_soru
    assert cekirdek_soru("Üniversitemizin satın alma veya yazı işleri gibi genel idari birimlerinde çalışan "
                         "personelimiz için madde 40'ta belirtilen ek günler uygulanır mı?") == \
        "için madde 40'ta belirtilen ek günler uygulanır mı?"
    assert cekirdek_soru("663 sayılı KHK ile görevlendirilen akademik personel, idari birimde (örn. satın alma) "
                         "geçici olarak görev alabilir mi?") == \
        "663 sayılı KHK ile görevlendirilen akademik personel, geçici olarak görev alabilir mi?"
    assert cekirdek_soru("Memurun yıllık izni kaç gündür?") == ""                 # bağlam yok: ek sorgu yok
    assert cekirdek_soru("Satın alma biriminde çalışan personel?") == ""          # geriye bir şey kalmıyor


def test_anlamca_bulunan_belge_aile_sinirina_girmez():
    from types import SimpleNamespace as N

    from akil_hocasi.answer.hat import cesitle
    ps = [N(belge_kimlik=f"TOGÜ.GÖR.{i}", metin=f"görev sozcuk{i} ornek{i} deneme{i}", madde_id=i, anlam=0.0)
          for i in range(3)]
    ps.append(N(belge_kimlik="TOGÜ.GÖR.9", metin="grafik tasarım baskı teknik şartname", madde_id=9, anlam=0.71))
    ps += [N(belge_kimlik="657", metin=f"memur madde{i} hukum{i}", madde_id=100 + i, anlam=0.0) for i in range(4)]
    assert [p.madde_id for p in cesitle(ps, 5)] == [0, 1, 9, 100, 101]


def test_bagliksiz_soru_kelime_aramasinda_kullanilir(kutuphane, monkeypatch):
    from akil_hocasi.answer.dogrulama import DogrulamaMotoru
    from akil_hocasi.answer.hat import CevapHatti
    sorgular = []
    asil = kutuphane.ara
    monkeypatch.setattr(kutuphane, "ara", lambda s, **k: sorgular.append(s) or asil(s, **k))
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, ()))
    hat.cevapla("Satın alma veya yazı işleri gibi idari birimlerde çalışan personelimizin yıllık izin süresi "
                "kaç gündür?", kayit=False, yalniz_tarama=True)
    assert "yıllık izin" in sorgular[0] and "satın" not in sorgular[0].lower(), sorgular


def test_muhakeme_izi_alintiya_donusu_kaydeder(kutuphane):
    """Teşhis: gerekçesiz kalan doğrudan hükmün nedeni (burada model hükmü kaçırdı → alıntıya dönüş) izlenir."""
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=_HukumuKaciranModel())
    c = hat.cevapla("Memura isteği üzerine en fazla ne kadar aylıksız izin verilebilir?", "derin", kayit=False)
    iz = c.tarama["muhakeme"]
    assert iz["red"] and iz["alinti"] and iz["taslak"] == 0 and not c.uygulama


def test_muhakeme_izi_ham_uygulamayi_saklar(kutuphane):
    """Teşhis: model taslağındaki ham uygulama değeri (boş dizi, boş metinli öğe, düz dize…) izde görünür."""
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=_HukumuKaciranModel())
    c = hat.cevapla("Memura isteği üzerine en fazla ne kadar aylıksız izin verilebilir?", "derin", kayit=False)
    assert "ham" in c.tarama["muhakeme"]


def test_kesik_json_yalniz_tamamlanmis_kismi_kurtarir():
    from akil_hocasi.answer.llm import kesik_json_onar
    yarim = ('{"dogrudan_cevap": true, "kisa_cevap": [{"metin": "A", "kaynaklar": ["657/102"]}], '
             '"uygulama": [{"metin": "Şart: \\"yarım')
    assert kesik_json_onar(yarim) == {"dogrudan_cevap": True, "kisa_cevap": [{"metin": "A", "kaynaklar": ["657/102"]}]}
    assert kesik_json_onar('{"a": [1, {"b": "c"}, {"d": "e') == {"a": [1, {"b": "c"}]}
    assert kesik_json_onar('{"a": "yarım') is None and kesik_json_onar("JSON yok") is None


def test_model_cagrisi_akisli_ister_ve_nedeni_izler(kutuphane):
    """Yavaş işlemcide bağlantı zaman aşımına düşmesin diye istek akışlı gönderilir; hata nedeni ize yazılır."""
    gelen = {}

    class AkisliModel:
        hazir = True

        def sohbet(self, mesajlar, max_tokens=700, sicaklik=0.1, json_mod=False, json_sema=None, dusunme=False,
                   akis=None):
            gelen["akis"] = akis is not None
            raise TimeoutError("timed out")
    hat = CevapHatti(kutuphane, DogrulamaMotoru(kutuphane, BIRINCIL), model=AkisliModel())
    iz: dict = {}
    assert hat._model_cagir("s", "k", {"type": "object"}, 10, 0.1, iz=iz) is None
    assert gelen["akis"] and iz["bos_cikti"].startswith("TimeoutError")


def test_uzun_maddenin_ilgili_bendi_modele_gosterilir():
    from akil_hocasi.answer.hat import ilgili_parca
    dolgu = "".join(f"\n{h}) Genel hüküm {i} numaralı bent uyarınca kurum gerekli tedbirleri alır ve izleyen dönemde "
                    "bunları uygular; ayrıntılar yönetmelikte gösterilir." for i, h in enumerate("abcdefghijklmnoprs"))
    metin = "Madde 104 – Memura aşağıdaki mazeret izinleri verilir:" + dolgu + "\nt) Kardeşinin ölümü hâlinde yedi gün izin verilir."
    p = ilgili_parca(metin, "Kardeşim vefat etti, ölüm izni kaç gün?")
    assert len(p) <= 1600 and p.startswith("Madde 104") and "yedi gün" in p and " …" in p and "yedi gün" not in metin[:1500]
    assert ilgili_parca("kısa metin", "soru") == "kısa metin"
    for satir in p.replace(" …", "").split("\n"):
        assert satir in metin                       # hiçbir sözcük değiştirilmez
