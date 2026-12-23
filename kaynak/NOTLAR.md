# Bilgi Atölyesi — proje notları (çalışma belleği)

Kullanıcı Türkçe konuşur, telefondan yazar; yanıtlar kısa ve sonuç önce olmalı.

## Ne yapılıyor
İlkokul 3. ve 4. sınıf için MEB müfredatına tam uyumlu, tablette (Lenovo, Android) internetsiz çalışan
etkileşimli eğitim uygulaması. Ayrı uygulama (Zeka Atölyesi BİLSEM uygulamasından bağımsız).

## Kullanıcının koyduğu kurallar
- Tamamen MEB programına uygun; "uydurma" ve yüzeysel olmayacak; ayrıntılı ama sade anlatım.
- Animasyonlar kısa, yumuşak, sesli anlatımla eşli: anlatılan nesne o cümlede belirir/kaybolur.
- Tutarlı tasarım dili (tek aile gibi); çocuk yaşına uygun.
- Her ders: animasyonlu sesli anlatım (İzle) → Sen dene → Test; test sonunda yanlışlar + dinlenebilir açıklama.
- Ünite sonu testi, belirli bölümlerde ara sınav, ara sınavda hataları görme ve açıklamayı dinleme.
- Her ders (Matematik, Türkçe...) için en az 3000 soruluk banka (Matematikte üreteçle; sözel derslerde elle, ünite ünite).
- Öğrenci hesapları + yönetici takibi (Zeka Atölyesi'ndeki gibi). Yönetici derslere karakter atar, ses/ton/hız ayarlar.
- 10 karakter (görseller kullanıcıdan): Zıpır sincap, Pati tekir kedi, Karabaş Kangal yavrusu, Maviş muhabbet kuşu,
  Hoplak tavşan, Tonton boz ayı, Kıpır arı, Çıtır kirpi, Taklacı güvercin, Fıstık caretta.
  Başlangıç: Matematik Zıpır, Türkçe Maviş, Fen Kıpır, Hayat Bilgisi Pati, Sosyal Karabaş, İngilizce Taklacı.
- Açılış/kapanış: "Adile Teyze" zil çalar ve yürüyüp çıkar (10 karelik şerit kullanıcıdan). Ad/görünüm konusunda
  hak uyarısı yapıldı; kullanıcı adı değiştirmedi.
- Ses: kullanıcı "uygulamaya gömülü açık kaynak Türkçe ses" istedi, işi Claude halledecek. Tablet (APK) sürümünde
  yapılacak; önce model lisansı doğrulanacak (aday: sherpa-onnx + Piper tr_TR sesleri). Web önizleme cihaz sesini kullanır.
- Kullanıcı ücretli ses istemiyor.

## Doğrulanmış MEB bilgisi (tymm.meb.gov.tr)
- 2026-27: 3. sınıf yeni Maarif Modeli programında; 4. sınıf önceki programda.
- 3. sınıf Matematik temaları: 1 Sayılar ve Nicelikler (1), 2 Sayılar ve Nicelikler (2), 3 İşlemlerden Cebirsel
  Düşünmeye, 4 Nesnelerin Geometrisi (1), 5 Nesnelerin Geometrisi (2), 6 Veriye Dayalı Araştırma.
  Tema sayfaları: /ilkokul-matematik-dersi/unite/249, 254, 264, 275, 284, 288
- 1. Tema (26 ders saati, 1000'e kadar): MAT.3.1.1 temsil/okuma/yazma; 3.1.2 basamaklar ve basamak değerleri ilişkisi;
  3.1.3 sıralama (öncelik/sonralık, onluk ve yüzlüklere göre ayırma, en yakın onluk/yüzlük); 3.1.4 ritmik sayma
  (60 içinde altışar, 70 içinde yedişer, 80 içinde sekizer, 90 içinde dokuzar, 1000 içinde onar ve yüzer; ileri-geri);
  3.1.5 tek-çift; 3.1.6 tek-çift toplamları (önce toplamı 20'den az); 3.1.7 şekil örüntüleri (en çok 6 adım);
  3.1.8 nesne sayısını tahmin (100'e kadar çokluk). Semboller: >, <.
- MEB ders kitapları "her hakkı saklı": metin/soru/şekil kopyalanmaz; içerik özgün yazılır.

## Kod (bu klasör)
- src/soru.js: okunuş (oku), Rast, soru üreteçleri TURLER (blok, yob, deger, hane, yaz, okunus, topla, cozumle, iliski).
- src/karakter.js: KARAKTERLER (ses profili: perde, hiz), krCiz. Görseller art/*.webp, build.js gömer.
- src/app.js: Kayit, Ses, bloklar (aynı ölçek!), Tw/Sahne (adım adım, sesle eşli motor), SAHNELER, Oy, Dene, Test, perde.
- build.js → dist/index.html. tools_soru.js (üreteç denetimi), tools_shot.py (uçtan uca + ekran görüntüleri).
- Önizleme (artifact): slug 2e758b13-abd4-4bfc-9740-8021341e64f2, https://claude.ai/artifact/6jkBY2SnNF9chLLKMRNuFo
- Zeka Atölyesi: /home/claude/bilsem (APK: terrazi/akil-hocasi dalı bilsem-tablet, sürüm bilsem-tablet-v1.0.5).

## Durum (16.12.2026 gece)
- Çok dersli yapı hazır: DERSLER kaydı (app.js), ders başına ilerleme (Kayit.d[id]), ortak etkinlik iskeleti (dnTur, dnBalon,
  dnGeri, dnSifirla, dnBitir; dersin etkinliği #dn-alan içine kendi arayüzünü kurar: basla/kontrol/sonraki/tikla).
- 1. konu (m3-1-1) ve 2. konu (m3-1-3, src/ders2.js: sayı doğrusu sahneleri, DeneSira) tamam, denendi, önizlemede.
- Soru bankası: 16 tür, 18.660 farklı soru; tools_soru.js her cevabı bağımsız hesapla doğruluyor (yeni tür eklenince oraya da ekle).
- Denetim betikleri: tools_soru.js, tools_shot.py (1. konu), tools_ders2.py (2. konu).
- Programdan okunan ayrıntılar (3.1.4): modeller üzerinde ileri-geri ritmik sayma; 60 içinde 6'şar, 70 içinde 7'şer, 80 içinde 8'er,
  90 içinde 9'ar, 1000 içinde 10'ar ve 100'er; örüntü bulma ve genelleme; sayı doğrusuna yerleştirme (bir seferde en çok 10 sayı);
  ön bilgi: 20 içinde 2'şer, 30 içinde 3'er, 40 içinde 4'er, 100 içinde 5'er.
- (3.1.5): tek-çift, eşit paylaşılabilme üzerinden; önce 10'a, sonra 20'ye kadar; 0 çift; ikişer sayma ile ilişki; sonra 100 ve
  1000'e kadar sayılar; konu önceki sınıflarda işlenmedi.

## Canlı karakterler (16.12.2026 gece, eklendi)
- Kullanıcı 10 karakterin hepsi için 10 karelik sayfa gönderdi (5x2, 1344x756, beyaz zemin): art/kaynak/<id>_kareler.jpg.
  Kare sırası: 0 normal, 1 göz kapalı, 2 konuşma, 3 gülme, 4 zıplama, 5 üzgün, 6 düşünme, 7 yiyecek ağızda, 8 ısırma, 9 esneme.
- tools_kare.py <id>: zemini ve gölgeyi siler (keskin kenarla sınırlı yayılma; karaktere özel AYAR ve elle işaretli ek_tohum noktaları),
  kareleri gövdeye göre hizalar, ortak kutuya kırpar → art/<id>_serit.webp, art/<id>.webp (küçük), art/serit.json (kare boyutu),
  shots/kare_<id>.png (denetim). Yeni sayfa gelirse aynı komutla işlenir.
- src/karakter.js: krCiz (iki katmanlı .kr.canli), Canli (tek zamanlayıcı): boşta göz kırpma + ara sıra yeme/esneme/gülme/düşünme;
  ses konuşurken 0-2 kareleri (yumuşak, sakin ritim); .anlatici.soruyor iken düşünme pozu; Canli.tepki(kap,'sevinc'|'uzgun').
  app.js: tepki(an, tur) yardımcı; Ses.soyle → Canli.konus(süre). build.js: KR_SERIT {w,h,src} gömer (dist ~2,15 MB).
- Sınır: konuşma için tek ağzı açık kare var; kare 2'de kol/baş pozu da değiştiği için ağız hızlı açılıp kapanmıyor, sakin ritim kullanıldı.
  Daha ince dudak hareketi istenirse karakter başına "0. kareyle aynı duruş, yalnız ağız açık" bir kare daha gerekir.
- Denetim: tools_canli.py (kareler, boşta davranış, konuşma, sevinç/üzüntü; telefon taşma 0). Önizleme sürümü 1797452499-90e9 (karakterler), 1797453645-9aec (videolu açılış; güncel).

## Adile Teyze videosu (16.12.2026 gece, eklendi)
- Kullanıcı 10 sn'lik bir video gönderdi (Gemini ile üretilmiş, 1280x720, 24 kare/sn, beyaz zemin, sesli): yürüyerek girer (0-2,5 sn),
  güler (2,5-6,5), zili çalar (6,5-8), sağdan çıkar (8-10). Asıl dosya art/kaynak/teyze_video.mp4.
- art/teyze.mp4: zemini tam beyaza çekilmiş yeniden kodlama (ffmpeg curves, libx264 crf 25, 929 KB, ses korunur). build.js TEYZE_VIDEO olarak gömer.
- app.js: perde() → perdeVideo (blob adresi, mix-blend-mode:multiply ile zemin perde rengine karışır; ekran oranına göre yerleşim, durduğu nokta
  karenin %40'ı; önce sesli dener, izin yoksa sessiz; 2,6 sn'de başlamazsa perdeSerit yedeğine döner). window.__videoYok ile yedek sınanır.
- Denetim: tools_perde.py (tablet yatay, telefon dikey, kapanış, yedek). Tarayıcı dokunmadan sesli oynatmaya izin vermediği için açılış
  önizlemede sessiz; kapanış (düğmeye dokunulduğu için) sesli. Tablet uygulamasında WebView ayarıyla açılış da sesli yapılacak
  (setMediaPlaybackRequiresUserGesture(false)).

## 3. konu: Ritmik sayma (16.12.2026 gece yarısı, tamam)
- src/ders3.js (m3-1-4): 10 sahne, 4 bölüm (altışar-yedişer; sekizer-dokuzar; geriye sayma ve kural; 1000'e kadar onar-yüzer),
  yardımcılar ritimDogru, ritimKutu, ritimSay, kutuluSahne, nokta, kucukKart; etkinlik DeneRitim (dizideki 3 boşluğu doldur, 4 tur).
- soru.js: RITIM adları + 8 tür (rsIleri, rsGeri, rsEksik, rsKural, rsVar, rsYanlis, rsOnar, rsYuzer); sorularda q.k (adım) ve q.ses
  (sesli okunacak metin, ▢ işareti olmadan) alanları var. tools_soru.js hepsini bağımsız doğruluyor: 24 tür, 19.697 farklı soru.
- Motor: Sahne.adim(say, alt, fn, ara): ara=true birikimli alt yazının ara adımı (sahnenin özet yazısına girmez). Oy.bitti artık
  D.sahneler kullanıyor (eskiden 1. konunun bölüm dizisine bakıyordu; yeni konuda yanlış yerde soru sorardı).
- Denetim: tools_ders3.py (tablet + telefon; bölüm soruları [2,4,6,9]. sahnelerden sonra; taşma 0; hata yok).
- Önizleme: başlık "Bilgi Atölyesi: 3. sınıf Matematik", sürüm 1797454541-9b47.

## 4. konu: Tek ve çift sayılar (17.12.2026, tamam)
- src/ders4.js (m3-1-5): 9 sahne, 3 bölüm (eşit paylaşma ve eşleştirme; 20'ye kadar tek-çift ve sıfır; birler basamağı kuralı, 1000'e kadar).
  Renk dili: çift mavi (CIFT), tek turuncu (TEK). Yardımcılar: elma, tabak, kutucuk, ikili, tekli, paylasSahne, seritKur.
  Etkinlik DeneTekCift: 2 tur ikişer eşleştirme + tek/çift kararı, 2 tur altı sayıyı sınıflandırma (100'e ve 1000'e kadar).
- soru.js: 7 tür (tcSec, tcBirler, tcPaylas, tcEsli, tcKac, tcArdisik, tcGrup); q.ust = sorudaki sayıların üst sınırı (20, 100, 1000).
  tools_soru.js tek/çift olmayı 2'ye bölümden kalanla yeniden hesaplıyor: 31 tür, 25.145 farklı soru metni.
- Denetim: tools_ders4.py (bölüm soruları [2,4,8]. sahnelerden sonra; taşma 0; hata yok). Önizleme sürümü 1797455186-f78e.
- Not: 16.12 gecesi oturum bir kez yeniden başladı; dosyalar yerinde kaldı. Uzun işlerde NOTLAR.md güncel tutulmalı.

## 17.12.2026 gece: karakter kesimi düzeltmeleri, sakin anlatım, ders sonu videosu
- KULLANICI CANLI İZLİYOR: baktığım ara görüntüleri görüyor ve hataları hemen yazıyor. Her kesim/üretim sonrası kaynakla YAKINDAN karşılaştır
  (tools_kare_denet.py <id> → shots/denet_<id>.png: maske dışı maviye boyanır). Küçültülmüş genel görüntüye bakıp "temiz" deme.
- Beyaz zeminli sayfalarda beyaz parçalar (güvercin bacağı, kedinin patileri, arının eldiveni) zeminle karışıp siliniyordu.
  Kullanıcı Taklacı için MAVİ zeminli yeni sayfa verdi (art/kaynak/taklaci_mavi.jpg, 2576x1449): tools_kare.py'de zemin='mavi' kipi
  (maske_mavi, kes_mavi: ton/doygunlukla ayırma, mavi yansımayı geri alma). Sonuç temiz; yeni sayfalar için mavi zemin istenmeli.
- Beyaz zeminde kalanlar için elle koruma: AYAR[...]['ek_koru'] (kutunun içine zemin yalnız tam beyazdan girer), 'ek_sil' (kutuda gölge silme),
  'ek_tohum'. Pati kare 3 ve 7, Kıpır kare 3 böyle düzeltildi. Kıpır kare 4'te kanat kenarı (hareket bulanıklığı) biraz tırtıklı kaldı.
- 11. kare (indis 10): "duruş 0. kareyle aynı, yalnız ağız açık" — agiz_karesi(): gözler göz kırpma karesinden bulunur, 2. karedeki ağız
  0. kareye yumuşak yamayla aktarılır; AGIZ sözlüğünde karaktere özel ayar. 9 karakterde düzgün; HOPLAK'ta üretilemedi (konuşma karesinde baş
  yana dönük) → serit.json'da n=10, anlatırken ağzı oynamaz. Kullanıcıdan Hoplak için tek kare istendi (aynı duruş, ağız açık, mavi zemin).
- Canli (karakter.js): anlatırken yalnız ağız (0↔10) ve göz kırpma; el hareketi (2. kare) 7-15 sn'de bir, düzensiz; anlatım sırasında ve hemen
  ardından atıştırma/esneme yok; anlatırken sallanma (CSS) kaldırıldı, nefes çok hafif. Kullanıcı isteği: "sadece göz ve ağız, arada bir el".
- Ders sonu videosu: art/kaynak/teyze_video2.mp4 → art/teyze2.mp4 (sağdan girer, soldan çıkar). app.js TEYZE = {ac, kapat} ayarları;
  "Kapat" düğmesinde oynar, yazı "Ders bitti! Güle güle, yine bekleriz." (Kullanıcı "ders bittiğinde" dedi; her konunun sonunda da
  isteyip istemediği sorulacak.) Denetim: tools_perde2.py.
- SES ŞİKÂYETİ (açık iş): kullanıcı bütün karakterlerin aynı sesle konuştuğunu söyledi. Cihazın tek Türkçe sesi kullanılıyor, ton/hız farkı
  duyulmuyor. Çözüm: gömülü ses. Denenecek: pip sherpa-onnx + GitHub sürümündeki Piper tr_TR modelleri (dfki, fahrettin, fettah), lisans
  (MODEL_CARD) okunacak; karakter başına farklı temel ses + perde kaydırma. Önizlemede cümleler önceden üretilip dosya olarak eklenebilir.
- Önizleme sürümü 1797457496-6490.

## 17.12.2026 01:00: tavşanın ağız karesi + gömülü ses denemesi (BAŞARILI)
- Hoplak: kullanıcı önden, ağzı açık, mavi zeminli tek kare verdi (art/kaynak/hoplak_agiz_mavi.jpg). tools_kare.py dis_kare(): kare 0'a şablon
  eşlemeyle oturtulur, ağzı aktarılır (AGIZ['hoplak']['dis']). Artık on karakterin hepsinde 11 kare var. Önizleme sürümü 1797457733-b3f2.
- SES: /home/claude/ses. `pip install "sherpa-onnx<2"` (1.13.8; 2.x sürümünde gömülü espeak yok, çalışmıyor). Modeller GitHub sürümünden iniyor:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-tr_TR-{dfki,fahrettin,fettah}-medium.tar.bz2 (her biri ~67 MB).
  Lisans (MODEL_CARD): fahrettin ve fettah CC0 (serbest); dfki CC BY-NC-SA 4.0 (ticari olmayan, aynı lisansla paylaş) → dfki kullanılmadı.
  betik/uret.py <model klasörü> <çıkış.wav> <hız> <metin> (python3 -I ile). Karakter sesi = temel ses + ffmpeg rubberband (perde, tempo).
  İlk tasarım (cikti/Karakter ses ornekleri.mp3 kullanıcıya gönderildi, 58 sn): zipir fettah 1.42/1.06, pati fahrettin 1.26/0.97,
  karabas fettah 1.33/1.0, mavis fahrettin 1.60/1.10, hoplak fettah 1.50/1.03, tonton fahrettin 0.84/0.92, kipir fettah 1.68/1.08,
  citir fahrettin 1.41/0.95, taklaci fettah 1.12/1.0, fistik fahrettin 1.50/0.93 (perde çarpanı / tempo). Kullanıcının onayı bekleniyor.
  Sonraki adım: onaylanınca anlatım cümlelerini karakter sesiyle üretip uygulamaya ekle (önizlemede ders başına ses dosyası; tablette
  cihazda üretim: sherpa-onnx Android + aynı modeller). Soru metinleri sınırsız olduğu için tablette cihazda üretim şart.

## Sıradaki işler
1. 1. temanın kalan konuları: tek-çift toplamı (3.1.6), örüntüler (3.1.7), tahmin (3.1.8);
   3.1.6-3.1.8 için önce tymm unite/249 sayfasından süreç bileşenlerini ve uygulama notlarını oku. Ardından ünite sonu testi.
2. Hesaplar + yönetici takibi + karakter/ses ataması.
3. Tablet APK (ayrı uygulama kimliği), gömülü ses, emülatör denemesi, sürüm yayımlama.
4. Sonra: 2. tema ve öteki dersler; ara sınavlar.

## 17.12.2026 01:30 — Sesler: cihaz sesleri, kadın/erkek eşleştirme
- Kullanıcı açık kaynak (Piper) sesleri beğenmedi → KULLANILMIYOR. İstek: cihazdaki seslere HAFİF ton farkı; iki ses varsa kadın sesi narin hayvanlara, erkek sesi uygun hayvanlara.
- karakter.js: her karaktere `cins` ('k' narin: pati, mavis, hoplak, kipir, citir, fistik; 'e': zipir, karabas, tonton, taklaci). perde 0.88–1.15, hiz 0.90–1.03 (eskisi 0.72–1.6 idi).
- app.js `Ses`: Türkçe seslerin hepsi toplanır; cins = Kayit.sesCins[voiceURI] ya da bilinen adlar (Yelda/Emel/Seda/Filiz → k, Cem/Ahmet/Tolga → e); karakter kendi cinsinden sesi alır (yoksa işaretsizler, o da yoksa hepsi; aynı cinsten karakterlere sırayla dağıtılır). API: Ses.liste(), kimin(k), cinsYaz(id,c), dinle(id).
- Ana ekranda "Sesler" kartı (#ses-liste): her ses için Dinle + "Kadın sesi / Erkek sesi" işareti, hangi karakterlerin o sesi kullandığı; tek ses varsa not.
- Denetim: tools_ses.py (iki ses, adı tanınmayan iki ses + işaretleme, tek ses) → beklenen eşleşme, taşma 0, hata yok. Öbür testler de temiz.
- Önizleme sürümü: 1797458350-0ead.
- TABLET NOTU: Android WebView'de speechSynthesis çoğu zaman dil başına TEK ses gösterir. APK'da yerel TTS köprüsü (TextToSpeech.getVoices → tr-TR seslerinin hepsi, setVoice + setPitch + setSpeechRate) yazılacak; "Sesler" kartı aynı arayüzle bu köprüye bağlanacak.

## 17.12.2026 01:50 — Karakter ses tonu ayarı (kullanıcı isteği: "her bir karakterin ses tonu ayarlanabilir olsun")
- "Sesler" kartına "Karakterlerin ses tonu" eklendi (#ton-liste): her karakter için Kalın ↔ İnce kaydırıcı (0.60–1.60, adım 0.01), Dinle düğmesi, "Tonları ilk hâline getir".
- Kayit.ton = {id: perde}; `Ses.ton(k)` ayar varsa onu, yoksa k.perde verir; `Ses.soyle` ve `Ses.dene(k)` bunu kullanır. Kaydırıcı bırakılınca kaydedilir ve karakter örnek cümleyi yeni tonla söyler.
- Denetim: tools_ton.py (kaydet, selamda/derste kullanım, yeniden açınca kalıcı, sıfırlama; tablet + telefon, taşma 0, dokunma hedefleri 44 px).
- Asıl uygulamada bu bölüm yönetici ayarlarına taşınacak (şimdilik örnek sürümde ana ekranda).
- Pati'nin türü 'Tekir kedi' → 'Sarman kedi' (kullanıcı düzeltmesi: çizim turuncu kedi).
- Önizleme sürümü: 1797458782-e925 (ton ayarı + sarman).

## 17.12.2026 02:15 — Karakter başına kadın/erkek ses seçimi; ton telefonda duyulmuyor
- Kullanıcı: "ses tonu değişmiyor, ayrıca her bir karakterin erkek ve kadın sesi olmasını da kullanıcı seçebilmelidir".
- Eklendi: "Karakterlerin sesi" listesinde her karakter için Kadın / Erkek düğmeleri (Kayit.cins = {id:'k'|'e'}; `Ses.kcins(k)`, `Ses.kcinsYaz`, `Ses.sifirla` ton + cins). `sec(k)` artık etkin türe göre ses seçer. Tek ses varsa ya da sesler işaretlenmemişse listede uyarı çıkar.
- TON: kod doğru değeri gönderiyor (tools_ton.py: u.pitch = ayar). Kullanıcının telefonunda (büyük olasılıkla iPhone, Claude uygulaması) ses motoru pitch'i uygulamıyor; daha önce de "hepsi aynı ses" demişti. Web sayfasından düzeltilemez. Kullanıcıya dürüstçe söylendi; önizlemeyi TABLETTE açıp denemesi istendi.
- APK'da yerel köprü şart: TextToSpeech.setVoice / setPitch / setSpeechRate (Android motoru tonu kendisi uygular).
- Önizleme sürümü: 1797459208-9ef2 (karakter başına kadın/erkek). Kullanıcıdan tablette deneme sonucu bekleniyor (ton değişiyor mu, kaç Türkçe ses var).

# ===== 17.12.2026 02:30 — TAM ÜRETİM KİPİ (kullanıcı talimatı) =====
Kullanıcı: "programı bu doğrultuda üretime yönelik çalıştır ve benden yeni bir komut beklemeden, tüm dersleri 3. ve 4. sınıflar için
hazırlayarak en sonunda bana tablet için kurulum dosyasını ver lütfen." → SORU SORMA, DURMA; sırayla üret; her büyük aşamada ara APK
bağlantısını SendUserMessage ile bildir; en sonda son APK. Ses ayarları "bu şekilde kalıyor" (kullanıcı bilgisayarda deniyor; ton farkı
cihaz motoruna bağlı). Pati artık "Sarman kedi".

## Dersler (kullanıcıyla belirlenen): 3. sınıf: Matematik, Türkçe, Hayat Bilgisi, Fen Bilimleri, İngilizce
##                                   4. sınıf: Matematik, Türkçe, Fen Bilimleri, Sosyal Bilgiler, İngilizce
Varsayılan karakterler: mat zipir, tur mavis, fen kipir, hay pati, sos karabas, ing taklaci.

## Üretim sırası
1. Kabuk: hesaplar (öğrenci + yönetici, ilk açılışta yönetici şifresi), sınıf → ders → ünite → konu gezinme, ünite testi, ara sınav,
   yönetici paneli (öğrenci takibi, karakter atama, sesler, ayarlar). Depolama anahtarları ba2.*.
2. Tablet APK hattı: /home/claude/akil-hocasi deposu (terrazi/akil-hocasi), YENİ DAL `bilgi-atolyesi`, paket com.bilgiatolyesi.app,
   iş akışı .github/workflows/bilgi-atolyesi.yml (bilsem-tablet.yml örnek: derle → emülatör denemesi → release). Yerel TTS köprüsü
   window.BaTTS: voices(), speak(metin, ses, hız, ton, kimlik), stop(); geri çağrılar window.__ttsReady(), window.__ttsBitti(kimlik).
   Android WebView'de speechSynthesis YOKTUR; köprü şart. İmza: ZA_KEY gizli değişkeni yoksa tek seferlik anahtar (yeni sürüm için
   eskisini kaldırmak gerekir) — kullanıcıya sonda yeniden söylenecek. Zeka Atölyesi şifresi/özeti depoya KONMAZ.
3. İçerik: 3. sınıf Matematik (6 tema) → 3. sınıf Türkçe, Hayat Bilgisi, Fen, İngilizce → 4. sınıf Matematik, Türkçe, Fen, Sosyal, İngilizce.
   Her konu: sahneler (şablonlarla), Sen dene (şablon etkinlik), soru üreteçleri (bağımsız denetimli), konu testi; ünite testi; ara sınav.

## 3. sınıf Matematik programı (tymm.meb.gov.tr, doğrulandı 17.12.2026)
- Tema 1 Sayılar ve Nicelikler (1): MAT.3.1.1–3.1.8 (3.1.1–3.1.5 HAZIR; 3.1.6 tek-çift toplamı: toplam 20'den az, nesne gruplarını
  birleştirme, önce-sonra tek/çift söyleme, T+T=Ç, Ç+Ç=Ç, T+Ç=T ve gerekçesi; 3.1.7 sayı ve şekil örüntüleri: varsayım kur, sürdür, sına;
  artma-azalma-tekrar; en çok 6 adım; 3.1.8 tahmin: önce 50'ye, sonra 100'e kadar nesne; parça-bütün; tahmin → sayma → karşılaştırma).
- Tema 2 Sayılar ve Nicelikler (2), 45 saat (unite/254): 3.1.9 bütün-yarım-çeyrek kesir gösterimi (kesir çizgisi); 3.1.10 birim kesir
  (eş parçalar, sayı doğrusunda birim kesir); 3.1.11 pay-payda ilişkisi (0-1 arası sayı doğrusu; payda 10 ve 100 çalışma kâğıtlarında);
  3.1.12 analog ve dijital saat okuma-yazma (tam, yarım, çeyrek saatler; 1 dk = 60 sn, yarım saat 30 dk, çeyrek saat 15 dk);
  3.1.13 zaman birimleri (yıl, ay, hafta, gün, saat, dakika, saniye; 1 hafta 7 gün, 1 ay ~30 gün, 1 yıl 12 ay = 52 hafta = 365 gün;
  24 saatlik gösterim; Romen rakamlı saat); 3.1.14 olay sürelerini tahmin; 3.1.15 uzunluk (cm, m, km; m↔cm dönüşümü, km-m ilişkisi;
  km ile başka dönüşüm yok) ve kütle (g, kg, ton; g↔kg dönüşümü; tonla dönüşüm yok); 3.1.16 paralar (madenî ve kâğıt paralar,
  değerce dönüştürme; önce 200 TL'ye kadar, sonra üstü). Semboller: t, km, sn.
- Tema 3 İşlemlerden Cebirsel Düşünmeye, 55 saat (unite/264): 3.2.1 toplama-çıkarmada tahmin ve zihinden işlem (toplam 1000'den az,
  2-3 toplanan, eldeli; çıkarmada onluk bozma; tahmin sonucu az/çok/eşit); 3.2.2 toplama ve çıkarma işlemleri (basamak basamak,
  birlerden başla; parantez önce; ters işlem; verilmeyen toplananı bulma); 3.2.3 çarpma-bölmede tahmin ve zihinden (2 bas × 1 bas ya da
  2 bas; 3 bas × 1 bas; çarpım tablosu 10'a kadar, 0 ve 1 dahil; bölme: 2 bas ÷ 1 bas, 100'e kadar, kalanlı ve kalansız; ×10, ×100, ÷10
  kısa yolu); 3.2.4 çarpma ve bölme işlemleri (adım adım, eldeli çarpma, kalanlı bölme, sağlama); 3.2.5 yönergeler (en çok 5 adım);
  3.2.6 problem çözme (toplama-çıkarma: en çok 3 işlem; çarpma-bölme: en çok 2 işlem); 3.2.7 problem kurma; 3.2.8 eşitliğin anlamları.
  Kavram: "kat".
- Tema 4 Nesnelerin Geometrisi (1), 21 saat (unite/275): 3.3.1 cisimler (küp, kare prizma, dikdörtgen prizma, üçgen prizma, küre,
  silindir; köşe-yüz-ayrıt; açınım YOK); 3.3.2 kenar sayısına göre şekiller (üçgen, dörtgen, beşgen, altıgen, sekizgen; kare ve
  dikdörtgenin köşegeni; üçgende köşegen yok); 3.3.3 çizim araçları; 3.3.4 çevre uzunluğunu tahmin (standart olmayan: parmak, karış,
  kalem; standart: cetvel, şerit metre; m ve cm; formül yok); 3.3.5 sıvı ölçme (litre, yarım litre; L).
- Tema 5 Nesnelerin Geometrisi (2), 10 saat (unite/284): 3.3.6 birden fazla simetri doğrusu (kare, dikdörtgen, daire; dikdörtgenin
  köşegeni simetri doğrusu DEĞİL); 3.3.7 parçası verilen simetrik şekli tamamlama (yatay, dikey doğru); 3.3.8 yönergeyle simetri, kodlama.
- Tema 6 Veriye Dayalı Araştırma, 15 saat (unite/288): MAT.3.4.1 tek veri grubu; araştırma sorusu; çetele, sıklık tablosu, nokta
  grafiği, nesne/şekil grafiği; SÜTUN GRAFİĞİ YOK; yorumlama.

## 17.12.2026 02:50 — Simge ve adıyla hitap (kullanıcı istekleri)
- SİMGE: kullanıcı Adile Teyze'nin tam boy çizimini verdi (art/kaynak/teyze_simge.jpg, 864x1152, beyaz zemin): "programın simgesi ve ikonu
  olarak da bunu kullan". tools_simge.py (python3 -I): zemin + gölge + kapalı beyaz delik temizliği, en yakın iç renkle kenar matlaması →
  art/simge_tam.png, art/teyze_tam.webp (396x600, giriş ekranı için), art/simge.webp (192, yuvarlak, mavi zemin), art/simge_64.png (sekme simgesi),
  art/android/ic_launcher_{mdpi..xxxhdpi}.png + ic_launcher_fg.png (432, uyarlanır ikon ön katmanı; arka renk açık mavi #BFD8FF).
  Kadraj: X0=214, Y0=104, BOY=580 (yüz + zil). Denetim görüntüsü shots/simge_denet.png — kesim temiz.
- ADIYLA HİTAP: "karakterler Merhaba... dedikten sonra kullanıcıya adıyla hitap edebilir mi?" → EVET: anlatımda cümle başındaki "Merhaba!"
  → "Merhaba <ad>!" (ad = öğrencinin adının ilk sözcüğü); ana ekranda selam; doğru cevapta ara sıra "Aferin <ad>!".
- ÇALIŞMA SÜRESİ + GRAFİK (kullanıcı 01:29): "kullanıcının toplamda kaç saat ders çalıştığını, o gün kaç saat çalıştığını, sınav sonuçlarını
  vs. tutacak; bunları grafikli olarak admin ekranından izleyebileceğiz" → EVET denildi. Kayit.g['YYYY-AA-GG'] = {t: saniye, d:{ders: saniye}}
  (ders ekranında, sayfa görünürken, son 3 dk içinde dokunma ya da oynayan anlatım varsa sayılır); yönetici: bugün/hafta/toplam, 14 günlük
  çubuk grafik, derse göre dağılım, sınav puanı gidişi + tablo. Grafiklerde dataviz kuralları (tek eksen, ince çubuk, doğrudan etiket, tablo).
- HAKKINDA (kullanıcı 01:35): giriş ve ana ekranda "Hakkında" düğmesi; metin AYNEN: "Bu eğitim uygulaması, Hüseyin ÖZER tarafından MEB
  müfredatına uygun şekilde (Claude) yapay zeka modeli kullanılarak geliştirilmiştir."
- KABUK YENİDEN YAPILANMA (sürüyor): src/depo.js (Depo, sha256, Yonetici, Kullanici, Ayar, Oturum, Kayit, Sure) YAZILDI; app.js yamalandı
  (Ses: Ayar + yerel köprü BaTTS; DERS_AD, SINIF_DERS, BIRIM, dersBul, birimKonulari; goster(.view); dersAc(id); derstenCik; adKat/kutla;
  Test: sınav kipi D.sinav={key,tur,n}, kayıt Kayit.s[], incele(), sonucCiz()). ders2-4 sonundaki anaCiz() kaldırıldı.
  KALAN: src/kabuk.js (giriş, ana, konular, yönetici, grafikler, hakkında, açılış), body.html, style.css, build.js sırası, yeni testler.
- GEÇİŞ (kullanıcı 01:38): başka derse / aynı dersin başka ünitesine serbest geçiş → ders sayfasında ünite düğmeleri (kaydırır) + öteki
  ders düğmeleri; kilit yok; test sonunda "Sonraki konu".
- HAYVAN SESLERİ (kullanıcı 01:41): "kemirme, ısırma, tırmalama, havlama, koklama vb. ... bazı ara davranışlarda abartmamak koşuluyla" →
  EVET denildi. Tasarım: karakter başına doğa sesi (zipir kemirme; pati mırlama/miyav; karabas koklama + kısa havlama; mavis cıvıltı;
  hoplak havuç kemirme; tonton esneme/homurtu; kipir vızıltı; citir hışırtı/koklama; taklaci kuğurtu; fistik su sesi). Yalnız ara
  davranışlarda (ye, esne, sevinç), seyrek (genel bekleme süresi), anlatım/soru sırasında ASLA, kısık; yönetici ayarında aç/kapa.
  Kaynak: önce açık lisanslı gerçek kayıt dene (ESC-50 deposu: github.com/karolpiczak/ESC-50, kısmi klonla yalnız gereken dosyalar;
  LICENSE dosyasından klip lisansını doğrula: ESC-10 alt kümesi CC BY, bütün küme CC BY-NC; atıf "Hakkında"ya), olmayanlar Web Audio ile
  sentez (kemirme = kısa gürültü patlamaları, koklama, mırlama, vızıltı, kuğurtu, cıvıltı, su). KABUKTAN SONRA yapılacak.
- GEÇİŞ (kullanıcı 01:38): öteki derslere ve ünitelere geçiş bağlantıları; hiçbir şey kilitli değil. Ders sayfasında ünite düğmeleri +
  öteki ders düğmeleri; test sonunda "Sonraki konu".
- HAYVAN SESLERİ (kullanıcı 01:42): karakterlere doğalarına uygun sesler (kemirme, ısırma, tırmalama, havlama, koklama, kanat çırpma,
  yürüme...), "bazı ara davranışlarda, abartmamak koşuluyla". Karar: sesler ÜRETİLECEK (tools_efekt.py → kısa MP3'ler, gömülü);
  yalnız anlatıcı karakter (.anlatici içindeki), anlatım yokken, yeme/esneme/sevinçte, en çok ~30 sn'de bir, kısık; yönetici ayarı
  "Karakter sesleri" (Ayar.efekt). Kullanıcıya söylendi: kayıt değil üretim, dinleyemiyorum; beğenmezse değiştiririm ya da kendi kayıtlarını koyarım.
- DURMADAN DEVAM (kullanıcı 01:43): "kotaya takılırsa sıfırlanınca kaldığı yerden devam edersin, benden yeni bir komut beklemeden programı
  tamamla ve dosyasını bana ver". send_later ile iki devam iletisi kuruldu (17.12 03:44Z ve 09:04Z; trig_01ApAYWb6i2Fy22Zeyw834G3,
  trig_017QfnpAYT4mDFPbunLe6bpP). Her devreye girişte, iş bitmediyse 5 saat sonrasına yenisini kur. İş bitince kalanları delete_trigger ile sil.
- PEŞİN ONAY (kullanıcı 01:45): "peşinen onayı veriyorum. bu program için gerekli onaylar tarafımdan verilmiştir." (Depoya gönderim, sürüm
  yayımlama, zamanlanmış devam dahil bu programın gerektirdiği işlemler için.) Uygulamanın kendi onay penceresi çıkarsa onu yine kullanıcı geçer.
- src/kabuk.js YAZILDI (giriş/hesap formları, anaCiz, konularCiz, sinavAc, grafikGun/grafikDers/grafikSinav, yönetici paneli, hakkında, baGeri,
  BA_READY günlüğü, window.__ba). build.js: soru_*.js, ders*.js, src/icerik/*.js, sablon.js otomatik eklenir; SIMGE, SURUM, EFEKT_VERI gömülür.

## 17.12.2026 06:45 (İstanbul) — DURUM (kota arasından sonra devam; 03:44Z devam iletisi çalıştı)
- KABUK TAMAM ve denendi: tools_kabuk.py (ilk kurulum, hesap, giriş, şifremi unuttum, ana, ders sayfası, konu, ünite testi, kayıt, inceleme,
  çalışma süresi, hakkında, yönetici: öğrenci listesi/gelişim grafikleri/karakter atama/sesler/ayarlar; tablet + telefon, hata yok),
  tools_tum.py (4 konu kabuk içinde TAMAM), tools_ekran.py (örnek veriyle tam sayfa görüntü). Önizleme sürümü 1797461673-4921 (başlık "Bilgi Atölyesi").
- APK HATTI ÇALIŞIYOR: /home/claude/akil-hocasi dalı `bilgi-atolyesi` (paket com.bilgiatolyesi.app; BaTTS köprüsü: voices/speak(metin, ses, hız,
  ton, kimlik)/stop; __ttsReady/__ttsBitti; ikonlar art/android). İlk sürüm: bilgi-atolyesi-v1.0.1 →
  https://github.com/terrazi/akil-hocasi/releases/download/bilgi-atolyesi-v1.0.1/BilgiAtolyesi.apk (emülatör denemeleri geçti).
  YENİ SÜRÜM ÇIKARMA: cd /home/claude/ders && node build.js && cp dist/index.html /home/claude/akil-hocasi/android/app/src/main/assets/index.html
  && cd /home/claude/akil-hocasi && git add -A && git commit -m "..." && git push  → ~7 dk sonra `gh api repos/terrazi/akil-hocasi/releases` ile bağlantı.
  İmza tek seferlik (ZA_KEY gizli değişkeni yok): yeni sürüm için eskisini kaldırmak gerekir — kullanıcıya sonda söyle.
- Zamanlanmış devam iletileri: trig_01QPwdxTP66boqZWWaftwNJS (08:45Z), trig_017QfnpAYT4mDFPbunLe6bpP (09:04Z).
- SIRADAKİ: (1) hayvan sesleri (tools_efekt.py, Canli kancası, Ayar.efekt), (2) şablon kitaplığı src/sablon.js + toplu içerik: 3. sınıf Matematik
  Tema 1 kalanlar (3.1.6, 3.1.7, 3.1.8) → Tema 2…6 → öteki dersler → 4. sınıf; her aşamada tools_tum.py + tools_soru.js, önizleme + yeni APK.
- ARA SÜRÜM YOK (kullanıcı 17.12 06:47): "Tüm dersleri ve içindeki konuları tamamla, indirmek için ara sürüm verme". → Kullanıcıya ARA APK
  BAĞLANTISI VERME; ara mesaj da gereksiz. Derlemeyi yalnız kendi denetimim için yapabilirim. Her şey bitince tek son APK.
- Hayvan sesleri üretildi: tools_efekt.py → art/efekt/*.wav|mp3, art/efekt.json (17 ses, 91 KB): kemir, kitir, sap, kokla, hav, miyav, mirla,
  civ, kanat, guru, viz, homur, hisir, sip, cik, tirmala, hop. KALAN: Efekt modülü (app.js), Canli kancası, yönetici ayarında dinleme düğmeleri.
- EFEKT bağlandı (app.js Efekt + EFEKT_KR; karakter.js boşta davranış kancası; Ayarlar'da açık/kapalı + "Sesleri dinle" düğmeleri). Denendi.
- src/sablon.js YAZILDI: konu(k) kaydı (bolumTur ile varsayılan bölüm sorusu); sahne şablonları sKart, sResim, sIki, sSira, sYazi (hepsi
  {b, kur}); yardımcılar RENK, metinCiz, kutuCiz, sKutu, sEmoji, sOk, sBaslik, sDoseme, seritAdimi; etkinlikler DeneSecim, DeneSinifla,
  DeneSayi, DeneEsle, DeneSirala (hepsinde coz()); soru kalıpları turEkle, secenekKur, soruDY, soruSinif, soruEs, soruListe, sayiSecenek.
  Resimli soru: q.svg (+ q.gk yineleme anahtarı) konu testinde, bölüm sorusunda ve sonuç listesinde gösterilir.
  İçerik dosyaları src/icerik/*.js (ad sırasıyla yüklenir; sablon.js'ten sonra). Soru türleri içerik dosyasında turEkle ile tanımlanır.
- 17.12 07:30: src/icerik/m3_1.js YAZILDI ve denendi: m3-1-6 (tek-çift toplamı; sEsToplam özel sahne; 7 tür tt*), m3-1-7 (örüntüler; sDizi,
  sBuyuyen; 7 tür or*), m3-1-8 (tahmin; sTahmin; 6 tür th*). tools_tum.py m3-1- → 7 konu TAMAM (tablet + telefon). tools_sayfa.py ile sahne
  toplu görüntüsü. tools_soru2.py: türleri sayfada üretip Python'da BAĞIMSIZ denetler (DENET sözlüğü; ek denetçiler denet/*.py: `@denet('tur')`
  ile, sayilar(), dogru(), tek() hazır) → 51 tür, 20 özel denetçi, sorun yok; 3|mat ≥ 11.731 farklı soru.
- TEMA 1 TAMAM (7 konu). SIRADAKİ: Tema 2 (9 konu): m3-2-1 bütün-yarım-çeyrek, m3-2-2 birim kesir, m3-2-3 pay-payda, m3-2-4 saat okuma,
  m3-2-5 zaman birimleri, m3-2-6 süre tahmini, m3-2-7 uzunluk, m3-2-8 kütle, m3-2-9 paralar. Ortak çizim kiti: src/icerik/a_kit.js
  (kesir, saat, cetvel, para çizimleri; kesirHtml: metindeki a/b → alt alta kesir; seste "dörtte üç" okunur).
- 17.12 07:12 YENİ İSTEKLER: (1) "Derslerin arasına ilave olarak Kur'an okuma öğretimi için ders koy 3. ve 4. sınıfa. Birbirinin devamı olsun."
  → ders kodu 'kur' ("Kur'an Okuma"), iki sınıfta da SINIF_DERS'e eklendi; varsayılan karakter taklaci (İngilizce → hoplak); bu derste hayvan
  sesi YOK (Efekt.olay). Plan: 3. sınıf: harfler (5-6 konu), yazılış biçimleri, üstün-esre-ötre; 4. sınıf: tekrar + cezm, şedde, tenvin, med
  harfleri, kelime ve kısa sure okuma. Kullanıcıya söylendi: MEB 3-4 zorunlu dersi değil, yaygın elif-ba sırası; Türkçe ses Arapça sesleri
  çıkaramaz → tablette Arapça ses varsa köprüyle onu kullan (BaTTS'e dil desteği eklenecek), yoksa harf adları Türkçe; sure metni doğrulanmış
  kaynaktan AYNEN (npm quran-json ya da Tanzil; kendi bilgimle karşılaştır); meal için telifli çeviri KULLANMA (kendi kısa açıklamam).
  (2) "Tüm sınıflar için hangi derslerin aktif edileceğini admin belirleyebilsin" → YAPILDI: Ayar.aktif/aktifYaz (kapali['sınıf|ders']),
  acikDersler(sinif); yönetici "Dersler" sekmesi (eski Karakterler): sınıf sınıf Açık/Kapalı + karakter atama.
- 17.12 07:50: src/icerik/a_kit.js (kesirIc/kesirSvg/sKesirModel/kesirYaziCiz/sKesirYazi/kesirDogruIc/kesirDogruSvg, saatYuzIc/saatIbreIc/
  saatSvg/dijitalSvg/saatOku/SAAT_AD/SAAT_I/SAAT_E/ROMEN, cetvelSvg, paraIc/paraSvg/sPara/paraAd, sSvg) ve src/icerik/m3_2a.js YAZILDI:
  m3-2-1 (ky*), m3-2-2 (bk*), m3-2-3 (pp*); denet/m3_2a.py. tools_tum m3-2- TAMAM; tools_soru2: 71 tür, 40 özel denetçi, sorun yok.
  app.js: ciz() dönme (e.a) + don(); ksr() metindeki a/b → alt alta kesir; kesirSes() seste "dörtte üç".
  KALAN Tema 2: m3-2-4 saat, m3-2-5 zaman birimleri, m3-2-6 süre tahmini, m3-2-7 uzunluk, m3-2-8 kütle, m3-2-9 paralar.

## 17.12.2026 ~11:30 — 3. sınıf Matematik Tema 2 ve Tema 3 TAMAM (28 konu)
- Tema 2 (birim 1): m3-2-1..9 hazır. Dosyalar: src/icerik/m3_2a.js (kesirler), m3_2b.js (saat sa*, zaman birimleri zb*, süre tahmini st*;
  sSaat şablonu), m3_2c.js (uzunluk uz*, kütle kt* + teraziSvg, paralar pr*). Denetçiler: denet/m3_2a.py, m3_2b.py, m3_2c.py.
- Tema 3 (birim 2): m3-3-1..12 hazır. Dosyalar: src/icerik/a_kit3.js (ALT ALTA İŞLEM MOTORU: toplaPlan/cikarPlan/carpPlan → adım adım
  anlatım + rakamların sırayla belirmesi; sIslem(b, başlık, a, c, '+'|'−'|'×', şerit); sIslemGenel(ogeler, adimlar); sBolme(b, başlık, a, c,
  şerit, sağlama) Türkiye bölme gösterimi; islemSvg(üst, alt, op, sonuç) — ■ = "?" kutusu), m3_3a.js (tp* toplamada tahmin/zihin, ck* çıkarma,
  ti* toplama işlemi, ci* çıkarma işlemi), m3_3b.js (tr* ters işlem/verilmeyen/parantez, ct* çarpım tablosu + sTablo + diziSvg, cm* çarpma
  işlemi (2 bas × 2 bas sahnesi elle), ko* kısa yol/zihinden/tahmin), m3_3c.js (bl* bölme, yn* yönergeler, pb* problemler, es* eşitlik +
  teraziIfadeSvg). Denetçiler: denet/m3_3a.py, m3_3b.py, m3_3c.py.
- app.js kesirSes(): sesli okumada + − × ÷ = ≠ < > → · ▢ işaretleri sözcüğe çevrilir (artı, eksi, çarpı, bölü, eşittir…). Boşluklu (▢)
  sorularda ayrıca `ses` alanı verilir (genel denetim: ses içinde ▢ olmamalı).
- sayiSecenek adayları sırayla alır → çeşitlilik için adaylar r.shuffle ile verilir.
- SVG metinde art arda boşluk tek boşluğa iner → ayırıcı olarak " · " kullan. sYazi kutulu satır en çok ~44 karakter (yoksa iki satıra
  bölünüp kutudan taşar).
- tools_sayfa.py, tools_tum.py <önek> --goruntu ile alınan görüntüleri kullanır (önce onu çalıştır).
- DURUM: tools_tum.py m3- → 28 konu TAMAM (tablet + telefon). tools_soru2.py → 3|mat 195 tür, 158 özel denetçili, 0 sorun, ≥38.400 farklı soru.
- SIRADA: Tema 4 (birim 3; 3.3.1 cisimler, 3.3.2 şekiller ve köşegen, 3.3.3 çizim araçları, 3.3.4 çevre tahmini/ölçme, 3.3.5 litre),
  Tema 5 (birim 4; 3.3.6-8 simetri), Tema 6 (birim 5; 3.4.1 veri: çetele, sıklık tablosu, nokta grafiği, nesne/şekil grafiği; SÜTUN YOK).
  Sonra 3. sınıf Türkçe, Hayat Bilgisi, Fen, İngilizce, Kur'an; 4. sınıf dersleri. Ara APK verilmeyecek; en sonda tek kurulum dosyası.

## 17.12.2026 08:28 (İstanbul) — KULLANICI İSTEĞİ: çocuk figürleri
- "bu ders için iki çocuk figürü ekleyeceğiz, biri kız biri erkek çocuk olacak, admin bunlardan istediğini seçebilecek. olur mu"
  → EVET denildi. Varsayım (kullanıcıya yazıldı): "bu ders" = Kur'an Okuma. Anlatıcı olarak hayvanlar yerine kız / erkek çocuk figürü;
  yönetici "Dersler" bölümünden seçer. Görselleri kullanıcı gönderecek (hayvan şeritleriyle aynı düzen: ağız kapalı/açık, göz kırpma).
  YAPILACAK: karakter.js'e iki karakter yuvası (kiz, erkek; cins 'k' / 'e'), yalnız 'kur' dersinde seçilebilir (öteki derslerde hayvanlar),
  Ayar.kar.kur varsayılanı 'kiz'; görsel gelene kadar yer tutucu KULLANMA (dersi kapalı tut ya da görseller gelince aç).
- Tema 4 (m3-4-1..5) TAMAM: a_kit4.js (cisimIc/cisimVeri, SEKIL, kagitSvg, kenarliSvg, kapIc), m3_4.js, denet/m3_4.py.
- Tema 5 yazıldı (a_kit5.js: motifSvg, simetriSvg, yolSvg/kod*, tabloSvg, noktaGrafikSvg, sekilGrafikSvg; m3_5.js) — DENENMEDİ, sıradaki iş:
  node build.js; tools_tum.py m3-5- --goruntu; denet/m3_5.py; sonra Tema 6 (m3_6.js: veri; her şekil/nokta 1 veri; sütun grafiği YOK).

## 17.12.2026 08:35–09:00 (İstanbul) — EMİN ve EMİNE (dinî derslerin çocuk figürleri)
- Kullanıcı iki sayfa gönderdi (Gemini ile üretilmiş, 12'şer duruş, açık mavi geçişli zemin): art/kaynak/cocuk_erkek.jpg → EMİN, cocuk_kiz.jpg → EMİNE
  (adları kullanıcı verdi: "bu karakterlerin ismi Emin ve Emine olsun"). İlk gönderdiği 11 duruşlu sayfalar GEÇERSİZ; yenileri kullanılıyor.
- KURAL (kullanıcı 08:52): "bu iki çocuk karakteri sadece dini derslere özel olsun, diğer derslerde kullanılamasın, dini derslerde ise hayvan
  karakterleri kullanılamasın" → karakter.js: DINI_DERS = ['kur', 'din']; krSecenek(ders); depo.js Ayar.kar(ders) izinli olmayan kaydı yok sayar;
  kabuk.js "Dersler" sekmesindeki seçim listesi krSecenek ile; ana ekranda karşılayan karakter dinî olmayan ilk dersin karakteri.
  AYAR_VARSAYILAN.kar.kur = 'emin'.
- Kullanıcı isteği (08:41): normal duruşla aynı iki kare vardı → "uygun ağzı açık figürden ağzı alıp montaj yap" → YAPILDI: tools_cocuk.py
  montaj(): verici yüz ölçek+dönme+kaydırma ile normal yüze oturtulur (skimage match_template), yalnız fark bölgesi aktarılır.
  Ağız: el sallayan duruştan (benzerlik 0.97 / 0.96). Göz kırpma: kitaba sarılan duruştan (0.71 / 0.84) — yakından bakıldı, iki figürde de temiz.
- Kullanıcı isteği (08:42): "benzer sahneler yan yana olmalı" → şerit sırası: 0 normal, 1 göz kapalı, 2 ağız açık, 3 konuşma, 4 el sallama,
  5 kitabı gösterme, 6 okuma, 7 düşünme, 8 gülerek okuma, 9 kitaba sarılma, 10 rahlede okuma, 11 dua, 12 yürüme, 13 zıplama (n=14, hücre 288x397).
- tools_cocuk.py <emin|emine> (python3 -I): zemin ayırma = yerel zemin rengine göre ton/parlaklık + gölge kuralı (B−G ≥ 15; camgöbeği yelek
  seçilmez) + ince çizgiler zemin sayılmaz (kol kopmasın) + bacak arası boşluklar + ayak hizasında mavi artık temizliği + 4 piksel kenar
  matlaması. Çıktı: art/<id>_serit.webp (~245 KB), art/<id>.webp, art/serit.json (cocuk: 1), shots/cocuk_<id>.png, shots/cocuk_<id>_yuz.png.
- Canli (karakter.js): çocuk şeridi için ayrı rol ve sıra tabloları (SIRA_C, BOS_C, ROL_C): anlatırken yalnız ağız (2) ve göz (1) oynar, seyrek el
  hareketi (3); boşta: okuma, kitabı gösterme, sarılma, rahle, dua, gülme; doğru cevapta zıplama + gülme; yanlışta düşünme; "Merhaba" ile başlayan
  anlatımda el sallama (Canli.selam, app.js Ses.soyle içinden). build.js krIds'e emin, emine eklendi. Görsel denetim: tools_cocuk_ekran.py.
- DURUM: tools_kabuk.py t → hatasız (sesler sekmesinde 12 karakter). Tema 6: m3_6.js + denet/m3_6.py yazıldı; tools_tum m3-6 sürüyor,
  tools_soru2.py çalıştırılacak. Sonra: 3. sınıf matematik ünite sonu/ara sınav denetimi, önizleme güncelleme, ardından Türkçe.

## 17.12.2026 09:03 (İstanbul) — KULLANICI İSTEĞİ: PENALTI OYUNU (mini oyun)
- "minik oyun ekleme şansımız var mı… penaltı oyunu. aslan şut çekiyor olsun ve kartal kalede kurtarıyor olsun. kullanıcı kalede atacağı yeri
  işaretleyip topu göndermeli. program bunu kurtarmaya çalışmalı. bir de tam tersi: şutu program çekip kalede kullanıcı kurtarmaya çalışmalı.
  sana figürleri versem?" → EVET denildi. Kullanıcı figürleri gönderecek. İstenen duruşlar (kullanıcıya yazıldı): ASLAN (arkadan/yan-arkadan):
  bekleme, koşu adımı, vuruş anı, sevinme, üzülme. KARTAL (önden): hazır bekleme, yana alçak uçuş, yana yüksek uçuş, yukarı sıçrama, ortada
  topu tutma, sevinme, üzülme (yana uçuş tek yön; öteki yön aynalanır). Top ayrı; yoksa ben çizerim.
- Söz verilen tasarım: iki kip ("Sen at" / "Sen kurtar"), 5 atışlık seri, skor tabelası, gol ve kurtarış sevinçleri; ana ekranda "Oyun" köşesi;
  yönetici açıp kapatabilir ve günlük oyun süresini sınırlayabilir (Ayar.oyun = {acik, dk}). Tek sahne: kale bize dönük, aslan önde.
  Figürler gelince: tools_oyun.py (kesim) + src/oyun.js. Figür gelmeden yer tutucuyla YAYIMLAMA.
- 3. sınıf Matematik: tools_tum.py m3- → 39 konu TAMAM (tablet + telefon); tools_soru2.py → 272 tür, 216 özel denetçili, 0 sorun, ≥49.865 soru.
  Tema 6 sahneleri görüldü (shots/_m3_6.png), sorun yok. tools_kabuk.py t → hatasız.

## 17.12.2026 09:05–09:50 (İstanbul) — PENALTI OYUNU YAPILDI (ödül oyunu)
- Kullanıcı iki sayfa gönderdi (Gemini, 2576x1449, 5x4 duruş, mavi zemin): art/kaynak/aslan.jpg (yandan görünüm, çoğu karede top), art/kaynak/kartal.jpg
  (her karede kale + ağ + top). İstekler (hepsi yapıldı):
  (1) "oyunu sadece sınav sorularının tamamını ya da adminin belirlediği yüzde miktarını bildiğinde aktif et; tüm soruları doğru bilirse 3 el üst üste
      5'er penaltı çekme hakkı" → Odul.kontrol(d, n) (Test.bitir içinde; yanlışları yeniden çözmek sayılmaz). Ayar.oyun = {acik, yuzde: 100, gunluk: 3, ses}.
      Kayit.oyun = {el, gun, bugun, gol, kurt, oynanan}. El hakkı elin BAŞINDA düşer (yarıda çıkıp baştan oynama olmasın).
  (2) "gol olduğunda sevinme sesleri, stat sesleri, tezahüratlar; küçük müzikler" → OyunSes (Web Audio ile üretim: düdük, vuruş, tribün uğultusu,
      kalabalık sevinci / hayıflanması, alkış, tezahürat ritmi, ezgiler giris/gol/iyi/orta/az). Dinleyemiyorum; kullanıcıya söylendi.
  (3) "kalenin üzerinde imleç kırmızı yuvarlak içinde artı tarzında hedef imleci gibi görünmeli; tıklayınca aslan o alana vurur, kartal kurtarmaya çalışır"
      → .oy-nisan (kırmızı halka + artı), fareyle gezer / parmağın altında görünür; pointerup = şut. Ayrı şut düğmesi YOK.
  (4) "uzan ve uzan_ust aynı" → uzan_ust çıkarıldı, yerine 'ters' (3. sıra 2. kare).
- tools_oyun.py (python3 -I): aslan = mavi zemin anahtarı + top parçası; kartal = kale çerçevesi 20 karenin ortak kalıbından çıkarılır (beyaz şerit direğin
  iki yanına da taşıyorsa kartalın parçasıdır), ağ zaten zemin sayılır; top Hough ile; 'hazir' karesinde topun kapattığı kol karşı taraftan aynalanır;
  KUYRUK_SIL = direğin kestiği kuyruk tüyü artıkları için elle dikdörtgenler. Çıktı: art/oyun/*.webp (26 kare + top, ~310 KB), art/oyun.json.
  Aslan kareleri: yerlestir, hazir, kos, geril, vur (toplu; top merkezi bağlama noktası), savur, savur2, izle, sevin1-4. ASLANDA ÜZGÜN POZ YOK (kullanıcıya söyle).
  Kartal kareleri: hazir, kurtar_ust/orta/alt, tut, ayak (toplu), yumruk, uzan, ters, uzan_alt, uzgun_otur/diz/yat/bak.
- src/oyun.js: Odul, OyunSes, OyFig (kareler üst üste, yalnız etkin kare görünür), Oyun (sahne 1000x640; kip 'at' / 'kurtar'; sutCek, aslanSut, kurtarDokun,
  vurusDizisi, kartalDal, varis, elBitir), oyunKartCiz (ana ekran kartı). build.js OYUN_VERI gömer. body.html #v-oyun, #a-oyun. kabuk.js: Ayarlar'da
  "Ödül oyunu: penaltı" kartı (aç/kapa, yüzde 60-100, günlük sınır, sesler, "Oyunu dene"), baGeri, __ba.Oyun/Odul/OyunSes.
  "Sen at": kurtarma olasılığı merkeze yakın yüksek (0,66), köşede düşük (0,14); direğe 27 birimden yakın şut %40 direkten döner.
  "Sen kurtar": top 1080→840 ms'de gelir; dokunuş hedefe 82 birimden yakınsa kurtarış.
- Denetim: tools_oyun_dene.py [tp] → tablet + telefon hatasız (ödül, kilit, iki kip, nişangâh, gol/kurtarış/direk, el sonu, geri tuşu, yönetici ayarları).
  tools_kabuk.py t hatasız. dist 6793 KB. ÖNİZLEME GÜNCELLENDİ: sürüm 1797489944-49d4.
- SIRADA: 3. sınıf Türkçe (program doğrulaması tymm.meb.gov.tr), sonra öteki dersler. Dinî ders kuralı için otomatik deneme eklenecek.
- 09:49 kullanıcı: "inceltme işaretlerini okumuyor mu? Madenî paralarımızı maden paralarımız olarak okudu" → app.js kesirSes(): â î û sese işaretsiz gider
  (ekranda yazım değişmez). Denendi. Önizleme sürümü 1797490224-76a7.

## 3. SINIF TÜRKÇE — doğrulanmış program (tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi/4; tema sayfaları /ilkokul-turkce-dersi/unite/N)
8 tema, her temada 4 okuma + 1 dinleme metni; beceri alanları Dinleme/İzleme (T.D.3), Konuşma (T.K.3), Okuma (T.O.3), Yazma (T.Y.3).
Her temada yinelenen: başlık-görsel inceleme ve tahmin, ön bilgi, konu, ana fikir/ana duygu, karakter-olay-bilgi-duygu açıklama, sözcükleri yerinde kullanma,
noktalama (nokta, kesme, virgül, iki nokta, ünlem, tırnak, soru işareti, kısa çizgi, konuşma çizgisi, yay ayraç, üç nokta, eğik çizgi), dinleme/konuşma kuralları.
Temaya özgü vurgular:
- T1 Değerlerimizle Yaşıyoruz (unite/354, 31 saat): olayların sonrasını/sırasını tahmin, öneri sunma, bağlamdan sözcük anlamı tahmini (sözlükle karşılaştırma),
  olayı kendi ifadeleriyle yazma, BÜYÜK HARF, noktalamaya dikkat ederek okuma, nezaket ifadeleri. Kavramlar: adalet, dürüstlük, dostluk, sabır, saygı, sevgi,
  sorumluluk, tasarruf, yardımseverlik...
- T2 Atatürk ve Kahramanlarımız (360, 31): ZIT ve EŞ ANLAMLI sözcükler, doğruluk-gerçeklik karşılaştırma, olayları belirleme, sınıflandırma, karşılaştırma
  (benzerlik/farklılık), NEDEN-SONUÇ, KISALTMALARA gelen ekler, mektup/tebrik kartı, imza, vurgu-tonlama, jest-mimik. Kavramlar: cumhuriyet, Çanakkale Zaferi,
  İstiklal Marşı, millî bayramlar, Millî Mücadele, Mustafa Kemal Atatürk, şehitlik, gazilik, vatanseverlik.
- T3 Doğayı Tanıyoruz (381, 31): olayların öncesini tahmin, SINIFLANDIRMA, zıt/eş anlamlı kullanma, ZAMAN İFADELERİ (geçmiş, şimdiki, gelecek), YÖNERGE yazma,
  YAZMA PLANI, eksik bölümü tamamlama, büyük harf, hataları fark etme. Kavramlar: afetlere hazırlık, canlılar, çevre, doğal kaynaklar, doğa olayları, tasarruf.
- T4 Bilgi Hazinemiz (387, 31): metinlerdeki iletileri karşılaştırma, BAĞLAMA ÖGELERİ (ile, ve, veya, ya da, ama, çünkü), neden-sonuç, kendi cümleleriyle anlatma,
  örneklendirme, MEKTUP-DİLEKÇE-TEBRİK-ANLIK İLETİ (istek, şikâyet, öneri), yazışmayı başlatma-sürdürme-bitirme, yazıdaki HATALARI bulma-düzeltme.
  Kavramlar: kitaplar, kütüphaneler, okuma sevgisi, edebî şahsiyetler, dil sevgisi.
- T5 Yeteneklerimizi Kullanıyoruz (391, 30): ÇIKARIM, BENZETME, söylem-görsel ilişkisi, konuşma planı ve sunum, bilginin KAYNAĞINI yazma, görsellerle
  açıklayıcı yazı, dijital araçlar. Kavramlar: sanat, spor, oyun, merak, özgünlük.
- T6 Bilim Yolculuğu (395, 30): ATASÖZLERİ, DEYİMLER, GERÇEK ve MECAZ anlam, okuma/dinleme stratejisi ve metin seçimi, görüşe katılıp katılmama (nedenleriyle),
  yazı türleri (öyküleme, bilgi raporu, açıklama, tartışma), çevrim içi yazışma. Kavramlar: bilim insanı, deney, icat, keşif, mucit, kodlama, kıtalar.
- T7 Millî Kültürümüz (396, 30): katılmadığı görüşe öneri, görsellerden konuşma/yazı içeriği, ÖYKÜLEYİCİ yazı, özetleme, karakter betimleme, konuşma planı.
  Kavramlar: bayrak, millî ve manevi değerler, tarihî eserler, Türkçe, vatan.
- T8 Hak ve Sorumluluklarımız (393, 30): NOKTALAMANIN içerikle ilişkisi (anlam ve duygu), PEKİŞTİRMELİ sözcükler, ayrıntılı yönerge, okuma/yazma/konuşma ortamı,
  çevrim içi okuma. Kavramlar: çocuk hakları, demokrasi, eşitlik, dijital gizlilik, ifade özgürlüğü, sorumluluk.
PLAN (ders kimlikleri t3-<tema>-<sıra>; BIRIM['3|tur'] = 8 tema): T1: başlık-görsel-tahmin; konu ve ana fikir; hikâye unsurları ve olay sırası; büyük harf;
  nokta-soru-ünlem-virgül; sözcüğün anlamını tahmin + sözlük; dinleme-konuşma kuralları. T2: eş anlamlı; zıt anlamlı; gerçek mi hayal mi; neden-sonuç; karşılaştırma;
  kısaltmalar; tebrik kartı ve mektup. T3: sınıflandırma; zaman ifadeleri; yönerge; yazma planı; metni tamamlama. T4: bağlaçlar; iki metni karşılaştırma;
  mektup-dilekçe-ileti; yazım yanlışları; kendi cümlelerimizle anlatma. T5: çıkarım; benzetme; görsel okuma; konuşma planı ve sunum; kaynak ve açıklayıcı yazı.
  T6: gerçek-mecaz; deyimler; atasözleri; okuma stratejisi ve metin türleri; görüş bildirme; çevrim içi yazışma. T7: karakter betimleme; özet; görsellerden hikâye;
  şiir ve ana duygu. T8: pekiştirmeli sözcükler; iki nokta-tırnak-konuşma çizgisi; kesme-kısa çizgi-yay ayraç-üç nokta-eğik çizgi; noktalama anlamı değiştirir;
  okuma-yazma ortamı ve ekranda okuma.
  Altyapı: src/icerik/t_kit.js (sMetin okuma metni sahnesi, renkli yazı, okuma metni kutulu soru: q.svg içine HTML), t_veri.js (sözcük ve cümle tabloları),
  t3_1.js … t3_8.js; denet/t3.py (tablolarla tutarlılık denetimi). Okuma metinleri ÖZGÜN yazılır (ders kitabından alınmaz).

## 17.12.2026 10:23–12:15 (İstanbul) — YENİ İSTEKLER: Hakkında resmi, ad/soyad, 3 yeni oyun (hepsi YAPILDI, denendi)
- (10:26) "Hakkında'da metnin üstüne bu resim; zil çalan kadın öteki bölümlerde kalsın" → art/kaynak/hakkinda.jpg (kullanıcının gönderdiği yuvarlak çizim),
  tools_hakkinda.py → art/hakkinda.webp (420 px, halka dışı saydam) + art/hakkinda_ic.png; build.js HAKKINDA_RESIM; body.html #hk-resim. Resimdeki kişi hakkında
  bir şey söyleme / ad verme (kart adı: "Hakkında resmi").
- (11:07) "Merhaba'dan sonra Adı ile hitap; kayıtta Adı ve Soyadı ayrı" → depo.js: Kullanici.isim/soyad, adDuzelt (ilk harf büyük), AD_KALIP; u.isim, u.soyad,
  u.ad = "isim soyad" (liste/rapor); Oturum.ad() = Kullanici.isim(u) (eski kayıtta son sözcük soyad). Formlar: isim + soyad (.iki-alan). Testler güncellendi.
- (11:33) EŞİNİ BUL: 16 resim x 2 = 32 kart, arkada "Eşini Bul"; süre ve tıklama hakkı içinde hepsini bulan kazanır. (11:40) RESİMLİ SUDOKU: 16 resimli kartla.
  (11:53) BLOK PATLATMA: yan yana aynı resimler patlar; bölümler 4 resimden 16 resme. Hepsi sınav başarısıyla açılır, yönetici ayarlar.
- (11:45) "kartlarda resimler kadraja sığmamış, olmadık yerden kesilmiş" → tools_kart.py: figürler KESİLMEZ, bütün olarak sığdırılır. (11:47) "her kartın
  kenarına beyaz ince çizgi çerçeve" → kartın içine 3 piksellik beyaz yuvarlak köşeli çerçeve basıldı. art/kartlar.webp (4x4, hücre 256), art/kartlar.json.
  Kart sırası: zipir, pati, karabas, mavis, hoplak, tonton, kipir, citir, taklaci, fistik, emin, emine, aslan, kartal, hakkinda, teyze.
- (11:57) "oyunlardan sonra tüm dersleri de tamamlayarak bana program dosyasını ver, kesintisiz üretim yap" → DURMADAN DEVAM; soru sorma.
- KOD: src/odul.js (OYUN_SIRA pen/es/su/bl, OYUN_BILGI, OYUN_VARSAYILAN, Ayar.oyun()/oyunYaz('pen.yuzde', v), Odul {durum().hak, kontrol → {kazanilan, kalan}|{yok, esik}|
  {sinir}, harca(oyun), ist, istEn, esikYazi(oyun)}, kartHtml/kartYer (.kart-r döşeme), oyunKartCiz = ana ekranda "Oyun köşesi", oyunAc(k, o), Masa = kart oyunlarının
  ortak görünümü #v-masa: ac/kapat/pano/skor/ipucu/alan). src/esbul.js (EsBul; Ayar es: kart 16/24/32, sure sn, tik), src/sudoku.js (SU_SEVIYE 4/6/9/16, suCozum,
  suMantik (tek aday + tek yer), suBulmaca: yalnız mantıkla çözülebilir kaldıkça boşaltır → tek çözüm; Sudoku: kutu seç → resim seç; çakışma ya da yanlış yer
  koymaz, nedenini söyler; ipucu), src/blok.js (mantık MANTIK-BAS/SON arasında; blYakinlik, blTahta, blGrup, blPatlat, blKaristir; BL_HEDEF tablosu
  tools_blok_sim.js ile ölçülüp dosyaya yazılır; BlokOyun). Penaltı (oyun.js) ortak hak sistemine bağlandı. Her oyunda hak OYUN BAŞLARKEN düşer.
  Varsayılan: hepsi açık, %100; hak: penaltı 3 el, eşini bul 1, sudoku 1, blok 3 bölüm; günlük en çok 3 ödül.
  Sudoku kararı (kullanıcıya yazıldı): 16x16 tek tahta çok ağır → 4 seviye (4x4, 6x6, 9x9, 16x16); küçüklerde resimler 16 karttan rastgele; 16x16 küçük ekranda gizli.
- DENETİM: tools_oyunlar_dene.py [tp] (tablet + telefon hatasız: hak, köşe, eşini bul kazan/kaybet (tık, süre), sudoku 4 seviye (çakışma, yanlış, ipucu, bitiş),
  blok (küçük grup, puan, tahta bütünlüğü, kazan/kaybet, 10x10 + en az 3), yönetici ayarları ve deneme oyunları). tools_oyun_dene.py (penaltı) güncel.
  Node denetimi: sudoku üreteci 4/6/9/16 → çözüm geçerli, tek çözüm, mantıkla çözülür.
- Ekranlar görüldü (iyi), kartSec ile az resimli tahtalarda farklı renkli kartlar seçiliyor. ÖNİZLEME GÜNCEL. Zamanlanmış devam: trig_01WWaazdZE5YRFUMfW26kP4h (13:52Z).
- SIRADA: 3. sınıf Türkçe (plan yukarıda: t_kit.js, t_veri.js, t3_1…t3_8), sonra Hayat Bilgisi, Fen, İngilizce, Kur'an; 4. sınıf dersleri; en sonda tek APK.

## 17.12.2026 12:15–… (İstanbul) — 3. SINIF TÜRKÇE ÜRETİMİ
- ALTYAPI (adlar plandakinden farklı): src/icerik/a_tr_kit.js (trParca/trSar: sözcük içi *vurgu* destekli → "*B*ugün"; okumaHtml, okumaEkle(q, metin, baslik),
  sMetin, sOrnek(b, baslik, [[say, satır, alt, altyazı?]], [serit say, serit yazı]), soruOkuma(ad, cikti, metinler, secici), soruCumle(ad, cikti, [[cümle, soru,
  doğru, [yanlış], neden]]), soruTr(ad, cikti, [[soru, doğru, [yanlış], neden, kutuMetni?]]), soruDogruYanlis(ad, cikti, baslik, dogrular, [[yanlış, düzeltme]]),
  deneSoru(turler, yonergeler), trKarsilastir, TR_ALFABE, trBuyuk), a_tr_veri.js (ES_ANLAM 79, ZIT_ANLAM 73, TR_ADLAR, TR_SOYADLAR, TR_SEHIRLER, TR_GUNLER, TR_AYLAR,
  trEk(s, 'e'|'de'|'den'|'in'|'i')), a_tr_metin3.js + a_tr_metin3b.js (OKUMA3: 24 özgün metin, 178 etiketli soru; okEtiket(...), okTema(...)).
- OKUMA METNİ GÖSTERİMİ: q.metin / q.metinBaslik → Test.ciz, sonucCiz, deneSoru ve ders içi soru (Oy.soruSor, #iz-okuma) okumaHtml ile HTML kutusu gösterir.
  tools_okuma_ekran.py <konu> <tür> ile görüntü alınır.
- TEMA 1 BİTTİ (7 konu, hepsi tools_tum.py t3-1- ile tablet + telefon TAMAM, sayfalar görüldü): t3_1a.js (t3-1-1 başlık-görsel-tahmin, t3-1-2 konu ve ana fikir),
  t3_1b.js (t3-1-3 hikâye unsurları ve olay sırası, t3-1-4 büyük harf), t3_1c.js (t3-1-5 nokta-soru-ünlem, t3-1-6 sözcük anlamı tahmini + sözlük sırası,
  t3-1-7 dinleme-konuşma kuralları ve nezaket). Tür ön ekleri: tb, ka, hk, bh, nk, sa, dk. tools_soru2.py <ön ek> 300 → sorun yok.
- SIRADA: Tema 2 (t3_2a/b/c: eş anlamlı, zıt anlamlı, gerçek-hayal, neden-sonuç, karşılaştırma, kısaltmalar, tebrik kartı/mektup), sonra T3…T8, denet/t3.py.

## 17.12.2026 12:45–13:20 (İstanbul) — KULLANICI İSTEKLERİ (hepsi yapıldı, önizleme güncel: sürüm 1797502739-814a)
- (12:45) "Oyun köşesi" adı → **"Teneffüs Arası"** (odul.js başlık, app.js "Teneffüs Arası'na git", yönetici kartı "Teneffüs Arası (ödül oyunları)").
- (12:52, 13:14) Kart arkası ve OYUNUN ADI "Eşini Bul" → **"Aynısını Bul"** (OYUN_BILGI.es.ad, esbul.js başlıklar; "Eş n/16" → "Çift n/16"; "eşini ara" → "aynısını ara").
  Kod adı 'es' ve dosya adı esbul.js aynı kaldı. Kart arkası yazısı küçültüldü (.es-arka .155k; .es-arka-k 10.5px).
- (12:56) "oyunları denemek için oyun ekranlarının kullanımını aç" → ÖNİZLEME YAPISI: `node build.js --onizleme` → dist/onizleme.html (const ONIZLEME = true):
  Teneffüs Arası'nda kilitli oyunlarda "Dene" düğmesi (hak harcamaz, deneme kipi). TABLET YAPISI (dist/index.html, ONIZLEME = false) DEĞİŞMEZ: oyunlar sınavla açılır.
  ÖNİZLEMEYE HEP dist/onizleme.html YÜKLENİR (publish_files as index.html). Denetim: tools_onizleme_dene.py.
- build.js artık sözdizimi denetimi yapıyor (bozuk betikte çıkış kodu 1): bir tırnak hatası bütün uygulamayı durdurmuştu ('Teneffüs Arası\'na').
- (12:58, 12:59) PENALTI "Sen kurtar" YENİDEN: kamera kaleye yaklaşır (Oyun.kamera(true); OY_YAKIN z 1.6; aslan görünmez), 3-2-1 geri sayım (.oy-sayac), bu sürede
  kırmızı artı nişangâhla kartalın atlayacağı yer işaretlenir (isaretKoy; kesikli halka .oy-alan = yetişme alanı, yarıçap OY_ERISIM 82), süre bitince aslanSut:
  top işaretin 82 birim yakınına gelirse kurtarış. İşaret yoksa kartal ortada bekler. Sonuçtan 1,25 sn sonra kamera uzaklaşır (aslan sevinir). Hedef: %12 orta, %88 yanlar.
  Kullanıcıya yazıldı: aslan yalnız atışlar arasında geniş görüntüde görünüyor; istemezse kaldırılır. Denetim: tools_oyun_dene.py (zar sabitlenerek).
- (13:06) "hayvan sesleri çok ilgisiz; ilgili hayvanların seslerine benzemeli" → ÜRETİLMİŞ SESLER KALDIRILDI (yedek: art/efekt_eski/efekt_uretim.json).
  GERÇEK KAYITLAR: ESC-50 veri kümesi (github.com/karolpiczak/ESC-50, CC BY-NC 3.0; klipler freesound). Kısmi kopya: /home/claude/karolpiczak/esc-50 (blob'suz),
  veriler /home/claude/esc50veri (LICENSE.txt, esc50.csv, audio/). tools_efekt2.py (python3 -I) → art/efekt.json: miyav, miyav2 (kedi, CC0), hav, hav1 (köpek, CC0),
  civ, civ2 (kuş, CC0), viz (bombus arısı, CGEffex, CC BY 3.0), sip, damla (su, CC0). Kullanılan kliplerin kopyası + KAYNAKLAR.txt: art/efekt_kaynak/.
  EFEKT_KR: pati, karabas, mavis, kipir, fistik. KAYDI OLMAYANLAR SESSİZ: Zıpır (sincap), Hoplak (tavşan), Tonton (ayı), Çıtır (kirpi), Taklacı (güvercin);
  kemirme / koklama / kanat sesi de yok. Yönetici kartında kaynak satırı (EFEKT_KAYNAK) ve "Henüz gerçek ses kaydı yok; sessiz." yazısı.
  Dinleyemiyorum: seçim başlık + spektrogram + ölçümle yapıldı (tools_ses_incele.py). Kullanıcı kayıt gönderirse (mp3/wav) aynı araca eklenir.
  DİKKAT: veri kümesi lisansı ticari olmayan kullanım içindir (kullanıcıya yazıldı).
- BULUNAN HATA: yönetici ayarlarında "Karakter sesleri" Açık/Kapalı ve "Sesleri dinle" düğmelerinin işleyicileri oyun ayarları eklenirken düşmüştü → geri kondu;
  tools_kabuk.py artık her dinle düğmesine basıp sesin çözüldüğünü denetliyor.
- Türkçe: t3_2a.js (t3-2-1 eş anlamlı, t3-2-2 zıt anlamlı; denendi TAMAM), t3_2b.js içinde t3-2-3 gerçek-hayal YAZILDI ama henüz DENENMEDİ; sırada neden-sonuç, karşılaştırma,
  kısaltmalar, tebrik kartı/mektup (t3-2-4 … t3-2-7), sonra T3…T8, denet/t3.py.
- (13:55) TEMA 2 BİTTİ (7 konu, tools_tum.py t3-2- tablet + telefon TAMAM, sayfalar görüldü): t3_2a.js (t3-2-1 eş anlamlı, t3-2-2 zıt anlamlı; ES_GRUP / ZIT_GRUP =
  çeldirici dışlama kümeleri), t3_2b.js (t3-2-3 gerçek-hayal, t3-2-4 neden-sonuç [TR_NS tablosu; "NS" adı başka yerde kullanılıyor!], t3-2-5 karşılaştırma [KR_CIFT]),
  t3_2c.js (t3-2-6 kısaltmalar [KISALTMA; TDK yazımı], t3-2-7 mektup ve tebrik kartı [sMektup sahnesi: kâğıt + yan etiketler]). Tür ön ekleri: es, zt, gh, ns, kr, ks, mk.
  denet/t3.py YAZILDI (eş/zıt kümeleri, sözlük sırası, noktalama sezgisi, büyük harf, karşılaştırma, neden-sonuç, mektup, kısaltma): tools_soru2.py <ön ek> 500 → 0 sorun.
  Türkçe şimdiye dek ≈ 5.400 farklı soru (14 konu). DİKKAT: tools_sayfa.py, tools_tum.py --goruntu ile çekilen görüntüleri birleştirir; içerik değişince önce onu çalıştır.
  `node build.js | tail -1 && …` yazarken `set -o pipefail` kullan (yoksa derleme hatası gizlenir).
- SIRADA: Tema 3 "Doğayı Tanıyoruz" (t3_3a/b: sınıflandırma; zaman ifadeleri; virgül ve kesme işareti; yönerge; yazma planı; öncesini tahmin / metni tamamlama), sonra T4…T8.

## 17.12.2026 13:40–… (İstanbul) — TENEFFÜS ARASI BÜYÜDÜ: 6 oyun + 6 eğlence bölümü (kullanıcı istekleri)
İstenenler (sırayla): Bilmeceler (≥500), Tekerlemeler (≥300), Fıkralar (≥200, üstte karikatür + seslendirme), Adam Asmaca, "Bunu Biliyor muydunuz?",
  Boyama (500 mandala + 500 resim, fırça/sprey/silgi/palet, 50 sözsüz müzik), Piano Tiles, Sayı Yutan Yılan (hedef toplam, 30 sn, tik sesleri, fon müziği),
  Bulmacalar (100 gazete bulmacası, rengârenk kutular), Kim Milyoner Olmak İster (1000 soru, jokerler, süre, para basamakları).
  "Bilmeceler ve üretilen içerikler görselli ve rengârenk olmalı."
KARARLAR (kullanıcıya yazıldı): mandalalar program içinde üretilecek; 50 x 5 dk MP3 = 120-180 MB olacağı için müzik de program içinde üretilecek (birkaç KB);
  fıkra karikatürlerini KULLANICI üretip gönderecek (benim çizimlerim beğenilmedi, 14:18) → cikti/Fikralar-ve-Karikatur-Tarifleri.docx verildi (206 fıkra + görsel tarifi,
  dosya adları 001.jpg … 206.jpg olacak). Görseller gelince art/fikra/ klasörüne konup FIKRA.g ile eşlenecek.
KARAKTERLER: art/kaynak/sunucu.jpg (12 duruş, takım elbiseli sunucu) → tools_sunucu.py → art/sunucu_serit.webp (14 kare, hücre 267x397).
  art/kaynak/teyze_bilgi.jpg (10 duruş, Adile Teyze çizimi) → tools_teyze2.py → art/teyzeb_serit.webp (10 kare, hücre 250x400). serit.json'a sunucu:1 ile eklendi.
  Sunucunun göz kırpma montajı iyi çıkmadı (kare 1 = hafif yan bakış); hızlı kırpma yerine seyrek bir ifade olarak kullanılacak.
İÇERİK DOSYALARI (hepsi yazıldı, sözdizimi denetlendi):
  src/icerik/e_bilmece.js  → BILMECE 518 (11 konu), her birinde emoji; cevap açılınca resim gösterilecek.
  src/icerik/e_tekerleme.js→ TEKERLEME 306 (8 konu), satırlar '/' ile ayrılmış.
  src/icerik/e_fikra.js    → FIKRA 206 (6 konu) + her fıkranın görsel tarifi (x.t) ve görsel numarası (x.g).
  src/icerik/e_bilgi.js    → BILGI 300 (8 konu), doğruluğu gözetilerek yazıldı.
  src/icerik/e_kelime.js   → KELIME 429 (9 konu) ortak havuz: Adam Asmaca + Bulmacalar birlikte kullanacak. 3-10 harf.
SIRADA: Milyoner 1000 soru → bulmaca üreteci → asmaca/oyunlar → boyama + müzik → Teneffüs Arası arayüzü (oyunlar üstte, eğlence köşesi altta) → derslere dönüş.
- (14:55) BİLGİ HAZİNESİ (yarışma) içeriği bitti: src/icerik/e_milyoner.js → 1000 soru, 18 konu, zorluk 1-5 (255/355/225/115/50), yinelenen yok, her soruda 4 farklı şık.
  Ad kullanıcı seçimi: "Bilgi Hazinesi" (Kim Milyoner Olmak İster tescilli ad; kullanıcıya söylendi). Sunum yarışma havasında ama logo/jenerik ÖZGÜN olacak.

## 17.12.2026 15:50 — TENEFFÜS ARASI TAMAMLANDI
Teneffüs Arası iki bölüm: **Oyunlar** (ödül hakkı ister) + **Eğlence köşesi** (her zaman açık).
- Oyunlar (OYUN_SIRA): pen, es, su, bl, **as** (Adam Asmaca), **pi** (Piyano Karoları), **yi** (Sayı Yutan Yılan)
- Eğlence köşesi (EG_BOLUM, src/eglence.js): bilmece 518, tekerleme 306, fıkra 206, bilgi 300, bulmaca 100, hazine 1000 soru, boyama 500+500

### Yeni dosyalar
- `src/eglence.js` — dört kart bölümünün ortak ekranı (#v-eglence) + EG_BOLUM listesi + eglenceKartCiz
- `src/asmaca.js` — Adam Asmaca. Kullanıcının verdiği 10 kareli görsel (`art/asmaca_serit.webp`, tools_asmaca_serit.py ile kesildi).
  Kare: 0-7 yanlış sayısı, 8 = kazandı (el sallayan), 9 = kaybetti. Varsayılan hata hakkı 8.
- `src/piyano.js` — 4 sütun, hızlanan karolar, 6 **özgün** ezgi (PI_EZGI; hiçbir eserden alınmadı)
- `src/yilan.js` — hedef sayı, 30 sn, YiMuzik fon müziği (açılıp kapanır)
- `src/bulmaca.js` — kare bulmaca üreteci (bmUret/bmBulmaca), 100 bulmaca, KELIME havuzundan
- `src/bulmacaoyun.js` — bulmaca ekranı (BuOyun), rengârenk kutucuklar, 29 harfli klavye, kontrol/harf ver
- `src/hazine.js` — Bilgi Hazinesi yarışması: 12 basamak, 3 joker, süre, baraj, **özgün** logo ve jenerik (HzMuzik)
- `src/boyama_sekil.js` — yalnız temel yol yardımcıları (bsC/bsE/bsR/bsP/bsYay/bsYaprak/bsYildiz)
- `src/boyama_cizim.js` — **42 çizim**, Catmull-Rom eğrileriyle (czEgri/czCiz). Tanım: ['k'|'a', gerginlik, noktalar] | ['c',cx,cy,r] | ['e',..] | ['d',noktalar]
- `src/boyama.js` — 500 resim (boResim) + 500 mandala (boMandala) + boyama ekranı + BoMuzik (50 parça, 5'er dk, program içinde üretilir)

### Boyama teknik
- İki üst üste tuval: `#bo-boya` (boya) + `#bo-cizgi` (çizgiler, pointer-events yok).
- Boya kovası: tarama ile doldurma; `#bo-cizgi` alfası > 110 olan piksel sınır sayılır.
- Geri al: en çok 5 ImageData. Araçlar: kova, fırça, sprey (alfa 0.5), silgi (destination-out).
- 1. kullanıcı eleştirisi: ilk geometrik çizimler reddedildi → eğri tabanlı CZ kitaplığı yazıldı (17.12 15:40).

### Denetimler (hepsi tablet + telefon, hatalar: [])
tools_eglence_dene.py · tools_yeni_oyun_dene.py · tools_bulmaca_dene.py · tools_hazine_dene.py · tools_boyama_dene.py

### SIRADA
Dersler: 3. sınıf Türkçe 3-8. tema, Hayat Bilgisi, Fen, İngilizce, Kur'an; sonra 4. sınıfın tamamı.
Fıkra karikatürleri: kullanıcı 001.jpg … 206.jpg verecek → `art/fikra/`, FIKRA.g ile eşleşir.

## 17.12.2026 16:05 — KULLANICI GÖRSELLERİ
- `art/asmaca_serit.webp` — Adam Asmaca 10 kare (tools_asmaca_serit.py)
- `art/fikra/001…040.webp` — fıkra karikatürleri (tools_fikra_resim.py, PDF'ten pdfimages ile; sıra = FIKRA.g)
- `art/boyama/001…047.webp` — hazır boyama sayfaları (tools_boyama_resim.py; beyaz→saydam, çizgi→opak alfa)
  001-017 kullanıcının ürettiği mandalalar · 018-047 mandalalar.pdf (30 sayfa)
  **Bekleyen:** mandala.pdf (24 sayfa) — üzerinde "Faruk Çelin" imzası ve egitimhane.com adresi var; izin sorulmadan eklenmedi.
- Boyamada **taşırma yok** kipi: fırça/sprey, darbenin başladığı bölgenin maskesine kırpılır (Boyama.maskeKur/bolge).
  BO_SINIR = 96 (çizgi katmanı alfa eşiği). Düğme: "🚫 Taşırma yok" / "✋ Serbest boya".
- Denetim: tools_tasirma_dene.py, tools_ozel_dene.py

## 17.12.2026 17:10 — DERSLERE DÖNÜŞ
3. sınıf Türkçe 3. tema (7 konu) ve 4. temanın ilk 4 konusu yazıldı.
- `src/icerik/t3_3a.js` t3-3-1 eş sesli (ES_SESLI_TEMIZ), t3-3-2 deyimler (DEYIM 60)
- `src/icerik/t3_3b.js` t3-3-3 atasözleri (ATASOZU 56), t3-3-4 gerçek/mecaz/terim (MECAZ 30, TERIM 16)
- `src/icerik/t3_3c.js` t3-3-5 metin türleri (SIIR 10 özgün şiir, TUR_METIN 10), t3-3-6 görsel okuma (goVeri üreteci, ~2000 soru), t3-3-7 de/da (DE_YER + DE_YER_FIIL, ~1150 soru)
- `src/icerik/t3_4a.js` t3-4-1 özel/cins ad (OZEL_AD, CINS_AD), t3-4-2 tekil/çoğul
- `src/icerik/t3_4b.js` t3-4-3 sıfatlar (SIFAT 40), t3-4-4 fiiller ve zaman (FIIL 25)

**Dikkat:** üretilen cümleler anlamlı olmalı. Özne-yüklem ve sıfat-ad uyumu için
FIIL_OZNE, SIFAT_KISI/SIFAT_BOY, DE_YER/DE_YER_FIIL tabloları eklendi. Yeni üreteç
yazarken `/tmp/ornek.py tur1,tur2` ile örnek soruları gözle kontrol et.

### SIRADA
t3-4-5 cümlede anlam (olumlu/olumsuz/soru), t3-4-6 kesme işareti, t3-4-7 "mi"/"ki" yazımı;
sonra 5-8. temalar, Hayat Bilgisi, Fen, İngilizce, Kur'an; sonra 4. sınıfın tamamı.

## 17.12.2026 18:10 — SÖZLÜKLER ve TÜRKİYE HARİTASI OYUNLARI

### Sözlükler (src/sozluk.js, veri/sozluk_*.json, build.js: SZ_HAM)
Ana ekranda "📚 Sözlükler" kartı; altı bölüm tek ekranı (v-sozluk) paylaşır. Her bölümün karakterini yönetici
ayrı seçer (Ayar.kar('szt'|'szi'|'szet'|'szte'|'szd'|'sza')), bölümler tek tek açılıp kapatılabilir (Ayar.sozluk).
- szt Türkçe Sözlük 15.000 madde / 25.685 anlam (KeNet Türkçe WordNet, ISC — nlptoolkit-wordnet)
- szi İmla Kılavuzu 80.000 doğru yazılış + 10.000 yanlış→doğru çifti + 13 yazım kuralı (SZ_KURAL) + 129 sık
  karıştırılan (SZ_KARISIK). Kelime listesi YALNIZ Hunspell tr_TR (MIT) + KeNet'ten gelir; sıklık listeleri
  ("an-array-of-turkish-words") yanlış yazımları da içerdiği için imlaya ALINMAZ (yanlız/herkez/şöför hatası).
- szet İngilizce→Türkçe 12.000, szte Türkçe→İngilizce 12.000 (@langle/en-tr, CC BY-SA 4.0 — Vikisözlük türevi,
  ATIF GEREKİR, Hakkında'ya yazılacak)
- szd Deyimler 6.024, sza Atasözleri 632 (KeNet + derslerdeki DEYIM/ATASOZU listeleri szKat ile katılır)
Arama: tam → başlayan → içeren; bulunamazsa SZ_EK ile kök denenir (kitapları→kitap, kitabı→kitap).
szHece() TDK kuralıyla heceler (hece en çok bir ünsüzle başlar). SzYildiz: öğrenci kelime kaydeder (Kayit.sz).
İngilizce okuma: Ses.soyleDil(metin,'en') — tarayıcıda en-* sesi, tablette BaTTS.speakLang (TtsBridge'e eklendi:
langVoices(dil), speakLang(metin,dil,hız,ton,kimlik); İngilizce ses yoksa uyarı gösterilir).
Araçlar: tools_sozluk_tr.py, tools_sozluk_en.py, tools_sozluk_imla.py, tools_sozluk_deyim.py, veri/trsira.py
(Türk alfabesi sırası). Denetim: tools_sozluk_dene.py → hatalar: [].

### Türkiye Haritası (src/harita_veri.js + src/harita.js, art/turkiye.json, build.js: HARITA_VERI)
Ana ekranda "🗺️ Türkiye Haritası" kartı; beş bölüm (v-harita): İl / Nehir / Dağ / Ova bulma + Keşif modu.
Karakterini yönetici seçer (Ayar.kar('hrt'), varsayılan Fıstık); bölümler açılıp kapatılabilir (Ayar.harita).
- art/turkiye.json: 81 ilin SVG yolu + merkez + bölge + komşular + alan + nüfus (turkey-map-react, MIT;
  tools_harita.py ile çıkarıldı). viewBox ekran GÖRÜNÜR olduktan sonra getBBox ile kurulur (gizliyken 0 döner).
- 20 nehir (il merkezlerinden geçen Catmull-Rom eğrisi + s:[dx,dy] ağız, k:[dx,dy] kaynak ucu; her nehre küçük
  kaydırma uygulanır, yoksa aynı il merkezinden geçen nehirler üst üste biner), 26 dağ, 22 ova, 10 göl.
- Göl katmanı yalnız keşif modunda tıklanabilir (yoksa Burdur/Isparta illerini kapatıyordu).
- hrEkle(): Türkçe belirtme eki (Karacadağ'ı, Tendürek Dağı'nı, Asi'yi); hrAdSade(): parantezli açıklamayı atar.
- Oyun: 10 soru, ilk denemede doğru puan sayılır, 2. yanlışta doğrusu gösterilir; ipucu, geç, zum/kaydırma,
  il oyununda Kolay(20)/Orta(40)/Zor(81) havuzu. Sonuç Kayit.hr[mod] = {en, kez}.
Denetim: tools_harita_dene.py → 81/81 il merkezi dokunulabilir, işaretlerin hepsi kara üzerinde (Van ve Tuz
gölü hariç: o iki göl il sınırlarında zaten boşluk olarak duruyor), hatalar: [].

### Bu turda düzeltilenler
- src/icerik/t3_3b.js içindeki bozuk ATASOZU kaydı ("Damlardan damlaya su olur yok: yanlış") silindi (117→116).
- Çalışma süresi grafiğine "Sözlükler" ve "Türkiye Haritası" etiketleri eklendi (grafikDers).

## 17.12.2026 19:40 — 3. SINIF TAMAMLANDI

Yeni dosyalar: f3_3.js (ışık/ses), f3_4.js (canlılar/geri dönüşüm), f3_5.js (elektrik), h3_ek.js (Hayat Bilgisi veri
genişletme + 11 ikili soru türü), i3_1.js / i3_2.js (İngilizce 10 ünite), k3_1.js / k3_2.js (Kur'an 5 ünite),
t3_6.js (Türkçe 6-8. tema: alfabetik sıralama, virgül/iki nokta, sözlü kültür, kesme işareti, özet, duyuru/afiş,
hak-sorumluluk).

3. sınıf durumu (tools_soru2.py ile ölçülen "en az farklı soru" değerleri):
- Matematik  ~49.865 · Türkçe  7.561+ (t ön ekli türler; toplam daha yüksek) · Hayat Bilgisi 2.941
- Fen Bilimleri 3.827 · İngilizce 10.984 · Kur'an Okuma (5 konu, 11 tür)
- tools_tum.py: fen/hayat/İngilizce/Kur'an/Türkçe konularının tamamı "sorunlu: 0"

ÖNEMLİ DERSLER (bu turda öğrenilen kurallar):
- `konu({...})` kaydında **turler: [...] ZORUNLU** (yoksa testte "d['turler'] is None" hatası).
- `Dene*` üreticileri **dizi** döndürmeli (her eleman bir tur); `DeneSinifla`'da `grup` alanı **grup dizini (sayı)**.
- `sSira` ögesi `[anlatım, emoji, etiket, altyazı]` biçimindedir; `[anlatım, etiket]` yazılırsa etiket 60 punto
  emoji yerine geçer ve sahneden taşar.
- Bir konunun testinde 8 soru üretilir; tek türlü konularda tür en az 8 FARKLI soru üretebilmeli, yoksa test boş kalır.
- Çeldiriciler `tekilAl(liste, 3)` ile tekilleştirilmeli (sablon.js'e eklendi).
- Soru sayısını hızla artırmanın yolu: `gk` anahtarına çeldiriciyi de katan ikili karşılaştırma türleri.

Arapça yazı tipi: art/font/amiri-arabic-{400,700}-normal.woff2 (SIL OFL 1.1) build.js'te gömülü; --f-display ve
--f-body'ye 'Amiri' eklendi, böylece SVG sahnelerinde de Arap harfleri doğru çıkıyor (denendi: shots/arapca_test.png).

SIRADAKİ: 4. sınıf (Matematik, Türkçe, Fen Bilimleri, Sosyal Bilgiler, İngilizce, Kur'an Okuma).

## 17.12.2026 21:00 — 4. SINIF TAMAMLANDI

Yeni dosyalar: m4_1..m4_4 (Matematik 19 konu), f4_1..f4_3 (Fen 8 konu), s4_1..s4_3 (Sosyal Bilgiler 8 konu),
t4_1/t4_2 (Türkçe 9 konu), i4_1/i4_2 (İngilizce 10 konu), k4_1/k4_2 (Kur'an 5 konu).
Toplam konu sayısı: 169.

ÖNEMLİ HATA VE DÜZELTME (tam denetimde yakalandı):
- m4_1.js içinde tanımladığım `nokta(n)` (binlik ayırıcı) ders3.js'teki sahne yardımcısı `nokta(S,x,y,renk)`
  ile ÇAKIŞIYORDU; bütün dosyalar tek kapsamda birleştiği için m3 sahneleri bozuldu
  ("Cannot create property 'o' on string"). `sayiNokta()` olarak yeniden adlandırıldı.
- Çakışma denetimi: `src/*.js` + `src/icerik/*.js` içindeki top-level `function`/`const` adları taranır;
  app_v1/v2/v3.js ve soru_v2.js derlemeye girmediği için yoksayılır. Yeni bir genel ad tanımlarken BU DENETİM
  YAPILMALI (aşağıdaki Python parçacığı NOTLAR'da saklıdır).
- ingKonu() 4. sınıf derslerini de `sinif: 3` ile kaydediyordu; `sinif: o.sinif || 3` yapıldı, i4 konularına
  `sinif: 4` eklendi.

Soru bankası (tools_soru2.py, "en az ... farklı soru"; tür bir dersin altında ilk kullanıldığı sınıfa yazılır):
  3|mat 49.865 · 3|tur 15.589 · 3|ing 19.828 · 3|fen 3.827 · 3|hay 2.941 · 3|kur 1.360
  4|mat 11.515 · 4|sos 2.991 · 4|fen 2.805 · 4|tur 690 (t3 türlerini de kullanır) · 4|kur 241 (k4_2 ile artırıldı)

## 17.12.2026 20:40 — APK SÜRÜM 2 YAYINDA
bilgi-atolyesi-v1.0.3 → https://github.com/terrazi/akil-hocasi/releases/download/bilgi-atolyesi-v1.0.3/BilgiAtolyesi.apk
(169 konu, 12 sınıf-ders, altı sözlük, Türkiye haritası oyunları, Teneffüs Arası; emülatör denemeleri API 28 ve 34'te geçti)
ZA_KEY gizli değişkeni tanımlı olmadığı için paket bu derlemeye özel anahtarla imzalandı: tablette ESKİ SÜRÜM
ÖNCE KALDIRILMALI. Kalıcı imza için depo ayarlarında ZA_KEY tanımlanmalı (ci/keystore.enc zaten var).
Soru bankası: 3|mat 49.865 · 3|ing 10.984 · 3|tur 15.589 · 3|fen 3.827 · 3|hay 2.941 · 3|kur 2.546
            4|mat 11.515 · 4|ing 8.844 · 4|sos 2.991 · 4|fen 2.805 · 4|kur 1.703 · 4|tur 690 (+ 3|tur türleri)

## 21.12.2026 — ÇERÇEVE (bilgi envanteri) + İNGİLİZCE SES DÜZELTMELERİ (v1.0.30)
Ders içeriği: her konu "Hatırlayalım ve hedefler → özgün anlatım → Bilgi turu → Birlikte çözelim → Özet ve sıradaki konu" çerçevesine
alınır (src/sablon.js: konuHazirla, bilgiEnvanter, bilgiTamam, bilgiSoruUret, bankaEkle/bankaUygula, cerceveIsaretle). Bir soru, yalnızca
konuda ANLATILMIŞ bir bilgiye (olgu) dayanıyorsa sorulur (testUret/soruSec bilgiTamam ile süzer). Konuya özgü bilgi bankaları:
src/icerik/zz_bilgi_{hay,sos,tur,kur}.js; zz_bilgi_zson.js en sonda bankaHepsi() çağırır ve aynı adlı konuları "(pekiştirme)" ile ayırır.
Özel bankalı konunun ESKİ türleri yalnız konu adı/bölüm başlığıyla eşleşen olguları anlatır (bilgiIlgili siki=true); çerçevenin
eklediği genel bölüm adları ve "Yanlış olan/Doğrusu" gibi kalıp sözcükler eşleşmeye katılmaz.
Ölçüm araçları: tools_cerceve_tum.py (638 konu: açılış hatası, kötü soru, olgu/kelime sayıları → /tmp/cerceve_tum.json),
tools_alakasiz.py, tools_cerceve_shot.py (konu ekran görüntüsü; telefon için 390 genişlik).
Son ölçüm: açılış hatası 0, sayfa hatası 0, kötü (anlatılmamış) soru 0 / 12 sınıf-ders grubunun tamamında; 3 konuda 5 olgu (harf/durak konuları).
Topic sırası YENİDEN DİZİLMEDİ (cikti kodları sıralama için güvenilir değil); kopukluk Hatırlayalım/Özet-sıradaki-konu sahneleriyle köprülendi.

İngilizce ses (src/app.js, Ses modülü): okunuş yazıları ("gud nayt", "helo") ve "kelimesi "…" biçiminde okunur" kalıpları SESE VERİLMEZ
(ingOkunusSil, ingEsitlikSoz, cevapSes). İngilizce parça: cihazın İngilizce sesi → uygulamaya gömülü eSpeak NG kayıtları (assets/ingses/N.mp3,
anahtar tablosu src/icerik/zz_ingklip.js, ING_KLIP) → sessiz. Türkçe sese ASLA İngilizce/okunuş gitmez. Kayıtlar tools_ingses.py ile üretilir
(tools_espeak.py: ctypes + pip espeakng-loader; kural tabanlı, makine öğrenmesi yok; 16 kb/sn mono mp3, ≈6 MB). Yeni İngilizce metin eklenirse
tools_dil_tarama.py tr,en ing çalıştırıp tools_ingses.py'yi yeniden çalıştırın (numaralar sıralı anahtara göre yeniden verilir: ingses/ klasörünü
ve zz_ingklip.js'yi BİRLİKTE güncelleyin). Arapça: Arap harfleri Türkçe sese verilmez (ses yoksa atlanır); Latin âyet okunuşu Arapça yazısı kayıtlıysa
(AR_AYET) ve cihazda Arapça ses varsa Arapça sesle okunur (arLatinCevirHepsi). Arapça ses yoksa Latin okunuş Türkçe sesle okunur (Elif-Ba geleneği).
TtsBridge.langVoices: motor ses listesi bildirmiyor ama dili okuyabiliyorsa tek varsayılan ses sayılır.
Testler: tools_dil_dene.py (34), tools_ingklip_dene.py (kayıt oynatma), tools_dil_tarama.py + tools_dil_analiz.py (13.500 cümle tarama).

22.12.2026 — "AYRINTILI ANLATIM" ZENGİNLEŞTİRMESİ + YENİ KONULAR (v1.0.31)
Kullanıcı: "konular üstünkörü geçiliyor; tüm müfredat içeriği daha teferruatlı anlatılmalı; araya eksik konular girilmeli; konu sayısı sınırlı değil."
1) ANLATIM_EK mekanizması: src/sablon.js ANLATIM_EK[konuId] → konuHazirla 'Ayrıntılı anlatım' bölümü (girişler string | [anlatım, kutu] |
   [anlatım, kutu, soru, doğru, [3 yanlış]]; sorulu girişler bolumSoru 'ek' ile çıkar, gk 'ek:<id>:<i>'). İçerik: src/icerik/zz_anlatim_<ders><sınıf><a-e>.js
   (Object.assign(ANLATIM_EK, {...})). Her konu ≈8 giriş, ≥3 soru; orijinal anlatımla ÇELİŞMEMELİ (tools_anlatim_dok.py → /tmp/anl_<s>_<d>.txt ile oku).
   Zenginleştirilen gruplar: 3|hay, 3|fen, 4|fen, 4|sos, 3|tur, 4|tur, 3|kur, 4|kur, 3|mat, 4|mat (İngilizce ders anlatımları ZENGİNLEŞTİRİLMEDİ: İngilizce cümleler
   Türkçe TTS ile okunacağından hatalı telaffuz riski; ayrı, dile duyarlı bir çalışma gerekir).
2) YENİ KONULAR (toplam 61; hepsi y_*.js: soruDY + kKonu + ANLATIM_EK):
   Fen 3: f3-9-1..9 (y_fen3.js) · Hayat Bilgisi 3: h3-9-1..11 (y_hay3.js) · Mat 4: m4-9-1..10 (y_mat4*.js) · Fen 4: f4-9-1..12 (y_fen4*.js; 2018 F.4.x kazanımları) ·
   Sosyal 4: s4-9-1..10 (y_sos4*.js; 2017/2018 33 kazanım listesi) · Türkçe 4: t4-9-1..6 (y_tur4.js; Maarif T.K/T.Y/T.D çıktıları: görüşü gerekçeyle söyleme, benzetme ve
   örneklendirme, ayrıntılı yönerge, istek-şikâyet-öneri, çevrim içi iletişim ve mahremiyet, bilginin doğruluğunu sorgulama) · Türkçe 3: t3-9-1..3 (y_tur3.js; akıcı okuma,
   yazı planı/paragraf, hikâye yazma). Toplam konu: 699.
3) SIRA: src/icerik/zz_zz_sira.js KONU_SIRA['sınıf|ders'] = ana sıra; yeni konular ilgili konunun yanına yerleştirildi (konuSirasi(k) bunu kullanır).
4) EŞLEME: src/icerik/zz_yeni_harita.js haritaTamamla(harita, grup, ozel) — eşlemesiz konuyu aynı kaynak ünitenin çoğunluğuyla ya da ozel{} ile eşler;
   tools_mufredat_dene.py → "hatalar: []" ve boş ünite yok. __ba test kancasına HARITA_O eklendi.
5) Arapça soru düzeltmesi (egitim_oyun.js/app.js/kabuk.js/style.css): ekrandaki Arapça metin sorulurken okunan cevabı sızdırmasın diye "Hangisi ekranda gördüğünüz metnin doğru okunuşudur?" biçimi.
6) Özgün içerik hataları düzeltildi: durak işaretleri, Atatürk sözü, acil numara (112), geri dönüşüm kutu renkleri, f4_9.js / s4_5.js / t4_5.js / k4_3.js.
7) Öğrenilen: yeni konu eklerken (a) soruDY id'leri benzersiz olmalı (tek betik kapsamı), (b) '▢' ve ' ÷ ' kuralı, (c) Kiril benzeri harf yok
   (grep -nP '[\x{0400}-\x{04FF}]'), (d) müfredat bilgisi mutlaka resmî kaynaktan (acikders.ankara.edu.tr 2018 Fen/Sosyal listeleri, mufredat.meb.gov.tr Türkçe Maarif PDF).
8) Teslim: node build.js → tools_cerceve_tum.py (0 kötü soru) → tools_mufredat_dene.py → regresyon → kaynak/ kopyası → TEK push (her push yeni sürüm üretir!) → APK doğrula (<400 MiB).

22.12.2026 (gece) — EKSİKLERİN TAMAMLANMASI (v1.0.32)
Kullanıcı: "Eksikleri en mükemmel şekilde tamamla" (v1.0.31 teslimindeki raporda belirtilen eksikler: Türkçe 3/4, Kur'an 3/4, İngilizce 3/4).
1) Türkçe 3 (Maarif): t3-9-4..11 (y_tur3b.js; 8 konu: bağlama ögeleri, pekiştirmeli sözcükler, yay ayraç/eğik çizgi/üç nokta, çevrim içi mesaj, dinleme ve okuma yeri,
   nazik katılmama, zaman ifadeleri, istek-şikâyet-öneri). Türkçe 4: t4-9-7..19 (y_tur4b.js, y_tur4c.js; 13 konu). KONU_SIRA['3|tur'] 61, ['4|tur'] 69.
2) Kur'an 4: k4-14-1..9 (y_kur4.js, y_kur4b.js): elif-lâm takısı (güneş/ay harfleri), med çeşitleri, dik üstün, sûre başı harfler (hurûf-ı mukattaa), Sübhâneke,
   Ettehiyyâtü, Rabbenâ âtinâ, İbrahim Sûresi'nden iki dua, Salavatlar. NOT: MEB haftalık ders çizelgesinde Kur'an-ı Kerim seçmeli dersi yalnızca 5-8. sınıflarda
   görünür; 3/4. sınıf için resmî program YOKTUR. En yakın resmî çerçeve olarak 5. sınıf Maarif programı (mufredat.meb.gov.tr, kk58) kullanıldı. Dua metinleri/anlamları
   k4_namaz.js NAMAZ_DUA ve Diyanet meali verisiyle uyumlu. KONU_SIRA['4|kur'] 67 konu. 3. sınıfa yeni konu eklenmedi (3|kur 57 konu, 5.1/5.2 düzeyini zaten kapsıyor).
3) İngilizce 3/4: MEB TYMM İngilizce sayfaları yalnızca tema adlarını gösterir (kazanım/işlev ayrıntısı alınamadı); konular ders kitaplarında yaygın temel yapılardan seçildi,
   RESMÎ KAZANIM KODU TAŞIMAZ (cikti etiketi yalnızca tür: 'Yapı · Şekiller' vb.). Yeni konular (ingKonu şablonu + dile duyarlı ANLATIM_EK):
   3. sınıf (src/icerik/y_ing3.js): i3-13-1 Shapes, i3-13-2 Opposites, i3-13-3 This and That, i3-13-4 In/On/Under.
   4. sınıf (src/icerik/y_ing4.js): i4-13-1 Can/Can't, i4-13-2 Have/Has, i4-13-3 There is/There are, i4-13-4 Plural Nouns, i4-13-5 Question Words.
   KONUŞMA GÜVENLİĞİ KURALI (yeni İngilizce anlatım yazarken): İngilizce metin yalnızca tırnak içinde yazılır ve KAYITLI olmalıdır — kelimeler "kelime" (okunuş)
   biçiminde ve ingKayit/tablo ile kayıtlı, cümleler ingCumleKayit ile (ingYapiListe, ingEkKayit, ingAdimKayit yardımcıları y_ing3.js/y_ing4.js'te). Kayıtsız tırnak
   içi İngilizce ("I", "she", "can't") Türkçe sese gider ve bozuk okunur: bu bir kez yaşandı, tools_dil_tarama.py tr,en ing ile taranıp düzeltildi.
   Yeni ses kayıtları ARTIMLI üretildi: tools_ingses_ek.py (82 yeni mp3, numaralar 2127'den; eskiler değişmedi; assets/ingses/ ile zz_ingklip.js BİRLİKTE güncellenir).
   Mevcut 101 İngilizce konunun ayrı ANLATIM_EK zenginleştirmesi YAPILMADI (kelime listesi konuları; her sözcük çerçevenin "Bilgi turu"nda tek tek anlatılıyor).
   Küçük düzeltme: i4_4.js 'sofa' kutusu okunuş ('soufa') yerine sözcüğü ('sofa') gösteriyor (299 adımlık tarama: başka örnek yok).
4) Seslendirme kesilme denetimi: tools_kesme_dene.py <senaryo tr,en | tr> <önek,...> — sahte konuşma motoru (60 ms/karakter ÷ hız), cümle bitmeden yenisi başlarsa ORTUSME,
   iptal edilirse KESILDI kaydeder. (Zaman ölçeği önemli: konuşma süresi de hız oranında kısaltılmalı, yoksa sahte kesilme çıkar.)
5) Toplam konu: 738 (699 + Türkçe 3: 8 + Türkçe 4: 13 + Kur'an 4: 9 + İngilizce: 9). Gruplar: 3|ing 55, 4|ing 55, 3|tur 61, 4|tur 69, 3|kur 57, 4|kur 67.
6) Testler (v1.0.32 öncesi): tools_cerceve_tum.py 12 grupta kötü soru 0 / açılış hatası 0; tools_mufredat_dene.py hatalar []; tools_dil_dene.py 34/34; tools_arapca_dene.py []; tools_egoyun_dene.py
   (yalnız ERR_FILE_NOT_FOUND = zararsız); tools_ekran_cakisma.py p/t/d/k 0 sorunlu konu / 738; tools_kabuk, boyama, nesne, sözlük, mekan_hepsi, mekan_foto, kuran_dinle t/p, kuran_ayet [];
   tools_ingklip_dene.py geçti; tools_kesme_dene.py: İngilizce 110 konu 1539 sahne (kayıt senaryosu) + yeni İngilizce 9 konu 152 sahne (İngilizce sesli) + Kur'an dua/yeni Türkçe 382 sahne +
   diğer derslerden 300 sahne: kesilme ya da örtüşme 0. GERÇEK CİHAZDA seslendirme denenmedi (testler sahte konuşma motoruyla).

23.12.2026 — SÖZLÜK TEMİZLİĞİ + YILAN OYUNU YENİLEME (v1.0.33)
Kullanıcı: (1) "Atasözleri arasında ilgisiz şeyler de eklenmiş. ÖRNEK: Ortak ölçülmez sayılar" (2) "Programda başka yerlerde de bu tip hatalar var mı? Tüm programı hatalar için didik didik kontrol et."
(3) "Yılan oyununda yılanın görüntüsü çok ilkel, daha güzel bir oyuna dönüştür lütfen, görseli de iyi olsun".
1) Atasözleri: veri/sozluk_ata.json 589 → 261 kayıt. Terimler ("ortak ölçülmez sayılar" vb.), dua/beddua, deyim ve kaba kayıtlar çıkarıldı; yalnızca gerçek atasözleri elle seçilen
   dizin listesiyle tutuldu; eski yazımlar ("olmıyan"→"olmayan") düzeltildi. Eski liste: veri_yedek/ata_liste_eski.txt (repoya KOYULMAZ). Derslerdeki ATASOZU (t3_3b.js) ile birleşince arayüzde 303 madde.
2) Diğer sözlükler: tools_sozluk_temizle.py, veri_yedek/ içindeki ORİJİNAL JSON'lardan veri/sozluk_{tr,imla,en,te,deyim}.json üretir (ata'ya dokunmaz). Çıkarılanlar: kaba/uygunsuz sözcük ve
   anlamlar (VUL), domuz/pig/pork vb. (DOM, ENV), uygunsuz deyim konuları (DKOTU: ölüm, alkol, abdest vb.). Virgüllü anlamlarda yalnızca uygunsuz parça düşer ("eş, karı, avrat" → "eş, karı").
   DEYİM: 5998 → 2050 (gerçek deyim: ≥3 sözcük ya da vücut-parçası+ek biçimli 2 sözcük; ZAYIF listesi sözcük sözcük anlamlıları eler). tr 14961, imla 79915, en 11986, te 11977 madde.
   TUZAK: Python re.I Türkçe 'ı'yı 'i' sayar ("sıkış…" "sik" diye yakalanır) → tl() ile elle küçült, re.I KULLANMA.
   NOT: 15 bin/80 bin maddelik listeler elle okunmadı; yalnızca desen tabanlı süzme yapıldı. Ders içeriği dökümünde (738 konu) kaba sözcük taraması: 0 bulgu.
3) Yılan oyunu (src/yilan.js, yeniden yazıldı; mantık /* MANTIK-BAS */…/* MANTIK-SON */ arası DEĞİŞMEDİ): DOM yerine <canvas id="yi-cv"> + requestAnimationFrame.
   Çimen zemin (damalı, çiçek/ot tutamları), Catmull-Rom ile pürüzsüz gövde (gölge, koyu kontur, zümrüt→limon degrade, baklava sırt deseni, kuyruk inceliği, yutulan topun şişkinliği),
   baş (dönen, ağzı açılan, çatallı dilli, gözlü), parlak toplar (ışık, beyaz rakam, sıcak=+ altın rozet / soğuk=− koyu rozet, sallanma), yutma/kaçırma parçacıkları (+N/−N yazısı, halka, yıldız, duman),
   duvara çarpınca kırmızı çerçeve vurgusu, giriş ekranında SVG önizleme (yiOnizleme). Kare başı interpolasyon: s.onceki + s.t0 + s.tickMs. dur() raf'ı iptal eder.
   Sırt ışığı TEK şerit olarak çizilir (üst üste daireler halka izi bırakıyordu). Tahta boyutu: kare boyutu yerleştir()'de devicePixelRatio ile.
   Testler: tools_yilan_dene.py (masaüstü 1280×800 + telefon 390×844@2x; HATALAR []), tools_yilan_resim.py (yüksek çözünürlüklü kare görüntüleri: shots/yilan_uzun.png, yilan_kare*.png).
   Eski tools_yeni_oyun_dene.py'nin yılan bölümü ESKİ DOM'a bakar (hedef, .yi-rakam, .yi-halka) — kullanma.

23.12.2026 (öğleden sonra) — ATASÖZÜ–DEYİM AYIKLAMASI (v1.0.34)
Kullanıcı: "bazı atasözlerinin içine deyimler karışmış gibi görünüyor". Ölçüt: atasözü = tek başına tam cümle, genel bir yargı/öğüt; deyim = kalıp, çoğu zaman mastar ya da cümle dışı öbek; birinci tekil kişili / durum bildiren kalıp sözler atasözü sayılmaz.
1) veri/sozluk_ata.json 261 → 252: çıkarılanlar "özü sözü bir", "babamın adı hıdır elimden gelen budur", "benim oğlum bina okur döner döner yine okur", "beğenmeyen küçük kızını versin",
   "sakalım yok ki sözüm dinlensin", "çiğ yemedim ki karnım ağrısın", "ayı gördüm yıldıza itibarım yok", "av avlanmış tav tavlanmış", "altta kalanın canı çıksın".
   "acele işe şeytan karışır" anlamı "bir deyim" diye bitiyordu → "bir atasözü". Arayüzde (dersler katılınca) atasözü 293, deyim 2082 madde.
2) t3_3a.js DEYIM listesinden "kaz gelecek yerden tavuk esirgememek" çıkarıldı (atasözünün mastara çevrilmiş hâli; atasözü olarak t3_3b.js'te var).
   t3_3b.js ATASOZU: "Kaz gelen yerden" → "Kaz gelecek yerden", "Deveyi yardan uçuran" → "Keçiyi yardan uçuran" (TDK biçimi).
3) Deyim sözlüğündeki 2050 madde hepsi mastar (-mak/-mek): içinde cümle biçimli atasözü yok. Atasözü verisinde cümle dışı öbek kalmadı.
4) Testler: tools_sozluk_dene.py [], tools_cerceve_tum.py 0 kötü soru (Türkçe 3/4), tools_mufredat_dene.py [], tools_dil_dene.py 34/34, tools_ekran_cakisma.py p t3-3 / t4-2 / t4-3: 0 sorunlu.

