/* ===== 3. sınıf Matematik · tamamlayıcı konular (3) ===== */

turEkle('m3Prizma', 'MAT.3.4.6', function (r) {
  const veri = [['Küpün kaç yüzü vardır?', '6'], ['Küpün kaç ayrıtı vardır?', '12'], ['Küpün kaç köşesi vardır?', '8'],
    ['Dikdörtgenler prizmasının kaç yüzü vardır?', '6'], ['Dikdörtgenler prizmasının kaç köşesi vardır?', '8'],
    ['Kare piramidin kaç köşesi vardır?', '5'], ['Silindirin kaç düz yüzü vardır?', '2'],
    ['Üçgen prizmanın kaç yüzü vardır?', '5']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], tekilAl(['4', '5', '6', '8', '10', '12', '2', '3'].filter(function (y) { return y !== x[1]; }), 3));
  return { q: x[0], gk: 'pz|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' Cevap: ' + x[1] + '.' };
});
turEkle('m3PrizmaAd', 'MAT.3.4.6', function (r) {
  const veri = [['Bütün yüzleri kare olan geometrik cisim', 'küp'],
    ['Yüzleri dikdörtgenlerden oluşan geometrik cisim', 'dikdörtgenler prizması'],
    ['İki dairesel yüzü ve bir eğri yüzeyi olan cisim', 'silindir'],
    ['Taban dışındaki yüzleri üçgen olan, tepe noktası bulunan cisim', 'piramit'],
    ['Hiç köşesi ve ayrıtı olmayan, tamamen yuvarlak cisim', 'küre']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], veri.map(function (y) { return y[1]; }).filter(function (y) { return y !== x[1]; }));
  return { q: x[0] + ' hangisidir?', gk: 'pa|' + x[1], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + ' olarak adlandırılır.' };
});

kKonu('m3-4-6', 3, 'mat', 3, 'Küp, prizma ve diğer cisimler', 'MAT.3.4.6', ['m3Prizma', 'm3PrizmaAd'], [
  ['Küp', [
    ['Küpün bütün yüzleri karedir.', 'Kare yüz'],
    ['Küpün 6 yüzü vardır.', '6 yüz'],
    ['12 ayrıtı vardır.', '12 ayrıt'],
    ['8 köşesi vardır.', '8 köşe'],
    ['Zar bir küp örneğidir.', 'Zar'],
  ], ['Küpün 6 yüzü, 12 ayrıtı, 8 köşesi vardır.', 'Küp']],
  ['Dikdörtgenler prizması', [
    ['Yüzleri dikdörtgenlerden oluşur.', 'Dikdörtgen'],
    ['6 yüzü, 12 ayrıtı ve 8 köşesi vardır.', 'Sayılar'],
    ['Kitap ve kutu buna örnektir.', 'Örnek'],
    ['Küp özel bir dikdörtgenler prizmasıdır.', 'İlişki'],
    ['Karşılıklı yüzleri eşittir.', 'Eşit yüz'],
  ], ['Prizma kutu biçimli bir cisimdir.', 'Prizma']],
  ['Diğer cisimler', [
    ['Silindirin iki dairesel yüzü vardır.', 'Silindir'],
    ['Konserve kutusu silindir biçimlidir.', 'Konserve'],
    ['Küre tamamen yuvarlaktır.', 'Küre'],
    ['Topun köşesi ve ayrıtı yoktur.', 'Top'],
    ['Piramidin bir tepe noktası vardır.', 'Piramit'],
  ], ['Her cismin kendine özgü özellikleri vardır.', 'Cisim']],
]);

turEkle('m3Aci3', 'MAT.3.4.7', function (r) {
  const veri = [['Dik açıdan küçük açı', 'dar açı'], ['Dik açıdan büyük açı', 'geniş açı'],
    ['Köşesi tam köşe biçiminde olan açı', 'dik açı'], ['Kare ve dikdörtgenin köşelerindeki açı', 'dik açı'],
    ['Bir saatin 3\u2019ü gösterdiğindeki akrep yelkovan açısı', 'dik açı']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], ['dar açı', 'dik açı', 'geniş açı', 'doğru açı'].filter(function (y) { return y !== x[1]; }));
  return { q: x[0] + ' hangisidir?', gk: 'ac3|' + x[0], opts: s.opts, ans: s.ans, why: x[0] + ' "' + x[1] + '" olarak adlandırılır.' };
});

