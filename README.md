# Sınav Değerlendirme

Çoktan seçmeli ve doğru–yanlış sınavlar için Windows programı. Sınava özel optik cevap formunu ve cevap
anahtarı şablonunu üretir, taranmış ya da fotoğrafı çekilmiş kâğıtları internetsiz okur, sonuçları Excel
raporu olarak verir.

## Kurulum

1. Bu deponun **Releases** sayfasından `SinavDegerlendirme-Kurulum.exe` dosyasını indirin.
2. Çalıştırın. Yönetici yetkisi gerekmez; Python ve bütün kitaplıklar kurulumun içindedir.
3. Program imzasız olduğu için Windows “Windows kişisel bilgisayarınızı korudu” uyarısı gösterebilir:
   **Ek bilgi → Yine de çalıştır**.

Program arayüzünü kendi penceresinde gösterir; bunun için Windows 10/11 ile gelen Microsoft Edge'in
görüntüleme motorunu kullanır. İnternete bağlanmaz, hiçbir veriyi dışarı göndermez.

## Kullanım

1. **Sınav bilgileri** – üniversite / okul, bölüm, program, ders kodu, ders adı, sınav türü, tarih, saat,
   süre, derslik, akademik yıl, dönem, öğretim elemanının unvanı ve adı.
2. **Sorular ve formlar** – soru sayısını (+ / −), şık sayısını, soru türlerini ve puanları belirleyin.
   Öğrenci cevap formunu ve cevap anahtarı şablonunu PDF olarak açıp yazdırın.
3. **Cevap anahtarı** – doldurduğunuz şablonun taramasını (PDF) ya da fotoğrafını yükleyin. Okunan
   anahtar ekranda görünür; tıklayarak düzeltebilir, bir soruyu iptal edebilirsiniz.
4. **Sınıf listesi** (isteğe bağlı) – Excel listesini yükleyin ya da yapıştırın. Program öğrencinin adını,
   formda kodladığı numarayı bu listede arayarak bulur.
5. **Kâğıtlar** – bütün sınıfın tek PDF taramasını, öğrenci başına ayrı dosyaları ya da telefon
   fotoğraflarını yükleyin. Şüpheli işaretler, çift işaretler, listede olmayan numaralar “kontrol edin”
   uyarısıyla gelir; kâğıdın görüntüsü üzerinde tıklayarak düzeltirsiniz.
6. **Excel raporu** – `Sonuçlar` sayfasında her öğrenci için bir satır: Öğrenci No, Adı Soyadı,
   1. Soru … N. Soru puanları, Toplam Puan. Ayrıca `Cevaplar`, `Soru Analizi` ve `Özet` sayfaları.

**Raporlar ve arama** (ana sayfadan): bütün sınavlardaki kâğıtlar üzerinde öğrenci no, ad, ders, bölüm vb.
ile arama; ders, bölüm, program, dönem, sınav türü, öğretim elemanı, tarih ve puan aralığına göre süzme;
öğrenci, ders, bölüm, program, sınav, dönem ve öğretim elemanı bazında özetler. Ekrandaki sonuç tek tuşla
Excel raporu olarak alınır.

**Ders notları** (ana sayfadan): aynı dersin aynı dönemdeki sınavlarından (ara sınav, mazeret, kısa sınav,
final, bütünleme, tek ders) ağırlıklı başarı notunu, harf notunu ve başarı durumunu hesaplar. Ağırlıklar
dersten derse değiştirilebilir. "Öğrenci bazında" sekmesi bir öğrencinin bütün derslerini gösterir. İkisi de
Excel olarak alınır; not çizelgesindeki başarı notu, harf ve durum formüldür.

