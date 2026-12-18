/* ===== 3. sınıf Matematik · 2. Tema — ölçme ve paralar =====
   MAT.3.1.15 Uzunluk (cm, m, km) ve kütle (g, kg, ton) · MAT.3.1.16 Paralarımız */

/* ================= MAT.3.1.15 Uzunluk ölçme ================= */
const UZ = {
  cm: ['Bir kalemin boyu', 'Bir silginin uzunluğu', 'Bir defterin eni', 'Bir anahtarın boyu', 'Bir kaşığın uzunluğu', 'Bir cep telefonunun boyu'],
  m: ['Bir sınıfın uzunluğu', 'Bir ağacın yüksekliği', 'Bir otobüsün boyu', 'Bir halının uzunluğu', 'Bir basketbol potasının yüksekliği', 'Bir apartmanın yüksekliği'],
  km: ['İki şehir arasındaki uzaklık', 'Bir nehrin uzunluğu', 'Ankara ile İstanbul arasındaki yol', 'Bir maraton koşusunun uzunluğu', 'Uçağın bir saatte gittiği yol']
};
const UZ_AD = { cm: 'Santimetre (cm)', m: 'Metre (m)', km: 'Kilometre (km)' };
function cmYaz(c) { const m = Math.floor(c / 100), k = c % 100; return m && k ? m + ' m ' + k + ' cm' : m ? m + ' m' : k + ' cm'; }
turEkle('uzDonustur', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 3);
  if (t === 0) { const n = r.int(1, 9), c = n * 100, s = sayiSecenek(r, c, [n * 10, n * 1000, c + 100, c - 100, n + 100], 1, 10000); return { q: n + ' metre kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1 metre 100 santimetredir. ' + n + ' metre için 100 sayısını ' + n + ' kez toplarız: ' + c + ' santimetre.' }; }
  if (t === 1) { const n = r.int(2, 9), s = sayiSecenek(r, n, [n * 10, n + 1, n - 1, n * 100], 1, 1000); return { q: (n * 100) + ' santimetre kaç metredir?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '100 santimetre 1 metredir. ' + (n * 100) + ' santimetrede ' + n + ' tane 100 vardır: ' + n + ' metre.' }; }
  if (t === 2) { const m = r.int(1, 5), k = r.int(1, 19) * 5, c = m * 100 + k, s = sayiSecenek(r, c, [m * 10 + k, m + k, c + 100, c - 10, m * 1000 + k], 1, 10000); return { q: m + ' m ' + k + ' cm kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: m + ' metre ' + (m * 100) + ' santimetredir. ' + (m * 100) + ' + ' + k + ' = ' + c + ' santimetre.' }; }
  const m = r.int(1, 6), k = r.int(1, 19) * 5, c = m * 100 + k, d = cmYaz(c), s = secenekKur(r, d, [cmYaz(k * 100 + m), (m * 10) + ' m ' + k + ' cm', cmYaz(c + 100), m + ' m ' + (k + 5 > 95 ? k - 5 : k + 5) + ' cm'].filter(function (x) { return x !== d; }));
  return { q: c + ' santimetre kaç metre kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: c + ' santimetrede ' + m + ' tane 100 vardır: ' + m + ' metre. Geriye ' + k + ' santimetre kalır: ' + d + '.' };
});
turEkle('uzBirim', 'MAT.3.1.15', function (r) {
  const b = r.pick(['cm', 'm', 'km']), o = r.pick(UZ[b]), opts = r.shuffle(['Santimetre (cm)', 'Metre (m)', 'Kilometre (km)']);
  return { q: '"' + o + '" ölçülürken en uygun birim hangisidir?', opts: opts, ans: opts.indexOf(UZ_AD[b]), uzun: false, kanit: { b: b }, why: b === 'cm' ? 'Küçük uzunluklar santimetreyle ölçülür.' : b === 'm' ? 'Birkaç adımla ölçülebilecek uzunluklar metreyle ölçülür.' : 'Çok uzun yollar ve uzaklıklar kilometreyle ölçülür.' };
});
turEkle('uzCetvel', 'MAT.3.1.15', function (r) {
  const bas = r() < 0.6 ? 0 : r.int(1, 4), uz = r.int(3, 11 - bas), bit = bas + uz, NES = r.pick(['Kalemin', 'Çubuğun', 'Kurdelenin', 'Şeridin', 'Silginin']), s = sayiSecenek(r, uz, [bit, uz + 1, uz - 1, bit + 1, uz + 2].filter(function (x) { return x !== uz; }), 1, 30);
  return { q: NES + ' uzunluğu kaç santimetredir?', svg: cetvelSvg(12, bas, bit, ['#F47230', '#18B77E', '#7A5AF8'][uz % 3]), gk: bas + '-' + bit, opts: s.opts, ans: s.ans, kanit: { bas: bas, bit: bit },
    why: bas === 0 ? 'Nesnenin bir ucu 0 çizgisinde, öteki ucu ' + bit + ' çizgisinde: uzunluğu ' + uz + ' santimetredir.' : 'Nesne 0 çizgisinden başlamıyor. ' + bas + ' çizgisinden ' + bit + ' çizgisine kadar ' + bit + ' − ' + bas + ' = ' + uz + ' santimetre vardır.' };
});
turEkle('uzKm', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 2);
  if (t === 0) { const s = secenekKur(r, 1000, [10, 100, 10000, 500]); return { q: '1 kilometre kaç metredir?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1 kilometre 1000 metredir.' }; }
  if (t === 1) { const uzun = r() < 0.5, d = uzun ? r.pick([1100, 1200, 1500, 2000]) : r.pick([900, 800, 500, 750]), yan = uzun ? r.shuffle([900, 800, 500, 100, 990]) : r.shuffle([1100, 1200, 1500, 2000, 1001]), s = secenekKur(r, d + ' m', yan.map(function (x) { return x + ' m'; })); return { q: 'Aşağıdaki uzunluklardan hangisi 1 kilometreden ' + (uzun ? 'uzundur' : 'kısadır') + '?', opts: s.opts, ans: s.ans, kanit: { t: t, uzun: uzun }, why: '1 kilometre 1000 metredir. ' + d + ' metre, 1000 metreden ' + (uzun ? 'büyüktür' : 'küçüktür') + '.' }; }
  const a = r.pick([400, 600, 700, 250, 800, 350]), c = 1000 - a, s = sayiSecenek(r, c, [c + 100, c - 100, 100 - a / 10, a, c + 50], 1, 1000);
  return { q: 'Okul ile ev arası 1 kilometredir. ' + r.pick(KY_AD) + ' bu yolun ' + a + ' metresini yürüdü. Geriye kaç metre kaldı?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1 kilometre 1000 metredir. 1000 − ' + a + ' = ' + c + ' metre kalır.' };
});
turEkle('uzKarsilastir', 'MAT.3.1.15', function (r) {
  const uzun = r() < 0.5, l = [], gor = {}; let g = 0;
  while (l.length < 4 && g++ < 100) { const c = r.int(8, 39) * 10 + r.pick([0, 0, 5]); if (!gor[c]) { gor[c] = 1; l.push(c); } }
  const yaz = l.map(function (c, i) { return i % 2 ? c + ' cm' : cmYaz(c); }), hedef = uzun ? Math.max.apply(null, l) : Math.min.apply(null, l);
  return { q: 'Aşağıdaki uzunluklardan hangisi en ' + (uzun ? 'uzundur' : 'kısadır') + '?', opts: yaz, ans: l.indexOf(hedef), kanit: { uzun: uzun }, why: 'Hepsini santimetreye çevirelim: ' + l.map(function (c, i) { return yaz[i] + (i % 2 ? '' : ' = ' + c + ' cm'); }).join(', ') + '. En ' + (uzun ? 'uzun' : 'kısa') + ' olan ' + yaz[l.indexOf(hedef)] + '.' };
});
turEkle('uzProblem', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 3); let q, c, why, yan;
  if (t === 0) { const m = r.int(2, 5), k = r.int(3, 19) * 10; c = m * 100 - k; q = 'Bir kurdele ' + m + ' metre uzunluğundadır. Kurdeleden ' + k + ' santimetre kesilirse geriye kaç santimetre kalır?'; why = m + ' metre ' + (m * 100) + ' santimetredir. ' + (m * 100) + ' − ' + k + ' = ' + c + ' santimetre.'; yan = [m * 100, m * 10 - k / 10, c + 100, c - 10, m * 100 + k]; }
  else if (t === 1) { const a = 100 + r.int(20, 45), b = r.int(85, 99); c = a - b; q = r.pick(KY_AD) + ' ' + cmYaz(a) + ', kardeşi ' + b + ' cm boyundadır. Boyları arasındaki fark kaç santimetredir?'; why = cmYaz(a) + ' = ' + a + ' cm. ' + a + ' − ' + b + ' = ' + c + ' santimetre.'; yan = [c + 10, c - 10, a + b - 200, (a - 100) - b + 100, c + 100]; }
  else if (t === 2) { const n = r.pick([2, 4, 6, 8]), u = 50; c = n * u / 100; q = 'Her biri ' + u + ' santimetre olan ' + n + ' çubuk uç uca ekleniyor. Oluşan çubuk kaç metre olur?'; why = n + ' çubuk: ' + n + ' × ' + u + ' = ' + (n * u) + ' santimetre. ' + (n * u) + ' santimetre ' + c + ' metredir.'; yan = [n * u, n, c + 1, c * 10, n / 2 + 1]; }
  else { const a = r.int(1, 3) * 100 + r.int(2, 9) * 10, b = r.int(1, 2) * 100 + r.int(1, 9) * 10; c = a + b; q = 'Bir masanın boyu ' + cmYaz(a) + ', öteki masanın boyu ' + cmYaz(b) + ' uzunluğundadır. İki masa yan yana konursa toplam uzunluk kaç santimetre olur?'; why = cmYaz(a) + ' = ' + a + ' cm, ' + cmYaz(b) + ' = ' + b + ' cm. ' + a + ' + ' + b + ' = ' + c + ' santimetre.'; yan = [c + 100, c - 100, c + 10, a, Math.floor(a / 100) + Math.floor(b / 100)]; }
  const s = sayiSecenek(r, c, yan, 1, 10000);
  return { q: q, opts: s.opts, ans: s.ans, why: why, kanit: { t: t } };
});
konu({ id: 'm3-2-7', sinif: 3, ders: 'mat', birim: 1, ad: 'Uzunluk ölçme: santimetre, metre, kilometre', cikti: 'MAT.3.1.15',
  bolumler: ['Santimetre ve cetvel', 'Metre ve santimetre', 'Kilometre ve uygun birim'],
  sahneler: [
    sResim(0, 'Uzunluk ölçme birimleri', [
      ['Merhaba! Bugün uzunlukları ölçmeyi öğreniyoruz. Küçük uzunlukları santimetreyle ölçeriz. Bir parmağımızın genişliği yaklaşık bir santimetredir.', '📏', 'Santimetre (cm)', 'Merhaba! Küçük uzunlukları santimetreyle ölçeriz: parmak genişliği yaklaşık 1 santimetre.'],
      ['Daha büyük uzunlukları metreyle ölçeriz. Bir kapının yüksekliği yaklaşık iki metredir.', '🚪', 'Metre (m)', 'Daha büyük uzunlukları metreyle ölçeriz: kapı yaklaşık 2 metre.'],
      ['Çok uzun yolları kilometreyle ölçeriz. Şehirler arasındaki yollar kilometreyle söylenir.', '🚗', 'Kilometre (km)', 'Çok uzun yolları kilometreyle ölçeriz.']
    ], ['Santimetre cm, metre m, kilometre km diye kısaltılır.', 'cm · m · km']),
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Cetvelle ölçelim'), c1 = sSvg(S, 320, 150, cetvelSvg(12, 0, 9, '#F47230'), 520), e1 = S.e(320, 262, function (n) { kutuCiz(n, 0, 0, 420, 44, 'sari', 'Kalem 0 ile 9 arasında: 9 santimetre', 20, 1); });
      S.adim('Cetvelle ölçerken nesnenin bir ucunu sıfır çizgisine getiririz.', 'Cetvelle ölçerken nesnenin bir ucunu 0 çizgisine getiririz.', function () { gir(bs); gir(c1); });
      S.adim('Sonra öteki ucun hangi sayıya geldiğine bakarız. Kalemin ucu dokuzu gösteriyor: kalem dokuz santimetre.', 'Öteki uç 9\'u gösteriyor: kalem 9 santimetre.', function () { gir(e1); });
      seritAdimi(S, ['Ölçmeye her zaman sıfır çizgisinden başlarız.', 'Ölçmeye 0 çizgisinden başla']);
    } },
    sYazi(1, 'Metre ve santimetre', [
      ['Bir metre, yüz santimetredir.', '1 m = 100 cm', { boy: 36 }],
      ['Üç metre kaç santimetre? Yüz, yüz, yüz: üç yüz santimetre.', '3 m = 100 + 100 + 100 = 300 cm', { kutu: 'mavi' }],
      ['Bir metre otuz beş santimetre: yüz otuz beş santimetre.', '1 m 35 cm = 100 + 35 = 135 cm', { kutu: 'turuncu' }],
      ['İki yüz elli santimetre: iki metre elli santimetre.', '250 cm = 2 m 50 cm', { kutu: 'yesil' }]
    ], ['Metreyi santimetreye çevirirken her metre için yüz sayarız.', 'Her metre 100 santimetre']),
    sKart(2, 'Kilometre', [
      ['Çok uzun yolları metreyle söylemek zor olur. Bunun için kilometreyi kullanırız. Bir kilometre bin metredir.', '1 kilometre = 1000 metre', 'Bir kilometre bin metredir.'],
      ['Bir kilometreyi yürüyerek yaklaşık on beş dakikada gideriz.', '1 km yürümek: yaklaşık 15 dakika'],
      ['Şehirler arasındaki uzaklıklar kilometreyle söylenir.', 'Şehirler arası yollar kilometreyle ölçülür.']
    ], ['Kilometre, metreden çok daha büyük bir birimdir.', '1 km = 1000 m']),
    sKart(2, 'Hangi birimle ölçelim?', [
      ['Uzunluğa uygun birimi seçeriz. Kalem, silgi, defter gibi küçük nesneler santimetreyle ölçülür.', 'Santimetre: kalem, silgi, defter', 'Küçük nesneler santimetreyle ölçülür.'],
      ['Sınıfın boyu, bir ağacın yüksekliği metreyle ölçülür.', 'Metre: sınıfın boyu, ağacın yüksekliği'],
      ['İki şehir arasındaki yol kilometreyle ölçülür.', 'Kilometre: iki şehir arasındaki yol']
    ], ['Küçük uzunluk için küçük, büyük uzunluk için büyük birim seçeriz.', 'Uzunluğa uygun birimi seç']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Cetvelle ölçerken sıfır çizgisinden başlarız.', 'Cetvelle ölçmeye 0 çizgisinden başla.', 'Cetvelle ölçerken sıfır çizgisinden başlarız.'],
      ['Bir metre yüz santimetredir.', '1 m = 100 cm'],
      ['Bir kilometre bin metredir.', '1 km = 1000 m'],
      ['Uzunluğa uygun birimi seçeriz.', 'Küçük: cm · Orta: m · Çok uzun: km']
    ])
  ],
  dene: DeneSayi(function (r) {
    const u1 = r.int(4, 11), bas = r.int(1, 3), u2 = r.int(3, 8), m = r.int(2, 6), a = r.int(1, 4), k = r.int(2, 18) * 5;
    return [
      { yonerge: 'Cetvele bak. Çubuğun bir ucu 0 çizgisinde. Uzunluğunu tuşlarla yaz.', gorsel: cetvelSvg(12, 0, u1, '#F47230'), soru: 'Çubuk kaç santimetre?', cevap: u1, birim: 'cm', ipucu: 'Çubuğun sağ ucunun hangi sayıya geldiğine bak.', tebrik: 'Doğru! Çubuk 0 ile ' + u1 + ' arasında: ' + u1 + ' santimetre.' },
      { yonerge: 'Dikkat! Bu çubuk 0 çizgisinden başlamıyor. Uzunluğunu bul.', gorsel: cetvelSvg(12, bas, bas + u2, '#18B77E'), soru: 'Çubuk kaç santimetre?', cevap: u2, birim: 'cm', ipucu: function (y) { return y === bas + u2 ? 'Çubuk ' + bas + ' çizgisinden başlıyor. ' + (bas + u2) + ' sayısından ' + bas + ' çıkarmalısın.' : 'İki ucun arasındaki aralıkları say ya da büyük sayıdan küçük sayıyı çıkar.'; }, tebrik: 'Harika! ' + (bas + u2) + ' − ' + bas + ' = ' + u2 + ' santimetre.' },
      { yonerge: 'Şimdi birim çevirelim.', soru: m + ' metre kaç santimetredir?', cevap: m * 100, birim: 'cm', ipucu: '1 metre 100 santimetredir. ' + m + ' tane 100 kaç eder?', tebrik: 'Doğru! ' + m + ' metre ' + (m * 100) + ' santimetredir.' },
      { yonerge: 'Son tur: metre ve santimetre birlikte.', soru: a + ' m ' + k + ' cm kaç santimetredir?', cevap: a * 100 + k, birim: 'cm', ipucu: 'Önce ' + a + ' metreyi santimetreye çevir, sonra ' + k + ' santimetreyi ekle.', tebrik: 'Harika! ' + (a * 100) + ' + ' + k + ' = ' + (a * 100 + k) + ' santimetre.' }
    ];
  }),
  turler: ['uzDonustur', 'uzBirim', 'uzCetvel', 'uzKm', 'uzKarsilastir', 'uzProblem'],
  bolumTur: [['uzCetvel'], ['uzDonustur', 'uzKarsilastir', 'uzProblem'], ['uzKm', 'uzBirim']]
});

