/* ===== 4. sınıf Matematik · 1. Ünite: Doğal Sayılar ===== */
BIRIM['4|mat'] = ['1. Ünite: Doğal Sayılar', '2. Ünite: Toplama ve Çıkarma', '3. Ünite: Çarpma ve Bölme',
  '4. Ünite: Kesirler', '5. Ünite: Geometri', '6. Ünite: Ölçme ve Veri'];

/* 0 - 999.999.999 arası sayının Türkçe okunuşu (3. sınıftaki oku() 1000'e kadardır) */
function oku6(n) {
  if (n === 0) return 'sıfır';
  const p = [];
  const uclu = function (x, birVar) {
    const y = Math.floor(x / 100), o = Math.floor(x / 10) % 10, b = x % 10, l = [];
    if (y) l.push(y === 1 ? 'yüz' : BIRLER[y] + ' yüz');
    if (o) l.push(ONLAR[o]);
    if (b) l.push(!birVar && b === 1 ? '' : BIRLER[b]);
    return l.filter(function (t) { return t; }).join(' ');
  };
  const milyon = Math.floor(n / 1000000), bin = Math.floor(n / 1000) % 1000, kalan = n % 1000;
  if (milyon) p.push(uclu(milyon, true) + ' milyon');
  if (bin) p.push(bin === 1 ? 'bin' : uclu(bin, false) + ' bin');
  if (kalan) p.push(uclu(kalan, true));
  return p.join(' ').replace(/\s+/g, ' ').trim();
}
/* basamak adları (sağdan sola) */
const BASAMAK6 = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler'];
const BOLUK = ['birler bölüğü', 'binler bölüğü', 'milyonlar bölüğü'];
/* noktalı yazım: 123456 -> 123.456 */
function sayiNokta(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
/* Roma rakamları */
const ROMA = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function romaYaz(n) { let s = '', k = n; for (let i = 0; i < ROMA.length; i++) { while (k >= ROMA[i][0]) { s += ROMA[i][1]; k -= ROMA[i][0]; } } return s; }

/* --- 1-1 Altı basamaklı sayılar --- */
turEkle('m4Oku', 'MAT.4.1.1', function (r) {
  const n = r.int(10000, 999999);
  const yanlis = [n + 1000, n - 1000, n + 10000].filter(function (x) { return x > 0 && x !== n; });
  const s = secenekKur(r, oku6(n), tekilAl(yanlis.map(oku6), 3));
  return { q: sayiNokta(n) + ' sayısı nasıl okunur?', gk: 'm4o|' + n, opts: s.opts.map(buyuk), ans: s.ans, uzun: true,
    why: sayiNokta(n) + ' sayısı "' + oku6(n) + '" diye okunur.' };
});
turEkle('m4Yaz', 'MAT.4.1.1', function (r) {
  const n = r.int(10000, 999999);
  const s = secenekKur(r, sayiNokta(n), tekilAl([sayiNokta(n + 1000), sayiNokta(n - 1000), sayiNokta(n + 100), sayiNokta(n * 10 % 1000000 + 1)], 3));
  return { q: '"' + buyuk(oku6(n)) + '" sayısı rakamla nasıl yazılır?', gk: 'm4y|' + n, opts: s.opts, ans: s.ans,
    why: '"' + oku6(n) + '" sayısı rakamla ' + sayiNokta(n) + ' biçiminde yazılır.' };
});
turEkle('m4Basamak', 'MAT.4.1.2', function (r) {
  const n = r.int(100000, 999999), hane = r.int(0, 5), d = Math.floor(n / Math.pow(10, hane)) % 10;
  const s = secenekKur(r, BASAMAK6[hane], r.shuffle(BASAMAK6.filter(function (b) { return b !== BASAMAK6[hane]; })).slice(0, 3));
  return { q: sayiNokta(n) + ' sayısında soldan ' + (6 - hane) + '. rakam olan ' + d + ' hangi basamaktadır?', gk: 'm4b|' + n + '|' + hane,
    opts: s.opts, ans: s.ans, why: sayiNokta(n) + ' sayısında ' + d + ' rakamı ' + BASAMAK6[hane] + ' basamağındadır.' };
});
turEkle('m4BasDeger', 'MAT.4.1.2', function (r) {
  const n = r.int(100000, 999999);
  let hane = r.int(0, 5), d = Math.floor(n / Math.pow(10, hane)) % 10;
  for (let i = 0; i < 6 && d === 0; i++) { hane = (hane + 1) % 6; d = Math.floor(n / Math.pow(10, hane)) % 10; }
  if (d === 0) { d = 1; hane = 5; }
  const dogru = d * Math.pow(10, hane);
  const aday = [sayiNokta(d), sayiNokta(d * Math.pow(10, Math.max(0, hane - 1))), sayiNokta(d * Math.pow(10, Math.min(5, hane + 1))),
    sayiNokta(dogru + Math.pow(10, hane)), sayiNokta(dogru * 10), sayiNokta(Math.max(1, Math.floor(dogru / 10))), sayiNokta(dogru + 1)];
  const s = secenekKur(r, sayiNokta(dogru), tekilAl(aday.filter(function (x) { return x !== sayiNokta(dogru); }), 3));
  return { q: sayiNokta(n) + ' sayısında ' + BASAMAK6[hane] + ' basamağındaki rakamın basamak değeri kaçtır?', gk: 'm4bd|' + n + '|' + hane,
    opts: s.opts, ans: s.ans, why: BASAMAK6[hane] + ' basamağındaki rakam ' + d + '. Basamak değeri ' + d + ' × ' + sayiNokta(Math.pow(10, hane)) + ' = ' + sayiNokta(dogru) + '.' };
});
turEkle('m4Boluk', 'MAT.4.1.2', function (r) {
  const n = r.int(100000, 999999), i = r.int(0, 1);
  const bol = i === 0 ? n % 1000 : Math.floor(n / 1000) % 1000;
  const s = secenekKur(r, String(bol), tekilAl([String(n % 1000 === bol ? Math.floor(n / 1000) % 1000 : n % 1000), String(bol + 1), String(Math.floor(n / 100) % 1000)], 3));
  return { q: sayiNokta(n) + ' sayısının ' + BOLUK[i] + 'ndeki sayı kaçtır?', gk: 'm4bl|' + n + '|' + i, opts: s.opts, ans: s.ans,
    why: 'Sayılar sağdan üçerli bölüklere ayrılır: ' + sayiNokta(n) + '. ' + BOLUK[i] + 'ndeki sayı ' + bol + '.' };
});
/* --- 1-2 Karşılaştırma ve sıralama --- */
turEkle('m4Karsilastir', 'MAT.4.1.3', function (r) {
  const a = r.int(10000, 999999), b = r.int(10000, 999999);
  if (a === b) return { q: sayiNokta(a) + ' ile ' + sayiNokta(b) + ' sayıları arasına hangi işaret konur?', gk: 'm4k|esit',
    opts: ['=', '>', '<', '+'], ans: 0, why: 'İki sayı eşittir.' };
  const dogru = a > b ? '>' : '<';
  const s = secenekKur(r, dogru, ['=', dogru === '>' ? '<' : '>', '+']);
  return { q: sayiNokta(a) + ' ... ' + sayiNokta(b) + ' — noktalı yere hangi işaret gelmelidir?', gk: 'm4k|' + a + '|' + b,
    opts: s.opts, ans: s.ans, why: 'Basamak sayıları ve soldan ilk farklı rakamlar karşılaştırılır: ' + sayiNokta(a) + ' ' + dogru + ' ' + sayiNokta(b) + '.' };
});
turEkle('m4Sirala', 'MAT.4.1.3', function (r) {
  const l = [], buyukten = r() < 0.5;
  while (l.length < 4) { const x = r.int(10000, 999999); if (l.indexOf(x) < 0) l.push(x); }
  const sirali = l.slice().sort(function (p, q) { return buyukten ? q - p : p - q; });
  const yanlis = [l.slice().sort(function (p, q) { return buyukten ? p - q : q - p; }), [l[1], l[0], l[3], l[2]], [l[3], l[1], l[0], l[2]]];
  const s = secenekKur(r, sirali.map(sayiNokta).join(' > ').replace(/>/g, buyukten ? '>' : '<'),
    tekilAl(yanlis.map(function (y) { return y.map(sayiNokta).join(buyukten ? ' > ' : ' < '); }).filter(function (t) { return t !== sirali.map(sayiNokta).join(buyukten ? ' > ' : ' < '); }), 3));
  return { q: 'Sayılar ' + (buyukten ? 'büyükten küçüğe' : 'küçükten büyüğe') + ' nasıl sıralanır?', gk: 'm4s|' + l.join(',') + '|' + buyukten,
    opts: s.opts, ans: s.ans, uzun: true, why: 'Doğru sıralama: ' + sirali.map(sayiNokta).join(buyukten ? ' > ' : ' < ') + '.' };
});
/* --- 1-3 Yuvarlama --- */
turEkle('m4Yuvarla', 'MAT.4.1.4', function (r) {
  const n = r.int(1000, 999999), hane = r.pick([1, 2, 3]), bas = Math.pow(10, hane);
  const alt = Math.floor(n / bas) * bas, ust = alt + bas, dogru = (n - alt) >= bas / 2 ? ust : alt;
  const s = secenekKur(r, sayiNokta(dogru), tekilAl([sayiNokta(dogru === alt ? ust : alt), sayiNokta(alt + bas * 2), sayiNokta(Math.max(0, alt - bas))], 3));
  return { q: sayiNokta(n) + ' sayısı en yakın ' + sayiNokta(bas) + '\u2019' + ekYonelme(bas) + ' nasıl yuvarlanır?', gk: 'm4yu|' + n + '|' + hane, opts: s.opts, ans: s.ans,
    why: sayiNokta(n) + ' sayısı ' + sayiNokta(alt) + ' ile ' + sayiNokta(ust) + ' arasındadır. ' + (dogru === ust ? 'Üst sınıra daha yakın olduğu için ' : 'Alt sınıra daha yakın olduğu için ') + sayiNokta(dogru) + ' olarak yuvarlanır.' };
});
/* --- 1-4 Roma rakamları --- */
turEkle('m4Roma', 'MAT.4.1.5', function (r) {
  const n = r.int(1, 100);
  const s = secenekKur(r, romaYaz(n), tekilAl([romaYaz(n + 1), romaYaz(Math.max(1, n - 1)), romaYaz(n + 10), romaYaz(Math.max(1, n - 10))].filter(function (x) { return x !== romaYaz(n); }), 3));
  return { q: n + ' sayısı Roma rakamlarıyla nasıl yazılır?', gk: 'm4r|' + n, opts: s.opts, ans: s.ans,
    why: n + ' sayısı Roma rakamlarıyla ' + romaYaz(n) + ' biçiminde yazılır.' };
});
turEkle('m4RomaOku', 'MAT.4.1.5', function (r) {
  const n = r.int(1, 100);
  const s = secenekKur(r, String(n), tekilAl([String(n + 1), String(Math.max(1, n - 1)), String(n + 10), String(Math.max(1, n - 5))].filter(function (x) { return x !== String(n); }), 3));
  return { q: '"' + romaYaz(n) + '" Roma rakamı hangi sayıyı gösterir?', gk: 'm4ro|' + n, opts: s.opts, ans: s.ans,
    why: 'Roma rakamlarında I bir, V beş, X on, L elli, C yüz demektir. Soldaki küçük harf çıkarılır, sağdaki eklenir. Buna göre ' + romaYaz(n) + ' rakamı ' + n + ' sayısını gösterir.' };
});
/* --- 1-5 Örüntüler --- */
turEkle('m4Oruntu', 'MAT.4.1.6', function (r) {
  const bas = r.int(3, 60), adim = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25, 50, 100]), artan = r() < 0.7;
  const d = artan ? adim : -adim, dizi = [];
  for (let i = 0; i < 5; i++) dizi.push(bas + d * i);
  if (dizi[4] < 0) return { q: '2, 4, 6, 8, ... örüntüsünde sonraki sayı kaçtır?', gk: 'm4or|basit', opts: ['10', '9', '12', '11'], ans: 0, why: 'Örüntü ikişer artmaktadır: 8 + 2 = 10.' };
  const dogru = dizi[4];
  const s = secenekKur(r, String(dogru), tekilAl([String(dogru + d), String(dogru - d), String(dogru + 1), String(dogru - 1)].filter(function (x) { return x !== String(dogru); }), 3));
  return { q: dizi.slice(0, 4).join(', ') + ', ... örüntüsünde sonraki sayı kaçtır?', gk: 'm4or|' + bas + '|' + d, opts: s.opts, ans: s.ans,
    why: 'Örüntü ' + Math.abs(d) + ' ' + (artan ? 'artmaktadır' : 'azalmaktadır') + ': ' + dizi[3] + (artan ? ' + ' : ' - ') + Math.abs(d) + ' = ' + dogru + '.' };
});
turEkle('m4OruntuKural', 'MAT.4.1.6', function (r) {
  const bas = r.int(2, 40), adim = r.int(2, 15), artan = r() < 0.7, d = artan ? adim : -adim;
  const dizi = [bas, bas + d, bas + 2 * d, bas + 3 * d];
  if (dizi[3] < 0) return { q: '5, 10, 15, 20 örüntüsünün kuralı nedir?', gk: 'm4ok|basit', opts: ['Beşer artar', 'Üçer artar', 'Beşer azalır', 'İkişer artar'], ans: 0, why: 'Her sayı bir öncekinden 5 fazladır.' };
  const dogru = Math.abs(d) + (artan ? 'er artar' : 'er azalır');
  const s = secenekKur(r, dogru, [Math.abs(d) + (artan ? 'er azalır' : 'er artar'), (Math.abs(d) + 1) + 'er artar', (Math.abs(d) + 2) + 'er azalır']);
  return { q: dizi.join(', ') + ' örüntüsünün kuralı nedir?', gk: 'm4ok|' + bas + '|' + d, opts: s.opts, ans: s.ans,
    why: 'Her sayı bir öncekinden ' + Math.abs(d) + ' ' + (artan ? 'fazladır' : 'eksiktir') + '.' };
});
soruDogruYanlis('m4Dy', 'MAT.4.1.2', 'Doğal sayılar',
  ['Altı basamaklı en küçük doğal sayı 100.000\u2019dir.', 'Altı basamaklı en büyük doğal sayı 999.999\u2019dur.',
   'Sayılar sağdan üçerli bölüklere ayrılır.', 'Bir rakamın basamak değeri, bulunduğu basamağa göre değişir.',
   'Roma rakamlarında V 5\u2019i gösterir.', 'Roma rakamlarında X 10\u2019u gösterir.'],
  [['Altı basamaklı en küçük sayı 111.111\u2019dir.', 'Altı basamaklı en küçük doğal sayı 100.000\u2019dir.'],
   ['Bir rakamın basamak değeri her zaman kendisine eşittir.', 'Basamak değeri, rakam ile basamağın değerinin çarpımıdır.'],
   ['Sayılar soldan üçerli bölüklere ayrılır.', 'Bölükler sağdan sola doğru üçerli ayrılır.'],
   ['Roma rakamlarında L 100\u2019ü gösterir.', 'L 50\u2019yi, C ise 100\u2019ü gösterir.']]);

