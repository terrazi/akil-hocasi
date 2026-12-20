/* ===== 3. sınıf Matematik · 2. Tema — zaman =====
   MAT.3.1.12 Saati okuma · MAT.3.1.13 Zaman ölçme birimleri · MAT.3.1.14 Olayların süresini tahmin etme */

/* Saat sahnesi: akrepli saat, ibreler adım adım döner; sağda okunuş ve (istenirse) dijital gösterim.
   bas: [saat, dakika] başlangıç. adimlar: [{say, alt?, h?, m?, oku?, kutu?, dij?}] ; o.romen: Romen rakamlı kadran */
function sSaat(b, baslik, bas, adimlar, serit, o) {
  return { b: b, kur: function (S) {
    o = o || {}; const bs = sBaslik(S, baslik), cx = 180, cy = 186, R = 100, aci = function (h, m) { return [(h * 60 + m) * 0.5, (h * 60 + m) * 6]; };
    const yuz = S.e(cx, cy, function (n) { n.innerHTML = saatYuzIc(0, 0, R, o.romen); });
    const akrep = S.e(cx, cy, function (n) { svgEl('path', { d: 'M0 9L0 ' + (-R * 0.5), stroke: '#E0392B', 'stroke-width': R / 11, 'stroke-linecap': 'round' }, n); });
    const yel = S.e(cx, cy, function (n) { svgEl('path', { d: 'M0 12L0 ' + (-R * 0.8), stroke: '#2F7BFF', 'stroke-width': R / 17, 'stroke-linecap': 'round' }, n); });
    const gobek = S.e(cx, cy, function (n) { svgEl('circle', { cx: 0, cy: 0, r: R / 14, fill: '#22305A' }, n); });
    const a0 = aci(bas[0], bas[1]); akrep.a = a0[0]; yel.a = a0[1]; ciz(akrep); ciz(yel);
    let oncekiEt = null, oncekiDj = null;
    const dijVar = adimlar.some(function (a) { return a.dij; });   /* dijital gösterge hiç görünüyorsa okunuş kutusu hep altında durur */
    adimlar.forEach(function (ad, i) {
      const et = ad.oku ? S.e(468, dijVar ? 236 : 186, function (n) { kutuCiz(n, 0, 0, 262, 58, ad.kutu || 'sari', ad.oku, 21, 2); }) : null;
      const dj = ad.dij ? S.e(468, 136, function (n) { n.innerHTML = dijitalIc(0, 0, ad.dij[0], ad.dij[1], 196); }) : null, eskiEt = oncekiEt, eskiDj = oncekiDj;
      if (et) oncekiEt = et; if (dj) oncekiDj = dj;
      S.adim(ad.say, ad.alt, function () {
        if (i === 0) { gir(bs); gir(yuz); gir(akrep, 500, 200); gir(yel, 500, 200); gir(gobek, 500, 200); }
        if (ad.h !== undefined) { const a = aci(ad.h, ad.m); don(akrep, a[0], 1500, i === 0 ? 700 : 0); don(yel, a[1], 1500, i === 0 ? 700 : 0); }
        if (et && eskiEt) cik(eskiEt, 300); if (dj && eskiDj) cik(eskiDj, 300);
        if (et) gir(et, 600, eskiEt ? 300 : 0); if (dj) gir(dj, 600, eskiDj ? 300 : 0);
      });
    });
    seritAdimi(S, serit);
  } };
}

