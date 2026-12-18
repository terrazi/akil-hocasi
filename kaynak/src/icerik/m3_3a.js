/* ===== 3. sınıf Matematik · 3. Tema: İşlemlerden Cebirsel Düşünmeye — toplama ve çıkarma =====
   MAT.3.2.1 toplama ve çıkarmada tahmin, zihinden işlem · MAT.3.2.2 toplama ve çıkarma işlemleri */
function yuv(n, b) { return Math.round(n / b) * b; }
function ikiSayi(r, alt, ust, kosul) { for (let g = 0; g < 500; g++) { const a = r.int(alt, ust), c = r.int(alt, ust); if (kosul(a, c)) return [a, c]; } return null; }
const AZ_COK = ['Tahmin, gerçek sonuçtan azdır', 'Tahmin, gerçek sonuçtan çoktur', 'Tahmin, gerçek sonuca eşittir'];

/* ================= MAT.3.2.1 Toplamada tahmin ve zihinden toplama ================= */
turEkle('tpTahminY', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 110, 880, function (a, c) { return a + c < 1000 && yuv(a, 100) + yuv(c, 100) <= 900 && a % 100 && c % 100; }) || [248, 371], E = yuv(v[0], 100) + yuv(v[1], 100), T = v[0] + v[1];
  const s = sayiSecenek(r, E, [E + 100, E - 100, T, E + 200, Math.floor(v[0] / 100) * 100 + Math.floor(v[1] / 100) * 100].filter(function (x) { return x !== E; }), 100, 1100);
  return { q: v[0] + ' + ' + v[1] + ' işleminin sonucu, sayılar en yakın yüzlüğe yuvarlanarak tahmin ediliyor. Tahmini sonuç kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: v[0] + ' sayısı ' + yuv(v[0], 100) + ' sayısına, ' + v[1] + ' sayısı ' + yuv(v[1], 100) + ' sayısına yuvarlanır. ' + yuv(v[0], 100) + ' + ' + yuv(v[1], 100) + ' = ' + E + '.' };
});
turEkle('tpTahminO', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 12, 88, function (a, c) { return a % 10 && c % 10 && yuv(a, 10) + yuv(c, 10) !== a + c; }) || [47, 38], E = yuv(v[0], 10) + yuv(v[1], 10), T = v[0] + v[1];
  const s = sayiSecenek(r, E, [E + 10, E - 10, T, E + 20, E - 20], 10, 250);
  return { q: v[0] + ' + ' + v[1] + ' işleminin sonucu, sayılar en yakın onluğa yuvarlanarak tahmin ediliyor. Tahmini sonuç kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: v[0] + ' sayısı ' + yuv(v[0], 10) + ' sayısına, ' + v[1] + ' sayısı ' + yuv(v[1], 10) + ' sayısına yuvarlanır. ' + yuv(v[0], 10) + ' + ' + yuv(v[1], 10) + ' = ' + E + '.' };
});
turEkle('tpZihin', 'MAT.3.2.1', function (r) {
  const t = r.int(0, 5); let l, why;
  if (t === 0) { const a = r.int(2, 6) * 10, c = r.int(11, 39); l = [a, c]; why = 'Onlukları toplarız: ' + a + ' + ' + (c - c % 10) + ' = ' + (a + c - c % 10) + '. Birlikleri ekleriz: ' + (a + c - c % 10) + ' + ' + (c % 10) + ' = ' + (a + c) + '.'; }
  else if (t === 1) { const v = ikiSayi(r, 11, 78, function (a, c) { return a % 10 + c % 10 < 10 && a + c < 100 && a % 10 && c % 10; }); l = v; why = 'Onlukları toplarız: ' + (v[0] - v[0] % 10) + ' + ' + (v[1] - v[1] % 10) + ' = ' + (v[0] + v[1] - v[0] % 10 - v[1] % 10) + '. Birlikleri toplarız: ' + (v[0] % 10) + ' + ' + (v[1] % 10) + ' = ' + (v[0] % 10 + v[1] % 10) + '. İkisini birleştiririz: ' + (v[0] + v[1]) + '.'; }
  else if (t === 2) { const a = r.int(1, 7) * 10 + r.int(7, 9), k = 10 - a % 10, c = r.int(12, 28); l = [a, c]; why = a + ' sayısını ' + (a + k) + ' sayısına tamamlarız; bunun için ' + c + ' sayısından ' + k + ' alırız. ' + (a + k) + ' + ' + (c - k) + ' = ' + (a + c) + '.'; }
  else if (t === 3) { const a = r.int(1, 7), c = r.int(1, 8 - a); l = [a * 100, c * 100]; why = a + ' yüzlük ile ' + c + ' yüzlük, ' + (a + c) + ' yüzlük eder: ' + ((a + c) * 100) + '.'; }
  else if (t === 4) { const a = r.int(11, 60), c = r.int(11, 98 - a); l = [a * 10, c * 10]; why = a + ' onluk ile ' + c + ' onluk, ' + (a + c) + ' onluk eder: ' + ((a + c) * 10) + '.'; }
  else { l = [r.int(1, 4) * 10, r.int(1, 4) * 10, r.int(1, 4) * 10]; why = 'Onlukları sayarız: ' + l.map(function (x) { return x / 10; }).join(' + ') + ' = ' + (l[0] + l[1] + l[2]) / 10 + ' onluk. Sonuç ' + (l[0] + l[1] + l[2]) + '.'; }
  const T = l.reduce(function (a, b) { return a + b; }, 0), s = sayiSecenek(r, T, [T + 10, T - 10, T + 1, T - 1, T + 100, T - 100, T + 2], 1, 1100);
  return { q: 'Zihinden toplayalım: ' + l.join(' + ') + ' = ?', opts: s.opts, ans: s.ans, kanit: { l: l }, why: why };
});
turEkle('tpTamamla', 'MAT.3.2.1', function (r) {
  const a = r.int(1, 7) * 10 + r.int(7, 9), k = 10 - a % 10, c = r.int(13, 29), d = (a + k) + ' + ' + (c - k);
  const s = secenekKur(r, d, [(a + k) + ' + ' + c, (a + k) + ' + ' + (c + k), a + ' + ' + (c - k), (a + k) + ' + ' + (c - k - 1)]);
  return { q: a + ' + ' + c + ' işlemi zihinden yapılırken ' + a + ' sayısı ' + (a + k) + ' sayısına tamamlanıyor. Toplamın değişmemesi için işlem hangisine dönüşmelidir?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: a + ' sayısına ' + k + ' ekledik. Toplamın değişmemesi için ' + c + ' sayısından ' + k + ' çıkarırız: ' + d + ' = ' + (a + c) + '.' };
});
turEkle('tpAzCok', 'MAT.3.2.1', function (r) {
  const m = r.int(0, 2), h1 = r.int(1, 4), h2 = r.int(1, 4); let a, c;
  if (m === 0) { a = h1 * 100 + r.int(5, 45); c = h2 * 100 + r.int(5, 45); } else if (m === 1) { a = h1 * 100 + r.int(55, 95); c = h2 * 100 + r.int(55, 95); } else { const d = r.int(1, 4) * 10; a = h1 * 100 + d; c = h2 * 100 + 100 - d; }
  const E = yuv(a, 100) + yuv(c, 100), T = a + c;
  return { q: a + ' + ' + c + ' işleminin sonucu, sayılar en yakın yüzlüğe yuvarlanarak tahmin ediliyor. Tahmin ile gerçek sonuç için hangisi doğrudur?', opts: AZ_COK, ans: E < T ? 0 : E > T ? 1 : 2, uzun: true, kanit: { a: a, c: c }, why: 'Tahmin: ' + yuv(a, 100) + ' + ' + yuv(c, 100) + ' = ' + E + '. Gerçek sonuç: ' + a + ' + ' + c + ' = ' + T + '. ' + E + (E < T ? ' sayısı ' + T + ' sayısından küçüktür; tahmin azdır.' : E > T ? ' sayısı ' + T + ' sayısından büyüktür; tahmin çoktur.' : '; tahmin gerçek sonuca eşittir.') };
});
turEkle('tpYakin', 'MAT.3.2.1', function (r) {
  const H = r.int(4, 8) * 100, cift = function (hedef) { const ya = r.int(1, hedef / 100 - 1) * 100, yc = hedef - ya, a = ya + r.int(-45, 45), c = yc + r.int(-45, 45); return a + ' + ' + c; };
  const d = cift(H), yan = r.shuffle([H - 200, H - 100, H + 100, H + 200].filter(function (x) { return x >= 200 && x <= 900; })).slice(0, 3).map(cift), s = secenekKur(r, d, yan);
  return { q: 'Sayılar en yakın yüzlüğe yuvarlandığında hangi işlemin tahmini sonucu ' + H + ' olur?', opts: s.opts, ans: s.ans, kanit: { H: H }, why: d + ' işleminde sayılar yuvarlanınca ' + d.split(' + ').map(function (x) { return yuv(+x, 100); }).join(' + ') + ' = ' + H + ' bulunur.' };
});
turEkle('tpFark', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 110, 480, function (a, c) { return a % 10 === 0 && c % 10 === 0 && a % 100 && c % 100 && a % 100 !== 50 && c % 100 !== 50 && yuv(a, 100) + yuv(c, 100) !== a + c; }) || [240, 370], E = yuv(v[0], 100) + yuv(v[1], 100), T = v[0] + v[1], f = Math.abs(E - T);
  const s = sayiSecenek(r, f, [f + 10, f - 10, f + 20, 100 - f, f + 100, f + 30], 1, 300);
  return { q: v[0] + ' + ' + v[1] + ' işleminin en yakın yüzlüğe yuvarlanarak bulunan tahmini sonucu ile gerçek sonucu arasındaki fark kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: 'Tahmin: ' + yuv(v[0], 100) + ' + ' + yuv(v[1], 100) + ' = ' + E + '. Gerçek sonuç: ' + T + '. Fark: ' + Math.max(E, T) + ' − ' + Math.min(E, T) + ' = ' + f + '.' };
});
konu({ id: 'm3-3-1', sinif: 3, ders: 'mat', birim: 2, ad: 'Toplamada tahmin ve zihinden toplama', cikti: 'MAT.3.2.1',
  bolumler: ['Sonucu tahmin edelim', 'Zihinden toplama yolları', 'Tahmin ile gerçek sonucu karşılaştıralım'],
  sahneler: [
    sYazi(0, 'Sonucu tahmin edelim', [
      ['Merhaba! Bugün toplama işleminin sonucunu tahmin etmeyi ve zihinden toplamayı öğreniyoruz. Tahmin, sonucu yaklaşık olarak bulmaktır. İki yüz kırk sekiz artı üç yüz yetmiş bir işlemini tahmin edelim.', '248 + 371 = ?', { boy: 34 }],
      ['Sayıları en yakın yüzlüğe yuvarlarız. İki yüz kırk sekiz, iki yüze yakındır. Üç yüz yetmiş bir, dört yüze yakındır.', '248 → 200 · 371 → 400', { kutu: 'mavi' }],
      ['İki yüz artı dört yüz, altı yüz eder. Tahminimiz altı yüz.', 'Tahmin: 200 + 400 = 600', { kutu: 'sari' }],
      ['Gerçek sonuç altı yüz on dokuz. Tahminimiz gerçek sonuca yakın.', 'Gerçek sonuç: 248 + 371 = 619', { kutu: 'yesil' }]
    ], ['Tahmin, işlemi yapmadan önce sonucun yaklaşık kaç olacağını gösterir.', 'Önce tahmin et, sonra hesapla']),
    sYazi(0, 'Onluğa yuvarlayarak tahmin', [
      ['İki basamaklı sayılarda en yakın onluğa yuvarlarız. Kırk yedi artı otuz sekiz işlemine bakalım.', '47 + 38 = ?', { boy: 34 }],
      ['Kırk yedi, elliye yakındır. Otuz sekiz, kırka yakındır.', '47 → 50 · 38 → 40', { kutu: 'mavi' }],
      ['Elli artı kırk, doksan eder. Tahminimiz doksan.', 'Tahmin: 50 + 40 = 90', { kutu: 'sari' }],
      ['Gerçek sonuç seksen beş. Tahminimiz yine yakın çıktı.', 'Gerçek sonuç: 47 + 38 = 85', { kutu: 'yesil' }]
    ]),
    sYazi(1, 'Zihinden toplama: onlukları ve birlikleri ayır', [
      ['Şimdi kâğıt kalem kullanmadan, zihinden toplayalım. Kırk altı artı otuz iki.', '46 + 32 = ?', { boy: 34 }],
      ['Önce onlukları toplarız: kırk artı otuz, yetmiş.', 'Onluklar: 40 + 30 = 70', { kutu: 'turuncu' }],
      ['Sonra birlikleri toplarız: altı artı iki, sekiz.', 'Birlikler: 6 + 2 = 8', { kutu: 'mavi' }],
      ['İkisini birleştiririz: yetmiş artı sekiz, yetmiş sekiz.', '70 + 8 = 78', { kutu: 'yesil' }]
    ], ['Onluklar onluklarla, birlikler birliklerle toplanır.', 'Onluklar + birlikler']),
    sYazi(1, 'Zihinden toplama: onluğa tamamla', [
      ['Bir başka yol: sayılardan birini onluğa tamamlamak. Elli sekiz artı yirmi yedi.', '58 + 27 = ?', { boy: 34 }],
      ['Elli sekizi altmışa tamamlamak için iki gerekir. Bu ikiyi yirmi yediden alırız.', '58 + 2 = 60 · 27 − 2 = 25', { kutu: 'mavi' }],
      ['Şimdi işlem çok kolay: altmış artı yirmi beş, seksen beş.', '60 + 25 = 85', { kutu: 'yesil' }],
      ['Bir sayıya eklediğimizi ötekinden çıkardığımız için toplam değişmez.', '58 + 27 = 60 + 25 = 85', { kutu: 'sari' }]
    ], ['Onluğa tamamlanan sayılarla toplamak kolaydır.', 'Onluğa tamamla, kolayca topla']),
    sYazi(1, 'Yüzlükler ve onluklarla toplama', [
      ['Yüzlükleri toplarken yüzlük sayılarına bakarız. Üç yüzlük ile dört yüzlük, yedi yüzlük eder.', '300 + 400 = 700', { kutu: 'yesil' }],
      ['Yirmi beş onluk ile on üç onluk, otuz sekiz onluk eder.', '250 + 130 = 380', { kutu: 'turuncu' }],
      ['Üç sayıyı da zihinden toplayabiliriz: iki onluk, üç onluk ve dört onluk; dokuz onluk eder.', '20 + 30 + 40 = 90', { kutu: 'mavi' }]
    ]),
    sYazi(2, 'Tahmin az mı, çok mu?', [
      ['Tahminimiz gerçek sonuçtan az ya da çok olabilir. İki sayıyı da aşağı yuvarlarsak tahmin az çıkar.', '243 + 412 → 200 + 400 = 600', { kutu: 'mavi' }],
      ['Gerçek sonuç altı yüz elli beş. Altı yüz, altı yüz elli beşten azdır.', 'Gerçek sonuç 655: tahmin az', { kutu: 'sari' }],
      ['İki sayıyı da yukarı yuvarlarsak tahmin çok çıkar.', '268 + 391 → 300 + 400 = 700', { kutu: 'turuncu' }],
      ['Gerçek sonuç altı yüz elli dokuz. Yedi yüz, altı yüz elli dokuzdan çoktur.', 'Gerçek sonuç 659: tahmin çok', { kutu: 'sari' }]
    ], ['Tahmin ile gerçek sonuç birbirine yakınsa işlemimiz büyük olasılıkla doğrudur.', 'Tahmin, sonucu kontrol etmeye yarar']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Tahmin ederken sayıları en yakın onluğa ya da yüzlüğe yuvarlarız.', 'Tahmin: sayıları yuvarla, sonra topla.', 'Tahmin ederken sayıları en yakın onluğa ya da yüzlüğe yuvarlarız.'],
      ['Zihinden toplarken onlukları ve birlikleri ayrı ayrı toplayabiliriz.', 'Zihinden: onluklar + birlikler'],
      ['Ya da bir sayıyı onluğa tamamlarız.', 'Zihinden: onluğa tamamla (58 + 27 = 60 + 25)'],
      ['Tahmin, sonucun doğru olup olmadığını kontrol etmemize yardım eder.', 'Tahmin ile gerçek sonucu karşılaştır.']
    ])
  ],
  dene: DeneSayi(function (r) {
    const v = ikiSayi(r, 110, 480, function (a, c) { return a % 100 && c % 100 && a % 100 !== 50 && c % 100 !== 50; }), a2 = r.int(2, 5) * 10, c2 = r.int(11, 39), v3 = ikiSayi(r, 11, 68, function (a, c) { return a % 10 + c % 10 < 10 && a % 10 && c % 10; }), a4 = r.int(1, 6) * 10 + r.int(8, 9), c4 = r.int(13, 27), k = 10 - a4 % 10;
    return [
      { yonerge: 'Sayıları en yakın yüzlüğe yuvarla ve sonucu tahmin et.', soru: v[0] + ' + ' + v[1] + ' işleminin tahmini sonucu kaçtır?', cevap: yuv(v[0], 100) + yuv(v[1], 100), ipucu: v[0] + ' hangi yüzlüğe yakın? ' + v[1] + ' hangi yüzlüğe yakın? Bulduğun yüzlükleri topla.', tebrik: 'Doğru! ' + yuv(v[0], 100) + ' + ' + yuv(v[1], 100) + ' = ' + (yuv(v[0], 100) + yuv(v[1], 100)) + '.' },
      { yonerge: 'Şimdi zihinden topla. Önce onlukları, sonra birlikleri düşün.', soru: a2 + ' + ' + c2 + ' = ?', cevap: a2 + c2, ipucu: 'Önce ' + a2 + ' ile ' + (c2 - c2 % 10) + ' sayısını topla, sonra ' + (c2 % 10) + ' ekle.', tebrik: 'Harika! ' + a2 + ' + ' + (c2 - c2 % 10) + ' = ' + (a2 + c2 - c2 % 10) + ', ' + (c2 % 10) + ' daha: ' + (a2 + c2) + '.' },
      { yonerge: 'Onlukları ve birlikleri ayrı ayrı topla.', soru: v3[0] + ' + ' + v3[1] + ' = ?', cevap: v3[0] + v3[1], ipucu: 'Onluklar: ' + (v3[0] - v3[0] % 10) + ' + ' + (v3[1] - v3[1] % 10) + '. Birlikler: ' + (v3[0] % 10) + ' + ' + (v3[1] % 10) + '. İkisini birleştir.', tebrik: 'Doğru! Onluklar ve birlikler birleşince ' + (v3[0] + v3[1]) + ' eder.' },
      { yonerge: 'Bu kez onluğa tamamlama yolunu dene.', soru: a4 + ' + ' + c4 + ' = ?', cevap: a4 + c4, ipucu: a4 + ' sayısını ' + (a4 + k) + ' yapmak için ' + c4 + ' sayısından ' + k + ' al: ' + (a4 + k) + ' + ' + (c4 - k) + '.', tebrik: 'Harika! ' + (a4 + k) + ' + ' + (c4 - k) + ' = ' + (a4 + c4) + '.' }
    ];
  }),
  turler: ['tpTahminY', 'tpTahminO', 'tpZihin', 'tpTamamla', 'tpAzCok', 'tpYakin', 'tpFark'],
  bolumTur: [['tpTahminY', 'tpTahminO'], ['tpZihin', 'tpTamamla'], ['tpAzCok', 'tpFark', 'tpYakin']]
});

