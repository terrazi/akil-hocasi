/* ===== 3. konu: Ritmik sayma (MAT.3.1.4) =====
   Program: modeller üzerinde ileri ve geri ritmik sayma; 60 içinde altışar, 70 içinde yedişer, 80 içinde sekizer, 90 içinde dokuzar;
   1000 içinde onar ve yüzer; örüntünün kuralını bulma ve genelleme; sayı doğrusunda bir seferde en çok 10 sayı.
   Ön bilgi: 20 içinde ikişer, 30 içinde üçer, 40 içinde dörder, 100 içinde beşer sayma. */

/* Ritmik sayma doğrusu: bas'tan başlayıp k'şar ilerleyen n adım. Sayılar ve yaylar ayrı öğelerdir; sayıldıkça belirirler. */
function ritimDogru(S, y, bas, k, n, renk) {
  const x0 = 60, w = 520, xOf = function (i) { return x0 + i / n * w; };
  const e = S.e(0, 0, function (g) {
    svgEl('path', { d: 'M' + (x0 - 26) + ' ' + y + 'H' + (x0 + w + 26), stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M' + (x0 + w + 16) + ' ' + (y - 8) + 'l12 8-12 8M' + (x0 - 16) + ' ' + (y - 8) + 'l-12 8 12 8', fill: 'none', stroke: '#22305A', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    for (let i = 0; i <= n; i++) svgEl('path', { d: 'M' + xOf(i) + ' ' + (y - 10) + 'v20', stroke: '#22305A', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    yazi(g, xOf(0), y + 40, String(bas), 18, '#5B6C93');
  });
  const sayi = [], yay = [];
  for (let i = 1; i <= n; i++) { sayi.push(S.yazi(xOf(i), y + 40, String(bas + k * i), 20, renk)); yay.push(kopru(S, xOf(i - 1), xOf(i), y, '+' + k, renk)); }
  return { e: e, x: xOf, y: y, sayi: sayi, yay: yay };
}
/* k taneli kutu (model): alt kenarı y'de durur */
function ritimKutu(S, x, y, k, renkler) {
  const sut = k === 9 ? 3 : 2, sat = Math.ceil(k / sut), a = k === 9 ? 11.5 : 13, w = sut * a + 11, h = sat * a + 10;
  return S.e(x, y, function (g) {
    svgEl('rect', { x: -w / 2, y: -h, width: w, height: h, rx: 9, fill: '#FFFFFF', stroke: renkler[1], 'stroke-width': 2.5 }, g);
    for (let i = 0; i < k; i++) svgEl('circle', { cx: -w / 2 + 5.5 + a / 2 + (i % sut) * a, cy: -h + 5 + a / 2 + Math.floor(i / sut) * a, r: k === 9 ? 4.1 : 4.6, fill: renkler[0], stroke: renkler[1], 'stroke-width': 1.2 }, g);
  });
}
function nokta(S, x, y, renk) { return S.e(x, y, function (g) { svgEl('circle', { cx: 0, cy: 0, r: 12, fill: renk, stroke: '#FFFFFF', 'stroke-width': 3.5 }, g); }); }
function kucukKart(S, x, y, t, renk) { return S.e(x, y, function (g) { svgEl('rect', { x: -46, y: -36, width: 92, height: 60, rx: 16, fill: '#FFFFFF', stroke: renk || '#C6D3EA', 'stroke-width': 3 }, g); yazi(g, 0, 7, t, 36, '#22305A'); }); }
/* sayma adımları: her sayı ayrı cümledir; söylenirken yayı, sayısı (ve varsa kutusu) belirir. Alt yazıda o ana kadar söylenenler görünür. */
function ritimSay(S, d, bas, k, n, ek) {
  const soylenen = [];
  for (let i = 1; i <= n; i++) (function (i) {
    const v = bas + k * i; soylenen.push(v); const alt = soylenen.join(', ');
    S.adim(buyuk(oku(v)) + '.', alt + (i === n ? '.' : ''), function () { gir(d.yay[i - 1], 480); gir(d.sayi[i - 1], 520, 160); if (ek) ek(i); }, i < n);
  })(i);
}
const MOR = ['#C9B0FF', '#5A2FB0'];
/* Kutulu sayma sahnesi: 6, 7, 8, 9 için ortak kalıp */
function kutuluSahne(S, k, renkler, baslik, giris, girisAlt, kural, kuralAlt, kuralSerit, ek) {
  const bas = S.yazi(320, 40, baslik, 30, renkler[1]), d = ritimDogru(S, 222, 0, k, 10, renkler[1]), kt = [];
  for (let i = 1; i <= 10; i++) kt.push(ritimKutu(S, d.x(i), 132, k, renkler));
  const sr = S.serit(kuralSerit, 312);
  S.adim(giris, girisAlt, function () { gir(bas); gir(d.e, 800, 250); });
  ritimSay(S, d, 0, k, 10, function (i) { gir(kt[i - 1], 480); });
  S.adim(kural, kuralAlt, function () { gir(sr); });
  if (ek) ek(sr);
}

const SAHNELER3 = [
  { b: 0, kur: function (S) {
      const bas = S.yazi(320, 46, 'Ritmik sayma', 36, '#22305A'), d = ritimDogru(S, 200, 0, 5, 6, MOR[1]), sr = S.serit('Ritmik sayma: eşit adımlarla sayma', 300);
      S.adim('Merhaba! Bugün ritmik saymayı öğreniyoruz.', null, function () { gir(bas); });
      S.adim('Beşer saymayı biliyorsun. Birlikte sayalım.', null, function () { gir(d.e, 800); });
      ritimSay(S, d, 0, 5, 6);
      S.adim('Her adımda aynı sayı kadar ilerledik. Buna ritmik sayma denir.', null, function () { gir(sr); });
      S.adim('Şimdi altışar, yedişer, sekizer ve dokuzar saymayı öğreneceğiz.', null, function () { });
    } },
  { b: 0, kur: function (S) {
      kutuluSahne(S, 6, RB.y, 'Altışar sayma', 'Altışar sayalım. Her adımda bir kutu yumurta ekliyoruz; her kutuda altı yumurta var.', 'Altışar sayalım. Her kutuda 6 yumurta var.',
        'Altışar sayarken her adımda altı artar.', 'Altışar sayarken her adımda 6 artar.', 'Altışar sayma: her adımda 6 artar');
    } },
  { b: 0, kur: function (S) {
      kutuluSahne(S, 7, RB.o, 'Yedişer sayma', 'Şimdi yedişer sayalım. Her kutuda yedi boncuk var.', 'Şimdi yedişer sayalım. Her kutuda 7 boncuk var.',
        'Yedişer sayarken her adımda yedi artar.', 'Yedişer sayarken her adımda 7 artar.', 'Yedişer sayma: her adımda 7 artar', function (sr) {
          const sr2 = S.serit('1 hafta 7 gün · 2 hafta 14 gün · 3 hafta 21 gün', 312);
          S.adim('Bir haftada yedi gün vardır. İki hafta on dört, üç hafta yirmi bir gün eder.', 'Bir haftada 7 gün vardır. 2 hafta 14, 3 hafta 21 gün eder.', function () { cik(sr, 350); gir(sr2, 600, 350); });
        });
    } },
  { b: 1, kur: function (S) {
      kutuluSahne(S, 8, RB.b, 'Sekizer sayma', 'Sıra sekizer saymada. Her tabakta sekiz kurabiye var.', 'Sıra sekizer saymada. Her tabakta 8 kurabiye var.',
        'Sekizer sayarken her adımda sekiz artar.', 'Sekizer sayarken her adımda 8 artar.', 'Sekizer sayma: her adımda 8 artar', function (sr) {
          const sr2 = S.serit('Birler basamağı: 8, 6, 4, 2, 0, 8, 6, 4, 2, 0', 312);
          S.adim('Birler basamağına bak: sekiz, altı, dört, iki, sıfır. Sonra aynı sıra yeniden başlıyor.', 'Birler basamağına bak: 8, 6, 4, 2, 0. Sonra aynı sıra yeniden başlıyor.', function () { cik(sr, 350); gir(sr2, 600, 350); });
        });
    } },
  { b: 1, kur: function (S) {
      kutuluSahne(S, 9, MOR, 'Dokuzar sayma', 'Şimdi dokuzar sayalım. Her tepside dokuz çilek var.', 'Şimdi dokuzar sayalım. Her tepside 9 çilek var.',
        'Dokuzar sayarken her adımda dokuz artar.', 'Dokuzar sayarken her adımda 9 artar.', 'Dokuzar sayma: her adımda 9 artar', function (sr) {
          const sr2 = S.serit('Onlar basamağı 1 artar, birler basamağı 1 azalır', 312);
          S.adim('Sayılara dikkat et: onlar basamağı birer artıyor, birler basamağı birer azalıyor.', 'Onlar basamağı birer artıyor, birler basamağı birer azalıyor.', function () { cik(sr, 350); gir(sr2, 600, 350); });
        });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 46, 'Geriye doğru sayma', 30, '#22305A'), d = ritimDogru(S, 210, 0, 6, 10, RB.y[1]), m = nokta(S, d.x(10), 210, '#F2A100'), sr = S.serit('Geriye altışar: her adımda 6 azalır', 304), gy = [];
      for (let i = 10; i > 5; i--) gy.push(kopru(S, d.x(i - 1), d.x(i), 210, '−6', '#B86E00'));
      const soylenen = [60];
      S.adim('Ritmik saymayı geriye doğru da yapabiliriz.', null, function () { gir(bas); gir(d.e, 800, 200); d.sayi.forEach(function (e, i) { gir(e, 420, 600 + i * 70); }); });
      S.adim('Altışar geriye sayalım. Altmıştan başlıyoruz.', 'Altışar geriye sayalım. 60\'tan başlıyoruz.', function () { gir(m); });
      for (let j = 1; j <= 5; j++) (function (j) {
        const v = 60 - 6 * j; soylenen.push(v); const alt = soylenen.join(', ');
        S.adim(buyuk(oku(v)) + '.', alt + (j === 5 ? '.' : ''), function () { gir(gy[j - 1], 450); git(m, d.x(10 - j), 210, 750); }, j < 5);
      })(j);
      S.adim('Geriye sayarken her adımda altı azalır.', 'Geriye sayarken her adımda 6 azalır.', function () { gir(sr); });
    } },
  { b: 2, kur: function (S) {
      const xs = [84, 202, 320, 438, 556], y = 178, v = ['16', '24', '32', '?', '48'];
      const bas = S.yazi(320, 46, 'Eksik sayıyı bulalım', 30, '#22305A'), kart = v.map(function (t, i) { return kucukKart(S, xs[i], y, t, i === 3 ? '#F2A100' : null); }), yeni = kucukKart(S, xs[3], y, '40', '#12784B');
      const y1 = kopru(S, xs[0], xs[1], y - 30, '+8', '#8E5BEA'), y2 = kopru(S, xs[1], xs[2], y - 30, '+8', '#8E5BEA'), y3 = kopru(S, xs[2], xs[3], y - 30, '+8', '#12784B'), y4 = kopru(S, xs[3], xs[4], y - 30, '+8', '#12784B');
      const sr = S.serit('Kural: her adımda 8 artar (sekizer sayma)', 290);
      S.adim('Bu sayı dizisinde bir sayı eksik.', null, function () { gir(bas); kart.forEach(function (e, i) { gir(e, 520, 200 + i * 110); }); });
      S.adim('Önce kuralı bulalım. On altıdan yirmi dörde sekiz artmış.', 'Önce kuralı bulalım. 16\'dan 24\'e 8 artmış.', function () { gir(y1); });
      S.adim('Yirmi dörtten otuz ikiye de sekiz artmış.', '24\'ten 32\'ye de 8 artmış.', function () { gir(y2); });
      S.adim('Demek ki sekizer sayıyoruz.', null, function () { gir(sr); });
      S.adim('Otuz ikiden sekiz fazlası kırk eder. Eksik sayı kırk.', '32\'den 8 fazlası 40 eder. Eksik sayı 40.', function () { gir(y3); cik(kart[3], 380, 250); gir(yeni, 600, 480); });
      S.adim('Kontrol edelim: kırktan sekiz fazlası kırk sekiz. Doğru!', 'Kontrol edelim: 40\'tan 8 fazlası 48. Doğru!', function () { gir(y4); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 40, '1000\'e kadar yüzer sayma', 30, RB.y[1]), d = ritimDogru(S, 222, 0, 100, 10, RB.y[1]), lv = [];
      for (let i = 1; i <= 10; i++) lv.push(S.levha(d.x(i) - 20, 92, 4));
      const sr = S.serit('Yüzer sayarken yüzler basamağı 1 artar', 312), sr2 = S.serit('900\'den sonra 1000 gelir · 10 yüzlük = 1000', 312);
      S.adim('Şimdi bine kadar yüzer sayalım. Her adımda bir yüzlük ekliyoruz.', 'Şimdi 1000\'e kadar yüzer sayalım. Her adımda bir yüzlük ekliyoruz.', function () { gir(bas); gir(d.e, 800, 250); });
      ritimSay(S, d, 0, 100, 10, function (i) { gir(lv[i - 1], 480); });
      S.adim('Yüzer sayarken yalnızca yüzler basamağı değişir.', null, function () { gir(sr); });
      S.adim('Dokuz yüzden sonra bin gelir. On yüzlük bin eder.', '900\'den sonra 1000 gelir. 10 yüzlük 1000 eder.', function () { cik(sr, 350); gir(sr2, 600, 350); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 46, '1000\'e kadar onar sayma', 30, RB.o[1]), d = ritimDogru(S, 206, 360, 10, 7, RB.o[1]), m = nokta(S, d.x(7), 206, '#F2A100'), gy = [];
      for (let i = 7; i > 3; i--) gy.push(kopru(S, d.x(i - 1), d.x(i), 206, '−10', '#B86E00'));
      const sr = S.serit('390\'dan sonra 400: 39 onluktan sonra 40 onluk', 300), sr2 = S.serit('Geriye onar: her adımda bir onluk azalır', 300);
      S.adim('Şimdi onar sayalım. Üç yüz altmıştan başlıyoruz.', 'Şimdi onar sayalım. 360\'tan başlıyoruz.', function () { gir(bas); gir(d.e, 800, 250); });
      ritimSay(S, d, 360, 10, 7);
      S.adim('Dikkat et: üç yüz doksandan sonra dört yüz geldi. Otuz dokuz onluktan sonra kırk onluk gelir.', '390\'dan sonra 400 geldi. 39 onluktan sonra 40 onluk gelir.', function () { gir(sr); });
      S.adim('Geriye doğru da sayalım. Dört yüz otuzdan başlıyoruz.', 'Geriye doğru da sayalım. 430\'dan başlıyoruz.', function () { cik(sr, 350); d.yay.forEach(function (e) { cik(e, 400); }); gir(m, 600, 300); });
      const soylenen = [430];
      for (let j = 1; j <= 4; j++) (function (j) {
        const v = 430 - 10 * j; soylenen.push(v); const alt = soylenen.join(', ');
        S.adim(buyuk(oku(v)) + '.', alt + (j === 4 ? '.' : ''), function () { gir(gy[j - 1], 450); git(m, d.x(7 - j), 206, 750); }, j < 4);
      })(j);
      S.adim('Geriye onar sayarken her adımda bir onluk azalır.', null, function () { gir(sr2); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 48, 'Aklında kalsın', 32, '#5A2FB0');
      const kart = function (y, t, renk) { return S.e(320, y, function (n) { svgEl('rect', { x: -275, y: -30, width: 550, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 21, '#22305A'); }); };
      const k1 = kart(110, 'Ritmik sayma: eşit adımlarla sayma', '#8E5BEA'), k2 = kart(172, 'İleri sayınca sayılar artar, geriye sayınca azalır', RB.y[1]), k3 = kart(234, 'Kural için yan yana iki sayının farkına bak', RB.b[1]), k4 = kart(296, 'Onar: onlar basamağı · Yüzer: yüzler basamağı değişir', RB.o[1]);
      S.adim('Aklında kalsın.', null, function () { gir(bas); });
      S.adim('Ritmik sayma, eşit adımlarla saymaktır.', null, function () { gir(k1); });
      S.adim('İleri sayınca sayılar artar, geriye sayınca azalır.', null, function () { gir(k2); });
      S.adim('Kuralı bulmak için yan yana duran iki sayının farkına bakarız.', null, function () { gir(k3); });
      S.adim('Onar saymada onlar basamağı, yüzer saymada yüzler basamağı değişir.', null, function () { gir(k4); });
    } }
];

/* Sen dene: dizideki boşlukları doldur. 4 tur: altışar ya da yedişer, sekizer ya da dokuzar, geriye sayma, 1000 içinde onar ya da yüzer */
const DeneRitim = {
  tur: 0, g: [], dol: {},
  basla: function () {
    const r = Rast(Math.floor(Math.random() * 1e9) + 1);
    const yap = function (k, geri, bas) {
      const d = []; for (let j = 0; j < 6; j++) d.push(bas + (geri ? -1 : 1) * k * j);
      const bos = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3).sort(function (a, b) { return a - b; }), dogru = bos.map(function (i) { return d[i]; }), kart = dogru.slice();
      r.shuffle([1, -1, 2, -2, k > 9 ? k / 2 : 10, k > 9 ? -k / 2 : -10]).forEach(function (f) {
        const c = dogru[r.int(0, 2)] + f; if (kart.length < 6 && c > 0 && c <= 1000 && d.indexOf(c) < 0 && kart.indexOf(c) < 0) kart.push(c);
      });
      let gv = 0; while (kart.length < 5 && gv++ < 60) { const c = dogru[r.int(0, 2)] + r.pick([3, -3, 4, -4, 5, -5]); if (c > 0 && c <= 1000 && d.indexOf(c) < 0 && kart.indexOf(c) < 0) kart.push(c); }
      return { k: k, geri: geri, d: d, bos: bos, kart: r.shuffle(kart) };
    };
    const k1 = r.pick([6, 7]), k2 = r.pick([8, 9]), k3 = r.pick([6, 7, 8, 9]);
    let son;
    if (r() < 0.5) son = r() < 0.5 ? yap(100, false, 100 * r.int(1, 5)) : yap(100, true, 100 * r.int(6, 10));
    else son = r() < 0.5 ? yap(10, false, 100 * r.int(2, 9) - 30) : yap(10, true, 100 * r.int(2, 9) + 20);
    this.g = [yap(k1, false, k1 * r.int(1, 5)), yap(k2, false, k2 * r.int(1, 5)), yap(k3, true, k3 * r.int(6, 10)), son];
    this.tur = 0; this.yeni();
  },
  ilkBos: function () { const g = this.g[this.tur]; for (let i = 0; i < g.bos.length; i++) if (this.dol[g.bos[i]] === undefined) return g.bos[i]; return -1; },
  yeni: function () {
    const g = this.g[this.tur]; this.dol = {}; dnSifirla(); dnTur(this.g.length, this.tur);
    const ne = buyuk(RITIM[g.k]) + (g.geri ? ' geriye' : ' ileri') + ' doğru say';
    dnBalon(ne + ' ve boşlukları doldur. Aşağıdaki sayılara sırayla dokun; yanlış koyduğun sayıya dokunursan geri alınır.');
    Ses.soyle(ne + ' ve boşlukları doldur.');
    this.ciz();
  },
  ciz: function () {
    const g = this.g[this.tur], self = this, ilk = this.ilkBos(), kullanilan = g.bos.map(function (i) { return self.dol[i]; });
    $('#dn-alan').innerHTML = '<div class="dizi">' + g.d.map(function (v, i) {
      if (g.bos.indexOf(i) < 0) return '<b>' + v + '</b>';
      return self.dol[i] !== undefined ? '<button data-geri="' + i + '" aria-label="' + self.dol[i] + ', geri al">' + self.dol[i] + '</button>' : '<i' + (i === ilk ? ' class="siradaki"' : '') + '>?</i>';
    }).join('') + '</div><div class="sira-kart">' + g.kart.filter(function (v) { return kullanilan.indexOf(v) < 0; }).map(function (v) { return '<button data-sayi="' + v + '">' + v + '</button>'; }).join('') + '</div>';
  },
  tikla: function (e) {
    const s = e.target.closest('[data-sayi]'), ge = e.target.closest('[data-geri]');
    if (!$('#dn-sonraki').hidden) return;
    if (s) { const i = this.ilkBos(); if (i < 0) return; this.dol[i] = +s.dataset.sayi; } else if (ge) delete this.dol[+ge.dataset.geri]; else return;
    $('#dn-geri').hidden = true; this.ciz();
  },
  kontrol: function () {
    const g = this.g[this.tur], self = this, son = this.tur === this.g.length - 1, kalan = g.bos.filter(function (i) { return self.dol[i] === undefined; }).length;
    if (kalan) { dnGeri(false, 'Önce bütün boşlukları doldur: ' + kalan + ' boşluk kaldı.'); return; }
    const yanlis = g.bos.filter(function (i) { return self.dol[i] !== g.d[i]; });
    if (!yanlis.length) { dnGeri(true, 'Harika! ' + g.d.join(', ') + '. Her adımda ' + g.k + (g.geri ? ' azaldı.' : ' arttı.'), son); return; }
    const i = yanlis[0];
    dnGeri(false, (g.bos.indexOf(i) + 1) + '. boşluktaki sayı doğru değil. Ondan önceki sayı ' + g.d[i - 1] + '; ' + (g.geri ? 'bu sayıdan ' + g.k + ' çıkar.' : 'bu sayıya ' + g.k + ' ekle.') + ' Yanlış sayıya dokunup geri al.');
  },
  sonraki: function () { if (this.tur === this.g.length - 1) dnBitir(); else { this.tur++; this.yeni(); } }
};
DERSLER.push({ sinif: 3, ders: 'mat', birim: 0, id: 'm3-1-4', ad: 'Ritmik sayma', cikti: 'MAT.3.1.4', bolumler: ['Altışar ve yedişer sayma', 'Sekizer ve dokuzar sayma', 'Geriye sayma ve kural bulma', '1000\'e kadar onar ve yüzer sayma'], sahneler: SAHNELER3, dene: DeneRitim,
  turler: ['rsIleri', 'rsGeri', 'rsEksik', 'rsKural', 'rsVar', 'rsYanlis', 'rsOnar', 'rsYuzer'],
  /* bölüm sorusu: o bölümde anlatılan sayma türünden */
  soru: function (b) {
    for (let g = 0; g < 80; g++) {
      const seed = Math.floor(Math.random() * 1e9) + 1;
      const tur = b === 0 ? 'rsIleri' : b === 1 ? (seed % 2 ? 'rsIleri' : 'rsVar') : b === 2 ? ['rsGeri', 'rsEksik', 'rsKural'][seed % 3] : (seed % 2 ? 'rsOnar' : 'rsYuzer');
      const q = soruUret(tur, seed);
      if ((b === 0 && q.k > 7) || (b === 1 && q.k < 8) || (b === 2 && q.k > 9)) continue;
      return q;
    }
    return soruUret('rsIleri', 7);
  } });