/* ================= MAT.3.1.12 Saati okuma ================= */
const SA_DK = [0, 15, 30, 45];
function saSec(r) { return [r.int(1, 12), r.pick(SA_DK)]; }
function saEkle(h, m, dk) { const t = ((h % 12) * 60 + m + dk + 720) % 720; return [Math.floor(t / 60) || 12, t % 60]; }
function saDij(h, m) { return iki(h) + ':' + iki(m); }
turEkle('saOku', 'MAT.3.1.12', function (r) {
  const v = saSec(r), d = saatOku(v[0], v[1]), yan = [saatOku(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 1) % 4]), saatOku(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 2) % 4]), saatOku(v[0] % 12 + 1, v[1]), saatOku(v[0] === 1 ? 12 : v[0] - 1, v[1]), saatOku(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 3) % 4])].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, yan);
  return { q: 'Saat kaçı gösteriyor?', svg: saatSvg(v[0], v[1]), gk: 'a' + v.join('.'), opts: s.opts, ans: s.ans, uzun: false, kanit: { h: v[0], m: v[1] },
    why: 'Yelkovan ' + [12, 3, 6, 9][SA_DK.indexOf(v[1])] + ' sayısının üzerinde: ' + ['tam saat', 'çeyrek geçiyor', 'buçuk', 'çeyrek var'][SA_DK.indexOf(v[1])] + '. Akrebe de bakınca: ' + d.toLocaleLowerCase('tr').replace(/^saat /, 'saat ') + '.' };
});
turEkle('saDijital', 'MAT.3.1.12', function (r) {
  const v = saSec(r), d = saDij(v[0], v[1]), yb = [12, 3, 6, 9][SA_DK.indexOf(v[1])], yan = [saDij(v[0], yb === 12 ? 12 : yb), saDij(v[0] % 12 + 1, v[1]), saDij(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 2) % 4]), saDij(v[0] === 1 ? 12 : v[0] - 1, v[1])].filter(function (x) { return x !== d; });
  const s = secenekKur(r, d, yan);
  return { q: 'Akrepli saatin gösterdiği zaman dijital saatte nasıl görünür?', svg: saatSvg(v[0], v[1]), gk: 'd' + v.join('.'), opts: s.opts, ans: s.ans, kanit: { h: v[0], m: v[1] },
    why: 'Akrep saati, yelkovan dakikayı gösterir. Yelkovan ' + yb + ' sayısının üzerindeyken ' + v[1] + ' dakika geçmiştir: ' + d + '.' };
});
turEkle('saIbre', 'MAT.3.1.12', function (r) {
  const v = saSec(r), c = [12, 3, 6, 9][SA_DK.indexOf(v[1])], hepsi = r.shuffle([12, 3, 6, 9]);
  return { q: 'Dijital saat ' + saDij(v[0], v[1]) + ' gösteriyor. Akrepli saatte yelkovan hangi sayının üzerinde olur?', opts: hepsi.map(String), ans: hepsi.indexOf(c), kanit: { h: v[0], m: v[1] },
    why: 'Yelkovan dakikayı gösterir: 00 dakikada 12, 15 dakikada 3, 30 dakikada 6, 45 dakikada 9 sayısının üzerindedir. ' + iki(v[1]) + ' dakika için ' + c + '.' };
});
turEkle('saDijOku', 'MAT.3.1.12', function (r) {
  const v = saSec(r), d = saatOku(v[0], v[1]), yan = [saatOku(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 1) % 4]), saatOku(v[0] % 12 + 1, v[1]), saatOku(v[0], SA_DK[(SA_DK.indexOf(v[1]) + 3) % 4]), saatOku(v[0] === 1 ? 12 : v[0] - 1, v[1])].filter(function (x) { return x !== d; }), s = secenekKur(r, d, yan);
  return { q: 'Dijital saatin gösterdiği zaman nasıl okunur?', svg: dijitalSvg(v[0], v[1]), gk: 'j' + v.join('.'), opts: s.opts, ans: s.ans, uzun: false, kanit: { h: v[0], m: v[1] },
    why: 'İki noktanın solu saati (' + v[0] + '), sağı dakikayı (' + iki(v[1]) + ') gösterir. ' + (v[1] === 45 ? '45 dakika, bir sonraki saate çeyrek kaldığını gösterir: ' : v[1] === 30 ? '30 dakika yarım saattir: ' : v[1] === 15 ? '15 dakika çeyrek saattir: ' : '00 dakika tam saattir: ') + d.toLocaleLowerCase('tr') + '.' };
});
turEkle('saSonra', 'MAT.3.1.12', function (r) {
  const v = saSec(r), e = r.pick([[15, 'Çeyrek saat'], [30, 'Yarım saat'], [60, 'Bir saat'], [45, 'Üç çeyrek saat']]), y = saEkle(v[0], v[1], e[0]), d = saatOku(y[0], y[1]);
  const yan = [15, 30, 45, 60, -15, -30].filter(function (x) { return x !== e[0]; }).map(function (x) { const t = saEkle(v[0], v[1], x); return saatOku(t[0], t[1]); }).filter(function (x) { return x !== d; }), s = secenekKur(r, d, yan);
  return { q: 'Saat şu anda ' + saDij(v[0], v[1]) + '. ' + e[1] + ' sonra saat kaçı gösterir?', opts: s.opts, ans: s.ans, uzun: false, kanit: { h: v[0], m: v[1], ek: e[0] },
    why: e[1] + ' ' + e[0] + ' dakikadır. ' + saDij(v[0], v[1]) + ' üzerine ' + e[0] + ' dakika eklenince ' + saDij(y[0], y[1]) + ' olur: ' + d.toLocaleLowerCase('tr') + '.' };
});
turEkle('saAkrep', 'MAT.3.1.12', function (r) {
  const h = r.int(1, 12), bucuk = r() < 0.6, s1 = h % 12 + 1, o1 = h === 1 ? 12 : h - 1;
  const A = 'Tam ' + h + ' sayısının üzerinde', B = h + ' ile ' + s1 + ' sayılarının tam ortasında', C = 'Tam ' + s1 + ' sayısının üzerinde', E = o1 + ' ile ' + h + ' sayılarının tam ortasında', opts = r.shuffle([A, B, C, E]);
  return { q: 'Dijital saat ' + saDij(h, bucuk ? 30 : 0) + ' gösteriyor. Akrepli saatte akrep nerede olur?', opts: opts, ans: opts.indexOf(bucuk ? B : A), uzun: true, kanit: { h: h, m: bucuk ? 30 : 0 },
    why: bucuk ? 'Buçukta yarım saat geçmiştir; akrep de yolun yarısını gitmiştir: ' + h + ' ile ' + s1 + ' sayılarının tam ortasındadır.' : 'Tam saatte yelkovan 12 sayısının, akrep ise saati gösteren ' + h + ' sayısının tam üzerindedir.' };
});
konu({ id: 'm3-2-4', sinif: 3, ders: 'mat', birim: 1, ad: 'Saati okuyalım', cikti: 'MAT.3.1.12',
  bolumler: ['Akrep, yelkovan ve tam saatler', 'Buçuk ve çeyrek', 'Dijital saat'],
  sahneler: [
    sSaat(0, 'Akrep ve yelkovan', [3, 0], [
      { say: 'Merhaba! Bugün saati okumayı öğreniyoruz. Saatin üzerinde birden on ikiye kadar sayılar ve iki ibre vardır.', alt: 'Merhaba! Saatin üzerinde 1\'den 12\'ye kadar sayılar ve iki ibre vardır.' },
      { say: 'Kısa ve kalın olan kırmızı ibreye akrep denir. Akrep saati gösterir.', oku: 'Akrep (kısa ibre): saati gösterir', kutu: 'pembe' },
      { say: 'Uzun ve ince olan mavi ibreye yelkovan denir. Yelkovan dakikayı gösterir.', oku: 'Yelkovan (uzun ibre): dakikayı gösterir', kutu: 'mavi' },
      { say: 'Yelkovan on ikinin üzerindeyse tam saattir. Akrep üçü gösteriyor: saat üç.', alt: 'Yelkovan 12\'nin üzerindeyse tam saattir. Akrep 3\'ü gösteriyor: saat üç.', oku: 'Saat üç', kutu: 'sari' }
    ], ['Önce yelkovana, sonra akrebe bakarız.', 'Akrep: saat · Yelkovan: dakika']),
    sSaat(0, 'Tam saatler', [3, 0], [
      { say: 'Saat üç. Şimdi yelkovanı bir tam tur döndürelim.', alt: 'Saat üç. Yelkovanı bir tam tur döndürelim.', oku: 'Saat üç' },
      { say: 'Yelkovan bir tam tur atınca bir saat geçer. Akrep bir sonraki sayıya gelir: saat dört.', alt: 'Yelkovan bir tam tur atınca bir saat geçer: saat dört.', h: 4, m: 0, oku: 'Saat dört' },
      { say: 'Üç saat daha geçsin. Akrep yediyi gösteriyor: saat yedi.', alt: 'Üç saat sonra akrep 7\'yi gösterir: saat yedi.', h: 7, m: 0, oku: 'Saat yedi' }
    ], ['Tam saatlerde yelkovan hep on ikinin üzerindedir.', 'Tam saat: yelkovan 12\'de']),
    sSaat(1, 'Buçuk', [3, 0], [
      { say: 'Saat üçten başlayalım. Yelkovanı yarım tur döndürüyorum.', alt: 'Saat üçten başlayıp yelkovanı yarım tur döndürelim.', oku: 'Saat üç' },
      { say: 'Yelkovan altıya geldi. Yarım saat, yani otuz dakika geçti. Akrep üç ile dördün tam ortasında: saat üç buçuk.', alt: 'Yelkovan 6\'da: yarım saat (30 dakika) geçti. Akrep 3 ile 4\'ün ortasında: üç buçuk.', h: 3, m: 30, oku: 'Üç buçuk' },
      { say: 'Bir örnek daha: yelkovan altıda, akrep sekiz ile dokuzun ortasında. Saat sekiz buçuk.', alt: 'Yelkovan 6\'da, akrep 8 ile 9\'un ortasında: sekiz buçuk.', h: 8, m: 30, oku: 'Sekiz buçuk' }
    ], ['Buçukta yelkovan altının üzerindedir.', 'Buçuk: yelkovan 6\'da']),
    sSaat(1, 'Çeyrek geçe', [5, 0], [
      { say: 'Saat beş. Yelkovanı çeyrek tur döndürelim.', alt: 'Saat beş. Yelkovanı çeyrek tur döndürelim.', oku: 'Saat beş' },
      { say: 'Yelkovan üçe geldi. Çeyrek saat, yani on beş dakika geçti. Saat beşi çeyrek geçiyor.', alt: 'Yelkovan 3\'te: çeyrek saat (15 dakika) geçti. Saat beşi çeyrek geçiyor.', h: 5, m: 15, oku: 'Beşi çeyrek geçiyor' },
      { say: 'Akrep onu biraz geçmiş, yelkovan üçte: saat onu çeyrek geçiyor.', alt: 'Akrep 10\'u biraz geçmiş, yelkovan 3\'te: onu çeyrek geçiyor.', h: 10, m: 15, oku: 'Onu çeyrek geçiyor' }
    ], ['Yelkovan üçteyse saat çeyrek geçiyordur.', 'Çeyrek geçe: yelkovan 3\'te']),
    sSaat(1, 'Çeyrek kala', [5, 15], [
      { say: 'Yelkovan dönmeye devam ediyor.', oku: 'Beşi çeyrek geçiyor' },
      { say: 'Yelkovan dokuza geldi. Tam saate çeyrek saat kaldı. Akrep altıya yaklaştı: saat altıya çeyrek var.', alt: 'Yelkovan 9\'da: tam saate çeyrek kaldı. Akrep 6\'ya yaklaştı: altıya çeyrek var.', h: 5, m: 45, oku: 'Altıya çeyrek var' },
      { say: 'Çeyrek saat daha geçince yelkovan on ikiye gelir: saat altı.', alt: 'Çeyrek saat sonra yelkovan 12\'ye gelir: saat altı.', h: 6, m: 0, oku: 'Saat altı' }
    ], ['Yelkovan dokuzdaysa bir sonraki saate çeyrek vardır.', 'Çeyrek kala: yelkovan 9\'da']),
    sSaat(2, 'Dijital saat', [3, 0], [
      { say: 'Dijital saatlerde ibre yoktur; zaman sayılarla yazılır. İki noktanın solu saati, sağı dakikayı gösterir. Saat üç.', alt: 'Dijital saatte iki noktanın solu saati, sağı dakikayı gösterir. Saat üç.', oku: 'Saat üç', dij: [3, 0] },
      { say: 'On beş dakika geçti: üçü çeyrek geçiyor.', alt: '15 dakika geçti: üçü çeyrek geçiyor.', h: 3, m: 15, oku: 'Üçü çeyrek geçiyor', dij: [3, 15] },
      { say: 'Otuz dakika geçti: üç buçuk.', alt: '30 dakika geçti: üç buçuk.', h: 3, m: 30, oku: 'Üç buçuk', dij: [3, 30] },
      { say: 'Kırk beş dakika geçti: dörde çeyrek var.', alt: '45 dakika geçti: dörde çeyrek var.', h: 3, m: 45, oku: 'Dörde çeyrek var', dij: [3, 45] }
    ], ['On beş dakika çeyrek, otuz dakika yarım saattir.', '15 dk = çeyrek · 30 dk = yarım saat']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Akrep saati, yelkovan dakikayı gösterir.', 'Akrep (kısa) saati, yelkovan (uzun) dakikayı gösterir.', 'Akrep saati, yelkovan dakikayı gösterir.'],
      ['Yelkovan on ikideyse tam saat, altıdaysa buçuktur.', 'Yelkovan 12\'de: tam saat · 6\'da: buçuk'],
      ['Yelkovan üçteyse çeyrek geçiyor, dokuzdaysa çeyrek vardır.', 'Yelkovan 3\'te: çeyrek geçiyor · 9\'da: çeyrek var'],
      ['Dijital saatte önce saat, sonra dakika yazar.', 'Dijital saat: saat : dakika']
    ])
  ],
  dene: DeneSecim(function (r) {
    const hs = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    return SA_DK.map(function (m, i) {
      const h = hs[i], d = saatOku(h, m), s = secenekKur(r, d, [saatOku(h, SA_DK[(i + 1) % 4]), saatOku(h % 12 + 1, m), saatOku(h, SA_DK[(i + 3) % 4])].filter(function (x) { return x !== d; }));
      return { yonerge: i === 0 ? 'Saate bak. Önce yelkovanın hangi sayıda olduğunu, sonra akrebin nereyi gösterdiğini bul ve okunuşunu seç.' : 'Sıradaki saat. Önce yelkovan, sonra akrep.', gorsel: saatSvg(h, m), soru: 'Saat kaçı gösteriyor?', secenekler: s.opts, dogru: s.ans,
        ipucu: 'Yelkovan (uzun mavi ibre) ' + [12, 3, 6, 9][i] + ' sayısının üzerinde. Bu ' + ['tam saat', 'çeyrek geçe', 'buçuk', 'çeyrek kala'][i] + ' demektir. Şimdi akrebe bak.', tebrik: 'Doğru! Yelkovan ' + [12, 3, 6, 9][i] + ' sayısında: ' + d.toLocaleLowerCase('tr') + '.' };
    });
  }),
  turler: ['saOku', 'saDijital', 'saIbre', 'saDijOku', 'saSonra', 'saAkrep'],
  bolumTur: [['saIbre', 'saAkrep'], ['saOku', 'saSonra'], ['saDijital', 'saDijOku']]
});

