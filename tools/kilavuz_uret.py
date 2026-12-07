"""Kullanım kılavuzunu (PDF) üretir: sinavdeg/assets/kilavuz.pdf

Kullanım:  python tools/kilavuz_uret.py <ekran görüntüleri klasörü> [çıktı.pdf]
Ekran görüntülerini tools/kilavuz_ekran.py alır.
"""
from __future__ import annotations

import glob
import io
import os
import sys

from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (CondPageBreak, Image, KeepTogether, ListFlowable, ListItem, PageBreak, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import sinavdeg  # noqa: E402

SHOTS = os.path.abspath(sys.argv[1])
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "sinavdeg", "assets", sinavdeg.GUIDE_FILE)
pdfmetrics.registerFont(TTFont("K", os.path.join(ROOT, "sinavdeg", "assets", "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("KB", os.path.join(ROOT, "sinavdeg", "assets", "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFontFamily("K", normal="K", bold="KB", italic="K", boldItalic="KB")

INK, NAVY, MUTED, SOFT, LINE = colors.HexColor("#18243A"), colors.HexColor("#14213D"), colors.HexColor("#5B6577"), colors.HexColor("#EEF1F6"), colors.HexColor("#D9DFE8")
P = ParagraphStyle("p", fontName="K", fontSize=10, leading=14.6, textColor=INK, spaceAfter=5)
H1 = ParagraphStyle("h1", fontName="KB", fontSize=17, leading=21, textColor=NAVY, spaceBefore=10, spaceAfter=8, keepWithNext=1)
H2 = ParagraphStyle("h2", fontName="KB", fontSize=12, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=4, keepWithNext=1)
CAP = ParagraphStyle("cap", fontName="K", fontSize=8.4, leading=11, textColor=MUTED, alignment=TA_CENTER, spaceAfter=8)
TIP = ParagraphStyle("tip", fontName="K", fontSize=9.4, leading=13.4, textColor=INK)
LI = ParagraphStyle("li", parent=P, spaceAfter=2)
TOC = ParagraphStyle("toc", fontName="K", fontSize=10.5, leading=17, textColor=INK)
W = A4[0] - 40 * mm


def shot(name: str, width: float = W, max_h: float = 104 * mm):
    """Ekran görüntüsü (JPEG'e çevrilip küçültülür)."""
    files = [f for f in glob.glob(os.path.join(SHOTS, "*.png"))
             if os.path.basename(f) == name + ".png" or os.path.basename(f).split("-", 1)[-1] == name + ".png"]
    assert len(files) == 1, (name, files)
    im = PILImage.open(files[0]).convert("RGB")
    if im.width > 1500:
        im = im.resize((1500, round(im.height * 1500 / im.width)), PILImage.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80, optimize=True)
    buf.seek(0)
    h = width * im.height / im.width
    if h > max_h:
        width, h = width * max_h / h, max_h
    img = Image(buf, width=width, height=h)
    img.hAlign = "CENTER"
    t = Table([[img]], colWidths=[width + 2])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.6, LINE), ("LEFTPADDING", (0, 0), (-1, -1), 1), ("RIGHTPADDING", (0, 0), (-1, -1), 1),
                           ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
    t.hAlign = "CENTER"
    return t


def fig(name: str, caption: str, **kw):
    return KeepTogether([Spacer(1, 3), shot(name, **kw), Spacer(1, 3), Paragraph(caption, CAP)])


def steps(items: list[str]):
    return ListFlowable([ListItem(Paragraph(t, LI), leftIndent=16) for t in items], bulletType="1", bulletFontName="KB",
                        bulletFontSize=10, leftIndent=16, bulletFormat="%s.")


def bullets(items: list[str]):
    return ListFlowable([ListItem(Paragraph(t, LI), leftIndent=14) for t in items], bulletType="bullet", bulletFontSize=7,
                        leftIndent=14, bulletOffsetY=-1)


def tip(text: str, title: str = "İpucu"):
    t = Table([[Paragraph(f"<b>{title}:</b> {text}", TIP)]], colWidths=[W])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), SOFT), ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                           ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 7), ("LINEBEFORE", (0, 0), (0, -1), 2.2, NAVY)]))
    return KeepTogether([Spacer(1, 2), t, Spacer(1, 6)])