konu({ id: 'm4-1-1', sinif: 4, ders: 'mat', birim: 0, ad: 'Altı basamaklı doğal sayılar', cikti: 'MAT.4.1.1 · MAT.4.1.2',
  bolumler: ['Bölükler ve basamaklar', 'Okuma ve yazma', 'Basamak değeri'],
  turler: ['m4Oku', 'm4Yaz', 'm4Basamak', 'm4BasDeger', 'm4Boluk', 'm4Dy'],
  bolumTur: [['m4Boluk', 'm4Basamak'], ['m4Oku', 'm4Yaz'], ['m4BasDeger', 'm4Dy']],
  sahneler: [
    sResim(0, 'Bölükler ve basamaklar', [
      ['Merhaba! Altı basamaklı sayılar yüz binlerle başlar.', '🔢', '6 basamak', '100.000 - 999.999'],
      ['Sayılar sağdan sola üçerli bölüklere ayrılır: birler ve binler bölüğü.', '📏', 'Bölük', 'Üçerli ayrılır'],
      ['Basamaklar sağdan sola: birler, onlar, yüzler, binler, on binler, yüz binler.', '📊', 'Basamaklar', '6 basamak adı'],
      ['Bölükler arasına nokta konur: 348.572.', '✏️', 'Nokta', '348.572']
    ], ['Altı basamaklı sayılar iki bölükten oluşur.', 'Bölük · basamak']),
    sSira(1, 'Okuyalım', [
      ['Önce binler bölüğünü okuruz: 348 bin.', '1️⃣', 'Binler', '348 bin'],
      ['Sonra birler bölüğünü okuruz: beş yüz yetmiş iki.', '2️⃣', 'Birler', '572'],
      ['Tamamı: "üç yüz kırk sekiz bin beş yüz yetmiş iki".', '3️⃣', 'Tamamı', 'Okunuş'],
      ['Binler bölüğü 1 ise sadece "bin" denir: 1.250 → "bin iki yüz elli".', '4️⃣', 'Bin', 'Sadece "bin"']
    ], ['Önce binler, sonra birler bölüğü okunur.', 'Okuma sırası']),
    sKart(2, 'Basamak değeri', [
      ['348.572 sayısında 3 rakamı yüz binler basamağındadır.', 'Basamak'],
      ['Basamak değeri: 3 × 100.000 = 300.000', 'Basamak değeri'],
      ['Aynı rakam farklı basamakta farklı değer taşır.', 'Yer önemli'],
      ['Sayı değeri ise rakamın kendisidir: 3.', 'Sayı değeri']
    ], ['Basamak değeri rakam ile basamağın çarpımıdır.', 'Basamak değeri'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const n = r.int(100000, 999999), hane = r.int(0, 5), d = Math.floor(n / Math.pow(10, hane)) % 10;
      return { yonerge: 'Basamak değerini yaz.', soru: sayiNokta(n) + ' sayısında ' + BASAMAK6[hane] + ' basamağındaki rakamın basamak değeri kaçtır?',
        cevap: d * Math.pow(10, hane), ipucu: 'Rakam ' + d + ', basamak ' + sayiNokta(Math.pow(10, hane)) + '.',
        tebrik: d + ' × ' + sayiNokta(Math.pow(10, hane)) + ' = ' + sayiNokta(d * Math.pow(10, hane)) };
    });
  })
});