/* ================= MAT.3.1.15 Kütle ölçme ================= */
const KT = {
  g: ['Bir kalem', 'Bir yumurta', 'Bir çikolata', 'Bir silgi', 'Bir dilim ekmek', 'Bir kaşık şeker'],
  kg: ['Bir karpuz', 'Bir okul çantası', 'Bir çocuk', 'Bir çuval patates', 'Bir bisiklet', 'Bir kedi'],
  ton: ['Bir kamyon', 'Bir fil', 'Bir gemi', 'Bir otobüs', 'Bir balina']
};
const KT_AD = { g: 'Gram (g)', kg: 'Kilogram (kg)', ton: 'Ton (t)' };
function gYaz(g) { const k = Math.floor(g / 1000), a = g % 1000; return k && a ? k + ' kg ' + a + ' g' : k ? k + ' kg' : a + ' g'; }
/* eşit kollu terazi: solda ağırlıklar (gram), sağda nesne */
function teraziSvg(agirliklar, nesne) {
  let s = '<svg viewBox="0 0 420 210" role="img" aria-label="Dengede duran eşit kollu terazi"><path d="M210 40V180M150 188H270" stroke="#5B6C93" stroke-width="8" stroke-linecap="round"/><path d="M70 52H350" stroke="#22305A" stroke-width="7" stroke-linecap="round"/><circle cx="210" cy="46" r="9" fill="#22305A"/>';
  [70, 350].forEach(function (x) { s += '<path d="M' + x + ' 52L' + (x - 52) + ' 126M' + x + ' 52L' + (x + 52) + ' 126" stroke="#8A98B8" stroke-width="2.5"/><path d="M' + (x - 62) + ' 126H' + (x + 62) + 'q-8 20 -62 20q-54 0 -62 -20Z" fill="#FFE9A8" stroke="#A8842A" stroke-width="3"/>'; });
  const n = agirliklar.length, w = Math.min(46, 108 / n);
  agirliklar.forEach(function (g, i) { const x = 70 + (i - (n - 1) / 2) * (w + 4); s += '<rect x="' + (x - w / 2) + '" y="92" width="' + w + '" height="34" rx="6" fill="#7A5AF8" stroke="#fff" stroke-width="2"/><text x="' + x + '" y="108" font-size="' + (g >= 1000 ? 12 : 11.5) + '" text-anchor="middle" fill="#fff" style="font-family:var(--f-display);font-weight:800">' + (g >= 1000 ? g / 1000 : g) + '</text><text x="' + x + '" y="121" font-size="10" text-anchor="middle" fill="#fff" style="font-weight:800">' + (g >= 1000 ? 'kg' : 'g') + '</text>'; });
  return s + '<rect x="318" y="78" width="64" height="48" rx="12" fill="#18B77E" stroke="#fff" stroke-width="2.5"/><text x="350" y="109" font-size="' + (nesne.length > 4 ? 13 : 18) + '" text-anchor="middle" fill="#fff" style="font-family:var(--f-display);font-weight:800">' + nesne + '</text></svg>';
}
turEkle('ktDonustur', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 3);
  if (t === 0) { const n = r.int(1, 9), c = n * 1000, s = sayiSecenek(r, c, [n * 100, n * 10, c + 1000, c - 1000, n + 1000].filter(function (x) { return x > 0; }), 1, 100000); return { q: n + ' kilogram kaç gramdır?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1 kilogram 1000 gramdır. ' + n + ' kilogram için 1000 sayısını ' + n + ' kez toplarız: ' + c + ' gram.' }; }
  if (t === 1) { const n = r.int(2, 9), s = sayiSecenek(r, n, [n * 10, n + 1, n - 1, n * 100], 1, 1000); return { q: (n * 1000) + ' gram kaç kilogramdır?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1000 gram 1 kilogramdır. ' + (n * 1000) + ' gramda ' + n + ' tane 1000 vardır: ' + n + ' kilogram.' }; }
  if (t === 2) { const k = r.int(1, 5), a = r.pick([100, 200, 250, 300, 400, 500, 600, 750, 800]), c = k * 1000 + a, s = sayiSecenek(r, c, [k * 100 + a, k + a, c + 1000, c - 100, k * 10 + a], 1, 100000); return { q: k + ' kg ' + a + ' g kaç gramdır?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: k + ' kilogram ' + (k * 1000) + ' gramdır. ' + (k * 1000) + ' + ' + a + ' = ' + c + ' gram.' }; }
  const k = r.int(1, 6), a = r.pick([100, 200, 250, 300, 400, 500, 600, 750, 800]), c = k * 1000 + a, d = gYaz(c), s = secenekKur(r, d, [(k * 10) + ' kg ' + a + ' g', gYaz(c + 1000), k + ' kg ' + (a / 10) + ' g', (k + 1) + ' kg ' + (a >= 500 ? a - 100 : a + 100) + ' g'].filter(function (x) { return x !== d; }));
  return { q: c + ' gram kaç kilogram kaç gramdır?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: c + ' gramda ' + k + ' tane 1000 vardır: ' + k + ' kilogram. Geriye ' + a + ' gram kalır: ' + d + '.' };
});
turEkle('ktKesir', 'MAT.3.1.15', function (r) {
  const v = r.pick([['Yarım kilogram', 500, '1 kilogram 1000 gramdır; yarısı 500 gram eder.'], ['Çeyrek kilogram', 250, '1 kilogram 1000 gramdır; dört eş parçasından biri 250 gram eder.'], ['Bir buçuk kilogram', 1500, '1 kilogram 1000 gram, yarım kilogram 500 gramdır: 1000 + 500 = 1500 gram.'], ['Üç çeyrek kilogram', 750, 'Çeyrek kilogram 250 gramdır; üç çeyrek 250 + 250 + 250 = 750 gram eder.'], ['İki buçuk kilogram', 2500, '2 kilogram 2000 gram, yarım kilogram 500 gramdır: 2000 + 500 = 2500 gram.'], ['İki yarım kilogram', 1000, 'Yarım kilogram 500 gramdır; iki yarım 500 + 500 = 1000 gram, yani 1 kilogram eder.'], ['Dört çeyrek kilogram', 1000, 'Çeyrek kilogram 250 gramdır; dört çeyrek 1000 gram, yani 1 kilogram eder.']]);
  const s = sayiSecenek(r, v[1], [v[1] * 2, v[1] / 2, v[1] + 250, v[1] - 250, 100, 50, v[1] + 500].filter(function (x) { return x > 0; }), 1, 100000);
  return { q: v[0] + ' kaç gram eder?', opts: s.opts, ans: s.ans, why: v[2], kanit: { ad: v[0] } };
});
turEkle('ktBirim', 'MAT.3.1.15', function (r) {
  const b = r.pick(['g', 'kg', 'ton']), o = r.pick(KT[b]), opts = r.shuffle(['Gram (g)', 'Kilogram (kg)', 'Ton (t)']);
  return { q: '"' + o + '" tartılırken en uygun birim hangisidir?', opts: opts, ans: opts.indexOf(KT_AD[b]), uzun: false, kanit: { b: b }, why: b === 'g' ? 'Hafif nesneler gramla tartılır.' : b === 'kg' ? 'Elimizle kaldırabildiğimiz ağır nesneler kilogramla tartılır.' : 'Çok ağır yükler tonla ölçülür.' };
});
turEkle('ktTerazi', 'MAT.3.1.15', function (r) {
  const havuz = [50, 100, 100, 200, 200, 250, 500, 500, 1000], n = r.int(2, 4), l = r.shuffle(havuz).slice(0, n).sort(function (a, b) { return b - a; }), c = l.reduce(function (a, b) { return a + b; }, 0), d = gYaz(c);
  const s = secenekKur(r, d, [gYaz(c + 100), gYaz(Math.max(50, c - 100)), gYaz(l[0]), gYaz(c + 50), gYaz(c + 250)].filter(function (x) { return x !== d; }));
  return { q: 'Terazi dengededir. Sol kefede ağırlıklar, sağ kefede bir paket vardır. Paketin kütlesi ne kadardır?', svg: teraziSvg(l, 'paket'), gk: l.join('+'), opts: s.opts, ans: s.ans, kanit: { l: l }, why: 'Terazi dengede olduğuna göre paketin kütlesi ağırlıkların toplamına eşittir: ' + l.map(function (g) { return g >= 1000 ? '1000' : g; }).join(' + ') + ' = ' + c + ' gram' + (c >= 1000 ? ' (' + d + ')' : '') + '.' };
});
turEkle('ktTon', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 1);
  if (t === 0) { const s = secenekKur(r, 1000, [10, 100, 10000, 500]); return { q: '1 ton kaç kilogramdır?', opts: s.opts, ans: s.ans, kanit: { t: t }, why: '1 ton 1000 kilogramdır.' }; }
  const agir = r() < 0.5, d = agir ? r.pick([1100, 1200, 1500, 2000]) : r.pick([900, 800, 500, 750]), yan = agir ? r.shuffle([900, 800, 500, 100, 990]) : r.shuffle([1100, 1200, 1500, 2000, 1001]), s = secenekKur(r, d + ' kg', yan.map(function (x) { return x + ' kg'; }));
  return { q: 'Aşağıdaki kütlelerden hangisi 1 tondan ' + (agir ? 'ağırdır' : 'hafiftir') + '?', opts: s.opts, ans: s.ans, kanit: { t: t, agir: agir }, why: '1 ton 1000 kilogramdır. ' + d + ' kilogram, 1000 kilogramdan ' + (agir ? 'büyüktür' : 'küçüktür') + '.' };
});
turEkle('ktKarsilastir', 'MAT.3.1.15', function (r) {
  const agir = r() < 0.5, l = [], gor = {}; let g = 0;
  while (l.length < 4 && g++ < 100) { const c = r.int(8, 39) * 100 + r.pick([0, 0, 50]); if (!gor[c]) { gor[c] = 1; l.push(c); } }
  const yaz = l.map(function (c, i) { return i % 2 ? c + ' g' : gYaz(c); }), hedef = agir ? Math.max.apply(null, l) : Math.min.apply(null, l);
  return { q: 'Aşağıdaki kütlelerden hangisi en ' + (agir ? 'ağırdır' : 'hafiftir') + '?', opts: yaz, ans: l.indexOf(hedef), kanit: { agir: agir }, why: 'Hepsini grama çevirelim: ' + l.map(function (c, i) { return yaz[i] + (i % 2 ? '' : ' = ' + c + ' g'); }).join(', ') + '. En ' + (agir ? 'ağır' : 'hafif') + ' olan ' + yaz[l.indexOf(hedef)] + '.' };
});
turEkle('ktProblem', 'MAT.3.1.15', function (r) {
  const t = r.int(0, 2), ad = r.pick(KY_AD); let q, c, why, yan;
  if (t === 0) { const k = r.int(1, 4), a = r.pick([250, 500, 750]); c = k * 1000 + a; q = ad + ' manavdan ' + k + ' kilogram elma ve ' + a + ' gram çilek aldı. Aldığı meyveler toplam kaç gramdır?'; why = k + ' kilogram ' + (k * 1000) + ' gramdır. ' + (k * 1000) + ' + ' + a + ' = ' + c + ' gram.'; yan = [k * 100 + a, k + a, c + 1000, c - 250, c + 250]; }
  else if (t === 1) { const k = r.int(2, 5), a = r.pick([200, 300, 400, 500, 600, 800]); c = k * 1000 - a; q = 'Bir pakette ' + k + ' kilogram un vardır. Undan ' + a + ' gram kullanılırsa pakette kaç gram un kalır?'; why = k + ' kilogram ' + (k * 1000) + ' gramdır. ' + (k * 1000) + ' − ' + a + ' = ' + c + ' gram.'; yan = [k * 1000, c + 1000, c - 100, k * 100 - a / 10, k * 1000 + a]; }
  else { const n = r.pick([2, 4, 6, 8]); c = n / 2; q = 'Her biri yarım kilogram olan ' + n + ' paket makarna toplam kaç kilogramdır?'; why = 'İki yarım kilogram 1 kilogram eder. ' + n + ' yarım kilogram ' + c + ' kilogram eder.'; yan = [n, n * 2, c + 1, n * 500]; }
  const s = sayiSecenek(r, c, yan, 1, 100000);
  return { q: q, opts: s.opts, ans: s.ans, why: why, kanit: { t: t } };
});
konu({ id: 'm3-2-8', sinif: 3, ders: 'mat', birim: 1, ad: 'Kütle ölçme: gram, kilogram, ton', cikti: 'MAT.3.1.15',
  bolumler: ['Gram ve kilogram', 'Terazi ve tartma', 'Ton ve uygun birim'],
  sahneler: [
    sResim(0, 'Kütle ölçme birimleri', [
      ['Merhaba! Bugün nesnelerin ne kadar ağır olduğunu, yani kütlelerini ölçmeyi öğreniyoruz. Hafif nesneleri gramla tartarız. Bir ataş yaklaşık bir gramdır.', '📎', 'Gram (g)', 'Merhaba! Hafif nesneleri gramla tartarız: bir ataş yaklaşık 1 gram.'],
      ['Daha ağır nesneleri kilogramla tartarız. Bir paket un bir kilogramdır.', '🍉', 'Kilogram (kg)', 'Daha ağır nesneleri kilogramla tartarız: bir paket un 1 kilogram.'],
      ['Çok ağır yükleri tonla ölçeriz. Bir kamyon tonlarca yük taşır.', '🚚', 'Ton (t)', 'Çok ağır yükleri tonla ölçeriz.']
    ], ['Gram g, kilogram kg, ton t diye kısaltılır.', 'g · kg · t']),
    sYazi(0, 'Gram ve kilogram', [
      ['Bir kilogram, bin gramdır.', '1 kg = 1000 g', { boy: 36 }],
      ['Yarım kilogram beş yüz gram, çeyrek kilogram iki yüz elli gramdır.', 'Yarım kg = 500 g · Çeyrek kg = 250 g', { kutu: 'sari' }],
      ['İki kilogram kaç gram? Bin, bin daha: iki bin gram.', '2 kg = 1000 + 1000 = 2000 g', { kutu: 'mavi' }],
      ['Üç bin beş yüz gram: üç kilogram beş yüz gram.', '3500 g = 3 kg 500 g', { kutu: 'yesil' }]
    ], ['Kilogramı grama çevirirken her kilogram için bin sayarız.', 'Her kilogram 1000 gram']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Eşit kollu terazi'), t = sSvg(S, 320, 150, teraziSvg([500, 200, 100], 'paket'), 350), e = S.e(320, 262, function (n) { kutuCiz(n, 0, 0, 460, 40, 'sari', 'Paket: 500 + 200 + 100 = 800 gram', 20, 1); });
      S.adim('Kütleyi teraziyle ölçeriz. Eşit kollu terazinin iki kefesi vardır. Kefeler aynı hizadaysa terazi dengededir.', 'Kütleyi teraziyle ölçeriz. Kefeler aynı hizadaysa terazi dengededir.', function () { gir(bs); gir(t); });
      S.adim('Terazi dengedeyse iki kefedeki kütleler eşittir. Sol kefede beş yüz, iki yüz ve yüz gramlık ağırlıklar var.', 'Terazi dengedeyse kütleler eşittir. Solda 500, 200 ve 100 gramlık ağırlıklar var.');
      S.adim('Öyleyse paketin kütlesi ağırlıkların toplamı kadardır: sekiz yüz gram.', 'Paketin kütlesi ağırlıkların toplamı kadardır: 800 gram.', function () { gir(e); });
      seritAdimi(S, ['Dengede duran terazide iki kefe de aynı kütleyi taşır.', 'Denge: iki kefe eşit']);
    } },
    sKart(2, 'Ton', [
      ['Çok ağır yükleri kilogramla söylemek zor olur. Bunun için tonu kullanırız. Bir ton bin kilogramdır.', '1 ton = 1000 kilogram', 'Bir ton bin kilogramdır.'],
      ['Küçük bir otomobil yaklaşık bir ton gelir.', 'Küçük bir otomobil: yaklaşık 1 ton'],
      ['Kamyonların, gemilerin taşıdığı yükler tonla söylenir.', 'Kamyon ve gemi yükleri tonla ölçülür.']
    ], ['Ton, kilogramdan çok daha büyük bir birimdir.', '1 t = 1000 kg']),
    sKart(2, 'Hangi birimle tartalım?', [
      ['Kütleye uygun birimi seçeriz. Kalem, yumurta, çikolata gibi hafif nesneler gramla tartılır.', 'Gram: kalem, yumurta, çikolata', 'Hafif nesneler gramla tartılır.'],
      ['Karpuz, okul çantası gibi nesneler kilogramla tartılır.', 'Kilogram: karpuz, okul çantası, bisiklet'],
      ['Kamyon, fil, gemi gibi çok ağır şeyler tonla ölçülür.', 'Ton: kamyon, fil, gemi']
    ], ['Hafif nesne için küçük, ağır nesne için büyük birim seçeriz.', 'Kütleye uygun birimi seç']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bir kilogram bin gramdır.', '1 kg = 1000 g', 'Bir kilogram bin gramdır.'],
      ['Yarım kilogram beş yüz, çeyrek kilogram iki yüz elli gramdır.', 'Yarım kg = 500 g · Çeyrek kg = 250 g'],
      ['Bir ton bin kilogramdır.', '1 ton = 1000 kg'],
      ['Terazi dengedeyse iki kefedeki kütleler eşittir.', 'Denge: iki kefedeki kütleler eşit']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () { const l = []; ['g', 'kg', 'ton'].forEach(function (b, i) { r.shuffle(KT[b]).slice(0, 2).forEach(function (o) { l.push({ ad: o, grup: i, neden: o + ' ' + (i === 0 ? 'hafiftir; gramla tartılır.' : i === 1 ? 'kilogramla tartılır.' : 'çok ağırdır; tonla ölçülür.') }); }); }); return r.shuffle(l); };
    return [
      { yonerge: 'Her nesne hangi birimle tartılır? Kartların altındaki düğmelerden birini seç.', gruplar: ['Gram', 'Kilogram', 'Ton'], ogeler: tur(), tebrik: 'Harika! Hafif nesneler için gramı, çok ağırlar için tonu seçtin.' },
      { yonerge: 'Bir tur daha. Nesnenin ne kadar ağır olduğunu düşün.', gruplar: ['Gram', 'Kilogram', 'Ton'], ogeler: tur(), tebrik: 'Doğru! Uygun birimi seçmeyi öğrendin.' }
    ];
  }),
  turler: ['ktDonustur', 'ktKesir', 'ktBirim', 'ktTerazi', 'ktTon', 'ktKarsilastir', 'ktProblem'],
  bolumTur: [['ktDonustur', 'ktKesir', 'ktKarsilastir'], ['ktTerazi', 'ktProblem'], ['ktTon', 'ktBirim']]
});

