/* ===== 3. sınıf Matematik · 4. Tema: Nesnelerin Geometrisi (1) =====
   MAT.3.3.1 cisimler · MAT.3.3.2 şekiller ve köşegen · MAT.3.3.3 şekil çizme · MAT.3.3.4 çevre uzunluğu · MAT.3.3.5 litre */
const CISIM_IN = { kup: 'Küpün', kare: 'Kare prizmanın', dik: 'Dikdörtgen prizmanın', ucgen: 'Üçgen prizmanın', silindir: 'Silindirin', kure: 'Kürenin' };

/* cismi inceleme sahnesi: yüzler, ayrıtlar ve köşeler sırayla vurgulanır (prizmalar için) */
function sCisimIncele(b, baslik, tur, serit, giris) {
  return { b: b, kur: function (S) {
    const c = CISIM[tur], s = 1.45, cx = 180, cy = 186, v = cisimVeri(tur), bs = sBaslik(S, baslik), govde = sCisim(S, cx, cy, tur, s), ay = [], ks = [];
    const yz = S.e(cx, cy, function (n) { v.F.forEach(function (f) { if (f.gor) svgEl('path', { d: 'M' + f.idx.map(function (i) { return (v.V[i][0] * s).toFixed(1) + ' ' + (v.V[i][1] * s).toFixed(1); }).join('L') + 'Z', fill: '#FFE14D', 'fill-opacity': 0.55, stroke: '#B88A00', 'stroke-width': 3, 'stroke-linejoin': 'round' }, n); }); });
    v.E.forEach(function (e) { ay.push(S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + (v.V[e[0]][0] * s).toFixed(1) + ' ' + (v.V[e[0]][1] * s).toFixed(1) + 'L' + (v.V[e[1]][0] * s).toFixed(1) + ' ' + (v.V[e[1]][1] * s).toFixed(1), stroke: '#E0392B', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, n); })); });
    v.V.forEach(function (p) { ks.push(S.e(cx + p[0] * s, cy + p[1] * s, function (n) { svgEl('circle', { cx: 0, cy: 0, r: 8.5, fill: '#1A4CB0', stroke: '#fff', 'stroke-width': 2.5 }, n); })); });
    const k1 = sKutu(S, 490, 118, 236, 50, 'sari', 'Yüz: ' + c.yuz, 23, 1), k2 = sKutu(S, 490, 180, 236, 50, 'pembe', 'Ayrıt: ' + c.ayrit, 23, 1), k3 = sKutu(S, 490, 242, 236, 50, 'mavi', 'Köşe: ' + c.kose, 23, 1);
    S.adim((giris || '') + 'Bu cismin adı ' + c.ad.toLocaleLowerCase('tr') + '. Cisimlerin düz yüzeylerine yüz denir. ' + CISIM_IN[tur] + ' ' + oku(c.yuz) + ' yüzü vardır. ' + c.yuzler, c.ad + ': ' + c.yuz + ' yüz. ' + c.yuzler, function () { gir(bs); gir(govde); gir(yz, 600, 4200); gir(k1, 500, 5200); });
    S.adim('İki yüzün birleştiği çizgiye ayrıt denir. ' + CISIM_IN[tur] + ' ' + oku(c.ayrit) + ' ayrıtı vardır. Arkada kalan ayrıtları da saymayı unutmayız.', 'Ayrıt: iki yüzün birleştiği çizgi. ' + c.ad + ': ' + c.ayrit + ' ayrıt.', function () { cik(yz, 400); ay.forEach(function (e, i) { gir(e, 300, 1800 + i * 380); }); gir(k2, 500, 2600); });
    S.adim('Ayrıtların birleştiği noktalara köşe denir. ' + CISIM_IN[tur] + ' ' + oku(c.kose) + ' köşesi vardır.', 'Köşe: ayrıtların birleştiği nokta. ' + c.ad + ': ' + c.kose + ' köşe.', function () { ay.forEach(function (e) { cik(e, 400); }); ks.forEach(function (e, i) { gir(e, 300, 1600 + i * 420); }); gir(k3, 500, 2400); });
    seritAdimi(S, serit);
  } };
}