kKonu('m3-4-7', 3, 'mat', 3, 'Açıları tanıyalım', 'MAT.3.4.7', ['m3Aci3', 'gsKenar'], [
  ['Açı nedir?', [
    ['İki ışının birleşmesiyle açı oluşur.', 'Açı'],
    ['Birleşme noktasına köşe denir.', 'Köşe'],
    ['Açıklığın büyüklüğü açıyı belirler.', 'Açıklık'],
    ['Makasın açılması açı oluşturur.', 'Makas'],
    ['Saat akrep ve yelkovanı açı yapar.', 'Saat'],
  ], ['Açı iki ışının oluşturduğu açıklıktır.', 'Açı']],
  ['Üç çeşit açı', [
    ['Dik açı tam köşe biçimindedir.', 'Dik'],
    ['Karenin köşeleri dik açıdır.', 'Kare'],
    ['Dik açıdan küçük olana dar açı denir.', 'Dar'],
    ['Dik açıdan büyük olana geniş açı denir.', 'Geniş'],
    ['Gönye dik açıyı kontrol etmeye yarar.', 'Gönye'],
  ], ['Dar, dik ve geniş açı vardır.', 'Çeşit']],
  ['Çevremizde açılar', [
    ['Kitap köşesi dik açıdır.', 'Kitap'],
    ['Açılan bir kapı farklı açılar oluşturur.', 'Kapı'],
    ['Merdiven basamakları dik açı yapar.', 'Merdiven'],
    ['Pizza dilimi dar açı olabilir.', 'Dilim'],
    ['Açıları fark etmek geometriyi kolaylaştırır.', 'Fark etme'],
  ], ['Açılar her yerde karşımıza çıkar.', 'Çevre']],
]);

turEkle('m3Yon', 'MAT.3.5.4', function (r) {
  const veri = [['Bir nesnenin sağındaki', 'sağ'], ['Bir nesnenin solundaki', 'sol'],
    ['Bir nesnenin üstündeki', 'üst'], ['Bir nesnenin altındaki', 'alt'],
    ['Bir nesnenin önündeki', 'ön'], ['Bir nesnenin arkasındaki', 'arka']];
  const x = r.pick(veri);
  const s = secenekKur(r, x[1], tekilAl(veri.map(function (y) { return y[1]; }).filter(function (y) { return y !== x[1]; }), 3));
  return { q: x[0] + ' konumu nasıl adlandırılır?', gk: 'yn3|' + x[1], opts: s.opts, ans: s.ans,
    why: x[0] + ' konum "' + x[1] + '" olarak ifade edilir.' };
});
turEkle('m3Kareli', 'MAT.3.5.4', function (r) {
  const sag = r.int(1, 6), yukari = r.int(1, 6);
  const dogru = sag + ' sağa, ' + yukari + ' yukarı';
  const yanlis = [sag + ' sola, ' + yukari + ' yukarı', yukari + ' sağa, ' + sag + ' yukarı', sag + ' sağa, ' + yukari + ' aşağı'];
  const s = secenekKur(r, dogru, yanlis);
  return { q: 'Kareli kâğıtta bir noktadan ' + sag + ' birim sağa, ' + yukari + ' birim yukarı gidildi. Bu hareket nasıl ifade edilir?',
    gk: 'kr3|' + sag + '|' + yukari, opts: s.opts, ans: s.ans,
    why: 'Hareket "' + dogru + '" biçiminde ifade edilir; önce yatay sonra dikey yön söylenir.' };
});

kKonu('m3-5-4', 3, 'mat', 4, 'Konum ve yön', 'MAT.3.5.4', ['m3Yon', 'm3Kareli'], [
  ['Yön sözcükleri', [
    ['Sağ ve sol yatay yönleri gösterir.', 'Sağ · sol'],
    ['Üst ve alt dikey yönleri gösterir.', 'Üst · alt'],
    ['Ön ve arka derinliği gösterir.', 'Ön · arka'],
    ['Yönler bakış açısına göre değişir.', 'Bakış'],
    ['Karşımızdaki kişinin sağı bizim solumuzdur.', 'Karşı'],
  ], ['Yön sözcükleri konumu anlatır.', 'Yön']],
  ['Kareli kâğıtta', [
    ['Kareli kâğıtta konumu birimle anlatırız.', 'Birim'],
    ['"3 sağa, 2 yukarı" gibi ifade kullanırız.', 'İfade'],
    ['Önce yatay, sonra dikey yön söylenir.', 'Sıra'],
    ['Bu yolla şekil çizimi tarif edilir.', 'Çizim'],
    ['Haritalarda da benzer yöntem kullanılır.', 'Harita'],
  ], ['Kareli kâğıt konumu kolaylaştırır.', 'Kareli']],
  ['Yönergeyi izleyelim', [
    ['Yönergeleri sırayla uygularız.', 'Sıra'],
    ['Her adımı kontrol ederiz.', 'Kontrol'],
    ['Bir adımı atlarsak sonuç değişir.', 'Atlama'],
    ['Yönergeyi başkasına da anlatabiliriz.', 'Anlatma'],
    ['Açık yönerge doğru sonucu getirir.', 'Açıklık'],
  ], ['Yönerge adım adım izlenir.', 'Yönerge']],
]);

