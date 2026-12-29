"""Sınav Değerlendirme sesli anlatımının metni.

Her bölüm sahnelerden, her sahne cümlelerden oluşur.  Bir sahnenin ya bir ekran görüntüsü (g: tools/anlatim_ekran.py
çıktısındaki ad) ya da bir kartı (kart: HTML) vardır.  C(metin, *vurgular, s=okunuş): vurgular görüntüdeki alan
adlarıdır (kutular.json) ya da karttaki data-v değerleri; s verilmezse okunuş metinden kendiliğinden türetilir.
"""
from __future__ import annotations

import re


def C(m: str, *v: str, s: str | None = None) -> dict:
    out = {"m": m}
    sp = s if s is not None else soyle(m)
    if sp != m:
        out["s"] = sp
    if v:
        out["v"] = list(v)
    return out


OKUNUS = [                                  # Türkçe sesin yanlış okuyacağı sözcükler
    (r"\bExcel", "Eksel"), (r"\bPDF", "pe de ef"), (r"\bUSB\b", "yu es bi"), (r"\biPhone", "ayfon"),
    (r"\bBNK101\b", "be ne ka yüz bir"), (r"\bD ve Y\b", "de ve ye"), (r"\bT yuvarlağı", "te yuvarlağı"),
    (r"\bzip\b", "zip"), (r"–", " "), (r"\bvs\.", "ve benzeri"),
]


def soyle(m: str) -> str:
    for a, b in OKUNUS:
        m = re.sub(a, b, m)
    return m


# ---------------------------------------------------------------- kartlar
def svg_kabarcik(dolu: str = "", silik: str = "", harfler: str = "ABCDE") -> str:
    """Formdaki bir soru satırı: dolu ve silik işaretlerle."""
    parcalar = []
    for i, ch in enumerate(harfler):
        x = 14 + i * 30
        if ch in dolu:
            parcalar.append(f'<circle cx="{x}" cy="14" r="11" fill="#18243F"/>')
        elif ch in silik:
            parcalar.append(f'<circle cx="{x}" cy="14" r="11" fill="#18243F" fill-opacity=".22" stroke="#18243F" stroke-width="1.4"/>'
                            f'<text x="{x}" y="18.5" text-anchor="middle" font-size="12" font-weight="700" fill="#18243F">{ch}</text>')
        else:
            parcalar.append(f'<circle cx="{x}" cy="14" r="11" fill="#fff" stroke="#18243F" stroke-width="1.4"/>'
                            f'<text x="{x}" y="18.5" text-anchor="middle" font-size="12" font-weight="700" fill="#18243F">{ch}</text>')
    w = 28 + (len(harfler) - 1) * 30
    return f'<svg class="kabarcik" viewBox="0 0 {w} 28" aria-hidden="true">{"".join(parcalar)}</svg>'


ADIMLAR = [("Sınav bilgileri", "Ders, tarih, öğretim elemanı"), ("Sorular ve formlar", "Puanlar, kitapçık, cevap kâğıdı"),
           ("Cevap anahtarı", "Şablonu doldurup okutun"), ("Sınıf listesi", "Numara ve ad soyad"),
           ("Kâğıtlar", "Tarayın, çekin, kontrol edin"), ("Excel raporu", "Sonuçlar ve soru analizi")]


def kart_adimlar(baslik: str, alt: str) -> str:
    li = "".join(f'<li data-v="a{i + 1}"><b>{b}</b><span>{s}</span></li>' for i, (b, s) in enumerate(ADIMLAR))
    return f'<div class="ak alti"><p class="kk-ust">{baslik}</p><ol class="ak-liste">{li}</ol><p class="kk-alt">{alt}</p></div>'


KART_ADIMLAR = kart_adimlar("Bir sınav altı adımda değerlendirilir",
                            "Ekranın solundaki adım listesi, her adımın durumunu gösterir. Sınıf listesi isteğe bağlıdır, ama önerilir.")
KART_OZET = kart_adimlar("Özet", "Takıldığınız yerde ana ekrandaki Yardım düğmesi ekran görüntülü kullanım kılavuzunu açar.")