konu({ id: 'm4-1-2', sinif: 4, ders: 'mat', birim: 0, ad: 'Sayıları karşılaştırma ve sıralama', cikti: 'MAT.4.1.3',
  bolumler: ['Nasıl karşılaştırırız?', 'Sıralama', 'Alıştırma'],
  turler: ['m4Karsilastir', 'm4Sirala'], bolumTur: [['m4Karsilastir'], ['m4Sirala'], ['m4Karsilastir', 'm4Sirala']],
  sahneler: [
    sResim(0, 'Karşılaştırma', [
      ['Merhaba! İki sayıyı karşılaştırmak için önce basamak sayılarına bakarız.', '⚖️', 'Karşılaştır', 'Basamak sayısı'],
      ['Basamak sayısı fazla olan sayı daha büyüktür.', '📈', 'Daha büyük', 'Çok basamak = büyük'],
      ['Basamak sayıları eşitse soldan ilk farklı rakama bakarız.', '👈', 'Soldan bak', 'İlk farklı rakam'],
      ['"Büyüktür >", "küçüktür <", "eşittir =" işaretlerini kullanırız.', '🔣', 'İşaretler', '> < =']
    ], ['Karşılaştırmada soldan ilk farklı rakam belirleyicidir.', 'Karşılaştırma']),
    sSira(1, 'Sıralama adımları', [
      ['Sayıların basamak sayılarını karşılaştır.', '1️⃣', 'Basamak', 'Önce basamak'],
      ['Eşitse soldan rakamları tek tek karşılaştır.', '2️⃣', 'Soldan', 'Rakam rakam'],
      ['Küçükten büyüğe ya da büyükten küçüğe diz.', '3️⃣', 'Sırala', 'Yönü belirle'],
      ['Aralarına doğru işareti koy.', '4️⃣', 'İşaret', '> ya da <']
    ], ['Sıralamayı adım adım yaparız.', 'Sıralama']),
    sKart(2, 'Örnek', [
      ['45.780 ile 9.999: basamak sayısı fazla olan 45.780 büyüktür.', 'Basamak farkı'],
      ['236.481 ile 236.519: soldan dördüncü rakamlar farklı (4 < 5).', 'İlk farklı rakam'],
      ['Bu yüzden 236.481 < 236.519 olur.', 'Sonuç'],
      ['Küçükten büyüğe: 9.999 < 45.780 < 236.481 < 236.519', 'Sıralama']
    ], ['Adım adım karşılaştırırız.', 'Örnek'])
  ],
  dene: DeneSirala(function (r) {
    const tur = function () {
      const l = [];
      while (l.length < 4) { const x = r.int(1000, 999999); if (l.indexOf(x) < 0) l.push(x); }
      return { yonerge: 'Sayıları küçükten büyüğe sırala.', ogeler: l.slice().sort(function (a, b) { return a - b; }).map(sayiNokta),
        ipucu: 'Önce basamak sayısına, sonra soldan ilk farklı rakama bak.', tebrik: 'Harika! Doğru sıraladın.' };
    };
    return [tur(), tur(), tur()];
  })
});