/* ================= MAT.3.1.16 Paralarımız ================= */
const PR_KAGIT = [500, 1000, 2000, 5000, 10000, 20000], PR_MADENI = [5, 10, 25, 50, 100];
function tlYaz(k) { const t = Math.floor(k / 100), a = k % 100; return t && a ? t + ' TL ' + a + ' kuruş' : t ? t + ' TL' : a + ' kuruş'; }
function prTopla(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
function prSec(r, n, ust, madeni) {
  for (let g = 0; g < 200; g++) { const l = []; for (let i = 0; i < n; i++) l.push(r.pick(madeni ? [25, 50, 100, 100, 500, 1000] : [500, 500, 1000, 1000, 2000, 2000, 5000, 10000])); if (prTopla(l) <= ust) return l.sort(function (a, b) { return b - a; }); }
  return [1000, 500, 500];
}
turEkle('prToplam', 'MAT.3.1.16', function (r) {
  const madeni = r() < 0.3, l = prSec(r, r.int(3, madeni ? 5 : 6), 20000, madeni), c = prTopla(l), d = tlYaz(c);
  const s = secenekKur(r, d, [tlYaz(c + 500), tlYaz(Math.max(madeni ? 25 : 500, c - 500)), tlYaz(c + 1000), tlYaz(c + (madeni ? 50 : 2000)), tlYaz(l.length * 100)].filter(function (x) { return x !== d; }));
  return { q: 'Resimdeki paraların toplamı kaçtır?', svg: paraSvg(l), gk: l.join('+'), opts: s.opts, ans: s.ans, uzun: false, kanit: { l: l }, why: 'Paraları büyükten küçüğe toplarız: ' + l.map(tlYaz).join(' + ') + ' = ' + d + '.' };
});
turEkle('prBozuk', 'MAT.3.1.16', function (r) {
  const t = r.int(0, 2), v = r.pick([[25, 4], [50, 2], [10, 10], [5, 20]]);
  if (t === 0) { const n = v[0] <= 10 ? 1 : r.int(1, 5), c = n * v[1], s = sayiSecenek(r, c, [c + 1, c - 1, c * 2, v[1] + n, c + v[1]], 1, 200); return { q: 'Kaç tane ' + v[0] + ' kuruş ' + n + ' TL eder?', opts: s.opts, ans: s.ans, kanit: { t: t, k: v[0], n: n }, why: '1 TL 100 kuruştur. ' + v[1] + ' tane ' + v[0] + ' kuruş 1 TL eder' + (n > 1 ? '; ' + n + ' TL için ' + n + ' × ' + v[1] + ' = ' + c + ' tane gerekir.' : '.') }; }
  if (t === 1) { const w = r.pick([[25, 4], [50, 2]]), n = r.int(2, 5), adet = n * w[1], s = sayiSecenek(r, n, [n + 1, n - 1, adet, n * 2], 1, 200); return { q: adet + ' tane ' + w[0] + ' kuruş kaç TL eder?', opts: s.opts, ans: s.ans, kanit: { t: t, k: w[0], adet: adet }, why: w[1] + ' tane ' + w[0] + ' kuruş 1 TL eder. ' + adet + ' tane ' + w[0] + ' kuruş ' + n + ' TL eder.' }; }
  const n = r.int(2, 9), c = n * 100, s = sayiSecenek(r, c, [n * 10, n * 1000, c + 100, c - 100], 1, 10000);
  return { q: n + ' TL kaç kuruştur?', opts: s.opts, ans: s.ans, kanit: { t: t, n: n }, why: '1 TL 100 kuruştur. ' + n + ' TL için 100 sayısını ' + n + ' kez toplarız: ' + c + ' kuruş.' };
});
function prIfade(l) { return l.map(function (k) { return (k / 100) + ' TL'; }).join(' + '); }
turEkle('prEs', 'MAT.3.1.16', function (r) {
  const hedef = r.pick([2000, 3000, 4000, 5000, 6000, 7000, 10000, 15000, 20000]), uret = function (top) { for (let g = 0; g < 400; g++) { const l = prSec(r, r.int(2, 4), 20000, false); if (prTopla(l) === top) return l; } return null; };
  let d = uret(hedef); if (!d) d = hedef >= 10000 ? [5000, 5000].concat(hedef > 10000 ? [hedef - 10000] : []) : [hedef / 2, hedef / 2];
  const yan = [], gor = {}; gor[prIfade(d)] = 1; let g = 0;
  while (yan.length < 3 && g++ < 400) { const l = prSec(r, r.int(2, 4), 20000, false), t = prTopla(l), f = prIfade(l); if (t !== hedef && Math.abs(t - hedef) <= 3000 && !gor[f]) { gor[f] = 1; yan.push(f); } }
  const s = secenekKur(r, prIfade(d), yan);
  return { q: 'Aşağıdaki paralardan hangisi ' + (hedef / 100) + ' TL eder?', opts: s.opts, ans: s.ans, uzun: true, kanit: { hedef: hedef }, why: prIfade(d) + ' = ' + (hedef / 100) + ' TL eder.' };
});
turEkle('prUstu', 'MAT.3.1.16', function (r) {
  const ver = r.pick([2000, 5000, 10000, 20000]), tut = r.int(Math.max(3, ver / 200), ver / 100 - 1) * 100, c = ver - tut, ad = r.pick(KY_AD), NES = r.pick(['bir kitap', 'bir oyuncak', 'bir top', 'bir kalem kutusu', 'bir boya seti', 'bir şapka']);
  const s = secenekKur(r, tlYaz(c), [tlYaz(c + 1000), tlYaz(Math.max(100, c - 1000)), tlYaz(ver + tut), tlYaz(c + 100), tlYaz(Math.max(100, c - 100))].filter(function (x) { return x !== tlYaz(c); }));
  return { q: ad + ' fiyatı ' + (tut / 100) + ' TL olan ' + NES + ' aldı ve kasaya ' + (ver / 100) + ' TL verdi. Kaç TL para üstü almalıdır?', opts: s.opts, ans: s.ans, kanit: { ver: ver, tut: tut }, why: 'Para üstünü bulmak için verilen paradan fiyatı çıkarırız: ' + (ver / 100) + ' − ' + (tut / 100) + ' = ' + (c / 100) + ' TL.' };
});
function prEnAzSay(k) { let n = 0; [20000, 10000, 5000, 2000, 1000, 500].forEach(function (b) { while (k >= b) { k -= b; n++; } }); return n; }
turEkle('prEnAz', 'MAT.3.1.16', function (r) {
  const tutar = r.int(3, 39) * 500, n = prEnAzSay(tutar), l = []; let k = tutar; [20000, 10000, 5000, 2000, 1000, 500].forEach(function (b) { while (k >= b) { k -= b; l.push(b); } });
  const s = sayiSecenek(r, n, [n + 1, n - 1, n + 2, tutar / 500, n + 3].filter(function (x) { return x > 0; }), 1, 60);
  return { q: (tutar / 100) + ' TL en az kaç kâğıt parayla ödenebilir? (Kâğıt paralar: 5, 10, 20, 50, 100 ve 200 TL)', opts: s.opts, ans: s.ans, kanit: { tutar: tutar }, why: 'En az sayıda para için önce en büyük paraları kullanırız: ' + prIfade(l) + ' = ' + (tutar / 100) + ' TL. Toplam ' + n + ' kâğıt para.' };
});
turEkle('prKim', 'MAT.3.1.16', function (r) {
  const ad = r.shuffle(KY_AD).slice(0, 2); let a, b, g = 0; do { a = prSec(r, r.int(2, 4), 20000, false); b = prSec(r, r.int(2, 4), 20000, false); } while (prTopla(a) === prTopla(b) && g++ < 50);
  const ta = prTopla(a), tb = prTopla(b), f = Math.abs(ta - tb), cok = ta > tb ? 0 : 1, d = ad[cok] + ', ' + (f / 100) + ' TL fazla';
  const s = secenekKur(r, d, [ad[1 - cok] + ', ' + (f / 100) + ' TL fazla', ad[cok] + ', ' + ((f + 1000) / 100) + ' TL fazla', ad[1 - cok] + ', ' + ((f + 500) / 100) + ' TL fazla', 'İkisinin parası eşit']);
  return { q: ad[0] + ' kumbarasında ' + prIfade(a) + ', ' + ad[1] + ' kumbarasında ' + prIfade(b) + ' biriktirdi. Kimin parası daha fazladır ve ne kadar fazladır?', opts: s.opts, ans: s.ans, uzun: true, kanit: { a: a, b: b }, why: ad[0] + ': ' + (ta / 100) + ' TL. ' + ad[1] + ': ' + (tb / 100) + ' TL. Fark: ' + (Math.max(ta, tb) / 100) + ' − ' + (Math.min(ta, tb) / 100) + ' = ' + (f / 100) + ' TL.' };
});
konu({ id: 'm3-2-9', sinif: 3, ders: 'mat', birim: 1, ad: 'Paralarımız', cikti: 'MAT.3.1.16',
  bolumler: ['Madenî ve kâğıt paralar', 'Paraları birbirine çevirelim', 'Alışveriş ve para üstü'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Madenî paralar'), p = PR_MADENI.map(function (k, i) { return sPara(S, 110 + i * 105, 140, k, 1.6); }), et = PR_MADENI.map(function (k, i) { return S.e(110 + i * 105, 212, function (n) { yazi(n, 0, 0, paraAd(k), 18, '#22305A'); }); });
      S.adim('Merhaba! Bugün paralarımızı tanıyoruz. Paramızın adı Türk lirasıdır; kısaca TL yazılır. Liranın küçüğü kuruştur.', 'Merhaba! Paramızın adı Türk lirası (TL). Liranın küçüğü kuruştur.', function () { gir(bs); });
      S.adim('Madenî paralarımız: beş kuruş, on kuruş, yirmi beş kuruş, elli kuruş ve bir lira.', 'Madenî paralar: 5 kuruş, 10 kuruş, 25 kuruş, 50 kuruş ve 1 TL.', function () { p.forEach(function (e, i) { gir(e, 500, i * 450); gir(et[i], 400, i * 450 + 200); }); });
      seritAdimi(S, ['Yüz kuruş bir lira eder.', '100 kuruş = 1 TL']);
    } },
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Kâğıt paralar'), yer = [[150, 112], [320, 112], [490, 112], [150, 200], [320, 200], [490, 200]], p = PR_KAGIT.map(function (k, i) { return sPara(S, yer[i][0], yer[i][1], k, 1.4); });
      S.adim('Kâğıt paralarımız da var: beş, on, yirmi lira.', 'Kâğıt paralar: 5, 10 ve 20 TL.', function () { gir(bs); p.slice(0, 3).forEach(function (e, i) { gir(e, 500, i * 450); }); });
      S.adim('Elli, yüz ve iki yüz lira.', '50, 100 ve 200 TL.', function () { p.slice(3).forEach(function (e, i) { gir(e, 500, i * 450); }); });
      seritAdimi(S, ['En büyük kâğıt paramız iki yüz liradır.', '5 · 10 · 20 · 50 · 100 · 200 TL']);
    } },
    sYazi(1, 'Kuruşlar lirayı oluşturur', [
      ['Yüz kuruş bir lira eder. Bunu farklı paralarla yapabiliriz.', '100 kuruş = 1 TL', { boy: 34 }],
      ['İki tane elli kuruş bir lira eder.', '2 tane 50 kuruş = 100 kuruş = 1 TL', { kutu: 'mavi' }],
      ['Dört tane yirmi beş kuruş bir lira eder.', '4 tane 25 kuruş = 100 kuruş = 1 TL', { kutu: 'turuncu' }],
      ['On tane on kuruş bir lira eder.', '10 tane 10 kuruş = 1 TL', { kutu: 'yesil' }]
    ]),
    sYazi(1, 'Aynı değer, farklı paralar', [
      ['Aynı tutarı farklı paralarla ödeyebiliriz. Yirmi lirayı düşünelim.', '20 TL', { boy: 36 }],
      ['İki tane on lira yirmi lira eder.', '10 TL + 10 TL = 20 TL', { kutu: 'mavi' }],
      ['Dört tane beş lira da yirmi lira eder.', '5 TL + 5 TL + 5 TL + 5 TL = 20 TL', { kutu: 'turuncu' }],
      ['Bir on lira ve iki beş lira da yirmi lira eder.', '10 TL + 5 TL + 5 TL = 20 TL', { kutu: 'yesil' }]
    ], ['Paraları değerlerine göre birbirine çevirebiliriz.', 'Aynı tutar, farklı paralar']),
    sYazi(2, 'Alışveriş ve para üstü', [
      ['Bir kitap otuz beş lira. Kasaya elli lira verdik.', 'Fiyat: 35 TL · Verilen: 50 TL', { kutu: 'mavi' }],
      ['Para üstünü bulmak için verdiğimiz paradan fiyatı çıkarırız.', 'Para üstü = verilen para − fiyat', { kutu: 'sari' }],
      ['Elli eksi otuz beş, on beş lira. Para üstümüz on beş lira.', '50 − 35 = 15 TL', { boy: 34 }],
      ['On beş lira: bir on lira ve bir beş lira.', '15 TL = 10 TL + 5 TL', { kutu: 'yesil' }]
    ], ['Para üstünü sayarak kontrol etmeyi unutma.', 'Para üstünü kontrol et']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Yüz kuruş bir lira eder.', '100 kuruş = 1 TL', 'Yüz kuruş bir lira eder.'],
      ['Madenî paralar: beş, on, yirmi beş, elli kuruş ve bir lira.', 'Madenî paralar: 5, 10, 25, 50 kuruş ve 1 TL'],
      ['Kâğıt paralar: beş, on, yirmi, elli, yüz ve iki yüz lira.', 'Kâğıt paralar: 5, 10, 20, 50, 100, 200 TL'],
      ['Para üstü, verilen paradan fiyat çıkarılarak bulunur.', 'Para üstü = verilen para − fiyat']
    ])
  ],
  dene: DeneSayi(function (r) {
    const tur = function (n, y) { const l = prSec(r, n, 20000, false), c = prTopla(l) / 100; return { yonerge: y, gorsel: paraSvg(l), soru: 'Toplam kaç TL?', cevap: c, birim: 'TL', ipucu: 'Önce en büyük parayı al, sonra ötekileri sırayla ekle: ' + l.map(function (k) { return k / 100; }).join(', ') + '.', tebrik: 'Doğru! ' + prIfade(l) + ' = ' + c + ' TL.' }; };
    const ver = r.pick([5000, 10000]), tut = r.int(ver / 200 + 1, ver / 100 - 2) * 100;
    return [tur(3, 'Resimdeki paraları topla ve sonucu tuşlarla yaz.'), tur(4, 'Bu kez dört para var. Büyükten küçüğe topla.'), tur(5, 'Beş para. Acele etme, sırayla ekle.'),
      { yonerge: 'Şimdi para üstü hesaplayalım.', soru: 'Fiyat ' + (tut / 100) + ' TL. Kasaya ' + (ver / 100) + ' TL verdin. Para üstü kaç TL?', cevap: (ver - tut) / 100, birim: 'TL', ipucu: 'Verdiğin paradan fiyatı çıkar: ' + (ver / 100) + ' − ' + (tut / 100) + '.', tebrik: 'Harika! ' + (ver / 100) + ' − ' + (tut / 100) + ' = ' + ((ver - tut) / 100) + ' TL.' }];
  }),
  turler: ['prToplam', 'prBozuk', 'prEs', 'prUstu', 'prEnAz', 'prKim'],
  bolumTur: [['prToplam'], ['prBozuk', 'prEs', 'prEnAz'], ['prUstu', 'prKim']]
});
