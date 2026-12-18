/* ===== 3. sınıf Türkçe · 1. Tema: Değerlerimizle Yaşıyoruz (1): okumaya hazırlık, konu ve ana fikir, hikâye unsurları =====
   Program: T.O.3.1 (okuma sürecini yönetme), T.O.3.2 (anlam oluşturma), T.O.3.3 (çözümleme), T.D.3.2, T.D.3.3 */
BIRIM_M['3|tur'] = ['1. Tema: Değerlerimizle Yaşıyoruz', '2. Tema: Atatürk ve Kahramanlarımız', '3. Tema: Doğayı Tanıyoruz', '4. Tema: Bilgi Hazinemiz', '5. Tema: Yeteneklerimizi Kullanıyoruz', '6. Tema: Bilim Yolculuğu', '7. Tema: Millî Kültürümüz', '8. Tema: Hak ve Sorumluluklarımız'];
BIRIM['3|tur'] = ['1. Tema: Erdemler', '2. Tema: Millî Mücadele ve Atatürk', '3. Tema: Doğa ve Evren', '4. Tema: Okuma Kültürü', '5. Tema: Birey ve Toplum', '6. Tema: Bilim ve Teknoloji', '7. Tema: Millî Kültürümüz', '8. Tema: Vatandaşlık'];