konu({ id: 'm4-1-3', sinif: 4, ders: 'mat', birim: 0, ad: 'Yuvarlama ve tahmin', cikti: 'MAT.4.1.4',
  bolumler: ['Yuvarlama nedir?', 'Nasıl yuvarlarız?', 'Tahmin'],
  turler: ['m4Yuvarla', 'm4Dy'], bolumTur: [['m4Yuvarla'], ['m4Yuvarla'], ['m4Yuvarla', 'm4Dy']],
  sahneler: [
    sResim(0, 'Yuvarlama', [
      ['Merhaba! Yuvarlama, sayıyı en yakın onluğa, yüzlüğe ya da binliğe yaklaştırmaktır.', '🔵', 'Yuvarlama', 'En yakına'],
      ['Yuvarlanan sayı işlemi kolaylaştırır ve tahmin yapmamızı sağlar.', '💡', 'Kolaylık', 'Tahmin için'],
      ['Yuvarlanacak basamağın sağındaki rakama bakarız.', '👉', 'Sağdaki rakam', 'Ona bak'],
      ['5 ve üzeriyse yukarı, 4 ve altıysa aşağı yuvarlanır.', '⬆️', '5 kuralı', '≥5 yukarı']
    ], ['Yuvarlamada sağdaki rakama bakarız.', 'Yuvarlama kuralı']),
    sIki(1, 'Yukarı mı, aşağı mı?', 'Yukarı', 'Aşağı', [
      ['Sağdaki rakam 5 ve üzeriyse yukarı, 4 ve altıysa aşağı yuvarlanır.', null, null, 'Yukarı / aşağı'],
      ['47 → en yakın onluk: 50 (7 ≥ 5).', 0, '47 → 50'],
      ['43 → en yakın onluk: 40 (3 < 5).', 1, '43 → 40'],
      ['1.280 → en yakın yüzlük: 1.300 (8 ≥ 5).', 0, '1.280 → 1.300'],
      ['1.240 → en yakın yüzlük: 1.200 (4 < 5).', 1, '1.240 → 1.200'],
      ['6.700 → en yakın binlik: 7.000 (7 ≥ 5).', 0, '6.700 → 7.000'],
      ['6.300 → en yakın binlik: 6.000 (3 < 5).', 1, '6.300 → 6.000']
    ], ['Sağdaki rakam 5 ve üzeriyse yukarı yuvarlanır.', '≥ 5 yukarı']),
    sKart(2, 'Tahminde kullanalım', [
      ['285 + 412 işlemini tahmin edelim.', 'İşlem'],
      ['285 ≈ 300, 412 ≈ 400 olarak yuvarlayalım.', 'Yuvarla'],
      ['300 + 400 = 700, yani sonuç yaklaşık 700\u2019dür.', 'Tahmin'],
      ['Gerçek sonuç 697; tahminimiz çok yakın!', 'Karşılaştır']
    ], ['Yuvarlama, hızlı tahmin yapmamızı sağlar.', 'Tahmin et'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const n = r.int(1000, 99999), hane = r.pick([1, 2, 3]), bas = Math.pow(10, hane);
      const alt = Math.floor(n / bas) * bas, dogru = (n - alt) >= bas / 2 ? alt + bas : alt;
      return { yonerge: 'Sayıyı yuvarla.', soru: sayiNokta(n) + ' sayısını en yakın ' + sayiNokta(bas) + '\u2019' + ekYonelme(bas) + ' yuvarla.', cevap: dogru,
        ipucu: 'Yuvarlanacak basamağın sağındaki rakama bak.', tebrik: sayiNokta(n) + ' ≈ ' + sayiNokta(dogru) };
    });
  })
});

