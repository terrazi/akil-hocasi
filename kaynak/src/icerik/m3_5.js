/* ===== 3. sınıf Matematik · 5. Tema: Nesnelerin Geometrisi (2) — simetri =====
   MAT.3.3.6 birden fazla simetri doğrusu · MAT.3.3.7 simetrik şekli tamamlama · MAT.3.3.8 yönergelerle (kodlama) simetri */
const SM_CIZGI = { kare: ['dikey', 'yatay', 'kosegen1', 'kosegen2', 'kaymisD', 'kaymisY'], dik: ['dikey', 'yatay', 'kosegen1', 'kosegen2', 'kaymisD'], daire: ['dikey', 'yatay', 'egik', 'kaymisD', 'kaymisY'] };
const SM_NEDEN = { dikey: 'şekli tam ortasından ikiye ayırır', yatay: 'şekli tam ortasından ikiye ayırır', kosegen1: 'köşeden köşeye gider', kosegen2: 'köşeden köşeye gider', kaymisD: 'şeklin ortasından geçmez', kaymisY: 'şeklin ortasından geçmez', egik: 'dairenin merkezinden geçer' };
function izgaraKur(S, x0, y0, u, sut, sat) { return S.e(0, 0, function (n) { svgEl('rect', { x: x0, y: y0, width: sut * u, height: sat * u, fill: '#FFFFFF' }, n); for (let i = 0; i <= sut; i++) svgEl('path', { d: 'M' + (x0 + i * u) + ' ' + y0 + 'v' + (sat * u), stroke: '#B4C2DE', 'stroke-width': 1.4 }, n); for (let j = 0; j <= sat; j++) svgEl('path', { d: 'M' + x0 + ' ' + (y0 + j * u) + 'h' + (sut * u), stroke: '#B4C2DE', 'stroke-width': 1.4 }, n); }); }
function hucreKur(S, x0, y0, u, c, renk) { return S.e(x0 + c[0] * u, y0 + c[1] * u, function (n) { svgEl('rect', { x: 1.5, y: 1.5, width: u - 3, height: u - 3, rx: 4, fill: renk }, n); }); }
function eksenKur(S, x1, y1, x2, y2) { return S.e(0, 0, function (n) { svgEl('path', { d: 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, stroke: '#E0392B', 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, n); }); }

/* ================= MAT.3.3.6 Simetri doğruları ================= */
const SM_SEC = ['Evet; bu çizgi boyunca katlanınca iki parça üst üste gelir', 'Hayır; bu çizgi boyunca katlanınca iki parça üst üste gelmez', 'Hayır; bu şeklin hiç simetri doğrusu yoktur'];
turEkle('smDogruMu', 'MAT.3.3.6', function (r) {
  const s = r.pick(['kare', 'dik', 'daire']), c = r.pick(SM_CIZGI[s]), g = smGecerli(s, c);
  return { q: 'Kesikli çizgi, ' + SM_AD[s].toLocaleLowerCase('tr') + ' için bir simetri doğrusu mudur?', svg: simetriSvg(s, [c]), gk: s + c, opts: SM_SEC, ans: g ? 0 : 1, uzun: true, kanit: { s: s, c: c }, why: 'Çizgi ' + SM_NEDEN[c] + '. ' + (g ? 'Şekil bu çizgi boyunca katlanınca iki parça tam üst üste gelir; bu bir simetri doğrusudur.' : (s === 'dik' && c.indexOf('kosegen') === 0 ? 'Dikdörtgen köşegeni boyunca katlanınca parçalar üst üste gelmez; köşegen dikdörtgenin simetri doğrusu değildir.' : 'Katlanınca parçalar üst üste gelmez; bu bir simetri doğrusu değildir.')) };
});
turEkle('smSay', 'MAT.3.3.6', function (r) {
  const s = r.pick(['kare', 'dik', 'daire']), l = r.shuffle(SM_CIZGI[s]).slice(0, r.int(2, 4)), n = l.filter(function (c) { return smGecerli(s, c); }).length, opts = ['0', '1', '2', '3', '4'].slice(0, l.length + 1);
  return { q: SM_AD[s] + ' üzerine çizilen numaralı kesikli çizgilerden kaç tanesi simetri doğrusudur?', svg: simetriSvg(s, l, true), gk: s + l.join(''), opts: opts.length < 4 ? ['0', '1', '2', '3'] : opts, ans: n, kanit: { s: s, l: l }, why: l.map(function (c, i) { return (i + 1) + ' numaralı çizgi ' + SM_NEDEN[c] + (smGecerli(s, c) ? ': simetri doğrusudur' : ': simetri doğrusu değildir'); }).join('. ') + '. Toplam ' + n + ' tane.' };
});
turEkle('smHangiNo', 'MAT.3.3.6', function (r) {
  for (let g = 0; g < 100; g++) {
    const s = r.pick(['kare', 'dik', 'daire']), l = r.shuffle(SM_CIZGI[s]).slice(0, 3), gec = l.map(function (c) { return smGecerli(s, c); }), ny = gec.filter(function (x) { return !x; }).length;
    if (ny !== 1 && ny !== 2) continue;
    const degil = ny === 1, hedef = gec.indexOf(!degil);
    return { q: SM_AD[s] + ' üzerine çizilen numaralı kesikli çizgilerden hangisi simetri doğrusu' + (degil ? ' değildir?' : 'dur?'), svg: simetriSvg(s, l, true), gk: s + l.join('') + degil, opts: ['1', '2', '3'], ans: hedef, kanit: { s: s, l: l }, why: (hedef + 1) + ' numaralı çizgi ' + SM_NEDEN[l[hedef]] + '; ' + (degil ? 'şekil bu çizgi boyunca katlanınca parçalar üst üste gelmez.' : 'şekil bu çizgi boyunca katlanınca parçalar tam üst üste gelir.') };
  }
  return TURLER.smDogruMu(r);
});
soruListe('smKac', 'MAT.3.3.6', [
  ['Bir karenin kaç simetri doğrusu vardır?', '4', ['2', '1', '8'], 'Kare; dikey, yatay ve iki köşegeni boyunca katlanabilir: 4 simetri doğrusu vardır.'],
  ['Bir dikdörtgenin (kare olmayan) kaç simetri doğrusu vardır?', '2', ['4', '1', '0'], 'Dikdörtgen yalnızca dikey ve yatay orta çizgileri boyunca katlanınca üst üste gelir: 2 simetri doğrusu vardır. Köşegenleri simetri doğrusu değildir.'],
  ['Bir dairenin simetri doğruları için hangisi doğrudur?', 'Sayılamayacak kadar çoktur', ['Yalnızca 2 tanedir', 'Yalnızca 4 tanedir', 'Hiç yoktur'], 'Dairenin merkezinden geçen her doğru bir simetri doğrusudur; bu yüzden sayılamayacak kadar çoktur.'],
  ['Dikdörtgenin köşegeni simetri doğrusu mudur?', 'Hayır; köşegen boyunca katlanınca parçalar üst üste gelmez', ['Evet; her köşegen simetri doğrusudur', 'Evet; ama yalnızca biri', 'Dikdörtgenin köşegeni yoktur'], 'Dikdörtgen köşegeni boyunca katlanınca köşeler birbirinin üstüne gelmez.'],
  ['Karenin köşegeni simetri doğrusu mudur?', 'Evet; köşegen boyunca katlanınca parçalar üst üste gelir', ['Hayır; hiçbir köşegen simetri doğrusu değildir', 'Yalnızca kısa olanı', 'Karenin köşegeni yoktur'], 'Karenin dört kenarı eşit olduğu için köşegen boyunca katlanınca iki üçgen tam üst üste gelir.'],
  ['Karenin simetri doğrularından kaç tanesi köşelerden geçer?', '2', ['4', '1', '0'], 'Karenin iki köşegeni köşelerden geçen simetri doğrularıdır; öteki ikisi kenarların ortasından geçer.'],
  ['Bir dairenin simetri doğrusu nereden geçmelidir?', 'Dairenin merkezinden', ['Dairenin dışından', 'Dairenin kenarına teğet', 'Merkezden uzak bir noktadan'], 'Daireyi iki eş parçaya ayıran her doğru merkezden geçer.'],
  ['Hangi şeklin simetri doğrusu sayısı en fazladır?', 'Daire', ['Kare', 'Dikdörtgen', 'Hepsi eşit'], 'Karenin 4, dikdörtgenin 2 simetri doğrusu vardır; dairenin simetri doğruları sayılamayacak kadar çoktur.']
]);
soruDY('smOzellik', 'MAT.3.3.6', 'Simetri doğrusu', [
  'Simetri doğrusu, şekli üst üste gelen iki eş parçaya ayırır.', 'Karenin 4 simetri doğrusu vardır.', 'Dikdörtgenin 2 simetri doğrusu vardır.', 'Dairenin merkezinden geçen her doğru simetri doğrusudur.', 'Bir şeklin birden fazla simetri doğrusu olabilir.', 'Katlamada üst üste gelen parçalar eşitse kat izi simetri doğrusudur.'
], [
  ['Dikdörtgenin köşegenleri simetri doğrusudur.', 'Dikdörtgenin köşegenleri simetri doğrusu değildir.'], ['Karenin yalnızca 2 simetri doğrusu vardır.', 'Karenin 4 simetri doğrusu vardır.'], ['Dairenin hiç simetri doğrusu yoktur.', 'Dairenin sayılamayacak kadar çok simetri doğrusu vardır.'], ['Simetri doğrusu şekli farklı büyüklükte iki parçaya ayırır.', 'Simetri doğrusu şekli eş iki parçaya ayırır.'], ['Bir şeklin en çok bir simetri doğrusu olabilir.', 'Bir şeklin birden fazla simetri doğrusu olabilir.'], ['Dikdörtgenin 4 simetri doğrusu vardır.', 'Dikdörtgenin 2 simetri doğrusu vardır.']
]);
function motifUret(r, mod) {
  const sut = 6, sat = 4, ceyrek = [], sol = [], ust = [], hepsi = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ceyrek.push([i, j]); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) sol.push([i, j]); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) ust.push([i, j]); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) hepsi.push([i, j]);
  for (let g = 0; g < 200; g++) {
    let l;
    if (mod === 2) { const c = r.shuffle(ceyrek).slice(0, r.int(2, 4)); l = []; c.forEach(function (h) { l.push(h, yansitD(h, 3), yansitY(h, 2), yansitY(yansitD(h, 3), 2)); }); }
    else if (mod === 0) { const c = r.shuffle(sol).slice(0, r.int(3, 6)); l = []; c.forEach(function (h) { l.push(h, yansitD(h, 3)); }); }
    else if (mod === 1) { const c = r.shuffle(ust).slice(0, r.int(3, 6)); l = []; c.forEach(function (h) { l.push(h, yansitY(h, 2)); }); }
    else l = r.shuffle(hepsi).slice(0, r.int(6, 11));
    const d = ayni(l, l.map(function (h) { return yansitD(h, 3); })), y = ayni(l, l.map(function (h) { return yansitY(h, 2); }));
    if ((mod === 0 && d && !y) || (mod === 1 && !d && y) || (mod === 2 && d && y) || (mod === 3 && !d && !y)) return l;
  }
  return mod === 0 ? [[0, 0], [5, 0], [1, 2], [4, 2]] : mod === 1 ? [[0, 0], [0, 3], [2, 1], [2, 2]] : mod === 2 ? [[0, 0], [5, 0], [0, 3], [5, 3]] : [[0, 0], [2, 1], [5, 3]];
}
const SM_MOTIF = ['Yalnızca dikey simetri doğrusu vardır', 'Yalnızca yatay simetri doğrusu vardır', 'Hem dikey hem yatay simetri doğrusu vardır', 'Dikey de yatay da simetri doğrusu yoktur'];
turEkle('smMotif', 'MAT.3.3.6', function (r) {
  const mod = r.int(0, 3), l = motifUret(r, mod);
  return { q: 'Kareli kâğıda bir kilim motifi çizilmiştir. Kırmızı kesikli çizgiler motifin tam ortasından geçer. Motif için hangisi doğrudur?', svg: motifSvg(6, 4, l, { dikey: 3, yatay: 2, renk: r.pick(['#4F8DEB', '#E66A92', '#3FB487', '#9A78EE']) }), gk: l.map(hucreAd).sort().join(''), opts: SM_MOTIF, ans: mod, uzun: true, kanit: { l: l }, why: ['Motif dikey çizgi boyunca katlanınca boyalı kareler üst üste gelir; yatay çizgi boyunca katlanınca gelmez.', 'Motif yatay çizgi boyunca katlanınca boyalı kareler üst üste gelir; dikey çizgi boyunca katlanınca gelmez.', 'Motif hem dikey hem yatay çizgi boyunca katlanınca boyalı kareler üst üste gelir.', 'Motif iki çizgi boyunca katlandığında da boyalı kareler üst üste gelmez.'][mod] };
});
turEkle('smKatla', 'MAT.3.3.6', function (r) {
  const t = r.int(0, 2); let q, c, why, yan;
  if (t === 0) { const a = r.int(3, 20) * 2; c = a / 2; q = 'Bir kenarı ' + a + ' cm olan kare şeklindeki kâğıt, kenarlarının ortasından geçen simetri doğrusu boyunca katlanıyor. Oluşan dikdörtgenin kısa kenarı kaç santimetredir?'; why = 'Katlanınca bir kenar ikiye bölünür: ' + a + ' cm kenarın yarısı ' + c + ' cm olur. Öteki kenar ' + a + ' cm kalır.'; yan = [a, a * 2, c + 2, c - 1, a / 2 + 5]; }
  else if (t === 1) { const u = r.int(6, 20) * 2, k = r.int(2, u / 2 - 1) * 2; c = u / 2; q = 'Uzun kenarı ' + u + ' cm, kısa kenarı ' + k + ' cm olan dikdörtgen şeklindeki kâğıt, uzun kenarı ikiye bölen simetri doğrusu boyunca katlanıyor. Katlanmış kâğıdın kenarlarından biri ' + k + ' cm ise öteki kenarı kaç santimetredir?'; why = 'Uzun kenar ikiye bölünür: ' + u + ' cm kenarın yarısı ' + c + ' cm olur.'; yan = [u, k / 2, c + 2, k, u + k]; }
  else { const n = r.pick([1, 2]); c = n === 1 ? 2 : 4; q = 'Kare şeklindeki bir kâğıt simetri doğruları boyunca ' + (n === 1 ? 'bir kez' : 'art arda iki kez') + ' katlanıyor. Kâğıt açıldığında kat izleri kâğıdı kaç eş parçaya ayırır?'; why = n === 1 ? 'Bir simetri doğrusu kâğıdı 2 eş parçaya ayırır.' : 'İlk katlama kâğıdı 2 eş parçaya, ikinci katlama her parçayı yine ikiye ayırır: 4 eş parça.'; yan = [1, 3, 8, n === 1 ? 4 : 2, 6]; }
  const s = sayiSecenek(r, c, r.shuffle(yan.filter(function (x) { return x !== c && x > 0; })), 1, 200);
  return { q: q, opts: s.opts, ans: s.ans, kanit: { t: t }, why: why };
});
konu({ id: 'm3-5-1', sinif: 3, ders: 'mat', birim: 4, ad: 'Simetri doğruları: kare, dikdörtgen, daire', cikti: 'MAT.3.3.6',
  bolumler: ['Simetri doğrusu nedir?', 'Kare ve dikdörtgen', 'Daire ve motifler'],
  sahneler: [
    { b: 0, kur: function (S) {
      const bs = sBaslik(S, 'Simetri doğrusu nedir?'), cx = 190, cy = 180, w = 84, kare = S.e(cx, cy, function (n) { svgEl('rect', { x: -w, y: -w, width: 2 * w, height: 2 * w, fill: '#B9D5FF', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const sag = S.e(cx, cy, function (n) { svgEl('rect', { x: 0, y: -w, width: w, height: 2 * w, fill: '#FFB877', 'fill-opacity': 0.75, stroke: '#22305A', 'stroke-width': 3.5 }, n); }), cz = eksenKur(S, cx, cy - w - 18, cx, cy + w + 18);
      const e1 = sKutu(S, 488, 140, 256, 60, 'mavi', 'Ortadan katla: iki parça üst üste gelir', 17, 2), e2 = sKutu(S, 488, 216, 256, 60, 'pembe', 'Kat izi: simetri doğrusu', 19, 2);
      S.adim('Merhaba! Bugün simetri doğrularını inceliyoruz. Kare şeklinde bir kâğıdı tam ortasından katlayalım.', 'Merhaba! Kare bir kâğıdı tam ortasından katlayalım.', function () { gir(bs); gir(kare); gir(cz, 600, 4200); });
      S.adim('İki parça birbirinin üstüne tam oturur; hiçbir yeri taşmaz. Demek ki bu iki parça birbirine eştir.', 'İki parça tam üst üste gelir: parçalar eştir.', function () { gir(sag, 700, 300); gir(e1, 500, 1800); });
      S.adim('Şekli üst üste gelen iki eş parçaya ayıran bu kat izine simetri doğrusu denir.', 'Şekli iki eş parçaya ayıran kat izi: simetri doğrusu', function () { gir(e2); });
      seritAdimi(S, ['Katlamada üst üste gelen parçalar eşitse kat izi simetri doğrusudur.', 'Eş iki parça → simetri doğrusu']);
    } },
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Karenin dört simetri doğrusu'), cx = 190, cy = 180, w = 80, RK = ['#E0392B', '#1A4CB0', '#0A7A4F', '#8A4FD0'], kare = S.e(cx, cy, function (n) { svgEl('rect', { x: -w, y: -w, width: 2 * w, height: 2 * w, fill: '#B9D5FF', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const cz = [[0, -w - 18, 0, w + 18], [-w - 18, 0, w + 18, 0], [-w - 12, -w - 12, w + 12, w + 12], [w + 12, -w - 12, -w - 12, w + 12]].map(function (p, i) { return S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + p[0] + ' ' + p[1] + 'L' + p[2] + ' ' + p[3], stroke: RK[i], 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, n); }); });
      const et = ['1. Dikey orta çizgi', '2. Yatay orta çizgi', '3. Birinci köşegen', '4. İkinci köşegen'].map(function (t, i) { return sKutu(S, 490, 104 + i * 48, 240, 40, ['pembe', 'mavi', 'yesil', 'mor'][i], t, 17, 1); });
      S.adim('Kareyi başka yerlerinden de katlayabiliriz. Dikey orta çizgi boyunca katlayınca parçalar üst üste gelir.', 'Dikey orta çizgi: simetri doğrusu', function () { gir(bs); gir(kare); gir(cz[0], 600, 3200); gir(et[0], 400, 3600); });
      S.adim('Yatay orta çizgi boyunca katlayınca da parçalar üst üste gelir.', 'Yatay orta çizgi: simetri doğrusu', function () { gir(cz[1], 600, 300); gir(et[1], 400, 700); });
      S.adim('Köşeden köşeye, yani köşegenler boyunca katlayınca da iki üçgen tam üst üste gelir.', 'İki köşegen de simetri doğrusu', function () { gir(cz[2], 600, 1200); gir(et[2], 400, 1600); gir(cz[3], 600, 2800); gir(et[3], 400, 3200); });
      seritAdimi(S, ['Karenin dört simetri doğrusu vardır.', 'Kare: 4 simetri doğrusu']);
    } },
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Dikdörtgenin iki simetri doğrusu'), cx = 190, cy = 156, w = 100, h = 58, dk = S.e(cx, cy, function (n) { svgEl('rect', { x: -w, y: -h, width: 2 * w, height: 2 * h, fill: '#B7EDD6', stroke: '#22305A', 'stroke-width': 3.5 }, n); });
      const c1 = eksenKur(S, cx, cy - h - 16, cx, cy + h + 16), c2 = S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + (-w - 16) + ' 0H' + (w + 16), stroke: '#1A4CB0', 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, n); });
      const kg = S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + (-w) + ' ' + (-h) + 'L' + w + ' ' + h, stroke: '#8A4FD0', 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, n); });
      const k2 = 2 * (w * w - h * h) / (w * w + h * h), bx = k2 * w - w, by = k2 * h + h, tasan = S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + (-w) + ' ' + (-h) + 'L' + w + ' ' + h + 'L' + bx.toFixed(1) + ' ' + by.toFixed(1) + 'Z', fill: '#FFB877', 'fill-opacity': 0.6, stroke: '#B85A00', 'stroke-width': 3, 'stroke-linejoin': 'round' }, n); });
      const e1 = sKutu(S, 492, 112, 244, 44, 'yesil', 'Dikey ve yatay: 2 doğru', 17, 1), e2 = sKutu(S, 492, 176, 244, 60, 'pembe', 'Köşegen: parçalar üst üste gelmez', 16, 2), e3 = sKutu(S, 492, 248, 244, 44, 'mor', 'Köşegen simetri doğrusu değil', 16, 1);
      S.adim('Şimdi bir dikdörtgene bakalım. Dikey ve yatay orta çizgiler boyunca katlayınca parçalar üst üste gelir. Bunlar simetri doğrusudur.', 'Dikdörtgen: dikey ve yatay orta çizgiler simetri doğrusudur.', function () { gir(bs); gir(dk); gir(c1, 600, 2600); gir(c2, 600, 3800); gir(e1, 500, 5200); });
      S.adim('Peki köşegen boyunca katlarsak ne olur? Turuncu parça dışarı taşıyor; iki parça üst üste gelmiyor.', 'Köşegen boyunca katlayınca parça dışarı taşar.', function () { cik(c1, 400); cik(c2, 400); gir(kg, 600, 600); gir(tasan, 800, 2600); gir(e2, 500, 3800); });
      S.adim('Demek ki dikdörtgenin köşegenleri simetri doğrusu değildir. Dikdörtgenin yalnızca iki simetri doğrusu vardır.', 'Dikdörtgenin köşegeni simetri doğrusu değildir.', function () { gir(e3); });
      seritAdimi(S, ['Karede köşegen simetri doğrusudur; dikdörtgende değildir.', 'Dikdörtgen: 2 simetri doğrusu']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Dairenin simetri doğruları'), cx = 190, cy = 180, R = 84, da = S.e(cx, cy, function (n) { svgEl('circle', { cx: 0, cy: 0, r: R, fill: '#FFE9A8', stroke: '#22305A', 'stroke-width': 3.5 }, n); svgEl('circle', { cx: 0, cy: 0, r: 4.5, fill: '#22305A' }, n); });
      const RK = ['#E0392B', '#1A4CB0', '#0A7A4F', '#8A4FD0', '#B85A00', '#B3245F'], cz = [90, 0, 45, 135, 68, 158].map(function (a, i) { const t = a * Math.PI / 180, x = (R + 16) * Math.cos(t), y = (R + 16) * Math.sin(t); return S.e(cx, cy, function (n) { svgEl('path', { d: 'M' + (-x).toFixed(1) + ' ' + (-y).toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1), stroke: RK[i], 'stroke-width': 3.5, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round' }, n); }); });
      const e1 = sKutu(S, 490, 140, 250, 60, 'sari', 'Merkezden geçen her doğru simetri doğrusu', 17, 2), e2 = sKutu(S, 490, 220, 250, 60, 'pembe', 'Sayılamayacak kadar çok', 18, 2);
      S.adim('Daire şeklindeki bir kâğıdı ortadan katlayalım. İki yarım tam üst üste gelir. Kat izi dairenin merkezinden geçer.', 'Daire ortadan katlanınca iki yarım üst üste gelir.', function () { gir(bs); gir(da); gir(cz[0], 600, 3600); });
      S.adim('Kâğıdı çevirip başka yönlerden katlayalım. Merkezden geçen her kat izi, daireyi iki eş parçaya ayırır.', 'Merkezden geçen her doğru daireyi iki eş parçaya ayırır.', function () { cz.slice(1).forEach(function (e, i) { gir(e, 500, 800 + i * 800); }); gir(e1, 500, 5200); });
      S.adim('Bu yüzden dairenin simetri doğruları sayılamayacak kadar çoktur.', 'Dairenin simetri doğruları sayılamayacak kadar çoktur.', function () { gir(e2); });
      seritAdimi(S, ['Kare dört, dikdörtgen iki, daire sayısız simetri doğrusuna sahiptir.', 'Kare 4 · Dikdörtgen 2 · Daire: sayısız']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Kilim motiflerinde simetri'), L = [[2, 0], [3, 0], [1, 1], [4, 1], [0, 2], [5, 2], [2, 2], [3, 2], [0, 3], [5, 3], [2, 3], [3, 3], [1, 4], [4, 4], [2, 5], [3, 5]], u = 34, x0 = 88, y0 = 76, iz = izgaraKur(S, x0, y0, u, 6, 6), hc = L.map(function (c) { return hucreKur(S, x0, y0, u, c, (c[0] + c[1]) % 2 ? '#E66A92' : '#4F8DEB'); });
      const c1 = eksenKur(S, x0 + 3 * u, y0 - 10, x0 + 3 * u, y0 + 6 * u + 10), c2 = eksenKur(S, x0 - 10, y0 + 3 * u, x0 + 6 * u + 10, y0 + 3 * u), e1 = sKutu(S, 480, 150, 250, 56, 'mavi', 'Dikey doğru: sağ ve sol eş', 17, 2), e2 = sKutu(S, 480, 222, 250, 56, 'turuncu', 'Yatay doğru: üst ve alt eş', 17, 2);
      S.adim('Kilimlerimizdeki motiflerde de simetri vardır. Kareli kâğıda bir motif çizelim.', 'Kilim motiflerinde de simetri vardır.', function () { gir(bs); gir(iz); hc.forEach(function (e, i) { gir(e, 300, 1800 + i * 130); }); });
      S.adim('Motifi dikey doğru boyunca katlarsak sağ ve sol yarım üst üste gelir.', 'Dikey simetri doğrusu: sağ ve sol yarım eş', function () { gir(c1); gir(e1, 500, 1600); });
      S.adim('Yatay doğru boyunca katlarsak üst ve alt yarım üst üste gelir. Bu motifin iki simetri doğrusu var.', 'Yatay simetri doğrusu: üst ve alt yarım eş', function () { gir(c2); gir(e2, 500, 1800); });
    } },
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Simetri doğrusu, şekli üst üste gelen iki eş parçaya ayırır.', 'Simetri doğrusu: şekli iki eş parçaya ayırır.', 'Simetri doğrusu, şekli üst üste gelen iki eş parçaya ayırır.'],
      ['Karenin dört simetri doğrusu vardır: iki orta çizgi ve iki köşegen.', 'Kare: 4 simetri doğrusu'],
      ['Dikdörtgenin iki simetri doğrusu vardır; köşegenleri simetri doğrusu değildir.', 'Dikdörtgen: 2 simetri doğrusu (köşegenler değil)'],
      ['Dairenin merkezinden geçen her doğru simetri doğrusudur.', 'Daire: merkezden geçen her doğru']
    ])
  ],
  dene: DeneSecim(function (r) {
    const l = [['kare', 'dikey'], ['dik', r.pick(['kosegen1', 'kosegen2'])], ['kare', r.pick(['kosegen1', 'kosegen2'])], ['daire', r.pick(['egik', 'kaymisD'])]].map(function (v, i) { const g = smGecerli(v[0], v[1]), o = ['Evet, simetri doğrusudur', 'Hayır, simetri doğrusu değildir']; return { yonerge: i === 0 ? 'Şekli kesikli çizgi boyunca katladığını düşün. İki parça üst üste gelir mi?' : 'Sıradaki şekil. Katlayınca parçalar üst üste gelir mi?', gorsel: simetriSvg(v[0], [v[1]]), soru: 'Kesikli çizgi simetri doğrusu mudur?', secenekler: o, dogru: g ? 0 : 1, ipucu: v[0] === 'dik' ? 'Dikdörtgenin uzun ve kısa kenarları farklıdır. Köşegen boyunca katlayınca köşeler nereye gelir?' : 'Çizgi şeklin tam ortasından (dairede merkezden) geçiyor mu?', tebrik: 'Doğru! Çizgi ' + SM_NEDEN[v[1]] + (g ? '; simetri doğrusudur.' : '; simetri doğrusu değildir.') }; });
    return l;
  }),
  turler: ['smDogruMu', 'smSay', 'smHangiNo', 'smKac', 'smOzellik', 'smMotif', 'smKatla'],
  bolumTur: [['smOzellik', 'smKatla'], ['smDogruMu', 'smSay', 'smKac'], ['smHangiNo', 'smMotif']]
});