def p(text: str):
    return Paragraph(text, P)


SECTIONS = [
    "Program ne yapar?", "Kurulum ve ilk açılış", "Ana ekran", "Yeni sınav tanımlama", "Adım 1 – Sınav bilgileri",
    "Adım 2 – Sorular ve formlar", "Adım 3 – Cevap anahtarı", "Adım 4 – Sınıf listesi", "Adım 5 – Kâğıtları okutma",
    "Kontrol ekranı", "Adım 6 – Excel raporu", "Ders notları", "Raporlar ve arama", "Ayarlar", "Telefonda kullanım",
    "Öğrenciye söylenecekler ve tarama önerileri", "Sık karşılaşılan durumlar", "Hakkında",
]
_no = [0]


def h1(title: str):
    """Bölüm başlığı; sayfanın dibinde tek başına kalmasın diye gerekirse yeni sayfaya geçer."""
    _no[0] += 1
    assert SECTIONS[_no[0] - 1] == title, title
    return [CondPageBreak(95 * mm), Paragraph(f"{_no[0]}. {title}", H1)]


def h2(title: str):
    return [CondPageBreak(48 * mm), Paragraph(title, H2)]


def flat(items) -> list:
    out = []
    for it in items:
        out.extend(flat(it) if isinstance(it, list) else [it])
    return out