konu({ id: 'm4-1-4', sinif: 4, ders: 'mat', birim: 0, ad: 'Roma rakamları', cikti: 'MAT.4.1.5',
  bolumler: ['Roma rakamları', 'Yazma kuralları', 'Günlük hayatta'],
  turler: ['m4Roma', 'm4RomaOku', 'm4Dy'], bolumTur: [['m4Roma'], ['m4RomaOku'], ['m4Roma', 'm4RomaOku']],
  sahneler: [
    sResim(0, 'Roma rakamları', [
      ['Merhaba! Romalılar sayıları harflerle yazardı.', '🏛️', 'Roma', 'Harflerle sayı'],
      ['I bir, V beş, X on demektir.', 'Ⅹ', 'I V X', '1 · 5 · 10'],
      ['L elli, C yüz, D beş yüz, M bin demektir.', 'Ⅿ', 'L C D M', '50 · 100 · 500 · 1000'],
      ['Saatlerde ve kitap bölümlerinde Roma rakamlarını görürüz.', '🕰️', 'Nerede?', 'Saat, kitap']
    ], ['Roma rakamları harflerle yazılır.', 'I V X L C D M']),
    sSira(1, 'Yazma kuralları', [
      ['Aynı harf en çok üç kez yan yana yazılır: III = 3.', '1️⃣', 'En çok üç', 'III = 3'],
      ['Küçük harf büyüğün soluna yazılırsa çıkarılır: IV = 4.', '2️⃣', 'Solda çıkar', 'IV = 4'],
      ['Küçük harf sağa yazılırsa eklenir: VI = 6.', '3️⃣', 'Sağda ekle', 'VI = 6'],
      ['IX = 9, XL = 40, XC = 90 biçiminde yazılır.', '4️⃣', 'Örnekler', 'IX · XL · XC']
    ], ['Soldaki küçük harf çıkarılır, sağdaki eklenir.', 'Kural']),
    sKart(2, 'Örnekler', [
      ['7 = VII (5 + 1 + 1)', 'VII'],
      ['14 = XIV (10 + 4)', 'XIV'],
      ['29 = XXIX (10 + 10 + 9)', 'XXIX'],
      ['44 = XLIV (40 + 4)', 'XLIV']
    ], ['Roma rakamlarını adım adım çözeriz.', 'Örnekler'])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () {
      const l = [];
      while (l.length < 5) { const n = r.int(1, 60); if (!l.filter(function (x) { return x[1] === String(n); }).length) l.push([romaYaz(n), String(n)]); }
      return l;
    };
    return [
      { yonerge: 'Roma rakamlarını sayılarla eşleştir.', ciftler: tur(), tebrik: 'Harika! Roma rakamlarını biliyorsun.' },
      { yonerge: 'Bir tur daha eşleştirelim.', ciftler: tur(), tebrik: 'Çok iyi!' },
      { yonerge: 'Son tur!', ciftler: tur(), tebrik: 'Tebrikler!' }
    ];
  })
});