/* ================= MAT.3.3.1 Geometrik cisimler ================= */
turEkle('gcAd', 'MAT.3.3.1', function (r) {
  const t = r.pick(CISIM_SIRA), s = secenekKur(r, CISIM[t].ad, CISIM_SIRA.filter(function (x) { return x !== t; }).map(function (x) { return CISIM[x].ad; }));
  return { q: 'Şekildeki geometrik cismin adı nedir?', svg: cisimSvg(t), gk: t, opts: s.opts, ans: s.ans, kanit: { t: t }, why: 'Bu cisim ' + CISIM[t].ad.toLocaleLowerCase('tr') + '. ' + CISIM[t].yuzler };
});
const GC_OZ = [['kose', 'köşesi'], ['yuz', 'yüzü'], ['ayrit', 'ayrıtı']];
turEkle('gcSayi', 'MAT.3.3.1', function (r) {
  const t = r.pick(PRIZMA), o = r.pick(GC_OZ), c = CISIM[t][o[0]], s = sayiSecenek(r, c, r.shuffle([5, 6, 8, 9, 12, 4, 10].filter(function (x) { return x !== c; })), 0, 20);
  return { q: 'Şekildeki cismin kaç ' + o[1] + ' vardır?', svg: cisimSvg(t), gk: t + o[0], opts: s.opts, ans: s.ans, kanit: { t: t, o: o[0] }, why: CISIM_IN[t] + ' ' + CISIM[t].kose + ' köşesi, ' + CISIM[t].yuz + ' yüzü ve ' + CISIM[t].ayrit + ' ayrıtı vardır. Kesik çizgiyle gösterilen arka ayrıtlar da sayılır.' };
});
turEkle('gcAdSayi', 'MAT.3.3.1', function (r) {
  const t = r.pick(PRIZMA), o = r.pick(GC_OZ), c = CISIM[t][o[0]], s = sayiSecenek(r, c, r.shuffle([5, 6, 8, 9, 12, 4, 10].filter(function (x) { return x !== c; })), 0, 20);
  return { q: CISIM_IN[t] + ' kaç ' + o[1] + ' vardır?', opts: s.opts, ans: s.ans, kanit: { t: t, o: o[0] }, why: CISIM_IN[t] + ' ' + CISIM[t].kose + ' köşesi, ' + CISIM[t].yuz + ' yüzü ve ' + CISIM[t].ayrit + ' ayrıtı vardır.' };
});
const GC_NESNE = [['Zar', 'kup'], ['Küp şeker', 'kup'], ['Kibrit kutusu', 'dik'], ['Ayakkabı kutusu', 'dik'], ['Tuğla', 'dik'], ['Konserve kutusu', 'silindir'], ['Pil', 'silindir'], ['Yuvarlak boru', 'silindir'], ['Futbol topu', 'kure'], ['Bilye', 'kure'], ['Portakal', 'kure'], ['Çatısı iki yana eğimli çadır', 'ucgen'], ['Üçgen yüzlü çikolata kutusu', 'ucgen'], ['Uzun süt kutusu (tabanı kare)', 'kare'], ['Tabanı kare olan uzun ambalaj kutusu', 'kare']];
turEkle('gcNesne', 'MAT.3.3.1', function (r) {
  const n = r.pick(GC_NESNE), s = secenekKur(r, CISIM[n[1]].ad, CISIM_SIRA.filter(function (x) { return x !== n[1]; }).map(function (x) { return CISIM[x].ad; }));
  return { q: '"' + n[0] + '" hangi geometrik cisme benzer?', opts: s.opts, ans: s.ans, kanit: { n: n[0] }, why: n[0] + ', ' + CISIM[n[1]].ad.toLocaleLowerCase('tr') + ' modeline benzer. ' + CISIM[n[1]].yuzler };
});
soruListe('gcYuzSekil', 'MAT.3.3.1', [
  ['Küpün yüzleri hangi şekildedir?', 'Kare', ['Üçgen', 'Daire', 'Dikdörtgen (kare olmayan)'], 'Küpün altı yüzü de karedir.'],
  ['Üçgen prizmanın kaç yüzü üçgen şeklindedir?', '2', ['3', '5', '1'], 'Üçgen prizmanın iki yüzü üçgen, üç yüzü dikdörtgendir.'],
  ['Üçgen prizmanın kaç yüzü dikdörtgen şeklindedir?', '3', ['2', '5', '4'], 'Üçgen prizmanın iki yüzü üçgen, üç yüzü dikdörtgendir.'],
  ['Silindirin düz yüzleri hangi şekildedir?', 'Daire', ['Kare', 'Üçgen', 'Dikdörtgen'], 'Silindirin iki düz yüzü daire şeklindedir; yan yüzü eğridir.'],
  ['Kare prizmanın kaç yüzü kare şeklindedir?', '2', ['6', '4', '1'], 'Kare prizmanın iki yüzü kare, dört yüzü dikdörtgendir.'],
  ['Silindirin kaç düz yüzü vardır?', '2', ['1', '3', '0'], 'Silindirin altta ve üstte birer düz yüzü vardır: toplam 2.'],
  ['Hangi cismin bütün yüzleri birbirinin aynısı olan karelerdir?', 'Küp', ['Dikdörtgen prizma', 'Üçgen prizma', 'Silindir'], 'Küpün altı yüzü de aynı büyüklükte karelerdir.'],
  ['Kürenin kaç düz yüzü vardır?', '0', ['1', '2', '6'], 'Kürenin yüzeyi eğridir; düz yüzü yoktur.']
]);
soruDY('gcOzellik', 'MAT.3.3.1', 'Geometrik cisimler', [
  'Küpün 8 köşesi, 6 yüzü ve 12 ayrıtı vardır.', 'Kürenin köşesi ve ayrıtı yoktur.', 'Üçgen prizmanın 6 köşesi vardır.', 'İki yüzün birleştiği çizgiye ayrıt denir.', 'Silindirin köşesi yoktur.', 'Dikdörtgen prizmanın 12 ayrıtı vardır.', 'Ayrıtların birleştiği noktaya köşe denir.', 'Üçgen prizmanın 5 yüzü vardır.'
], [
  ['Küpün 6 köşesi vardır.', 'Küpün 8 köşesi vardır.'], ['Kürenin 2 düz yüzü vardır.', 'Kürenin düz yüzü yoktur.'], ['Üçgen prizmanın 12 ayrıtı vardır.', 'Üçgen prizmanın 9 ayrıtı vardır.'], ['Silindirin 4 köşesi vardır.', 'Silindirin köşesi yoktur.'], ['Dikdörtgen prizmanın 5 yüzü vardır.', 'Dikdörtgen prizmanın 6 yüzü vardır.'], ['Küpün yüzleri üçgendir.', 'Küpün yüzleri karedir.'], ['Kare prizmanın 10 köşesi vardır.', 'Kare prizmanın 8 köşesi vardır.']
]);
soruListe('gcKarsilastir', 'MAT.3.3.1', [
  ['Aşağıdaki cisimlerden hangisinin köşesi yoktur?', 'Küre', ['Küp', 'Üçgen prizma', 'Dikdörtgen prizma'], 'Kürenin köşesi, ayrıtı ve düz yüzü yoktur.'],
  ['Aşağıdaki cisimlerden hangisinin 6 köşesi vardır?', 'Üçgen prizma', ['Küp', 'Kare prizma', 'Dikdörtgen prizma'], 'Üçgen prizmanın 6 köşesi vardır; ötekilerin 8 köşesi vardır.'],
  ['Aşağıdaki cisimlerden hangisinin 9 ayrıtı vardır?', 'Üçgen prizma', ['Küp', 'Kare prizma', 'Dikdörtgen prizma'], 'Üçgen prizmanın 9 ayrıtı vardır; ötekilerin 12 ayrıtı vardır.'],
  ['Aşağıdaki cisimlerden hangisi her yöne yuvarlanabilir?', 'Küre', ['Küp', 'Silindir', 'Üçgen prizma'], 'Kürenin yüzeyi tümüyle eğridir; her yöne yuvarlanır. Silindir yalnızca yan yüzü üzerinde yuvarlanır.'],
  ['Küp ile üçgen prizmanın köşe sayıları toplamı kaçtır?', '14', ['12', '16', '11'], 'Küpün 8, üçgen prizmanın 6 köşesi vardır: 8 + 6 = 14.'],
  ['Dikdörtgen prizmanın ayrıt sayısı, köşe sayısından kaç fazladır?', '4', ['2', '6', '8'], 'Dikdörtgen prizmanın 12 ayrıtı ve 8 köşesi vardır: 12 − 8 = 4.'],
  ['Küpün yüz sayısı, üçgen prizmanın yüz sayısından kaç fazladır?', '1', ['2', '3', '0'], 'Küpün 6, üçgen prizmanın 5 yüzü vardır: 6 − 5 = 1.'],
  ['Hangi iki cismin köşe, yüz ve ayrıt sayıları aynıdır?', 'Küp ve dikdörtgen prizma', ['Küp ve üçgen prizma', 'Silindir ve küp', 'Üçgen prizma ve küre'], 'Küp, kare prizma ve dikdörtgen prizmanın 8 köşesi, 6 yüzü ve 12 ayrıtı vardır.'],
  ['Hem düz hem eğri yüzü olan cisim hangisidir?', 'Silindir', ['Küp', 'Küre', 'Üçgen prizma'], 'Silindirin iki düz yüzü ve bir eğri yan yüzü vardır.']
]);
soruListe('gcKenarAyrit', 'MAT.3.3.1', [
  ['"Ayrıt" sözcüğü aşağıdakilerden hangisi için kullanılır?', 'Küp', ['Kare', 'Üçgen', 'Dikdörtgen'], 'Kenar, kare ve üçgen gibi şekillerde; ayrıt ise küp ve prizma gibi cisimlerde kullanılır.'],
  ['"Kenar" sözcüğü aşağıdakilerden hangisi için kullanılır?', 'Dikdörtgen', ['Dikdörtgen prizma', 'Küp', 'Üçgen prizma'], 'Kenar, şekillerin çizgileridir. Cisimlerde iki yüzün birleştiği çizgiye ayrıt denir.'],
  ['Bir cisimde iki yüzün birleştiği çizgiye ne denir?', 'Ayrıt', ['Kenar', 'Köşe', 'Köşegen'], 'Cisimlerde iki yüzün birleştiği çizgi ayrıttır.'],
  ['Bir cisimde ayrıtların birleştiği noktaya ne denir?', 'Köşe', ['Yüz', 'Kenar', 'Ayrıt'], 'Ayrıtların birleştiği nokta köşedir.'],
  ['Bir küpün bir yüzü olan karenin kaç kenarı vardır?', '4', ['6', '8', '12'], 'Küpün her yüzü bir karedir ve karenin 4 kenarı vardır. Küpün ise 12 ayrıtı vardır.'],
  ['Bir cismin düz yüzeylerinden her birine ne denir?', 'Yüz', ['Ayrıt', 'Köşe', 'Kenar'], 'Cisimlerin düz yüzeylerine yüz denir.']
]);
konu({ id: 'm3-4-1', sinif: 3, ders: 'mat', birim: 3, ad: 'Geometrik cisimler: köşe, yüz, ayrıt', cikti: 'MAT.3.3.1',
  bolumler: ['Cisimleri tanıyalım', 'Köşe, yüz ve ayrıt', 'Cisimlerin özellikleri'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Geometrik cisimler'), el = [], et = [], SAY = ['Küp,', 'kare prizma,', 'dikdörtgen prizma,', 'üçgen prizma,', 'silindir', 've küre.'];
      CISIM_SIRA.forEach(function (t, i) { const x = 110 + (i % 3) * 210, y = 112 + Math.floor(i / 3) * 124; el.push(sCisim(S, x, y - 6, t, 0.56)); et.push(S.e(x, y + 52, function (n) { metinCiz(n, 0, 0, CISIM[t].ad, 17, 190, '#22305A', 1); })); });
      S.adim('Merhaba! Bugün geometrik cisimleri inceliyoruz. Çevremizdeki kutular, toplar ve konserveler hep birer geometrik cisme benzer. Altı cismi tanıyalım.', 'Merhaba! Bugün geometrik cisimleri inceliyoruz.', function () { gir(bs); });
      SAY.forEach(function (s, i) { S.adim(buyuk(s), CISIM[CISIM_SIRA[i]].ad, function () { gir(el[i], 500); gir(et[i], 400, 250); }); });
      seritAdimi(S, ['Cisimler yer kaplar; elimize alıp tutabiliriz.', 'Cisimler yer kaplar']);
    } },
    sCisimIncele(1, 'Küp: yüz, ayrıt, köşe', 'kup', ['Küpün altı yüzü, on iki ayrıtı, sekiz köşesi vardır.', 'Küp: 6 yüz · 12 ayrıt · 8 köşe']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Üç prizma, aynı sayılar'), X = [120, 320, 520], T = ['kup', 'kare', 'dik'], el = T.map(function (t, i) { return sCisim(S, X[i], 150, t, 0.82); }), et = T.map(function (t, i) { return S.e(X[i], 256, function (n) { metinCiz(n, 0, -10, CISIM[t].ad, 18, 190, '#22305A', 1); metinCiz(n, 0, 14, ['yüzleri kare', '2 kare, 4 dikdörtgen', 'yüzleri dikdörtgen'][i], 14, 190, '#5B6C93', 1); }); });
      S.adim('Küp, kare prizma ve dikdörtgen prizmayı yan yana koyalım.', 'Küp, kare prizma ve dikdörtgen prizma', function () { gir(bs); el.forEach(function (e, i) { gir(e, 500, 800 + i * 700); gir(et[i], 400, 1000 + i * 700); }); });
      S.adim('Üçünün de altı yüzü, on iki ayrıtı ve sekiz köşesi vardır.', 'Üçünde de 6 yüz, 12 ayrıt, 8 köşe vardır.');
      S.adim('Onları birbirinden ayıran, yüzlerinin şeklidir. Küpün bütün yüzleri karedir. Kare prizmanın iki yüzü kare, dört yüzü dikdörtgendir. Dikdörtgen prizmanın yüzleri dikdörtgendir.', 'Farkları yüzlerinin şeklidir.');
      seritAdimi(S, ['Sayılar aynı, yüzlerin şekli farklı.', '6 yüz · 12 ayrıt · 8 köşe']);
    } },
    sCisimIncele(1, 'Üçgen prizma', 'ucgen', ['Üçgen prizmanın beş yüzü, dokuz ayrıtı, altı köşesi vardır.', 'Üçgen prizma: 5 yüz · 9 ayrıt · 6 köşe']),
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Silindir ve küre'), s1 = sCisim(S, 170, 148, 'silindir', 0.98), s2 = sCisim(S, 470, 148, 'kure', 0.98);
      const e1 = sKutu(S, 170, 264, 256, 40, 'pembe', '2 düz yüz (daire) · köşesi yok', 16, 1), e2 = sKutu(S, 470, 264, 256, 40, 'sari', 'Düz yüzü, köşesi, ayrıtı yok', 16, 1);
      S.adim('Silindirin altta ve üstte iki düz yüzü vardır; bu yüzler daire şeklindedir. Yan yüzü eğridir. Silindirin köşesi yoktur.', 'Silindir: iki düz yüzü daire, yan yüzü eğri; köşesi yok.', function () { gir(bs); gir(s1); gir(e1, 500, 3000); });
      S.adim('Kürenin yüzeyi tümüyle eğridir. Düz yüzü, köşesi ve ayrıtı yoktur. Bu yüzden her yöne yuvarlanır.', 'Küre: düz yüzü, köşesi, ayrıtı yok; her yöne yuvarlanır.', function () { gir(s2); gir(e2, 500, 3000); });
      seritAdimi(S, ['Eğri yüzeyli cisimler yuvarlanabilir.', 'Eğri yüzey: yuvarlanır']);
    } },
    sYazi(2, 'Kenar mı, ayrıt mı?', [
      ['Kenar ile ayrıtı karıştırmayalım. Kare, üçgen gibi şekillerin çizgilerine kenar denir.', 'Şekiller (kare, üçgen…): KENAR', { kutu: 'mavi' }, 'Şekillerin çizgilerine kenar denir.'],
      ['Küp, prizma gibi cisimlerde ise iki yüzün birleştiği çizgiye ayrıt denir.', 'Cisimler (küp, prizma…): AYRIT', { kutu: 'turuncu' }, 'Cisimlerde iki yüzün birleştiği çizgiye ayrıt denir.'],
      ['Örneğin karenin dört kenarı, küpün on iki ayrıtı vardır.', 'Karenin 4 kenarı · Küpün 12 ayrıtı', { kutu: 'yesil' }]
    ], ['Şekillerde kenar, cisimlerde ayrıt deriz.', 'Şekil: kenar · Cisim: ayrıt']),
    sResim(2, 'Çevremizdeki cisimler', [
      ['Çevremizdeki nesneler geometrik cisimlere benzer. Zar bir küpe benzer.', '🎲', 'Zar: küp'],
      ['Koli, dikdörtgen prizmaya benzer.', '📦', 'Koli: dikdörtgen prizma'],
      ['Konserve kutusu silindire benzer.', '🥫', 'Konserve: silindir'],
      ['Top ise küreye benzer.', '⚽', 'Top: küre']
    ], ['Nesnelere bakınca hangi cisme benzediğini düşün.', 'Çevrendeki cisimleri bul']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Cisimlerin düz yüzeyine yüz, iki yüzün birleştiği çizgiye ayrıt, ayrıtların birleştiği noktaya köşe denir.', 'Yüz: düz yüzey · Ayrıt: iki yüzün çizgisi · Köşe: nokta', 'Yüz, ayrıt ve köşe cisimlerin özellikleridir.'],
      ['Küp, kare prizma ve dikdörtgen prizmanın altı yüzü, on iki ayrıtı, sekiz köşesi vardır.', 'Küp, kare prizma, dikdörtgen prizma: 6 · 12 · 8'],
      ['Üçgen prizmanın beş yüzü, dokuz ayrıtı, altı köşesi vardır.', 'Üçgen prizma: 5 yüz · 9 ayrıt · 6 köşe'],
      ['Silindir ve kürenin köşesi yoktur.', 'Silindir ve küre: köşesi yok']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const sec = function (t, n) { return r.shuffle(GC_NESNE.filter(function (x) { return x[1] === t; })).slice(0, n); }, kur = function (T) { const l = []; T.forEach(function (t, i) { sec(t, 2).forEach(function (x) { l.push({ ad: x[0], grup: i, neden: x[0] + ', ' + CISIM[t].ad.toLocaleLowerCase('tr') + ' modeline benzer.' }); }); }); return r.shuffle(l); };
    return [
      { yonerge: 'Her nesne hangi geometrik cisme benzer? Kartların altındaki düğmelerden birini seç.', gruplar: ['Küp', 'Silindir', 'Küre'], ogeler: kur(['kup', 'silindir', 'kure']), genis: true, tebrik: 'Harika! Nesneleri cisimlerle doğru eşleştirdin.' },
      { yonerge: 'Bir tur daha. Bu kez prizmalar da var.', gruplar: ['Dikdörtgen prizma', 'Üçgen prizma', 'Silindir'], ogeler: kur(['dik', 'ucgen', 'silindir']), genis: true, tebrik: 'Doğru! Prizmaları ve silindiri ayırt ettin.' }
    ];
  }),
  turler: ['gcAd', 'gcSayi', 'gcAdSayi', 'gcNesne', 'gcYuzSekil', 'gcOzellik', 'gcKarsilastir', 'gcKenarAyrit'],
  bolumTur: [['gcAd', 'gcNesne'], ['gcSayi', 'gcAdSayi', 'gcKenarAyrit'], ['gcYuzSekil', 'gcOzellik', 'gcKarsilastir']]
});