/* ================= MAT.3.1.13 Zaman ölçme birimleri ================= */
const ZB_CARP = [['saat', 'dakika', 60, 5], ['dakika', 'saniye', 60, 5], ['gün', 'saat', 24, 4], ['hafta', 'gün', 7, 9], ['yıl', 'ay', 12, 6]];
turEkle('zbDonustur', 'MAT.3.1.13', function (r) {
  const v = r.pick(ZB_CARP), n = r.int(1, v[3]), ters = r() < 0.4 && n > 1, c = ters ? n : n * v[2], s = sayiSecenek(r, c, ters ? [n + 1, n - 1, n * 2, n + 2] : [n * v[2] + v[2], n * v[2] - v[2], n + v[2], n * 10, n * 100], 1, 1000);
  return { q: ters ? (n * v[2]) + ' ' + v[1] + ' kaç ' + v[0] + ' eder?' : n + ' ' + v[0] + ' kaç ' + v[1] + ' eder?', opts: s.opts, ans: s.ans, kanit: { n: n, k: v[2], ters: ters, b: v[0] },
    why: '1 ' + v[0] + ' ' + v[2] + ' ' + v[1] + ' eder. ' + (ters ? (n * v[2]) + ' ' + v[1] + ' içinde ' + n + ' tane ' + v[2] + ' vardır: ' + n + ' ' + v[0] + '.' : n + ' ' + v[0] + ' için ' + v[2] + ' sayısını ' + n + ' kez toplarız: ' + c + ' ' + v[1] + '.') };
});
turEkle('zbKesir', 'MAT.3.1.13', function (r) {
  const v = r.pick([['Yarım saat', 30, 'dakika', '1 saat 60 dakikadır; yarısı 30 dakika eder.'], ['Çeyrek saat', 15, 'dakika', '1 saat 60 dakikadır; dört eş parçasından biri 15 dakika eder.'], ['Bir buçuk saat', 90, 'dakika', '1 saat 60 dakika, yarım saat 30 dakikadır: 60 + 30 = 90 dakika.'], ['Yarım dakika', 30, 'saniye', '1 dakika 60 saniyedir; yarısı 30 saniye eder.'], ['Yarım gün', 12, 'saat', '1 gün 24 saattir; yarısı 12 saat eder.'], ['Yarım yıl', 6, 'ay', '1 yıl 12 aydır; yarısı 6 ay eder.'], ['İki buçuk saat', 150, 'dakika', '2 saat 120 dakika, yarım saat 30 dakikadır: 120 + 30 = 150 dakika.'], ['Üç çeyrek saat', 45, 'dakika', 'Çeyrek saat 15 dakikadır; üç çeyrek 15 + 15 + 15 = 45 dakika eder.'], ['Bir saat çeyrek', 75, 'dakika', '1 saat 60 dakika, çeyrek saat 15 dakikadır: 60 + 15 = 75 dakika.']]);
  const s = sayiSecenek(r, v[1], [v[1] * 2, v[1] / 2, v[1] + 15, v[1] - 15, v[1] + 10, 50, 25], 1, 400);
  return { q: v[0] + ' kaç ' + v[2] + ' eder?', opts: s.opts, ans: s.ans, why: v[3], kanit: { ad: v[0] } };
});
turEkle('zbYirmiDort', 'MAT.3.1.13', function (r) {
  const h = r.int(1, 11), m = r.pick([0, 0, 30]);
  if (r() < 0.5) { const s = sayiSecenek(r, h, [h + 2, h - 2, h + 1, h - 1, h + 12 > 12 ? 12 : h], 1, 12); return { q: 'Dijital saat ' + saDij(h + 12, m) + ' gösteriyor. Bu, öğleden sonra saat kaç' + (m ? ' buçuk' : '') + ' demektir?', opts: s.opts, ans: s.ans, kanit: { h: h, m: m, yon: 0 }, why: 'Öğleden sonraki saatleri bulmak için 12 çıkarırız: ' + (h + 12) + ' − 12 = ' + h + '.' }; }
  const d = saDij(h + 12, m), s = secenekKur(r, d, [saDij(h, m), saDij(h + 10, m), saDij(Math.min(23, h + 13), m), saDij(h + 11, m)].filter(function (x) { return x !== d; }));
  return { q: 'Öğleden sonra saat ' + h + (m ? ' buçuk' : '') + ', 24 saatlik gösterimle nasıl yazılır?', opts: s.opts, ans: s.ans, kanit: { h: h, m: m, yon: 1 }, why: 'Öğleden sonraki saatlere 12 ekleriz: ' + h + ' + 12 = ' + (h + 12) + '. Yazılışı ' + d + ' olur.' };
});
turEkle('zbRomen', 'MAT.3.1.13', function (r) {
  const n = r.int(1, 12), baska = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(function (x) { return x !== n; }));
  if (r() < 0.5) { const s = secenekKur(r, n, baska); return { q: 'Bir saatin kadranında Romen rakamıyla ' + ROMEN[n] + ' yazıyor. Bu hangi sayıdır?', opts: s.opts, ans: s.ans, kanit: { n: n, yon: 0 }, why: 'Romen rakamlarında I bir, V beş, X on demektir. Küçük olan solda ise çıkarılır, sağda ise eklenir: ' + ROMEN[n] + ' = ' + n + '.' }; }
  const s = secenekKur(r, ROMEN[n], baska.map(function (x) { return ROMEN[x]; }));
  return { q: n + ' sayısı Romen rakamıyla nasıl yazılır?', opts: s.opts, ans: s.ans, kanit: { n: n, yon: 1 }, why: 'Romen rakamlarında I bir, V beş, X on demektir. ' + n + ' sayısı ' + ROMEN[n] + ' biçiminde yazılır.' };
});
turEkle('zbTakvim', 'MAT.3.1.13', function (r) {
  const v = r.pick([['Bir yılda kaç ay vardır?', 12, [10, 30, 52, 7]], ['Bir yılda kaç hafta vardır?', 52, [12, 48, 30, 365]], ['Bir yılda kaç gün vardır?', 365, [300, 360, 52, 356]], ['Bir haftada kaç gün vardır?', 7, [5, 6, 10, 12]], ['Bir günde kaç saat vardır?', 24, [12, 60, 30, 10]], ['Bir saatte kaç dakika vardır?', 60, [100, 30, 24, 12]], ['Bir dakikada kaç saniye vardır?', 60, [100, 30, 24, 10]], ['Bir ay yaklaşık kaç gündür?', 30, [7, 12, 52, 20]], ['İki haftada kaç gün vardır?', 14, [7, 10, 12, 20]], ['İki yılda kaç ay vardır?', 24, [12, 20, 22, 104]]]);
  const s = secenekKur(r, v[1], v[2]);
  return { q: v[0], opts: s.opts, ans: s.ans, kanit: { c: v[1] }, why: 'Zaman ölçme birimleri: 1 dakika 60 saniye, 1 saat 60 dakika, 1 gün 24 saat, 1 hafta 7 gün, 1 ay yaklaşık 30 gün, 1 yıl 12 ay (52 hafta, 365 gün). Cevap: ' + v[1] + '.' };
});
function zbSaniye(n, b) { return n * { saniye: 1, dakika: 60, saat: 3600, 'gün': 86400, hafta: 604800 }[b]; }
turEkle('zbSirala', 'MAT.3.1.13', function (r) {
  const uzun = r() < 0.5, aday = r.shuffle([[90, 'saniye'], [2, 'dakika'], [50, 'dakika'], [1, 'saat'], [100, 'dakika'], [2, 'saat'], [30, 'saat'], [1, 'gün'], [3, 'gün'], [1, 'hafta'], [10, 'gün'], [45, 'saniye'], [1, 'dakika'], [20, 'saat'], [5, 'dakika'], [200, 'saniye']]), l = [], gor = {};
  aday.forEach(function (x) { const sn = zbSaniye(x[0], x[1]); if (l.length < 4 && !gor[sn]) { gor[sn] = 1; l.push(x); } });
  let en = 0; l.forEach(function (x, i) { const a = zbSaniye(x[0], x[1]), b2 = zbSaniye(l[en][0], l[en][1]); if (uzun ? a > b2 : a < b2) en = i; });
  return { q: 'Aşağıdaki sürelerden hangisi en ' + (uzun ? 'uzundur' : 'kısadır') + '?', opts: l.map(function (x) { return x[0] + ' ' + x[1]; }), ans: en, kanit: { uzun: uzun },
    why: 'Süreleri aynı birime çevirerek karşılaştırırız (1 dakika 60 saniye, 1 saat 60 dakika, 1 gün 24 saat, 1 hafta 7 gün). En ' + (uzun ? 'uzun' : 'kısa') + ' süre: ' + l[en][0] + ' ' + l[en][1] + '.' };
});
turEkle('zbProblem', 'MAT.3.1.13', function (r) {
  const t = r.int(0, 4); let q, c, why, yan;
  if (t === 0) { const d = r.pick([30, 40]), n = r.int(2, 3), te = r.pick([10, 15, 20]); c = d * n + te * (n - 1); q = 'Bir okulda dersler ' + d + ' dakika, teneffüsler ' + te + ' dakikadır. Art arda ' + n + ' ders ve aralarındaki ' + (n - 1) + ' teneffüs toplam kaç dakika sürer?'; why = n + ' ders: ' + n + ' × ' + d + ' = ' + (d * n) + ' dakika. ' + (n - 1) + ' teneffüs: ' + (te * (n - 1)) + ' dakika. Toplam ' + c + ' dakika.'; yan = [d * n, c + te, c - te, d * n + te * n]; }
  else if (t === 1) { const h = r.int(1, 4), g = r.int(1, 6); c = h * 7 + g; q = 'Bir tatil ' + h + ' hafta ' + g + ' gün sürdü. Tatil kaç gün sürmüştür?'; why = h + ' hafta ' + (h * 7) + ' gündür. ' + (h * 7) + ' + ' + g + ' = ' + c + ' gün.'; yan = [h * 7, h + g, c + 7, c - 1, h * 10 + g]; }
  else if (t === 2) { const s = r.int(1, 3), d = r.pick([10, 15, 20, 25, 35, 40, 45]); c = s * 60 + d; q = 'Bir film ' + s + ' saat ' + d + ' dakika sürüyor. Film kaç dakika sürer?'; why = s + ' saat ' + (s * 60) + ' dakikadır. ' + (s * 60) + ' + ' + d + ' = ' + c + ' dakika.'; yan = [s * 100 + d, s * 60, c + 60, s + d, c - 10]; }
  else if (t === 3) { const g = r.pick([2, 4, 6]), ad = r.pick(KY_AD); c = g / 2; q = ad + ' her gün yarım saat kitap okuyor. ' + ad + ' ' + g + ' günde toplam kaç saat kitap okur?'; why = 'İki yarım saat bir saat eder. ' + g + ' yarım saat ' + c + ' saat eder.'; yan = [g, g * 2, c + 1, g * 30]; }
  else { const y = r.int(1, 4), a = r.int(1, 11); c = y * 12 + a; q = 'Bir bebek ' + y + ' yıl ' + a + ' aylıktır. Bebek kaç aylıktır?'; why = y + ' yıl ' + (y * 12) + ' aydır. ' + (y * 12) + ' + ' + a + ' = ' + c + ' ay.'; yan = [y * 12, y + a, c + 12, y * 10 + a, c - 1]; }
  const s = sayiSecenek(r, c, yan, 1, 1000);
  return { q: q, opts: s.opts, ans: s.ans, why: why, kanit: { t: t } };
});
const ZB_ESLE = [['1 saat', '60 dakika'], ['1 gün', '24 saat'], ['1 hafta', '7 gün'], ['1 yıl', '12 ay'], ['Yarım saat', '30 dakika'], ['Çeyrek saat', '15 dakika'], ['1 dakika', '60 saniye'], ['2 hafta', '14 gün'], ['2 saat', '120 dakika'], ['2 gün', '48 saat'], ['3 hafta', '21 gün'], ['2 yıl', '24 ay'], ['Yarım gün', '12 saat'], ['Yarım yıl', '6 ay'], ['2 dakika', '120 saniye']];
konu({ id: 'm3-2-5', sinif: 3, ders: 'mat', birim: 1, ad: 'Zaman ölçme birimleri', cikti: 'MAT.3.1.13',
  bolumler: ['Saniye, dakika, saat, gün', 'Hafta, ay, yıl', '24 saat ve Romen rakamları'],
  sahneler: [
    sSira(0, 'Küçükten büyüğe', [
      ['Merhaba! Bugün zamanı ölçen birimleri öğreniyoruz. En küçük birimimiz saniye. Bir kez el çırpmak yaklaşık bir saniye sürer.', '👏', 'Saniye', 'Merhaba! En küçük zaman birimimiz saniye: bir el çırpma yaklaşık bir saniye.'],
      ['Altmış saniye bir dakika eder.', '⏱️', 'Dakika: 60 saniye'],
      ['Altmış dakika bir saat eder.', '🕐', 'Saat: 60 dakika'],
      ['Yirmi dört saat bir gün eder.', '🌞', 'Gün: 24 saat']
    ], ['Her birim, bir öncekinin belli sayıda tekrarından oluşur.', '60 sn = 1 dk · 60 dk = 1 saat · 24 saat = 1 gün']),
    sYazi(0, 'Birimleri çevirelim', [
      ['Büyük birimi küçük birime çevirirken tekrarlı toplama yaparız.', null],
      ['İki saat kaç dakika? Altmış, altmış daha: yüz yirmi dakika.', '2 saat = 60 + 60 = 120 dakika', { kutu: 'mavi' }],
      ['Üç dakika kaç saniye? Altmış, altmış, altmış: yüz seksen saniye.', '3 dakika = 60 + 60 + 60 = 180 saniye', { kutu: 'turuncu' }],
      ['İki gün kaç saat? Yirmi dört, yirmi dört daha: kırk sekiz saat.', '2 gün = 24 + 24 = 48 saat', { kutu: 'yesil' }]
    ], ['Yarım saat otuz, çeyrek saat on beş dakikadır.', 'Yarım saat = 30 dk · Çeyrek saat = 15 dk']),
    sSira(1, 'Gün, hafta, ay, yıl', [
      ['Günlerden daha uzun süreleri de ölçeriz. Yedi gün bir hafta eder.', '📅', 'Hafta: 7 gün', 'Yedi gün bir hafta eder.'],
      ['Yaklaşık otuz gün bir ay eder. Bir ayda dört haftadan biraz fazla vardır.', '🌙', 'Ay: yaklaşık 30 gün'],
      ['On iki ay bir yıl eder.', '🌍', 'Yıl: 12 ay']
    ], ['Bir yılda elli iki hafta ve üç yüz altmış beş gün vardır.', '1 yıl = 12 ay = 52 hafta = 365 gün']),
    sYazi(1, 'Takvimde hesap', [
      ['Hafta ve yılı da tekrarlı toplamayla çeviririz.', null],
      ['Üç hafta kaç gün? Yedi, yedi, yedi: yirmi bir gün.', '3 hafta = 7 + 7 + 7 = 21 gün', { kutu: 'mavi' }],
      ['İki yıl kaç ay? On iki, on iki daha: yirmi dört ay.', '2 yıl = 12 + 12 = 24 ay', { kutu: 'turuncu' }],
      ['İki hafta üç gün kaç gün? On dört gün, üç gün daha: on yedi gün.', '2 hafta 3 gün = 14 + 3 = 17 gün', { kutu: 'yesil' }]
    ]),
    sIki(2, 'Bir gün 24 saattir', 'Öğleden önce', 'Öğleden sonra', [
      ['Bir günde akrep kadranın çevresinde iki tur atar. Bu yüzden aynı saat günde iki kez görünür.', null, null, 'Akrep bir günde iki tur atar; aynı saat günde iki kez görünür.'],
      ['Sabah dokuzda dijital saat sıfır dokuz sıfır sıfır gösterir.', 0, 'Sabah 9 → 09:00', 'Sabah dokuz: 09:00'],
      ['Akşam dokuzda ise yirmi bir sıfır sıfır gösterir.', 1, 'Akşam 9 → 21:00', 'Akşam dokuz: 21:00'],
      ['Öğle on ikiden sonra saatler on üç, on dört diye devam eder.', 0, 'Öğle 12 → 12:00', 'Öğleden sonra saatler 13, 14 diye devam eder.'],
      ['Öğleden sonra üç, on beş sıfır sıfır diye yazılır.', 1, 'Öğleden sonra 3 → 15:00', 'Öğleden sonra üç: 15:00']
    ], ['Öğleden sonraki saati bulmak için on iki çıkarırız: on beş eksi on iki, üç.', 'Öğleden sonra: 12 çıkar (15 − 12 = 3)']),
    sSaat(2, 'Romen rakamlı saat', [4, 0], [
      { say: 'Bazı saatlerde sayılar Romen rakamlarıyla yazılır. I bir, V beş, X on demektir.', alt: 'Romen rakamları: I bir, V beş, X on demektir.', oku: 'I = 1 · V = 5 · X = 10', kutu: 'mavi' },
      { say: 'Küçük rakam solda ise çıkarılır: beşten bir önce gelen dört, IV diye yazılır. Akrep dördü gösteriyor.', alt: 'Küçük rakam solda ise çıkarılır: IV dört demektir.', oku: 'IV = 4 (saat dört)', kutu: 'sari' },
      { say: 'Küçük rakam sağda ise eklenir: VI altı, VII yedi, VIII sekiz demektir.', alt: 'Küçük rakam sağda ise eklenir: VI altı, VII yedi, VIII sekiz.', h: 8, m: 0, oku: 'VIII = 8 (saat sekiz)', kutu: 'sari' },
      { say: 'Ondan bir önce gelen dokuz, IX diye yazılır.', alt: 'IX dokuz demektir.', h: 9, m: 0, oku: 'IX = 9 (saat dokuz)', kutu: 'sari' }
    ], ['On bir XI, on iki XII biçiminde yazılır.', 'XI = 11 · XII = 12'], { romen: true }),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Altmış saniye bir dakika, altmış dakika bir saat, yirmi dört saat bir gündür.', '60 saniye = 1 dakika · 60 dakika = 1 saat · 24 saat = 1 gün', 'Altmış saniye bir dakika, altmış dakika bir saat, yirmi dört saat bir gündür.'],
      ['Yedi gün bir hafta, yaklaşık otuz gün bir ay, on iki ay bir yıldır.', '7 gün = 1 hafta · 30 gün ≈ 1 ay · 12 ay = 1 yıl'],
      ['Öğleden sonraki saatler on üçten yirmi dörde kadar yazılabilir.', 'Öğleden sonra: 13:00, 14:00, … 24:00'],
      ['Romen rakamlarında I bir, V beş, X on demektir.', 'Romen rakamları: I = 1, V = 5, X = 10']
    ])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () { const l = [], sol = {}, sag = {}; r.shuffle(ZB_ESLE).forEach(function (c) { if (l.length < 4 && !sol[c[0]] && !sag[c[1]]) { sol[c[0]] = sag[c[1]] = 1; l.push(c); } }); return { yonerge: 'Birbirine eşit süreleri eşleştir. Önce soldaki karta, sonra sağdaki eşine dokun.', ses: 'Birbirine eşit süreleri eşleştir.', ciftler: l, tebrik: 'Harika! Birimleri doğru çevirdin.', neden: function () { return '1 dakika 60 saniye, 1 saat 60 dakika, 1 gün 24 saat, 1 hafta 7 gün, 1 yıl 12 aydır.'; } }; };
    return [tur(), tur(), tur()];
  }),
  turler: ['zbDonustur', 'zbKesir', 'zbYirmiDort', 'zbRomen', 'zbTakvim', 'zbSirala', 'zbProblem'],
  bolumTur: [['zbDonustur', 'zbKesir', 'zbSirala'], ['zbTakvim', 'zbProblem'], ['zbYirmiDort', 'zbRomen']]
});

