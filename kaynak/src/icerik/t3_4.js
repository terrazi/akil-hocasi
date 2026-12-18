/* ===== 3. sınıf Türkçe · tamamlayıcı konular (1) ===== */

soruListe('t3Hece', 'TÜR.3.1.8', [
  ['"kitap" sözcüğü kaç heceden oluşur?', '2', ['1', '3', '4'], '"ki-tap" biçiminde ayrılır, 2 hecedir.'],
  ['"okul" sözcüğü kaç heceden oluşur?', '2', ['1', '3', '4'], '"o-kul" biçiminde ayrılır, 2 hecedir.'],
  ['"bilgisayar" sözcüğü kaç heceden oluşur?', '4', ['2', '3', '5'], '"bil-gi-sa-yar" biçiminde ayrılır, 4 hecedir.'],
  ['"ev" sözcüğü kaç heceden oluşur?', '1', ['2', '3', '4'], '"ev" tek hecelidir.'],
  ['"arkadaşlık" sözcüğü kaç heceden oluşur?', '4', ['2', '3', '5'], '"ar-ka-daş-lık" biçiminde ayrılır, 4 hecedir.'],
  ['Her hecede en az kaç ünlü harf bulunur?', '1', ['2', '3', 'Hiç'], 'Her hecede mutlaka bir ünlü harf bulunur.'],
  ['"Türkiye" sözcüğü kaç heceden oluşur?', '3', ['2', '4', '5'], '"Tür-ki-ye" biçiminde ayrılır, 3 hecedir.'],
  ['Satır sonunda sözcük neye göre bölünür?', 'Hecelerine göre', ['Harflerine göre', 'Ortadan', 'Rastgele'], 'Satır sonunda sözcük hecelerine göre bölünür ve kısa çizgi konur.'],
]);
soruListe('t3Harf', 'TÜR.3.1.8', [
  ['Türk alfabesinde kaç harf vardır?', '29', ['26', '28', '30'], 'Türk alfabesinde 29 harf bulunur.'],
  ['Türk alfabesinde kaç ünlü harf vardır?', '8', ['6', '7', '9'], 'a, e, ı, i, o, ö, u, ü olmak üzere 8 ünlü harf vardır.'],
  ['Türk alfabesinde kaç ünsüz harf vardır?', '21', ['20', '22', '23'], '29 harften 8\u2019i ünlü, 21\u2019i ünsüzdür.'],
  ['Alfabenin ilk harfi hangisidir?', 'A', ['B', 'Z', 'E'], 'Alfabenin ilk harfi A\u2019dır.'],
  ['Alfabenin son harfi hangisidir?', 'Z', ['Y', 'V', 'X'], 'Alfabenin son harfi Z\u2019dir.'],
  ['"Ğ" harfi sözcüğün neresinde bulunmaz?', 'Başında', ['Ortasında', 'Sonunda', 'Hiçbir yerinde'], '"Ğ" harfi hiçbir sözcüğün başında bulunmaz.'],
]);

kKonu('t3-1-8', 3, 'tur', 0, 'Harfler, heceler ve alfabe', 'TÜR.3.1.8', ['t3Hece', 't3Harf'], [
  ['Alfabemiz', [
    ['Türk alfabesinde 29 harf vardır.', '29 harf'],
    ['Bunların 8\u2019i ünlü harftir.', '8 ünlü'],
    ['a, e, ı, i, o, ö, u, ü ünlü harflerdir.', 'Ünlüler'],
    ['Geri kalan 21 harf ünsüzdür.', '21 ünsüz'],
    ['Alfabe A ile başlar, Z ile biter.', 'A → Z'],
  ], ['Alfabemiz 29 harften oluşur.', 'Alfabe']],
  ['Heceler', [
    ['Sözcükler hecelerden oluşur.', 'Hece'],
    ['Her hecede bir ünlü harf bulunur.', 'Ünlü şart'],
    ['"o-kul" iki hecelidir.', 'Örnek'],
    ['"bil-gi-sa-yar" dört hecelidir.', 'Dört hece'],
    ['Ünlü sayısı hece sayısını verir.', 'Sayma'],
  ], ['Ünlü sayısı hece sayısını gösterir.', 'Hece']],
  ['Satır sonunda bölme', [
    ['Satıra sığmayan sözcük bölünür.', 'Bölme'],
    ['Bölme hecelerden yapılır.', 'Heceden'],
    ['Satır sonuna kısa çizgi konur.', 'Çizgi'],
    ['Tek heceli sözcükler bölünmez.', 'Tek hece'],
    ['Bir harf tek başına satırda bırakılmaz.', 'Tek harf'],
  ], ['Bölme hecelere göre yapılır.', 'Bölme']],
]);