/* ================= MAT.3.3.2 Şekiller ve köşegen ================= */
function sekilSec(r, n) { return r.pick(SEKIL[n]); }
turEkle('gsAd', 'MAT.3.3.2', function (r) {
  const n = r.pick(SEKIL_N), i = r.int(0, SEKIL[n].length - 1), s = secenekKur(r, SEKIL_AD[n], SEKIL_N.filter(function (x) { return x !== n; }).map(function (x) { return SEKIL_AD[x]; }));
  return { q: 'Şekil, kenar sayısına göre nasıl adlandırılır?', svg: sekilSvg(SEKIL[n][i], r.pick(SEKIL_RENK)), gk: n + '.' + i, opts: s.opts, ans: s.ans, kanit: { n: n, i: i }, why: 'Şeklin ' + n + ' kenarı vardır. ' + n + ' kenarlı şekle ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' denir.' };
});
turEkle('gsKenar', 'MAT.3.3.2', function (r) {
  const n = r.pick(SEKIL_N), kose = r() < 0.4, s = sayiSecenek(r, n, r.shuffle([3, 4, 5, 6, 7, 8, 10].filter(function (x) { return x !== n; })), 1, 20);
  return { q: 'Bir ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' kaç ' + (kose ? 'köşelidir' : 'kenarlıdır') + '?', opts: s.opts.map(String), ans: s.ans, kanit: { n: n }, why: SEKIL_AD[n] + ', ' + n + ' kenarı ve ' + n + ' köşesi olan şekildir. Bir şeklin kenar sayısı ile köşe sayısı eşittir.' };
});
turEkle('gsSay', 'MAT.3.3.2', function (r) {
  const hedef = r.pick(SEKIL_N), adet = r.int(1, 4), l = []; let g = 0;
  for (let i = 0; i < adet; i++) l.push(hedef);
  while (l.length < 8 && g++ < 50) { const n = r.pick(SEKIL_N); if (n !== hedef) l.push(n); }
  const liste = r.shuffle(l).map(function (n) { return [sekilSec(r, n), r.pick(SEKIL_RENK), n]; }), s = sayiSecenek(r, adet, r.shuffle([adet + 1, adet - 1, adet + 2, 8 - adet, adet + 3].filter(function (x) { return x !== adet; })), 0, 8);
  return { q: 'Şekiller arasında kaç tane ' + SEKIL_AD[hedef].toLocaleLowerCase('tr') + ' vardır?', svg: sekillerSvg(liste), gk: liste.map(function (x) { return x[2]; }).join(''), opts: s.opts, ans: s.ans, kanit: { hedef: hedef, liste: liste.map(function (x) { return x[2]; }) }, why: 'Her şeklin kenarlarını sayarız. ' + hedef + ' kenarlı olanlar ' + trDir(SEKIL_AD[hedef].toLocaleLowerCase('tr')) + '; bunlardan ' + adet + ' tane vardır.' };
});
turEkle('gsHangi', 'MAT.3.3.2', function (r) {
  const n = r.pick(SEKIL_N), kose = r() < 0.4, s = secenekKur(r, SEKIL_AD[n], SEKIL_N.filter(function (x) { return x !== n; }).map(function (x) { return SEKIL_AD[x]; }));
  return { q: 'Hangi şeklin ' + n + ' ' + (kose ? 'köşesi' : 'kenarı') + ' vardır?', opts: s.opts, ans: s.ans, kanit: { n: n }, why: n + ' kenarı ve ' + n + ' köşesi olan şekil ' + trDir(SEKIL_AD[n].toLocaleLowerCase('tr')) + '.' };
});
turEkle('gsToplam', 'MAT.3.3.2', function (r) {
  const v = r.shuffle(SEKIL_N).slice(0, 2), a = Math.max(v[0], v[1]), b = Math.min(v[0], v[1]), top = r() < 0.6, c = top ? a + b : a - b, s = sayiSecenek(r, c, r.shuffle([a + b, a - b, c + 1, c - 1, c + 2, a, b].filter(function (x) { return x !== c && x > 0; })), 1, 30);
  return { q: 'Bir ' + SEKIL_AD[a].toLocaleLowerCase('tr') + ' ile bir ' + SEKIL_AD[b].toLocaleLowerCase('tr') + (top ? ' çizildi. İki şeklin kenar sayıları toplamı kaçtır?' : ' çizildi. Kenar sayıları arasındaki fark kaçtır?'), opts: s.opts, ans: s.ans, kanit: { a: a, b: b, top: top }, why: SEKIL_AD[a] + ' ' + a + ', ' + SEKIL_AD[b].toLocaleLowerCase('tr') + ' ' + b + ' kenarlıdır. ' + (top ? a + ' + ' + b : a + ' − ' + b) + ' = ' + c + '.' };
});
soruListe('gsKosegen', 'MAT.3.3.2', [
  ['Bir karenin kaç köşegeni vardır?', '2', ['1', '4', '0'], 'Karenin karşılıklı köşelerini birleştiren iki köşegeni vardır.'],
  ['Bir dikdörtgenin kaç köşegeni vardır?', '2', ['1', '4', '0'], 'Dikdörtgenin karşılıklı köşelerini birleştiren iki köşegeni vardır.'],
  ['Bir üçgenin kaç köşegeni vardır?', '0', ['1', '2', '3'], 'Üçgende her köşe öteki iki köşeye komşudur; komşu olmayan köşe bulunmadığı için köşegeni yoktur.'],
  ['Köşegen neleri birleştirir?', 'Komşu olmayan iki köşeyi', ['Komşu iki köşeyi', 'İki kenarın orta noktalarını', 'Bir köşe ile bir kenarın ortasını'], 'Köşegen, komşu olmayan iki köşeyi birleştiren doğru parçasıdır.'],
  ['Bir dikdörtgenin iki köşegeninin uzunlukları için ne söylenebilir?', 'Birbirine eşittir', ['Biri ötekinin iki katıdır', 'Her zaman farklıdır', 'Kısa kenara eşittir'], 'Dikdörtgenin köşegenlerini cetvelle ölçtüğümüzde uzunluklarının eşit olduğunu görürüz.'],
  ['Kare şeklindeki bir kâğıt köşeden köşeye katlanınca oluşan kat izi nedir?', 'Karenin köşegeni', ['Karenin kenarı', 'Karenin çevresi', 'Karenin köşesi'], 'Köşeden karşı köşeye katlama izi köşegendir.'],
  ['Aşağıdaki şekillerden hangisinin köşegeni yoktur?', 'Üçgen', ['Kare', 'Dikdörtgen', 'Hepsinin vardır'], 'Üçgenin komşu olmayan köşesi bulunmadığı için köşegeni yoktur.'],
  ['Bir karenin bir köşegeni 10 cm ise öteki köşegeni kaç santimetredir?', '10', ['5', '20', '40'], 'Karenin iki köşegeni birbirine eşittir: öteki de 10 cm olur.']
]);
turEkle('gsKosegenCizgi', 'MAT.3.3.2', function (r) {
  const w = r.int(4, 7), h = r.int(2, 4), t = r.int(0, 2), x0 = 1, y0 = 1, D = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
  const cizgi = t === 0 ? (r() < 0.5 ? [D[0], D[2]] : [D[1], D[3]]) : t === 1 ? [[x0 + w / 2, y0], [x0 + w / 2, y0 + h]] : [[x0, y0 + h / 2], [x0 + w, y0 + h / 2]];
  const opts = ['Evet; karşılıklı iki köşeyi birleştiriyor', 'Hayır; iki kenarın ortasını birleştiriyor', 'Hayır; bir kenarın üzerindedir'];
  return { q: 'Kırmızı çizgi dikdörtgenin köşegeni midir?', svg: kagitSvg(w + 2, h + 2, [{ P: D, renk: '#B9D5FF' }, { P: cizgi, kapali: false, cizgi: '#E0392B' }], {}), gk: w + 'x' + h + 't' + t + cizgi[0].join(''), opts: opts, ans: t === 0 ? 0 : 1, uzun: true, kanit: { t: t }, why: t === 0 ? 'Çizgi, dikdörtgenin karşılıklı (komşu olmayan) iki köşesini birleştiriyor; bu bir köşegendir.' : 'Çizgi köşelerden geçmiyor; iki kenarın orta noktalarını birleştiriyor. Köşegen, komşu olmayan iki köşeyi birleştirir.' };
});
turEkle('gsKosegenUzun', 'MAT.3.3.2', function (r) {
  const u = r.int(6, 40), kare = r() < 0.5, t = r.int(0, 1);
  if (t === 0) { const s = sayiSecenek(r, u, r.shuffle([u * 2, Math.floor(u / 2), u + 2, u - 2, u + 4].filter(function (x) { return x !== u && x > 0; })), 1, 200); return { q: 'Bir ' + (kare ? 'karenin' : 'dikdörtgenin') + ' köşegenlerinden biri cetvelle ölçülüyor ve ' + u + ' cm bulunuyor. Öteki köşegen kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { u: u, t: t }, why: (kare ? 'Karenin' : 'Dikdörtgenin') + ' iki köşegeni birbirine eşittir. Öteki köşegen de ' + u + ' cm olur.' }; }
  const s = sayiSecenek(r, u * 2, r.shuffle([u, u * 4, u * 2 + 2, u + 2, u * 3].filter(function (x) { return x !== u * 2; })), 1, 400);
  return { q: 'Bir ' + (kare ? 'karenin' : 'dikdörtgenin') + ' bir köşegeni ' + u + ' cm\'dir. İki köşegeninin uzunlukları toplamı kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { u: u, t: t }, why: 'İki köşegen birbirine eşittir: ' + u + ' + ' + u + ' = ' + (u * 2) + ' cm.' };
});
konu({ id: 'm3-4-2', sinif: 3, ders: 'mat', birim: 3, ad: 'Geometrik şekiller ve köşegen', cikti: 'MAT.3.3.2',
  bolumler: ['Kenar sayısına göre şekiller', 'Görünüşü farklı, adı aynı', 'Köşegen'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Kenar sayısına göre şekiller'), el = [], et = [];
      SEKIL_N.forEach(function (n, i) { const x = 72 + i * 124; el.push(sSekil(S, x, 150, SEKIL[n][0], SEKIL_RENK[i], 0.74)); et.push(S.e(x, 236, function (g) { metinCiz(g, 0, -10, SEKIL_AD[n], 18, 118, '#22305A', 1); metinCiz(g, 0, 14, n + ' kenar', 15, 118, '#5B6C93', 1); })); });
      S.adim('Merhaba! Bugün geometrik şekilleri kenar sayılarına göre adlandırmayı öğreniyoruz. Şekillerin adını kenar sayısı belirler.', 'Merhaba! Şekillerin adını kenar sayısı belirler.', function () { gir(bs); });
      [['Üç kenarlı şekle üçgen,', 'Üçgen: 3 kenar'], ['dört kenarlı şekle dörtgen,', 'Dörtgen: 4 kenar'], ['beş kenarlı şekle beşgen,', 'Beşgen: 5 kenar'], ['altı kenarlı şekle altıgen,', 'Altıgen: 6 kenar'], ['sekiz kenarlı şekle sekizgen denir.', 'Sekizgen: 8 kenar']].forEach(function (m, i) { S.adim(m[0], m[1], function () { gir(el[i], 500); gir(et[i], 400, 250); }); });
      seritAdimi(S, ['Bir şeklin kenar sayısı kadar köşesi vardır.', 'Kenar sayısı = köşe sayısı']);
    } },
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Görünüşü farklı, adı aynı'), d = [0, 1, 2, 3].map(function (i) { return sSekil(S, 92 + i * 152, 132, SEKIL[4][[0, 1, 2, 3][i]], SEKIL_RENK[i], 0.7); }), e1 = sKutu(S, 320, 214, 420, 40, 'mavi', 'Hepsinin 4 kenarı var: hepsi dörtgen', 19, 1);
      const a = sSekil(S, 200, 150, SEKIL[6][1], SEKIL_RENK[3], 0.86), b2 = sSekil(S, 440, 150, SEKIL[5][1], SEKIL_RENK[4], 0.86), e2 = sKutu(S, 200, 236, 200, 38, 'mor', '6 kenar: altıgen', 18, 1), e3 = sKutu(S, 440, 236, 200, 38, 'pembe', '5 kenar: beşgen', 18, 1);
      S.adim('Bu dört şekil birbirine benzemiyor. Ama kenarlarını sayalım: hepsinin dört kenarı var. Öyleyse hepsi dörtgendir. Kare ve dikdörtgen de birer dörtgendir.', 'Dört şeklin de 4 kenarı var: hepsi dörtgen.', function () { gir(bs); d.forEach(function (e, i) { gir(e, 450, 600 + i * 500); }); gir(e1, 500, 5200); });
      S.adim('Kenarları farklı uzunlukta olan şekiller de kenar sayısına göre adlandırılır. Bu şeklin altı kenarı var: altıgen. Ev biçimindeki bu şeklin beş kenarı var: beşgen.', 'Kenarlar farklı uzunlukta olsa da ad kenar sayısına göre verilir.', function () { d.forEach(function (e) { cik(e, 400); }); cik(e1, 400); gir(a, 500, 600); gir(e2, 400, 3600); gir(b2, 500, 5200); gir(e3, 400, 7600); });
      seritAdimi(S, ['Bir şekli adlandırmak için önce kenarlarını say.', 'Önce kenarları say']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Köşegen'), P = [[-110, -62], [110, -62], [110, 62], [-110, 62]], cx = 200, cy = 176, dk = sSekil(S, cx, cy, P, '#D9E8FF', 1), ks = P.map(function (p, i) { return S.e(cx + p[0], cy + p[1], function (n) { svgEl('circle', { cx: 0, cy: 0, r: 7, fill: '#1A4CB0', stroke: '#fff', 'stroke-width': 2 }, n); yazi(n, p[0] < 0 ? -16 : 16, p[1] < 0 ? -8 : 20, 'ABCD'.charAt(i), 18, '#22305A'); }); });
      const k1 = S.e(cx, cy, function (n) { svgEl('path', { d: 'M-110 -62L110 62', stroke: '#E0392B', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, n); }), k2 = S.e(cx, cy, function (n) { svgEl('path', { d: 'M110 -62L-110 62', stroke: '#F47230', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, n); });
      const e1 = sKutu(S, 490, 128, 250, 54, 'pembe', 'Köşegen: komşu olmayan iki köşeyi birleştirir', 16, 2), e2 = sKutu(S, 490, 192, 250, 44, 'turuncu', 'Dikdörtgenin 2 köşegeni var', 17, 1), e3 = sKutu(S, 490, 250, 250, 44, 'yesil', 'İkisinin uzunluğu eşit', 17, 1);
      S.adim('Bir dikdörtgen çizelim ve köşelerine A, B, C, D adını verelim. A ile B komşu köşelerdir; aralarında bir kenar vardır.', 'A ile B komşu köşelerdir; aralarında kenar vardır.', function () { gir(bs); gir(dk); ks.forEach(function (e, i) { gir(e, 350, 1800 + i * 300); }); });
      S.adim('A ile C ise komşu değildir. Komşu olmayan iki köşeyi birleştiren doğru parçasına köşegen denir.', 'A ile C komşu değildir. Onları birleştiren doğru parçası köşegendir.', function () { gir(k1, 800, 2400); gir(e1, 500, 3400); });
      S.adim('B ile D de komşu değildir. Onları da birleştirelim. Dikdörtgenin iki köşegeni vardır.', 'B ile D de birleşir: dikdörtgenin 2 köşegeni vardır.', function () { gir(k2, 800, 1800); gir(e2, 500, 3200); });
      S.adim('Bu iki köşegeni cetvelle ölçersek uzunluklarının eşit olduğunu görürüz. Karenin de iki köşegeni vardır ve onlar da birbirine eşittir.', 'Köşegenlerin uzunlukları eşittir. Karede de böyledir.', function () { gir(e3); });
      seritAdimi(S, ['Kâğıdı köşeden köşeye katlarsak kat izi köşegeni gösterir.', 'Köşeden köşeye katla: köşegen']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Üçgenin köşegeni yoktur'), P = [[0, -74], [92, 62], [-92, 62]], cx = 190, cy = 180, uc = sSekil(S, cx, cy, P, '#D3F4E4', 1), ks = P.map(function (p, i) { return S.e(cx + p[0], cy + p[1], function (n) { svgEl('circle', { cx: 0, cy: 0, r: 7, fill: '#0A7A4F', stroke: '#fff', 'stroke-width': 2 }, n); yazi(n, i === 0 ? 0 : i === 1 ? 16 : -16, i === 0 ? -12 : 20, 'ABC'.charAt(i), 18, '#22305A'); }); });
      const e1 = sKutu(S, 486, 150, 256, 60, 'yesil', 'Her köşe öteki iki köşeye komşu', 17, 2), e2 = sKutu(S, 486, 226, 256, 50, 'pembe', 'Üçgenin köşegeni yoktur', 18, 1);
      S.adim('Şimdi bir üçgene bakalım. A köşesi hem B\'ye hem C\'ye komşudur. Öteki köşeler için de durum aynıdır.', 'Üçgende her köşe öteki iki köşeye komşudur.', function () { gir(bs); gir(uc); ks.forEach(function (e, i) { gir(e, 350, 1500 + i * 300); }); gir(e1, 500, 4200); });
      S.adim('Üçgende komşu olmayan köşe yoktur. Bu yüzden üçgenin köşegeni yoktur.', 'Komşu olmayan köşe yok: üçgenin köşegeni yoktur.', function () { gir(e2); });
      seritAdimi(S, ['Köşegen çizebilmek için komşu olmayan iki köşe gerekir.', 'Köşegen için komşu olmayan iki köşe gerekir']);
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Şekiller kenar sayılarına göre adlandırılır: üçgen, dörtgen, beşgen, altıgen, sekizgen.', 'Üçgen 3 · Dörtgen 4 · Beşgen 5 · Altıgen 6 · Sekizgen 8', 'Şekiller kenar sayılarına göre adlandırılır.'],
      ['Bir şeklin kenar sayısı ile köşe sayısı eşittir.', 'Kenar sayısı = köşe sayısı'],
      ['Köşegen, komşu olmayan iki köşeyi birleştirir. Kare ve dikdörtgenin iki eşit köşegeni vardır.', 'Kare ve dikdörtgen: 2 eşit köşegen'],
      ['Üçgenin köşegeni yoktur.', 'Üçgenin köşegeni yoktur.']
    ])
  ],
  dene: DeneSecim(function (r) {
    const sira = r.shuffle(SEKIL_N).slice(0, 3), l = sira.map(function (n, i) { const j = r.int(i === 0 ? 0 : 1, SEKIL[n].length - 1), s = secenekKur(r, SEKIL_AD[n], SEKIL_N.filter(function (x) { return x !== n; }).map(function (x) { return SEKIL_AD[x]; })); return { yonerge: i === 0 ? 'Şeklin kenarlarını say ve adını seç.' : 'Bu şeklin kenarları farklı uzunlukta olabilir. Yine kenarları say.', gorsel: sekilSvg(SEKIL[n][j], SEKIL_RENK[i]), soru: 'Bu şeklin adı nedir?', secenekler: s.opts, dogru: s.ans, ipucu: 'Bir köşeden başla ve kenarları tek tek say.', tebrik: 'Doğru! ' + n + ' kenarı var: ' + SEKIL_AD[n].toLocaleLowerCase('tr') + '.' }; });
    const o = r.shuffle(['2', '1', '4', '0']);
    l.push({ yonerge: 'Son soru köşegenle ilgili.', gorsel: kagitSvg(8, 5, [{ P: [[1, 1], [7, 1], [7, 4], [1, 4]], renk: '#B9D5FF' }, { P: [[1, 1], [7, 4]], kapali: false, cizgi: '#E0392B' }, { P: [[7, 1], [1, 4]], kapali: false, cizgi: '#F47230' }], {}), soru: 'Bir dikdörtgenin kaç köşegeni vardır?', secenekler: o, dogru: o.indexOf('2'), ipucu: 'Komşu olmayan köşe çiftlerini say: şekildeki renkli çizgilere bak.', tebrik: 'Harika! Dikdörtgenin iki köşegeni vardır ve uzunlukları eşittir.' });
    return l;
  }),
  turler: ['gsAd', 'gsKenar', 'gsSay', 'gsHangi', 'gsToplam', 'gsKosegen', 'gsKosegenCizgi', 'gsKosegenUzun'],
  bolumTur: [['gsKenar', 'gsHangi', 'gsToplam'], ['gsAd', 'gsSay'], ['gsKosegen', 'gsKosegenCizgi', 'gsKosegenUzun']]
});

/* ================= MAT.3.3.3 Şekil çizelim ================= */
/* ızgara üzerinde çokgen çeşitleri (köşeler sırayla), kenarlar ızgara noktalarından geçer */
const CZ_SEKIL = {
  3: [[[1, 4], [4, 1], [7, 4]], [[1, 1], [1, 4], [6, 4]], [[2, 4], [5, 1], [8, 3]]],
  4: [[[1, 1], [6, 1], [6, 4], [1, 4]], [[2, 1], [5, 1], [5, 4], [2, 4]], [[2, 1], [6, 1], [8, 4], [1, 4]], [[1, 2], [4, 1], [8, 3], [3, 4]]],
  5: [[[1, 4], [1, 2], [4, 1], [7, 2], [7, 4]], [[2, 4], [1, 2], [4, 1], [7, 2], [6, 4]]],
  6: [[[2, 1], [6, 1], [8, 2], [6, 4], [2, 4], [1, 2]], [[1, 1], [4, 1], [4, 2], [7, 2], [7, 4], [1, 4]]],
  8: [[[3, 1], [6, 1], [8, 2], [8, 3], [6, 4], [3, 4], [1, 3], [1, 2]]]
};
/* ızgarada çizim sahnesi: köşe noktaları işaretlenir, sonra sırayla birleştirilir */
function sCizim(b, baslik, P, ad, serit, giris) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), u = 44, x0 = 122, y0 = 80, n = P.length, mx = P.reduce(function (t, p) { return t + p[0]; }, 0) / P.length, my = P.reduce(function (t, p) { return t + p[1]; }, 0) / P.length, X = function (p) { return x0 + p[0] * u; }, Y = function (p) { return y0 + (p[1] - 0.5) * u; };
    const kagit = S.e(0, 0, function (g) { for (let i = 0; i <= 9; i++) for (let j = 0; j <= 3; j++) svgEl('circle', { cx: x0 + i * u, cy: y0 + (j + 0.5) * u, r: 3, fill: '#9AA8C6' }, g); });
    const ks = P.map(function (p, i) { return S.e(X(p), Y(p), function (g) { svgEl('circle', { cx: 0, cy: 0, r: 8, fill: '#E0392B', stroke: '#fff', 'stroke-width': 2.5 }, g); const dx = p[0] - mx, dy = p[1] - my, uz = Math.sqrt(dx * dx + dy * dy) || 1; yazi(g, dx / uz * 19, dy / uz * 19 + 6, 'ABCDEFGH'.charAt(i), 16, '#22305A'); }); });
    const kn = P.map(function (p, i) { const q = P[(i + 1) % n]; return S.e(0, 0, function (g) { svgEl('path', { d: 'M' + X(p) + ' ' + Y(p) + 'L' + X(q) + ' ' + Y(q), stroke: '#1A4CB0', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); }); });
    const son = sKutu(S, 320, 280, 330, 32, 'yesil', n + ' köşe, ' + n + ' kenar: ' + ad.toLocaleLowerCase('tr'), 18, 1);
    S.adim((giris || '') + 'Noktalı kâğıtta bir ' + ad.toLocaleLowerCase('tr') + ' çizelim. Önce ' + oku(n) + ' köşe noktası işaretleriz.', 'Önce ' + n + ' köşe noktası işaretleriz.', function () { gir(bs); gir(kagit); ks.forEach(function (e, i) { gir(e, 350, 2600 + i * 500); }); });
    S.adim('Sonra cetvelimizi iki noktaya dayar ve noktaları sırayla birleştiririz.', 'Cetvelle noktaları sırayla birleştiririz.', function () { kn.slice(0, n - 1).forEach(function (e, i) { gir(e, 500, 1200 + i * 800); }); });
    S.adim('Son noktayı ilk noktayla birleştirince şekil kapanır. ' + buyuk(oku(n)) + ' köşesi ve ' + oku(n) + ' kenarı olan bir ' + ad.toLocaleLowerCase('tr') + ' çizdik.', 'Son nokta ilk noktayla birleşir: ' + ad.toLocaleLowerCase('tr') + ' tamamlandı.', function () { gir(kn[n - 1], 600, 600); gir(son, 500, 2600); });
    seritAdimi(S, serit);
  } };
}
soruListe('czArac', 'MAT.3.3.3', [
  ['Düz bir çizgi çizmek için en uygun araç hangisidir?', 'Cetvel', ['Silgi', 'Boya kalemi', 'Makas'], 'Cetvelin düz kenarı boyunca kalemi kaydırarak düz çizgi çizeriz.'],
  ['Çizdiğimiz bir kenarın uzunluğunu ölçmek için hangi aracı kullanırız?', 'Cetvel', ['Terazi', 'Saat', 'Ölçü kabı'], 'Uzunlukları cetvelle ölçeriz.'],
  ['Kareli kâğıt şekil çizerken bize nasıl yardımcı olur?', 'Kenarları düzgün ve istenen uzunlukta çizmemizi sağlar', ['Şekli kendiliğinden boyar', 'Kâğıdın yırtılmasını önler', 'Kalemi daha koyu yazdırır'], 'Kareli kâğıttaki çizgiler ve birim kareler, kenar uzunluklarını saymamızı ve düzgün çizmemizi kolaylaştırır.'],
  ['Geometri tahtasında şekiller nasıl oluşturulur?', 'Çivilere lastik takılarak', ['Kalemle çizilerek', 'Kâğıt katlanarak', 'Makasla kesilerek'], 'Geometri tahtasında lastikler çivilere takılır; her çivi bir köşe, lastiğin her düz parçası bir kenar olur.'],
  ['Noktalı kâğıtta şekil çizerken ilk yapılacak iş nedir?', 'Köşe noktalarını belirlemek', ['Şekli boyamak', 'Kâğıdı katlamak', 'Şeklin adını yazmak'], 'Önce köşe noktaları belirlenir, sonra bu noktalar cetvelle sırayla birleştirilir.'],
  ['Tablet ya da bilgisayardaki çizim programlarıyla ne yapabiliriz?', 'Geometrik şekilleri çizebilir ve değiştirebiliriz', ['Yalnızca yazı yazabiliriz', 'Şekilleri kâğıda kesebiliriz', 'Uzunlukları terazide tartabiliriz'], 'Dijital çizim araçlarıyla şekiller çizilir, taşınır ve büyütülüp küçültülür.'],
  ['Kareli kâğıtta bir kenarın uzunluğunu bulmak için ne sayarız?', 'Kenar boyunca dizilen birimleri (kare kenarlarını)', ['Kâğıttaki bütün kareleri', 'Şeklin köşelerini', 'Kâğıdın sayfalarını'], 'Kenarın kaç kare kenarı uzunluğunda olduğunu sayarız; bu sayı kenarın birim cinsinden uzunluğudur.']
]);
turEkle('czNokta', 'MAT.3.3.3', function (r) {
  const n = r.pick(SEKIL_N), P = r.pick(CZ_SEKIL[n]), s = secenekKur(r, SEKIL_AD[n], SEKIL_N.filter(function (x) { return x !== n; }).map(function (x) { return SEKIL_AD[x]; }));
  return { q: 'Noktalı kâğıtta işaretlenen kırmızı noktalar sırayla birleştirilip şekil kapatılırsa hangi şekil oluşur?', svg: kagitSvg(9, 5, [{ P: P, kapali: false, cizgi: 'none', nokta: true, harf: true }], { noktali: true }), gk: n + JSON.stringify(P), opts: s.opts, ans: s.ans, uzun: false, kanit: { n: n }, why: 'Kâğıtta ' + n + ' köşe noktası işaretlenmiş. ' + n + ' köşesi ve ' + n + ' kenarı olan şekil ' + trDir(SEKIL_AD[n].toLocaleLowerCase('tr')) + '.' };
});
turEkle('czKac', 'MAT.3.3.3', function (r) {
  const n = r.pick(SEKIL_N), t = r.int(0, 2), s = sayiSecenek(r, n, r.shuffle([3, 4, 5, 6, 7, 8, 10].filter(function (x) { return x !== n; })), 1, 20);
  return { q: ['Bir ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' çizmek için kaç köşe noktası işaretlenmelidir?', 'Bir ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' çizerken cetvelle kaç doğru parçası çizilir?', 'Geometri tahtasında bir ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' oluşturmak için lastik kaç çiviye takılmalıdır?'][t], opts: s.opts, ans: s.ans, kanit: { n: n, t: t }, why: SEKIL_AD[n] + ', ' + n + ' köşesi ve ' + n + ' kenarı olan şekildir. Bu yüzden ' + n + ' ' + ['köşe noktası işaretlenir.', 'doğru parçası çizilir.', 'çivi kullanılır.'][t] };
});
turEkle('czKareli', 'MAT.3.3.3', function (r) {
  const w = r.int(2, 8), h = r.int(1, 4), x0 = r.int(1, 9 - w), y0 = 1, yatay = r() < 0.5, c = yatay ? w : h, P = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
  if (w === h) return TURLER.czKac(r);
  const s = sayiSecenek(r, c, r.shuffle([yatay ? h : w, c + 1, c - 1, c + 2, w + h, w * h].filter(function (x) { return x !== c && x > 0; })), 1, 40);
  return { q: 'Kareli kâğıda çizilen dikdörtgenin ' + (yatay ? 'yatay (soldan sağa)' : 'dikey (yukarıdan aşağıya)') + ' kenarı kaç birim uzunluğundadır?', svg: kagitSvg(10, 6, [{ P: P, renk: '#B9D5FF' }], {}), gk: P.join('|') + yatay, opts: s.opts, ans: s.ans, uzun: false, kanit: { w: w, h: h, yatay: yatay }, why: 'Kenar boyunca dizilen kare kenarlarını sayarız. ' + (yatay ? 'Yatay' : 'Dikey') + ' kenar ' + c + ' birimdir.' };
});
turEkle('czEksik', 'MAT.3.3.3', function (r) {
  const n = r.pick([4, 5, 6, 8]), P = r.pick(CZ_SEKIL[n]), k = r.int(1, n - 2), kalan = n - k, s = sayiSecenek(r, kalan, r.shuffle([k, kalan + 1, kalan - 1, n, kalan + 2].filter(function (x) { return x !== kalan && x > 0; })), 1, 12);
  return { q: n + ' köşe noktası işaretlenmiş ve ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' çizilmeye başlanmıştır. Şeklin tamamlanması için kaç doğru parçası daha çizilmelidir?', svg: kagitSvg(9, 5, [{ P: P.slice(0, k + 1), kapali: false, cizgi: '#1A4CB0' }, { P: P, kapali: false, cizgi: 'none', nokta: true }], { noktali: true }), gk: n + '-' + k + JSON.stringify(P), opts: s.opts, ans: s.ans, uzun: false, kanit: { n: n, k: k }, why: SEKIL_AD[n] + ' ' + n + ' kenarlıdır. ' + k + ' kenar çizilmiş; ' + n + ' − ' + k + ' = ' + kalan + ' kenar daha çizilmelidir.' };
});
/* şekillerle yapılmış resim: ev (kare gövde, üçgen çatı, dikdörtgen kapı, kare pencereler) ve ağaçlar (üçgen + dikdörtgen gövde) */
function resimSvg(pencere, agac, gunes) {
  let h = '<svg viewBox="0 0 440 200" role="img" aria-label="Geometrik şekillerle yapılmış resim"><path d="M0 178H440" stroke="#8A98B8" stroke-width="3"/>';
  h += '<rect x="130" y="88" width="120" height="90" fill="#FFE4C7" stroke="#22305A" stroke-width="3"/><path d="M118 88L190 30L262 88Z" fill="#FF9DBB" stroke="#22305A" stroke-width="3" stroke-linejoin="round"/><rect x="176" y="128" width="28" height="50" fill="#C3A8FF" stroke="#22305A" stroke-width="3"/>';
  for (let i = 0; i < pencere; i++) h += '<rect x="' + (i === 0 ? 142 : 214) + '" y="102" width="24" height="24" fill="#B9D5FF" stroke="#22305A" stroke-width="3"/>';
  for (let i = 0; i < agac; i++) { const x = [330, 394, 60][i]; h += '<rect x="' + (x - 7) + '" y="140" width="14" height="38" fill="#C9A27A" stroke="#22305A" stroke-width="3"/><path d="M' + (x - 30) + ' 140L' + x + ' 76L' + (x + 30) + ' 140Z" fill="#7ED9B4" stroke="#22305A" stroke-width="3" stroke-linejoin="round"/>'; }
  if (gunes) h += '<path d="' + yolD(duzgun(8, 22, -67.5), 60, 44, 1) + '" fill="#FFD86B" stroke="#22305A" stroke-width="3" stroke-linejoin="round"/>';
  return h + '</svg>';
}
turEkle('czResim', 'MAT.3.3.3', function (r) {
  const p = r.int(0, 2), a = r.int(0, 2), g = r() < 0.5, t = r.int(0, g ? 2 : 1), ucgen = 1 + a, dortgen = 2 + p + a, c = t === 0 ? ucgen : t === 1 ? dortgen : 1;
  const s = sayiSecenek(r, c, r.shuffle([ucgen, dortgen, c + 1, c - 1, c + 2, ucgen + dortgen].filter(function (x) { return x !== c && x >= 0; })), 0, 12);
  return { q: 'Geometrik şekillerle yapılan bu resimde kaç tane ' + ['üçgen', 'dörtgen', 'sekizgen'][t] + ' kullanılmıştır?', svg: resimSvg(p, a, g), gk: p + '-' + a + '-' + g + t, opts: s.opts, ans: s.ans, uzun: false, kanit: { p: p, a: a, g: g, t: t }, why: t === 0 ? 'Çatı bir üçgendir' + (a ? '; her ağacın tepesi de birer üçgendir' : '') + '. Toplam ' + ucgen + ' üçgen vardır.' : t === 1 ? 'Evin gövdesi ve kapısı' + (p ? ', ' + p + ' pencere' : '') + (a ? ', ' + a + ' ağaç gövdesi' : '') + ' dörtgendir. Toplam ' + dortgen + ' dörtgen vardır.' : 'Güneş sekiz kenarlı bir şekille çizilmiştir: 1 sekizgen vardır.' };
});
soruListe('czAdim', 'MAT.3.3.3', [
  ['Noktalı kâğıtta üçgen çizerken doğru sıra hangisidir?', 'Üç nokta işaretle → noktaları cetvelle birleştir → şekli kapat', ['Şekli kapat → üç nokta işaretle → birleştir', 'Noktaları birleştir → üç nokta işaretle → kapat', 'Şekli boya → nokta işaretle → birleştir'], 'Önce köşe noktaları işaretlenir, sonra sırayla birleştirilir ve son nokta ilk noktayla birleştirilerek şekil kapatılır.'],
  ['Bir şekli çizerken son noktayı ilk noktayla birleştirmezsek ne olur?', 'Şekil kapanmaz; bir kenarı eksik kalır', ['Şekil daha büyük olur', 'Şeklin köşe sayısı artar', 'Hiçbir şey değişmez'], 'Kapalı bir şekil için son köşe ilk köşeyle birleştirilmelidir.'],
  ['Kareli kâğıtta kenarları 5 birim ve 3 birim olan dikdörtgen çizmek isteyen biri hangisini yapmalıdır?', 'Yatayda 5 birim, dikeyde 3 birim sayarak köşeleri işaretlemelidir', ['Rastgele dört nokta işaretlemelidir', 'Yalnızca 5 birimlik tek bir çizgi çizmelidir', 'Üç nokta işaretleyip birleştirmelidir'], 'Kenar uzunlukları kare kenarları sayılarak belirlenir; sonra dört köşe birleştirilir.'],
  ['Cetvelle düz çizgi çizerken hangisi doğrudur?', 'Cetvel iki noktaya dayanır ve sabit tutulur', ['Cetvel çizim sırasında kaydırılır', 'Cetvel kâğıdın altına konur', 'Kalem cetvelden uzak tutulur'], 'Cetvel, birleştirilecek iki noktaya dayanır ve çizgi bitene kadar sabit tutulur.'],
  ['Bir altıgeni noktalı kâğıtta çizen öğrenci 5 doğru parçası çizdi. Şekil için ne söylenebilir?', 'Henüz kapanmamıştır; 1 doğru parçası daha gerekir', ['Tamamlanmıştır', 'Beşgen olmuştur', '2 doğru parçası fazla çizilmiştir'], 'Altıgenin 6 kenarı vardır: 6 − 5 = 1 kenar daha çizilmelidir.']
]);
konu({ id: 'm3-4-3', sinif: 3, ders: 'mat', birim: 3, ad: 'Geometrik şekiller çizelim', cikti: 'MAT.3.3.3',
  bolumler: ['Çizim araçlarımız', 'Noktalı ve kareli kâğıtta çizim', 'Şekillerle resim yapalım'],
  sahneler: [
    sResim(0, 'Çizim araçlarımız', [
      ['Merhaba! Bugün geometrik şekilleri çizmeyi öğreniyoruz. Düz çizgi çizmek ve uzunluk ölçmek için cetvel kullanırız.', '📏', 'Cetvel', 'Merhaba! Düz çizgi çizmek ve ölçmek için cetvel kullanırız.'],
      ['Kareli ve noktalı kâğıtlar, kenarları düzgün çizmemize yardım eder.', '📄', 'Kareli ve noktalı kâğıt'],
      ['Geometri tahtasında çivilere lastik takarak şekiller oluştururuz.', '📌', 'Geometri tahtası'],
      ['Tablet ve bilgisayardaki çizim programlarıyla da şekil çizebiliriz.', '💻', 'Dijital çizim']
    ], ['Ne çizeceğimize göre uygun aracı seçeriz.', 'Uygun aracı seç']),
    sCizim(1, 'Dörtgen çizelim', [[2, 1], [7, 1], [7, 4], [2, 4]], 'Dörtgen', ['Önce köşeler, sonra kenarlar.', 'Önce köşe noktaları, sonra kenarlar']),
    sCizim(1, 'Üçgen çizelim', [[2, 4], [5, 1], [8, 4]], 'Üçgen', ['Üç nokta, üç kenar: üçgen.', '3 nokta → 3 kenar']),
    sCizim(1, 'Altıgen çizelim', [[3, 1], [6, 1], [8, 2], [6, 4], [3, 4], [1, 2]], 'Altıgen', ['Köşe sayısı kadar nokta işaretleriz.', 'Kaç köşe varsa o kadar nokta']),
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Şekillerle resim yapalım'), govde = S.e(320, 0, function (n) { svgEl('rect', { x: -70, y: 150, width: 140, height: 110, fill: '#FFE4C7', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const cati = S.e(320, 0, function (n) { svgEl('path', { d: 'M-84 150L0 82L84 150Z', fill: '#FF9DBB', stroke: '#22305A', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, n); }), kapi = S.e(320, 0, function (n) { svgEl('rect', { x: -16, y: 200, width: 32, height: 60, fill: '#C3A8FF', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const pen = S.e(320, 0, function (n) { svgEl('rect', { x: -56, y: 168, width: 28, height: 28, fill: '#B9D5FF', stroke: '#22305A', 'stroke-width': 3.5 }, n); svgEl('rect', { x: 28, y: 168, width: 28, height: 28, fill: '#B9D5FF', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const agac = S.e(520, 0, function (n) { svgEl('rect', { x: -9, y: 206, width: 18, height: 54, fill: '#C9A27A', stroke: '#22305A', 'stroke-width': 3.5 }, n); svgEl('path', { d: 'M-40 206L0 120L40 206Z', fill: '#7ED9B4', stroke: '#22305A', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, n); });
      const gunes = S.e(110, 110, function (n) { svgEl('path', { d: yolD(duzgun(8, 34, -67.5), 0, 0, 1), fill: '#FFD86B', stroke: '#22305A', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, n); });
      S.adim('Öğrendiğimiz şekillerle resim yapabiliriz. Bir ev çizelim. Evin gövdesi için bir kare çizeriz.', 'Evin gövdesi: kare', function () { gir(bs); gir(govde, 600, 3200); });
      S.adim('Çatı için bir üçgen, kapı için bir dikdörtgen çizeriz.', 'Çatı: üçgen · Kapı: dikdörtgen', function () { gir(cati, 600, 300); gir(kapi, 600, 1800); });
      S.adim('Pencereler için iki küçük kare ekleriz.', 'Pencereler: iki kare', function () { gir(pen); });
      S.adim('Yanına bir ağaç: gövdesi dikdörtgen, yaprakları üçgen. Güneşi de sekizgen çizelim.', 'Ağaç: dikdörtgen + üçgen · Güneş: sekizgen', function () { gir(agac, 600, 300); gir(gunes, 600, 3000); });
      seritAdimi(S, ['Üçgen, dörtgen ve öteki şekillerle istediğin resmi çizebilirsin.', 'Şekilleri birleştir, resim yap']);
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Düz çizgiler için cetvel kullanırız.', 'Düz çizgi ve ölçme: cetvel', 'Düz çizgiler için cetvel kullanırız.'],
      ['Şekil çizerken önce köşe noktalarını işaretleriz.', 'Önce köşe noktalarını işaretle.'],
      ['Sonra noktaları sırayla birleştirir, son noktayı ilk noktaya bağlarız.', 'Noktaları sırayla birleştir, şekli kapat.'],
      ['Köşe sayısı kadar nokta, kenar sayısı kadar doğru parçası çizeriz.', 'Kaç köşe, o kadar nokta; kaç kenar, o kadar çizgi']
    ])
  ],
  dene: DeneSayi(function (r) {
    const n1 = r.pick([3, 5, 6]), P1 = r.pick(CZ_SEKIL[n1]), w = r.int(3, 7), h = r.int(1, 3) + (r() < 0.5 ? 0 : 1), hh = h === w ? h - 1 || 2 : h, D = [[1, 1], [1 + w, 1], [1 + w, 1 + hh], [1, 1 + hh]], n4 = r.pick([5, 6, 8]), P4 = r.pick(CZ_SEKIL[n4]), k = r.int(2, n4 - 2);
    return [
      { yonerge: 'Kırmızı noktalar sırayla birleştirilecek. Oluşacak şeklin kaç kenarı olur?', gorsel: kagitSvg(9, 5, [{ P: P1, kapali: false, cizgi: 'none', nokta: true, harf: true }], { noktali: true }), soru: 'Şeklin kaç kenarı olur?', cevap: n1, ipucu: 'Noktaları say: her nokta bir köşedir ve köşe sayısı kadar kenar olur.', tebrik: 'Doğru! ' + n1 + ' nokta, ' + n1 + ' kenar: ' + SEKIL_AD[n1].toLocaleLowerCase('tr') + '.' },
      { yonerge: 'Kareli kâğıttaki dikdörtgenin yatay kenarını ölç. Kare kenarlarını say.', gorsel: kagitSvg(10, 6, [{ P: D, renk: '#B9D5FF' }], {}), soru: 'Yatay kenar kaç birim?', cevap: w, birim: 'birim', ipucu: 'Üst kenar boyunca soldan sağa kare kenarlarını tek tek say.', tebrik: 'Harika! Yatay kenar ' + w + ' birim.' },
      { yonerge: 'Şimdi aynı dikdörtgenin dikey kenarını ölç.', gorsel: kagitSvg(10, 6, [{ P: D, renk: '#FFE4C7' }], {}), soru: 'Dikey kenar kaç birim?', cevap: hh, birim: 'birim', ipucu: 'Sol kenar boyunca yukarıdan aşağıya kare kenarlarını say.', tebrik: 'Doğru! Dikey kenar ' + hh + ' birim.' },
      { yonerge: 'Bu şekil henüz tamamlanmadı. Kaç doğru parçası daha çizilmeli?', gorsel: kagitSvg(9, 5, [{ P: P4.slice(0, k + 1), kapali: false, cizgi: '#1A4CB0' }, { P: P4, kapali: false, cizgi: 'none', nokta: true }], { noktali: true }), soru: 'Kaç doğru parçası daha çizilmeli?', cevap: n4 - k, ipucu: 'Toplam ' + n4 + ' nokta var; şeklin ' + n4 + ' kenarı olacak. Çizilmiş kenarları say ve çıkar.', tebrik: 'Harika! ' + n4 + ' − ' + k + ' = ' + (n4 - k) + ' kenar daha.' }
    ];
  }),
  turler: ['czArac', 'czNokta', 'czKac', 'czKareli', 'czEksik', 'czResim', 'czAdim'],
  bolumTur: [['czArac'], ['czNokta', 'czKac', 'czKareli', 'czEksik', 'czAdim'], ['czResim']]
});

/* ================= MAT.3.3.4 Çevre uzunluğu ================= */
const CV_IZGARA = [
  function (w, h) { return [[1, 1], [1 + w, 1], [1 + w, 1 + h], [1, 1 + h]]; },
  function (w, h) { return [[1, 1], [1 + w, 1], [1 + w, 2], [2, 2], [2, 1 + h], [1, 1 + h]]; },
  function (w, h) { return [[1, 1], [1 + w, 1], [1 + w, 1 + h], [w, 1 + h], [w, 2], [1, 2]]; },
  function (w, h) { return [[1, 2], [2, 2], [2, 1], [w, 1], [w, 2], [1 + w, 2], [1 + w, 1 + h], [1, 1 + h]]; }
];
function cvSekil(r) { const t = r.int(0, 3), w = r.int(t === 3 ? 4 : 3, 7), h = r.int(2, 4); return { P: CV_IZGARA[t](w, h), t: t, w: w, h: h }; }
turEkle('cvKareli', 'MAT.3.3.4', function (r) {
  const v = cvSekil(r), c = izgaraCevre(v.P), s = sayiSecenek(r, c, r.shuffle([c + 2, c - 2, v.w * v.h, c + 4, v.w + v.h, c - 4].filter(function (x) { return x !== c && x > 0; })), 1, 80);
  return { q: 'Kareli kâğıda çizilen şeklin çevre uzunluğu kaç birimdir?', svg: kagitSvg(v.w + 2, v.h + 2, [{ P: v.P, renk: ['#B9D5FF', '#FFE4C7', '#D3F4E4', '#EEE8FF'][v.t] }], {}), gk: JSON.stringify(v.P), opts: s.opts, ans: s.ans, uzun: false, kanit: { P: v.P }, why: 'Şeklin etrafını bir kez dolaşarak kenarlardaki birimleri sayarız. Toplam ' + c + ' birim eder.' };
});
turEkle('cvKenar', 'MAT.3.3.4', function (r) {
  const n = r.pick([3, 4, 4, 5]), P = n === 3 ? r.pick(SEKIL[3]) : n === 4 ? r.pick([SEKIL[4][2], SEKIL[4][3]]) : SEKIL[5][2], l = []; for (let i = 0; i < n; i++) l.push(r.int(3, 18));
  if (n === 3) { l.sort(function (a, b) { return a - b; }); if (l[0] + l[1] <= l[2]) l[2] = l[0] + l[1] - 1; }
  const m = r() < 0.3, c = l.reduce(function (a, b) { return a + b; }, 0), s = sayiSecenek(r, c, r.shuffle([c + 2, c - 2, c + 10, c - l[0], c + l[1], c - 1].filter(function (x) { return x !== c && x > 0; })), 1, 400);
  return { q: 'Kenar uzunlukları şekildeki gibi olan ' + SEKIL_AD[n].toLocaleLowerCase('tr') + ' biçimindeki ' + (m ? 'bahçenin' : 'kartonun') + ' çevre uzunluğu kaç ' + (m ? 'metredir' : 'santimetredir') + '?', svg: kenarliSvg(P, l.map(function (x) { return x + (m ? ' m' : ' cm'); }), r.pick(['#B9D5FF', '#FFE4C7', '#D3F4E4'])), gk: n + l.join('.') + m, opts: s.opts, ans: s.ans, uzun: false, kanit: { l: l }, why: 'Çevre uzunluğu, bütün kenar uzunluklarının toplamıdır: ' + l.join(' + ') + ' = ' + c + (m ? ' m.' : ' cm.') };
});
turEkle('cvDuzgun', 'MAT.3.3.4', function (r) {
  const t = r.int(0, 2); let q, c, why, yan;
  if (t === 0) { const a = r.int(3, 20); c = 4 * a; q = 'Bir kenarı ' + a + ' cm olan kare şeklindeki bir peçetenin çevre uzunluğu kaç santimetredir?'; why = 'Karenin dört kenarı eşittir: ' + [a, a, a, a].join(' + ') + ' = ' + c + ' cm.'; yan = [a * 2, a * 3, c + 4, a * a, c - 2]; }
  else if (t === 1) { const a = r.int(6, 25), b = r.int(2, a - 1); c = 2 * a + 2 * b; q = 'Uzun kenarı ' + a + ' cm, kısa kenarı ' + b + ' cm olan dikdörtgen şeklindeki bir defterin çevre uzunluğu kaç santimetredir?'; why = 'Dikdörtgenin karşılıklı kenarları eşittir: ' + [a, b, a, b].join(' + ') + ' = ' + c + ' cm.'; yan = [a + b, a * b, c + 2, c - 2, 2 * a + b]; }
  else { const a = r.int(4, 15); c = 3 * a; q = 'Üç kenarı da ' + a + ' m olan üçgen şeklindeki bir çiçek tarhının çevre uzunluğu kaç metredir?'; why = 'Üç kenarı toplarız: ' + [a, a, a].join(' + ') + ' = ' + c + ' m.'; yan = [a * 2, a * 4, c + 3, c - 3, a + 3]; }
  const s = sayiSecenek(r, c, r.shuffle(yan.filter(function (x) { return x !== c && x > 0; })), 1, 600);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { t: t }, why: why };
});
turEkle('cvEksik', 'MAT.3.3.4', function (r) {
  const a = r.int(5, 20), b = r.int(5, 20), c = r.int(Math.abs(a - b) + 2, a + b - 2), top = a + b + c, s = sayiSecenek(r, c, r.shuffle([c + 2, c - 2, top - a, top - b, a + b, c + 5].filter(function (x) { return x !== c && x > 0; })), 1, 200);
  return { q: 'Çevre uzunluğu ' + top + ' cm olan bir üçgenin iki kenarı ' + a + ' cm ve ' + b + ' cm\'dir. Üçüncü kenar kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { a: a, b: b, top: top }, why: 'Bilinen iki kenarın toplamı: ' + a + ' + ' + b + ' = ' + (a + b) + '. Çevreden çıkarırız: ' + top + ' − ' + (a + b) + ' = ' + c + ' cm.' };
});
soruListe('cvArac', 'MAT.3.3.4', [
  ['Bir defterin çevre uzunluğunu ölçmek için en uygun araç hangisidir?', 'Cetvel', ['Terazi', 'Ölçü kabı', 'Saat'], 'Defter gibi küçük nesnelerin kenarları cetvelle ölçülür.'],
  ['Sınıfın çevre uzunluğunu ölçmek için en uygun araç hangisidir?', 'Şerit metre', ['30 santimetrelik cetvel', 'Terazi', 'Ölçü kabı'], 'Uzun mesafeler şerit metreyle ölçülür.'],
  ['Bir tabağın (yuvarlak kenarlı) çevre uzunluğu nasıl ölçülür?', 'Kenarına ip dolanır, sonra ip cetvelle ölçülür', ['Tabak teraziye konur', 'Tabağa su doldurulur', 'Tabak yere yuvarlanır ve saat tutulur'], 'Eğri kenarlara cetvel uymaz. Kenara ip dolanır; ipin uzunluğu cetvel ya da mezurayla ölçülür.'],
  ['Aşağıdakilerden hangisi standart olmayan bir uzunluk ölçme aracıdır?', 'Karış', ['Cetvel', 'Şerit metre', 'Mezura'], 'Karış, parmak, adım gibi ölçüler kişiden kişiye değişir; standart değildir.'],
  ['Aşağıdakilerden hangisi standart bir uzunluk ölçme aracıdır?', 'Mezura', ['Karış', 'Kalem boyu', 'Parmak'], 'Cetvel, mezura ve şerit metre herkes için aynı sonucu veren standart araçlardır.'],
  ['İki arkadaş aynı masanın çevresini karışla ölçtü; biri 14, öteki 16 karış buldu. Bunun nedeni nedir?', 'Karış uzunlukları farklıdır', ['Masa ölçüm sırasında büyümüştür', 'İkisi de yanlış saymıştır', 'Masa yuvarlaktır'], 'Karış standart bir ölçü değildir; herkesin karışı farklı uzunluktadır.'],
  ['Bir bahçenin çevre uzunluğu hangi birimle söylenir?', 'Metre', ['Santimetre', 'Gram', 'Litre'], 'Bahçe gibi büyük yerlerin çevresi metre ile ölçülür.'],
  ['Bir kitabın çevre uzunluğu hangi birimle söylenir?', 'Santimetre', ['Metre', 'Kilometre', 'Kilogram'], 'Kitap gibi küçük nesnelerin çevresi santimetre ile ölçülür.'],
  ['Bir şeklin çevre uzunluğu nedir?', 'Şeklin etrafını bir kez dolaşınca gidilen yolun uzunluğu', ['Şeklin içindeki karelerin sayısı', 'Şeklin en uzun kenarı', 'Şeklin köşe sayısı'], 'Çevre uzunluğu, şeklin bütün kenar uzunluklarının toplamıdır.']
]);
turEkle('cvTahmin', 'MAT.3.3.4', function (r) {
  const g = r.int(40, 160), t = r.int(0, 1), ad = r.shuffle(KY_AD).slice(0, 3), NES = r.pick(['masanın', 'kitabın', 'pencerenin', 'tablonun', 'halının']);
  if (t === 0) { const th = g + r.pick([-18, -12, -8, -5, 5, 8, 12, 18]), f = Math.abs(th - g), s = sayiSecenek(r, f, r.shuffle([f + 2, f - 2, th + g, f + 10, f + 5].filter(function (x) { return x !== f && x > 0; })), 1, 400); return { q: ad[0] + ' bir ' + NES + ' çevre uzunluğunu ' + th + ' cm olarak tahmin etti. Mezurayla ölçünce ' + g + ' cm buldu. Tahmin ile ölçüm arasındaki fark kaç santimetredir?', opts: s.opts, ans: s.ans, kanit: { th: th, g: g, t: t }, why: 'Büyük sayıdan küçük sayıyı çıkarırız: ' + Math.max(th, g) + ' − ' + Math.min(th, g) + ' = ' + f + ' cm.' }; }
  const fark = r.shuffle([3, 7, 12, 18, 25]).slice(0, 3), th = fark.map(function (f, i) { return g + (i % 2 ? -f : f); }), en = fark.indexOf(Math.min.apply(null, fark)), opts = ad.slice();
  return { q: 'Bir ' + NES + ' çevre uzunluğu ölçülünce ' + g + ' cm bulundu. ' + ad.map(function (a, i) { return a + ' ' + th[i] + ' cm'; }).join(', ') + ' olarak tahmin etmişti. Kimin tahmini ölçüme en yakındır?', opts: opts, ans: en, kanit: { g: g, th: th, t: t }, why: 'Her tahminin ölçümden farkına bakarız: ' + ad.map(function (a, i) { return a + ' ' + fark[i] + ' cm'; }).join(', ') + '. En küçük fark ' + ad[en] + ' adlı öğrencinindir.' };
});
konu({ id: 'm3-4-4', sinif: 3, ders: 'mat', birim: 3, ad: 'Çevre uzunluğu', cikti: 'MAT.3.3.4',
  bolumler: ['Çevre nedir?', 'Tahmin edelim, ölçelim', 'Kenarları toplayarak çevre'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Çevre nedir?'), u = 42, x0 = 110, y0 = 92, W = 5, H = 3;
      const kagit = S.e(0, 0, function (n) { for (let i = 0; i <= 7; i++) svgEl('path', { d: 'M' + (x0 - u + i * u) + ' ' + (y0 - u / 2) + 'v' + (4 * u), stroke: '#C9D5EC', 'stroke-width': 1.4 }, n); for (let j = 0; j <= 4; j++) svgEl('path', { d: 'M' + (x0 - u) + ' ' + (y0 - u / 2 + j * u) + 'h' + (7 * u), stroke: '#C9D5EC', 'stroke-width': 1.4 }, n); svgEl('rect', { x: x0, y: y0 + u / 2, width: W * u, height: H * u - u, fill: '#D9E8FF', 'fill-opacity': 0.7, stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const K = [[x0, y0 + u / 2], [x0 + W * u, y0 + u / 2], [x0 + W * u, y0 + u / 2 + 2 * u], [x0, y0 + u / 2 + 2 * u]], karinca = S.e(K[0][0], K[0][1], function (n) { svgEl('text', { x: 0, y: 9, 'font-size': 26, 'text-anchor': 'middle' }, n, '🐜'); });
      const e = [sKutu(S, 500, 110, 230, 40, 'mavi', 'Üst kenar: 5 birim', 18, 1), sKutu(S, 500, 156, 230, 40, 'turuncu', 'Sağ kenar: 2 birim', 18, 1), sKutu(S, 500, 202, 230, 40, 'mavi', 'Alt kenar: 5 birim', 18, 1), sKutu(S, 500, 248, 230, 40, 'turuncu', 'Sol kenar: 2 birim', 18, 1)], son = sKutu(S, 320, 296, 420, 34, 'yesil', 'Çevre: 5 + 2 + 5 + 2 = 14 birim', 19, 1);
      S.adim('Merhaba! Bugün çevre uzunluğunu öğreniyoruz. Bir karınca, kareli kâğıttaki bu dikdörtgenin kenarları üzerinde yürüyecek ve başladığı yere dönecek.', 'Merhaba! Karınca dikdörtgenin etrafını bir kez dolaşacak.', function () { gir(bs); gir(kagit); gir(karinca, 500, 3000); });
      S.adim('Üst kenar boyunca beş birim yürüdü. Sağ kenardan iki birim aşağı indi. Alt kenar boyunca beş birim geri geldi. Sol kenardan iki birim yukarı çıktı.', 'Üst 5, sağ 2, alt 5, sol 2 birim.', function () { git(karinca, K[1][0], K[1][1], 1900, 300); gir(e[0], 400, 2000); git(karinca, K[2][0], K[2][1], 1300, 3300); gir(e[1], 400, 4500); git(karinca, K[3][0], K[3][1], 1900, 5600); gir(e[2], 400, 7300); git(karinca, K[0][0], K[0][1], 1300, 8500); gir(e[3], 400, 9700); });
      S.adim('Karıncanın yürüdüğü yol, dikdörtgenin çevresidir. Kenar uzunluklarını toplarız: beş artı iki artı beş artı iki, on dört birim.', 'Çevre: 5 + 2 + 5 + 2 = 14 birim', function () { gir(son); });
    } },
    sResim(1, 'Standart olmayan ölçüler', [
      ['Uzunlukları parmağımızla, karışımızla ya da bir kalemle ölçebiliriz. Bunlar standart olmayan ölçülerdir.', '✋', 'Karış', 'Parmak, karış, kalem: standart olmayan ölçüler.'],
      ['Ama herkesin karışı farklıdır. Aynı masayı ölçen iki kişi farklı sonuç bulabilir.', '✏️', 'Kalem boyu', 'Herkesin karışı farklıdır; sonuçlar değişir.'],
      ['Bu yüzden herkes için aynı sonucu veren standart araçları kullanırız: cetvel, mezura, şerit metre.', '📏', 'Cetvel, mezura, şerit metre', 'Standart araçlar: cetvel, mezura, şerit metre.']
    ], ['Standart araçlarla ölçünce herkes aynı sonucu bulur.', 'Standart araç: herkes için aynı sonuç']),
    sSira(1, 'Çevreyi tahmin et, ölç, karşılaştır', [
      ['Bir nesnenin çevre uzunluğunu bulmak için önce tahmin ederiz.', '🤔', 'Tahmin et'],
      ['Sonra nesnenin kenarına bir ip dolarız.', '🧵', 'İp dola'],
      ['İpi açar, cetvel ya da mezurayla ölçeriz.', '📏', 'İpi ölç'],
      ['En sonunda tahminimizle ölçümü karşılaştırırız.', '⚖️', 'Karşılaştır']
    ], ['Tahmin ettikçe ve ölçtükçe tahminlerimiz ölçüme yaklaşır.', 'Tahmin → ölçüm → karşılaştırma']),
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Kenarları toplayarak çevre'), s1 = sSvg(S, 170, 148, kenarliSvg(SEKIL[3][2], ['5 cm', '7 cm', '6 cm'], '#D3F4E4'), 360), s2 = sSvg(S, 470, 148, kenarliSvg(SEKIL[4][1], ['8 cm', '3 cm', '8 cm', '3 cm'], '#D9E8FF'), 360);
      const e1 = sKutu(S, 170, 252, 250, 40, 'yesil', '5 + 7 + 6 = 18 cm', 20, 1), e2 = sKutu(S, 470, 252, 250, 40, 'mavi', '8 + 3 + 8 + 3 = 22 cm', 20, 1);
      S.adim('Kenar uzunluklarını biliyorsak çevreyi toplayarak buluruz. Bu üçgenin kenarları beş, yedi ve altı santimetre. Toplamı on sekiz santimetre.', 'Üçgen: 5 + 7 + 6 = 18 cm', function () { gir(bs); gir(s1); gir(e1, 500, 5200); });
      S.adim('Bu dikdörtgenin kenarları sekiz, üç, sekiz ve üç santimetre. Toplamı yirmi iki santimetre.', 'Dikdörtgen: 8 + 3 + 8 + 3 = 22 cm', function () { gir(s2); gir(e2, 500, 4200); });
      seritAdimi(S, ['Çevre uzunluğu, bütün kenar uzunluklarının toplamıdır.', 'Çevre = kenarların toplamı']);
    } },
    sKart(2, 'Hangi birim, hangi araç?', [
      ['Küçük nesnelerin çevresini santimetre ile söyleriz ve cetvelle ölçeriz.', 'Kitap, defter: santimetre, cetvel', 'Küçük nesneler: santimetre ve cetvel.'],
      ['Büyük yerlerin çevresini metre ile söyleriz ve şerit metreyle ölçeriz.', 'Sınıf, bahçe: metre, şerit metre', 'Büyük yerler: metre ve şerit metre.'],
      ['Yuvarlak kenarlı nesnelerde ip ya da mezura kullanırız.', 'Tabak, kavanoz: ip ya da mezura']
    ]),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bir şeklin etrafını bir kez dolaşınca gidilen yol, o şeklin çevresidir.', 'Çevre: şeklin etrafını bir kez dolaşma', 'Çevre, şeklin etrafını bir kez dolaşınca gidilen yoldur.'],
      ['Çevre uzunluğu, kenar uzunluklarının toplamıdır.', 'Çevre = bütün kenarların toplamı'],
      ['Karış ve parmak standart değildir; cetvel, mezura ve şerit metre standarttır.', 'Standart: cetvel, mezura, şerit metre'],
      ['Önce tahmin eder, sonra ölçer ve karşılaştırırız.', 'Tahmin et → ölç → karşılaştır']
    ])
  ],
  dene: DeneSayi(function (r) {
    const tur = function (t, y, ip) { let v; do { v = cvSekil(r); } while (v.t !== t); const c = izgaraCevre(v.P); return { yonerge: y, gorsel: kagitSvg(v.w + 2, v.h + 2, [{ P: v.P, renk: ['#B9D5FF', '#FFE4C7', '#D3F4E4', '#EEE8FF'][t] }], {}), soru: 'Çevre kaç birim?', cevap: c, birim: 'birim', ipucu: ip, tebrik: 'Doğru! Şeklin çevresi ' + c + ' birim.' }; };
    const l = [r.int(4, 12), r.int(4, 12), r.int(4, 12)]; l.sort(function (a, b) { return a - b; }); if (l[0] + l[1] <= l[2]) l[2] = l[0] + l[1] - 1;
    return [tur(0, 'Kareli kâğıttaki dikdörtgenin etrafını parmağınla dolaş ve birimleri say.', 'Bir köşeden başla; dört kenarın birimlerini sırayla sayıp topla.'),
      tur(1, 'Bu şeklin kenarları daha fazla. Hiçbir kenarı atlama.', 'Başladığın köşeyi aklında tut. Her kenarın birimlerini say; başladığın yere dönene kadar devam et.'),
      tur(2, 'Bir şekil daha. Dikkatle dolaş.', 'Girintili kenarları da saymayı unutma.'),
      { yonerge: 'Son tur: kenar uzunlukları verilmiş. Topla.', gorsel: kenarliSvg(SEKIL[3][2], l.map(function (x) { return x + ' cm'; }), '#D3F4E4'), soru: 'Üçgenin çevresi kaç santimetre?', cevap: l[0] + l[1] + l[2], birim: 'cm', ipucu: 'Üç kenarı topla: ' + l.join(' + ') + '.', tebrik: 'Harika! ' + l.join(' + ') + ' = ' + (l[0] + l[1] + l[2]) + ' cm.' }];
  }),
  turler: ['cvKareli', 'cvKenar', 'cvDuzgun', 'cvEksik', 'cvArac', 'cvTahmin'],
  bolumTur: [['cvKareli'], ['cvArac', 'cvTahmin'], ['cvKenar', 'cvDuzgun', 'cvEksik']]
});

/* ================= MAT.3.3.5 Sıvıları ölçelim: litre ================= */
turEkle('lsYarim', 'MAT.3.3.5', function (r) {
  const t = r.int(0, 2), n = r.int(1, 9); let q, c, why;
  if (t === 0) { c = 2 * n; q = n + ' litre su kaç tane yarım litrelik şişeyi doldurur?'; why = '1 litre, 2 yarım litre eder. ' + n + ' litre için ' + n + ' + ' + n + ' = ' + c + ' yarım litre gerekir.'; }
  else if (t === 1) { c = n; q = (2 * n) + ' tane yarım litrelik şişedeki su toplam kaç litre eder?'; why = '2 yarım litre 1 litre eder. ' + (2 * n) + ' yarım litre ' + n + ' litre eder.'; }
  else { c = 2 * n + 1; q = n + ' buçuk litre süt kaç tane yarım litrelik bardağı doldurur?'; why = n + ' litre ' + (2 * n) + ' yarım litre eder; yarım litre de 1 bardak: ' + (2 * n) + ' + 1 = ' + c + '.'; }
  const s = sayiSecenek(r, c, r.shuffle([n, 2 * n, c + 1, c - 1, c + 2, n + 2].filter(function (x) { return x !== c && x > 0; })), 1, 60);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { t: t, n: n }, why: why };
});
turEkle('lsKap', 'MAT.3.3.5', function (r) {
  const kap = r.int(3, 6), yarim = r() < 0.4, d = r.int(1, kap - 1) + (yarim ? 0.5 : 0), dog = litreYaz(d);
  const s = secenekKur(r, dog, [litreYaz(d + 1), litreYaz(Math.max(0.5, d - 1)), litreYaz(d + 0.5), litreYaz(Math.max(0.5, d - 0.5)), litreYaz(kap)].filter(function (x) { return x !== dog; }));
  return { q: 'Ölçü kabında ne kadar sıvı vardır?', svg: kapSvg(kap, d, r.pick(['#7FC4FF', '#FFB877', '#B7EDD6'])), gk: kap + '-' + d, opts: s.opts, ans: s.ans, kanit: { kap: kap, d: d }, why: 'Sıvının üst düzeyi ' + (yarim ? Math.floor(d) + ' ile ' + (Math.floor(d) + 1) + ' çizgilerinin tam ortasında; ' : d + ' L çizgisinde; ') + 'kapta ' + dog + ' sıvı vardır. (Kısa çizgiler yarım litreyi gösterir.)' };
});
turEkle('lsIkiKap', 'MAT.3.3.5', function (r) {
  const k = r.int(4, 6); let a, b; do { a = r.int(1, k); b = r.int(1, k); } while (a === b);
  const t = r.int(0, 2), c = t === 0 ? Math.abs(a - b) : t === 1 ? a + b : Math.max(a, b), s = sayiSecenek(r, c, r.shuffle([a + b, Math.abs(a - b), a, b, c + 1, c - 1].filter(function (x) { return x !== c && x > 0; })), 1, 30);
  return { q: ['A kabı ile B kabındaki sıvı miktarları arasındaki fark kaç litredir?', 'A kabı ile B kabındaki sıvılar büyük bir kovaya boşaltılırsa kovada kaç litre sıvı olur?', 'Sıvısı daha çok olan kapta kaç litre sıvı vardır?'][t], svg: ikiKapSvg(k, a, k, b), gk: k + '.' + a + '.' + b + t, opts: s.opts, ans: s.ans, uzun: false, kanit: { a: a, b: b, t: t }, why: 'A kabında ' + a + ' litre, B kabında ' + b + ' litre sıvı var. ' + (t === 0 ? Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + c : t === 1 ? a + ' + ' + b + ' = ' + c : (a > b ? 'A' : 'B') + ' kabında daha çok sıvı var: ' + c) + ' litre.' };
});
const LS_KAP = { az: ['Çay bardağı', 'Su bardağı', 'Çorba kaşığı', 'Fincan', 'Küçük meyve suyu kutusu'], cok: ['Kova', 'Küvet', 'Damacana', 'Akvaryum', 'Benzin bidonu', 'Çamaşır leğeni'] };
turEkle('lsHangi', 'MAT.3.3.5', function (r) {
  const cok = r() < 0.5, d = r.pick(cok ? LS_KAP.cok : LS_KAP.az), s = secenekKur(r, d, r.shuffle(cok ? LS_KAP.az : LS_KAP.cok));
  return { q: 'Aşağıdaki kaplardan hangisi 1 litreden ' + (cok ? 'fazla' : 'az') + ' sıvı alır?', opts: s.opts, ans: s.ans, kanit: { cok: cok }, why: d + ', 1 litreden ' + (cok ? 'çok daha fazla' : 'az') + ' sıvı alır. Büyük bir süt kutusu ya da büyük bir su şişesi yaklaşık 1 litredir.' };
});
turEkle('lsTahmin', 'MAT.3.3.5', function (r) {
  const g = r.int(3, 20), m = r.int(0, 2), th = m === 0 ? g - r.int(1, 2) : m === 1 ? g + r.int(1, 3) : g, KAP = r.pick(['kovanın', 'leğenin', 'bidonun', 'akvaryumun', 'sürahinin']), opts = ['Tahmin, ölçümden azdır', 'Tahmin, ölçümden çoktur', 'Tahmin, ölçüme eşittir'];
  return { q: r.pick(KY_AD) + ' bir ' + KAP + ' ' + th + ' litre su aldığını tahmin etti. 1 litrelik ölçü kabıyla doldurunca kap ' + g + ' litre su aldı. Tahmin için hangisi doğrudur?', opts: opts, ans: th < g ? 0 : th > g ? 1 : 2, uzun: true, kanit: { th: th, g: g }, why: 'Tahmin ' + th + ' litre, ölçüm ' + g + ' litre. ' + th + (th < g ? ' sayısı ' + g + ' sayısından küçük olduğu için tahmin azdır.' : th > g ? ' sayısı ' + g + ' sayısından büyük olduğu için tahmin çoktur.' : ' = ' + g + ' olduğu için tahmin ölçüme eşittir.') };
});
turEkle('lsProblem', 'MAT.3.3.5', function (r) {
  const t = r.int(0, 3); let q, c, why, yan;
  if (t === 0) { const a = r.int(8, 45), b = r.int(5, 40); c = a + b; q = 'Bir depoda ' + a + ' litre su vardı. Depoya ' + b + ' litre su daha eklendi. Depoda kaç litre su oldu?'; why = a + ' + ' + b + ' = ' + c + ' litre.'; yan = [a - b, c + 10, c - 10, c + 1, c - 1]; }
  else if (t === 1) { const a = r.int(20, 90), b = r.int(5, a - 5); c = a - b; q = 'Bir bidonda ' + a + ' litre zeytinyağı vardı. ' + b + ' litresi şişelere dolduruldu. Bidonda kaç litre zeytinyağı kaldı?'; why = a + ' − ' + b + ' = ' + c + ' litre.'; yan = [a + b, c + 10, c - 10, c + 1, c - 1]; }
  else if (t === 2) { const n = r.int(3, 9), k = r.pick([2, 3, 5, 10]); c = n * k; q = 'Her biri ' + k + ' litrelik ' + n + ' bidon su toplam kaç litredir?'; why = n + ' × ' + k + ' = ' + c + ' litre.'; yan = [n + k, c + k, c - k, c + 1, c + 10]; }
  else { const k = r.pick([2, 3, 4, 5]), n = r.int(3, 9); c = n; q = (n * k) + ' litre süt, ' + k + ' litrelik kaplara eşit olarak doldurulacaktır. Kaç kap gerekir?'; why = (n * k) + ' ÷ ' + k + ' = ' + n + ' kap.'; yan = [n * k, n + 1, n - 1, k, n + 2]; }
  const s = sayiSecenek(r, c, r.shuffle(yan.filter(function (x) { return x !== c && x > 0; })), 1, 400);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { t: t }, why: why };
});
turEkle('lsDoldur', 'MAT.3.3.5', function (r) {
  const n = r.int(2, 12), yarim = r() < 0.5, c = yarim ? 2 * n : n, s = sayiSecenek(r, c, r.shuffle([n, 2 * n, c + 1, c - 1, Math.floor(n / 2) || 1, c + 2].filter(function (x) { return x !== c && x > 0; })), 1, 60);
  return { q: n + ' litrelik bir kova, ' + (yarim ? 'yarım' : '1') + ' litrelik bir ölçü kabıyla doldurulacaktır. Ölçü kabı kaç kez doldurulup boşaltılmalıdır?', opts: s.opts, ans: s.ans, kanit: { n: n, yarim: yarim }, why: yarim ? 'Her litre için yarım litrelik kap 2 kez boşaltılır: ' + n + ' + ' + n + ' = ' + c + ' kez.' : 'Her seferinde 1 litre eklenir; ' + n + ' litre için ' + n + ' kez gerekir.' };
});
soruListe('lsBilgi', 'MAT.3.3.5', [
  ['Sıvıları ölçmek için kullanılan standart birim hangisidir?', 'Litre', ['Metre', 'Kilogram', 'Santimetre'], 'Sıvı miktarları litre ile ölçülür.'],
  ['Litrenin sembolü hangisidir?', 'L', ['m', 'kg', 'cm'], 'Litre, L sembolü ile gösterilir.'],
  ['Aşağıdakilerden hangisi litre ile ölçülür?', 'Süt', ['Un', 'Kurdele', 'Elma'], 'Süt bir sıvıdır; sıvılar litre ile ölçülür. Un ve elma tartılır, kurdele uzunluk olarak ölçülür.'],
  ['2 yarım litre kaç litre eder?', '1', ['2', '4', 'Yarım'], 'İki yarım bir bütün eder: 2 yarım litre 1 litredir.'],
  ['Aynı miktardaki su, önce geniş bir kaba sonra dar ve uzun bir kaba boşaltılıyor. Su miktarı için ne söylenebilir?', 'Değişmez', ['Dar kapta artar', 'Geniş kapta artar', 'Dar kapta azalır'], 'Kabın şekli değişse de sıvının miktarı değişmez; yalnızca görünüşü değişir.'],
  ['Bir kabın kaç litre sıvı aldığını ölçmek için hangisi kullanılır?', 'Litrelik ölçü kabı', ['Cetvel', 'Terazi', 'Saat'], 'Sıvılar, üzerinde litre çizgileri olan ölçü kaplarıyla ölçülür.'],
  ['Hangisi yaklaşık 1 litre sıvı alır?', 'Büyük bir süt kutusu', ['Bir çay kaşığı', 'Bir küvet', 'Bir damacana'], 'Büyük süt kutuları genellikle 1 litreliktir.'],
  ['Sıvı miktarını tahmin ettikten sonra ne yapılmalıdır?', 'Ölçü kabıyla ölçüp tahminle karşılaştırmak', ['Sıvıyı dökmek', 'Kabı tartmak', 'Kabın boyunu ölçmek'], 'Önce tahmin edilir, sonra ölçülür ve iki sonuç karşılaştırılır.']
]);
konu({ id: 'm3-4-5', sinif: 3, ders: 'mat', birim: 3, ad: 'Sıvıları ölçelim: litre', cikti: 'MAT.3.3.5',
  bolumler: ['Litre ve yarım litre', 'Tahmin edelim, ölçelim', 'Litre problemleri'],
  sahneler: [
    sResim(0, 'Sıvıları litre ile ölçeriz', [
      ['Merhaba! Bugün sıvıları ölçmeyi öğreniyoruz. Su, süt, meyve suyu gibi sıvıları litre ile ölçeriz. Büyük bir süt kutusu bir litredir.', '🥛', 'Süt kutusu: 1 litre', 'Merhaba! Sıvıları litre ile ölçeriz. Büyük süt kutusu 1 litredir.'],
      ['Küçük bir su şişesi yarım litredir.', '💧', 'Küçük su şişesi: yarım litre'],
      ['Bir kova yaklaşık on litre su alır.', '🪣', 'Kova: yaklaşık 10 litre']
    ], ['Litre, büyük L harfiyle gösterilir.', 'Litre: L']),
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'İki yarım litre, bir litre eder'), bos = S.e(0, 0, function (n) { n.innerHTML = kapIc(150, 86, 2, 0, '#7FC4FF', 96, 170); }), d1 = S.e(0, 0, function (n) { n.innerHTML = kapIc(150, 86, 2, 0.5, '#7FC4FF', 96, 170); }), d2 = S.e(0, 0, function (n) { n.innerHTML = kapIc(150, 86, 2, 1, '#7FC4FF', 96, 170); });
      const e1 = sKutu(S, 470, 130, 270, 48, 'mavi', '1 bardak = yarım litre', 19, 1), e2 = sKutu(S, 470, 192, 270, 48, 'turuncu', '2 bardak = 1 litre', 19, 1), e3 = sKutu(S, 470, 254, 270, 48, 'yesil', '2 yarım litre = 1 L', 21, 1);
      S.adim('Bu ölçü kabının üzerinde litre çizgileri var. Uzun çizgiler tam litreyi, kısa çizgiler yarım litreyi gösterir. Yarım litrelik bir bardak su dökelim.', 'Uzun çizgi: tam litre · Kısa çizgi: yarım litre', function () { gir(bs); gir(bos); gir(d1, 900, 8200); gir(e1, 500, 9000); });
      S.adim('Bir bardak daha dökelim. Su bir litre çizgisine ulaştı.', 'İkinci bardakla su 1 L çizgisine ulaştı.', function () { gir(d2, 900, 1500); gir(e2, 500, 2600); });
      S.adim('Demek ki iki yarım litre, bir litre eder.', '2 yarım litre = 1 litre', function () { gir(e3); });
      seritAdimi(S, ['Bir litrelik kabı doldurmak için yarım litrelik bardağı iki kez boşaltırız.', '1 L = 2 yarım litre']);
    } },
    sSira(1, 'Tahmin et, ölç, karşılaştır', [
      ['Bir kabın kaç litre sıvı aldığını bulmak için önce tahmin ederiz.', '🤔', 'Tahmin et'],
      ['Sonra bir litrelik ölçü kabıyla kabı doldurur ve sayarız.', '🥛', 'Ölç'],
      ['Tahminimiz ölçümden az mı, çok mu, yoksa eşit mi? Karşılaştırırız.', '⚖️', 'Karşılaştır']
    ], ['Kabın şekli değişse de içindeki sıvının miktarı değişmez.', 'Kap değişir, miktar değişmez']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Ölçü kabını okuyalım'), k1 = S.e(0, 0, function (n) { n.innerHTML = kapIc(110, 78, 5, 3, '#7FC4FF', 100, 190); }), k2 = S.e(0, 0, function (n) { n.innerHTML = kapIc(390, 78, 5, 3.5, '#FFB877', 100, 190); });
      const e1 = sKutu(S, 160, 296, 220, 34, 'mavi', '3 litre', 20, 1), e2 = sKutu(S, 440, 296, 220, 34, 'turuncu', '3 buçuk litre', 20, 1);
      S.adim('Kaptaki sıvının üst düzeyine göz hizasından bakarız. Soldaki kapta sıvı, üç litre çizgisinde: kapta üç litre sıvı var.', 'Sıvı 3 L çizgisinde: 3 litre', function () { gir(bs); gir(k1); gir(e1, 500, 5200); });
      S.adim('Sağdaki kapta sıvı, üç ile dört çizgilerinin tam ortasındaki kısa çizgide: üç buçuk litre.', 'Sıvı 3 ile 4 arasındaki kısa çizgide: 3 buçuk litre', function () { gir(k2); gir(e2, 500, 5200); });
    } },
    sYazi(2, 'Litre problemleri', [
      ['Litreyle de toplama, çıkarma, çarpma ve bölme yaparız. On iki litre suya sekiz litre eklersek yirmi litre olur.', '12 L + 8 L = 20 L', { kutu: 'mavi' }],
      ['Beş litrelik üç bidon, on beş litre eder.', '3 × 5 L = 15 L', { kutu: 'turuncu' }],
      ['Beş litrelik kovayı bir litrelik kapla beş kez, yarım litrelik bardakla on kez doldururuz.', '5 L kova: 1 L ile 5 kez · yarım L ile 10 kez', { kutu: 'yesil' }]
    ], ['Küçük kapla doldurmak için daha çok sayıda boşaltma gerekir.', 'Kap küçüldükçe sayı artar']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Sıvıları litre ile ölçeriz; litre L harfiyle gösterilir.', 'Sıvılar litre (L) ile ölçülür.', 'Sıvıları litre ile ölçeriz.'],
      ['İki yarım litre bir litre eder.', '2 yarım litre = 1 litre'],
      ['Önce tahmin eder, sonra ölçer ve karşılaştırırız.', 'Tahmin et → ölç → karşılaştır'],
      ['Kabın şekli değişse de sıvının miktarı değişmez.', 'Kap değişir, miktar değişmez']
    ])
  ],
  dene: DeneSayi(function (r) {
    const k1 = r.int(4, 6), d1 = r.int(1, k1 - 1), k2 = r.int(4, 6), a = r.int(1, k2 - 1), b = r.int(1, k2), n3 = r.int(2, 6), n4 = r.int(3, 8);
    return [
      { yonerge: 'Ölçü kabına bak. Sıvının üst düzeyi hangi çizgide?', gorsel: kapSvg(k1, d1, '#7FC4FF'), soru: 'Kapta kaç litre sıvı var?', cevap: d1, birim: 'L', ipucu: 'Sıvının üst kenarının hizasındaki sayıyı oku.', tebrik: 'Doğru! Kapta ' + d1 + ' litre sıvı var.' },
      { yonerge: 'İki kaptaki sıvıyı topla.', gorsel: ikiKapSvg(k2, a, k2, b), soru: 'İki kapta toplam kaç litre sıvı var?', cevap: a + b, birim: 'L', ipucu: 'A kabında ' + a + ' litre var. B kabını oku ve ikisini topla.', tebrik: 'Harika! ' + a + ' + ' + b + ' = ' + (a + b) + ' litre.' },
      { yonerge: 'Yarım litreleri düşün: 1 litre, 2 yarım litredir.', soru: n3 + ' litre su kaç tane yarım litrelik şişeyi doldurur?', cevap: 2 * n3, ipucu: 'Her litre için 2 şişe gerekir: ' + n3 + ' + ' + n3 + '.', tebrik: 'Doğru! ' + n3 + ' litre, ' + (2 * n3) + ' yarım litre eder.' },
      { yonerge: 'Son tur: bir litre problemi.', soru: 'Her biri 5 litrelik ' + n4 + ' bidon su toplam kaç litredir?', cevap: 5 * n4, birim: 'L', ipucu: n4 + ' tane 5: ' + n4 + ' × 5.', tebrik: 'Harika! ' + n4 + ' × 5 = ' + (5 * n4) + ' litre.' }
    ];
  }),
  turler: ['lsYarim', 'lsKap', 'lsIkiKap', 'lsHangi', 'lsTahmin', 'lsProblem', 'lsDoldur', 'lsBilgi'],
  bolumTur: [['lsYarim', 'lsBilgi', 'lsHangi'], ['lsKap', 'lsIkiKap', 'lsTahmin'], ['lsProblem', 'lsDoldur']]
});