turEkle('m3Sutun', 'MAT.3.6.4', function (r) {
  const adlar = ['Elma', 'Muz', 'Çilek', 'Kiraz'];
  const degerler = []; while (degerler.length < 4) { const c = r.int(2, 14); if (degerler.indexOf(c) < 0) degerler.push(c); }
  const tur = r.int(0, 2);
  let q, dogru, nic;
  if (tur === 0) { const i = degerler.indexOf(Math.max.apply(null, degerler)); dogru = adlar[i]; q = 'Grafikte ' + adlar.map(function (a, j) { return a + ': ' + degerler[j]; }).join(', ') + ' gösterilmiştir. En çok sevilen meyve hangisidir?'; nic = 'En yüksek sütun ' + degerler[i] + ' ile ' + adlar[i] + ' meyvesine aittir.'; }
  else if (tur === 1) { const i = degerler.indexOf(Math.min.apply(null, degerler)); dogru = adlar[i]; q = 'Grafikte ' + adlar.map(function (a, j) { return a + ': ' + degerler[j]; }).join(', ') + ' gösterilmiştir. En az sevilen meyve hangisidir?'; nic = 'En kısa sütun ' + degerler[i] + ' ile ' + adlar[i] + ' meyvesine aittir.'; }
  else { const t = degerler.reduce(function (a, b) { return a + b; }, 0); const s2 = sayiSecenek(r, t, [t + 2, t - 2, t + 5, t - 5], 1, 200);
    return { q: 'Grafikte ' + adlar.map(function (a, j) { return a + ': ' + degerler[j]; }).join(', ') + ' gösterilmiştir. Toplam kaç öğrenci oy kullanmıştır?',
      gk: 'st3|' + degerler.join('-'), opts: s2.opts, ans: s2.ans, why: degerler.join(' + ') + ' = ' + t + ' öğrenci oy kullanmıştır.' }; }
  const s = secenekKur(r, dogru, adlar.filter(function (a) { return a !== dogru; }));
  return { q: q, gk: 'st3|' + tur + '|' + degerler.join('-'), opts: s.opts, ans: s.ans, why: nic };
});

kKonu('m3-6-4', 3, 'mat', 5, 'Sütun grafiği okuyalım', 'MAT.3.6.4', ['m3Sutun', 'grOku', 'grEn'], [
  ['Sütun grafiği', [
    ['Veriler sütunlarla gösterilebilir.', 'Sütun'],
    ['Her sütun bir seçeneği gösterir.', 'Seçenek'],
    ['Sütunun yüksekliği sayıyı verir.', 'Yükseklik'],
    ['Grafikte başlık ve eksen adları bulunur.', 'Başlık'],
    ['Grafik veriyi hızlı okumayı sağlar.', 'Hız'],
  ], ['Sütun grafiği veriyi görselleştirir.', 'Grafik']],
  ['Grafiği okuyalım', [
    ['En yüksek sütun en çok seçileni gösterir.', 'En çok'],
    ['En kısa sütun en az seçileni gösterir.', 'En az'],
    ['Sütunları karşılaştırarak yorum yaparız.', 'Karşılaştırma'],
    ['Sütun değerlerini toplayarak toplamı buluruz.', 'Toplam'],
    ['Eşit yükseklikler eşit sayı demektir.', 'Eşitlik'],
  ], ['Yükseklikler karşılaştırma sağlar.', 'Okuma']],
  ['Grafik oluşturalım', [
    ['Önce veri toplarız.', 'Veri'],
    ['Çetele tutarak sayarız.', 'Çetele'],
    ['Sıklık tablosuna yazarız.', 'Tablo'],
    ['Her seçenek için sütun çizeriz.', 'Çizim'],
    ['Başlık ve eksen adlarını yazarız.', 'Etiket'],
  ], ['Veri önce toplanır, sonra çizilir.', 'Oluşturma']],
]);