/* ---------- t3-1-1 Başlık ve görsellerden tahmin ---------- */
soruTr('tbBaslik', 'T.O.3.2', [
  ['"Kayıp Cüzdan" başlıklı bir metin büyük olasılıkla neyi anlatır?', 'Kaybolan bir cüzdanla ilgili bir olayı', ['Bir pasta tarifini', 'Kuşların göçünü', 'Bir futbol maçını'], 'Başlık, metnin konusu hakkında ipucu verir: metinde bir cüzdan kaybolmuş olmalı.'],
  ['"Arıların Dünyası" başlıklı bir metinde aşağıdakilerden hangisini okumayı bekleriz?', 'Arıların nasıl yaşadığını', ['Gemilerin nasıl yüzdüğünü', 'Kışın nasıl giyinildiğini', 'Trafik kurallarını'], 'Başlıkta "arılar" geçiyor; metin arılarla ilgili bilgi verir.'],
  ['"Yağmurlu Bir Pazar" başlığı bize en çok hangisi hakkında ipucu verir?', 'Olayın geçtiği zaman ve hava durumu', ['Kişilerin adları', 'Metnin uzunluğu', 'Yazarın yaşı'], 'Başlıkta gün (pazar) ve hava (yağmurlu) söyleniyor.'],
  ['"Dedemin Saati" başlıklı bir metin büyük olasılıkla neyle ilgilidir?', 'Dedeye ait bir saatle ilgili bir anı ya da olayla', ['Okul kurallarıyla', 'Deniz canlılarıyla', 'Uzay yolculuğuyla'], 'Başlıktaki sözcükler konuyu haber verir.'],
  ['"Ormanın Bekçisi" başlıklı bir metinde hangisinin anlatılması beklenir?', 'Ormanı koruyan biri ya da bir canlı', ['Şehirdeki trafik', 'Bir matematik problemi', 'Yemek tarifi'], '"Orman" ve "bekçi" sözcükleri, ormanı koruyan bir kahramanı düşündürür.'],
  ['"Su Olmasaydı" başlıklı bir metin büyük olasılıkla neyi anlatır?', 'Suyun yaşamımız için önemini', ['Yüzme yarışlarını', 'Çöl hayvanlarının adlarını', 'Bardak yapımını'], 'Başlık bizi "su olmasaydı ne olurdu?" diye düşündürür.'],
  ['"Kütüphanede Bir Gün" başlığına bakarak olayın nerede geçtiğini tahmin edebilir miyiz?', 'Evet, kütüphanede geçer.', ['Evet, stadyumda geçer.', 'Evet, deniz kıyısında geçer.', 'Hayır, başlık hiçbir ipucu vermez.'], 'Başlıkta yer açıkça söyleniyor: kütüphane.'],
  ['"İlk Uçuş" başlıklı bir metinde hangi soruya cevap bulmayı bekleriz?', 'İlk uçuşu kim, nasıl yaptı?', ['En güzel çiçek hangisidir?', 'Ekmek nasıl yapılır?', 'Kaç mevsim vardır?'], 'Okumadan önce başlığa bakarak metinden ne öğreneceğimizi tahmin ederiz.'],
  ['"Küçük Kahraman" başlıklı bir hikâyenin baş kişisi için hangisi söylenebilir?', 'Yaşı ya da boyu küçük ama cesur biridir.', ['Çok yaşlı bir bilgedir.', 'Korkak bir devdir.', 'Bir şehir adıdır.'], '"Küçük" ve "kahraman" sözcükleri baş kişi hakkında ipucu verir.'],
  ['"Geri Dönüşüm Kutusu" başlıklı metinle ilgili hangi tahmin uygundur?', 'Atıkların ayrı toplanmasından söz eder.', ['Bir doğum gününden söz eder.', 'Bir dağ gezisinden söz eder.', 'Bir masal kahramanından söz eder.'], 'Başlıktaki "geri dönüşüm" sözü konuyu gösterir.'],
  ['Bir metnin başlığı ne işe yarar?', 'Metnin konusu hakkında ipucu verir.', ['Metnin kaç sayfa olduğunu gösterir.', 'Yazarın kaç yaşında olduğunu söyler.', 'Metindeki yazım yanlışlarını düzeltir.'], 'Başlık, metnin içeriğini kısaca haber verir.'],
  ['"Bayrak Töreni" başlıklı bir metnin hangi duyguyu anlatması beklenir?', 'Gurur ve saygı', ['Korku', 'Sıkıntı', 'Kıskançlık'], 'Bayrak törenleri gurur ve saygı duygusuyla anılır.'],
  ['"Tasarruf Kumbarası" başlıklı metin en çok hangi değerle ilgilidir?', 'Tutumlu olmakla', ['Cesaretle', 'Sabırsızlıkla', 'Kıskançlıkla'], 'Tasarruf, elimizdekileri dikkatli kullanmak, tutumlu olmaktır.'],
  ['"Yardım Eli" başlıklı metin en çok hangi değerle ilgilidir?', 'Yardımseverlikle', ['Tutumlulukla', 'Çalışkanlıkla', 'Temizlikle'], '"Yardım eli uzatmak" yardım etmek demektir.']
]);
soruTr('tbGorsel', 'T.O.3.1', [
  ['Bir metnin yanında şu görseller var: 🌧️ ☂️ 🌈. Bu metin büyük olasılıkla neyi anlatır?', 'Yağmurlu bir günü', ['Bir kış tatilini', 'Bir doğum gününü', 'Bir deprem tatbikatını'], 'Görsellerdeki yağmur bulutu, şemsiye ve gökkuşağı yağmurlu bir günü düşündürür.'],
  ['Bir metnin yanında şu görseller var: 📚 🤫 🪑. Olay büyük olasılıkla nerede geçer?', 'Kütüphanede', ['Stadyumda', 'Pazarda', 'Ormanda'], 'Kitaplar ve "sessiz ol" işareti kütüphaneyi düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🎒 🔦 🩹. Bu metin büyük olasılıkla neyle ilgilidir?', 'Acil durum çantası hazırlamakla', ['Resim yapmakla', 'Müzik dinlemekle', 'Kek pişirmekle'], 'Çanta, el feneri ve yara bandı acil durum hazırlığını düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🌱 💧 ☀️. Bu metin büyük olasılıkla neyi anlatır?', 'Bir bitkinin büyümesini', ['Bir geminin yolculuğunu', 'Bir sınavı', 'Bir kar tatilini'], 'Fidan, su ve güneş bitkinin büyümesi için gerekenlerdir.'],
  ['Bir metnin yanında şu görseller var: ⚽ 🥅 🏃. Bu metin büyük olasılıkla neyi anlatır?', 'Bir futbol maçını', ['Bir satranç turnuvasını', 'Bir resim sergisini', 'Bir kitap fuarını'], 'Top, kale ve koşan oyuncu futbol maçını düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🎂 🎈 🎁. Bu metin büyük olasılıkla neyi anlatır?', 'Bir doğum günü kutlamasını', ['Bir orman yangınını', 'Bir deney çalışmasını', 'Bir okul sınavını'], 'Pasta, balon ve hediye doğum gününü düşündürür.'],
  ['Bir metnin yanında şu görseller var: ♻️ 📄 🌳. Bu metin en çok hangi konuyla ilgilidir?', 'Kâğıdın geri dönüşümü ve ağaçların korunması', ['Uçakların uçması', 'Dişlerin fırçalanması', 'Şiir yazma'], 'Geri dönüşüm işareti, kâğıt ve ağaç birlikte bu konuyu düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🔬 🧪 📓. Bu metin büyük olasılıkla neyi anlatır?', 'Bir deney çalışmasını', ['Bir piknik gününü', 'Bir futbol maçını', 'Bir bayram ziyaretini'], 'Mikroskop, deney tüpü ve defter deney yapıldığını düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🇹🇷 🎺 👧👦. Bu metin büyük olasılıkla neyi anlatır?', 'Bir bayram törenini', ['Bir hastane ziyaretini', 'Bir alışverişi', 'Bir uyku saatini'], 'Bayrak, bando ve çocuklar bayram törenini düşündürür.'],
  ['Bir metnin yanında şu görseller var: 🗳️ ✋ 🏫. Bu metin büyük olasılıkla neyi anlatır?', 'Okulda yapılan bir seçimi', ['Bir yüzme yarışını', 'Bir masal dinletisini', 'Bir bahçe işini'], 'Oy sandığı, kalkan el ve okul bir seçimi düşündürür.'],
  ['Okumadan önce metnin görsellerini incelemek ne işe yarar?', 'Metnin konusu hakkında tahmin yürütmemizi sağlar.', ['Metni okumamıza gerek bırakmaz.', 'Metnin yazarını öğretir.', 'Yazım kurallarını öğretir.'], 'Görseller, başlık gibi, metin hakkında ipucu verir.'],
  ['Bir metnin görselinde üzgün bir çocuk ve kırık bir vazo var. Metinde büyük olasılıkla ne olmuştur?', 'Çocuk vazoyu kırmış ve üzülmüştür.', ['Çocuk yarışma kazanmıştır.', 'Çocuk tatile çıkmıştır.', 'Çocuk yeni bir vazo almıştır.'], 'Görseldeki kişinin duygusu ve nesneler olay hakkında ipucu verir.']
]);
soruTr('tbTers', 'T.O.3.2', [
  ['Bulduğu parayı sahibine veren bir çocuğun anlatıldığı metne hangi başlık en uygundur?', 'Dürüst Çocuk', ['Kış Uykusu', 'Mavi Balon', 'Hızlı Tren'], 'Başlık, metnin konusuyla ilgili olmalıdır.'],
  ['Susuz kalan bir fidanı her gün sulayan çocuğun anlatıldığı metne hangi başlık en uygundur?', 'Fidanın Dostu', ['Kayıp Anahtar', 'Gece Yolculuğu', 'Karlı Dağlar'], 'Metin bir fidan ve ona bakan çocukla ilgilidir.'],
  ['Depremden önce yapılması gerekenlerin anlatıldığı metne hangi başlık en uygundur?', 'Depreme Hazır mıyız?', ['En Sevdiğim Yemek', 'Uçurtma Şenliği', 'Kedimin Oyunları'], 'Başlık, metnin konusunu haber vermelidir.'],
  ['Kütüphaneden ilk kez kitap ödünç alan bir çocuğun anlatıldığı metne hangi başlık en uygundur?', 'İlk Kütüphane Kartım', ['Denizde Bir Gün', 'Kardan Adam', 'Karıncanın Yuvası'], 'Metin kütüphane ve kitap ödünç almayla ilgilidir.'],
  ['Arkadaşlarına pas vererek maçı kurtaran bir çocuğun anlatıldığı metne hangi başlık en uygundur?', 'Takım Olmak', ['Yalnız Ağaç', 'Sessiz Gece', 'Eski Radyo'], 'Metin takım oyununu anlatıyor.'],
  ['Uçağın nasıl bulunduğunu anlatan bir metne hangi başlık en uygundur?', 'Gökyüzüne Açılan Yol', ['Denizin Dibinde', 'Toprağın Altında', 'Mutfaktaki Sır'], 'Uçak gökyüzüyle ilgilidir; başlık konuyu yansıtmalıdır.'],
  ['Bayrağımıza nasıl saygı gösterdiğimizi anlatan bir metne hangi başlık en uygundur?', 'Bayrağıma Saygı', ['Renkli Kalemler', 'Okul Yolu', 'Yaz Tatili'], 'Metnin konusu bayrağa saygıdır.'],
  ['Oyun parkını temiz tutan çocukların anlatıldığı metne hangi başlık en uygundur?', 'Parkımız Tertemiz', ['Kayıp Uçurtma', 'Gökkuşağı', 'Büyük Yarış'], 'Başlık metindeki olayı kısaca anlatmalıdır.'],
  ['İyi bir başlık nasıl olmalıdır?', 'Kısa olmalı ve metnin konusunu yansıtmalıdır.', ['Çok uzun olmalıdır.', 'Metinle ilgisi olmamalıdır.', 'Yalnızca sayılardan oluşmalıdır.'], 'Başlık kısa, ilgi çekici ve konuyla ilgili olur.'],
  ['Evde tek başına kitap okumayı öğrenen küçük bir çocuğun anlatıldığı metne hangi başlık en uygundur?', 'Okumayı Söktüm', ['Yağmur Damlası', 'Pazar Yeri', 'Kayıp Top'], '"Okumayı sökmek" okumayı öğrenmek demektir; konuya uygundur.']
]);
soruTr('tbOnBilgi', 'T.O.3.2', [
  ['"Arılar bal yapar." cümlesini okurken daha önce bildiğimiz hangi bilgi metni anlamamıza yardım eder?', 'Arıların çiçeklere konduğu', ['Balıkların suda yaşadığı', 'Kışın kar yağdığı', 'Trenlerin raylarda gittiği'], 'Yeni okuduğumuzu, konuyla ilgili bildiklerimizle birleştiririz.'],
  ['Deprem hakkında bir metin okumadan önce hangisini hatırlamak işimize yarar?', 'Okuldaki deprem tatbikatında yaptıklarımızı', ['En sevdiğimiz çizgi filmi', 'Dün yediğimiz yemeği', 'Arkadaşımızın doğum gününü'], 'Konuyla ilgili yaşantılarımız metni anlamamızı kolaylaştırır.'],
  ['"Ön bilgi" ne demektir?', 'Bir konu hakkında önceden bildiklerimiz', ['Metnin son cümlesi', 'Kitabın arka kapağı', 'Yazarın adı'], 'Ön bilgi, okumaya başlamadan önce o konuda bildiklerimizdir.'],
  ['Su tasarrufu ile ilgili bir metin okuyacaksın. Hangi yaşantın bu metinle ilgilidir?', 'Dişlerini fırçalarken musluğu kapatman', ['Bisiklete binmen', 'Uçurtma uçurman', 'Resim yapman'], 'Su tasarrufu, suyu boşa akıtmamakla ilgilidir.'],
  ['Okurken yeni bilgileri bildiklerimizle ilişkilendirmek neyi sağlar?', 'Metni daha iyi anlamamızı', ['Metnin kısalmasını', 'Harflerin büyümesini', 'Başlığın değişmesini'], 'Bildiklerimizle bağlantı kurmak anlamayı kolaylaştırır.'],
  ['Kütüphane ile ilgili bir metin okuyacak olan Mert, hangi sorunun cevabını düşünürse okumaya daha iyi hazırlanır?', 'Kütüphanede hangi kurallara uyulur?', ['En hızlı hayvan hangisidir?', 'Yarın hava nasıl olacak?', 'Kaç tane kalemim var?'], 'Okumadan önce konuyla ilgili bildiklerimizi hatırlarız.'],
  ['Bir metni okumadan önce aşağıdakilerden hangisi yapılmaz?', 'Metnin son cümlesini ezberlemek', ['Başlığı okumak', 'Görselleri incelemek', 'Konuyla ilgili bildiklerini hatırlamak'], 'Okuma öncesinde başlığa, görsellere bakar ve bildiklerimizi hatırlarız.'],
  ['Tahminimiz metni okuyunca yanlış çıkarsa ne yaparız?', 'Tahminimizi metne göre düzeltiriz.', ['Okumayı bırakırız.', 'Metni değiştiririz.', 'Başlığı sileriz.'], 'Tahmin bir ön düşüncedir; okudukça kontrol eder, gerekirse düzeltiriz.']
]);
soruDogruYanlis('tbBilgi', 'T.O.3.1', 'Okumaya hazırlık', [
  'Okumadan önce metnin başlığını okuruz.', 'Görseller metnin konusu hakkında ipucu verir.', 'Okumadan önce konuyla ilgili bildiklerimizi hatırlarız.', 'Başlığa ve görsellere bakarak tahmin yürütürüz.', 'Okurken tahminlerimizin doğru olup olmadığını kontrol ederiz.', 'Başlık çoğu zaman metnin konusunu haber verir.'
], [
  ['Başlık okunmadan metne başlanmalıdır.', 'Önce başlığı okur, konu hakkında tahmin yürütürüz.'], ['Görsellerin metinle hiçbir ilgisi yoktur.', 'Görseller metnin içeriğiyle ilgilidir ve ipucu verir.'], ['Tahminlerimiz her zaman doğru çıkar.', 'Tahminler doğru da çıkabilir yanlış da; okuyarak kontrol ederiz.'],
  ['Bildiklerimizi hatırlamak okumayı zorlaştırır.', 'Ön bilgilerimiz metni anlamamızı kolaylaştırır.'], ['Tahmin yürütmek için metnin tamamını okumuş olmak gerekir.', 'Tahmin, okumadan önce başlık ve görsellere bakarak yapılır.']
]);
konu({ id: 't3-1-1', sinif: 3, ders: 'tur', birim: 0, ad: 'Okumaya hazırlık: başlık ve görsellerden tahmin', cikti: 'T.O.3.1 · T.O.3.2',
  bolumler: ['Okumadan önce', 'Tahmin yürütelim', 'Tahminimizi kontrol edelim'],
  sahneler: [
    sKart(0, 'Okumadan önce ne yaparız?', [
      ['Merhaba! Bugün iyi bir okurun okumaya nasıl hazırlandığını öğreniyoruz. İyi okurlar metne hemen dalmaz; önce metni tanır.', null],
      ['Önce başlığı okuruz. Başlık, metnin neyle ilgili olduğunu haber verir.', '1. Başlığı oku.'],
      ['Sonra görsellere bakarız. Resimler de bize ipucu verir.', '2. Görselleri incele.'],
      ['Ardından bu konuda neler bildiğimizi hatırlarız.', '3. Bildiklerini hatırla.'],
      ['Son olarak metinde neler olabileceğini tahmin ederiz.', '4. Tahmin yürüt.']
    ], ['Başlık, görseller ve bildiklerimiz okumaya hazırlar.', 'Başlık + görsel + bildiklerim = tahmin']),
    sResim(1, 'Başlık: Deprem Çantası', [
      ['Şimdi birlikte deneyelim. Okuyacağımız metnin başlığı: Deprem Çantası.', null, null, 'Metnin başlığı: Deprem Çantası'],
      ['Metnin yanındaki görsellerde bir sırt çantası görüyoruz.', '🎒', 'Sırt çantası'],
      ['Bir el feneri var.', '🔦', 'El feneri'],
      ['Bir şişe su ve ilk yardım malzemeleri var.', '🩹', 'İlk yardım'],
      ['Demek ki bu metinde bir aile depreme hazırlık yapıyor olabilir. İşte bu bir tahmindir.', '💡', 'Tahmin: depreme hazırlık']
    ], ['Başlık ve görseller birlikte güçlü bir ipucu verir.', 'İpuçlarını birleştir, tahmin et']),
    sSira(2, 'Tahmin et, oku, kontrol et', [
      ['Tahmin yürütmek işin yalnızca başıdır. Önce tahminimizi yaparız.', '💭', 'Tahmin et'],
      ['Sonra metni dikkatle okuruz.', '📖', 'Oku'],
      ['Okurken tahminimizin doğru olup olmadığına bakarız.', '🔍', 'Kontrol et'],
      ['Tahminimiz tutmadıysa üzülmeyiz; onu metne göre düzeltiriz.', '✏️', 'Gerekirse düzelt']
    ], ['İyi okur tahminini okurken kontrol eder.', 'Tahmin → okuma → kontrol']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Başlık, metnin konusu hakkında ipucu verir.', 'Başlık: konunun habercisi', 'Başlık, metnin konusu hakkında ipucu verir.'],
      ['Görseller de metnin içeriğini anlamamıza yardım eder.', 'Görseller: ikinci ipucu'],
      ['Konuyla ilgili bildiklerimizi hatırlamak anlamayı kolaylaştırır.', 'Ön bilgi: önceden bildiklerim'],
      ['Tahminimizi okurken kontrol eder, gerekirse düzeltiriz.', 'Tahminimi okurken kontrol ederim.']
    ])
  ],
  dene: deneSoru(['tbBaslik', 'tbGorsel', 'tbTers', 'tbOnBilgi'], ['Başlığı oku ve metnin neyi anlatabileceğini tahmin et.', 'Şimdi görsellere bak: metin neyle ilgili olabilir?', 'Bu kez sen başlık seç.', 'Son tur: bildiklerimizi hatırlayalım.']),
  turler: ['tbBaslik', 'tbGorsel', 'tbTers', 'tbOnBilgi', 'tbBilgi'],
  bolumTur: [['tbBilgi', 'tbOnBilgi'], ['tbBaslik', 'tbGorsel'], ['tbTers', 'tbOnBilgi']]
});

