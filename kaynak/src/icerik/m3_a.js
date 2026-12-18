/* ===== 3. sınıf Matematik · tamamlayıcı konular (4) ===== */

turEkle('m3SayiDogru', 'MAT.3.1.10', function (r) {
  const bas = r.int(0, 8) * 100, adim = r.pick([10, 20, 50, 100]);
  const k = r.int(1, 5), dogru = bas + adim * k;
  const s = sayiSecenek(r, dogru, [dogru + adim, dogru - adim, bas, dogru + 1], 0, 2000);
  return { q: 'Sayı doğrusunda ' + bas + ' sayısından başlayıp ' + adim + '\u2019' + (adim === 100 ? 'er' : 'ar') + ' ' + adim + '\u2019' + (adim === 100 ? 'er' : 'ar') + ' ileri sayıldığında ' + k + '. adımda hangi sayıya gelinir?',
    gk: 'sd|' + bas + '|' + adim + '|' + k, opts: s.opts, ans: s.ans,
    why: bas + ' + ' + adim + ' × ' + k + ' = ' + dogru + ' bulunur.' };
});

kKonu('m3-1-12', 3, 'mat', 0, 'Sayı doğrusunda sayılar', 'MAT.3.1.10', ['m3SayiDogru', 'm3EnBuyuk'], [
  ['Sayı doğrusu', [
    ['Sayıları bir doğru üzerinde gösterebiliriz.', 'Doğru'],
    ['Sayı doğrusunda sayılar sırayla yer alır.', 'Sıra'],
    ['Sağa gittikçe sayılar büyür.', 'Sağa'],
    ['Sola gittikçe sayılar küçülür.', 'Sola'],
    ['Aralıklar eşit olmalıdır.', 'Eşit aralık'],
  ], ['Sayı doğrusu sıralamayı gösterir.', 'Doğru']],
  ['Adımlarla sayma', [
    ['Belirli adımlarla ileri sayabiliriz.', 'İleri'],
    ['Onar onar sayınca 10, 20, 30 olur.', 'Onar'],
    ['Yüzer yüzer sayınca 100, 200, 300 olur.', 'Yüzer'],
    ['Geri sayarken çıkarma yaparız.', 'Geri'],
    ['Adım büyüklüğü sayma hızını belirler.', 'Adım'],
  ], ['Ritmik sayma doğruda ilerlemektir.', 'Sayma']],
  ['Yerini bulalım', [
    ['Bir sayının yerini aralıklara bakarak buluruz.', 'Yer'],
    ['250 sayısı 200 ile 300 arasındadır.', 'Arasında'],
    ['Ortaya yakınsa yarıdadır.', 'Orta'],
    ['Komşu onlukları belirleriz.', 'Komşu'],
    ['Bu yöntem yuvarlamada da işe yarar.', 'Yuvarlama'],
  ], ['Sayı doğrusu konumu gösterir.', 'Konum']],
]);

turEkle('m3KesirKadar3', 'MAT.3.2.9', function (r) {
  const payda = r.pick([2, 3, 4, 5]), birim = r.int(2, 10), butun = payda * birim;
  const dogru = birim;
  const s = sayiSecenek(r, dogru, [butun, payda, dogru + 1, dogru * 2], 1, 200);
  return { q: butun + ' cevizin 1/' + payda + '\u2019i kaç cevizdir?', gk: 'kk3|' + butun + '|' + payda,
    opts: s.opts, ans: s.ans,
    why: butun + ' : ' + payda + ' = ' + dogru + '. Bütünün 1/' + payda + '\u2019i ' + dogru + ' cevizdir.' };
});