/* ================= MAT.3.3.7 Simetrik şekli tamamlama ================= */
turEkle('stHucre', 'MAT.3.3.7', function (r) {
  const dikey = r() < 0.6, sut = 6, sat = 4, c = [r.int(0, 5), r.int(0, 3)], y = dikey ? yansitD(c, 3) : yansitY(c, 2), d = hucreAd(y);
  const yan = [hucreAd(dikey ? yansitY(c, 2) : yansitD(c, 3)), hucreAd([y[0] === 0 ? 1 : y[0] - 1, y[1]]), hucreAd([y[0], y[1] === 0 ? 1 : y[1] - 1]), hucreAd([Math.min(5, y[0] + 1), y[1]]), hucreAd(yansitY(yansitD(c, 3), 2))].filter(function (x) { return x !== d && x !== hucreAd(c); }), s = secenekKur(r, d, yan);
  return { q: 'Boyalı ' + hucreAd(c) + ' karesinin kırmızı ' + (dikey ? 'dikey' : 'yatay') + ' simetri doğrusuna göre simetriği hangi karedir?', svg: motifSvg(sut, sat, [c], dikey ? { dikey: 3, etiket: true } : { yatay: 2, etiket: true }), gk: hucreAd(c) + dikey, opts: s.opts, ans: s.ans, kanit: { c: c, dikey: dikey }, why: (dikey ? hucreAd(c) + ' karesi doğruya ' + (c[0] < 3 ? 3 - c[0] : c[0] - 2) + ' kare uzaklıkta. Simetriği aynı satırda, doğrunun öteki yanında ve aynı uzaklıkta olur: ' : hucreAd(c) + ' karesi doğruya ' + (c[1] < 2 ? 2 - c[1] : c[1] - 1) + ' kare uzaklıkta. Simetriği aynı sütunda, doğrunun öteki yanında ve aynı uzaklıkta olur: ') + d + '.' };
});
turEkle('stSayi', 'MAT.3.3.7', function (r) {
  const n = r.int(3, 8), l = yarimDesen(r, 4, 4, n), s = sayiSecenek(r, 2 * n, r.shuffle([n, 2 * n + 1, 2 * n - 1, n + 2, 2 * n + 2, 16 - n].filter(function (x) { return x !== 2 * n && x > 0; })), 1, 40);
  return { q: 'Şeklin sol yarısı çizilmiştir. Şekil kırmızı simetri doğrusuna göre tamamlandığında toplam kaç kare boyalı olur?', svg: motifSvg(8, 4, l, { dikey: 4 }), gk: l.map(hucreAd).join(''), opts: s.opts, ans: s.ans, uzun: false, kanit: { l: l }, why: 'Sol yarıda ' + n + ' kare boyalı. Simetriği çizilince sağ yarıda da ' + n + ' kare boyanır: ' + n + ' + ' + n + ' = ' + (2 * n) + '.' };
});
turEkle('stEksik', 'MAT.3.3.7', function (r) {
  const n = r.int(4, 7), l = yarimDesen(r, 4, 4, n), sag = l.map(function (c) { return yansitD(c, 4); }), ek = r.int(0, n - 1), eksik = sag[ek], dolu = {}; l.concat(sag).forEach(function (c) { dolu[c[0] + ',' + c[1]] = 1; });
  const bos = []; for (let i = 4; i < 8; i++) for (let j = 0; j < 4; j++) if (!dolu[i + ',' + j]) bos.push([i, j]);
  const aday = r.shuffle(bos).slice(0, 3); if (aday.length < 3) return TURLER.stSayi(r);
  const soru = r.shuffle(aday.concat([eksik])).map(function (c, i) { return [c[0], c[1], i + 1]; }), dn = soru.filter(function (c) { return c[0] === eksik[0] && c[1] === eksik[1]; })[0][2];
  return { q: 'Şekil kırmızı simetri doğrusuna göre tamamlanırken bir kare boyanmamıştır. Numaralı karelerden hangisi boyanmalıdır?', svg: motifSvg(8, 4, l, { dikey: 4, ikinci: sag.filter(function (c, i) { return i !== ek; }), soru: soru }), gk: l.map(hucreAd).join('') + ek + soru.map(function (c) { return c[0] + '' + c[1]; }).join(''), opts: ['1', '2', '3', '4'], ans: dn - 1, uzun: false, kanit: { l: l, ek: ek }, why: 'Sol yarıdaki her karenin simetriği sağ yarıda, aynı satırda ve doğruya aynı uzaklıkta olmalıdır. Eksik kalan kare ' + dn + ' numaralı karedir.' };
});
const ST_DOGRU = ['Evet; doğru tamamlanmıştır', 'Hayır; bir kare yanlış yerde boyanmıştır', 'Hayır; bir kare eksik boyanmıştır'];
turEkle('stDogruMu', 'MAT.3.3.7', function (r) {
  const n = r.int(4, 7), yatay = r() < 0.4, l = yatay ? yarimDesen(r, 3, 6, n).map(function (c) { return [c[1], c[0]]; }) : yarimDesen(r, 4, 4, n), yan = function (c) { return yatay ? yansitY(c, 3) : yansitD(c, 4); }; let sag = l.map(yan); const mod = r.int(0, 2);
  if (mod === 1) { const dolu = {}; l.concat(sag).forEach(function (c) { dolu[c[0] + ',' + c[1]] = 1; }); const i = r.int(0, n - 1), c = sag[i], kom = r.shuffle([[c[0] + 1, c[1]], [c[0] - 1, c[1]], [c[0], c[1] + 1], [c[0], c[1] - 1]]).filter(function (k) { return (yatay ? k[1] >= 3 && k[1] < 6 && k[0] >= 0 && k[0] < 6 : k[0] >= 4 && k[0] < 8 && k[1] >= 0 && k[1] < 4) && !dolu[k[0] + ',' + k[1]]; }); if (!kom.length) return TURLER.stSayi(r); sag = sag.slice(); sag[i] = kom[0]; }
  else if (mod === 2) sag = sag.filter(function (c, i) { return i !== 0; });
  return { q: 'Mavi yarım şeklin kırmızı simetri doğrusuna göre simetriği turuncu ile çizilmiştir. Şekil doğru tamamlanmış mıdır?', svg: yatay ? motifSvg(6, 6, l, { yatay: 3, ikinci: sag, birim: 30 }) : motifSvg(8, 4, l, { dikey: 4, ikinci: sag }), gk: l.map(hucreAd).join('') + sag.map(hucreAd).join('') + yatay, opts: ST_DOGRU, ans: mod, uzun: true, kanit: { l: l, sag: sag, yatay: yatay }, why: mod === 0 ? 'Her mavi karenin simetriği, doğrunun öteki yanında ve aynı uzaklıkta turuncu boyanmış. Şekil doğru tamamlanmıştır.' : mod === 1 ? 'Turuncu karelerden biri, mavi karenin simetriği olan yerde değil; komşu bir kareye boyanmış.' : 'Mavi yarıda ' + n + ' kare var; turuncu yarıda ' + (n - 1) + ' kare boyanmış. Bir kare eksik.' };
});
const ST_EKSEN = ['Dikey doğruya göre simetriktir', 'Yatay doğruya göre simetriktir', 'İki doğruya göre de simetrik değildir'];
turEkle('stEksen', 'MAT.3.3.7', function (r) {
  const mod = r.int(0, 2), l = motifUret(r, mod === 2 ? 3 : mod);
  return { q: 'Kareli kâğıttaki şekil, tam ortasından geçen dikey ya da yatay doğrudan hangisine göre simetriktir?', svg: motifSvg(6, 4, l, { renk: '#3FB487' }), gk: l.map(hucreAd).sort().join(''), opts: ST_EKSEN, ans: mod, uzun: true, kanit: { l: l }, why: mod === 0 ? 'Şekil dikey orta çizgi boyunca katlanınca sağ ve sol yarım üst üste gelir; yatay çizgi boyunca gelmez.' : mod === 1 ? 'Şekil yatay orta çizgi boyunca katlanınca üst ve alt yarım üst üste gelir; dikey çizgi boyunca gelmez.' : 'Şekil ne dikey ne de yatay orta çizgi boyunca katlanınca üst üste gelir.' };
});
turEkle('stUzak', 'MAT.3.3.7', function (r) {
  const u = r.int(1, 12), t = r.int(0, 2), c = t === 0 ? u : t === 1 ? 2 * u : u, s = sayiSecenek(r, c, r.shuffle([u, 2 * u, c + 1, c - 1, c + 2, 0].filter(function (x) { return x !== c && x >= 0; })), 0, 60);
  return { q: [' Bir kare, simetri doğrusuna ' + u + ' kare uzaklıktadır. Bu karenin simetriği doğruya kaç kare uzaklıkta olur?', 'Bir nokta simetri doğrusuna ' + u + ' birim uzaklıktadır. Nokta ile simetriği arasındaki uzaklık kaç birimdir?', 'Bir nokta ile simetriği arasındaki uzaklık ' + (2 * u) + ' birimdir. Nokta, simetri doğrusuna kaç birim uzaklıktadır?'][t].trim(), opts: s.opts, ans: s.ans, kanit: { u: u, t: t }, why: t === 0 ? 'Bir şekil ile simetriği doğruya aynı uzaklıktadır: ' + u + ' kare.' : t === 1 ? 'Nokta doğruya ' + u + ' birim, simetriği de ' + u + ' birim uzaklıktadır: ' + u + ' + ' + u + ' = ' + (2 * u) + ' birim.' : 'Doğru, nokta ile simetriğinin tam ortasındadır: ' + (2 * u) + ' birimin yarısı ' + u + ' birimdir.' };
});
soruDY('stKural', 'MAT.3.3.7', 'Simetrik şekli tamamlama', [
  'Bir karenin simetriği, simetri doğrusuna aynı uzaklıktadır.', 'Simetrik şeklin iki yarısı aynı büyüklüktedir.', 'Dikey simetri doğrusunda bir karenin simetriği aynı satırdadır.', 'Yatay simetri doğrusunda bir karenin simetriği aynı sütundadır.', 'Simetri doğrusuna bitişik karenin simetriği de doğruya bitişiktir.', 'Simetrik şeklin iki yarısı katlanınca üst üste gelir.'
], [
  ['Bir karenin simetriği doğruya daha uzak olur.', 'Simetriği doğruya aynı uzaklıktadır.'], ['Dikey simetri doğrusunda bir karenin simetriği bir alt satırdadır.', 'Simetriği aynı satırdadır.'], ['Simetrik şeklin bir yarısı ötekinden büyüktür.', 'İki yarım aynı büyüklüktedir.'], ['Yatay simetri doğrusunda bir karenin simetriği başka bir sütundadır.', 'Simetriği aynı sütundadır.'], ['Simetriği çizilen şekil, doğrunun aynı yanında kalır.', 'Simetriği doğrunun öteki yanında olur.']
]);
konu({ id: 'm3-5-2', sinif: 3, ders: 'mat', birim: 4, ad: 'Simetrik şekli tamamlayalım', cikti: 'MAT.3.3.7',
  bolumler: ['Çevremizde simetri', 'Dikey doğruya göre tamamlama', 'Yatay doğruya göre tamamlama'],
  sahneler: [
    sResim(0, 'Çevremizde simetri', [
      ['Merhaba! Bugün yarısı verilen simetrik şekilleri tamamlamayı öğreniyoruz. Doğada pek çok simetrik varlık vardır. Kelebeğin iki kanadı birbirinin eşidir.', '🦋', 'Kelebek', 'Merhaba! Kelebeğin iki kanadı birbirinin eşidir.'],
      ['Bir yaprağı ortasından katlarsak iki yanı üst üste gelir.', '🍃', 'Yaprak'],
      ['Kar tanesinin birden çok simetri doğrusu vardır.', '❄️', 'Kar tanesi'],
      ['Uğur böceğinin sağı ve solu da simetriktir.', '🐞', 'Uğur böceği']
    ], ['Simetrik bir şeklin yarısını bilirsek öteki yarısını tamamlayabiliriz.', 'Yarısını bil, tamamını çiz']),
    { b: 1, kur: function (S) {
      const bs = sBaslik(S, 'Dikey doğruya göre tamamlayalım'), u = 36, x0 = 44, y0 = 82, L = [[3, 0], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [3, 3], [3, 4]], iz = izgaraKur(S, x0, y0, u, 8, 5), sol = L.map(function (c) { return hucreKur(S, x0, y0, u, c, '#4F8DEB'); }), sag = L.map(function (c) { return hucreKur(S, x0, y0, u, yansitD(c, 4), '#F47230'); }), ek = eksenKur(S, x0 + 4 * u, y0 - 10, x0 + 4 * u, y0 + 5 * u + 10);
      const e1 = sKutu(S, 492, 120, 244, 56, 'mavi', 'Aynı satır, doğrunun öteki yanı', 16, 2), e2 = sKutu(S, 492, 190, 244, 56, 'turuncu', 'Doğruya aynı uzaklık', 17, 2), e3 = sKutu(S, 492, 256, 244, 44, 'yesil', 'İki yarım birbirinin eşi', 16, 1);
      S.adim('Kareli kâğıtta bir şeklin sol yarısı çizilmiş. Kırmızı kesikli çizgi simetri doğrusu. Şeklin sağ yarısını biz tamamlayacağız.', 'Sol yarım verilmiş; sağ yarımı tamamlayacağız.', function () { gir(bs); gir(iz); sol.forEach(function (e, i) { gir(e, 300, 1200 + i * 150); }); gir(ek, 600, 3600); });
      S.adim('Her karenin simetriği aynı satırda, doğrunun öteki yanındadır. Doğruya bitişik karelerin simetriği de doğruya bitişik olur.', 'Simetriği: aynı satır, doğrunun öteki yanı. Bitişik kare bitişik kalır.', function () { [0, 2, 5, 6, 7].forEach(function (i, k) { gir(sag[i], 400, 2200 + k * 500); }); gir(e1, 500, 800); });
      S.adim('Doğrudan bir kare uzaktaki karenin simetriği, öteki yanda yine bir kare uzakta olur. İki kare uzaktakinin simetriği de iki kare uzakta.', 'Uzaklık korunur: 1 kare uzaktaki 1 kare, 2 kare uzaktaki 2 kare uzakta.', function () { [1, 4, 3].forEach(function (i, k) { gir(sag[i], 400, 1500 + k * 1400); }); gir(e2, 500, 600); });
      S.adim('Bütün kareleri tamamladık. İki yarım birbirinin eşi oldu: simetrik bir ağaç.', 'Şekil tamamlandı: iki yarım birbirinin eşi.', function () { gir(e3); });
      seritAdimi(S, ['Simetriği çizerken kareleri tek tek say: doğruya kaç kare uzakta?', 'Kare kare say, aynı uzaklığa boya']);
    } },
    { b: 2, kur: function (S) {
      const bs = sBaslik(S, 'Yatay doğruya göre tamamlayalım'), u = 34, x0 = 60, y0 = 74, L = [[1, 0], [4, 0], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2]], iz = izgaraKur(S, x0, y0, u, 6, 6), ust = L.map(function (c) { return hucreKur(S, x0, y0, u, c, '#4F8DEB'); }), alt = L.map(function (c) { return hucreKur(S, x0, y0, u, yansitY(c, 3), '#F47230'); }), ek = eksenKur(S, x0 - 10, y0 + 3 * u, x0 + 6 * u + 10, y0 + 3 * u);
      const e1 = sKutu(S, 470, 130, 270, 56, 'mavi', 'Aynı sütun, doğrunun öteki yanı', 16, 2), e2 = sKutu(S, 470, 204, 270, 56, 'turuncu', 'Üstteki alta, alttaki üste gelir', 16, 2);
      S.adim('Simetri doğrusu yatay da olabilir. Bu kez şeklin üst yarısı verilmiş.', 'Simetri doğrusu yatay: üst yarım verilmiş.', function () { gir(bs); gir(iz); ust.forEach(function (e, i) { gir(e, 300, 800 + i * 120); }); gir(ek, 600, 2800); });
      S.adim('Yatay doğruda her karenin simetriği aynı sütunda, doğrunun altındadır. Doğruya bitişik sıra, yine doğruya bitişik olur.', 'Simetriği: aynı sütun, doğrunun öteki yanı.', function () { [6, 7, 8, 9, 10, 11].forEach(function (i, k) { gir(alt[i], 350, 2600 + k * 260); }); gir(e1, 500, 800); });
      S.adim('Doğrudan uzaklaştıkça sıralar da ters döner: en üstteki sıra en alta gelir. Sudaki yansıma gibi düşünebiliriz.', 'En üstteki sıra en alta gelir: sudaki yansıma gibi.', function () { [2, 3, 4, 5, 0, 1].forEach(function (i, k) { gir(alt[i], 350, 1200 + k * 420); }); gir(e2, 500, 600); });
      seritAdimi(S, ['Dikey doğruda sağ ile sol, yatay doğruda üst ile alt yer değiştirir.', 'Dikey: sağ ↔ sol · Yatay: üst ↔ alt']);
    } },
    sKart(2, 'Simetriği çizerken üç kural', [
      ['Simetriği çizerken üç kuralı aklımızda tutarız. Bir: simetriği doğrunun öteki yanındadır.', '1. Doğrunun öteki yanında', 'Bir: simetriği doğrunun öteki yanındadır.'],
      ['İki: doğruya uzaklığı aynıdır.', '2. Doğruya aynı uzaklıkta'],
      ['Üç: şeklin büyüklüğü ve biçimi değişmez; yalnızca yönü döner.', '3. Aynı büyüklükte, ayna görüntüsü gibi']
    ], ['Çizdikten sonra kâğıdı katladığını düşün: üst üste geliyor mu?', 'Kontrol: katlayınca üst üste gelmeli']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Simetrik şeklin iki yarısı birbirinin eşidir.', 'İki yarım birbirinin eşidir.', 'Simetrik şeklin iki yarısı birbirinin eşidir.'],
      ['Bir karenin simetriği doğruya aynı uzaklıktadır.', 'Simetriği doğruya aynı uzaklıkta'],
      ['Dikey doğruda simetriği aynı satırda, yatay doğruda aynı sütunda olur.', 'Dikey doğru: aynı satır · Yatay doğru: aynı sütun'],
      ['Tamamladıktan sonra katlayarak kontrol ederiz.', 'Kontrol: katlayınca üst üste gelmeli']
    ])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let i = 0; i < 4; i++) { const dikey = i % 2 === 0, c = [r.int(0, 5), r.int(0, 3)], y = dikey ? yansitD(c, 3) : yansitY(c, 2), d = hucreAd(y), s = secenekKur(r, d, [hucreAd(dikey ? yansitY(c, 2) : yansitD(c, 3)), hucreAd([y[0] === 0 ? 1 : y[0] - 1, y[1]]), hucreAd([y[0], y[1] === 0 ? 1 : y[1] - 1]), hucreAd(yansitY(yansitD(c, 3), 2))].filter(function (x) { return x !== d && x !== hucreAd(c); })); l.push({ yonerge: i === 0 ? 'Boyalı karenin simetriğini bul. Önce doğruya kaç kare uzakta olduğunu say.' : dikey ? 'Dikey doğru: simetriği aynı satırda olur.' : 'Bu kez doğru yatay: simetriği aynı sütunda olur.', gorsel: motifSvg(6, 4, [c], dikey ? { dikey: 3, etiket: true } : { yatay: 2, etiket: true }), soru: hucreAd(c) + ' karesinin simetriği hangi karedir?', secenekler: s.opts, dogru: s.ans, ipucu: dikey ? 'Aynı satırda kal (' + (c[1] + 1) + '. satır). Doğrunun öteki yanında, aynı uzaklıktaki kareyi bul.' : 'Aynı sütunda kal (' + 'ABCDEF'.charAt(c[0]) + ' sütunu). Doğrunun öteki yanında, aynı uzaklıktaki kareyi bul.', tebrik: 'Doğru! ' + hucreAd(c) + ' karesinin simetriği ' + d + ' karesidir.' }); }
    return l;
  }),
  turler: ['stHucre', 'stSayi', 'stEksik', 'stDogruMu', 'stEksen', 'stUzak', 'stKural'],
  bolumTur: [['stKural', 'stEksen'], ['stHucre', 'stSayi', 'stEksik'], ['stDogruMu', 'stUzak']]
});