/* ================= MAT.3.1.14 Olayların süresini tahmin etme ================= */
const ST = {
  saniye: ['Göz kırpmak', 'Bir kez el çırpmak', 'Hapşırmak', 'Kapıyı çalmak', 'Adını söylemek', 'Bir topu yere vurup tutmak', 'Işığı açmak'],
  dakika: ['Diş fırçalamak', 'Duş almak', 'Kahvaltı yapmak', 'Bir teneffüs', 'Bir şarkı dinlemek', 'Yumurta haşlamak', 'Çay demlemek', 'Okul çantasını hazırlamak'],
  saat: ['Gece uykusu', 'Okulda geçen bir gün', 'Uçakla uzak bir şehre gitmek', 'Çamaşırların ipte kuruması', 'Uzun bir otobüs yolculuğu'],
  'gün': ['Yaz tatili', 'Bir fasulye tohumunun filizlenmesi', 'Kırık bir kolun iyileşmesi', 'Bir evin inşa edilmesi', 'Ayın yeniden dolunay olması']
};
const ST_BIRIM = ['saniye', 'dakika', 'saat', 'gün'], ST_AD = { saniye: 'Saniye', dakika: 'Dakika', saat: 'Saat', 'gün': 'Gün' };
turEkle('stBirim', 'MAT.3.1.14', function (r) {
  const b = r.pick(ST_BIRIM), o = r.pick(ST[b]), opts = r.shuffle(['Saniye', 'Dakika', 'Saat', 'Gün']);
  return { q: '"' + o + '" olayının süresini ölçmek için en uygun birim hangisidir?', opts: opts, ans: opts.indexOf(ST_AD[b]), kanit: { b: b, o: o },
    why: o + ' ' + (b === 'saniye' ? 'çok kısa sürer; saniyeyle ölçülür.' : b === 'dakika' ? 'birkaç dakika sürer; dakikayla ölçülür.' : b === 'saat' ? 'saatlerce sürer; saatle ölçülür.' : 'günlerce sürer; gün (ya da hafta, ay) ile ölçülür.') };
});
turEkle('stHangi', 'MAT.3.1.14', function (r) {
  const b = r.pick(ST_BIRIM), d = r.pick(ST[b]), yan = []; ST_BIRIM.forEach(function (x) { if (x !== b) yan.push(r.pick(ST[x])); });
  const s = secenekKur(r, d, yan);
  return { q: 'Aşağıdaki olaylardan hangisinin süresi ' + (b === 'gün' ? 'günlerle' : b === 'saat' ? 'saatlerle' : b === 'dakika' ? 'dakikalarla' : 'saniyelerle') + ' ölçülür?', opts: s.opts, ans: s.ans, uzun: true, kanit: { b: b }, why: d + ' ' + (b === 'saniye' ? 'yalnızca birkaç saniye sürer.' : b === 'dakika' ? 'birkaç dakika sürer.' : b === 'saat' ? 'saatlerce sürer.' : 'günlerce sürer.') + ' Öteki olaylar başka birimlerle ölçülür.' };
});
soruListe('stYaklasik', 'MAT.3.1.14', [
  ['Diş fırçalamak yaklaşık ne kadar sürer?', '2 dakika', ['2 saniye', '2 saat', '2 gün'], 'Dişlerimizi yaklaşık 2 dakika fırçalarız.'],
  ['Göz kırpmak yaklaşık ne kadar sürer?', '1 saniye', ['1 dakika', '1 saat', '10 dakika'], 'Göz kırpmak çok kısa sürer: yaklaşık 1 saniye.'],
  ['Okulda bir ders yaklaşık ne kadar sürer?', '40 dakika', ['40 saniye', '4 saat', '4 dakika'], 'Bir ders yaklaşık 40 dakika sürer.'],
  ['Bir çocuğun gece uykusu yaklaşık ne kadar sürer?', '10 saat', ['10 dakika', '10 saniye', '10 gün'], 'Çocuklar gece yaklaşık 9-10 saat uyur.'],
  ['Bir futbol maçının iki yarısı toplam kaç dakikadır?', '90 dakika', ['9 dakika', '45 dakika', '900 dakika'], 'Bir futbol maçında 45 dakikalık iki yarı vardır: 45 + 45 = 90 dakika.'],
  ['Ellerimizi sabunla yıkamak yaklaşık ne kadar sürer?', '20 saniye', ['20 dakika', '2 saat', '2 saniye'], 'Elleri iyice yıkamak yaklaşık 20 saniye sürer.'],
  ['Bir yumurtayı haşlamak yaklaşık ne kadar sürer?', '10 dakika', ['10 saniye', '10 saat', '1 gün'], 'Yumurta kaynar suda yaklaşık 10 dakikada haşlanır.'],
  ['Hafta sonu tatili ne kadar sürer?', '2 gün', ['2 saat', '2 hafta', '20 dakika'], 'Hafta sonu cumartesi ve pazar günlerinden oluşur: 2 gün.'],
  ['Okuldaki bir teneffüs yaklaşık ne kadar sürer?', '10 dakika', ['10 saniye', '1 saat', '100 dakika'], 'Teneffüsler yaklaşık 10 dakika sürer.'],
  ['Bir bardak suyu içmek yaklaşık ne kadar sürer?', '10 saniye', ['10 dakika', '1 saat', '100 dakika'], 'Bir bardak su birkaç yudumda, yaklaşık 10 saniyede içilir.'],
  ['İstiklal Marşı\'nın ilk iki kıtasını söylemek yaklaşık ne kadar sürer?', '1 dakika', ['1 saniye', '1 saat', '10 saat'], 'İstiklal Marşı\'nın ilk iki kıtası yaklaşık 1 dakikada söylenir.'],
  ['Bir yaz tatili yaklaşık ne kadar sürer?', '3 ay', ['3 gün', '3 saat', '3 hafta'], 'Okulların yaz tatili yaklaşık 3 ay sürer.']
]);
turEkle('stUzun', 'MAT.3.1.14', function (r) {
  const uzun = r() < 0.5, l = ST_BIRIM.map(function (b) { return r.pick(ST[b]); }), d = uzun ? l[3] : l[0], opts = r.shuffle(l);
  return { q: 'Aşağıdaki olaylardan hangisi en ' + (uzun ? 'uzun' : 'kısa') + ' sürer?', opts: opts, ans: opts.indexOf(d), uzun: true, kanit: { uzun: uzun }, why: d + ' ' + (uzun ? 'günlerce sürer; ötekiler saniye, dakika ya da saatlerle ölçülür.' : 'yalnızca birkaç saniye sürer; ötekiler dakika, saat ya da günlerle ölçülür.') };
});
turEkle('stFark', 'MAT.3.1.14', function (r) {
  const ad = r.pick(KY_AD), IS = r.pick([['ödevini', 'Ödev'], ['resmini', 'Resim'], ['yapbozunu', 'Yapboz'], ['kitap okumasını', 'Okuma'], ['odasını toplamayı', 'Toplama']]), th = r.pick([10, 15, 20, 25, 30, 40, 45]), g = th + r.pick([-8, -6, -5, -4, -3, 3, 4, 5, 6, 8, 12]), f = Math.abs(th - g), s = sayiSecenek(r, f, [f + 1, f - 1, f + 5, th + g, f + 10], 1, 200);
  return { q: ad + ' ' + IS[0] + ' ' + th + ' dakikada bitireceğini tahmin etti. ' + IS[1] + ' ' + g + ' dakika sürdü. Tahmin ile ölçülen süre arasındaki fark kaç dakikadır?', opts: s.opts, ans: s.ans, kanit: { th: th, g: g }, why: 'Büyük sayıdan küçük sayıyı çıkarırız: ' + Math.max(th, g) + ' − ' + Math.min(th, g) + ' = ' + f + ' dakika.' };
});
turEkle('stYakin', 'MAT.3.1.14', function (r) {
  const g = r.int(12, 88), yak = Math.round(g / 10) * 10, BIR = r.pick(['dakika', 'saniye']), s = secenekKur(r, yak, [yak - 20, yak + 20, yak + 30, yak - 30, yak + 40].filter(function (x) { return x >= 10 && x <= 130; }));
  return { q: 'Bir etkinlik ' + g + ' ' + BIR + ' sürdü. Aşağıdaki tahminlerden hangisi ölçülen süreye en yakındır?', opts: s.opts.map(function (x) { return x + ' ' + BIR; }), ans: s.ans, kanit: { g: g }, why: g + ' ' + BIR + ' süresine en yakın tahmin ' + yak + ' ' + BIR + ' olur; fark yalnızca ' + Math.abs(g - yak) + ' ' + BIR + '.' };
});
konu({ id: 'm3-2-6', sinif: 3, ders: 'mat', birim: 1, ad: 'Olayların süresini tahmin edelim', cikti: 'MAT.3.1.14',
  bolumler: ['Hangi olay ne kadar sürer?', 'Uygun birimi seçelim', 'Tahmin et, ölç, karşılaştır'],
  sahneler: [
    sResim(0, 'Hangi olay ne kadar sürer?', [
      ['Merhaba! Bugün olayların ne kadar sürdüğünü tahmin etmeyi öğreniyoruz. Göz kırpmak yaklaşık bir saniye sürer.', '👀', 'Göz kırpmak: 1 saniye', 'Merhaba! Göz kırpmak yaklaşık bir saniye sürer.'],
      ['Dişlerimizi fırçalamak yaklaşık iki dakika sürer.', '😁', 'Diş fırçalamak: 2 dakika'],
      ['Okulda bir ders yaklaşık kırk dakika sürer.', '📖', 'Bir ders: 40 dakika'],
      ['Gece uykumuz yaklaşık on saat sürer.', '😴', 'Gece uykusu: 10 saat']
    ], ['Bildiğimiz bu süreler, tahmin yaparken bize yardımcı olur.', 'Bildiğin süreleri ölçü olarak kullan']),
    sKart(1, 'Uygun birimi seçelim', [
      ['Bir olayın süresini söylerken uygun birimi seçeriz. Çok kısa süren işler saniyeyle ölçülür: el çırpmak, hapşırmak gibi.', 'Saniye: el çırpmak, hapşırmak, kapıyı çalmak', 'Çok kısa süren işler saniyeyle ölçülür: el çırpmak, hapşırmak.'],
      ['Biraz daha uzun işler dakikayla ölçülür: kahvaltı yapmak, duş almak gibi.', 'Dakika: kahvaltı yapmak, duş almak, teneffüs'],
      ['Uzun süren işler saatle ölçülür: gece uykusu, uzun bir yolculuk gibi.', 'Saat: gece uykusu, uzun yolculuk, okul günü'],
      ['Çok uzun süren olaylar gün, hafta ya da ayla ölçülür: tatil, bir tohumun filizlenmesi gibi.', 'Gün, hafta, ay: tatil, tohumun filizlenmesi']
    ]),
    sSira(2, 'Tahmin et, ölç, karşılaştır', [
      ['İyi bir tahmin için üç adım izleriz. Önce süreyi tahmin ederiz.', '🤔', 'Tahmin et', 'Önce süreyi tahmin ederiz.'],
      ['Sonra saat ya da kronometreyle süreyi ölçeriz.', '⏱️', 'Ölç'],
      ['En sonunda tahminimizle ölçtüğümüz süreyi karşılaştırırız.', '⚖️', 'Karşılaştır']
    ], ['Tahminle ölçüm arasındaki fark küçükse tahminimiz iyidir.', 'Küçük fark = iyi tahmin']),
    sYazi(2, 'Bir örnek', [
      ['Elif ayakkabılarını bağlamanın otuz saniye süreceğini tahmin etti.', 'Tahmin: 30 saniye', { kutu: 'mavi' }],
      ['Kronometreyle ölçtü: yirmi beş saniye sürdü.', 'Ölçüm: 25 saniye', { kutu: 'turuncu' }],
      ['Aradaki fark otuz eksi yirmi beş, yani beş saniye. Tahmini çok yakın.', 'Fark: 30 − 25 = 5 saniye (yakın tahmin)', { kutu: 'yesil' }]
    ], ['Tahmin ettikçe ve ölçtükçe tahminlerimiz daha iyi olur.', 'Tahmin et, ölç, karşılaştır']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Süreleri saniye, dakika, saat ve gün gibi birimlerle söyleriz.', 'Süre birimleri: saniye, dakika, saat, gün', 'Süreleri saniye, dakika, saat ve gün gibi birimlerle söyleriz.'],
      ['Kısa işler için küçük, uzun işler için büyük birim seçeriz.', 'Kısa iş: küçük birim · Uzun iş: büyük birim'],
      ['Bildiğimiz süreleri ölçü alarak tahmin yaparız.', 'Bildiğin süreleri ölçü al: bir ders 40 dakika'],
      ['Tahmin eder, ölçer ve karşılaştırırız.', 'Tahmin et → ölç → karşılaştır']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () { const l = []; ['saniye', 'dakika', 'saat'].forEach(function (b, i) { r.shuffle(ST[b]).slice(0, 2).forEach(function (o) { l.push({ ad: o, grup: i, neden: o + ' ' + (i === 0 ? 'yalnızca birkaç saniye sürer.' : i === 1 ? 'birkaç dakika sürer.' : 'saatlerce sürer.') }); }); }); return r.shuffle(l); };
    return [
      { yonerge: 'Her olayın süresi hangi birimle ölçülür? Kartların altındaki düğmelerden birini seç.', gruplar: ['Saniye', 'Dakika', 'Saat'], ogeler: tur(), genis: true, tebrik: 'Harika! Kısa işler için saniyeyi, uzun işler için saati seçtin.' },
      { yonerge: 'Bir tur daha. Olayın ne kadar sürdüğünü gözünün önüne getir.', gruplar: ['Saniye', 'Dakika', 'Saat'], ogeler: tur(), genis: true, tebrik: 'Doğru! Uygun birimi seçmeyi öğrendin.' }
    ];
  }),
  turler: ['stBirim', 'stHangi', 'stYaklasik', 'stUzun', 'stFark', 'stYakin'],
  bolumTur: [['stYaklasik', 'stUzun'], ['stBirim', 'stHangi'], ['stFark', 'stYakin']]
});