konu({ id: 'm4-1-5', sinif: 4, ders: 'mat', birim: 0, ad: 'Sayı örüntüleri', cikti: 'MAT.4.1.6',
  bolumler: ['Örüntü nedir?', 'Kuralı bulalım', 'Devam ettirelim'],
  turler: ['m4Oruntu', 'm4OruntuKural'], bolumTur: [['m4OruntuKural'], ['m4Oruntu'], ['m4Oruntu', 'm4OruntuKural']],
  sahneler: [
    sResim(0, 'Örüntü nedir?', [
      ['Merhaba! Belirli bir kurala göre devam eden sayı dizilerine örüntü denir.', '🔁', 'Örüntü', 'Kurallı dizi'],
      ['2, 4, 6, 8 ... ikişer artan bir örüntüdür.', '➕', 'Artan', 'İkişer artar'],
      ['20, 17, 14, 11 ... üçer azalan bir örüntüdür.', '➖', 'Azalan', 'Üçer azalır'],
      ['Önce kuralı buluruz, sonra örüntüyü devam ettiririz.', '🔎', 'Kural', 'Kuralı bul']
    ], ['Örüntüler belirli bir kurala göre ilerler.', 'Örüntü']),
    sSira(1, 'Kuralı nasıl buluruz?', [
      ['Ardışık iki sayı arasındaki farka bakarız.', '1️⃣', 'Fark', 'İki sayı arası'],
      ['Fark hep aynıysa kuralı bulduk demektir.', '2️⃣', 'Aynı fark', 'Sabit fark'],
      ['Sayılar büyüyorsa artan, küçülüyorsa azalan örüntüdür.', '3️⃣', 'Yön', 'Artan/azalan'],
      ['Kuralı kullanarak sonraki sayıyı yazarız.', '4️⃣', 'Devam', 'Sonraki sayı']
    ], ['Kural, ardışık sayılar arasındaki farktır.', 'Kuralı bul']),
    sKart(2, 'Örnekler', [
      ['5, 10, 15, 20 → beşer artar, sonraki 25.', 'Beşer artan'],
      ['100, 90, 80, 70 → onar azalır, sonraki 60.', 'Onar azalan'],
      ['3, 9, 27 → üçle çarpılır, sonraki 81.', 'Çarparak'],
      ['Örüntüler günlük hayatta da karşımıza çıkar.', 'Her yerde']
    ], ['Örüntü kuralını bulup devam ettiririz.', 'Devam ettir'])
  ],
  dene: DeneSayi(function (r) {
    return [1, 2, 3].map(function () {
      const bas = r.int(2, 50), adim = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20]), artan = r() < 0.7, d = artan ? adim : -adim;
      const dizi = [bas, bas + d, bas + 2 * d, bas + 3 * d, bas + 4 * d];
      if (dizi[4] < 0) return { yonerge: 'Örüntüyü devam ettir.', soru: '5, 10, 15, 20, ?', cevap: 25, ipucu: 'Beşer artıyor.', tebrik: '20 + 5 = 25' };
      return { yonerge: 'Örüntüyü devam ettir.', soru: dizi.slice(0, 4).join(', ') + ', ?', cevap: dizi[4],
        ipucu: 'Sayılar ' + Math.abs(d) + ' ' + (artan ? 'artıyor' : 'azalıyor') + '.', tebrik: dizi[3] + (artan ? ' + ' : ' - ') + Math.abs(d) + ' = ' + dizi[4] };
    });
  })
});