soruListe('t3Ek', 'TÜR.3.2.8', [
  ['"kitaplar" sözcüğündeki ek hangisidir?', '-lar', ['kitap', '-ler', '-lık'], '"kitap" köke "-lar" çoğul eki gelmiştir.'],
  ['"evde" sözcüğündeki "-de" ekinin görevi nedir?', 'Bulunma bildirir', ['Çoğul yapar', 'Olumsuz yapar', 'Soru sorar'], '"-de" eki bulunma durumu bildirir: evde, okulda.'],
  ['"göz-lük" sözcüğünde kök hangisidir?', 'göz', ['lük', 'gözlük', 'zlük'], 'Sözcüğün anlamlı en küçük parçası "göz" köküdür.'],
  ['"kalemlik" sözcüğüne hangi ek gelmiştir?', '-lik', ['-ler', '-de', '-siz'], '"kalem" köküne "-lik" eki gelerek yeni bir sözcük oluşmuştur.'],
  ['"susuz" sözcüğündeki "-suz" eki ne anlam katar?', 'Yokluk', ['Çokluk', 'Bulunma', 'Soru'], '"-suz/-siz" eki yokluk anlamı katar.'],
  ['Aşağıdakilerden hangisi köktür?', 'ev', ['evler', 'evde', 'evimiz'], '"ev" sözcüğü ek almamış köktür.'],
  ['"kuşlar" sözcüğünün kökü hangisidir?', 'kuş', ['kuşlar', 'lar', 'uşlar'], 'Çoğul eki çıkarılınca "kuş" kökü kalır.'],
]);

kKonu('t3-2-8', 3, 'tur', 1, 'Kök ve ek', 'TÜR.3.2.8', ['t3Ek', 'tcCogulYap'], [
  ['Kök nedir?', [
    ['Sözcüğün anlamlı en küçük parçasına kök denir.', 'Kök'],
    ['Kök bölünemez, bölünürse anlam kaybolur.', 'Bölünmez'],
    ['"kitap" bir köktür.', 'Örnek'],
    ['"göz", "ev", "su" da köktür.', 'Örnekler'],
    ['Kökü bulmak için ekleri çıkarırız.', 'Bulma'],
  ], ['Kök, sözcüğün anlamlı çekirdeğidir.', 'Kök']],
  ['Ek nedir?', [
    ['Köke eklenen parçalara ek denir.', 'Ek'],
    ['Ekler tek başına kullanılmaz.', 'Tek başına yok'],
    ['"-lar" çoğul eki sayıyı artırır.', 'Çoğul'],
    ['"-de" bulunma bildirir.', 'Bulunma'],
    ['"-lik" yeni sözcük türetir.', 'Türetme'],
  ], ['Ekler köke anlam ve görev katar.', 'Ek']],
  ['Birlikte kullanalım', [
    ['"kalem" + "-lik" = kalemlik.', 'Türetme'],
    ['"ev" + "-ler" = evler.', 'Çoğul'],
    ['Bir sözcükte birden çok ek olabilir.', 'Çok ek'],
    ['"kitaplarımız" üç ek taşır.', 'Örnek'],
    ['Kök hep en başta yer alır.', 'Sıra'],
  ], ['Kök ve ek birlikte sözcüğü oluşturur.', 'Birleşim']],
]);

