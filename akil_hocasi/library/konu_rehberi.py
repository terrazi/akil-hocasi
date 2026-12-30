"""Konu rehberi: personelin sık sorduğu konular → bakılacak resmî hükümler.

Bu bir bilgi kaynağı değil, yol göstericidir: buradaki hiçbir cümle cevaba girmez, yalnız doğru maddenin aday
listesine alınmasını sağlar. Notlar programın kendi cümleleridir; hiçbir siteden metin alınmaz. Her eşleme
kullanılırken kütüphanedeki güncel madde metniyle denetlenir: `iz` sözcükleri maddede geçmiyorsa (madde değişmiş,
numara kaymış ya da mülga) o eşleme kendiliğinden devre dışı kalır.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from .db import katla


@dataclass(frozen=True)
class Konu:
    ad: str
    kaliplar: tuple[str, ...]                    # katlanmış metinde aranan düzenli ifadeler (biri yeter)
    dayanaklar: tuple[tuple[str, str], ...]      # ("657/104", "maddede geçmesi gereken sözcükler")


def _k(ad: str, kaliplar: str, *dayanaklar: str) -> Konu:
    """kaliplar: '|' ile seçenek, seçenek içinde '+' ile birlikte geçmesi gereken kökler."""
    return Konu(ad, tuple(kaliplar.split("|")),
                tuple((d.partition(":")[0], d.partition(":")[2]) if not d.startswith("MEV") else
                      (d.rpartition("#")[0] or d, d.rpartition("#")[2] if "#" in d else "") for d in dayanaklar))


KONULAR: tuple[Konu, ...] = (
    # İzinler
    _k("Yıllık izin süresi", "yillik izin", "657/102:yillik izin", "657/103:iz(in|n)"),
    _k("Yıllık iznin devri ve kullanılışı", "izin+devred|izin+sonraki yil|izin+birlestir|izin+toptan", "657/103:iz(in|n)"),
    _k("Mazeret izni", "mazeret izni|babalik izni|evlilik izni|olum izni|vefat+izin|dogum+izin|analik izni|sut izni", "657/104:iz(in|n)"),
    _k("Hastalık ve refakat izni", "refakat|hastalik izni|hastalik raporu|tek hekim|heyet raporu|saglik kurulu raporu+izin", "657/105:iz(in|n)"),
    _k("Aylıksız izin", "ayliksiz izin|ucretsiz izin", "657/108:ayliksiz izin"),
    _k("Akademik personelin izni", "ogretim eleman+izin|akademik personel+izin|ogretim uye+izin", "2547/64:iz(in|n)"),
    # Memurluk, atama, terfi
    _k("Adaylık ve asaletin tasdiki", "aday memur|asalet|adaylik sure", "657/54:aday", "657/56:aday", "657/58:asli"),
    _k("Göreve başlama ve mehil", "mehil|goreve baslama sure|ilisik kesme sure", "657/62:gun", "657/63:gorev"),
    _k("Kurumlar arası nakil", "muvafakat|kurumlar arasi nakil|naklen ata|naklen gec", "657/74:muvafakat"),
    _k("Kurum içinde yer/görev değişikliği", "rizasi disinda+ata|kendi istegi disinda|gorev yeri+degistir", "657/76:gorev"),
    _k("Çekilme (istifa) ve geri dönüş", "istifa|cekilme|mustafi|yeniden memur", "657/94:cekilme", "657/97:cekil", "657/92:cekil"),
    _k("Vekâlet ve vekâlet aylığı", "vekalet+ayli|vekalet+gorev|vekaleten|vekalet eden", "657/86:vekalet", "657/175:vekalet"),
    _k("Üst öğrenim ve intibak", "ust ogrenim|intibak+memur|intibak+mezun|yuksek lisans+kademe|doktora+kademe|hazirlik sinifi+kademe", "657/36:ogrenim"),
    _k("Kademe ilerlemesi", "kademe ilerleme|sekiz yil+kademe|8 yil+kademe", "657/64:kademe"),
    _k("Üst derece kadroya atanma (68/B)", "68/b|torba kadro|ust derece+kadro", "657/68:derece"),
    _k("Sınıfı dışında çalıştırma", "kadro unvani disinda|sinifi disinda|gorevi disinda+calistir", "657/45:sinif"),
    _k("Ticaret ve kazanç yasağı", "ticaret yasa|kazanc getirici|sirket ortak+memur|memur+ticaret", "657/28:ticaret"),
    _k("Çalışma süresi ve fazla çalışma", "fazla mesai|fazla calisma|mesai saatleri disinda|nobet+memur", "657/178:fazla calisma", "657/99:saat"),
    _k("Görevde yükselme", "gorevde yukselme|unvan degisikligi+sinav|sube mudur+ata|fakulte sekreter+ata", "MEV:7.5.19573"),
    # Disiplin
    _k("Disiplin cezaları ve fiiller", "disiplin ceza+memur|kinama|ayliktan kesme|kademe ilerlemesinin durdurulmasi|uyarma ceza", "657/125:disiplin"),
    _k("Disiplinde zamanaşımı", "disiplin+zamanasimi", "657/127:zamanasimi", "2547/53/C:zamanasimi"),
    _k("Savunma hakkı", "savunma+disiplin|savunma+sure|savunma+sorustur", "657/130:savunma"),
    _k("Disiplin cezasına itiraz", "disiplin+itiraz|ceza+itiraz sure", "657/135:itiraz"),
    _k("Cezanın dosyadan silinmesi", "ceza+silin|ozluk dosya+ceza", "657/133:silin"),
    _k("Görevden uzaklaştırma", "gorevden uzaklastir|aciga alin", "657/137:uzaklastir", "657/139:sorustur", "657/141:aylig"),
    _k("Üniversite personelinin disiplini", "ogretim eleman+disiplin|akademik personel+disiplin|2547+disiplin+sorustur", "2547/53:disiplin"),
    _k("Öğrenci disiplini", "ogrenci+disiplin|kopya", "2547/54:disiplin"),
    # Aylık ve sosyal haklar
    _k("Aile yardımı", "aile yardimi|es yardimi|cocuk yardimi", "657/202:aile yardimi", "657/203:cocuk", "657/206:cocuk"),
    _k("Ölüm yardımı", "olum yardimi", "657/208:olum yardimi"),
    _k("Aylığın ödenme zamanı", "pesin+maas|maas iadesi|kist maas", "657/164:aylik", "5018/71:kamu zarari"),
    _k("Kamu zararı ve kişi borcu", "kamu zarari|kisi borcu|yersiz oden|fazla odenen", "5018/71:kamu zarari"),
    _k("Hizmet borçlanması", "borclanma", "5510/41:borclan"),
    _k("Emekli ikramiyesi", "emekli ikramiye", "5434/89:ikramiye"),
    _k("Sendika üyeliği", "sendika+uye|sendika+istifa|sendika+aidat", "4688/14:uye", "4688/16:uye", "4688/25:aidat"),
    _k("Engellilik indirimi", "engellilik indirim|sakatlik indirim", "193/31:indirim"),
    _k("Ücretten indirilecekler (sigorta, aidat)", "sahis sigorta|hayat sigorta+vergi|vergi matrah+indir", "193/63:sigorta"),
    # Akademik
    _k("Ders yükü ve ek ders", "ek ders|ders yuku|sinav ucreti", "2914/11:ek ders", "2547/36:ders"),
    _k("Üniversite ödeneği", "universite odenegi", "2914/12:universite odenegi"),
    _k("İdari görev ödeneği", "idari gorev odenegi", "2914/13:idari gorev"),
    _k("Geliştirme ödeneği", "gelistirme odenegi", "2914/14:gelistirme odenegi"),
    _k("Akademik teşvik", "akademik tesvik", "MEV:21.5.201811834", "2914/Ek 4:tesvik"),
    _k("Döner sermaye ek ödemesi", "doner sermaye", "2547/58:doner sermaye"),
    _k("Yurt içi/dışı görevlendirme", "39. madde|39 uncu madde|yurt disi+gorevlendir|bilimsel toplanti|kongre+gorevlendir", "2547/39:gorevlendir", "MEV:7.5.10155"),
    _k("Kurumlarda görevlendirme (38)", "38. madde|bakanlik+gorevlendir+ogretim|kamu kurum+gorevlendir+ogretim uye", "2547/38:gorevlendir"),
    _k("Başka üniversitede ders (40)", "40/a|40/b|40/d|baska universite+ders", "2547/40:ders"),
    _k("Ders saati ücretli görevlendirme (31)", "31. madde|ders saati ucretli|disaridan+ders", "2547/31:ders"),
    _k("Araştırma görevlisi (50/d, 33/a)", "50/d|33/a|arastirma gorevlisi+kadro|arastirma gorevlisi+ilisi", "2547/50:lisansustu", "2547/33:arastirma"),
    _k("Doktor öğretim üyesi ataması", "doktor ogretim uyesi+ata|dr. ogr. uyesi+ata|yeniden atama", "2547/23:doktor"),
    _k("Yabancı uyruklu öğretim elemanı", "yabanci uyruklu+ogretim|yabanci uyruklu+akademisyen", "2547/34:yabanci"),
    _k("Yaş haddi sonrası çalışma", "67 yas|yas haddi", "2547/30:yas"),
    _k("Kuruma geri dönüş (60)", "60. madde|geri don+profesor|geri don+docent", "2547/60:"),
    _k("Rektörün görevlendirme yetkisi (13/b-4)", "13/b", "2547/13:gorev yer"),
    # Öğrenci
    _k("Azami süre ve ek sınav", "azami sure|azami egitim|azami ogrenim|ek sinav", "2547/44:sure"),
    _k("Katkı payı ve öğrenim ücreti", "katki payi|harc+ogrenci|ogrenim ucreti", "2547/46:katki payi"),
    _k("Yatay geçiş, çift anadal, yan dal", "yatay gecis|cift anadal|yan dal|ek madde-1", "MEV:7.5.13948"),
    _k("Lisansüstü öğretim", "tez izleme|doktora yeterlik|tez savunma|tez danisman|lisansustu+ogrenci", "MEV:7.5.21510"),
    # Mali yönetim, ihale, taşınır, harcırah
    _k("Doğrudan temin", "dogrudan temin|22/d|22/a|tek kaynaktan", "4734/22:dogrudan temin"),
    _k("Kısımlara bölme ve temel ilkeler", "kisimlara bol|parcalara bol", "4734/5:kisim"),
    _k("Yaklaşık maliyet", "yaklasik maliyet", "4734/9:yaklasik maliyet"),
    _k("Ön ödeme, avans, mutemet", "avans|on odeme|kredi+mutemet", "5018/35:on odeme", "MEV:21.5.9600"),
    _k("Harcama yetkilisi sorumluluğu", "harcama yetkilisi|gerceklestirme gorevlisi", "5018/31:harcama yetkili", "5018/32:harcama", "5018/33:gerceklestir"),
    _k("Ön malî kontrol", "on mali kontrol", "5018/58:on mali kontrol"),
    _k("Taşınır işlemleri", "tasinir|zimmet|hurdaya|ambar|kayittan dus", "MEV:21.5.9014"),
    _k("Geçici görev yolluğu", "gecici gorev yollug|yolluk|gundelik|harcirah|konaklama", "6245/14:gecici", "6245/33:gundelik", "6245/42:gun"),
    _k("Sürekli görev yolluğu", "surekli gorev yollug|yer degistirme gider", "6245/10:surekli", "6245/45:"),
    _k("Memuriyet mahalli", "memuriyet mahalli", "6245/3:memuriyet mahalli"),
    _k("Resmî yazışma", "resmi yazi|ustyazi|paraf|ilgi tut|arz+rica|gizlilik derece", "MEV:21.5.2646"),
    _k("Kişisel verilerin aktarılması", "kisisel veri|kvkk", "6698/5:kisisel veri", "6698/8:aktar"),
    _k("Bilgi edinme ve dilekçe", "bilgi edinme|dilekce+cevap|cimer", "4982/11:gun", "3071/7:gun"),
    _k("Sözleşmeli personel (4/B)", "4/b+sozlesme|sozlesmeli personel", "MEV:21.5.715754", "657/4:sozlesmeli"),
    _k("Sürekli işçi izin ve ücretleri", "surekli isci+izin|4/d+izin", "4857/53:yillik", "4857/56:iz(in|n)"),
    _k("Yeşil pasaport", "yesil pasaport|hususi damgali|hususi pasaport", "5682/14:hususi"),
    _k("Mal bildirimi", "mal bildirim", "3628/6:bildirim", "3628/7:"),
)


def konular(soru: str, sinir: int = 3) -> list[Konu]:
    k = " " + re.sub(r"[’']", "'", katla(soru or "")) + " "
    puanli = []
    for i, konu in enumerate(KONULAR):
        en = max((sum(len(p) for p in kalip.split("+")) for kalip in konu.kaliplar
                  if all(re.search(rf"(?<![a-z0-9]){re.escape(p.strip())}", k) for p in kalip.split("+"))), default=0)
        if en:
            puanli.append((-en, i, konu))
    return [konu for _, _, konu in sorted(puanli, key=lambda x: x[:2])[:sinir]]


def hukumler(soru: str, kutuphane, sinir: int = 4) -> list[tuple[str, object]]:
    """Soru konusunun yürürlükteki, metniyle doğrulanmış maddeleri: [(konu adı, Pasaj)]. Yalnız madde düzeyindeki
    dayanaklar döner; belge düzeyindekiler (MEV:…) belge_ipuclari ile verilir."""
    sonuc = []
    for konu in konular(soru):
        for dayanak, iz in konu.dayanaklar:
            belge, _, madde = dayanak.partition("/")
            if not madde or len(sonuc) >= sinir:
                continue
            p = kutuphane.madde_getir(belge, madde)
            if p is None or not p.yururlukte:
                continue
            if iz and not re.search(iz, re.sub(r"\s+", " ", katla(f"{p.baslik} {p.metin}"))):
                continue
            sonuc.append((konu.ad, p))
    return sonuc


def belge_ipuclari(soru: str) -> list[str]:
    """Konunun ait olduğu yönetmelikler: bu belgelerin maddeleri aday listesinde öne alınır."""
    return list(dict.fromkeys(d for konu in konular(soru) for d, _ in konu.dayanaklar if "/" not in d))