kKonu('m3-2-16', 3, 'mat', 1, 'Bütünün kesri kadarını bulma', 'MAT.3.2.9', ['m3KesirKadar3', 'bkParca'], [
  ['Eşit paylara ayıralım', [
    ['Bir bütünü eşit paylara ayırırız.', 'Eşit pay'],
    ['Pay sayısı paydayı verir.', 'Payda'],
    ['12 cevizi 3 eş gruba ayırırsak her grupta 4 olur.', 'Örnek'],
    ['Bu, 12\u2019nin 1/3\u2019üdür.', 'Kesir'],
    ['Bölme işlemi bunu sağlar.', 'Bölme'],
  ], ['Bütünü paydaya böleriz.', 'Bölme']],
  ['Birden çok pay', [
    ['Birden çok pay istenirse çarparız.', 'Çarpma'],
    ['12\u2019nin 2/3\u2019ü için önce 12 : 3 = 4.', 'Adım 1'],
    ['Sonra 4 × 2 = 8 bulunur.', 'Adım 2'],
    ['Sonuç 8 olur.', 'Sonuç'],
    ['Önce böl, sonra çarp kuralı geçerlidir.', 'Kural'],
  ], ['Böl ve çarp yöntemi kullanılır.', 'Yöntem']],
  ['Günlük hayatta', [
    ['Pastayı eşit dilimlere böleriz.', 'Pasta'],
    ['Şekerleri arkadaşlarla paylaşırız.', 'Paylaşım'],
    ['Yarım saat 30 dakikadır.', 'Saat'],
    ['Çeyrek ekmek bütünün dörtte biridir.', 'Ekmek'],
    ['Kesirler her gün karşımıza çıkar.', 'Hayat'],
  ], ['Kesirler paylaşımda kullanılır.', 'Kullanım']],
]);