23.12.2026 (akşam) — TÜM PROGRAM İÇİN "BAŞKA TİP HATA" TARAMASI (v1.0.35)
Kullanıcı: "Başka tip hatalar için tüm programı tara". Tarama dökümü: tools_genel_dokum.py → /tmp/tum_dump4.json (738 konu, 142.400 soru, 38.494 anlatım cümlesi).
Bulgular ve düzeltmeler:
1) Acil numaralar (h3-4-2, src/icerik/h3_4.js): 110 / 155 / 156 / 177 / 112 "ayrı numara" diye öğretiliyordu. 110 itfaiye, 155 polis, 156 jandarma, 122 AFAD, 158 sahil güvenlik, 112 sağlık
   2021'den beri 112 Acil Çağrı Merkezi'nde birleşti; 177 (ALO 177 Orman Yangını İhbar Hattı) OGM hattı olarak sürüyor. ACIL_NUMARA artık [no, açıklama, soru] üçlüsü: 112 = tek acil numara;
   110/155/156 "eskiden … için kullanılan numara"; 177 = orman yangını ihbar hattı. Anlatımdaki eşleştirme sırası ve Dene metni buna göre değişti. (h3_13.js yanlış-doğru çiftleri zaten 112'yi doğru veriyor.)
2) f4_1.js: "killi tınlı toprak: tarım için en verimli topraktır" ile "Humuslu toprak en verimlisidir" çelişiyordu → tınlı toprak "kum ve kilin dengeli karışımı olup tarıma çok uygundur".
3) f4_4.js MIKNATIS_CEK: "çelik kaşık" (paslanmaz çelik çoğu zaman mıknatısa yapışmaz) → "demir somun"; "nikel para" (bakır-nikel madeni paralar mıknatıslanmaz) → "demir bilye".
4) zz_anlatim_fen3d.js: "taraçalama" → "teraslama yapılır, yani eğimli araziye basamaklar açılır" (diğer derslerle aynı terim).
5) harita_veri.js: Dicle kaynağı "Elazığ'daki Hazar Gölü yöresi" olarak düzeltildi (+ Diyarbakır'dan geçer, Irak'ta Fırat'la birleşir); Gediz uzunluğu 275 → 401 km.
6) e_kelime.js (Adam Asmaca + Bulmaca ortak havuz): ipucu sızıntıları giderildi (öğrenci, süpürge, tarak, balıkçı, yazar, madenci), ÇÖL tanımı düzeltildi, BİLİM "Okul" kategorisine alındı.
7) ingoyun.js IO_KELIME: "soufa" yazım hatası → "sofa" (okunuş "soufa" kaldı).
8) Kelime kartı Türkçe karşılıkları (src/kelime_kart.js KKT = yapay zekâ ile üretilmiş veri seti) 162 maddede hatalıydı: horse=atış, remember=Unutma, keep=kale, test=Ölçek, line=astar, enjoy=Eğlence,
   want=istek, rock=kaynak, ruler=hükümdar, sink=atmak, swing=sallanmak, slide=slayt, kettle=kazan, envelope=mektup, keyboard=tuş takımı, grandmother=Nene vb. Yeni src/kelime_kart_duzelt.js
   (build.js: kelime_kart3.js'den sonra) Object.assign(KKT, …) ile düzeltir; ayrıca büyük harfle başlayan sıradan sözcükler küçültüldü (KAFA, Kahve, Yumurta…). Ders içi ingmekan_resim.js kendi "tr"
   alanını kullanır (doğruydu: ruler=cetvel, rock=kaya).
9) Sözlük (tools_sozluk_temizle.py): HASSAS_TR / HASSAS_EN başlık listesi eklendi — tr/te: bira, rakı, şarap, votka, viski, içki, kokteyl, likör, ayyaş, eroin, esrar, kokain, kondom, prezervatif, fuhuş,
   kürtaj, intihar, zenci; en: nigger/nigga/negro, retard(ed), cock, intercourse, abortion, suicide, damn, vodka, whisky/whiskey, beer, booze, cocktail, drunk(en), sensual vb. Sayılar: tr 14950, en 11967, te 11956 (imla 79915, deyim 2050 aynı).