KART_KURALLAR = (
    '<div class="kk"><p class="kk-ust">Sınavdan önce öğrencilere hatırlatın</p><div class="kk-uc kk-alti">'
    f'<div class="kk-kutu" data-v="r1"><h3>Kurşun kalem</h3>{svg_kabarcik("C")}<p>Yuvarlağın içini tamamen doldursunlar.</p></div>'
    f'<div class="kk-kutu" data-v="r2"><h3>Tek işaret</h3>{svg_kabarcik("B")}<p>Her soruda yalnızca bir yuvarlak işaretlensin.</p></div>'
    f'<div class="kk-kutu" data-v="r3"><h3>İz bırakmadan silin</h3>{svg_kabarcik("D", "A")}<p>Değiştirilen işaret iyice silinsin; silik iz şüphe doğurur.</p></div>'
    '<div class="kk-kutu" data-v="r4"><h3>Numara iki kez</h3><p class="kk-buyuk">2 0 2 6 0 1 …</p><p>Numarayı hem kutulara yazsınlar hem yuvarlaklarla kodlasınlar.</p></div>'
    f'<div class="kk-kutu" data-v="r5"><h3>Kitapçık türü</h3>{svg_kabarcik("A", "", "AB")}<p>Çok kitapçıklı sınavda kitapçık harfini işaretlesinler.</p></div>'
    '<div class="kk-kutu" data-v="r6"><h3>Köşelere dokunmayın</h3><p class="kk-buyuk">■ &nbsp; ▮▮ ▮ ▮▮ &nbsp; ■</p><p>Köşe karelerine ve alttaki şeride yazı yazılmasın, karalanmasın.</p></div>'
    '</div></div>')

KART_OKUMA = (
    '<div class="ak"><p class="kk-ust">Program bir kâğıdı dört aşamada okur</p><ol class="ak-liste">'
    '<li data-v="o1"><b>Köşe kodları</b><span>Dört köşedeki kareler bulunur; eğik ya da açıyla çekilmiş kâğıt düzeltilir.</span></li>'
    '<li data-v="o2"><b>Kod şeridi</b><span>Alttaki şerit kâğıdın yönünü ve hangi sınava ait olduğunu doğrular.</span></li>'
    '<li data-v="o3"><b>Yuvarlaklar</b><span>Her yuvarlağın doluluğu ölçülür: numara, kitapçık türü ve cevaplar çıkarılır.</span></li>'
    '<li data-v="o4"><b>Puan ve uyarı</b><span>Cevaplar kendi kitapçığının anahtarıyla karşılaştırılır; emin olunamayan durumlar uyarı olur.</span></li>'
    '</ol><p class="kk-alt">Şerit okunamazsa sayfa tahminle okunmaz; “Okunamayan sayfalar” bölümüne düşer.</p></div>')

KART_DURUMLAR = (
    '<div class="kk"><p class="kk-ust">Bir soruda dört durum olabilir</p><div class="kk-uc kk-dort">'
    f'<div class="kk-kutu" data-v="d1"><h3>Tek işaret</h3>{svg_kabarcik("C")}<p>Anahtarla karşılaştırılır: doğruysa puan alır, yanlışsa almaz.</p></div>'
    f'<div class="kk-kutu" data-v="d2"><h3>Boş</h3>{svg_kabarcik("")}<p>Hiç işaret yoksa soru boş sayılır.</p></div>'
    f'<div class="kk-kutu" data-v="d3"><h3>Çift işaret</h3>{svg_kabarcik("AC")}<p>Soru puan almaz; kâğıt kontrol için işaretlenir.</p></div>'
    f'<div class="kk-kutu" data-v="d4"><h3>Silik iz</h3>{svg_kabarcik("D", "B")}<p>Şüpheli iz kontrol ekranında sarı renkle gösterilir.</p></div>'
    '</div><p class="kk-alt">Kararsız kalınan her kâğıt “Kontrol edin” uyarısıyla listelenir; son söz sizindir.</p></div>')

KURGU = ("Ekranlardaki sınav, öğrenciler, Örnek Üniversitesi ve logo bu anlatım için hazırlanmış kurgusal verilerdir; "
         "gerçek bir kişiye ya da kuruma ait değildir.")