**Excel ile alışveriş.** İçe: sınıf listesi (.xlsx / .csv / yapıştırma), cevap anahtarı (soru no, cevap, isteğe
bağlı puan) ve optik formla okunmayan sınavların notları ("Yeni sınav" penceresinde "Notları Excel'den
aktarılacak" seçeneği; klasik sınav, ödev, uygulama notları ders notu hesabına girer). Dışa: sınav sonuçları,
toplu raporlar, ders not çizelgesi ve öğrenci not dökümü.

Devam şartını sağlamayan öğrenci ders notları ekranında "Devamsız" olarak işaretlenir; notu DZ olur.

**Ayarlar**: varsayılan sınav ağırlıkları (ara sınav %40, yarıyıl sonu %60), yarıyıl sonu alt sınırı (50),
geçme notu (60), yuvarlama, harf notu tablosu ve yedek alma. Varsayılanlar Tokat Gaziosmanpaşa Üniversitesi
Ön Lisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliğinden alınmıştır; kendi biriminizin güncel kurallarına
göre denetleyip değiştirin.

Sınav raporundaki "Soru Analizi" sayfası her sorunun güçlüğünü, ayırt ediciliğini ve şık dağılımını verir;
öğrencilerin çoğunun anahtardakinden başka bir şıkkı işaretlediği sorular "cevap anahtarını kontrol edin"
uyarısıyla gösterilir.

Sınavlar `Belgeler\Sınav Değerlendirme` klasöründe saklanır.

## Önceki sürümlerle basılmış formlar

Formun görünümü sürümden sürüme değişti (köşe kodları, kalın harfler, sınıf / kitapçık / imza kutularının yeri). Program
önceki sürümlerle basılmış formları alttaki şeritten tanır ve kendi düzeniyle okur; eldeki basılı formlar atılmaz.
Yeni formları okumak için programın da yeni sürümü gerekir.

## Köşe kodları

Formun dört köşesindeki siyah kare kodlar programın kâğıdı, yönünü ve eğimini bulmasını sağlar. Karenin içindeki
desen Ayarlar › Köşe kodları bölümünden seçilir:

- **Simgeli kodlar:** 16x16 hücrelik piksel simgeler; Türkiye ve Atatürk (ay yıldız, Türk bayrağı, Anıtkabir, 1881,
  1923, ATA…), eğitim ve başarı, harfler, rakamlar, şekiller, oklar, yüz ifadeleri, matematik gibi gruplarda 280 simge.
- **Sade kodlar:** 45 ayrı desen (varsayılan: “Sade kod 39”).
- Dört köşeye aynı kod da, her köşeye ayrı kod da basılabilir.

Okuyucu hangi kodun basıldığını bilmek zorunda değildir; kareyi bulur, sade kod mu simge mi olduğunu kendisi çıkarır.
Sade kodda yön koddan kesin okunur. Simgede yön alttaki kod şeridiyle doğrulanır; şerit okunamıyorsa sayfa okunmaz
(baş aşağı okuma riski alınmaz). Bu yüzden simgeli kodlar net bir tarama ya da fotoğraf ister; düşük çözünürlükte
sade kodlar daha güvenlidir.

Simge kütüphanesi `tools/simge_uret.py` ile üretilir (`sinavdeg/symbol_data.py`): elle çizilen simgeler
`tools/simge_elle.py` dosyasında, harf/rakam/şekiller programla gelen DejaVu Sans Bold yazı tipinden piksele
dökülür. Sınav kâğıdına yakışmayan işaretler ve altı köşeli yıldızlar kütüphaneye alınmamıştır.

## Yardım ve Hakkında

Ana ekrandaki **Yardım** düğmesi ekran görüntülü kullanım kılavuzunu açar (`sinavdeg/assets/kilavuz.pdf`; bilgisayarda
yeni sekmede, telefonda uygulamanın içinde). Kılavuz `tools/kilavuz_ekran.py` (ekran görüntüleri) ve
`tools/kilavuz_uret.py` (PDF) ile yeniden üretilir. **Hakkında** sürümü ve hazırlayanı gösterir.

## Aynı kâğıdın ikinci kez okutulması

Aynı öğrenci numarası, aynı kitapçık ve aynı işaretlerle ikinci kez gelen kâğıt yeniden kaydedilmez; dosya listesinde
“… kâğıt daha önce okunmuştu” diye görünür. Numara aynı, işaretler farklıysa iki kâğıt da tutulur ve “Aynı numara
birden fazla kâğıtta” uyarısıyla kontrol listesine düşer.

## Kitapçık türü, numara hanesi ve form şablonu

- **Kitapçık türü (A–D):** “Sorular ve formlar” adımında seçilir (ya da Ayarlar'da yeni sınavlar için varsayılan yapılır).
  Öğrenci formda kitapçık türünü işaretler; her kitapçığın cevap anahtarı ayrı girilir ya da yüklenir (anahtar
  şablonunda da kitapçık işaretlenir; dört sayfa tek PDF olarak yüklenebilir). Kâğıt kendi kitapçığının anahtarıyla
  puanlanır. Kitapçık işaretlenmemişse cevaplara en çok uyan kitapçık varsayılır ve kâğıt kontrol listesine düşer.
  Çok kitapçıklı sınavda formdaki kutuda yalnızca o sınavın türleri (ör. A, B) bulunur. Tek kitapçıklı sınavda kutuda
  A, B, C, D çarpılı, T (tek) hazır işaretli basılır; bunlar okunmaz, öğrencinin işaretlemesi gerekmez.
- **Öğrenci numarası:** hane sayısı Ayarlar'dan belirlenir; formdaki kutular tam o kadar olur. Sınıf listesindeki
  numaralar farklı uzunluktaysa program uyarır.
- **Form şablonu (Ayarlar):** üst başlıklar, form başlığı, bilgi kutusundaki alanlar, işaretleme kuralları, sol/sağ
  logo, sağ alttaki yazı (varsayılan “BAŞARILAR DİLERİZ.”) ve ad kutusunun altındaki kutunun etiketi (varsayılan
  “SINIF”). Şablon okuma düzenini değiştirmez; önceden basılmış formlar okunmaya devam eder.
- **Kâğıt görüntüleri:** “Excel raporu” adımındaki düğme, okunan kâğıtların görüntülerini “öğrenci no - adı soyadı”
  adıyla sınavın `cikti/Kâğıt Görüntüleri` klasörüne çıkarır (telefonda zip olarak verir).

## Kamerayla seri okuma (USB kamera, belge kamerası)

“Kâğıtlar” adımındaki **Kamera ile oku** düğmesi canlı kamera görüntüsünü açar. Sınav bir kez açılır; kâğıt kameranın
altına konur. Program formun dört köşe karesini görüp görüntü sabitlenince kareyi kendiliğinden alır, okur, sesle
bildirir ve sıradaki kâğıdı bekler (“Otomatik çek” kapatılırsa “Çek ve oku” düğmesi ya da boşluk tuşu kullanılır).
Aynı kâğıt iki kez kaydedilmez. Kâğıdın uzun kenarı görüntünün uzun kenarına gelmeli; en az 1080p kamera, tercihen
belge kamerası önerilir (görüntü çok küçükse program uyarır). Kamera izni ilk kullanımda bir kez sorulur.

Numarası kodlanmamış ya da listede olmayan kâğıt kaydedilir ve kontrol listesine düşer; inceleme ekranında numara
yazılabilir ya da **sınıf listesinden** (kâğıdı henüz eşleşmemiş öğrenciler arasından) seçilebilir.

## Telefon sürümü (iPhone ve Samsung)

Aynı program telefonda tek başına da çalışır: okuma ve hesaplama çekirdeği telefonun tarayıcısının içinde
çalışır (Pyodide), sınav verisi telefonda kalır, ilk açılıştan sonra internet gerekmez.

- Adres: depo ayarlarından GitHub Pages açıldıktan sonra `https://<kullanıcı>.github.io/<depo>/sinav/`
  (Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`).
- iPhone: adresi Safari'de açın → Paylaş → **Ana Ekrana Ekle**. Samsung: Chrome'da açın → menü → **Ana ekrana ekle / Uygulamayı yükle**.
  Uygulamayı hep ana ekrandaki simgeden açın; iPhone'da Safari sekmesi ile ana ekran uygulamasının verisi ayrıdır.
- Kâğıtlar kamerayla tek tek çekilir ya da telefonun belge tarayıcısıyla yapılan PDF yüklenir.
- Veriler yalnızca telefonda durduğu için Ayarlar → **Yedek al** ile ara sıra yedek alın. Yedek, bilgisayar
  sürümüne **Yedekten yükle** ile aktarılabilir (tersi de olur).

Kaynak `mobil/` klasöründedir: `mobil/build.py` siteyi derler, `mobil/test/e2e.mjs` telefon boyutunda Chromium
ve WebKit'te uçtan uca sınar; `.github/workflows/mobil.yml` her değişiklikte derler, sınar ve `gh-pages`
dalının `sinav/` klasörüne koyar.

## Sınırlar

- Program yalnızca kendi ürettiği formu okur. Hazır (matbaa) optik formlar desteklenmez.
- El yazısı okunmaz: öğrenci adı sınıf listesinden bulunur ya da kontrol ekranında elle yazılır.
- Tek sayfaya en fazla 150 soru (5 şıklı) sığar.
- iPhone'un HEIC fotoğrafları, kurulumda isteğe bağlı `pillow-heif` kitaplığı varsa okunur; yoksa JPG olarak
  aktarın (iPhone: Ayarlar > Kamera > Biçimler > En Uyumlu).
- Eski biçimli `.xls` dosyaları içe aktarılamaz; `.xlsx` olarak kaydedin ya da hücreleri yapıştırın.
- Fotoğrafta kâğıdın dört köşesindeki kareler görünmeli, kâğıt olabildiğince düz olmalıdır. Çok kıvrık ya
  da bulanık sayfalar “kontrol edin” uyarısı alır.

## Geliştirme

```
pip install -r requirements.txt pytest
python -m pytest tests -q          # çekirdek ve uçtan uca testler
python tests/eval_omr.py 25        # yapay taramalarla okuma doğruluğu ölçümü
python main.py                     # programı çalıştır
python main.py --selftest          # kurulumu sına
```

Windows kurulum dosyası GitHub Actions ile üretilir (`.github/workflows/build.yml`): testler çalışır,
PyInstaller programı Python ile birlikte paketler, paketlenmiş program kendini sınar, Inno Setup
kurulum dosyasını üretir ve Releases sayfasına koyar.

Yazı tipi: DejaVu Sans (Bitstream Vera türevi, serbest lisans).