soruListe('t3Noktalama', 'TÜR.3.3.8', [
  ['Sıralanan sözcükler arasına hangi işaret konur?', 'Virgül', ['Nokta', 'Ünlem', 'Soru işareti'], 'Eş görevli sözcükler arasına virgül konur: elma, armut, kiraz.'],
  ['Cümlenin sonuna anlatım bitmişse hangi işaret konur?', 'Nokta', ['Virgül', 'İki nokta', 'Kısa çizgi'], 'Tamamlanmış bir cümlenin sonuna nokta konur.'],
  ['Heyecan ve seslenme bildiren cümlenin sonuna ne konur?', 'Ünlem işareti', ['Nokta', 'Virgül', 'Üç nokta'], 'Heyecan, sevinç ve seslenmelerde ünlem işareti kullanılır.'],
  ['Konuşma çizgisi hangi durumda kullanılır?', 'Konuşmaları göstermek için', ['Sıralamak için', 'Soru sormak için', 'Bitirmek için'], 'Karşılıklı konuşmalarda satır başına konuşma çizgisi konur.'],
  ['Tırnak işareti ne için kullanılır?', 'Başkasının sözünü aktarmak için', ['Soru sormak için', 'Çoğul yapmak için', 'Bölmek için'], 'Başkasından aktarılan sözler tırnak içine alınır.'],
  ['Açıklama yapılacaksa hangi işaret kullanılır?', 'İki nokta', ['Ünlem', 'Soru işareti', 'Virgül'], 'Açıklama ya da örnek sıralamadan önce iki nokta konur.'],
  ['Alıntı cümle bitmemişse ne kullanılır?', 'Üç nokta', ['Nokta', 'Virgül', 'Ünlem'], 'Tamamlanmamış anlatımlarda üç nokta kullanılır.'],
]);

kKonu('t3-3-8', 3, 'tur', 2, 'Noktalama işaretlerini tanıyalım', 'TÜR.3.3.8', ['t3Noktalama', 'nkHangi', 'tVirgul'], [
  ['Cümle sonunda', [
    ['Tamamlanan cümlenin sonuna nokta konur.', 'Nokta'],
    ['Soru cümlesinin sonuna soru işareti konur.', 'Soru işareti'],
    ['Heyecan bildirende ünlem kullanılır.', 'Ünlem'],
    ['Tamamlanmamış anlatımda üç nokta konur.', 'Üç nokta'],
    ['İşaret cümlenin anlamını belirtir.', 'Anlam'],
  ], ['Her cümle sonu işareti farklı anlam taşır.', 'Cümle sonu']],
  ['Cümle içinde', [
    ['Sıralanan sözcükler arasına virgül konur.', 'Virgül'],
    ['Açıklamadan önce iki nokta kullanılır.', 'İki nokta'],
    ['Aktarılan söz tırnak içine alınır.', 'Tırnak'],
    ['Konuşmalarda konuşma çizgisi kullanılır.', 'Konuşma çizgisi'],
    ['Kesme işareti özel adlardan sonra gelir.', 'Kesme'],
  ], ['Cümle içi işaretler anlamı netleştirir.', 'Cümle içi']],
  ['Neden önemli?', [
    ['Noktalama anlamı değiştirebilir.', 'Anlam'],
    ['"Yemek, yedi." ile "Yemek yedi." farklıdır.', 'Örnek'],
    ['Doğru noktalama okumayı kolaylaştırır.', 'Okuma'],
    ['Metni anlamamıza yardım eder.', 'Anlama'],
    ['Yazılı anlatımın kurallarıdır.', 'Kural'],
  ], ['Noktalama anlamı belirler.', 'Önem']],
]);