# ---------------------------------------------------------------- bölümler
BOLUMLER = [
    {"b": "Program ne işe yarar?", "sahneler": [
        {"g": "ana", "ornek": KURGU, "c": [
            C("Sınav Değerlendirme programının sesli anlatımına hoş geldiniz."),
            C("Bu program çoktan seçmeli ve doğru–yanlış sınavlarınız için cevap kâğıdını hazırlar, kâğıtları okur ve puanlar.", "liste"),
            C("Taranmış bir PDF dosyasını, telefonla çekilmiş bir fotoğrafı ya da kamera görüntüsünü okuyabilir."),
            C("Sonuçları Excel raporuna yazar; bir dersin bütün sınavlarını birleştirip başarı ve harf notunu hesaplar.", "notlar"),
            C("Bu anlatımda kurgusal bir ara sınavı baştan sona birlikte değerlendireceğiz."),
        ]},
        {"kart": KART_ADIMLAR, "c": [
            C("Her sınav altı adımda tamamlanır."),
            C("Önce sınav bilgilerini girer, soruları ve puanları belirler, cevap kâğıdını basarsınız.", "a1", "a2"),
            C("Sonra cevap anahtarını okutur, isterseniz sınıf listesini eklersiniz.", "a3", "a4"),
            C("Son olarak öğrenci kâğıtlarını okutur, uyarılı kâğıtları kontrol eder ve Excel raporunu alırsınız.", "a5", "a6"),
        ]},
    ]},
    {"b": "Kurulum ve ilk açılış", "sahneler": [
        {"g": "ana-bos", "c": [
            C("Bilgisayarda kurulum dosyasını çalıştırın; sonra programı Başlat menüsündeki ya da masaüstündeki Sınav Değerlendirme simgesiyle açın."),
            C("Program kendi penceresinde açılır ve çalışmak için internet gerektirmez."),
            C("Üst satırda sürüm numarası ve sınavlarınızın saklandığı klasör yazar: Belgeler içindeki Sınav Değerlendirme klasörü.", "marka"),
            C("Sınavlarınız, kâğıt görüntüleri ve raporlar yalnızca bu bilgisayarda saklanır; hiçbir yere gönderilmez.", "marka"),
            C("Henüz sınav yoksa ekranın ortasında İlk sınavı tanımla düğmesi görünür.", "yeni"),
            C("Ayarlar, Yardım ve Hakkında düğmeleri de üst satırdadır.", "ust"),
        ]},
    ]},
    {"b": "Yeni sınav tanımlama", "sahneler": [
        {"g": "yeni-sinav", "ornek": "Örnek sınav: BNK101 Bankacılığa Giriş, Ara Sınav, 12.11.2026 saat 10.00; 25 soru, 5 şık.", "c": [
            C("Yeni sınav penceresinde önce sınavın nasıl değerlendirileceğini seçin.", "tur"),
            C("Optik formla okunacak seçeneği çoktan seçmeli ve doğru–yanlış sınavlar içindir; program formu üretir ve kâğıtları okur.", "optik"),
            C("Klasik sınav, ödev ya da uygulama gibi elle değerlendirilen sınavlarda Notları Excel'den aktarılacak seçeneğini kullanın; bu notlar da ders notuna girer.", "dis"),
            C("Ders kodunu, ders adını ve sınav türünü yazın; tarihi ve saati seçin.", "kod", "ad", "sinav"),
            C("Soru sayısını ve şık sayısını belirleyin; ikisini de sonraki adımda değiştirebilirsiniz.", "soru", "sik"),
            C("Sınavı oluştur düğmesine bastığınızda sınav açılır.", "olustur"),
        ]},
    ]},
    {"b": "Sınav bilgileri", "sahneler": [
        {"g": "bilgiler", "c": [
            C("Açılan ekranın solunda sınavın altı adımı sıralanır; her adımın altında o adımın durumu yazar.", "adimlar"),
            C("İlk adımda üniversite ya da okul, bölüm, program, süre ve derslik gibi bilgileri girin.", "birim"),
            C("Bu bilgiler cevap kâğıdının başlığına ve Excel raporuna yazılır; boş bıraktığınız alan formda da boş çıkar."),
            C("Öğretim elemanının unvanını ve adını da burada yazın.", "ogretim"),
            C("Yazdıklarınız kendiliğinden kaydedilir; sağ üstte Kaydedildi yazısını görürsünüz.", "kaydedildi"),
            C("Sonraki sınavlarda birim, bölüm, program ve öğretim elemanı bilgileri son sınavınızdan kendiliğinden gelir."),
        ]},
    ]},
    {"b": "Sorular ve puanlar", "sahneler": [
        {"g": "sorular", "c": [
            C("İkinci adımda soru yapısını belirlersiniz: soru sayısı, şık sayısı ve öğrenci numarasının kaç haneli olduğu.", "yapi"),
            C("Kitapçık türü kutusundan sınavın kaç kitapçıkla yapılacağını seçin; örneğimizde A ve B kitapçığı var.", "kitapcik"),
            C("Tek kitapçıklı sınavda formdaki T yuvarlağı hazır işaretli basılır; öğrencinin ayrıca işaretlemesi gerekmez.", "kitapcik"),
            C("Toplu değiştirme satırıyla bir soru aralığının türünü ya da puanını tek seferde değiştirebilirsiniz.", "toplu"),
            C("Dağıt düğmesi toplam puanı sorulara eşit böler; örneğimizde yirmi beş soru dörder puan, toplam yüz puan.", "esit", "toplam"),
        ]},
        {"g": "sorular-tablo", "c": [
            C("Aşağıdaki tabloda her sorunun türünü ve puanını ayrı ayrı görürsünüz.", "tur"),
            C("Örneğimizde son beş soru doğru–yanlış sorusu; formda bu sorular için yalnızca D ve Y yuvarlakları basılır.", "dy"),
            C("Bir sorunun puanını değiştirmek için puan kutusuna yeni değeri yazmanız yeterlidir.", "puan"),
        ]},
    ]},
    {"b": "Cevap kâğıdı", "sahneler": [
        {"g": "formlar", "c": [
            C("Aynı adımın sağ tarafında formlar bulunur.", "sekme"),
            C("Öğrenci formunu aç düğmesi, bu sınava özel cevap kâğıdını PDF olarak açar; bunu çoğaltıp sınavda dağıtırsınız.", "ogrenci"),
            C("Cevap anahtarı şablonunu da buradan alırsınız; doğru şıkları bu şablona işaretleyeceksiniz.", "anahtar"),
            C("Sınıf listesi yüklendiyse Kişiye özel formlar düğmesi, her öğrenci için adı ve numarası basılı, numarası kodlanmış bir sayfa üretir.", "kisiye"),
            C("Önizleme, formun nasıl görüneceğini gösterir.", "onizleme"),
        ]},
        {"g": "form-ust", "c": [
            C("Formun üst kısmına yakından bakalım."),
            C("Başlıkta kurumun adı, bölüm ve program yazar; Ayarlar'dan yüklediğiniz logo da burada yer alır.", "baslik"),
            C("Altındaki kutuda ders, sınav, tarih ve öğretim elemanı bilgileri bulunur.", "bilgi"),
            C("Öğrenci numarasını hem üstteki kutulara yazar hem de altındaki yuvarlaklarla kodlar.", "numara_yazi", "numara"),
            C("Program numarayı yuvarlaklardan okur; yazılan numara, kontrol sırasında karşılaştırmanız içindir.", "numara"),
            C("Ad soyad, sınıf ve imza kutuları elle doldurulur.", "ad", "sinif", "imza"),
            C("Kitapçık türü kutusunda öğrenci kendi kitapçığının harfini işaretler.", "kitapcik"),
            C("İşaretleme kuralları formun üzerinde yazılıdır.", "kurallar"),
        ]},
        {"g": "form", "c": [
            C("Formun dört köşesinde siyah kareler var; bunlara köşe kodları diyoruz.", "k1", "k2", "k3", "k4"),
            C("Program bu kareleri bularak kâğıdın yerini, eğikliğini ve yönünü belirler.", "k1", "k2", "k3", "k4"),
            C("Alttaki kod şeridi formun hangi sınava ait olduğunu ve doğru yönde okunduğunu doğrular.", "serit"),
            C("Cevaplar bölümünde her soru için şıklar sıralanır.", "cevaplar"),
            C("Doğru–yanlış sorularında yalnızca D ve Y yuvarlakları vardır.", "dy"),
        ]},
        {"kart": KART_KURALLAR, "c": [
            C("Sınavdan önce öğrencilere birkaç kuralı hatırlatın."),
            C("Yuvarlağın içini kurşun kalemle, tamamen doldurarak işaretlesinler.", "r1"),
            C("Her soruda yalnızca bir yuvarlak işaretlesinler; değiştirdikleri işareti iz bırakmadan silsinler.", "r2", "r3"),
            C("Numaralarını hem yazsınlar hem kodlasınlar; çok kitapçıklı sınavda kitapçık harfini işaretlemeyi unutmasınlar.", "r4", "r5"),
            C("Köşe karelerine ve alttaki şeride yazı yazmasınlar.", "r6"),
        ]},
    ]},
    {"b": "Cevap anahtarı", "sahneler": [
        {"g": "anahtar-bos", "c": [
            C("Üçüncü adım cevap anahtarıdır."),
            C("Cevap anahtarı şablonunu yazdırıp doğru şıkları doldurun; sonra taranmış PDF dosyasını ya da fotoğrafını bu alana bırakın.", "yukle"),
            C("Şablonu bu ekrandan da açabilirsiniz.", "sablon"),
            C("Birden fazla kitapçık varsa her kitapçık için ayrı şablon doldurulur ve kitapçık türü şablonun sağ üstünde işaretlenir; hepsini tek PDF olarak yükleyebilirsiniz.", "yukle"),
            C("İsterseniz hiç dosya yüklemeden, aşağıdaki yuvarlaklara tıklayarak ya da bir Excel dosyasından da anahtarı girebilirsiniz.", "ilk"),
        ]},
        {"g": "anahtar", "c": [
            C("Anahtar okununca doğru şıklar burada işaretli görünür.", "izgara"),
            C("Kitapçık sekmelerindeki işaret, o kitapçığın anahtarının tamamlandığını gösterir.", "sekmeler"),
            C("Yanında programın okuduğu sayfa durur; işaretleri karşılaştırarak kontrol edin.", "goruntu"),
            C("Yanlış okunan bir soruyu doğru şıkka tıklayarak düzeltebilirsiniz.", "izgara"),
            C("Bir soruyu iptal ederseniz o soruda bütün öğrenciler tam puan alır.", "iptal"),
            C("Anahtar tamamlanınca durum kutusu yeşile döner.", "durum"),
        ]},
    ]},
    {"b": "Sınıf listesi", "sahneler": [
        {"g": "sinif-listesi", "c": [
            C("Dördüncü adım isteğe bağlıdır, ama önerilir: sınıf listesi."),
            C("Program öğrencinin el yazısını okumaz; formda kodladığı numarayı bu listede arayarak adını bulur."),
            C("Listeyi bir Excel dosyasından yükleyebilirsiniz; bir sütunda numara, yanında ad soyad olmalı.", "dosya"),
            C("Ya da Excel'de numara ve ad sütunlarını kopyalayıp bu kutuya yapıştırın ve kaydedin.", "yapistir", "kaydet"),
            C("Sağda listeye alınan öğrenciler görünür; örneğimizde on dört öğrenci var.", "liste"),
            C("Listede olmayan ya da hatalı kodlanmış numaralar, okuma sırasında ayrıca işaretlenir."),
        ]},
    ]},
    {"b": "Kâğıtları okutma", "sahneler": [
        {"g": "kagitlar-bos", "c": [
            C("Beşinci adımda öğrenci kâğıtlarını yüklersiniz."),
            C("Bütün sınıfı tek PDF olarak, her öğrenciyi ayrı dosya olarak ya da telefonla çekilmiş fotoğraflar olarak yükleyebilirsiniz.", "birak"),
            C("Dosyaları bu alana sürükleyin ya da Dosyaları seç düğmesini kullanın; birden fazla dosyayı birlikte seçebilirsiniz.", "birak", "sec"),
            C("Fotoğrafta kâğıdın dört köşesindeki kareler görünmelidir."),
            C("Kamera ile oku düğmesi bilgisayara bağlı bir kamerayla okutmak içindir; birazdan ona da bakacağız.", "kamera"),
        ]},
        {"g": "kagitlar-dosyalar",
         "ornek": "Tarama dosyasında 11 öğrenci kâğıdı ve araya karışmış bir soru kâğıdı sayfası var; IMG_2041.jpg ise telefonla çekilmiş bir fotoğraf.",
         "c": [
            C("Dosyalar yüklenir yüklenmez okunur; durumları bu tabloda görünür.", "dosyalar"),
            C("Örneğimizde on iki sayfalık bir tarama dosyası ve bir fotoğraf yükledik.", "dosyalar"),
            C("Taramaya karışan soru kâğıdı sayfası Okunamayan sayfalar bölümüne düştü.", "okunamayan"),
            C("Okunamayan sayfa değerlendirmeye girmez; sayfanın küçük görüntüsü ve nedeni yazılır.", "kucuk"),
            C("Sayfa gerçekten bir sınav formuysa yeniden tarayıp ya da fotoğraflayıp tekrar yükleyin."),
        ]},
        {"g": "kagitlar-liste", "c": [
            C("Okunan kâğıtlar doğru, yanlış ve boş sayıları ve puanlarıyla listelenir.", "puan"),
            C("Adın yanındaki harf öğrencinin kitapçık türüdür; her kâğıt kendi kitapçığının anahtarıyla puanlanır.", "kitapcik"),
            C("Program emin olamadığı kâğıtları Kontrol edin uyarısıyla işaretler.", "uyari"),
            C("Örneğimizde üç kâğıtta uyarı var: listede olmayan bir numara, işaretlenmemiş bir kitapçık türü ve bir soruda iki işaret.", "uyari"),
            C("Kontrol bekleyen kâğıtları incele düğmesi sizi sırayla bu kâğıtlara götürür.", "incele"),
            C("Arama kutusuyla bir öğrenciyi numarasından ya da adından bulabilirsiniz.", "ara"),
        ]},
    ]},
    {"b": "Bir kâğıt nasıl okunur?", "sahneler": [
        {"kart": KART_OKUMA, "c": [
            C("Programın bir kâğıdı nasıl okuduğunu kısaca görelim."),
            C("Önce dört köşedeki kareleri bulur ve kâğıdı düzeltir; eğik taranmış ya da açıyla çekilmiş kâğıt düz hâle gelir.", "o1"),
            C("Sonra alttaki kod şeridini okur; şerit, kâğıdın doğru yönde durduğunu ve bu sınava ait olduğunu doğrular.", "o2"),
            C("Şerit okunamazsa program sayfayı tahminle okumaz; sayfa okunamayanlara düşer.", "o2"),
            C("Ardından her yuvarlağın ne kadar dolu olduğunu ölçer; numarayı, kitapçık türünü ve cevapları çıkarır.", "o3"),
            C("Son olarak cevapları kendi kitapçığının anahtarıyla karşılaştırıp puanı hesaplar; emin olmadığı durumları uyarı olarak yazar.", "o4"),
        ]},
        {"kart": KART_DURUMLAR, "c": [
            C("Her soruda dört durumdan biri ortaya çıkar."),
            C("Tek işaret varsa cevap anahtarla karşılaştırılır: doğruysa puan alır, yanlışsa almaz.", "d1"),
            C("Hiç işaret yoksa soru boş sayılır.", "d2"),
            C("Birden fazla yuvarlak işaretlenmişse soru puan almaz ve kâğıt kontrol için işaretlenir.", "d3"),
            C("Silik ya da şüpheli bir iz, kontrol ekranında sarı renkle gösterilir.", "d4"),
        ]},
    ]},
    {"b": "Kâğıtları kontrol etme", "sahneler": [
        {"g": "kontrol-numara",
         "ornek": "Mehmet Demir numarasını (202601022) kodlarken bir haneyi yanlış işaretlemiş: kâğıttan 202607022 okundu. Program listedeki en yakın numarayı öneriyor.",
         "c": [
            C("Listede bir satıra tıkladığınızda taranan kâğıt açılır; işaretler kâğıdın üzerinde renklerle gösterilir.", "kagit"),
            C("Sağ üstte puan ile doğru, yanlış ve boş sayıları yazar.", "puan"),
            C("Altında programın uyarıları sıralanır: bu kâğıttaki numara sınıf listesinde yok.", "uyarilar"),
            C("Öğrencinin elle yazdığı ad ve numara kâğıttan kesilerek gösterilir; kodlanan numarayla karşılaştırabilirsiniz.", "kesit", "no"),
            C("Program listede çok yakın bir numara bulduğu için düzeltme öneriyor; tek dokunuşla numarayı düzeltebilirsiniz.", "oneri"),
            C("Öğrenciyi sınıf listesinden de seçebilirsiniz; bu listede yalnızca kâğıdı henüz eşleşmeyen öğrenciler görünür.", "sec"),
            C("Kontrol ettim düğmesi uyarıyı kapatır ve sizi sıradaki uyarılı kâğıda götürür.", "tamam"),
        ]},
        {"g": "kontrol-cift", "c": [
            C("Bu kâğıtta yedinci soruda iki yuvarlak işaretlenmiş.", "kagit_soru"),
            C("Sağdaki cevap tablosunda yeşil doğru, kırmızı yanlış, sarı şüpheli işareti; kesikli yeşil de doğru şıkkı gösterir.", "renkler"),
            C("Öğrencinin gerçek cevabı belliyse doğru yuvarlağa tıklayarak düzeltin; işaretli yuvarlağa yeniden tıklarsanız soru boş sayılır.", "izgara_soru"),
            C("Yaptığınız her değişiklikte puan hemen yeniden hesaplanır."),
        ]},
        {"g": "kontrol-kitapcik", "c": [
            C("Bu öğrenci kitapçık türünü işaretlememiş.", "uyarilar"),
            C("Program cevapları iki anahtarla da karşılaştırdı ve en çok uyan B kitapçığını seçti.", "not"),
            C("Doğru kitapçık farklıysa harfine dokunmanız yeterli; kâğıt yeniden puanlanır.", "kitapcik"),
            C("Önceki ve Sonraki düğmeleriyle kâğıtlar arasında gezinebilirsiniz.", "gezin"),
        ]},
    ]},
    {"b": "Aynı kâğıt yeniden yüklenirse", "sahneler": [
        {"g": "tekrar", "c": [
            C("Aynı kâğıt yanlışlıkla ikinci kez yüklenirse program bunu fark eder."),
            C("Örneğimizde aynı fotoğrafı başka bir adla yeniden yükledik.", "satir"),
            C("Program kâğıdın daha önce okunduğunu yazdı ve yeniden kaydetmedi.", "not"),
            C("Böylece aynı öğrenci listede iki kez görünmez."),
        ]},
    ]},
    {"b": "Kamerayla okuma", "sahneler": [
        {"g": "kamera", "ornek": "Örnekte kamera görüntüsünden Gülşen Çetin'in A kitapçıklı kâğıdı okundu: 92 puan.", "c": [
            C("Kâğıtları tarayıcı yerine bilgisayara bağlı bir USB kamera ya da belge kamerasıyla da okutabilirsiniz."),
            C("Kâğıdı kameranın altına koyun; dört köşedeki kareler görüntüde olsun.", "goruntu"),
            C("Otomatik çek açıkken program, görüntü sabitlenince kareyi kendiliğinden alır ve okur.", "otomatik"),
            C("Okunan kâğıdın sonucu alta yazılır; ardından sıradaki kâğıdı koyabilirsiniz.", "durum", "rehber"),
            C("İsterseniz Çek ve oku düğmesiyle kendiniz de çekebilirsiniz.", "cek"),
            C("Birden fazla kamera varsa üstteki listeden seçin; işiniz bitince Bitir düğmesine basın.", "secim", "bitir"),
            C("Kâğıt kameranın altında kalsa bile ikinci kez kaydedilmez."),
        ]},
    ]},
    {"b": "Excel raporu", "sahneler": [
        {"g": "rapor", "c": [
            C("Altıncı ve son adım Excel raporudur."),
            C("Üstte okunan kâğıt sayısı, ortalama, en yüksek ve en düşük puan yazar.", "istatistik"),
            C("Sınıf listesinde olup kâğıdı bulunmayan öğrenciler de raporda Kâğıt yok notuyla listelenebilir.", "yok"),
            C("Excel raporunu oluştur düğmesine basın; rapor sınavın çıktı klasörüne kaydedilir.", "olustur", "hazir"),
            C("Kâğıt görüntülerini klasöre çıkar düğmesi, her kâğıdı öğrenci numarası ve adıyla tek klasörde toplar; itirazda aranan kâğıt kolayca bulunur.", "goruntuler"),
        ]},
        {"g": "excel", "c": [
            C("Raporun ilk sayfası Sonuçlar sayfasıdır.", "sekmeler"),
            C("Üstte ders, sınav, tarih ve öğretim elemanı bilgileri yer alır.", "bilgi"),
            C("Her öğrenci bir satırdadır: numarası, adı, kitapçık türü ve her sorudan aldığı puan.", "baslik"),
        ]},
        {"g": "excel-sag", "c": [
            C("Sağa kaydırdığınızda toplam puan ve açıklama sütunları gelir; numara ve ad sütunları yerinde kalır.", "s:Toplam Puan", "s:Açıklama"),
            C("Kâğıdı olmayan öğrencinin açıklamasında Kâğıt yok yazar.", "s:Açıklama"),
        ]},
        {"g": "excel-analiz",
         "ornek": "Örneğimizde her kitapçıkta ondan az kâğıt olduğu için ayırt edicilik sütunu boş kaldı.",
         "c": [
            C("Cevaplar sayfasında her öğrencinin işaretlediği şıklar, Soru Analizi sayfasında her sorunun istatistiği bulunur.", "sekmeler"),
            C("Güçlük sütunu soruyu doğru yanıtlayanların oranını gösterir.", "s:Güçlük (doğru oranı)"),
            C("Ayırt edicilik, yüksek puanlı öğrencilerle düşük puanlıları ayıran soruları gösterir; hesaplanması için en az on kâğıt gerekir.", "s:Ayırt Edicilik"),
            C("Şık dağılımı her şıkkın kaç kez seçildiğini, Değerlendirme sütunu da dikkat edilmesi gereken soruları gösterir.", "s:Şık Dağılımı", "s:Değerlendirme"),
            C("Kitapçıklı sınavda her kitapçık ayrı çözümlenir; Özet sayfasında da sınavın genel istatistikleri yer alır.", "s:Kitapçık"),
        ]},
    ]},
    {"b": "Bütün sınavlar ve ders notları", "sahneler": [
        {"g": "ana", "c": [
            C("Bütün sınavlar düğmesi sizi ana ekrana götürür; sınavlarınız burada listelenir.", "liste"),
            C("Arama kutusuyla ders, sınav türü, bölüm, dönem ya da öğretim elemanına göre arayabilirsiniz.", "ara"),
            C("Kopyasını aç düğmesi, sorularıyla ve sınıf listesiyle aynı sınavın yeni bir kopyasını açar; cevap anahtarı boş gelir. Bütünleme sınavı için kullanışlıdır.", "kopya"),
            C("Örneğimize, notları Excel'den aktarılan bir final sınavı da ekledik.", "sinav"),
            C("Ders notları düğmesi, bir dersin bütün sınavlarını birleştiren ekranı açar.", "notlar"),
        ]},
        {"g": "ders-notlari", "c": [
            C("Önce dersi ve dönemi seçin.", "ders"),
            C("Sınav ağırlıklarını bu derse özel değiştirebilirsiniz; örneğimizde ara sınav yüzde kırk, yarıyıl sonu yüzde altmış.", "agirliklar", "kaydet"),
            C("Geçme kuralları Ayarlar'dan gelir: örneğimizde yarıyıl sonu notu en az elli, başarı notu en az altmış olmalı."),
        ]},
        {"g": "ders-notlari-tablo", "c": [
            C("Üstte öğrenci sayısı, başarılı ve başarısız öğrenciler ve ortalama yazar.", "ozet"),
            C("Not çizelgesinde her öğrencinin sınav notları, başarı notu, harf notu ve durumu görünür.", "harf", "durum"),
            C("Devamsız kutusunu işaretlediğiniz öğrenci çizelgede devamsız olarak gösterilir.", "devamsiz"),
            C("Çizelgeyi Excel olarak alabilirsiniz; Öğrenci bazında sekmesi de bir öğrencinin bütün derslerini gösterir.", "disa"),
        ]},
    ]},
    {"b": "Raporlar ve arama", "sahneler": [
        {"g": "raporlar", "c": [
            C("Raporlar ve arama ekranı, bütün sınavlarınızdaki kâğıtlar üzerinde arama yapar."),
            C("Öğrenci numarası, ad, ders, bölüm, dönem, tarih aralığı ya da puan aralığıyla süzebilirsiniz.", "suzgec"),
            C("Sonuçlar öğrenci, ders, bölüm, program, sınav, dönem ya da öğretim elemanı bazında özetlenir.", "sekmeler"),
            C("Bulduğunuz sonuçları tek düğmeyle Excel raporu olarak alırsınız.", "disa"),
        ]},
    ]},
    {"b": "Ayarlar", "sahneler": [
        {"g": "ayarlar-sablon", "c": [
            C("Ayarlar'daki cevap kâğıdı şablonu, bundan sonra üretilen bütün formlara uygulanır."),
            C("Üst başlığı, ikinci başlığı, form başlığını ve sağ alttaki yazıyı değiştirebilirsiniz; boş bırakılan üst başlıklar sınav bilgilerinden, ötekiler varsayılan metinle doldurulur.", "basliklar"),
            C("Bilgi kutusunda hangi alanların görüneceğini, en fazla altı tane olmak üzere seçersiniz.", "alanlar"),
            C("İşaretleme kurallarını kendi cümlelerinizle yazabilirsiniz; boş bırakırsanız varsayılan metin basılır.", "kurallar"),
            C("Bu ayarlar okuma düzenini değiştirmez; daha önce basılmış formlar okunmaya devam eder."),
        ]},
        {"g": "ayarlar-logo", "c": [
            C("Formun sol ve sağ üst köşesine kurumunuzun logosunu yükleyebilirsiniz.", "logolar"),
            C("Yeni sınavlarda öğrenci numarasının kaç haneli olacağını ve varsayılan kitapçık türünü de buradan belirlersiniz.", "yeni"),
        ]},
        {"g": "ayarlar-kose", "c": [
            C("Köşe kodları bölümünde formun dört köşesine basılacak kodu seçersiniz.", "sayfa"),
            C("Sade kodların yanında Türkiye ve Atatürk, eğitim ve başarı, harfler ve rakamlar gibi gruplardan oluşan bir simge kütüphanesi vardır.", "kutuphane"),
            C("Örneğimizde dört köşeye de mezuniyet kepi simgesi seçildi.", "secili", "ayni"),
            C("Simgeli kodlar net bir tarama ya da fotoğraf ister; düşük çözünürlüklü bir tarayıcı ya da kamerada sade kodlar daha güvenlidir."),
            C("Program bütün kodları tanıdığı için farklı kodlarla basılmış eski formlar da okunur."),
        ]},
        {"g": "ayarlar-kurallar", "c": [
            C("Not kurallarında sınav ağırlıklarını, geçme sınırlarını ve harf notu tablosunu belirlersiniz.", "agirlik", "gecme", "harf"),
            C("Bütünleme notunun final notunun yerine geçmesi ya da mazeret sınavının ara sınav sayılması gibi kurallar burada açılıp kapatılır.", "gecme"),
            C("Harf tablosunda her satır, o alt sınırdan başlayarak verilen harfi ve katsayısını gösterir.", "harf"),
        ]},
        {"g": "ayarlar-yedek", "c": [
            C("Yedek al düğmesi bütün sınavları, okunan kâğıtları ve ayarları tek bir zip dosyasına kaydeder.", "al"),
            C("Bu yedeği başka bir bilgisayardaki ya da telefondaki programa Yedekten yükle düğmesiyle aktarabilirsiniz.", "geri"),
            C("Bilgisayar arızasında sınavlarınızı kaybetmemek için düzenli yedek almanızı öneririz.", "yedek"),
        ]},
    ]},
    {"b": "Telefonda kullanım", "sahneler": [
        {"g": "telefon", "c": [
            C("Program iPhone ve Samsung telefonlarda da çalışır; telefonda ekranlar dokunmaya göre düzenlenir."),
            C("Sınavlar telefonun kendi belleğinde saklanır ve çalışmak için internet gerekmez.", "telefon1"),
            C("Kâğıtlar adımındaki Kâğıt çek düğmesiyle kâğıtları arka arkaya çekersiniz; her kâğıt çekilir çekilmez okunur.", "t_cek"),
            C("Galeriden fotoğraf ya da PDF seçebilir, canlı kamerayla seri okuma da yapabilirsiniz.", "t_galeri", "t_seri"),
            C("Kontrol ekranı telefonda da aynıdır: kâğıdı görür, işaretleri düzeltirsiniz.", "t_kagit", "t_tamam"),
            C("Telefondaki sınavlar bilgisayara kendiliğinden geçmez; aktarmak için yedek dosyasını kullanın."),
        ]},
    ]},
    {"b": "Yardım ve özet", "sahneler": [
        {"g": "hakkinda", "c": [
            C("Ana ekrandaki Yardım düğmesi ekran görüntülü kullanım kılavuzunu açar; Hakkında penceresinde sürüm bilgisi yer alır.", "kutu"),
        ]},
        {"kart": KART_OZET, "c": [
            C("Özetleyelim. Sınavı tanımlayın, soruları ve puanları belirleyin, cevap kâğıdını basıp dağıtın.", "a1", "a2"),
            C("Cevap anahtarını okutun ve sınıf listesini yükleyin.", "a3", "a4"),
            C("Kâğıtları okutun, uyarılı kâğıtları kontrol edin ve Excel raporunu alın.", "a5", "a6"),
            C("Takıldığınız yerde Yardım düğmesindeki kullanım kılavuzuna bakabilirsiniz. Kolay gelsin."),
        ]},
    ]},
]