/* ---------- t3-1-2 Konu ve ana fikir ---------- */
soruOkuma('kaKonu', 'T.O.3.3', OKUMA3, okEtiket('konu'));
soruOkuma('kaAna', 'T.O.3.3', OKUMA3, okEtiket('ana'));
soruOkuma('kaBaslik', 'T.O.3.3', OKUMA3, function (x) { return x[4] === 'baslik' && x[0].indexOf('başlık') >= 0; });
const KA_AYIRT = [
  ['Paylaşmak arkadaşlığı güçlendirir.', 1], ['Simidini arkadaşıyla paylaşan bir çocuk', 0], ['Güzel sonuçlar için sabırlı olmalıyız.', 1], ['Fidan diken bir çocuk ile dedesi', 0],
  ['Bulduğumuz eşyayı sahibine vermeliyiz.', 1], ['Yolda cüzdan bulan bir öğrenci', 0], ['Doğayı korumak hepimizin görevidir.', 1], ['Sınıftaki geri dönüşüm kutusu', 0],
  ['Afetlere önceden hazırlanmalıyız.', 1], ['Bir ailenin deprem çantası hazırlaması', 0], ['Kitap okumak bilgimizi artırır.', 1], ['Kütüphaneye giden bir çocuk', 0],
  ['Birlikte çalışınca başarı gelir.', 1], ['Okul bahçesinde oynanan bir maç', 0], ['Vazgeçmeyen başarır.', 1], ['Ampulü bulan bilim insanının denemeleri', 0],
  ['Büyüklerimize saygılı davranmalıyız.', 1], ['Otobüste yaşlı bir teyzeye yer veren çocuk', 0], ['Suyu boşa harcamamalıyız.', 1], ['Musluğu açık unutan bir çocuk', 0],
  ['Hayvanları sevmeli ve korumalıyız.', 1], ['Sokakta bulunan yavru bir kedi', 0], ['Verdiğimiz sözü tutmalıyız.', 1], ['Arkadaşına söz veren bir çocuk', 0]
];
turEkle('kaAyirt', 'T.O.3.3', function (r) {
  const x = r.pick(KA_AYIRT), s = secenekKur(r, x[1] ? 'Ana fikir' : 'Konu', [x[1] ? 'Konu' : 'Ana fikir', 'Başlık', 'Yazarın adı']);
  return { q: 'Bir metinle ilgili şu ifade o metnin nesi olabilir? "' + x[0] + '"', gk: x[0], opts: s.opts, ans: s.ans, why: x[1] ? 'Bu ifade bir düşünce, bir mesaj bildiriyor ve yargı cümlesi biçiminde. Yazarın vermek istediği mesaj ana fikirdir.' : 'Bu ifade metnin neden söz ettiğini söylüyor; bir mesaj vermiyor. Metnin neden söz ettiği konudur.' };
});
/* özgün kısa şiirler: ana duygu */
const KA_SIIR = [
  ['Annem güler, ev ısınır,\nSofra kurulur, gün başlar.\nElleri değse saçıma\nBütün korkularım kaçar.', 'Anne sevgisi', ['Korku', 'Öfke', 'Kıskançlık']],
  ['Köyümün yolları uzak,\nDeresi şırıl şırıl akar.\nGözümü yumsam bir akşam\nBurnumda kokusu tüter.', 'Özlem', ['Sevinç', 'Öfke', 'Şaşkınlık']],
  ['Bayrağım göklerde dalgalanır,\nAl rengine bakar, coşarım.\nOnun gölgesinde büyürken\nGöğsümü gere gere yaşarım.', 'Bayrak sevgisi ve gurur', ['Üzüntü', 'Korku', 'Pişmanlık']],
  ['Kar yağdı, her yer bembeyaz,\nKızağım hazır, haydi yola!\nYanaklarım elma gibi,\nGülüyorum doya doya.', 'Sevinç', ['Özlem', 'Korku', 'Üzüntü']],
  ['Arkadaşım taşındı dün,\nSırası boş, sesi yok.\nTeneffüste top bekliyor,\nOynayacak kimsem yok.', 'Üzüntü ve yalnızlık', ['Sevinç', 'Gurur', 'Heyecan']],
  ['Bir fidan diktim bahçeye,\nSuyunu verdim her sabah.\nYaprak açtı, boy attı,\nSevincime ortak oldu dağ.', 'Doğa sevgisi', ['Korku', 'Öfke', 'Kıskançlık']],
  ['Yarın bayram, uyku tutmaz,\nYeni ayakkabım başucumda.\nSabah olsa da giysem diye\nSayıyorum saatleri karanlıkta.', 'Heyecan', ['Üzüntü', 'Öfke', 'Korku']],
  ['Öğretmenim tuttu elimden,\nHarfleri bir bir öğretti.\nOkudum ilk kitabımı,\nGözlerinin içi güldü.', 'Öğretmen sevgisi ve minnet', ['Korku', 'Kıskançlık', 'Özlem']]
];
turEkle('kaDuygu', 'T.O.3.3', function (r) { const x = r.pick(KA_SIIR), s = secenekKur(r, x[1], x[2]); return okumaEkle({ q: 'Bu şiirin ana duygusu nedir?', gk: x[0].slice(0, 20), opts: s.opts, ans: s.ans, why: 'Şiirlerde en çok hissettirilen duyguya ana duygu denir. Bu şiirde öne çıkan duygu: ' + x[1].toLocaleLowerCase('tr') + '.' }, x[0]); });
soruDogruYanlis('kaBilgi', 'T.O.3.3', 'Konu ve ana fikir', [
  'Metnin neden söz ettiğine konu denir.', 'Yazarın okura vermek istediği mesaja ana fikir denir.', 'Konuyu bulmak için "Bu metin neyi anlatıyor?" diye sorarız.', 'Ana fikri bulmak için "Yazar bize ne söylemek istiyor?" diye sorarız.', 'Ana fikir çoğunlukla bir cümleyle söylenir.', 'Şiirlerde en çok hissettirilen duyguya ana duygu denir.'
], [
  ['Konu ile ana fikir aynı şeydir.', 'Konu metnin neden söz ettiğidir; ana fikir ise verilen mesajdır.'], ['Ana fikir her zaman metnin başlığıdır.', 'Başlık ipucu verir ama ana fikir, metnin vermek istediği mesajdır.'], ['Bir metnin konusu, metindeki en uzun cümledir.', 'Konu bir cümle değil, metnin neden söz ettiğidir.'],
  ['Ana fikri bulmak için yalnızca ilk sözcüğe bakarız.', 'Ana fikri bulmak için metnin tamamını düşünürüz.'], ['Şiirlerde ana duygu olmaz.', 'Şiirlerde en çok hissettirilen duygu ana duygudur.']
]);
konu({ id: 't3-1-2', sinif: 3, ders: 'tur', birim: 0, ad: 'Metnin konusu ve ana fikri', cikti: 'T.O.3.3 · T.D.3.3',
  bolumler: ['Konu', 'Ana fikir', 'Konu mu, ana fikir mi?'],
  sahneler: [
    sKart(0, 'Konu nedir?', [
      ['Merhaba! Her metin bir şeyden söz eder. Bir metnin neden söz ettiğine konu denir.', 'Konu: metnin söz ettiği şey', 'Merhaba! Bir metnin neden söz ettiğine konu denir.'],
      ['Konuyu bulmak için kendimize şunu sorarız: Bu metin neyi anlatıyor?', 'Sorumuz: "Bu metin neyi anlatıyor?"'],
      ['Konu kısa söylenir. Bir cümle kurmamız gerekmez; birkaç sözcük yeter.', 'Konu kısaca söylenir.']
    ], ['Konu, metnin neden söz ettiğidir.', 'Konu = metin neyi anlatıyor?']),
    sMetin(0, 'Yarım Simit', [
      ['Kerem o sabah beslenmesini evde unutmuştu.'],
      ['Bunu fark eden Zeynep simidini ikiye böldü ve yarısını Kerem\'e uzattı.'],
      ['Kerem gülümseyerek teşekkür etti.'],
      ['*Konu:* yiyeceğini arkadaşıyla paylaşan bir çocuk', 'Bu metin neyi anlatıyor? Yiyeceğini arkadaşıyla paylaşan bir çocuğu. İşte bu, metnin konusudur.', 'Konu: yiyeceğini arkadaşıyla paylaşan bir çocuk']
    ], ['Konuyu bulmak için metnin tamamına bakarız.', 'Metnin tamamı neyi anlatıyor?'], ['Küçük bir metin okuyalım ve konusunu bulalım.', 'Bir metin okuyup konusunu bulalım.']),
    sKart(1, 'Ana fikir nedir?', [
      ['Yazarlar metinleri bize bir şey söylemek için yazar. Yazarın vermek istediği mesaja ana fikir denir.', 'Ana fikir: yazarın vermek istediği mesaj'],
      ['Ana fikri bulmak için şunu sorarız: Yazar bu metinle bize ne söylemek istiyor?', 'Sorumuz: "Yazar ne söylemek istiyor?"'],
      ['Yarım Simit metninde yazar bize şunu söylüyor: Paylaşmak arkadaşlığı güzelleştirir.', 'Örnek: Paylaşmak arkadaşlığı güzelleştirir.'],
      ['Şiirlerde ise en çok hissettirilen duyguya ana duygu deriz: sevgi, özlem, sevinç gibi.', 'Şiirde: ana duygu (sevgi, özlem, sevinç…)']
    ], ['Ana fikir bir cümleyle söylenen mesajdır.', 'Ana fikir = yazarın mesajı']),
    sIki(2, 'Konu mu, ana fikir mi?', 'Konu', 'Ana fikir', [
      ['Şimdi ikisini karşılaştıralım. Konu, metnin neden söz ettiğidir.', 0, 'Metin neyi anlatıyor?'],
      ['Ana fikir ise metnin verdiği mesajdır.', 1, 'Yazar ne söylemek istiyor?'],
      ['Konu birkaç sözcükle söylenir: fidan diken bir çocuk.', 0, 'Fidan diken bir çocuk'],
      ['Ana fikir bir yargı cümlesidir: Sabreden, emeğinin karşılığını alır.', 1, 'Sabreden, emeğinin karşılığını alır.'],
      ['Bir örnek daha. Konu: yolda cüzdan bulan bir öğrenci.', 0, 'Cüzdan bulan bir öğrenci'],
      ['Ana fikir: Bulduğumuz eşyayı sahibine ulaştırmalıyız.', 1, 'Bulduğumuzu sahibine vermeliyiz.']
    ], ['Konu neyin anlatıldığını, ana fikir ne denmek istendiğini gösterir.', 'Konu: ne anlatılıyor? · Ana fikir: ne deniyor?']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Konu, metnin neden söz ettiğidir.', 'Konu: metin neyi anlatıyor?', 'Konu, metnin neden söz ettiğidir.'],
      ['Ana fikir, yazarın bize vermek istediği mesajdır.', 'Ana fikir: yazarın mesajı'],
      ['Ana fikir bir cümleyle söylenir.', 'Ana fikir bir cümledir.'],
      ['Şiirlerde en çok hissettirilen duygu ana duygudur.', 'Şiirde: ana duygu']
    ])
  ],
  dene: deneSoru(['kaKonu', 'kaAna', 'kaAyirt', 'kaDuygu'], ['Metni oku ve konusunu bul.', 'Şimdi bir metnin ana fikrini bul.', 'Bu ifade konu mu, ana fikir mi?', 'Son tur: şiirin ana duygusunu bul.']),
  turler: ['kaKonu', 'kaAna', 'kaAyirt', 'kaDuygu', 'kaBaslik', 'kaBilgi'],
  bolumTur: [['kaKonu', 'kaBilgi'], ['kaAna', 'kaDuygu'], ['kaAyirt', 'kaBaslik']]
});