turEkle('m3KalanYorum', 'MAT.3.3.15', function (r) {
  const bolen = r.int(3, 9), bolum = r.int(3, 12), kalan = r.int(1, bolen - 1);
  const bolunen = bolen * bolum + kalan;
  const tur = r.int(0, 1);
  let dogru, q, nic;
  if (tur === 0) { dogru = kalan; q = bolunen + ' şeker ' + bolen + ' çocuğa eşit paylaştırılırsa kaç şeker artar?'; nic = bolunen + ' : ' + bolen + ' işleminde bölüm ' + bolum + ', kalan ' + kalan + ' olur. Yani ' + kalan + ' şeker artar.'; }
  else { dogru = bolum; q = bolunen + ' şeker ' + bolen + ' çocuğa eşit paylaştırılırsa her çocuğa kaç şeker düşer?'; nic = bolunen + ' : ' + bolen + ' işleminde bölüm ' + bolum + ' olduğundan her çocuğa ' + bolum + ' şeker düşer (' + kalan + ' şeker artar).'; }
  const s = sayiSecenek(r, dogru, [dogru + 1, dogru - 1, bolunen, bolen], 0, 200);
  return { q: q, gk: 'ky|' + tur + '|' + bolunen + '|' + bolen, opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m3-3-15', 3, 'mat', 2, 'Bölmede kalanı yorumlama', 'MAT.3.3.15', ['m3KalanYorum', 'blKalan', 'blSaglama'], [
  ['Kalan nedir?', [
    ['Bölmede her zaman tam paylaşım olmaz.', 'Tam değil'],
    ['Paylaştırılamayan miktara kalan denir.', 'Kalan'],
    ['Kalan bölenden küçük olmalıdır.', 'Küçük'],
    ['17 : 5 işleminde bölüm 3, kalan 2\u2019dir.', 'Örnek'],
    ['Kalan sıfırsa tam bölünme vardır.', 'Tam bölünme'],
  ], ['Kalan bölenden küçüktür.', 'Kalan']],
  ['Kalanı yorumlayalım', [
    ['Soru neyi soruyorsa ona bakarız.', 'Soru'],
    ['"Her birine kaç düşer" bölümü sorar.', 'Bölüm'],
    ['"Kaç tane artar" kalanı sorar.', 'Kalan'],
    ['"Kaç kutu gerekir" bazen bir fazla ister.', 'Bir fazla'],
    ['Yorum soruya göre değişir.', 'Yorum'],
  ], ['Kalanın anlamı soruya bağlıdır.', 'Yorum']],
  ['Sağlama', [
    ['Bölüm × bölen + kalan = bölünen olmalıdır.', 'Kural'],
    ['3 × 5 + 2 = 17 doğrudur.', 'Örnek'],
    ['Sağlama işlemi kontrol eder.', 'Kontrol'],
    ['Yanlışsa işlemi tekrar yaparız.', 'Tekrar'],
    ['Sağlama alışkanlığı güven verir.', 'Güven'],
  ], ['Sağlama bölmeyi doğrular.', 'Sağlama']],
]);

turEkle('m3Susleme', 'MAT.3.5.5', function (r) {
  const sekiller = ['kare', 'üçgen', 'daire', 'yıldız'];
  const n = r.int(3, 4);
  const motif = []; for (let i = 0; i < n; i++) motif.push(sekiller[i % sekiller.length]);
  const sira = r.int(n + 1, n + 8);
  const dogru = motif[(sira - 1) % n];
  const s = secenekKur(r, dogru, sekiller.filter(function (x) { return x !== dogru; }));
  return { q: motif.join(' - ') + ' biçiminde tekrarlanan bir örüntüde ' + sira + '. şekil hangisidir?',
    gk: 'ss|' + motif.join('') + '|' + sira, opts: s.opts, ans: s.ans,
    why: 'Motif ' + n + ' şekilde bir tekrarlanır. ' + sira + ' : ' + n + ' işleminde kalan ' + ((sira - 1) % n + 1) + '. sırayı verir, bu da ' + dogru + ' olur.' };
});

kKonu('m3-5-5', 3, 'mat', 4, 'Örüntü ve süsleme', 'MAT.3.5.5', ['m3Susleme', 'orSonraki', 'orKural'], [
  ['Örüntü nedir?', [
    ['Belirli bir kurala göre tekrarlanan dizilişe örüntü denir.', 'Örüntü'],
    ['Şekil, renk ya da sayı örüntüsü olabilir.', 'Çeşit'],
    ['Tekrarlanan bölüme motif denir.', 'Motif'],
    ['Motifi bulunca devamı tahmin edilir.', 'Tahmin'],
    ['Kilim desenleri örüntüye örnektir.', 'Kilim'],
  ], ['Örüntü kurallı bir tekrardır.', 'Örüntü']],
  ['Motifi bulalım', [
    ['Önce tekrarlanan bölümü ararız.', 'Arama'],
    ['Motifin kaç ögeden oluştuğunu sayarız.', 'Sayma'],
    ['Sonraki ögeyi motife bakarak buluruz.', 'Devam'],
    ['Uzak sıraları bölme ile buluruz.', 'Bölme'],
    ['Kalan, motifteki sırayı verir.', 'Kalan'],
  ], ['Motif örüntünün anahtarıdır.', 'Motif']],
  ['Süsleme yapalım', [
    ['Şekilleri boşluk bırakmadan döşeyebiliriz.', 'Döşeme'],
    ['Kare ve üçgenler iyi döşenir.', 'Kare · üçgen'],
    ['Çinilerde süsleme sanatı görülür.', 'Çini'],
    ['Simetri süslemeyi güzelleştirir.', 'Simetri'],
    ['Kendi örüntümüzü tasarlayabiliriz.', 'Tasarım'],
  ], ['Süsleme örüntünün sanatıdır.', 'Süsleme']],
]);

turEkle('m3Olasi', 'MAT.3.6.5', function (r) {
  const veri = [['Bir madenî para atıldığında tura gelmesi', 'olası'],
    ['Bir zar atıldığında 8 gelmesi', 'imkânsız'],
    ['Bir zar atıldığında 1 ile 6 arasında sayı gelmesi', 'kesin'],
    ['İçinde yalnızca mavi bilye olan torbadan kırmızı çekilmesi', 'imkânsız'],
    ['Yarın okula gitmek', 'olası'],
    ['Bir haftanın 7 gün sürmesi', 'kesin']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], ['olası', 'imkânsız', 'kesin'].filter(function (y) { return y !== x[1]; }));
  return { q: x[0] + ' olayı nasıl bir olaydır?', gk: 'ol3|' + x[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' olayı ' + x[1] + ' bir olaydır.' };
});

kKonu('m3-6-5', 3, 'mat', 5, 'Olası durumlar', 'MAT.3.6.5', ['m3Olasi', 'm3Sutun'], [
  ['Kesin olaylar', [
    ['Mutlaka gerçekleşen olaylar kesindir.', 'Kesin'],
    ['Güneşin doğması kesin bir olaydır.', 'Güneş'],
    ['Bir haftanın 7 gün sürmesi kesindir.', 'Hafta'],
    ['Zarda 1-6 arası sayı gelmesi kesindir.', 'Zar'],
    ['Kesin olaylar her zaman olur.', 'Her zaman'],
  ], ['Kesin olay mutlaka gerçekleşir.', 'Kesin']],
  ['İmkânsız olaylar', [
    ['Hiç gerçekleşmeyecek olaylar imkânsızdır.', 'İmkânsız'],
    ['Zarda 8 gelmesi imkânsızdır.', 'Zar'],
    ['Yalnız mavi bilyeli torbadan kırmızı çıkmaz.', 'Torba'],
    ['Pazartesiden sonra çarşamba gelmez.', 'Gün'],
    ['İmkânsız olaylar asla olmaz.', 'Asla'],
  ], ['İmkânsız olay hiç gerçekleşmez.', 'İmkânsız']],
  ['Olası olaylar', [
    ['Gerçekleşebilecek olaylara olası denir.', 'Olası'],
    ['Parada tura gelmesi olasıdır.', 'Para'],
    ['Yarın yağmur yağması olasıdır.', 'Yağmur'],
    ['Sayısı çok olanın gelmesi daha olasıdır.', 'Daha olası'],
    ['Olasılıkları karşılaştırabiliriz.', 'Karşılaştırma'],
  ], ['Olası olay gerçekleşebilir.', 'Olası']],
]);

turEkle('m3Cevre3', 'MAT.3.4.8', function (r) {
  const tur = r.int(0, 1);
  let q, dogru, nic;
  if (tur === 0) { const k = r.int(3, 20); dogru = k * 4; q = 'Bir kenarı ' + k + ' cm olan karenin çevresi kaç santimetredir?'; nic = 'Karenin dört kenarı eşittir: ' + k + ' × 4 = ' + dogru + ' cm.'; }
  else { const u = r.int(5, 20), g = r.int(2, u - 1); dogru = (u + g) * 2; q = 'Uzun kenarı ' + u + ' cm, kısa kenarı ' + g + ' cm olan dikdörtgenin çevresi kaç santimetredir?'; nic = '(' + u + ' + ' + g + ') × 2 = ' + dogru + ' cm.'; }
  const s = sayiSecenek(r, dogru, [dogru + 2, dogru - 2, Math.round(dogru / 2), dogru + 4], 1, 300);
  return { q: q, gk: 'cv3|' + tur + '|' + q, opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m3-4-8', 3, 'mat', 3, 'Kare ve dikdörtgenin çevresi', 'MAT.3.4.8', ['m3Cevre3', 'cvKenar', 'cvDuzgun'], [
  ['Çevre nedir?', [
    ['Bir şeklin kenarları boyunca ölçülen uzunluğa çevre denir.', 'Çevre'],
    ['Çevre, kenar uzunluklarının toplamıdır.', 'Toplam'],
    ['Bahçeye çekilen tel çevreyi gösterir.', 'Bahçe'],
    ['Çevre uzunluk birimiyle ölçülür.', 'Birim'],
    ['Santimetre ve metre kullanılır.', 'cm · m'],
  ], ['Çevre kenarların toplamıdır.', 'Çevre']],
  ['Karenin çevresi', [
    ['Karenin dört kenarı eşittir.', 'Eşit kenar'],
    ['Bir kenarı 4 ile çarparız.', 'Kısa yol'],
    ['Bir kenarı 6 cm ise çevre 24 cm olur.', 'Örnek'],
    ['Dört kenarı toplamak da aynı sonucu verir.', 'Toplama'],
    ['Çarpma işlemi daha hızlıdır.', 'Hız'],
  ], ['Kare çevresi kenar × 4\u2019tür.', 'Kare']],
  ['Dikdörtgenin çevresi', [
    ['Dikdörtgende karşılıklı kenarlar eşittir.', 'Karşılıklı'],
    ['Uzun ve kısa kenarı toplarız.', 'Toplama'],
    ['Sonucu 2 ile çarparız.', 'Çarpma'],
    ['8 cm ve 3 cm için (8+3)×2 = 22 cm.', 'Örnek'],
    ['Dört kenarı tek tek toplamak da olur.', 'Alternatif'],
  ], ['Dikdörtgen çevresi (uzun+kısa)×2\u2019dir.', 'Dikdörtgen']],
]);