Taramada TEMİZ çıkanlar: sos dersi 273 olgu cümlesi (tarih/sayı/mutlak ifade) elle okundu; fen (279) ve hayat bilgisi (189) olgu cümleleri okundu; aritmetik ifadeler tools_aritmetik_tarama.py
   (9.711 ifade, gerçek hata 0; kalanlar bilerek yanlış örnekler); tools_tutarlilik_tarama.py (doğru seçenek ↔ açıklama, aynı soru-farklı cevap; şekle bağlı mat soruları yanlış alarm);
   zeyrek yazım taraması (yalnız bilerek yanlış örnekler, Arapça okunuşlar, İngilizce okunuş yazımları kaldı); body.html + arayüz dizeleri; yapı taraması (çift boşluk matematikte bilinçli).
   m3-1-1 "Dene" için tools_genel_dokum hatası: DeneSinifla durumu d.dene.g'de tutmaz (sözleşme farkı), gerçek arayüzde sorun yok (tools_mufredat_dene [] ).
Yapılamayanlar: 15 bin/80 bin maddelik sözlük listeleri ve 7 bin kelime kartı karşılığı elle okunmadı (A1/A2 + resimli sözcükler elle okundu); gerçek telefonda test yok.

23.12.2026 (akşam, ek) — SES ↔ EKRAN SENKRONİZASYONU (v1.0.35)
Kullanıcı: "Ses ve ekrandaki senkronizasyon problemleri varsa gider". İncelenen: Ses (src/app.js), ders oynatıcısı Oy.adim, Kur'an Oku (src/kuran.js), Kur'an dinleme (src/kuran_dinle.js),
karakter ağzı (Canli.konus), Android köprüsü (TtsBridge.java, MainActivity.java). Bulgular ve düzeltmeler:
1) Ders adımı: konuşma motoru hata verip cümleyi anında "bitti" sayarsa (ses yok / motor meşgul / sessizce atlanan İngilizce parça) adım 350 ms'de geçiyor, altyazı okunamıyordu.
   Oy.adim: ses beklenenden çok kısa sürede (karakter başına <18 ms) bittiyse sessiz anlatımdaki okuma süresi (74 ms/karakter + 650) tanınır.