/* ================= MAT.3.2.1 Çıkarmada tahmin ve zihinden çıkarma ================= */
turEkle('ckTahminY', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 110, 980, function (a, c) { return a > c && yuv(a, 100) - yuv(c, 100) >= 100 && a % 100 && c % 100 && yuv(a, 100) <= 900; }) || [682, 319], E = yuv(v[0], 100) - yuv(v[1], 100), T = v[0] - v[1];
  const s = sayiSecenek(r, E, [E + 100, E - 100, T, E + 200, yuv(v[0], 100) + yuv(v[1], 100)].filter(function (x) { return x !== E; }), 0, 1500);
  return { q: v[0] + ' − ' + v[1] + ' işleminin sonucu, sayılar en yakın yüzlüğe yuvarlanarak tahmin ediliyor. Tahmini sonuç kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: v[0] + ' sayısı ' + yuv(v[0], 100) + ' sayısına, ' + v[1] + ' sayısı ' + yuv(v[1], 100) + ' sayısına yuvarlanır. ' + yuv(v[0], 100) + ' − ' + yuv(v[1], 100) + ' = ' + E + '.' };
});
turEkle('ckTahminO', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 12, 98, function (a, c) { return a > c && a % 10 && c % 10 && yuv(a, 10) - yuv(c, 10) >= 10 && yuv(a, 10) - yuv(c, 10) !== a - c; }) || [83, 47], E = yuv(v[0], 10) - yuv(v[1], 10), T = v[0] - v[1];
  const s = sayiSecenek(r, E, [E + 10, E - 10, T, E + 20, yuv(v[0], 10) + yuv(v[1], 10)], 0, 250);
  return { q: v[0] + ' − ' + v[1] + ' işleminin sonucu, sayılar en yakın onluğa yuvarlanarak tahmin ediliyor. Tahmini sonuç kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: v[0] + ' sayısı ' + yuv(v[0], 10) + ' sayısına, ' + v[1] + ' sayısı ' + yuv(v[1], 10) + ' sayısına yuvarlanır. ' + yuv(v[0], 10) + ' − ' + yuv(v[1], 10) + ' = ' + E + '.' };
});
turEkle('ckZihin', 'MAT.3.2.1', function (r) {
  const t = r.int(0, 5); let a, c, why;
  if (t === 0) { a = r.int(41, 99); c = r.int(1, Math.floor(a / 10) - 1) * 10; why = 'Yalnızca onluklar azalır: ' + (a - a % 10) + ' − ' + c + ' = ' + (a - a % 10 - c) + '. Birlikler aynı kalır: ' + (a - c) + '.'; if (a % 10 === 0) a += 3; }
  else if (t === 1) { const v = ikiSayi(r, 11, 99, function (x, y) { return x > y && x % 10 >= y % 10 && y % 10 && x - y >= 11; }); a = v[0]; c = v[1]; why = 'Onluklar: ' + (a - a % 10) + ' − ' + (c - c % 10) + ' = ' + (a - a % 10 - c + c % 10) + '. Birlikler: ' + (a % 10) + ' − ' + (c % 10) + ' = ' + (a % 10 - c % 10) + '. Sonuç ' + (a - c) + '.'; }
  else if (t === 2) { c = r.int(2, 8) * 10 + r.int(6, 9); a = c + r.int(3, 6); why = 'Sayılar birbirine yakın olduğunda üzerine sayarız: ' + c + ' sayısından ' + a + ' sayısına ' + (a - c) + ' adım vardır.'; }
  else if (t === 3) { const x = r.int(3, 9), y = r.int(1, x - 1); a = x * 100; c = y * 100; why = x + ' yüzlükten ' + y + ' yüzlük çıkınca ' + (x - y) + ' yüzlük kalır: ' + (a - c) + '.'; }
  else if (t === 4) { const x = r.int(31, 98), y = r.int(11, x - 11); a = x * 10; c = y * 10; why = x + ' onluktan ' + y + ' onluk çıkınca ' + (x - y) + ' onluk kalır: ' + (a - c) + '.'; }
  else { a = r.int(42, 96); c = r.int(1, Math.floor(a / 10) - 2) * 10 + 9; if (a % 10 === 9) a -= 2; why = 'Önce ' + (c + 1) + ' çıkarırız: ' + a + ' − ' + (c + 1) + ' = ' + (a - c - 1) + '. 1 fazla çıkardığımız için 1 ekleriz: ' + (a - c) + '.'; }
  if (t === 0) why = 'Yalnızca onluklar azalır: ' + (a - a % 10) + ' − ' + c + ' = ' + (a - a % 10 - c) + '. Birlikler aynı kalır: ' + (a - c) + '.';
  const T = a - c, s = sayiSecenek(r, T, [T + 10, T - 10, T + 1, T - 1, T + 2, T + 100, T - 100, a + c], 0, 1100);
  return { q: 'Zihinden çıkaralım: ' + a + ' − ' + c + ' = ?', opts: s.opts, ans: s.ans, kanit: { a: a, c: c }, why: why };
});
turEkle('ckDuzelt', 'MAT.3.2.1', function (r) {
  const k = r.pick([1, 1, 2]), a = r.int(43, 96), c = r.int(1, Math.floor(a / 10) - 2) * 10 + 10 - k, ara = a - c - k, d = ara + ' sayısına ' + k + ' eklenir';
  const opts = r.shuffle([d, ara + ' sayısından ' + k + ' çıkarılır', ara + ' sayısına 10 eklenir', 'Hiçbir şey yapılmaz; sonuç ' + ara + ' olur']);
  return { q: a + ' − ' + c + ' işlemi zihinden yapılırken önce ' + a + ' − ' + (c + k) + ' = ' + ara + ' bulunuyor. Doğru sonuca ulaşmak için ne yapılmalıdır?', opts: opts, ans: opts.indexOf(d), uzun: true, kanit: { a: a, c: c, k: k }, why: c + ' yerine ' + (c + k) + ' çıkardık; yani ' + k + ' fazla çıkardık. Bu yüzden ' + k + ' ekleriz: ' + ara + ' + ' + k + ' = ' + (a - c) + '.' };
});
turEkle('ckAzCok', 'MAT.3.2.1', function (r) {
  const m = r.int(0, 2), h2 = r.int(1, 4), h1 = h2 + r.int(2, 4); let a, c;
  if (m === 0) { a = h1 * 100 + r.int(5, 45); c = h2 * 100 + r.int(55, 95); } else if (m === 1) { a = h1 * 100 + r.int(55, 95); c = h2 * 100 + r.int(5, 45); } else { const d = r.int(1, 4) * 10 + r.int(0, 4); a = h1 * 100 + d; c = h2 * 100 + d; }
  const E = yuv(a, 100) - yuv(c, 100), T = a - c;
  return { q: a + ' − ' + c + ' işleminin sonucu, sayılar en yakın yüzlüğe yuvarlanarak tahmin ediliyor. Tahmin ile gerçek sonuç için hangisi doğrudur?', opts: AZ_COK, ans: E < T ? 0 : E > T ? 1 : 2, uzun: true, kanit: { a: a, c: c }, why: 'Tahmin: ' + yuv(a, 100) + ' − ' + yuv(c, 100) + ' = ' + E + '. Gerçek sonuç: ' + a + ' − ' + c + ' = ' + T + '. ' + E + (E < T ? ' sayısı ' + T + ' sayısından küçüktür; tahmin azdır.' : E > T ? ' sayısı ' + T + ' sayısından büyüktür; tahmin çoktur.' : '; tahmin gerçek sonuca eşittir.') };
});
turEkle('ckYakin', 'MAT.3.2.1', function (r) {
  const H = r.int(2, 5) * 100, cift = function (hedef) { const yc = r.int(1, 8 - hedef / 100) * 100, ya = yc + hedef, a = ya + r.int(-45, 45), c = yc + r.int(-45, 45); return a + ' − ' + c; };
  const d = cift(H), yan = r.shuffle([H - 100, H + 100, H + 200, H + 300].filter(function (x) { return x >= 100 && x <= 700; })).slice(0, 3).map(cift), s = secenekKur(r, d, yan);
  return { q: 'Sayılar en yakın yüzlüğe yuvarlandığında hangi işlemin tahmini sonucu ' + H + ' olur?', opts: s.opts, ans: s.ans, kanit: { H: H }, why: d + ' işleminde sayılar yuvarlanınca ' + d.split(' − ').map(function (x) { return yuv(+x, 100); }).join(' − ') + ' = ' + H + ' bulunur.' };
});
turEkle('ckFark', 'MAT.3.2.1', function (r) {
  const v = ikiSayi(r, 120, 980, function (a, c) { return a > c + 100 && a % 10 === 0 && c % 10 === 0 && a % 100 && c % 100 && a % 100 !== 50 && c % 100 !== 50 && yuv(a, 100) - yuv(c, 100) !== a - c && yuv(a, 100) > yuv(c, 100); }) || [680, 320], E = yuv(v[0], 100) - yuv(v[1], 100), T = v[0] - v[1], f = Math.abs(E - T);
  const s = sayiSecenek(r, f, [f + 10, f - 10, f + 20, 100 - f, f + 100, f + 30], 1, 300);
  return { q: v[0] + ' − ' + v[1] + ' işleminin en yakın yüzlüğe yuvarlanarak bulunan tahmini sonucu ile gerçek sonucu arasındaki fark kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: 'Tahmin: ' + yuv(v[0], 100) + ' − ' + yuv(v[1], 100) + ' = ' + E + '. Gerçek sonuç: ' + T + '. Fark: ' + Math.max(E, T) + ' − ' + Math.min(E, T) + ' = ' + f + '.' };
});
konu({ id: 'm3-3-2', sinif: 3, ders: 'mat', birim: 2, ad: 'Çıkarmada tahmin ve zihinden çıkarma', cikti: 'MAT.3.2.1',
  bolumler: ['Sonucu tahmin edelim', 'Zihinden çıkarma yolları', 'Tahmin ile gerçek sonucu karşılaştıralım'],
  sahneler: [
    sYazi(0, 'Çıkarmada tahmin', [
      ['Merhaba! Bugün çıkarma işleminin sonucunu tahmin etmeyi ve zihinden çıkarmayı öğreniyoruz. Altı yüz seksen iki eksi üç yüz on dokuz işlemini tahmin edelim.', '682 − 319 = ?', { boy: 34 }],
      ['Sayıları en yakın yüzlüğe yuvarlarız. Altı yüz seksen iki, yedi yüze yakındır. Üç yüz on dokuz, üç yüze yakındır.', '682 → 700 · 319 → 300', { kutu: 'mavi' }],
      ['Yedi yüz eksi üç yüz, dört yüz eder. Tahminimiz dört yüz.', 'Tahmin: 700 − 300 = 400', { kutu: 'sari' }],
      ['Gerçek sonuç üç yüz altmış üç. Tahminimiz gerçek sonuca yakın.', 'Gerçek sonuç: 682 − 319 = 363', { kutu: 'yesil' }]
    ], ['Çıkarmada da önce tahmin eder, sonra hesaplarız.', 'Önce tahmin et, sonra hesapla']),
    sYazi(0, 'Onluğa yuvarlayarak tahmin', [
      ['İki basamaklı sayılarda en yakın onluğa yuvarlarız. Seksen üç eksi kırk yedi.', '83 − 47 = ?', { boy: 34 }],
      ['Seksen üç, seksene yakındır. Kırk yedi, elliye yakındır.', '83 → 80 · 47 → 50', { kutu: 'mavi' }],
      ['Seksen eksi elli, otuz eder. Tahminimiz otuz.', 'Tahmin: 80 − 50 = 30', { kutu: 'sari' }],
      ['Gerçek sonuç otuz altı.', 'Gerçek sonuç: 83 − 47 = 36', { kutu: 'yesil' }]
    ]),
    sYazi(1, 'Zihinden çıkarma: onlukları ve birlikleri ayır', [
      ['Şimdi zihinden çıkaralım. Yetmiş sekiz eksi otuz dört.', '78 − 34 = ?', { boy: 34 }],
      ['Önce onlukları çıkarırız: yetmiş eksi otuz, kırk.', 'Onluklar: 70 − 30 = 40', { kutu: 'turuncu' }],
      ['Sonra birlikleri çıkarırız: sekiz eksi dört, dört.', 'Birlikler: 8 − 4 = 4', { kutu: 'mavi' }],
      ['İkisini birleştiririz: kırk dört.', '78 − 34 = 44', { kutu: 'yesil' }]
    ]),
    sYazi(1, 'Zihinden çıkarma: fazla çıkar, geri ekle', [
      ['Çıkan sayı bir onluğa çok yakınsa önce o onluğu çıkarırız. Altmış beş eksi yirmi dokuz.', '65 − 29 = ?', { boy: 34 }],
      ['Yirmi dokuz yerine otuz çıkaralım: altmış beş eksi otuz, otuz beş.', '65 − 30 = 35', { kutu: 'mavi' }],
      ['Bir fazla çıkardık. Bu biri geri ekleriz: otuz beş artı bir, otuz altı.', '35 + 1 = 36', { kutu: 'turuncu' }],
      ['Altmış beş eksi yirmi dokuz, otuz altı eder.', '65 − 29 = 36', { kutu: 'yesil' }]
    ], ['Fazla çıkardığımızı geri eklemeyi unutmayız.', 'Fazla çıkardıysan geri ekle']),
    sYazi(1, 'Üzerine sayma ve yüzlükler', [
      ['Sayılar birbirine yakınsa küçük sayının üzerine sayarız. Elli sekizden altmış ikiye dört adım vardır.', '62 − 58 = 4   (58 → 59, 60, 61, 62)', { kutu: 'mavi' }],
      ['Yüzlüklerde yüzlük sayılarına bakarız: yedi yüzlükten üç yüzlük çıkınca dört yüzlük kalır.', '700 − 300 = 400', { kutu: 'yesil' }],
      ['Elli dört onluktan on iki onluk çıkınca kırk iki onluk kalır.', '540 − 120 = 420', { kutu: 'turuncu' }]
    ]),
    sYazi(2, 'Tahmin az mı, çok mu?', [
      ['Çıkarmada da tahmin, gerçek sonuçtan az ya da çok olabilir.', null],
      ['Eksileni yukarı, çıkanı aşağı yuvarlarsak tahmin çok çıkar.', '682 − 319 → 700 − 300 = 400', { kutu: 'turuncu' }],
      ['Gerçek sonuç üç yüz altmış üç; dört yüz bundan çoktur.', 'Gerçek sonuç 363: tahmin çok', { kutu: 'sari' }],
      ['Eksileni aşağı, çıkanı yukarı yuvarlarsak tahmin az çıkar.', '631 − 278 → 600 − 300 = 300', { kutu: 'mavi' }],
      ['Gerçek sonuç üç yüz elli üç; üç yüz bundan azdır.', 'Gerçek sonuç 353: tahmin az', { kutu: 'sari' }]
    ]),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Çıkarmada tahmin ederken sayıları yuvarlar, sonra çıkarırız.', 'Tahmin: sayıları yuvarla, sonra çıkar.', 'Çıkarmada tahmin ederken sayıları yuvarlar, sonra çıkarırız.'],
      ['Zihinden çıkarırken onlukları ve birlikleri ayrı ayrı çıkarabiliriz.', 'Zihinden: onluklar − onluklar, birlikler − birlikler'],
      ['Çıkan sayı onluğa yakınsa onluğu çıkarır, fazlasını geri ekleriz.', '65 − 29: önce 30 çıkar, sonra 1 ekle'],
      ['Yakın sayılarda üzerine sayarız.', '62 − 58: 58 sayısından 62 sayısına 4 adım']
    ])
  ],
  dene: DeneSayi(function (r) {
    const v = ikiSayi(r, 110, 980, function (a, c) { return a > c + 150 && a % 100 && c % 100 && a % 100 !== 50 && c % 100 !== 50 && yuv(a, 100) <= 900; }), a2 = r.int(51, 98), c2 = r.int(1, 4) * 10, v3 = ikiSayi(r, 21, 99, function (x, y) { return x > y + 10 && x % 10 > y % 10 && y % 10; }), a4 = r.int(52, 96), c4 = r.int(1, 3) * 10 + 9;
    return [
      { yonerge: 'Sayıları en yakın yüzlüğe yuvarla ve sonucu tahmin et.', soru: v[0] + ' − ' + v[1] + ' işleminin tahmini sonucu kaçtır?', cevap: yuv(v[0], 100) - yuv(v[1], 100), ipucu: v[0] + ' hangi yüzlüğe yakın? ' + v[1] + ' hangi yüzlüğe yakın? Bulduğun yüzlükleri birbirinden çıkar.', tebrik: 'Doğru! ' + yuv(v[0], 100) + ' − ' + yuv(v[1], 100) + ' = ' + (yuv(v[0], 100) - yuv(v[1], 100)) + '.' },
      { yonerge: 'Şimdi zihinden çıkar. Yalnızca onluklar azalacak.', soru: a2 + ' − ' + c2 + ' = ?', cevap: a2 - c2, ipucu: 'Onluklardan ' + (c2 / 10) + ' onluk eksilt; birlikler aynı kalır.', tebrik: 'Harika! ' + a2 + ' − ' + c2 + ' = ' + (a2 - c2) + '.' },
      { yonerge: 'Onlukları ve birlikleri ayrı ayrı çıkar.', soru: v3[0] + ' − ' + v3[1] + ' = ?', cevap: v3[0] - v3[1], ipucu: 'Onluklar: ' + (v3[0] - v3[0] % 10) + ' − ' + (v3[1] - v3[1] % 10) + '. Birlikler: ' + (v3[0] % 10) + ' − ' + (v3[1] % 10) + '.', tebrik: 'Doğru! Sonuç ' + (v3[0] - v3[1]) + '.' },
      { yonerge: 'Bu kez "fazla çıkar, geri ekle" yolunu dene.', soru: a4 + ' − ' + c4 + ' = ?', cevap: a4 - c4, ipucu: 'Önce ' + (c4 + 1) + ' çıkar: ' + a4 + ' − ' + (c4 + 1) + ' = ' + (a4 - c4 - 1) + '. Sonra 1 ekle.', tebrik: 'Harika! ' + (a4 - c4 - 1) + ' + 1 = ' + (a4 - c4) + '.' }
    ];
  }),
  turler: ['ckTahminY', 'ckTahminO', 'ckZihin', 'ckDuzelt', 'ckAzCok', 'ckYakin', 'ckFark'],
  bolumTur: [['ckTahminY', 'ckTahminO'], ['ckZihin', 'ckDuzelt'], ['ckAzCok', 'ckFark', 'ckYakin']]
});

