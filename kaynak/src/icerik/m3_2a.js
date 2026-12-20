/* ===== 3. sınıf Matematik · 2. Tema: Sayılar ve Nicelikler (2) — kesirler =====
   MAT.3.1.9 Bütün, yarım ve çeyrek · MAT.3.1.10 Birim kesirler · MAT.3.1.11 Pay ve payda */
BIRIM['3|mat'][1] = '2. Tema: Sayılar ve Nicelikler (2)';

/* Kesir gösterme sahnesi: bütün → eş parçalara bölme → boyama → kesir yazısı.
   o = { tip, payda, pay, ad (alttaki sözcük), giris, bol, boya, yaz: [say, alt?], serit:[say, yazı] } */
function sKesirGoster(b, baslik, o) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), cub = o.tip === 'cubuk', x = 215, y = 178, R = cub ? 0 : 82, ek = cub ? { W: 300, H: 84 } : null;
    const butun = sKesirModel(S, x, y, o.tip, 1, 0, R, null, ek), bolunmus = sKesirModel(S, x, y, o.tip, o.payda, 0, R, null, ek), boyali = sKesirModel(S, x, y, o.tip, o.payda, o.pay, R, null, ek);
    const kesir = sKesirYazi(S, 480, 150, o.pay, o.payda, 58, '#1A4CB0'), ad = o.ad ? S.e(480, 262, function (n) { kutuCiz(n, 0, 0, 190, 42, 'sari', o.ad, 22, 1); }) : null;
    S.adim(o.giris[0], o.giris[1], function () { gir(bs); gir(butun); });
    S.adim(o.bol[0], o.bol[1], function () { gir(bolunmus, 700); cik(butun, 700, 300); });
    S.adim(o.boya[0], o.boya[1], function () { gir(boyali, 700); });
    S.adim(o.yaz[0], o.yaz[1], function () { gir(kesir); if (ad) gir(ad, 600, 500); });
    seritAdimi(S, o.serit);
  } };
}
/* Kesir şeritleri: alt alta şeritler, her birinde bir parça boyalı. liste: [[say, payda, alt?], ...] */
function sKesirSerit(b, baslik, liste, giris, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), n = liste.length, ara = Math.min(52, 220 / n), y0 = (serit ? 182 : 196) - (n - 1) * ara / 2;
    const el = liste.map(function (l, i) { return [sKesirModel(S, 262, y0 + i * ara, 'cubuk', l[1], 1, 0, null, { W: 400, H: Math.min(36, ara - 12) }), sKesirYazi(S, 520, y0 + i * ara - 3, 1, l[1], Math.min(21, ara * 0.42), '#1A4CB0')]; });
    if (giris) S.adim(giris[0], giris[1], function () { gir(bs); });
    liste.forEach(function (l, i) { S.adim(l[0], l[2], function () { if (!giris && i === 0) gir(bs); gir(el[i][0]); gir(el[i][1], 500, 350); }); });
    seritAdimi(S, serit);
  } };
}
/* Sayı doğrusunda kesir: 0-1 arası payda eş aralık; isaretler sırayla belirir. adimlar: [[say, pay | null, alt?], ...] */
function sKesirDogru(b, baslik, payda, adimlar, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), x0 = 70, x1 = 570, y = 190, taban = S.e(0, 0, function (n) { n.innerHTML = kesirDogruIc(payda, null, x0, x1, y); });
    let ilk = true;
    adimlar.forEach(function (a) {
      let e = null;
      if (a[1] !== null && a[1] !== undefined) { const x = x0 + (x1 - x0) * a[1] / payda; e = S.e(x, y, function (n) { svgEl('circle', { cx: 0, cy: 0, r: 10, fill: '#E0392B', stroke: '#FFFFFF', 'stroke-width': 3 }, n); kesirYaziCiz(n, 0, -62, a[1], payda, 22, '#B3261E'); }); }
      const bas = ilk; ilk = false;
      S.adim(a[0], a[2], function () { if (bas) { gir(bs); gir(taban); } if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}

/* ================= MAT.3.1.9 Bütün, yarım ve çeyrek ================= */
const KY_NESNE = [['elma', 'elmayı', 'elmanın'], ['ekmek', 'ekmeği', 'ekmeğin'], ['pizza', 'pizzayı', 'pizzanın'], ['pasta', 'pastayı', 'pastanın'], ['kek', 'keki', 'kekin'], ['karpuz', 'karpuzu', 'karpuzun'], ['börek', 'böreği', 'böreğin']];
const KY_AD = ['Elif', 'Can', 'Zeynep', 'Mert', 'Defne', 'Emir', 'Ada', 'Ali', 'Nil', 'Efe'];
const KY_DURUM = [[2, 1, 'Yarım'], [4, 1, 'Çeyrek'], [4, 2, 'Yarım'], [2, 2, 'Bütün'], [4, 4, 'Bütün'], [4, 3, 'Üç çeyrek']];
function kyNeden(v) { return v[0] === v[1] ? 'Şeklin bütün parçaları boyalıdır: bütün.' : 'Şekil ' + v[0] + ' eş parçaya bölünmüş, ' + v[1] + ' parçası boyalıdır: ' + (v[0] === 4 && v[1] === 2 ? 'iki çeyrek bir yarım eder.' : v[2].toLocaleLowerCase('tr') + '.'); }
turEkle('kyResim', 'MAT.3.1.9', function (r) {
  const tip = r.pick(['daire', 'kare', 'cubuk']), v = r.pick(KY_DURUM.concat([KY_DURUM[0], KY_DURUM[1]])), s = secenekKur(r, v[2], ['Yarım', 'Çeyrek', 'Bütün', 'Üç çeyrek'].filter(function (x) { return x !== v[2]; }));
  return { q: 'Şeklin boyalı kısmı aşağıdakilerden hangisidir?', svg: kesirSvg(tip, v[0], v[1]), gk: tip + v[0] + v[1], opts: s.opts, ans: s.ans, kanit: { payda: v[0], pay: v[1] }, why: kyNeden(v) };
});
turEkle('kyGosterim', 'MAT.3.1.9', function (r) {
  const v = r.pick([['Yarım', '1/2', ['1/4', '2/1', '1/3']], ['Çeyrek', '1/4', ['1/2', '4/1', '1/3']], ['Bütün', r.pick(['2/2', '4/4']), ['1/2', '1/4', '2/4']]]), yon = r.int(0, 2);
  if (yon === 0) { const s = secenekKur(r, v[1], v[2]); return { q: v[0] + ' aşağıdaki kesirlerden hangisiyle gösterilir?', ses: v[0] + ' aşağıdaki kesirlerden hangisiyle gösterilir?', opts: s.opts, ans: s.ans, why: v[0] + ', ' + v[1] + ' kesriyle gösterilir. Alttaki sayı bütünün kaç eş parçaya bölündüğünü, üstteki sayı kaç parça alındığını gösterir.' }; }
  if (yon === 1) { const s = secenekKur(r, v[0], ['Yarım', 'Çeyrek', 'Bütün', 'Üç çeyrek'].filter(function (x) { return x !== v[0]; })); return { q: v[1] + ' kesri aşağıdakilerden hangisini gösterir?', opts: s.opts, ans: s.ans, why: v[1] + ' kesri ' + v[0].toLocaleLowerCase('tr') + ' demektir.' }; }
  const p = v[1].split('/'), s2 = secenekKur(r, v[1], v[2]);
  return { q: 'Bir bütün ' + p[1] + ' eş parçaya bölündü ve ' + p[0] + ' parçası alındı. Alınan kısım hangi kesirle gösterilir?', opts: s2.opts, ans: s2.ans, why: 'Alta eş parça sayısı (' + p[1] + '), üste alınan parça sayısı (' + p[0] + ') yazılır: ' + v[1] + '. Bu kesir ' + v[0].toLocaleLowerCase('tr') + ' demektir.' };
});
turEkle('kyKac', 'MAT.3.1.9', function (r) {
  const N = r.pick(KY_NESNE)[0], t = r.int(0, 5); let q, c, why;
  if (t === 0) { const n = r.int(1, 9); c = 2 * n; q = n + ' bütün ' + N + ' kaç yarım ' + N + ' eder?'; why = 'Bir bütünde 2 yarım vardır. ' + n + ' bütünde ' + n + ' × 2 = ' + c + ' yarım olur.'; }
  else if (t === 1) { const n = r.int(1, 6); c = 4 * n; q = n + ' bütün ' + N + ' kaç çeyrek ' + N + ' eder?'; why = 'Bir bütünde 4 çeyrek vardır. ' + n + ' bütünde ' + n + ' × 4 = ' + c + ' çeyrek olur.'; }
  else if (t === 2) { const k = 2 * r.int(1, 9); c = k / 2; q = k + ' yarım ' + N + ' kaç bütün ' + N + ' eder?'; why = 'İki yarım bir bütün eder. ' + k + ' yarım ikişer ikişer birleştirilince ' + c + ' bütün olur.'; }
  else if (t === 3) { const k = 4 * r.int(1, 5); c = k / 4; q = k + ' çeyrek ' + N + ' kaç bütün ' + N + ' eder?'; why = 'Dört çeyrek bir bütün eder. ' + k + ' çeyrek dörder dörder birleştirilince ' + c + ' bütün olur.'; }
  else if (t === 4) { const k = 2 * r.int(1, 8); c = k / 2; q = k + ' çeyrek ' + N + ' kaç yarım ' + N + ' eder?'; why = 'İki çeyrek bir yarım eder. ' + k + ' çeyrek ikişer ikişer birleştirilince ' + c + ' yarım olur.'; }
  else { const n = r.int(1, 8); c = 2 * n; q = n + ' yarım ' + N + ' kaç çeyrek ' + N + ' eder?'; why = 'Bir yarımda 2 çeyrek vardır. ' + n + ' yarımda ' + n + ' × 2 = ' + c + ' çeyrek olur.'; }
  const s = sayiSecenek(r, c, [c + 1, c - 1, c * 2, c + 2, Math.floor(c / 2)], 1, 100);
  return { q: q, opts: s.opts, ans: s.ans, why: why, kanit: { t: t } };
});
const KY_ES = ['Evet; çünkü iki parça birbirine eştir.', 'Hayır; çünkü parçalar birbirine eş değildir.', 'Hayır; çünkü yarım için dört parça gerekir.', 'Evet; çünkü parçaların eş olması gerekmez.'];
turEkle('kyEs', 'MAT.3.1.9', function (r) {
  const tip = r.pick(['daire', 'cubuk']), es = r() < 0.5, opts = r.shuffle(KY_ES);
  return { q: 'Şekil iki parçaya bölünmüş ve bir parçası boyanmıştır. Boyalı kısım şeklin yarısı mıdır?', svg: kesirSvg(tip, 2, 1, es ? null : { esDegil: true }), gk: tip + (es ? 'e' : 'd'), opts: opts, ans: opts.indexOf(KY_ES[es ? 0 : 1]), uzun: true, kanit: { es: es },
    why: es ? 'İki parça birbirine eştir. Bütün iki eş parçaya bölündüğünde her parça yarımdır.' : 'Parçalar eş değildir; biri ötekinden büyüktür. Yarım diyebilmek için bütünün iki eş parçaya bölünmesi gerekir.' };
});
turEkle('kyProblem', 'MAT.3.1.9', function (r) {
  const N = r.pick(KY_NESNE), ad = r.pick(KY_AD), t = r.int(0, 5), YEDI = ['Yarısını', 'Çeyreğini', 'Üç çeyreğini', 'Tamamını'], KALDI = ['Yarısı', 'Çeyreği', 'Üç çeyreği', 'Tamamı']; let q, d, l, why;
  if (t <= 3) {
    const v = [[2, 1, 0], [4, 1, 1], [4, 2, 0], [4, 3, 2]][t]; l = YEDI; d = YEDI[v[2]];
    q = ad + ' bir ' + N[1] + ' ' + v[0] + ' eş parçaya böldü ve ' + v[1] + ' parçasını yedi. ' + ad + ' ' + N[2] + ' ne kadarını yedi?';
    why = N[2].charAt(0).toLocaleUpperCase('tr') + N[2].slice(1) + ' ' + v[0] + ' eş parçasından ' + v[1] + ' parçası yenmiştir: ' + (t === 2 ? 'iki çeyrek bir yarım eder; yarısını yemiştir.' : d.toLocaleLowerCase('tr') + ' yemiştir.');
  } else if (t === 4) { l = KALDI; d = KALDI[2]; q = 'Bir ' + N[2] + ' çeyreği yendi. Geriye ' + N[2] + ' ne kadarı kaldı?'; why = 'Bir bütün dört çeyrektir. Bir çeyreği yenince geriye üç çeyreği kalır.'; }
  else { l = KALDI; d = KALDI[0]; q = 'Bir ' + N[2] + ' yarısı yendi. Geriye ' + N[2] + ' ne kadarı kaldı?'; why = 'Bir bütün iki yarımdır. Yarısı yenince geriye öteki yarısı kalır.'; }
  const s = secenekKur(r, d, l.filter(function (x) { return x !== d; }));
  return { q: q, opts: s.opts, ans: s.ans, why: why, kanit: { t: t } };
});
turEkle('kyKarsilastir', 'MAT.3.1.9', function (r) {
  const N = r.pick(KY_NESNE), v = r.pick([['yarısı', 'çeyreği', 0], ['çeyreği', 'yarısı', 1], ['tamamı', 'yarısı', 0], ['yarısı', 'tamamı', 1], ['iki çeyreği', 'yarısı', 2], ['üç çeyreği', 'yarısı', 0], ['çeyreği', 'üç çeyreği', 1], ['dört çeyreği', 'tamamı', 2]]);
  const A = buyuk(v[0]), B = buyuk(v[1]), opts = r.shuffle([A, B, 'İkisi eşittir']);
  return { q: 'Aynı ' + N[2] + ' ' + v[0] + ' mı, ' + v[1] + ' mı daha büyüktür?', opts: opts, ans: opts.indexOf([A, B, 'İkisi eşittir'][v[2]]),
    why: 'Bir bütün iki yarım ya da dört çeyrektir. Yarım, iki çeyreğe eşittir. Buna göre ' + (v[2] === 2 ? v[0] + ' ile ' + v[1] + ' birbirine eşittir.' : (v[2] === 0 ? v[0] : v[1]) + ' daha büyüktür.') };
});
konu({ id: 'm3-2-1', sinif: 3, ders: 'mat', birim: 1, ad: 'Bütün, yarım ve çeyrek', cikti: 'MAT.3.1.9',
  bolumler: ['Bütün ve yarım', 'Çeyrek', 'Kesirle gösterelim'],
  sahneler: [
    sKesirGoster(0, 'Bütün ve yarım', { tip: 'daire', payda: 2, pay: 1, ad: 'yarım',
      giris: ['Merhaba! Bugün bütün, yarım ve çeyreği öğreniyoruz. Bu bir pizza. Hiç kesilmemiş: buna bütün diyoruz.', 'Merhaba! Bu pizza hiç kesilmemiş: buna bütün diyoruz.'],
      bol: ['Pizzayı tam ortasından kesip iki eş parçaya bölelim.', 'Pizzayı tam ortasından kesip iki eş parçaya bölelim.'],
      boya: ['İki eş parçadan birini boyadım. Bu parça pizzanın yarısıdır.', 'İki eş parçadan biri: pizzanın yarısı.'],
      yaz: ['Yarımı kesirle böyle gösteririz. Alttaki iki, bütünün iki eş parçaya bölündüğünü; üstteki bir, bir parça aldığımızı gösterir.', 'Yarımın kesir gösterimi: altta 2 (iki eş parça), üstte 1 (bir parça).'],
      serit: ['Bir bütün iki eş parçaya bölünürse her parça yarımdır.', 'Bütün ÷ 2 eş parça = yarım'] }),
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Parçalar eş olmalı'), a = sKesirModel(S, 180, 170, 'daire', 2, 1, 74), c = sKesirModel(S, 460, 170, 'daire', 2, 1, 74, null, { esDegil: true });
      const ea = S.e(180, 276, function (n) { kutuCiz(n, 0, 0, 230, 40, 'yesil', 'Eş parçalar: yarım', 19, 1); }), ec = S.e(460, 276, function (n) { kutuCiz(n, 0, 0, 250, 40, 'pembe', 'Eş değil: yarım değil', 19, 1); });
      S.adim('Dikkat! Yarım diyebilmek için parçaların eş olması gerekir. Soldaki şekilde iki parça tam aynı büyüklükte.', 'Yarım diyebilmek için parçalar eş olmalı. Soldaki şekilde iki parça aynı büyüklükte.', function () { gir(bs); gir(a); gir(ea, 500, 500); });
      S.adim('Sağdaki şekil de iki parçaya bölünmüş; ama parçalardan biri daha küçük. Bu yüzden boyalı kısım yarım değildir.', 'Sağdaki şekilde parçalardan biri daha küçük: boyalı kısım yarım değil.', function () { gir(c); gir(ec, 500, 500); });
      seritAdimi(S, ['Kesirlerde parçalar her zaman eş olmalıdır.', 'Parçalar eş olmalı']);
    } },
    sKesirGoster(1, 'Çeyrek', { tip: 'kare', payda: 4, pay: 1, ad: 'çeyrek',
      giris: ['Şimdi kare biçiminde bir böreğimiz var. Bu börek bir bütün.', 'Kare biçiminde bir börek: bir bütün.'],
      bol: ['Böreği dört eş parçaya bölelim.', 'Böreği dört eş parçaya bölelim.'],
      boya: ['Dört eş parçadan birini boyadım. Bu parça böreğin çeyreğidir.', 'Dört eş parçadan biri: böreğin çeyreği.'],
      yaz: ['Çeyreği kesirle böyle gösteririz: altta dört, üstte bir. Dörtte bir diye okuruz.', 'Çeyreğin kesir gösterimi: altta 4, üstte 1. "Dörtte bir" diye okunur.'],
      serit: ['Bir bütün dört eş parçaya bölünürse her parça çeyrektir.', 'Bütün ÷ 4 eş parça = çeyrek'] }),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Çeyrekleri birleştirelim'), m = [1, 2, 3, 4].map(function (k, i) { return sKesirModel(S, 110 + i * 140, 160, 'daire', 4, k, 54); });
      const et = ['1 çeyrek', '2 çeyrek = yarım', '3 çeyrek', '4 çeyrek = bütün'].map(function (t, i) { return S.e(110 + i * 140, 244, function (n) { metinCiz(n, 0, 0, t, 17, 134, '#22305A', 2); }); });
      S.adim('Çeyrekleri sayalım. Bir çeyrek.', 'Bir çeyrek.', function () { gir(bs); gir(m[0]); gir(et[0], 500, 300); });
      S.adim('İki çeyrek yan yana gelince yarım eder.', 'İki çeyrek bir yarım eder.', function () { gir(m[1]); gir(et[1], 500, 300); });
      S.adim('Üç çeyrek, yarımdan büyük ama bütünden küçüktür.', 'Üç çeyrek: yarımdan büyük, bütünden küçük.', function () { gir(m[2]); gir(et[2], 500, 300); });
      S.adim('Dört çeyrek birleşince bütün olur.', 'Dört çeyrek bir bütün eder.', function () { gir(m[3]); gir(et[3], 500, 300); });
      seritAdimi(S, ['İki çeyrek bir yarım, dört çeyrek bir bütün eder.', '2 çeyrek = yarım · 4 çeyrek = bütün']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Kesir nasıl yazılır?'), k = sKesirYazi(S, 190, 170, 1, 4, 84, '#1A4CB0');
      const u = S.e(420, 118, function (n) { kutuCiz(n, 0, 0, 330, 46, 'turuncu', 'Üstte: aldığımız parça sayısı', 18, 1); }), o = S.e(420, 178, function (n) { kutuCiz(n, 0, 0, 330, 46, 'gri', 'Ortada: kesir çizgisi', 18, 1); }), a = S.e(420, 238, function (n) { kutuCiz(n, 0, 0, 330, 46, 'mavi', 'Altta: eş parça sayısı', 18, 1); });
      S.adim('Kesir yazarken üç şey kullanırız. Ortada kesir çizgisi vardır.', 'Kesirde ortada kesir çizgisi bulunur.', function () { gir(bs); gir(k); gir(o, 500, 500); });
      S.adim('Çizginin altına bütünün kaç eş parçaya bölündüğünü yazarız. Burada dört.', 'Çizginin altına eş parça sayısı yazılır: 4.', function () { gir(a); });
      S.adim('Çizginin üstüne kaç parça aldığımızı yazarız. Burada bir. Böylece dörtte bir, yani çeyrek yazmış olduk.', 'Çizginin üstüne alınan parça sayısı yazılır: 1. Dörtte bir, yani çeyrek.', function () { gir(u); });
      seritAdimi(S, ['Yarım ikide bir, çeyrek dörtte bir diye de okunur.', 'Yarım: ikide bir · Çeyrek: dörtte bir']);
    } },
    sKart(2, 'Çevremizde yarım ve çeyrek', [
      ['Yarım ve çeyreği her gün kullanırız. Fırından yarım ekmek ya da çeyrek ekmek alabiliriz.', 'Fırında: yarım ekmek, çeyrek ekmek', 'Yarım ve çeyreği her gün kullanırız: yarım ekmek, çeyrek ekmek.'],
      ['Saatte yarım saat ve çeyrek saat deriz.', 'Saatte: yarım saat, çeyrek saat'],
      ['Manavdan yarım kilo elma, çeyrek karpuz isteyebiliriz.', 'Alışverişte: yarım kilo elma, çeyrek karpuz']
    ], ['Yarım ve çeyrek her zaman bir bütünün eş parçalarıdır.', 'Yarım ve çeyrek: bütünün eş parçaları']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Bütün iki eş parçaya bölünürse her parça yarımdır.', 'Bütün 2 eş parçaya bölünür → her parça yarım', 'Bütün iki eş parçaya bölünürse her parça yarımdır.'],
      ['Bütün dört eş parçaya bölünürse her parça çeyrektir.', 'Bütün 4 eş parçaya bölünür → her parça çeyrek'],
      ['İki çeyrek bir yarım, dört çeyrek bir bütün eder.', '2 çeyrek = 1 yarım · 4 çeyrek = 1 bütün'],
      ['Kesirde altta eş parça sayısı, üstte alınan parça sayısı yazar.', 'Altta eş parça sayısı, üstte alınan parça sayısı']
    ])
  ],
  dene: DeneSecim(function (r) {
    const sira = r.shuffle([KY_DURUM[0], KY_DURUM[1], KY_DURUM[2], r.pick([KY_DURUM[3], KY_DURUM[4], KY_DURUM[5]])]);
    return sira.map(function (v, i) {
      const tip = r.pick(['daire', 'kare', 'cubuk']), s = secenekKur(r, v[2], ['Yarım', 'Çeyrek', 'Bütün', 'Üç çeyrek'].filter(function (x) { return x !== v[2]; }));
      return { yonerge: i === 0 ? 'Şekle bak: kaç eş parçaya bölünmüş, kaç parçası boyalı? Boyalı kısmın adını seç.' : 'Sıradaki şekil. Önce eş parçaları, sonra boyalı parçaları say.', gorsel: kesirSvg(tip, v[0], v[1]), soru: 'Boyalı kısım hangisidir?', secenekler: s.opts, dogru: s.ans,
        ipucu: 'Şekil ' + v[0] + ' eş parçaya bölünmüş. Boyalı parçaları say: 2 eş parçadan 1 tanesi yarım, 4 eş parçadan 1 tanesi çeyrektir.', tebrik: 'Doğru! ' + kyNeden(v) };
    });
  }),
  turler: ['kyResim', 'kyGosterim', 'kyKac', 'kyEs', 'kyProblem', 'kyKarsilastir'],
  bolumTur: [['kyEs', 'kyResim'], ['kyResim', 'kyKac', 'kyKarsilastir'], ['kyGosterim', 'kyProblem']]
});