def build() -> list:
    s: list = []
    # ---------------------------------------------------------------- kapak
    s += [Spacer(1, 58 * mm), Paragraph("Sınav Değerlendirme", ParagraphStyle("t", fontName="KB", fontSize=30, leading=36, textColor=NAVY)),
          Paragraph("Kullanım Kılavuzu", ParagraphStyle("t2", fontName="K", fontSize=18, leading=26, textColor=MUTED, spaceAfter=14)),
          p("Optik cevap formu üreten, taranan ya da fotoğraflanan kâğıtları okuyan, puanlayan ve Excel raporu veren program."),
          p(f"Sürüm {sinavdeg.__version__} &nbsp;|&nbsp; Windows, iPhone ve Android"),
          Spacer(1, 16 * mm), h2("İçindekiler")]
    s += [Paragraph(f"{i + 1}. &nbsp; {t}", TOC) for i, t in enumerate(SECTIONS)]
    s.append(PageBreak())

    # ---------------------------------------------------------------- 1
    s += [h1("Program ne yapar?"),
          p("Sınav Değerlendirme, çoktan seçmeli ve doğru–yanlış sınavlarını baştan sona yürütür. Her sınav için o sınava özel "
            "cevap formunu hazırlar; öğrencilerin doldurduğu kâğıtları taramadan, fotoğraftan ya da kameradan okur; puanları "
            "hesaplar ve sonuçları Excel dosyası olarak verir. İnternet bağlantısı gerektirmez; sınavlar kendi cihazınızda saklanır."),
          p("Bir sınav altı adımda tamamlanır. Adımlar ekranın solunda sırayla durur; tamamlanan adımın numarası koyu görünür."),
          steps(["<b>Sınav bilgileri:</b> ders, tarih, öğretim elemanı gibi formun başlığına basılacak bilgiler.",
                 "<b>Sorular ve formlar:</b> soru sayısı, şık sayısı, puanlar; cevap formunu yazdırma.",
                 "<b>Cevap anahtarı:</b> doğru cevapları girme ya da doldurulmuş anahtar şablonunu okutma.",
                 "<b>Sınıf listesi:</b> öğrenci numarası ve adlarını Excel'den alma (isteğe bağlı).",
                 "<b>Kâğıtlar:</b> öğrenci kâğıtlarını okutma ve uyarı verilenleri kontrol etme.",
                 "<b>Excel raporu:</b> sonuçları, soru analizini ve kâğıt görüntülerini alma."]),
          tip("Program emin olmadığı hiçbir işareti kendiliğinden doğru saymaz. Silik, çift ya da şüpheli işaretleri ve okunamayan "
              "numaraları “kontrol bekleyen” olarak önünüze getirir; son kararı siz verirsiniz.", "Önemli")]

    # ---------------------------------------------------------------- 2
    s += [h1("Kurulum ve ilk açılış"),
          h2("Windows"),
          steps(["<b>SinavDegerlendirme-Kurulum.exe</b> dosyasını çalıştırın ve kurulumu tamamlayın.",
                 "Masaüstündeki <b>Sınav Değerlendirme</b> simgesine çift tıklayın. Program tarayıcı penceresinde açılır.",
                 "Sınavlar Belgeler klasörünüzdeki <b>Sınav Değerlendirme</b> klasöründe saklanır; klasörün yeri ana ekranda yazar."]),
          h2("iPhone"),
          p("<b>SinavDegerlendirme.ipa</b> dosyası bilgisayardan <b>Sideloadly</b> programıyla telefona yüklenir. Yükledikten sonra "
            "telefonda Ayarlar › Genel › VPN ve Cihaz Yönetimi bölümünden uygulamaya güven verin. Ücretsiz Apple hesabıyla yüklenen "
            "uygulama yedi günde bir yeniden yüklenmek ister; sınavlarınız silinmez."),
          h2("Samsung ve diğer Android telefonlar"),
          p("<b>SinavDegerlendirme.apk</b> dosyasını telefona indirip açın. Telefon “bilinmeyen kaynak” uyarısı verirse bu dosya için "
            "izin verin."),
          tip("Yeni bir sürümü eskisinin üzerine kurabilirsiniz; kayıtlı sınavlarınız ve ayarlarınız yerinde kalır. Yine de "
              "büyük değişikliklerden önce Ayarlar'dan yedek almak iyi bir alışkanlıktır.")]

    # ---------------------------------------------------------------- 3
    s += [h1("Ana ekran"),
          p("Program açıldığında bütün sınavlarınızın listesi gelir. Hiç sınav yoksa <b>İlk sınavı tanımla</b> düğmesi görünür."),
          fig("ana", "Ana ekran: sınav listesi ve üstteki düğmeler"),
          bullets(["<b>Yeni sınav:</b> yeni bir sınav tanımlar.",
                   "<b>Ders notları:</b> ara sınav, final gibi sınavları birleştirip başarı notunu ve harf notunu hesaplar.",
                   "<b>Raporlar ve arama:</b> bütün sınavlarda öğrenci, ders ya da programa göre arama yapar.",
                   "<b>Ayarlar:</b> cevap kâğıdı şablonu, köşe kodları, not kuralları ve yedekleme.",
                   "<b>Yardım:</b> bu kılavuzu açar. &nbsp; <b>Hakkında:</b> sürüm ve hazırlayan bilgisi."]),
          p("Listedeki bir sınava tıklayınca o sınavın adımları açılır. Arama kutusuna ders adı, dönem, tarih ya da öğretim elemanı "
            "yazarak listeyi daraltabilirsiniz. Yaptığınız her değişiklik kendiliğinden kaydedilir; ayrıca “kaydet” demeniz gerekmez.")]

    # ---------------------------------------------------------------- 4
    s += [h1("Yeni sınav tanımlama"),
          fig("yeni-sinav", "Yeni sınav penceresi", max_h=92 * mm),
          steps(["<b>Yeni sınav</b> düğmesine basın.",
                 "Sınavın türünü seçin: <b>Optik formla okunacak</b> (çoktan seçmeli, doğru–yanlış) ya da <b>Notları Excel'den "
                 "aktarılacak</b> (klasik sınav, ödev, uygulama gibi elle değerlendirilenler).",
                 "Ders kodunu, ders adını, sınav türünü, tarihi ve soru sayısını yazıp <b>Sınavı oluştur</b> düğmesine basın."]),
          p("Eski sınavlarınız silinmez; istediğiniz kadar sınav tanımlayabilir, istediğiniz zaman herhangi birine dönebilirsiniz.")]

    # ---------------------------------------------------------------- 5
    s += [h1("Adım 1 – Sınav bilgileri"),
          p("Buradaki bilgiler cevap formunun başlığına ve raporlara basılır: birim, bölüm, program, ders, sınav türü, tarih ve "
            "saat, süre, derslik, öğretim elemanı. Yalnızca ders kodu ve adı gereklidir; ötekileri boş bırakabilirsiniz."),
          fig("bilgiler", "Sınav bilgileri"),
          p("Alanları doldurdukça sağ üstte “Kaydedildi” yazısı belirir. Bitince <b>Devam: Sorular ve formlar</b> düğmesine basın.")]

    # ---------------------------------------------------------------- 6
    s += [h1("Adım 2 – Sorular ve formlar"),
          fig("sorular", "Soru yapısı, puanlar ve sağda formun önizlemesi"),
          h2("Soru yapısı"),
          bullets(["<b>Soru sayısı:</b> en fazla 150.",
                   "<b>Şık sayısı:</b> çoktan seçmeli sorularda 2–5 şık (A–E).",
                   "<b>Öğrenci numarası kaç haneli:</b> formdaki numara kutuları tam bu kadar olur; okulunuzdaki numara kaç haneliyse onu seçin.",
                   "<b>Kitapçık türü:</b> Tek, A–B, A–B–C ya da A–B–C–D. Tek kitapçıkta formda “T” hazır işaretli basılır."]),
          h2("Sorular ve puanlar"),
          p("Her sorunun türünü (çoktan seçmeli ya da doğru–yanlış) ve puanını ayrı ayrı belirleyebilirsiniz. <b>Puanları eşit "
            "dağıt</b> toplam puanı sorulara böler. “Soru … ile … arası” satırıyla bir aralıktaki soruların türünü ya da puanını "
            "tek seferde değiştirirsiniz."),
          h2("Formları yazdırma"),
          steps(["<b>Öğrenci formunu aç (PDF)</b> düğmesiyle formu açın, yazdırın ve öğrenci sayısı kadar çoğaltın.",
                 "<b>Cevap anahtarı şablonunu aç (PDF)</b> ile anahtar şablonunu yazdırın (bir sonraki adımda kullanılır).",
                 "Sınıf listesi yüklediyseniz <b>Kişiye özel formlar</b> ile her öğrencinin adı ve numarası basılı formlar alabilirsiniz."]),
          tip("Yazdırırken ölçeği “Gerçek boyut” ya da “Sayfaya sığdır” bırakın. Köşelerdeki dört siyah kare ve alttaki kod "
              "şeridi çıktıda eksiksiz görünmelidir; program kâğıdı bunlarla tanır. Fotokopiyle çoğaltmak sorun olmaz."),
          tip("Kâğıt okunmaya başladıktan sonra soru sayısı, şık sayısı, numara hanesi ve kitapçık türü değiştirilemez; "
              "puanları her zaman değiştirebilirsiniz.", "Dikkat")]

    # ---------------------------------------------------------------- 7
    s += [h1("Adım 3 – Cevap anahtarı"),
          p("Doğru cevapları iki yoldan biriyle girersiniz:"),
          bullets(["<b>Okutarak:</b> anahtar şablonunu kalemle doldurun, tarayın ya da fotoğrafını çekin ve <b>Dosya seç</b> ile "
                   "yükleyin. Program işaretleri okur ve ekranda gösterir.",
                   "<b>Elle:</b> “Doğru cevaplar” bölümünde her sorunun doğru şıkkına tıklayın."]),
          fig("anahtar", "Okunan cevap anahtarı solda, yüklenen sayfa sağda"),
          bullets(["Yanlış okunan ya da boş kalan soruyu tıklayarak düzeltin.",
                   "Hatalı bir soruyu <b>İptal</b> ederseniz o soruda bütün öğrenciler tam puan alır.",
                   "Birden fazla kitapçık varsa üstteki sekmelerden (A, B, C, D) her kitapçığın anahtarını ayrı girin. Doldurulmuş "
                   "anahtar sayfasında kitapçık harfi işaretliyse program anahtarı doğru sekmeye kendisi yerleştirir."]),
          p("Bütün sorular belirlenince yeşil “Cevap anahtarı tamam” yazısı görünür.")]

    # ---------------------------------------------------------------- 8
    s += [h1("Adım 4 – Sınıf listesi"),
          p("Bu adım isteğe bağlıdır ama önerilir: liste yüklenirse program okuduğu numarayı öğrencinin adıyla eşleştirir, yanlış "
            "kodlanmış numaraları fark eder ve kâğıdı olmayan öğrencileri raporda gösterir."),
          fig("sinif-listesi", "Sınıf listesi: Excel'den yapıştırma ya da dosya yükleme", max_h=100 * mm),
          steps(["Excel'deki listede öğrenci numarası ve ad soyad sütunlarını seçip kopyalayın.",
                 "Kutunun içine yapıştırın ve <b>Yapıştırılan listeyi kaydet</b> düğmesine basın. İsterseniz <b>Dosya seç</b> ile Excel dosyasının kendisini de yükleyebilirsiniz.",
                 "Liste alındığında öğrenci sayısı görünür; listeyi istediğiniz zaman yenileyebilirsiniz."])]

    # ---------------------------------------------------------------- 9
    s += [h1("Adım 5 – Kâğıtları okutma"),
          p("Sınavı bir kez seçtikten sonra yüklediğiniz her kâğıt o sınava kaydedilir; kâğıt başına ayrıca seçim yapmazsınız."),
          fig("kagitlar-bos", "Kâğıt yükleme alanı", max_h=70 * mm),
          h2("Üç okutma yolu"),
          bullets(["<b>Dosya yükleme:</b> bütün sınıfı tek PDF olarak tarayın ya da kâğıtların fotoğraflarını çekin; dosyaları "
                   "alana sürükleyin ya da <b>Dosyaları seç</b> ile verin. PDF, JPG, PNG ve TIFF okunur; birden fazla dosya seçilebilir.",
                   "<b>Kamera ile oku:</b> bilgisayara bağlı USB kamerayı ya da telefonun kamerasını kullanır. Kâğıdı kameranın altına "
                   "koyun; dört köşe göründüğünde program kâğıdı kendiliğinden çeker, sesle bildirir ve sıradakini bekler.",
                   "<b>Telefonda “Kâğıt çek”:</b> ekranın altındaki düğmeyle fotoğraf çekip hemen okutursunuz."]),
          fig("kagitlar-dosyalar", "Yüklenen dosyalar ve okunamayan sayfalar"),
          h2("Okuma bittikten sonra"),
          bullets(["<b>Yüklenen dosyalar:</b> her dosyadan kaç sayfa ve kaç kâğıt okunduğu. Dosyayı silerseniz ondan okunan kâğıtlar da silinir.",
                   "<b>Okunamayan sayfalar:</b> form olmayan ya da köşeleri görünmeyen sayfalar. Bunlar değerlendirmeye girmez; kâğıdı "
                   "yeniden tarayıp yükleyin.",
                   "<b>Okunan kâğıtlar:</b> her öğrencinin doğru, yanlış, boş sayısı ve puanı. “Sorunsuz” yazmayan satırlar kontrol ister."]),
          fig("kagitlar-liste", "Okunan kâğıtlar ve kontrol bekleyenler"),
          tip("Aynı kâğıdı yanlışlıkla ikinci kez okutursanız (aynı numara ve aynı işaretler) program onu yeniden kaydetmez ve "
              "“daha önce okunmuştu” diye bildirir. Numara aynı ama işaretler farklıysa iki kâğıdı da tutar ve hangisinin doğru "
              "olduğuna sizin karar vermeniz için ikisini de kontrol listesine alır.", "Aynı kâğıt iki kez okutulursa")]

    # ---------------------------------------------------------------- 10
    s += [h1("Kontrol ekranı"),
          p("<b>Kontrol bekleyen … kâğıdı incele</b> düğmesi uyarı verilen kâğıtları sırayla açar. Listedeki herhangi bir satıra "
            "tıklayarak da o kâğıdı açabilirsiniz."),
          fig("kontrol", "Kontrol ekranı: solda kâğıdın görüntüsü, sağda programın okuduğu değerler"),
          bullets(["<b>Kontrol edilmesi gerekenler:</b> programın bu kâğıtta neden durduğu (numara listede yok, bir soruda birden "
                   "fazla işaret, silik işaret, kitapçık işaretlenmemiş gibi).",
                   "<b>Öğrenci no:</b> yanlış kodlanmışsa elle düzeltin ya da <b>Sınıf listesinden seç</b> ile doğru öğrenciyi seçin. "
                   "Program listede çok yakın bir numara bulursa tek tıkla düzeltme önerir.",
                   "<b>Cevaplar:</b> yeşil doğru, kırmızı yanlış, sarı şüpheli işarettir. Bir yuvarlağa tıklayarak öğrencinin cevabını "
                   "değiştirirsiniz; işaretli yuvarlağa yeniden tıklarsanız soru boş sayılır.",
                   "<b>Kitapçık:</b> öğrenci kitapçık türünü işaretlememişse program cevaplara en çok uyan kitapçığı varsayar ve bunu "
                   "size sorar; gerekirse buradan değiştirin."]),
          p("Kâğıdı inceledikten sonra <b>Kontrol ettim, sıradaki</b> düğmesine basın. Bütün kâğıtlar bitince “Kontrol bekleyen "
            "kâğıt yok” yazar. Klavyede Esc tuşu listeye döndürür.")]

    # ---------------------------------------------------------------- 11
    s += [h1("Adım 6 – Excel raporu"),
          fig("rapor", "Rapor ekranı", max_h=96 * mm),
          steps(["<b>Excel raporunu oluştur</b> düğmesine basın.",
                 "Rapor hazır olunca <b>Excel dosyasını indir</b> ile açın. Dosya ayrıca sınavın klasörüne de kaydedilir."]),
          p("Raporda şu sayfalar bulunur: <b>Sonuçlar</b> (her öğrencinin puanı), <b>Cevaplar</b> (işaretlenen şıklar; doğru yeşil, "
            "yanlış kırmızı), <b>Soru Analizi</b> (her sorunun doğru cevaplanma oranı ve ayırt ediciliği) ve <b>Özet</b>."),
          p("<b>Kâğıt görüntülerini klasöre çıkar</b> düğmesi okunan her kâğıdın görüntüsünü “öğrenci no - adı soyadı” adıyla tek "
            "klasörde toplar; itiraz ya da arşiv için aranan kâğıt kolayca bulunur.")]

    # ---------------------------------------------------------------- 12
    s += [h1("Ders notları"),
          p("Ana ekrandaki <b>Ders notları</b> düğmesi aynı dersin sınavlarını (ara sınav, kısa sınav, final, bütünleme) birleştirir; "
            "ağırlıklı başarı notunu, harf notunu ve başarı durumunu hesaplar."),
          fig("ders-notlari", "Ders notları: not çizelgesi"),
          bullets(["Üstten dersi ve dönemi seçin. Ağırlıklar Ayarlar'daki varsayılanlardan gelir; bu derse özel ağırlık verip "
                   "<b>Bu ders için kaydet</b> diyebilirsiniz.",
                   "Devam şartını sağlamayan öğrenci için <b>Devamsız</b> kutusunu işaretleyin; notu DZ olur.",
                   "<b>Not çizelgesini Excel olarak al</b> düğmesi çizelgeyi formülleriyle birlikte verir.",
                   "<b>Öğrenci bazında</b> sekmesi tek bir öğrencinin bütün derslerdeki notlarını gösterir."]),
          p("Optik formla yapılmayan sınavların (klasik sınav, ödev) notlarını “Yeni sınav › Notları Excel'den aktarılacak” "
            "seçeneğiyle ekleyebilirsiniz; ders notlarına onlar da girer.")]

    # ---------------------------------------------------------------- 13
    s += [h1("Raporlar ve arama"),
          p("<b>Raporlar ve arama</b> ekranı bütün sınavların kayıtlarını bir arada gösterir. Öğrenci numarası ya da adıyla arama "
            "yapabilir; kayıtları öğrenciye, derse, programa ya da sınava göre özetleyebilir; ekrandaki tabloyu Excel'e "
            "aktarabilirsiniz."),
          fig("raporlar", "Raporlar ve arama", max_h=100 * mm)]

    # ---------------------------------------------------------------- 14
    s += [h1("Ayarlar"),
          h2("Cevap kâğıdı şablonu"),
          p("Formun üst başlıkları, form başlığı, bilgi kutusundaki alanlar, işaretleme kuralları, sol ve sağ logo, sağ alttaki "
            "yazı ve ad kutusunun altındaki kutunun etiketi buradan değişir. Öğrenci numarasının kaç haneli olacağını ve "
            "varsayılan kitapçık türünü de burada seçersiniz. <b>Örnek formu aç (PDF)</b> ile sonucu hemen görebilirsiniz."),
          fig("ayarlar-sablon", "Ayarlar: cevap kâğıdı şablonu"),
          h2("Köşe kodları"),
          p("Formun dört köşesindeki siyah kareler programın kâğıdı bulmasını sağlar. Karenin içindeki deseni kütüphaneden "
            "seçebilirsiniz: Türkiye ve Atatürk simgeleri, eğitim simgeleri, harfler, rakamlar, şekiller, oklar ve daha fazlası. "
            "<b>Dört köşede aynı kod</b> işaretliyken seçtiğiniz kod dört köşeye basılır; işareti kaldırırsanız her köşeye ayrı "
            "kod seçebilirsiniz."),
          fig("ayarlar-kose", "Ayarlar: köşe kodu seçimi"),
          tip("Simgeli kodlar net bir tarama ya da fotoğraf ister. Düşük çözünürlüklü tarayıcı ya da kamera kullanıyorsanız "
              "listenin sonundaki “Sade kodlar” daha güvenlidir. Hangi kodu seçerseniz seçin, daha önce basılmış formlar "
              "okunmaya devam eder."),
          h2("Not kuralları ve yedek"),
          p("Sınav ağırlıkları, geçme notları ve harf notu tablosu yönetmeliğinize göre düzenlenebilir. <b>Yedek al</b> bütün "
            "sınavları, okunan kâğıtları ve ayarları tek bir zip dosyasında toplar; bu dosyayı başka bir bilgisayarda ya da "
            "telefonda <b>Yedekten yükle</b> ile açarak sınavlarınızı taşıyabilirsiniz."),
          fig("ayarlar-yedek", "Ayarlar: not kuralları ve yedekleme", max_h=92 * mm)]

    # ---------------------------------------------------------------- 15
    s += [h1("Telefonda kullanım"),
          p("Telefon sürümü bilgisayardakiyle aynı adımları izler; ekran dar olduğu için adımlar üstte sırayla durur. Program "
            "telefona kurulduktan sonra internet gerektirmez; sınavlar telefonda saklanır.")]
    two = Table([[shot("t1-telefon-ana", width=62 * mm, max_h=125 * mm), shot("t2-telefon-kagitlar", width=62 * mm, max_h=125 * mm)]],
                colWidths=[78 * mm, 78 * mm])
    two.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    two.hAlign = "CENTER"
    s += [KeepTogether([two, Spacer(1, 3), Paragraph("Telefonda ana ekran ve kâğıt okutma adımı", CAP)]),
          bullets(["Kâğıtları okutmak için 5. adımda alttaki <b>Kâğıt çek</b> düğmesini kullanın; kâğıdın dört köşesi kadraja girsin.",
                   "Seri okuma için <b>Canlı kamerayla seri oku</b> düğmesine basın; telefonu sabit tutup kâğıtları sırayla gösterin.",
                   "Taranmış PDF ya da galerideki fotoğraflar için <b>Dosya ya da galeriden seç</b> düğmesini kullanın.",
                   "Excel raporu ve PDF formlar hazır olduğunda “Paylaş, yazdır ya da kaydet” seçenekleri çıkar.",
                   "Sınavları bilgisayara taşımak için Ayarlar'dan yedek alın ve yedek dosyasını bilgisayardaki programda geri yükleyin."])]

    # ---------------------------------------------------------------- 16
    s += [h1("Öğrenciye söylenecekler ve tarama önerileri"),
          h2("Öğrenciye söylenecekler"),
          bullets(["Kurşun kalemle yuvarlağın içini tamamen doldurun; tik, çarpı ya da nokta koymayın.",
                   "Her soruda yalnızca bir yuvarlak işaretleyin. Değiştirdiğiniz işareti iz bırakmadan silin.",
                   "Öğrenci numaranızı hem kutulara yazın hem de altındaki yuvarlaklara kodlayın.",
                   "Birden fazla kitapçık varsa kitapçık türünüzü mutlaka işaretleyin.",
                   "Köşelerdeki siyah kareleri ve alttaki kod şeridini karalamayın."]),
          h2("Tarama ve fotoğraf"),
          bullets(["Tarayıcıda 150–300 dpi yeterlidir; renkli, gri ya da siyah-beyaz olabilir.",
                   "Fotoğrafta kâğıdın tamamı ve dört köşesi görünsün; kâğıt düz dursun, üzerine gölge düşmesin.",
                   "Kâğıt ters ya da yan durabilir; program yönünü kendisi bulur.",
                   "USB kamerayla okumada kamerayı kâğıda dik ve sabit tutun; Full HD (1080p) kamera önerilir."])]

    # ---------------------------------------------------------------- 17
    s += [h1("Sık karşılaşılan durumlar")]
    faq = [
        ("“Form bulunamadı” uyarısı çıkıyor.",
         "Sayfada köşe karelerinden en az üçü görünmüyor ya da sayfa bir cevap formu değil. Kâğıdın tamamı görünecek şekilde "
         "yeniden tarayın ya da fotoğraflayın."),
        ("“Formun yönü anlaşılamadı” uyarısı çıkıyor.",
         "Simgeli köşe kodu kullanılan formda alt kenardaki kod şeridi okunamamış. Şeridin tamamı görünecek ve net olacak şekilde "
         "yeniden tarayın."),
        ("“Bu form bu sınav tanımına uymuyor” yazıyor.",
         "Yüklediğiniz kâğıt başka bir sınavın formu (soru sayısı, şık sayısı ya da numara hanesi farklı). Doğru sınavı açıp oraya yükleyin."),
        ("Öğrencinin numarası sınıf listesinde yok.",
         "Öğrenci numarasını yanlış kodlamıştır. Kontrol ekranında kâğıdın üstündeki elle yazılmış numaraya bakıp düzeltin ya da "
         "sınıf listesinden öğrenciyi seçin."),
        ("Aynı numara iki kâğıtta görünüyor.",
         "İki öğrenciden biri numarasını yanlış kodlamış ya da aynı öğrencinin iki ayrı kâğıdı okutulmuş olabilir. İki kâğıt da "
         "kontrol listesindedir; yanlış olanın numarasını düzeltin ya da fazlalık kâğıdın dosyasını silin."),
        ("Öğrenci kitapçık türünü işaretlememiş.",
         "Program cevaplara en çok uyan kitapçığı varsayar ve kâğıdı kontrol listesine alır. Kâğıda bakıp onaylayın ya da değiştirin."),
        ("Eski sürümle yazdırdığım formlar ne olacak?",
         "Atmanıza gerek yok. Program önceki sürümlerle basılmış formları alttaki şeritten tanır ve okur."),
        ("Bilgisayarımı değiştiriyorum.",
         "Ayarlar'dan yedek alın, yeni bilgisayara programı kurun ve Ayarlar'daki “Yedekten yükle” ile yedeği açın."),
    ]
    for q, a in faq:
        s.append(KeepTogether([Paragraph(q, H2), p(a)]))

    # ---------------------------------------------------------------- 18
    s += [Spacer(1, 6), h1("Hakkında"), fig("hakkinda", "Hakkında penceresi", max_h=70 * mm), p(sinavdeg.ABOUT),
          p(f"Sınav Değerlendirme, sürüm {sinavdeg.__version__}.")]
    return flat(s)


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("K", 8)
    canvas.setFillColor(MUTED)
    if doc.page > 1:
        canvas.drawString(20 * mm, 11 * mm, "Sınav Değerlendirme – Kullanım Kılavuzu")
        canvas.drawRightString(A4[0] - 20 * mm, 11 * mm, str(doc.page))
    canvas.restoreState()


def main() -> None:
    doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=18 * mm,
                            title="Sınav Değerlendirme – Kullanım Kılavuzu", author="Hüseyin ÖZER", subject="Kullanım kılavuzu")
    doc.build(build(), onFirstPage=footer, onLaterPages=footer)
    print(f"{OUT}: {os.path.getsize(OUT) / 1048576:.2f} MB")


if __name__ == "__main__":
    main()