2) Karakter ağzı: konuşma başlatılır başlatılmaz oynuyordu; Android motoru ilk cümlede / ses değişince 0,3-2 sn geç başlayabiliyor (ağız sessizce oynardı). TtsBridge.onStart → window.__ttsBasla(id);
   Ses.agizAc: Android'de ağız ses gerçekten başlayınca açılır (bildirim gelmezse 1,5 sn sonra yine açılır); tarayıcıda eskisi gibi hemen. Ağız çağrıları konus/konusDil içine alındı: çok dilli
   (Türkçe+İngilizce/Arapça) cümlede ilk parça bitince ağız kapanıp sonraki parçalarda kapalı kalıyordu → her parça başında yeniden açılıyor.
3) Arka plana geçiş: Android'de WebView.onPause sayfayı donduruyor ama TTS motoru konuşmaya devam ediyordu; dönüşte ders ile ses kopuk. MainActivity.onPause: window.baArkaPlan() + tts.stop().
   baArkaPlan (kabuk.js, ayrıca visibilitychange=hidden): dersi duraklatır, konuşmayı keser, Kur'an dinlemeyi duraklatır (konum korunur), Kur'an Oku'yu duraklatır.
4) Kur'an Oku (kuran.js): öğe zaman çizelgesi sabit ibre süresiyle (0,8-2,6 sn) ilerliyordu; âyet kaydı/konuşma bitmeden sonraki öğe seçilip ses kesiliyor, ses erken bitince de ibre bekliyordu.
   Artık öğeye "ibre süresi dolduğunda VE ses bittiğinde" geçilir (bitiş bildirimi hiç gelmezse mp3 için 180 sn, konuşma için yazı uzunluğuna göre yedek süre). Ayrıca:
   - Duraklat / Baştan / Ses kapalı / sûreden çıkış mp3 kaydını durdurmuyordu (Ses.sus yalnız konuşma motorunu susturur): kayıt çalmaya devam ediyordu → kayitDur() eklendi.
   - Duraklatıp devam edince sonraki öğeye atlıyordu (yarım kalan âyet atlanıyordu) → şimdi o öğe baştan okunur; hız değişince de aynı öğe yeni süreyle yeniden başlar.
   - Yeni öğe başlarken önceki konuşma susturulur (kayıt ile konuşma üst üste binmesin).
5) Kur'an dinleme: âyet vurgusu yalnız "timeupdate" (~4/sn) ile güncelleniyordu (en çok 250 ms geriden). Çalarken 100 ms'lik yoklama + "seeked" eklendi; test (4× hızda) en uzun uyumsuzluk 60-100 ms.
Yeni araçlar: tools_senkron_dene.py (hatalı motor / Android köprüsü sahtesi / sahte mp3 / arka plan / âyet vurgusu gecikmesi; 0 sorun), tools_adim_dokum.py + tools_sayi_senkron.py (38.494 adımda
altyazıdaki sayı ↔ konuşulan sayı: 53 uyarı, hepsi "ekranda var ama söylenmiyor" türünde etiket/yıl; konuşulanla çelişen sayı yok), tools_senkron_tarama.py (say ↔ alt: sessiz altyazı / yazısız ses yok;
içerik farkları yalnız rakam↔yazı biçimi).
Doğrulanmadı: gerçek tablette TTS gecikmesi (sahte köprüyle test edildi), Android derlemesi CI'da.