/* ================= MAT.3.2.2 Toplama işlemi ================= */
function eldeSay(a, c) { let n = 0, e = 0; while (a || c) { const s = a % 10 + c % 10 + e; e = s >= 10 ? 1 : 0; n += e; a = Math.floor(a / 10); c = Math.floor(c / 10); } return n; }
function bozSay(a, c) { let n = 0, e = 0; while (a || c) { const x = a % 10 - e, y = c % 10; e = x < y ? 1 : 0; n += e; a = Math.floor(a / 10); c = Math.floor(c / 10); } return n; }
function toplaYakin(r, a, c) { const T = a + c; return r.shuffle([T + 10, T - 10, T + 100, T - 100, T + 1, T - 1, T + 20, T - 20, T + 9, T - 9]); }
turEkle('tiEldesiz', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 101, 888, function (a, c) { return a + c < 1000 && eldeSay(a, c) === 0 && a % 10 && c % 10; }) || [243, 125], T = v[0] + v[1], s = sayiSecenek(r, T, toplaYakin(r, v[0], v[1]), 100, 999);
  return { q: 'Toplama işleminin sonucu kaçtır?', svg: islemSvg(v[0], v[1], '+', '■■■'), gk: v.join('+'), opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: 'Birler: ' + (v[0] % 10) + ' + ' + (v[1] % 10) + ' = ' + (T % 10) + '. Onlar: ' + (Math.floor(v[0] / 10) % 10) + ' + ' + (Math.floor(v[1] / 10) % 10) + ' = ' + (Math.floor(T / 10) % 10) + '. Yüzler: ' + Math.floor(v[0] / 100) + ' + ' + Math.floor(v[1] / 100) + ' = ' + Math.floor(T / 100) + '. Sonuç ' + T + '.' };
});
function toplaNeden(a, c) { const p = toplaPlan(a, c); return p.adimlar.map(function (x) { return x.alt; }).join(' ') + ' Sonuç ' + (a + c) + '.'; }
turEkle('tiEldeli', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 15, 880, function (a, c) { return a + c < 1000 && a + c > 100 && eldeSay(a, c) >= 1 && (a > 100 || c > 100); }) || [358, 127], T = v[0] + v[1], s = sayiSecenek(r, T, toplaYakin(r, v[0], v[1]), 100, 999);
  return { q: 'Toplama işleminin sonucu kaçtır?', svg: islemSvg(v[0], v[1], '+', '■■■'), gk: v.join('+'), opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: toplaNeden(v[0], v[1]) };
});
turEkle('tiUc', 'MAT.3.2.2', function (r) {
  let l, g = 0; do { l = [r.int(105, 480), r.int(12, 320), r.int(12, 260)]; } while (l[0] + l[1] + l[2] >= 1000 && g++ < 100);
  const T = l[0] + l[1] + l[2], s = sayiSecenek(r, T, [T + 10, T - 10, T + 100, T - 100, l[0] + l[1], T + 1, T - 1], 100, 999);
  return { q: l.join(' + ') + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { l: l }, why: 'Önce ilk iki sayıyı toplarız: ' + l[0] + ' + ' + l[1] + ' = ' + (l[0] + l[1]) + '. Sonra üçüncüyü ekleriz: ' + (l[0] + l[1]) + ' + ' + l[2] + ' = ' + T + '.' };
});
turEkle('tiEksikRakam', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && eldeSay(a, c) >= 1 && c > 100; }) || [358, 127], T = v[0] + v[1], kim = r.int(0, 1), k = r.int(0, 2), sa = String(v[kim]), rakam = +sa.charAt(2 - k), gizli = sa.slice(0, 2 - k) + '■' + sa.slice(3 - k);
  const s = sayiSecenek(r, rakam, [rakam + 1, rakam - 1, rakam + 2, rakam - 2, 9 - rakam, rakam + 3], 0, 9);
  return { q: 'Toplama işleminde ? yerine hangi rakam gelmelidir?', svg: kim === 0 ? islemSvg(gizli, v[1], '+', T) : islemSvg(v[0], gizli, '+', T), gk: v.join('+') + kim + k, opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1], kim: kim, k: k }, why: 'Toplamdan bilinen toplananı çıkarırız: ' + T + ' − ' + v[1 - kim] + ' = ' + v[kim] + '. ' + buyuk(BAS_AD[k]) + ' basamağındaki rakam ' + rakam + ' olur.' };
});
turEkle('tiEldeKac', 'MAT.3.2.2', function (r) {
  const hedef = r.int(0, 2), v = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && eldeSay(a, c) === hedef && c > 100; }) || [243, 125], n = eldeSay(v[0], v[1]), opts = ['Hiç elde oluşmaz', '1 kez', '2 kez', '3 kez'];
  const b = v[0] % 10 + v[1] % 10, o = Math.floor(v[0] / 10) % 10 + Math.floor(v[1] / 10) % 10 + (b >= 10 ? 1 : 0);
  return { q: v[0] + ' + ' + v[1] + ' işlemi yapılırken kaç kez elde oluşur?', opts: opts, ans: n, kanit: { a: v[0], c: v[1] }, why: 'Birler basamağının toplamı ' + b + (b >= 10 ? ' (elde var)' : ' (elde yok)') + '. Onlar basamağının toplamı ' + o + (o >= 10 ? ' (elde var)' : ' (elde yok)') + '. Toplam ' + n + ' kez elde oluşur.' };
});
turEkle('tiYerDegis', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && a !== c; }) || [358, 127], T = v[0] + v[1], t = r.int(0, 1);
  if (t === 0) { const s = sayiSecenek(r, T, [T + 10, T - 10, T + 100, Math.abs(v[0] - v[1]), T + 1], 1, 999); return { q: v[0] + ' + ' + v[1] + ' = ' + T + ' olduğuna göre ' + v[1] + ' + ' + v[0] + ' işleminin sonucu kaçtır?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1], t: t }, why: 'Toplananların yeri değişse de toplam değişmez: ' + v[1] + ' + ' + v[0] + ' = ' + T + '.' }; }
  const d = v[1] + ' + ' + v[0], s = secenekKur(r, d, [v[0] + ' − ' + v[1], (v[1] + 1) + ' + ' + v[0], v[1] + ' + ' + (v[0] + 10), T + ' + ' + v[0]]);
  return { q: 'Hangi işlemin sonucu ' + v[0] + ' + ' + v[1] + ' işleminin sonucuna eşittir?', opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1], t: t }, why: 'Toplananların yeri değişse de toplam değişmez: ' + v[0] + ' + ' + v[1] + ' = ' + d + ' = ' + T + '.' };
});
soruListe('tiTerim', 'MAT.3.2.2', [
  ['358 + 127 = 485 işleminde 485 sayısına ne denir?', 'Toplam', ['Toplanan', 'Fark', 'Elde'], 'Toplama işleminde toplanan sayılara toplanan, sonuca toplam denir.'],
  ['243 + 125 = 368 işleminde 243 ve 125 sayılarına ne denir?', 'Toplanan', ['Toplam', 'Eksilen', 'Çıkan'], 'Toplama işleminde toplanan sayılara toplanan, sonuca toplam denir.'],
  ['Alt alta toplama işlemine hangi basamaktan başlanır?', 'Birler basamağından', ['Onlar basamağından', 'Yüzler basamağından', 'İstenilen basamaktan'], 'Toplamaya birler basamağından başlarız; çünkü oluşan elde bir soldaki basamağa eklenir.'],
  ['Birler basamağının toplamı 14 çıkarsa ne yapılır?', '4 yazılır, 1 onluk elde olarak onlar basamağına eklenir', ['14 yazılır', '1 yazılır, 4 elde olarak eklenir', '4 yazılır, elde atılır'], '14 birlik, 1 onluk ve 4 birlik demektir. 4 birler basamağına yazılır, 1 onluk onlar basamağına eklenir.'],
  ['Onlar basamağının toplamı 12 onluk çıkarsa elde hangi basamağa eklenir?', 'Yüzler basamağına', ['Birler basamağına', 'Onlar basamağına', 'Hiçbir basamağa'], '12 onluk, 1 yüzlük ve 2 onluk demektir. 1 yüzlük, yüzler basamağına eklenir.'],
  ['Sayılar alt alta yazılırken hangisine dikkat edilir?', 'Aynı basamaktaki rakamlar alt alta gelmelidir', ['Büyük sayı her zaman üste yazılır', 'Rakamlar soldan hizalanır', 'Sayılar yan yana yazılır'], 'Birler birlerin, onlar onların, yüzler yüzlerin altına yazılır.'],
  ['"Elde" ne demektir?', 'Bir basamaktaki toplam 10 ya da daha fazla olunca soldaki basamağa eklenen 1', ['İşlemin sonucu', 'Toplanan sayılardan biri', 'Birler basamağındaki rakam'], 'Bir basamağın toplamı 10 ya da daha fazlaysa oluşan 1 onluk (ya da 1 yüzlük) soldaki basamağa elde olarak eklenir.']
]);
konu({ id: 'm3-3-3', sinif: 3, ders: 'mat', birim: 2, ad: 'Toplama işlemi', cikti: 'MAT.3.2.2',
  bolumler: ['Eldesiz toplama', 'Eldeli toplama', 'İki eldeli ve üç sayıyla toplama'],
  sahneler: [
    sIslem(0, 'Eldesiz toplama', 243, 125, '+', ['Toplanan sayılara toplanan, sonuca toplam denir.', 'Toplanan + toplanan = toplam']),
    sIslem(1, 'Eldeli toplama', 358, 127, '+', ['On birlik bir onluk eder; bu onluk elde olarak onlar basamağına eklenir.', '10 birlik = 1 onluk (elde)']),
    sIslem(1, 'Onlar basamağında elde', 274, 153, '+', ['On onluk bir yüzlük eder; bu yüzlük yüzler basamağına eklenir.', '10 onluk = 1 yüzlük (elde)']),
    sIslem(2, 'İki kez elde', 276, 458, '+', ['Her basamakta elde olup olmadığına dikkat ederiz.', 'Eldeyi eklemeyi unutma']),
    sIslem(2, 'Toplam üç basamaklı olursa', 85, 47, '+', ['İki basamaklı sayıların toplamı üç basamaklı olabilir.', '85 + 47 = 132']),
    sYazi(2, 'Üç sayıyı toplama', [
      ['Üç sayıyı toplarken önce ikisini toplar, sonra üçüncüyü ekleriz. Yüz yirmi beş, iki yüz kırk ve üç yüz on sekizi toplayalım.', '125 + 240 + 318 = ?', { boy: 32 }],
      ['Önce ilk ikisi: yüz yirmi beş artı iki yüz kırk, üç yüz altmış beş.', '125 + 240 = 365', { kutu: 'mavi' }],
      ['Sonra üçüncüyü ekleriz: üç yüz altmış beş artı üç yüz on sekiz, altı yüz seksen üç.', '365 + 318 = 683', { kutu: 'turuncu' }],
      ['Toplananların yeri değişse de toplam değişmez.', '125 + 240 + 318 = 318 + 240 + 125 = 683', { kutu: 'yesil' }]
    ], ['Toplananların yerini değiştirmek sonucu değiştirmez.', 'Toplananların yeri değişse de toplam aynı']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Sayıları basamaklarına göre alt alta yazarız.', 'Birler birlerin, onlar onların, yüzler yüzlerin altına.', 'Sayıları basamaklarına göre alt alta yazarız.'],
      ['Toplamaya birler basamağından başlarız.', 'Toplamaya birler basamağından başla.'],
      ['Bir basamağın toplamı on ya da daha fazlaysa elde oluşur ve soldaki basamağa eklenir.', 'Toplam 10 ya da fazlaysa: elde 1, soldaki basamağa.'],
      ['Toplananların yeri değişse de toplam değişmez.', 'Toplananların yeri değişse de toplam aynı.']
    ])
  ],
  dene: DeneSayi(function (r) {
    const v1 = ikiSayi(r, 101, 888, function (a, c) { return a + c < 1000 && eldeSay(a, c) === 0 && a % 10 && c % 10; }), v2 = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && eldeSay(a, c) === 1 && a % 10 + c % 10 >= 10; }), v3 = ikiSayi(r, 112, 880, function (a, c) { return a + c < 1000 && eldeSay(a, c) === 2; }), v4 = ikiSayi(r, 25, 99, function (a, c) { return a + c > 100 && eldeSay(a, c) === 2; });
    const tur = function (v, y, ip) { return { yonerge: y, gorsel: islemSvg(v[0], v[1], '+', '■■■'), soru: v[0] + ' + ' + v[1] + ' = ?', cevap: v[0] + v[1], ipucu: ip, tebrik: 'Doğru! ' + v[0] + ' + ' + v[1] + ' = ' + (v[0] + v[1]) + '.' }; };
    return [tur(v1, 'Birler basamağından başlayarak topla ve sonucu tuşlarla yaz.', 'Birleri, onları ve yüzleri ayrı ayrı topla. Bu işlemde elde yok.'),
      tur(v2, 'Bu işlemde elde var. Birlerin toplamı 10 ya da daha fazla çıkacak.', 'Birlerin toplamı ' + (v2[0] % 10 + v2[1] % 10) + '. Birler basamağına ' + ((v2[0] + v2[1]) % 10) + ' yaz, 1 onluğu onlara ekle.'),
      tur(v3, 'Bu kez iki kez elde oluşacak. Her eldeyi soldaki basamağa ekle.', 'Önce birler, sonra elde ile birlikte onlar, en son elde ile birlikte yüzler.'),
      tur(v4, 'İki basamaklı iki sayı. Toplam üç basamaklı olacak.', 'Onlar basamağında oluşan elde yüzler basamağına yazılır.')];
  }),
  turler: ['tiEldesiz', 'tiEldeli', 'tiUc', 'tiEksikRakam', 'tiEldeKac', 'tiYerDegis', 'tiTerim'],
  bolumTur: [['tiEldesiz', 'tiTerim'], ['tiEldeli', 'tiEldeKac'], ['tiUc', 'tiEksikRakam', 'tiYerDegis']]
});