/* ================= MAT.3.3.8 Yönergelerle simetri (kodlama) ================= */
function kodKisa(l) { return l.map(function (a) { return a[1] + ' ' + YON_AD[a[0]]; }).join(', '); }
function kodBoy(l) { return l.reduce(function (t, a) { return t + a[1]; }, 0); }
turEkle('kdTers', 'MAT.3.3.8', function (r) {
  const dikey = r() < 0.6, y = r.pick(['R', 'L', 'U', 'D']), n = r.int(1, 6), k = kodYansit([[y, n]], dikey)[0], d = n + ' birim ' + YON_AD[k[0]];
  const s = secenekKur(r, d, ['R', 'L', 'U', 'D'].filter(function (x) { return x !== k[0]; }).map(function (x) { return n + ' birim ' + YON_AD[x]; }));
  return { q: 'Bir şeklin ' + (dikey ? 'dikey' : 'yatay') + ' simetri doğrusuna göre simetriği çiziliyor. Yarım şekildeki "' + n + ' birim ' + YON_AD[y] + '" yönergesi, simetriği çizilirken nasıl uygulanır?', opts: s.opts, ans: s.ans, kanit: { dikey: dikey, y: y, n: n }, why: dikey ? 'Dikey simetri doğrusunda sağ ile sol yer değiştirir; yukarı ve aşağı aynı kalır. Bu yüzden yönerge "' + d + '" olur.' : 'Yatay simetri doğrusunda yukarı ile aşağı yer değiştirir; sağ ve sol aynı kalır. Bu yüzden yönerge "' + d + '" olur.' };
});
turEkle('kdSimetri', 'MAT.3.3.8', function (r) {
  const kod = kodUret(r), dikey = r() < 0.7, dg = kodYansit(kod, dikey), d = kodKisa(dg), ters = kodKisa(kodYansit(kod, !dikey)), bozuk = dg.map(function (a, i) { return i === 0 ? [a[0], a[1] + 1] : a; }), s = secenekKur(r, d, [kodKisa(kod), ters, kodKisa(bozuk), kodKisa(kodYansit(kodYansit(kod, true), false))].filter(function (x) { return x !== d; }));
  return { q: 'Bir şeklin yarısı şu yönergeyle çizildi: ' + kodKisa(kod) + '. ' + (dikey ? 'Dikey' : 'Yatay') + ' simetri doğrusuna göre öteki yarıyı çizen yönerge hangisidir?', opts: s.opts, ans: s.ans, uzun: true, kanit: { kod: kod, dikey: dikey }, why: (dikey ? 'Dikey simetri doğrusunda sağ ile sol yer değiştirir; yukarı ve aşağı aynı kalır.' : 'Yatay simetri doğrusunda yukarı ile aşağı yer değiştirir; sağ ve sol aynı kalır.') + ' Adım sayıları değişmez. Yönerge: ' + d + '.' };
});
turEkle('kdKod', 'MAT.3.3.8', function (r) {
  const kod = kodUret(r), P = kodYol([4, 5], kod), d = kodKisa(kod), y1 = kodKisa(kodYansit(kod, true)), y2 = kodKisa(kod.map(function (a, i) { return i === 1 ? [a[0], a[1] + 1] : a; })), y3 = kodKisa(kod.map(function (a, i) { return i === 0 ? [a[0], a[1] + 1] : i === kod.length - 1 ? [a[0], a[1] + 1] : a; })), s = secenekKur(r, d, [y1, y2, y3]);
  return { q: 'A noktasından başlanarak çizilen mavi yol hangi yönergeyle çizilmiştir?', svg: yolSvg(8, 5, [{ P: P }], { dikey: 4, harfler: [[4, 5, 'A']] }), gk: d, opts: s.opts, ans: s.ans, uzun: true, kanit: { kod: kod }, why: 'A noktasından başlayıp çizgiyi izleriz ve her düz parçada kaç birim gidildiğini sayarız: ' + d + '.' };
});
turEkle('kdCevre', 'MAT.3.3.8', function (r) {
  const kod = kodUret(r), P = kodYol([4, 5], kod), b = kodBoy(kod), t = r.int(0, 1), c = t === 0 ? b : 2 * b, s = sayiSecenek(r, c, r.shuffle([b, 2 * b, c + 1, c - 1, c + 2, b + 2].filter(function (x) { return x !== c && x > 0; })), 1, 80);
  return { q: t === 0 ? 'A noktasından başlanarak çizilen mavi yolun toplam uzunluğu kaç birimdir?' : 'Mavi yol, yarım bir şeklin kenarlarıdır. Şekil kırmızı simetri doğrusuna göre tamamlanırsa oluşan şeklin çevre uzunluğu kaç birim olur?', svg: yolSvg(8, 5, [{ P: P }], { dikey: 4, harfler: [[4, 5, 'A']] }), gk: kodKisa(kod) + t, opts: s.opts, ans: s.ans, uzun: false, kanit: { kod: kod, t: t }, why: 'Mavi yol: ' + kod.map(function (a) { return a[1]; }).join(' + ') + ' = ' + b + ' birim.' + (t === 1 ? ' Simetriği de ' + b + ' birimdir. İki yarım birleşince çevre ' + b + ' + ' + b + ' = ' + c + ' birim olur (simetri doğrusu üzerindeki çizgi şeklin içinde kalır).' : '') };
});
turEkle('kdHata', 'MAT.3.3.8', function (r) {
  const kod = [['R', r.int(1, 3)], ['U', r.int(1, 3)], ['L', r.int(1, 3)]], dg = kodYansit(kod, true), h = r.int(0, 3), gost = dg.map(function (a) { return a.slice(); }), opts = ['1. adımda', '2. adımda', '3. adımda', 'Hata yapılmamıştır'];
  if (h < 3) { if (r() < 0.5 && h !== 1) gost[h][0] = kod[h][0]; else gost[h][1] = gost[h][1] + 1; }
  return { q: 'Yarım şekil şu yönergeyle çizildi: ' + kodKisa(kod) + '. Dikey simetri doğrusuna göre simetriği için şu yönerge yazıldı: ' + kodKisa(gost) + '. Hangi adımda hata yapılmıştır?', opts: opts, ans: h, uzun: false, kanit: { kod: kod, gost: gost }, why: 'Doğru yönerge: ' + kodKisa(dg) + '. ' + (h === 3 ? 'Yazılan yönerge bununla aynıdır; hata yoktur.' : (h + 1) + '. adım "' + dg[h][1] + ' ' + YON_AD[dg[h][0]] + '" olmalıydı; "' + gost[h][1] + ' ' + YON_AD[gost[h][0]] + '" yazılmış.') };
});
turEkle('kdSon', 'MAT.3.3.8', function (r) {
  const a = r.int(1, 4), b = r.int(1, 4), ters = r() < 0.5, opts = r.shuffle([a + ' birim sağında, ' + b + ' birim yukarısında', a + ' birim solunda, ' + b + ' birim yukarısında', b + ' birim sağında, ' + a + ' birim yukarısında' + (a === b ? ' ve 1 birim ötesinde' : ''), a + ' birim sağında, ' + b + ' birim aşağısında']), d = ters ? a + ' birim solunda, ' + b + ' birim yukarısında' : a + ' birim sağında, ' + b + ' birim yukarısında';
  return { q: (ters ? 'Dikey simetri doğrusu üzerindeki A noktasından başlanıp "' + a + ' sağa, ' + b + ' yukarı" yönergesiyle B noktasına ulaşılıyor. B noktasının simetriği, A noktasına göre nerededir?' : 'A noktasından başlanıp "' + a + ' sağa, ' + b + ' yukarı" yönergesi uygulanıyor. Ulaşılan nokta, A noktasına göre nerededir?'), opts: opts, ans: opts.indexOf(d), uzun: true, kanit: { a: a, b: b, ters: ters }, why: ters ? 'B noktası A\'nın ' + a + ' birim sağında, ' + b + ' birim yukarısındadır. Dikey doğruya göre simetriğinde sağ, sola döner: ' + d + '.' : 'Yönerge sırayla uygulanır: ' + a + ' birim sağa, sonra ' + b + ' birim yukarı gidilir.' };
});
soruListe('kdBilgi', 'MAT.3.3.8', [
  ['Dikey simetri doğrusuna göre simetri çizilirken hangi yönler yer değiştirir?', 'Sağ ile sol', ['Yukarı ile aşağı', 'Hepsi', 'Hiçbiri'], 'Dikey doğrunun iki yanı sağ ve soldur; bu yönler yer değiştirir. Yukarı ve aşağı aynı kalır.'],
  ['Yatay simetri doğrusuna göre simetri çizilirken hangi yönler yer değiştirir?', 'Yukarı ile aşağı', ['Sağ ile sol', 'Hepsi', 'Hiçbiri'], 'Yatay doğrunun iki yanı üst ve alttır; yukarı ile aşağı yer değiştirir. Sağ ve sol aynı kalır.'],
  ['Simetriği çizerken yönergedeki adım sayıları (birimler) nasıl değişir?', 'Değişmez', ['İki katına çıkar', 'Yarıya iner', 'Bir artar'], 'Simetrik şeklin iki yarısı eştir; uzunluklar değişmez, yalnızca bazı yönler değişir.'],
  ['Bir yönergeyle şekil çizerken ilk olarak ne belirlenir?', 'Başlangıç noktası', ['Şeklin rengi', 'Kâğıdın boyutu', 'Son adım'], 'Yönerge bir başlangıç noktasından başlar; bütün adımlar bu noktaya göre uygulanır.'],
  ['"3 sağa, 2 yukarı, 3 sola" yönergesiyle çizilen yolun uzunluğu kaç birimdir?', '8', ['5', '6', '3'], '3 + 2 + 3 = 8 birim.'],
  ['Yönergeyle çizilen bir yarım şeklin simetriği doğru çizildiyse aşağıdakilerden hangisi olur?', 'Kâğıt doğru boyunca katlanınca iki yarım üst üste gelir', ['İki yarım farklı büyüklükte olur', 'Şekil doğrunun tek yanında kalır', 'Şeklin kenar sayısı azalır'], 'Simetrik şeklin iki yarısı katlanınca üst üste gelir.']
]);
/* yönergeyle çizim sahnesi: sağ yarım adım adım çizilir, sonra simetriği */
function sKodCiz(b, baslik, kod, serit, giris) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), u = 36, x0 = 48, y0 = 82, bas = [4, 5], P = kodYol(bas, kod), yk = kodYansit(kod, true), Q = kodYol(bas, yk), X = function (p) { return x0 + p[0] * u; }, Y = function (p) { return y0 + p[1] * u; };
    const kagit = S.e(0, 0, function (g) { for (let i = 0; i <= 8; i++) for (let j = 0; j <= 5; j++) svgEl('circle', { cx: x0 + i * u, cy: y0 + j * u, r: 2.8, fill: '#9AA8C6' }, g); }), ek = eksenKur(S, X(bas), y0 - 12, X(bas), y0 + 5 * u + 12);
    const A = S.e(X(bas), Y(bas), function (g) { svgEl('circle', { cx: 0, cy: 0, r: 8, fill: '#0A7A4F', stroke: '#fff', 'stroke-width': 2.5 }, g); yazi(g, 14, 20, 'A', 16, '#22305A'); });
    const parca = function (L, renk) { return L.slice(1).map(function (p, i) { return S.e(0, 0, function (g) { svgEl('path', { d: 'M' + X(L[i]) + ' ' + Y(L[i]) + 'L' + X(p) + ' ' + Y(p), stroke: renk, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, g); }); }); }, s1 = parca(P, '#1A4CB0'), s2 = parca(Q, '#F47230');
    const e1 = sKutu(S, 492, 124, 250, 62, 'mavi', kodYaz(kod), 20, 2), e2 = sKutu(S, 492, 202, 250, 62, 'turuncu', kodYaz(yk), 20, 2), e3 = sKutu(S, 492, 270, 250, 40, 'yesil', 'Sağ ↔ sol yer değiştirdi', 16, 1);
    S.adim((giris || '') + 'Simetri doğrusu üzerindeki A noktasından başlıyoruz. Yönergemiz: ' + kodSoz(kod) + '.', 'Yönerge: ' + kodKisa(kod), function () { gir(bs); gir(kagit); gir(ek, 500, 600); gir(A, 400, 1200); gir(e1, 500, 2600); });
    S.adim('Yönergeyi adım adım izleyerek yarım şekli çizelim.', 'Yönergeyi adım adım izleyerek çizeriz.', function () { s1.forEach(function (e, i) { gir(e, 600, 600 + i * 900); }); });
    S.adim('Şimdi simetriğini çizelim. Dikey simetri doğrusunda sağ ile sol yer değiştirir; yukarı ve aşağı aynı kalır. Yeni yönergemiz: ' + kodSoz(yk) + '.', 'Simetriği: ' + kodKisa(yk), function () { gir(e2, 500, 300); s2.forEach(function (e, i) { gir(e, 600, 6800 + i * 900); }); });
    S.adim('İki yarım birleşti. Şeklimiz simetri doğrusuna göre simetrik oldu.', 'İki yarım birleşti: simetrik şekil tamam.', function () { gir(e3); });
    seritAdimi(S, serit);
  } };
}
konu({ id: 'm3-5-3', sinif: 3, ders: 'mat', birim: 4, ad: 'Yönergelerle simetrik şekil çizelim', cikti: 'MAT.3.3.8',
  bolumler: ['Yön okları ve yönerge', 'Yönergeyle çizelim, simetriğini bulalım', 'Yatay doğru ve kontrol'],
  sahneler: [
    sYazi(0, 'Yön okları ve yönerge', [
      ['Merhaba! Bugün yönergelerle simetrik şekiller çizmeyi öğreniyoruz. Yönergelerimizde dört yön oku kullanırız: sağ, sol, yukarı ve aşağı.', '→ sağa · ← sola · ↑ yukarı · ↓ aşağı', { boy: 26 }, 'Merhaba! Dört yön: sağa, sola, yukarı, aşağı.'],
      ['Okun yanındaki sayı, o yönde kaç birim gideceğimizi söyler. Örneğin iki birim sağa.', '2 →  :  2 birim sağa', { kutu: 'mavi' }, '2 birim sağa'],
      ['Üç birim yukarı.', '3 ↑  :  3 birim yukarı', { kutu: 'turuncu' }, '3 birim yukarı'],
      ['Yönergeleri art arda yazarak bir şeklin nasıl çizileceğini anlatırız. Buna kodlama da denir.', '2 →,  3 ↑,  2 ←', { kutu: 'yesil' }, 'Yönerge: 2 sağa, 3 yukarı, 2 sola']
    ], ['Her yönerge bir başlangıç noktasından başlar.', 'Önce başlangıç noktası, sonra adımlar']),
    sKodCiz(1, 'Yönergeyle çizelim', [['R', 2], ['U', 3], ['L', 2]], ['Simetriğinde adım sayıları aynı kalır, sağ ile sol değişir.', 'Adımlar aynı · sağ ↔ sol']),
    sKodCiz(1, 'Basamaklı bir şekil', [['R', 3], ['U', 2], ['L', 1], ['U', 1], ['L', 2]], ['Yukarı ve aşağı adımları dikey simetride hiç değişmez.', 'Dikey simetri: yukarı ve aşağı aynı']),
    sYazi(2, 'Simetri doğrusu yatay olursa', [
      ['Simetri doğrusu yataysa bu kez yukarı ile aşağı yer değiştirir. Sağ ve sol aynı kalır.', 'Yatay doğru: ↑ ile ↓ yer değiştirir', { kutu: 'sari' }, 'Yatay doğruda yukarı ile aşağı yer değiştirir.'],
      ['Üst yarım: iki birim yukarı, üç birim sağa, iki birim aşağı.', 'Üst yarım:  2 ↑,  3 →,  2 ↓', { kutu: 'mavi' }, 'Üst yarım: 2 yukarı, 3 sağa, 2 aşağı'],
      ['Alt yarım: iki birim aşağı, üç birim sağa, iki birim yukarı.', 'Alt yarım:  2 ↓,  3 →,  2 ↑', { kutu: 'turuncu' }, 'Alt yarım: 2 aşağı, 3 sağa, 2 yukarı']
    ], ['Dikey doğruda sağ ile sol, yatay doğruda yukarı ile aşağı değişir.', 'Dikey: → ↔ ← · Yatay: ↑ ↔ ↓']),
    sSira(2, 'Kendi yönergeni yaz ve kontrol et', [
      ['Sen de kendi şeklini kodlayabilirsin. Önce başlangıç noktasını ve simetri doğrusunu belirle.', '📍', 'Başlangıcı belirle'],
      ['Yarım şeklin yönergesini adım adım yaz.', '📝', 'Yönergeyi yaz'],
      ['Simetriği için yönleri değiştir ve çiz.', '🔁', 'Yönleri değiştir'],
      ['Kâğıdı katladığını düşünerek kontrol et.', '✅', 'Kontrol et']
    ], ['İki yarım katlanınca üst üste geliyorsa yönergen doğrudur.', 'Katla ve kontrol et']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Yönerge, bir şeklin nasıl çizileceğini adım adım anlatır.', 'Yönerge: yön oku + birim sayısı', 'Yönerge, bir şeklin nasıl çizileceğini adım adım anlatır.'],
      ['Dikey simetri doğrusunda sağ ile sol yer değiştirir.', 'Dikey doğru: sağ ↔ sol'],
      ['Yatay simetri doğrusunda yukarı ile aşağı yer değiştirir.', 'Yatay doğru: yukarı ↔ aşağı'],
      ['Adım sayıları hiç değişmez.', 'Birim sayıları aynı kalır.']
    ])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let i = 0; i < 3; i++) { const dikey = i !== 2, y = r.pick(dikey ? ['R', 'L'] : ['U', 'D']), n = r.int(1, 5), k = kodYansit([[y, n]], dikey)[0], d = n + ' birim ' + YON_AD[k[0]], s = secenekKur(r, d, ['R', 'L', 'U', 'D'].filter(function (x) { return x !== k[0]; }).map(function (x) { return n + ' birim ' + YON_AD[x]; })); l.push({ yonerge: i === 0 ? 'Dikey simetri doğrusuna göre simetri çiziyoruz. Yönergenin karşılığını seç.' : dikey ? 'Bir yönerge daha. Dikey doğruda hangi yönler değişiyordu?' : 'Dikkat: bu kez simetri doğrusu yatay.', soru: '"' + n + ' birim ' + YON_AD[y] + '" yönergesinin ' + (dikey ? 'dikey' : 'yatay') + ' doğruya göre karşılığı nedir?', secenekler: s.opts, dogru: s.ans, ipucu: dikey ? 'Dikey doğruda sağ ile sol yer değiştirir.' : 'Yatay doğruda yukarı ile aşağı yer değiştirir.', tebrik: 'Doğru! Karşılığı "' + d + '" olur.' }); }
    const kod = kodUret(r), d = kodKisa(kodYansit(kod, true)), s = secenekKur(r, d, [kodKisa(kod), kodKisa(kodYansit(kod, false)), kodKisa(kodYansit(kodYansit(kod, true), false))].filter(function (x) { return x !== d; }));
    l.push({ yonerge: 'Son tur: mavi yarım şeklin dikey doğruya göre simetriğini çizen yönergeyi seç.', gorsel: yolSvg(8, 5, [{ P: kodYol([4, 5], kod) }], { dikey: 4, harfler: [[4, 5, 'A']] }), soru: 'Yarım şekil: ' + kodKisa(kod) + '. Simetriğinin yönergesi hangisidir?', secenekler: s.opts, dogru: s.ans, ipucu: 'Yalnızca "sağa" ve "sola" sözcüklerini değiştir; sayılar ve yukarı-aşağı aynı kalır.', tebrik: 'Harika! Simetriğin yönergesi: ' + d + '.' });
    return l;
  }),
  turler: ['kdTers', 'kdSimetri', 'kdKod', 'kdCevre', 'kdHata', 'kdSon', 'kdBilgi'],
  bolumTur: [['kdBilgi', 'kdSon'], ['kdKod', 'kdSimetri', 'kdCevre'], ['kdTers', 'kdHata']]
});
