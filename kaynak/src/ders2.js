/* ===== 2. konu: Sayıları sıralama (MAT.3.1.3) =====
   Programdaki süreç bileşenleri: öncelik-sonralık ilişkisi; sayıları bulundukları onluk ve yüzlüklere göre ayırma;
   en yakın onluk ve yüzlüğe göre sınıflandırma ve ifade etme. Model: sayı doğrusu. Semboller: > ve <. Sayılar 1000'e kadar. */
function sayiDogrusu(S, y, bas, son, adim) {
  const x0 = 60, w = 520, xOf = function (v) { return x0 + (v - bas) / (son - bas) * w; };
  const e = S.e(0, 0, function (n) {
    svgEl('path', { d: 'M' + (x0 - 26) + ' ' + y + 'H' + (x0 + w + 26), stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round' }, n);
    svgEl('path', { d: 'M' + (x0 + w + 16) + ' ' + (y - 8) + 'l12 8-12 8M' + (x0 - 16) + ' ' + (y - 8) + 'l-12 8 12 8', fill: 'none', stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, n);
    for (let v = bas; v <= son; v += adim) { svgEl('path', { d: 'M' + xOf(v) + ' ' + (y - 10) + 'v20', stroke: '#22305A', 'stroke-width': 3, 'stroke-linecap': 'round' }, n); yazi(n, xOf(v), y + 38, String(v), 17, '#22305A'); }
  });
  return { e: e, x: xOf, y: y };
}
function isaretci(S, x, y, t, renk) { return S.e(x, y, function (n) { svgEl('circle', { cx: 0, cy: 0, r: 11, fill: renk, stroke: '#FFFFFF', 'stroke-width': 3 }, n); svgEl('rect', { x: -30, y: -54, width: 60, height: 32, rx: 12, fill: renk }, n); svgEl('path', { d: 'M-7 -23h14l-7 9Z', fill: renk }, n); yazi(n, 0, -31, t, 20, '#FFFFFF'); }); }
function halka(S, x, y, renk) { return S.e(x, y, function (n) { svgEl('rect', { x: -24, y: 20, width: 48, height: 28, rx: 10, fill: 'none', stroke: renk, 'stroke-width': 3.5 }, n); }); }
function kopru(S, xa, xb, y, t, renk) { return S.e(0, 0, function (n) { const m = (xa + xb) / 2, h = Math.min(46, 14 + Math.abs(xb - xa) * 0.14); svgEl('path', { d: 'M' + xa + ' ' + (y - 16) + 'Q' + m + ' ' + (y - 16 - h * 2) + ' ' + xb + ' ' + (y - 16), fill: 'none', stroke: renk, 'stroke-width': 3.5, 'stroke-dasharray': '6 6', 'stroke-linecap': 'round' }, n); yazi(n, m, y - 24 - h, t, 18, renk); }); }
function buyukSayi(S, x, y, n, boy) { const rk = [RB.y[1], RB.o[1], '#B88600'], d = String(n).split(''); return d.map(function (c, i) { return S.yazi(x + (i - 1) * boy * 0.62, y, c, boy, rk[i]); }); }
function cerceve(S, x, y, w, h, renk) { return S.e(x, y, function (n) { svgEl('rect', { x: -w / 2, y: -h, width: w, height: h + 14, rx: 12, fill: 'none', stroke: renk, 'stroke-width': 4 }, n); }); }
function sayiKarti(S, x, y, t) { return S.e(x, y, function (n) { svgEl('rect', { x: -62, y: -40, width: 124, height: 64, rx: 16, fill: '#FFFFFF', stroke: '#C6D3EA', 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 40, '#22305A'); }); }

const SAHNELER2 = [
  { b: 0, kur: function (S) {
      const d = sayiDogrusu(S, 190, 340, 350, 1), m = isaretci(S, d.x(347), 190, '347', '#8E5BEA'), h1 = halka(S, d.x(346), 190, '#F2A100'), h2 = halka(S, d.x(348), 190, '#00A389');
      const t1 = S.yazi(200, 70, 'bir önce: 346', 26, '#B88600'), t2 = S.yazi(450, 70, 'bir sonra: 348', 26, '#12784B'), sr = S.serit('← küçülür        büyür →', 300);
      S.adim('Sayıları sayı doğrusuna sırayla dizeriz.', null, function () { gir(d.e, 800); });
      S.adim('Üç yüz kırk yedi burada.', '347 burada.', function () { gir(m); });
      S.adim('Ondan bir önce üç yüz kırk altı gelir.', 'Ondan bir önce 346 gelir.', function () { gir(h1); gir(t1, 650, 200); });
      S.adim('Bir sonra ise üç yüz kırk sekiz gelir.', 'Bir sonra ise 348 gelir.', function () { gir(h2); gir(t2, 650, 200); });
      S.adim('Sayı doğrusunda sağa gittikçe sayılar büyür, sola gittikçe küçülür.', null, function () { gir(sr); });
    } },
  { b: 0, kur: function (S) {
      const d = sayiDogrusu(S, 190, 295, 305, 1), m = isaretci(S, d.x(299), 190, '299', '#8E5BEA'), m2 = isaretci(S, d.x(300), 190, '300', '#2F7BFF'), k = kopru(S, d.x(299), d.x(300), 190 - 44, '+1', '#2F7BFF');
      const sr = S.serit('299\'dan bir sonra 300 gelir', 300);
      S.adim('Şimdi iki yüz doksan dokuza bakalım.', 'Şimdi 299\'a bakalım.', function () { gir(d.e, 800); gir(m, 650, 500); });
      S.adim('Ondan bir sonra üç yüz gelir.', 'Ondan bir sonra 300 gelir.', function () { gir(k); gir(m2, 650, 400); });
      S.adim('Birlikler ve onluklar dolunca yeni bir yüzlüğe geçeriz.', null, function () { gir(sr); });
    } },
  { b: 1, kur: function (S) {
      const A = buyukSayi(S, 190, 170, 452, 86), B = buyukSayi(S, 450, 170, 427, 86), bas = S.yazi(320, 46, 'Hangisi büyük?', 28, '#22305A');
      const c1 = [cerceve(S, 190 - 53, 170, 58, 76, RB.y[1]), cerceve(S, 450 - 53, 170, 58, 76, RB.y[1])], c2 = [cerceve(S, 190, 170, 58, 76, RB.o[1]), cerceve(S, 450, 170, 58, 76, RB.o[1])];
      const n1 = S.yazi(320, 240, 'yüzler: 4 = 4', 26, RB.y[1]), n2 = S.yazi(320, 240, 'onlar: 5 > 2', 26, RB.o[1]), im = S.yazi(320, 172, '>', 80, '#8E5BEA'), sr = S.serit('452 > 427   ·   427 < 452', 304);
      S.adim('İki sayıyı karşılaştıralım: dört yüz elli iki ve dört yüz yirmi yedi.', 'İki sayıyı karşılaştıralım: 452 ve 427.', function () { gir(bas); A.concat(B).forEach(function (e, i) { gir(e, 600, 200 + i * 80); }); });
      S.adim('Önce yüzler basamağına bakarız. İkisinde de dört var; eşit.', 'Önce yüzler basamağına bakarız. İkisinde de 4 var; eşit.', function () { c1.forEach(function (e) { gir(e); }); gir(n1, 650, 300); });
      S.adim('Sonra onlar basamağına bakarız. Beş, ikiden büyük.', 'Sonra onlar basamağına bakarız. 5, 2\'den büyük.', function () { c1.forEach(function (e) { cik(e); }); cik(n1); c2.forEach(function (e) { gir(e, 650, 350); }); gir(n2, 650, 550); });
      S.adim('Öyleyse dört yüz elli iki daha büyüktür.', 'Öyleyse 452 daha büyüktür.', function () { gir(im); });
      S.adim('Büyüktür işaretinin açık ağzı her zaman büyük sayıya bakar.', null, function () { c2.forEach(function (e) { cik(e); }); cik(n2); gir(sr, 650, 300); });
    } },
  { b: 1, kur: function (S) {
      const bas = S.yazi(320, 50, 'Küçükten büyüğe sıralayalım', 26, '#22305A'), a = sayiKarti(S, 140, 150, '318'), b = sayiKarti(S, 320, 150, '381'), c = sayiKarti(S, 500, 150, '183');
      const i1 = S.yazi(230, 160, '<', 44, '#8E5BEA'), i2 = S.yazi(410, 160, '<', 44, '#8E5BEA'), n1 = S.yazi(320, 240, '318 ve 381: onlar basamağı 1 < 8', 24, RB.o[1]), sr = S.serit('183 < 318 < 381', 304);
      S.adim('Bu üç sayıyı küçükten büyüğe sıralayalım.', null, function () { gir(bas); [a, b, c].forEach(function (e, i) { gir(e, 600, 200 + i * 120); }); });
      S.adim('Yüzler basamağı en küçük olan yüz seksen üç; o en başa gelir.', 'Yüzler basamağı en küçük olan 183; o en başa gelir.', function () { git(c, 140, 150, 1300); git(a, 320, 150, 1300); git(b, 500, 150, 1300); });
      S.adim('Üç yüz on sekiz ile üç yüz seksen birin yüzler basamağı aynı. Onlar basamağına bakarız: bir, sekizden küçük.', '318 ile 381\'in yüzler basamağı aynı. Onlar basamağına bakarız: 1, 8\'den küçük.', function () { gir(n1); });
      S.adim('Sıralama: yüz seksen üç, üç yüz on sekiz, üç yüz seksen bir.', 'Sıralama: 183, 318, 381.', function () { gir(i1); gir(i2, 650, 200); gir(sr, 650, 400); });
    } },
  { b: 2, kur: function (S) {
      const d = sayiDogrusu(S, 200, 340, 350, 1), m = isaretci(S, d.x(347), 200, '347', '#8E5BEA'), h1 = halka(S, d.x(340), 200, '#F2A100'), h2 = halka(S, d.x(350), 200, '#00A389');
      const k1 = kopru(S, d.x(340), d.x(347), 200, '7 adım', '#B88600'), k2 = kopru(S, d.x(347), d.x(350), 200 - 40, '3 adım', '#00A389'), sr = S.serit('347 → en yakın onluk 350', 304);
      S.adim('Üç yüz kırk yedi, hangi iki onluğun arasında?', '347, hangi iki onluğun arasında?', function () { gir(d.e, 800); gir(m, 650, 500); });
      S.adim('Üç yüz kırk ile üç yüz ellinin arasında.', '340 ile 350\'nin arasında.', function () { gir(h1); gir(h2, 650, 250); });
      S.adim('Üç yüz kırka yedi adım,', '340\'a 7 adım,', function () { gir(k1); });
      S.adim('üç yüz elliye üç adım uzak.', '350\'ye 3 adım uzak.', function () { gir(k2); });
      S.adim('Üç yüz elliye daha yakın. En yakın onluk üç yüz elli.', '350\'ye daha yakın. En yakın onluk 350.', function () { cik(k1); cik(h1); git(m, d.x(350), 200, 1200, 300); gir(sr, 650, 700); });
    } },
  { b: 2, kur: function (S) {
      const d = sayiDogrusu(S, 190, 340, 350, 1), m1 = isaretci(S, d.x(342), 190, '342', '#F2A100'), m2 = isaretci(S, d.x(345), 190, '345', '#8E5BEA');
      const t1 = S.yazi(170, 70, '342 → 340', 28, '#B88600'), t2 = S.yazi(470, 70, '345 → 350', 28, '#5A2FB0'), sr = S.serit('Birler 0-4: alt onluk   ·   5-9: üst onluk', 300);
      S.adim('Üç yüz kırk iki ise üç yüz kırka daha yakındır.', '342 ise 340\'a daha yakındır.', function () { gir(d.e, 800); gir(m1, 650, 500); git(m1, d.x(340), 190, 1200, 1500); gir(t1, 650, 2200); });
      S.adim('Peki tam ortadaki üç yüz kırk beş?', 'Peki tam ortadaki 345?', function () { gir(m2); });
      S.adim('Tam ortadaki sayıları üst onluğa yuvarlarız: üç yüz elli.', 'Tam ortadaki sayıları üst onluğa yuvarlarız: 350.', function () { git(m2, d.x(350), 190, 1200); gir(t2, 650, 700); });
      S.adim('Kısaca: birler basamağı beşten küçükse alt onluğa, beş ya da daha büyükse üst onluğa yuvarlarız.', 'Birler basamağı 5\'ten küçükse alt onluğa, 5 ya da daha büyükse üst onluğa yuvarlarız.', function () { gir(sr); });
    } },
  { b: 3, kur: function (S) {
      const d = sayiDogrusu(S, 190, 300, 400, 10), m1 = isaretci(S, d.x(347), 190, '347', '#8E5BEA'), m2 = isaretci(S, d.x(372), 190, '372', '#F2A100'), h = halka(S, d.x(350), 190, '#2F7BFF');
      const t1 = S.yazi(170, 70, '347 → 300', 28, '#5A2FB0'), t2 = S.yazi(470, 70, '372 → 400', 28, '#B88600'), sr = S.serit('Onlar 0-4: alt yüzlük   ·   5-9: üst yüzlük', 300);
      S.adim('Şimdi en yakın yüzlüğü bulalım. Üç yüz kırk yedi, üç yüz ile dört yüzün arasında.', 'En yakın yüzlüğü bulalım. 347, 300 ile 400\'ün arasında.', function () { gir(d.e, 800); gir(m1, 650, 500); });
      S.adim('Ortadaki sayı üç yüz elli. Üç yüz kırk yedi ondan küçük; üç yüze daha yakın.', 'Ortadaki sayı 350. 347 ondan küçük; 300\'e daha yakın.', function () { gir(h); git(m1, d.x(300), 190, 1400, 900); gir(t1, 650, 1700); });
      S.adim('Üç yüz yetmiş iki ise dört yüze daha yakın.', '372 ise 400\'e daha yakın.', function () { gir(m2); git(m2, d.x(400), 190, 1400, 800); gir(t2, 650, 1600); });
      S.adim('Kısaca: onlar basamağı beşten küçükse alt yüzlüğe, beş ya da daha büyükse üst yüzlüğe yuvarlarız.', 'Onlar basamağı 5\'ten küçükse alt yüzlüğe, 5 ya da daha büyükse üst yüzlüğe yuvarlarız.', function () { gir(sr); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 48, 'Aklında kalsın', 32, '#5A2FB0');
      const kart = function (y, t, renk) { return S.e(320, y, function (n) { svgEl('rect', { x: -265, y: -30, width: 530, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 22, '#22305A'); }); };
      const k1 = kart(110, 'Sayı doğrusunda sağa gittikçe sayılar büyür', '#8E5BEA'), k2 = kart(172, 'Karşılaştırma: önce yüzler, sonra onlar, sonra birler', RB.y[1]), k3 = kart(234, 'En yakın onluk için birler basamağına bak', RB.b[1]), k4 = kart(296, 'En yakın yüzlük için onlar basamağına bak', RB.o[1]);
      S.adim('Aklında kalsın.', null, function () { gir(bas); });
      S.adim('Sayı doğrusunda sağa gittikçe sayılar büyür.', null, function () { gir(k1); });
      S.adim('Karşılaştırırken önce yüzler, sonra onlar, sonra birler basamağına bakarız.', null, function () { gir(k2); });
      S.adim('En yakın onluk için birler basamağına bakarız.', null, function () { gir(k3); });
      S.adim('En yakın yüzlük için onlar basamağına bakarız.', null, function () { gir(k4); });
    } }
];

/* Sen dene: 2 sıralama (kartlara sırayla dokun) + 2 yuvarlama (sayı doğrusunda en yakın onluk / yüzlük) */
const DeneSira = {
  tur: 0, g: [], sec: [], secim: null,
  basla: function () {
    const r = Rast(Math.floor(Math.random() * 1e9) + 1); let a = r.int(101, 989), b = r.int(101, 949);
    while (a % 10 === 0) a++; while (b % 100 === 0) b++;
    this.g = [{ t: 'sira', v: yakinSayilar(r, 4), kb: true }, { t: 'sira', v: yakinSayilar(r, 4), kb: false }, { t: 'yuv', n: a, adim: 10 }, { t: 'yuv', n: b, adim: 100 }];
    this.tur = 0; this.yeni();
  },
  yeni: function () {
    const g = this.g[this.tur]; this.sec = []; this.secim = null; dnSifirla(); dnTur(this.g.length, this.tur);
    if (g.t === 'sira') { dnBalon('Sayılara ' + (g.kb ? 'küçükten büyüğe' : 'büyükten küçüğe') + ' doğru sırayla dokun. Yanlış koyduğun sayıya dokunursan geri alınır.'); Ses.soyle('Sayıları ' + (g.kb ? 'küçükten büyüğe' : 'büyükten küçüğe') + ' sırala.'); }
    else { dnBalon(g.n + ' sayısına en yakın ' + (g.adim === 10 ? 'onluk' : 'yüzlük') + ' hangisi? Sayı doğrusuna bak ve seç.'); Ses.soyle(oku(g.n) + ' sayısına en yakın ' + (g.adim === 10 ? 'onluk' : 'yüzlük') + ' hangisi?'); }
    this.ciz();
  },
  ciz: function () {
    const g = this.g[this.tur], self = this, alan = $('#dn-alan');
    if (g.t === 'sira') {
      const im = g.kb ? '<' : '>';
      alan.innerHTML = '<div class="sira-yuva">' + (this.sec.length ? this.sec.map(function (v, i) { return (i ? '<span>' + im + '</span>' : '') + '<button data-geri="' + v + '">' + v + '</button>'; }).join('') : '<em>Sıraladığın sayılar burada görünecek</em>') + '</div>' +
        '<div class="sira-kart">' + g.v.filter(function (v) { return self.sec.indexOf(v) < 0; }).map(function (v) { return '<button data-sayi="' + v + '">' + v + '</button>'; }).join('') + '</div>';
      return;
    }
    const alt = Math.floor(g.n / g.adim) * g.adim, ust = alt + g.adim;
    alan.innerHTML = '<div class="sahne"><svg id="dn-dogru" viewBox="0 0 640 150" role="img" aria-label="Sayı doğrusu"></svg></div><div class="secenekler">' + [alt, ust].map(function (v) { return '<button data-yuv="' + v + '" aria-pressed="' + (self.secim === v) + '">' + v + '</button>'; }).join('') + '</div>';
    const svg = $('#dn-dogru'), x0 = 60, w = 520, y = 86, ad = g.adim / 10, xOf = function (v) { return x0 + (v - alt) / g.adim * w; };
    svgEl('path', { d: 'M' + (x0 - 26) + ' ' + y + 'H' + (x0 + w + 26), stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    for (let v = alt; v <= ust; v += ad) { svgEl('path', { d: 'M' + xOf(v) + ' ' + (y - 10) + 'v20', stroke: '#22305A', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg); yazi(svg, xOf(v), y + 38, String(v), 17, v === alt || v === ust ? '#1A4CB0' : '#5B6C93'); }
    svgEl('circle', { cx: xOf(g.n), cy: y, r: 11, fill: '#8E5BEA', stroke: '#fff', 'stroke-width': 3 }, svg);
    svgEl('rect', { x: xOf(g.n) - 30, y: y - 54, width: 60, height: 32, rx: 12, fill: '#8E5BEA' }, svg); yazi(svg, xOf(g.n), y - 31, String(g.n), 20, '#FFFFFF');
  },
  tikla: function (e) {
    const g = this.g[this.tur], s = e.target.closest('[data-sayi]'), ge = e.target.closest('[data-geri]'), y = e.target.closest('[data-yuv]');
    if (!$('#dn-sonraki').hidden) return;
    if (s) this.sec.push(+s.dataset.sayi); else if (ge) this.sec.splice(this.sec.indexOf(+ge.dataset.geri), 1); else if (y) this.secim = +y.dataset.yuv; else return;
    $('#dn-geri').hidden = true; this.ciz();
  },
  kontrol: function () {
    const g = this.g[this.tur], son = this.tur === this.g.length - 1;
    if (g.t === 'sira') {
      const dogru = g.v.slice().sort(function (p, q) { return g.kb ? p - q : q - p; });
      if (this.sec.length < g.v.length) { dnGeri(false, 'Önce bütün sayıları sıraya koy: ' + (g.v.length - this.sec.length) + ' sayı kaldı.'); return; }
      let i = 0; while (i < dogru.length && dogru[i] === this.sec[i]) i++;
      if (i === dogru.length) { dnGeri(true, 'Harika! ' + dogru.join(g.kb ? ' < ' : ' > ') + '. Önce yüzler, sonra onlar, sonra birler basamağına baktın.', son); return; }
      dnGeri(false, (i + 1) + '. sıraya ' + dogru[i] + ' gelmeli. ' + karsilastirma(dogru[i], this.sec[i]) + ' Yanlış sayıya dokunup geri al.');
      return;
    }
    const alt = Math.floor(g.n / g.adim) * g.adim, ust = alt + g.adim, rakam = g.adim === 10 ? g.n % 10 : Math.floor(g.n / 10) % 10, dogru = rakam >= 5 ? ust : alt, ad = g.adim === 10 ? ['Birler', 'onluğa', 'onluk'] : ['Onlar', 'yüzlüğe', 'yüzlük'];
    if (this.secim === null) { dnGeri(false, 'Önce ' + alt + ' ya da ' + ust + ' sayılarından birini seç.'); return; }
    const neden = ad[0] + ' basamağı ' + rakam + '; ' + (rakam >= 5 ? '5 ya da daha büyük olduğu için üst ' : '5\'ten küçük olduğu için alt ') + ad[1] + ' yuvarlanır. En yakın ' + ad[2] + ' ' + dogru + '.';
    dnGeri(this.secim === dogru, (this.secim === dogru ? 'Doğru! ' : 'Tekrar bak. ') + g.n + ' sayısında ' + neden.charAt(0).toLowerCase() + neden.slice(1), son);
  },
  sonraki: function () { if (this.tur === this.g.length - 1) dnBitir(); else { this.tur++; this.yeni(); } }
};
DERSLER.push({ sinif: 3, ders: 'mat', birim: 0, id: 'm3-1-3', ad: 'Sayıları sıralama', cikti: 'MAT.3.1.3', bolumler: ['Önce ve sonra', 'Büyük mü, küçük mü?', 'En yakın onluk', 'En yakın yüzlük'], sahneler: SAHNELER2, dene: DeneSira,
  turler: ['onceki', 'karsilastir', 'enbuyuk', 'sirala', 'arasinda', 'yuvarla10', 'yuvarla100'],
  soru: function (b) { const seed = Math.floor(Math.random() * 1e9) + 1; return soruUret(b === 0 ? 'onceki' : b === 1 ? (seed % 2 ? 'karsilastir' : 'sirala') : b === 2 ? 'yuvarla10' : 'yuvarla100', seed); } });