/* ================= MAT.3.1.10 Birim kesirler ================= */
const BK_PAYDA = [2, 3, 4, 5, 6, 8, 10];
function birimOku(n) { return buyuk(PAYDA_OKU[n]) + ' bir'; }
turEkle('bkResim', 'MAT.3.1.10', function (r) {
  const n = r.pick(BK_PAYDA), tip = r.pick(['daire', 'cubuk']), d = '1/' + n, s = secenekKur(r, d, ['1/' + (n + 1), n + '/1', '1/' + (n + 2), '1/' + (n - 1)].filter(function (x) { return x !== '1/1' && x !== '1/0'; }));
  return { q: 'Şeklin boyalı kısmı hangi kesirle gösterilir?', svg: kesirSvg(tip, n, 1), gk: tip + n, opts: s.opts, ans: s.ans, kanit: { payda: n, pay: 1 }, why: 'Şekil ' + n + ' eş parçaya bölünmüş, 1 parçası boyalıdır: ' + d + ' (' + birimOku(n).toLocaleLowerCase('tr') + ').' };
});
turEkle('bkOku', 'MAT.3.1.10', function (r) {
  const n = r.pick(BK_PAYDA), d = birimOku(n), baska = r.pick(BK_PAYDA.filter(function (x) { return x !== n; }));
  if (r() < 0.5) { const s = secenekKur(r, d, ['Birde ' + oku(n), buyuk(PAYDA_OKU[n]) + ' ' + oku(n), birimOku(baska)]); return { q: '1/' + n + ' kesri nasıl okunur?', ses: 'Bu kesir nasıl okunur?', opts: s.opts, ans: s.ans, why: 'Önce alttaki sayı, sonra üstteki sayı okunur: ' + d.toLocaleLowerCase('tr') + '.' }; }
  const s = secenekKur(r, '1/' + n, [n + '/1', '1/' + baska, n + '/' + n]);
  return { q: '"' + d + '" diye okunan kesir hangisidir?', opts: s.opts, ans: s.ans, why: '"' + d + '" denince altta ' + n + ', üstte 1 yazılır: 1/' + n + '.' };
});
turEkle('bkKarsilastir', 'MAT.3.1.10', function (r) {
  const l = r.shuffle(BK_PAYDA).slice(0, 4), buyukIste = r() < 0.5, hedef = buyukIste ? Math.min.apply(null, l) : Math.max.apply(null, l), N = r.pick(['pastadan', 'pizzadan', 'ekmekten', 'kekten', 'börekten']);
  const opts = l.map(function (n) { return '1/' + n; });
  return { q: 'Aynı büyüklükteki dört ' + N.replace(/d[ae]n$|t[ae]n$/, '') + ' farklı sayıda eş dilime ayrılıyor. Aşağıdaki dilimlerden hangisi en ' + (buyukIste ? 'büyüktür' : 'küçüktür') + '?', opts: opts, ans: l.indexOf(hedef), kanit: { l: l, buyuk: buyukIste },
    why: 'Bütün ne kadar çok parçaya bölünürse parçalar o kadar küçülür. En ' + (buyukIste ? 'az parçaya bölünen bütünün dilimi en büyüktür' : 'çok parçaya bölünen bütünün dilimi en küçüktür') + ': 1/' + hedef + '.' };
});
turEkle('bkParca', 'MAT.3.1.10', function (r) {
  const n = r.pick(BK_PAYDA.concat([7, 9, 12])), N = r.pick(['şerit', 'pasta', 'tarla', 'çikolata', 'kâğıt']);
  if (r() < 0.55) { const s = secenekKur(r, '1/' + n, [n + '/1', '1/' + (n + 1), n + '/' + n, '1/' + (n - 1)].filter(function (x) { return x !== '1/1'; })); return { q: 'Bir ' + N + ' ' + n + ' eş parçaya bölündü. Bu parçalardan biri hangi kesirle gösterilir?', opts: s.opts, ans: s.ans, kanit: { n: n }, why: n + ' eş parçadan 1 tanesi: altta ' + n + ', üstte 1 yazılır. Kesir 1/' + n + ' olur.' }; }
  const s = sayiSecenek(r, n, [n + 1, n - 1, 1, n * 2], 1, 30);
  return { q: 'Bir ' + N + ' eş parçalara bölündü. Parçalardan biri 1/' + n + ' kesriyle gösteriliyor. Buna göre ' + N + ' kaç eş parçaya bölünmüştür?', opts: s.opts, ans: s.ans, kanit: { n: n }, why: 'Kesrin altındaki sayı eş parça sayısını gösterir: ' + n + ' eş parça.' };
});
turEkle('bkDogru', 'MAT.3.1.10', function (r) {
  const n = r.pick([2, 3, 4, 5, 6, 8]), d = '1/' + n, s = secenekKur(r, d, ['1/' + (n + 1), '1/' + (n - 1), n + '/1', '1/' + (n + 2)].filter(function (x) { return x !== '1/1'; }));
  return { q: 'Sayı doğrusunda 0 ile 1 arası eş aralıklara bölünmüştür. Kırmızı nokta hangi kesri gösterir?', svg: kesirDogruSvg(n, 1), gk: 'd' + n, opts: s.opts, ans: s.ans, kanit: { payda: n }, why: '0 ile 1 arası ' + n + ' eş aralığa bölünmüş. Kırmızı nokta ilk aralığın sonunda: ' + d + '.' };
});
turEkle('bkBirimMi', 'MAT.3.1.10', function (r) {
  const birim = r.shuffle(BK_PAYDA.concat([7, 9])).map(function (n) { return '1/' + n; }), degil = r.shuffle(['2/3', '3/4', '2/5', '3/5', '4/5', '5/6', '3/8', '5/8', '7/10', '2/4', '4/6', '3/10']);
  if (r() < 0.6) { const s = secenekKur(r, birim[0], degil); return { q: 'Aşağıdakilerden hangisi birim kesirdir?', opts: s.opts, ans: s.ans, kanit: { birim: true }, why: 'Birim kesir, bütünün eş parçalarından yalnız bir tanesini gösterir; üstteki sayı 1 olur: ' + birim[0] + '.' }; }
  const s = secenekKur(r, degil[0], birim);
  return { q: 'Aşağıdakilerden hangisi birim kesir değildir?', opts: s.opts, ans: s.ans, kanit: { birim: false }, why: 'Birim kesirde üstteki sayı 1 olur. ' + degil[0] + ' kesrinde birden fazla parça alınmıştır; birim kesir değildir.' };
});
turEkle('bkKac', 'MAT.3.1.10', function (r) {
  const n = r.pick(BK_PAYDA.concat([7, 9])), s = sayiSecenek(r, n, [n + 1, n - 1, 1, n * 2, n + 2], 1, 30);
  return { q: 'Kaç tane 1/' + n + ' bir bütün eder?', ses: 'Bu birim kesirden kaç tanesi bir bütün eder?', opts: s.opts, ans: s.ans, kanit: { n: n }, why: 'Bütün ' + n + ' eş parçaya bölünmüştür. Parçaların hepsi, yani ' + n + ' tane 1/' + n + ' bir bütün eder.' };
});
konu({ id: 'm3-2-2', sinif: 3, ders: 'mat', birim: 1, ad: 'Birim kesirler', cikti: 'MAT.3.1.10',
  bolumler: ['Birim kesir nedir?', 'Birim kesirleri karşılaştıralım', 'Sayı doğrusunda birim kesir'],
  sahneler: [
    sKesirGoster(0, 'Birim kesir', { tip: 'cubuk', payda: 3, pay: 1, ad: 'üçte bir',
      giris: ['Merhaba! Bugün birim kesirleri öğreniyoruz. Bu bir çikolata: bir bütün.', 'Merhaba! Bugün birim kesirleri öğreniyoruz. Bu çikolata bir bütün.'],
      bol: ['Çikolatayı üç eş parçaya bölelim.', 'Çikolatayı üç eş parçaya bölelim.'],
      boya: ['Üç eş parçadan birini boyadım.', 'Üç eş parçadan biri boyandı.'],
      yaz: ['Bu parçayı kesirle üçte bir diye gösteririz: altta üç, üstte bir.', 'Bu parça üçte birdir: altta 3, üstte 1.'],
      serit: ['Bütünün eş parçalarından bir tanesini gösteren kesre birim kesir denir.', 'Birim kesir: eş parçalardan 1 tanesi'] }),
    sKesirSerit(0, 'Birim kesirler', [
      ['İkiye bölersek her parça ikide bir, yani yarım.', 2, '2 eş parça: her biri ikide bir (yarım).'],
      ['Dörde bölersek her parça dörtte bir, yani çeyrek.', 4, '4 eş parça: her biri dörtte bir (çeyrek).'],
      ['Beşe bölersek her parça beşte bir.', 5, '5 eş parça: her biri beşte bir.'],
      ['Sekize bölersek her parça sekizde bir.', 8, '8 eş parça: her biri sekizde bir.']
    ], ['Aynı bütünü farklı sayıda eş parçaya bölebiliriz.', 'Aynı bütün farklı sayıda eş parçaya bölünebilir.'], ['Birim kesirlerde üstteki sayı hep birdir.', 'Birim kesirde üstteki sayı 1']),
    sKesirSerit(1, 'Hangisi daha büyük?', [
      ['İkide bir: kocaman bir parça.', 2, 'İkide bir: büyük bir parça.'],
      ['Üçte bir: biraz daha küçük.', 3, 'Üçte bir: biraz daha küçük.'],
      ['Altıda bir: daha da küçük.', 6, 'Altıda bir: daha da küçük.'],
      ['Onda bir: en küçük parça.', 10, 'Onda bir: en küçük parça.']
    ], ['Şimdi birim kesirleri karşılaştıralım. Şeritlerin hepsi aynı uzunlukta.', 'Birim kesirleri karşılaştıralım. Şeritlerin hepsi aynı uzunlukta.'], ['Alttaki sayı büyüdükçe parça küçülür.', 'Alttaki sayı büyüdükçe parça küçülür']),
    sKart(1, 'Neden küçülüyor?', [
      ['Bir pastayı iki kişi paylaşırsa herkese büyük bir dilim düşer.', '2 kişi paylaşırsa: büyük dilimler (ikide bir)'],
      ['Aynı pastayı on kişi paylaşırsa dilimler küçülür.', '10 kişi paylaşırsa: küçük dilimler (onda bir)'],
      ['Paylaşan kişi sayısı arttıkça herkese düşen pay azalır.', 'Parça sayısı artarsa her parça küçülür.']
    ], ['Bu yüzden ikide bir, onda birden büyüktür.', 'İkide bir > onda bir']),
    sKesirDogru(2, 'Sayı doğrusunda dörtte bir', 4, [
      ['Kesirleri sayı doğrusunda da gösterebiliriz. Sıfır ile bir arasını dört eş aralığa böldüm.', null, 'Sıfır ile bir arası dört eş aralığa bölündü.'],
      ['Sıfırdan başlayıp bir aralık ilerleyince dörtte bire geliriz.', 1, 'Sıfırdan bir aralık ilerleyince dörtte bire geliriz.']
    ], ['Birim kesir, sayı doğrusunda sıfırdan sonraki ilk noktadır.', 'Birim kesir: sıfırdan sonraki ilk nokta']),
    sKesirDogru(2, 'Sayı doğrusunda beşte bir', 5, [
      ['Şimdi sıfır ile bir arasını beş eş aralığa bölelim.', null, 'Sıfır ile bir arası beş eş aralığa bölündü.'],
      ['İlk nokta beşte biri gösterir. Aralıklar küçüldüğü için beşte bir sıfıra daha yakındır.', 1, 'İlk nokta beşte biri gösterir; sıfıra daha yakındır.']
    ], ['Aralık sayısı arttıkça birim kesir sıfıra yaklaşır.', 'Aralık arttıkça birim kesir küçülür']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Birim kesir, eş parçalardan bir tanesini gösterir.', 'Birim kesir: eş parçalardan 1 tanesi', 'Birim kesir, eş parçalardan bir tanesini gösterir.'],
      ['Birim kesirlerde üstteki sayı hep birdir.', 'Üstteki sayı hep 1: ikide bir, üçte bir, onda bir'],
      ['Alttaki sayı büyüdükçe parça küçülür.', 'Alttaki sayı büyüdükçe parça küçülür.'],
      ['Sayı doğrusunda birim kesir, sıfırdan sonraki ilk noktadır.', 'Sayı doğrusunda: sıfırdan sonraki ilk nokta']
    ])
  ],
  dene: DeneSirala(function (r) {
    const tur = function (kucuktenBuyuge) {
      const l = r.shuffle(BK_PAYDA).slice(0, 4).sort(function (a, c) { return kucuktenBuyuge ? c - a : a - c; });
      return { yonerge: 'Birim kesirleri ' + (kucuktenBuyuge ? 'küçükten büyüğe' : 'büyükten küçüğe') + ' doğru sırala. Kartlara sırayla dokun.', ses: 'Birim kesirleri ' + (kucuktenBuyuge ? 'küçükten büyüğe' : 'büyükten küçüğe') + ' doğru sırala.', ogeler: l.map(function (n) { return '1/' + n; }),
        ipucu: 'Alttaki sayı büyüdükçe parça küçülür.', tebrik: 'Harika! Alttaki sayı büyüdükçe parça küçülür: ' + l.map(function (n) { return '1/' + n; }).join(kucuktenBuyuge ? ' < ' : ' > ') + '.' };
    };
    return [tur(false), tur(true), tur(r() < 0.5)];
  }),
  turler: ['bkResim', 'bkOku', 'bkKarsilastir', 'bkParca', 'bkDogru', 'bkBirimMi', 'bkKac'],
  bolumTur: [['bkResim', 'bkOku', 'bkParca', 'bkBirimMi'], ['bkKarsilastir', 'bkKac'], ['bkDogru']]
});