/* ================= MAT.3.2.2 Çıkarma işlemi ================= */
function cikarYakin(r, a, c) { const T = a - c; return r.shuffle([T + 10, T - 10, T + 100, T - 100, T + 1, T - 1, T + 20, T + 9, T + 90, T + 2]); }
function cikarNeden(a, c) { return cikarPlan(a, c).adimlar.map(function (x) { return x.alt; }).join(' ') + ' Sonuç ' + (a - c) + '.'; }
turEkle('ciBozmasiz', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 111, 999, function (a, c) { return a - c > 100 && bozSay(a, c) === 0 && c % 10 && Math.floor(c / 10) % 10; }) || [578, 234], T = v[0] - v[1], s = sayiSecenek(r, T, cikarYakin(r, v[0], v[1]), 1, 999);
  return { q: 'Çıkarma işleminin sonucu kaçtır?', svg: islemSvg(v[0], v[1], '−', '■■■'), gk: v.join('-'), opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: cikarNeden(v[0], v[1]) };
});
turEkle('ciBozmali', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 111, 999, function (a, c) { return a - c > 10 && bozSay(a, c) >= 1 && c > 10 && Math.floor(a / 10) % 10 !== 0; }) || [462, 138], T = v[0] - v[1], s = sayiSecenek(r, T, cikarYakin(r, v[0], v[1]), 1, 999);
  return { q: 'Çıkarma işleminin sonucu kaçtır?', svg: islemSvg(v[0], v[1], '−', T >= 100 ? '■■■' : '■■'), gk: v.join('-'), opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: cikarNeden(v[0], v[1]) };
});
turEkle('ciEksikRakam', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 211, 999, function (a, c) { return a - c > 100 && c > 100 && bozSay(a, c) >= 1 && Math.floor(a / 10) % 10 !== 0; }) || [527, 265], T = v[0] - v[1], k = r.int(0, 2), sc = String(v[1]), rakam = +sc.charAt(2 - k), gizli = sc.slice(0, 2 - k) + '■' + sc.slice(3 - k);
  const s = sayiSecenek(r, rakam, [rakam + 1, rakam - 1, rakam + 2, rakam - 2, 9 - rakam, rakam + 3], 0, 9);
  return { q: 'Çıkarma işleminde ? yerine hangi rakam gelmelidir?', svg: islemSvg(v[0], gizli, '−', T), gk: v.join('-') + k, opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1], k: k }, why: 'Eksilenden farkı çıkarınca çıkan sayı bulunur: ' + v[0] + ' − ' + T + ' = ' + v[1] + '. ' + buyuk(BAS_AD[k]) + ' basamağındaki rakam ' + rakam + ' olur.' };
});
turEkle('ciBozKac', 'MAT.3.2.2', function (r) {
  const hedef = r.int(0, 2), v = ikiSayi(r, 211, 999, function (a, c) { return a - c > 10 && c > 100 && bozSay(a, c) === hedef && Math.floor(a / 10) % 10 !== 0; }) || [578, 234], n = bozSay(v[0], v[1]), opts = ['Hiç bozma yapılmaz', '1 kez', '2 kez', '3 kez'];
  const b = v[0] % 10 < v[1] % 10, o = Math.floor(v[0] / 10) % 10 - (b ? 1 : 0) < Math.floor(v[1] / 10) % 10;
  return { q: v[0] + ' − ' + v[1] + ' işlemi yapılırken kaç kez onluk ya da yüzlük bozulur?', opts: opts, ans: n, kanit: { a: v[0], c: v[1] }, why: 'Birler basamağında ' + (v[0] % 10) + ' sayısından ' + (v[1] % 10) + (b ? ' çıkmaz; bir onluk bozulur. ' : ' çıkar; bozma gerekmez. ') + 'Onlar basamağında ' + (Math.floor(v[0] / 10) % 10 - (b ? 1 : 0)) + ' sayısından ' + (Math.floor(v[1] / 10) % 10) + (o ? ' çıkmaz; bir yüzlük bozulur.' : ' çıkar; bozma gerekmez.') + ' Toplam ' + n + ' kez.' };
});
turEkle('ciIki', 'MAT.3.2.2', function (r) {
  const v = ikiSayi(r, 21, 99, function (a, c) { return a - c >= 11 && a % 10 < c % 10; }) || [62, 38], T = v[0] - v[1], s = sayiSecenek(r, T, [T + 10, T - 10, T + 1, T - 1, (Math.floor(v[0] / 10) - Math.floor(v[1] / 10)) * 10 + (v[1] % 10 - v[0] % 10), v[0] + v[1]], 1, 200);
  return { q: 'Çıkarma işleminin sonucu kaçtır?', svg: islemSvg(v[0], v[1], '−', '■■'), gk: v.join('-'), opts: s.opts, ans: s.ans, kanit: { a: v[0], c: v[1] }, why: cikarNeden(v[0], v[1]) };
});
soruListe('ciTerim', 'MAT.3.2.2', [
  ['578 − 234 = 344 işleminde 578 sayısına ne denir?', 'Eksilen', ['Çıkan', 'Fark', 'Toplam'], 'Çıkarma işleminde kendisinden çıkarılan sayıya eksilen, çıkarılan sayıya çıkan, sonuca fark denir.'],
  ['578 − 234 = 344 işleminde 234 sayısına ne denir?', 'Çıkan', ['Eksilen', 'Fark', 'Toplanan'], 'Çıkarma işleminde kendisinden çıkarılan sayıya eksilen, çıkarılan sayıya çıkan, sonuca fark denir.'],
  ['578 − 234 = 344 işleminde 344 sayısına ne denir?', 'Fark', ['Eksilen', 'Çıkan', 'Toplam'], 'Çıkarma işleminin sonucuna fark denir.'],
  ['Birler basamağında 2 sayısından 8 çıkmıyorsa ne yapılır?', 'Onlar basamağından 1 onluk bozulur', ['8 sayısından 2 çıkarılır', 'Sonuca 0 yazılır', 'Yüzler basamağından başlanır'], '1 onluk bozulur ve 10 birlik olarak birler basamağına eklenir: 12 − 8 yapılır.'],
  ['1 onluk bozulunca birler basamağına kaç birlik eklenir?', '10 birlik', ['1 birlik', '100 birlik', '5 birlik'], '1 onluk 10 birliktir.'],
  ['1 yüzlük bozulunca onlar basamağına kaç onluk eklenir?', '10 onluk', ['1 onluk', '100 onluk', '5 onluk'], '1 yüzlük 10 onluktur.'],
  ['Alt alta çıkarma işlemine hangi basamaktan başlanır?', 'Birler basamağından', ['Onlar basamağından', 'Yüzler basamağından', 'İstenilen basamaktan'], 'Çıkarmaya birler basamağından başlarız; gerekirse soldaki basamaktan bozma yaparız.'],
  ['Onlar basamağından 1 onluk bozulunca onlar basamağındaki rakam nasıl değişir?', '1 azalır', ['1 artar', '10 azalır', 'Değişmez'], 'Bozulan 1 onluk birler basamağına geçtiği için onlar basamağındaki rakam 1 azalır.']
]);
konu({ id: 'm3-3-4', sinif: 3, ders: 'mat', birim: 2, ad: 'Çıkarma işlemi', cikti: 'MAT.3.2.2',
  bolumler: ['Bozma gerektirmeyen çıkarma', 'Onluk bozarak çıkarma', 'Yüzlük bozarak çıkarma'],
  sahneler: [
    sIslem(0, 'Bozma gerektirmeyen çıkarma', 578, 234, '−', ['Kendisinden çıkarılan sayı eksilen, çıkarılan sayı çıkan, sonuç farktır.', 'Eksilen − çıkan = fark']),
    sIslem(1, 'Onluk bozarak çıkarma', 462, 138, '−', ['Bir onluk on birlik eder. Bozduğumuz onluk, birler basamağına on birlik olarak eklenir.', '1 onluk = 10 birlik']),
    sIslem(1, 'İki basamaklı sayılarda onluk bozma', 62, 38, '−', ['Birlikler yetmiyorsa bir onluk bozarız.', 'Yetmiyorsa 1 onluk boz']),
    sIslem(2, 'Yüzlük bozarak çıkarma', 527, 265, '−', ['Bir yüzlük on onluk eder. Bozduğumuz yüzlük, onlar basamağına on onluk olarak eklenir.', '1 yüzlük = 10 onluk']),
    sIslem(2, 'İki kez bozma', 632, 278, '−', ['Her basamakta üstteki rakamın yetip yetmediğine bakarız.', 'Yetmiyorsa soldaki basamaktan boz']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Çıkarmaya birler basamağından başlarız.', 'Çıkarmaya birler basamağından başla.', 'Çıkarmaya birler basamağından başlarız.'],
      ['Üstteki rakam alttakinden küçükse soldaki basamaktan bozma yaparız.', 'Üstteki rakam küçükse: soldaki basamaktan boz.'],
      ['Bir onluk on birlik, bir yüzlük on onluk eder.', '1 onluk = 10 birlik · 1 yüzlük = 10 onluk'],
      ['Eksilenden çıkanı çıkarınca fark bulunur.', 'Eksilen − çıkan = fark']
    ])
  ],
  dene: DeneSayi(function (r) {
    const v1 = ikiSayi(r, 111, 999, function (a, c) { return a - c > 100 && bozSay(a, c) === 0 && c % 10 && c > 100; }), v2 = ikiSayi(r, 211, 999, function (a, c) { return a - c > 100 && c > 100 && bozSay(a, c) === 1 && a % 10 < c % 10; }), v3 = ikiSayi(r, 211, 999, function (a, c) { return a - c > 100 && c > 100 && bozSay(a, c) === 1 && a % 10 >= c % 10; }), v4 = ikiSayi(r, 311, 999, function (a, c) { return a - c > 100 && c > 100 && bozSay(a, c) === 2 && Math.floor(a / 10) % 10 !== 0; });
    const tur = function (v, y, ip) { return { yonerge: y, gorsel: islemSvg(v[0], v[1], '−', '■■■'), soru: v[0] + ' − ' + v[1] + ' = ?', cevap: v[0] - v[1], ipucu: ip, tebrik: 'Doğru! ' + v[0] + ' − ' + v[1] + ' = ' + (v[0] - v[1]) + '.' }; };
    return [tur(v1, 'Birler basamağından başlayarak çıkar ve sonucu tuşlarla yaz.', 'Birleri, onları ve yüzleri ayrı ayrı çıkar. Bu işlemde bozma yok.'),
      tur(v2, 'Dikkat: birler basamağında üstteki rakam küçük. Bir onluk bozman gerekecek.', 'Onlar basamağından 1 onluk boz: birler ' + (v2[0] % 10 + 10) + ' olur, onlar 1 azalır.'),
      tur(v3, 'Bu kez onlar basamağında üstteki rakam küçük. Bir yüzlük bozman gerekecek.', 'Yüzler basamağından 1 yüzlük boz: onlar ' + (Math.floor(v3[0] / 10) % 10 + 10) + ' olur, yüzler 1 azalır.'),
      tur(v4, 'Son tur: iki kez bozma yapacaksın.', 'Önce bir onluk bozup birleri çıkar. Sonra bir yüzlük bozup onları çıkar.')];
  }),
  turler: ['ciBozmasiz', 'ciBozmali', 'ciIki', 'ciEksikRakam', 'ciBozKac', 'ciTerim'],
  bolumTur: [['ciBozmasiz', 'ciTerim'], ['ciIki', 'ciBozmali'], ['ciBozKac', 'ciEksikRakam']]
});