/* ================= MAT.3.1.11 Pay ve payda ================= */
function ppSec(r, lo, hi) { const n = r.int(lo || 3, hi || 10), k = r.int(2, n - 1); return [k, n]; }
function yuzlukSvg(k) {
  let s = '<svg viewBox="0 0 224 224" role="img" aria-label="Yüz eş kareden oluşan kâğıt">';
  for (let i = 0; i < 100; i++) s += '<rect x="' + (12 + Math.floor(i / 10) * 20) + '" y="' + (12 + (i % 10) * 20) + '" width="20" height="20" fill="' + (i < k ? KIT.dolu : KIT.bos) + '" stroke="#22305A" stroke-width="1"/>';
  return s + '<rect x="12" y="12" width="200" height="200" fill="none" stroke="#22305A" stroke-width="3"/></svg>';
}
turEkle('ppResim', 'MAT.3.1.11', function (r) {
  const v = ppSec(r, 3, 10), tip = r.pick(['daire', 'cubuk', 'cubuk']), d = v[0] + '/' + v[1];
  const s = secenekKur(r, d, [v[1] + '/' + v[0], (v[1] - v[0]) + '/' + v[1], v[0] + '/' + (v[1] + 1), (v[0] + 1) + '/' + v[1]].filter(function (x) { return x !== d && x.split('/')[0] !== x.split('/')[1]; }));
  return { q: 'Şeklin boyalı kısmı hangi kesirle gösterilir?', svg: kesirSvg(tip, v[1], v[0]), gk: tip + d, opts: s.opts, ans: s.ans, kanit: { payda: v[1], pay: v[0] }, why: 'Şekil ' + v[1] + ' eş parçaya bölünmüş (payda), ' + v[0] + ' parçası boyalıdır (pay): ' + d + '.' };
});
turEkle('ppOku', 'MAT.3.1.11', function (r) {
  const v = ppSec(r, 3, 10), d = buyuk(kesirOku(v[0], v[1])), yan = [buyuk(kesirOku(v[1], v[0])), buyuk(kesirOku(v[1] - v[0], v[1])), buyuk(kesirOku(v[0], v[1] === 10 ? 9 : v[1] + 1)), buyuk(kesirOku(v[0] + 1 > v[1] ? v[0] - 1 : v[0] + 1, v[1]))].filter(function (x) { return x !== d; });
  if (r() < 0.5) { const s = secenekKur(r, d, yan); return { q: v[0] + '/' + v[1] + ' kesri nasıl okunur?', ses: 'Bu kesir nasıl okunur?', opts: s.opts, ans: s.ans, kanit: { v: v }, why: 'Önce payda, sonra pay okunur: ' + d.toLocaleLowerCase('tr') + '.' }; }
  const dk = v[0] + '/' + v[1], s = secenekKur(r, dk, [v[1] + '/' + v[0], (v[1] - v[0]) + '/' + v[1], v[0] + '/' + (v[1] + 1), (v[0] + 1) + '/' + (v[1] + 1)].filter(function (x) { return x !== dk; }));
  return { q: '"' + d + '" diye okunan kesir hangisidir?', opts: s.opts, ans: s.ans, kanit: { v: v }, why: '"' + d + '" denince payda ' + v[1] + ', pay ' + v[0] + ' olur: ' + dk + '.' };
});
turEkle('ppPayPayda', 'MAT.3.1.11', function (r) {
  const v = ppSec(r, 3, 12), t = r.int(0, 3), dk = v[0] + '/' + v[1];
  if (t <= 1) { const pay = t === 0, c = pay ? v[0] : v[1], s = sayiSecenek(r, c, [pay ? v[1] : v[0], v[0] + v[1], v[1] - v[0], c + 1], 1, 40); return { q: dk + ' kesrinde ' + (pay ? 'pay' : 'payda') + ' kaçtır?', ses: 'Bu kesirde ' + (pay ? 'pay' : 'payda') + ' kaçtır?', opts: s.opts, ans: s.ans, kanit: { v: v, pay: pay }, why: 'Kesir çizgisinin üstündeki sayı pay, altındaki sayı paydadır. ' + dk + ' kesrinde pay ' + v[0] + ', payda ' + v[1] + ' olur.' }; }
  const PAY = 'Alınan (boyanan) eş parça sayısını', PAYDA = 'Bütünün bölündüğü eş parça sayısını', pay = t === 2, s = secenekKur(r, pay ? PAY : PAYDA, [pay ? PAYDA : PAY, 'Kaç tane bütün olduğunu', 'Boyanmayan parça sayısını']);
  return { q: dk + ' kesrinde ' + (pay ? 'pay' : 'payda') + ' olan ' + (pay ? v[0] : v[1]) + ' sayısı neyi gösterir?', ses: 'Bu kesirde ' + (pay ? 'pay' : 'payda') + ' neyi gösterir?', opts: s.opts, ans: s.ans, uzun: true, kanit: { v: v, pay: pay }, why: 'Payda bütünün kaç eş parçaya bölündüğünü, pay bu parçalardan kaç tanesinin alındığını gösterir.' };
});
turEkle('ppBoyasiz', 'MAT.3.1.11', function (r) {
  const v = ppSec(r, 4, 10), N = r.pick(['şerit', 'pasta', 'duvar', 'bahçe', 'kâğıt']), kalan = v[1] - v[0], d = kalan + '/' + v[1], dk = v[0] + '/' + v[1];
  const s = secenekKur(r, d, [dk, v[1] + '/' + kalan, kalan + '/' + v[0], kalan + '/' + (v[1] + 1), (kalan + 1) + '/' + v[1]].filter(function (x) { const p = x.split('/'); return x !== d && p[0] !== p[1]; }));
  return { q: 'Bir ' + N + ' ' + v[1] + ' eş parçaya bölündü ve ' + v[0] + ' parçası boyandı. Boyanmayan kısım hangi kesirle gösterilir?', opts: s.opts, ans: s.ans, kanit: { v: v }, why: v[1] + ' eş parçadan ' + v[0] + ' tanesi boyandı; ' + v[1] + ' − ' + v[0] + ' = ' + kalan + ' parça boyanmadı. Boyanmayan kısım ' + d + ' olur.' };
});
turEkle('ppDogru', 'MAT.3.1.11', function (r) {
  const n = r.pick([3, 4, 5, 6, 8, 10]), k = r.int(2, n - 1), d = k + '/' + n, s = secenekKur(r, d, [n + '/' + k, (n - k) + '/' + n, k + '/' + (n + 1), (k + 1) + '/' + n, (k - 1) + '/' + n].filter(function (x) { const p = x.split('/'); return x !== d && p[0] !== p[1] && p[0] !== '0'; }));
  return { q: 'Sayı doğrusunda 0 ile 1 arası eş aralıklara bölünmüştür. Kırmızı nokta hangi kesri gösterir?', svg: kesirDogruSvg(n, k), gk: 'd' + d, opts: s.opts, ans: s.ans, kanit: { payda: n, pay: k }, why: '0 ile 1 arası ' + n + ' eş aralığa bölünmüş (payda ' + n + '). Kırmızı nokta sıfırdan ' + k + ' aralık ileride (pay ' + k + '): ' + d + '.' };
});
turEkle('ppOnYuz', 'MAT.3.1.11', function (r) {
  if (r() < 0.5) { const k = r.int(2, 9), d = k + '/10', s = secenekKur(r, d, ['10/' + k, k + '/100', (10 - k) + '/10', k + '/' + (k + 10)].filter(function (x) { return x !== d; })); return { q: 'Bir şerit 10 eş parçaya bölündü ve ' + k + ' parçası boyandı. Boyalı kısım hangi kesirle gösterilir?', svg: kesirSvg('cubuk', 10, k), gk: 'o' + k, opts: s.opts, ans: s.ans, kanit: { payda: 10, pay: k }, why: '10 eş parçadan ' + k + ' tanesi boyalıdır: payda 10, pay ' + k + '. Kesir ' + d + ' olur.' }; }
  const k = r.int(11, 95), d = k + '/100', s = secenekKur(r, d, ['100/' + k, k + '/10', (100 - k) + '/100', k + '/' + (k + 100)].filter(function (x) { return x !== d; }));
  return { q: 'Kâğıt 100 eş kareye bölünmüştür. Karelerin ' + k + ' tanesi boyalıdır. Boyalı kısım hangi kesirle gösterilir?', svg: yuzlukSvg(k), gk: 'y' + k, opts: s.opts, ans: s.ans, kanit: { payda: 100, pay: k }, why: '100 eş kareden ' + k + ' tanesi boyalıdır: payda 100, pay ' + k + '. Kesir ' + d + ' olur.' };
});
turEkle('ppButun', 'MAT.3.1.11', function (r) {
  const n = r.int(2, 10), d = n + '/' + n, yan = r.shuffle([[1, n + 1], [n - 1 || 1, n + 2], [1, 2], [2, 5], [3, 4], [n, n + 1], [1, n + 3]]).map(function (x) { return x[0] + '/' + x[1]; }).filter(function (x) { const p = x.split('/'); return p[0] !== p[1]; }), s = secenekKur(r, d, yan);
  return { q: 'Aşağıdaki kesirlerden hangisi bir bütüne eşittir?', opts: s.opts, ans: s.ans, kanit: { n: n }, why: 'Pay ile payda eşitse bütün parçalar alınmış demektir. ' + d + ' kesrinde ' + n + ' eş parçanın ' + n + ' tanesi de alınmıştır: bir bütün.' };
});
konu({ id: 'm3-2-3', sinif: 3, ders: 'mat', birim: 1, ad: 'Pay ve payda', cikti: 'MAT.3.1.11',
  bolumler: ['Pay, payda ve kesir çizgisi', 'Kesirleri okuyalım', 'Sayı doğrusu, onda ve yüzde'],
  sahneler: [
    sKesirGoster(0, 'Birden fazla parça', { tip: 'cubuk', payda: 5, pay: 3, ad: 'beşte üç',
      giris: ['Merhaba! Bugün pay ve paydayı öğreniyoruz. Bu şerit bir bütün.', 'Merhaba! Bugün pay ve paydayı öğreniyoruz. Bu şerit bir bütün.'],
      bol: ['Şeridi beş eş parçaya bölelim.', 'Şeridi beş eş parçaya bölelim.'],
      boya: ['Bu kez bir değil, üç parçayı boyayalım.', 'Bu kez üç parçayı boyayalım.'],
      yaz: ['Beş eş parçadan üçü boyalı. Bunu kesirle beşte üç diye gösteririz.', 'Beş eş parçadan üçü boyalı: beşte üç.'],
      serit: ['Kesirler birden fazla parçayı da gösterebilir.', 'Beş eş parçadan üçü: beşte üç'] }),
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Pay ve payda'), k = sKesirYazi(S, 170, 172, 3, 5, 84, '#1A4CB0');
      const u = S.e(420, 110, function (n) { kutuCiz(n, 0, 0, 350, 50, 'turuncu', 'Pay: alınan parça sayısı (3)', 19, 1); }), o = S.e(420, 174, function (n) { kutuCiz(n, 0, 0, 350, 50, 'gri', 'Kesir çizgisi', 19, 1); }), a = S.e(420, 238, function (n) { kutuCiz(n, 0, 0, 350, 50, 'mavi', 'Payda: eş parça sayısı (5)', 19, 1); });
      S.adim('Kesirdeki sayıların adları vardır. Aradaki çizgiye kesir çizgisi denir.', 'Kesirdeki çizgiye kesir çizgisi denir.', function () { gir(bs); gir(k); gir(o, 500, 400); });
      S.adim('Çizginin altındaki sayı paydadır. Payda, bütünün kaç eş parçaya bölündüğünü gösterir. Burada beş.', 'Alttaki sayı payda: bütünün bölündüğü eş parça sayısı. Burada 5.', function () { gir(a); });
      S.adim('Çizginin üstündeki sayı paydır. Pay, bu parçalardan kaç tanesini aldığımızı gösterir. Burada üç.', 'Üstteki sayı pay: alınan parça sayısı. Burada 3.', function () { gir(u); });
      seritAdimi(S, ['Pay üstte, payda altta yazılır.', 'Pay üstte · Payda altta']);
    } },
    sYazi(1, 'Kesirleri okuyalım', [
      ['Kesri okurken önce paydayı, sonra payı söyleriz.', 'Önce payda, sonra pay okunur.', { kutu: 'sari' }],
      ['Altta beş, üstte üç varsa: beşte üç.', 'Payda 5, pay 3: beşte üç', { kutu: 'mavi' }],
      ['Altta sekiz, üstte beş varsa: sekizde beş.', 'Payda 8, pay 5: sekizde beş', { kutu: 'turuncu' }],
      ['Altta on, üstte yedi varsa: onda yedi.', 'Payda 10, pay 7: onda yedi', { kutu: 'yesil' }]
    ]),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Pay paydaya eşit olursa'), m = [1, 2, 3, 4].map(function (k, i) { return sKesirModel(S, 110 + i * 140, 158, 'daire', 4, k, 54); }), kz = [1, 2, 3, 4].map(function (k, i) { return sKesirYazi(S, 110 + i * 140, 246, k, 4, 24, k === 4 ? '#0A7A4F' : '#1A4CB0'); });
      S.adim('Payı birer birer artıralım. Dörtte bir, dörtte iki.', 'Dörtte bir, dörtte iki.', function () { gir(bs); gir(m[0]); gir(kz[0], 400, 200); gir(m[1], 650, 900); gir(kz[1], 400, 1100); });
      S.adim('Dörtte üç.', 'Dörtte üç.', function () { gir(m[2]); gir(kz[2], 400, 200); });
      S.adim('Dörtte dört: bütün parçalar boyandı. Pay ile payda eşit olunca kesir bir bütünü gösterir.', 'Dörtte dört: bütün parçalar boyalı. Pay paydaya eşitse kesir bir bütündür.', function () { gir(m[3]); gir(kz[3], 400, 200); });
      seritAdimi(S, ['Payı paydasına eşit olan kesirler bir bütüne eşittir.', 'Pay = payda → bir bütün']);
    } },
    sKesirDogru(2, 'Sayı doğrusunda kesirler', 5, [
      ['Sıfır ile bir arasını beş eş aralığa böldüm. Payda beş.', null, 'Sıfır ile bir arası beş eş aralığa bölündü: payda 5.'],
      ['Bir aralık ilerleyince beşte bir.', 1, 'Bir aralık: beşte bir.'],
      ['Üç aralık ilerleyince beşte üç.', 3, 'Üç aralık: beşte üç.'],
      ['Dört aralık ilerleyince beşte dört. Bir aralık daha gidersek bire, yani bütüne ulaşırız.', 4, 'Dört aralık: beşte dört. Bir aralık daha gidince bütüne ulaşırız.']
    ], ['Sayı doğrusunda pay, sıfırdan kaç aralık ilerlediğimizi gösterir.', 'Pay: sıfırdan kaç aralık ilerledik?']),
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Onda ve yüzde'), on = sSvg(S, 170, 150, kesirSvg('cubuk', 10, 7), 280), yuz = sSvg(S, 470, 150, yuzlukSvg(25), 150);
      const eo = S.e(170, 236, function (n) { metinCiz(n, 0, 0, '10 eş parçadan 7 tanesi: onda yedi', 17, 300, '#22305A', 2); }), ey = S.e(470, 256, function (n) { metinCiz(n, 0, 0, '100 eş kareden 25 tanesi: yüzde yirmi beş', 17, 250, '#22305A', 2); });
      S.adim('Bir bütünü on eş parçaya da bölebiliriz. On eş parçadan yedisi boyalı: onda yedi.', 'On eş parçadan yedisi boyalı: onda yedi.', function () { gir(bs); gir(on); gir(eo, 500, 500); });
      S.adim('Bu kâğıt yüz eş kareye bölünmüş. Yirmi beş kare boyalı: yüzde yirmi beş.', 'Yüz eş kareden yirmi beşi boyalı: yüzde yirmi beş.', function () { gir(yuz); gir(ey, 500, 500); });
      seritAdimi(S, ['Paydası on ya da yüz olan kesirleri de aynı kuralla yazarız.', 'Payda 10 ya da 100 de olabilir']);
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Payda, bütünün kaç eş parçaya bölündüğünü gösterir.', 'Payda (altta): bütünün bölündüğü eş parça sayısı', 'Payda, bütünün kaç eş parçaya bölündüğünü gösterir.'],
      ['Pay, bu parçalardan kaç tanesinin alındığını gösterir.', 'Pay (üstte): alınan parça sayısı'],
      ['Kesri okurken önce payda, sonra pay söylenir.', 'Okurken: önce payda, sonra pay (beşte üç)'],
      ['Pay ile payda eşitse kesir bir bütündür.', 'Pay = payda ise kesir bir bütündür.']
    ])
  ],
  dene: DeneEsle(function (r) {
    const tur = function () {
      const l = [], gor = {}; let g = 0;
      while (l.length < 4 && g++ < 200) { const v = ppSec(r, 3, 10), k = v[0] + '/' + v[1]; if (gor[k] || gor[v[1] + '/' + v[0]]) continue; gor[k] = 1; l.push([k, kesirOku(v[0], v[1])]); }
      return { yonerge: 'Her kesri okunuşuyla eşleştir. Önce soldaki kesre, sonra sağdaki okunuşuna dokun.', ses: 'Her kesri okunuşuyla eşleştir.', ciftler: l, tebrik: 'Harika! Önce paydayı, sonra payı okudun.', neden: function () { return 'Önce alttaki sayıyı (payda), sonra üstteki sayıyı (pay) oku.'; } };
    };
    return [tur(), tur(), tur()];
  }),
  turler: ['ppResim', 'ppOku', 'ppPayPayda', 'ppBoyasiz', 'ppDogru', 'ppOnYuz', 'ppButun'],
  bolumTur: [['ppResim', 'ppPayPayda'], ['ppOku', 'ppButun', 'ppBoyasiz'], ['ppDogru', 'ppOnYuz']]
});
