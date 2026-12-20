/* ============================================================================================================
   BOYAMA — Teneffüs Arası eğlence köşesi. İki koleksiyon vardır: 500 MANDALA ve 500 RESİM, her biri 5 zorluk
   basamağına bölünmüştür. Sayfalar tohumdan üretilir (aynı numara hep aynı sayfayı verir), bu yüzden program
   büyümez. Araçlar: boya kovası, fırça, sprey, silgi, 24 renkli palet, geri al, temizle.
   Arkada çalan sözsüz, hafif müzikler de programın kendi içinde üretilir (50 parça, her biri beşer dakika).
   ============================================================================================================ */
/* MANTIK-BAS */
const BO_AD = { kedi: 'Kedi', kopek: 'Köpek', tavsan: 'Tavşan', ayi: 'Ayıcık', kelebek: 'Kelebek', balik: 'Balık', kus: 'Kuş', baykus: 'Baykuş', kaplumbaga: 'Kaplumbağa', ari: 'Arı', fil: 'Fil', kuzu: 'Kuzu', agac: 'Ağaç', cicek: 'Çiçek', gul: 'Gül', yaprak: 'Yaprak', gunes: 'Güneş', bulut: 'Bulut', ay: 'Ay ve yıldız', mantar: 'Mantar', elma: 'Elma', armut: 'Armut', cilek: 'Çilek', uzum: 'Üzüm', karpuz: 'Karpuz', araba: 'Araba', tekne: 'Yelkenli', ucak: 'Uçak', roket: 'Roket', ev: 'Ev', balon: 'Balon', dondurma: 'Dondurma', pasta: 'Pasta', kupa: 'Kupa', semsiye: 'Şemsiye', kalp: 'Kalp', hediye: 'Hediye', ucurtma: 'Uçurtma', yildiz: 'Yıldız', kitap: 'Kitap', bisiklet: 'Bisiklet' };
const BO_KONU = {
  'Hayvanlar': ['kedi', 'kopek', 'tavsan', 'ayi', 'kelebek', 'balik', 'kus', 'baykus', 'kaplumbaga', 'ari', 'fil', 'kuzu'],
  'Doğa': ['agac', 'cicek', 'gul', 'yaprak', 'gunes', 'bulut', 'ay', 'mantar'],
  'Meyveler': ['elma', 'armut', 'cilek', 'uzum', 'karpuz'],
  'Taşıtlar': ['araba', 'tekne', 'ucak', 'roket', 'bisiklet'],
  'Okul ve Oyun': ['kitap', 'balon', 'ucurtma', 'yildiz', 'kalp', 'hediye'],
  'Evimiz ve Tatlılar': ['ev', 'dondurma', 'pasta', 'kupa', 'semsiye']
};
const BO_KONU_AD = Object.keys(BO_KONU);
/* --- sayfa çerçeveleri: boyama kitabı havası --- */
function boCerceve(tur, r) {
  const y = [], d = 42, i0 = 42, i1 = 958;
  if (tur === 0) return [];
  if (tur === 1) { y.push(bsR(i0, i0, i1 - i0, i1 - i0, 18)); y.push(bsR(i0 + 14, i0 + 14, i1 - i0 - 28, i1 - i0 - 28, 12)); return y; }
  if (tur === 2) {                                                   /* fisto (yarım daire) kenarlık */
    y.push(bsR(i0, i0, i1 - i0, i1 - i0, 14));
    const n = 14, a = (i1 - i0) / n;
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const t = i0 + a * (i + .5), c = [[t, i0], [i1, t], [t, i1], [i0, t]][k];
      y.push(bsC(c[0], c[1], a * .34));
    }
    return y;
  }
  const n = 16, a = (i1 - i0) / n;                                   /* köşeleri yıldızlı çizgi çerçeve */
  y.push(bsR(i0, i0, i1 - i0, i1 - i0, 10)); y.push(bsR(i0 + 18, i0 + 18, i1 - i0 - 36, i1 - i0 - 36, 6));
  [[i0 + 9, i0 + 9], [i1 - 9, i0 + 9], [i0 + 9, i1 - 9], [i1 - 9, i1 - 9]].forEach(function (c) { y.push(bsYildiz(c[0], c[1], 26, .45, 6)); });
  for (let i = 1; i < n; i++) { const t = i0 + a * i; y.push(bsC(t, i0 + 9, 7)); y.push(bsC(t, i1 - 9, 7)); y.push(bsC(i0 + 9, t, 7)); y.push(bsC(i1 - 9, t, 7)); }
  return y;
}
/* --- 500 resim --- */
function boResim(no) {
  const z = Math.floor(no / 100) + 1, r = Rast(no * 977 + 31);
  const konu = BO_KONU_AD[no % BO_KONU_AD.length], havuz = BO_KONU[konu];
  const ana = r.pick(havuz), yollar = [], ek = function (p) { p.forEach(function (d) { yollar.push(d); }); };
  const res = [], ciz = function (k, x, y, s) { res.push({ k: k, x: x, y: y, s: s }); };
  const cer = [1, 2, 1, 3, 2][z - 1];
  ek(boCerceve(cer, r));
  let ad = BO_AD[ana];
  if (z === 1) { ciz(ana, 500, 500, 560); }
  else if (z === 2) {
    ciz('gunes', 200, 210, 200); ciz('bulut', 790, 215, 240);
    yollar.push('M90 790q190 -30 410 0t410 0'); ciz(ana, 500, 560, 450);
    ad += ' ve güneş';
  } else if (z === 3) {
    const ikinci = havuz[(havuz.indexOf(ana) + 1 + r.int(0, havuz.length - 2)) % havuz.length];
    ciz('gunes', 180, 190, 170); ciz('bulut', 790, 190, 230);
    yollar.push('M80 800q210 -34 420 0t420 0');
    ciz(ana, 330, 610, 340); ciz(ikinci, 700, 630, 300);
    ciz('cicek', 160, 880, 150); ciz('cicek', 840, 890, 150);
    ad += ' ve ' + BO_AD[ikinci];
  } else if (z === 4) {
    ciz('gunes', 170, 180, 160); ciz('bulut', 760, 170, 220); ciz('bulut', 420, 130, 160);
    yollar.push('M70 790q215 -34 430 0t430 0');
    const n = 3, ara = 800 / n;
    let onceki = '';
    for (let i = 0; i < n; i++) {
      let k = r.pick(havuz); if (k === onceki) k = havuz[(havuz.indexOf(k) + 1) % havuz.length]; onceki = k;
      ciz(k, 100 + ara * (i + .5), 640 - (i % 2) * 20, Math.min(260, ara * .86));
    }
    ciz('yaprak', 150, 890, 130); ciz('cicek', 390, 900, 130); ciz('mantar', 630, 895, 130); ciz('cicek', 860, 885, 130);
    ad += ' manzarası';
  } else {
    const say = 3, bos = 840 / say, b0 = 80;
    for (let a = 0; a < say; a++) for (let b = 0; b < say; b++) {
      const k = (a + b) % 2 ? ana : havuz[(havuz.indexOf(ana) + 1 + ((a * say + b) % (havuz.length - 1))) % havuz.length];
      ciz(k, b0 + bos * (b + .5), b0 + bos * (a + .5), bos * .82);
    }
    ad += ' deseni';
  }
  return { no: no, ad: ad, konu: konu, zor: z, tur: 'resim', yollar: yollar, resimler: res };
}
/* --- 500 mandala: çok katmanlı, bezemeli --- */
function mdN(M, r, a) { return [M + Math.cos(a) * r, M + Math.sin(a) * r]; }
function mdYaprakYol(M, r1, r2, a, h, g) {                            /* damla biçimli yaprak */
  return czEgri([mdN(M, r1, a), mdN(M, (r1 + r2) / 2, a - h * g), mdN(M, r2, a), mdN(M, (r1 + r2) / 2, a + h * g)], true, 1);
}
function mdCicek(M, r, a, bo, kol) {                                  /* küçük rozet çiçek */
  const c = mdN(M, r, a), y = [];
  for (let i = 0; i < kol; i++) {
    const b = a + i * 2 * Math.PI / kol;
    y.push(czEgri([c, [c[0] + Math.cos(b - .5) * bo * .6, c[1] + Math.sin(b - .5) * bo * .6], [c[0] + Math.cos(b) * bo, c[1] + Math.sin(b) * bo], [c[0] + Math.cos(b + .5) * bo * .6, c[1] + Math.sin(b + .5) * bo * .6]], true, 1));
  }
  y.push(bsC(c[0], c[1], bo * .3));
  return y;
}
function mdKivrim(M, r, a, bo, yon) {                                 /* kıvrık dal süsü */
  const c = mdN(M, r, a), n = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, ac = a + Math.PI / 2 * yon + t * 3.4 * yon, rr = bo * (1 - t * .78); n.push([c[0] + Math.cos(ac) * rr - Math.cos(a + Math.PI / 2 * yon) * bo, c[1] + Math.sin(ac) * rr - Math.sin(a + Math.PI / 2 * yon) * bo]); }
  return [czEgri(n, false, 1)];
}
/* bir dilimin motifi; 14 ayrı bezeme. r1 iç, r2 dış yarıçap, h yarım dilim açısı */
function mdMotif(tip, M, r1, r2, a, h) {
  const orta = (r1 + r2) / 2, kalin = (r2 - r1) / 2, y = [], P = function (r, ac) { return mdN(M, r, ac); };
  if (tip === 0) {                                                    /* iç içe lotus yaprağı */
    y.push(mdYaprakYol(M, r1, r2, a, h, .8));
    y.push(mdYaprakYol(M, r1 + kalin * .3, r2 - kalin * .22, a, h, .55));
  } else if (tip === 1) {                                             /* damla + boncuk */
    y.push(czEgri([P(r1 + kalin * .15, a), P(orta, a - h * .55), P(r2, a - h * .18), P(r2, a + h * .18), P(orta, a + h * .55)], true, 1));
    y.push(bsC(P(orta + kalin * .3, a)[0], P(orta + kalin * .3, a)[1], kalin * .26));
  } else if (tip === 2) {                                             /* fisto bant */
    y.push(bsYay(M, M, r2, a - h * .95, a + h * .95, r1));
    y.push(bsC(P(orta, a)[0], P(orta, a)[1], kalin * .34));
  } else if (tip === 3) {                                             /* iç içe baklava */
    y.push(bsP([P(r2, a), P(orta, a + h * .9), P(r1, a), P(orta, a - h * .9)]));
    y.push(bsP([P(r2 - kalin * .4, a), P(orta, a + h * .5), P(r1 + kalin * .4, a), P(orta, a - h * .5)]));
  } else if (tip === 4) {                                             /* halka içinde halka */
    y.push(bsC(P(orta, a)[0], P(orta, a)[1], kalin * .82));
    y.push(bsC(P(orta, a)[0], P(orta, a)[1], kalin * .44));
  } else if (tip === 5) {                                             /* çift kıvrık dal */
    mdKivrim(M, orta, a, kalin * .9, 1).forEach(function (d) { y.push(d); });
    mdKivrim(M, orta, a, kalin * .9, -1).forEach(function (d) { y.push(d); });
  } else if (tip === 6) {                                             /* rozet çiçek */
    mdCicek(M, orta, a, kalin * .88, 6).forEach(function (d) { y.push(d); });
  } else if (tip === 7) {                                             /* damarlı yaprak */
    y.push(mdYaprakYol(M, r1, r2, a, h, .62));
    y.push(czEgri([P(r1 + kalin * .18, a), P(r2 - kalin * .12, a)], false, 1));
    for (let k = 1; k <= 3; k++) {
      const rr = r1 + (r2 - r1) * (.25 + k * .18);
      y.push(czEgri([P(rr, a), P(rr + kalin * .22, a - h * .32)], false, 1));
      y.push(czEgri([P(rr, a), P(rr + kalin * .22, a + h * .32)], false, 1));
    }
  } else if (tip === 8) {                                             /* sivri kemer */
    y.push(czEgri([P(r1, a - h * .9), P(orta, a - h * .75), P(r2, a), P(orta, a + h * .75), P(r1, a + h * .9)], true, .9));
    y.push(bsC(P(r1 + kalin * .5, a)[0], P(r1 + kalin * .5, a)[1], kalin * .3));
  } else if (tip === 9) {                                             /* boncuk dizisi */
    for (let k = -1; k <= 1; k++) y.push(bsC(P(orta + k * kalin * .55, a)[0], P(orta + k * kalin * .55, a)[1], kalin * (k ? .24 : .4)));
  } else if (tip === 10) {                                            /* çift yaprak (yan yana) */
    y.push(mdYaprakYol(M, r1 + kalin * .1, r2, a - h * .45, h, .5));
    y.push(mdYaprakYol(M, r1 + kalin * .1, r2, a + h * .45, h, .5));
  } else if (tip === 11) {                                            /* yıldız çiçek */
    y.push(bsYildiz(P(orta, a)[0], P(orta, a)[1], kalin * .95, .44, 6, a));
    y.push(bsC(P(orta, a)[0], P(orta, a)[1], kalin * .3));
  } else if (tip === 12) {                                            /* şal deseni (paisley) */
    y.push(czEgri([P(r1, a), P(orta, a - h * .7), P(r2 - kalin * .2, a - h * .2), P(r2, a + h * .35), P(orta, a + h * .5)], true, 1));
    y.push(bsC(P(orta, a - h * .2)[0], P(orta, a - h * .2)[1], kalin * .22));
  } else {                                                            /* üçgen taç */
    y.push(bsP([P(r2, a), P(r1, a + h * .85), P(r1, a - h * .85)]));
    y.push(bsP([P(r2 - kalin * .45, a), P(r1 + kalin * .25, a + h * .45), P(r1 + kalin * .25, a - h * .45)]));
  }
  return y;
}
function boMandala(no) {
  const z = Math.floor(no / 100) + 1, r = Rast(no * 1361 + 97), M = 500;
  const kol = [8, 10, 10, 12, 12, 14, 16, 16][Math.min(7, r.int(0, 2) + z + 1)];
  const bant = Math.min(6, 2 + z), disR = 448, icR = 74, yollar = [];
  const sinir = []; for (let i = 0; i <= bant; i++) sinir.push(icR + (disR - icR) * Math.pow(i / bant, .86));
  for (let b = bant - 1; b >= 0; b--) {
    const r1 = sinir[b], r2 = sinir[b + 1], kal = r2 - r1;
    yollar.push(bsC(M, M, r2));
    if (b % 2 === 1) yollar.push(bsC(M, M, r2 - kal * .14));         /* çift çizgili halka */
    const n = (b % 2 && kol > 10) ? kol : kol, h = Math.PI / n, tip = r.int(0, 13);
    const kay = b % 2 ? h : 0;
    for (let i = 0; i < n; i++) mdMotif(tip, M, r1 + kal * .08, r2 - kal * (b % 2 ? .2 : .08), i * 2 * h + kay, h).forEach(function (d) { yollar.push(d); });
    if (b > 0 && r.int(0, 2) === 0) {                                /* ince boncuk ara bandı */
      for (let i = 0; i < n * 2; i++) yollar.push(bsC(mdN(M, r1 + kal * .04, i * h)[0], mdN(M, r1 + kal * .04, i * h)[1], Math.max(3, kal * .05)));
    }
  }
  yollar.push(bsC(M, M, icR));
  const ic = r.int(0, 3);
  if (ic === 0) { for (let i = 0; i < kol; i++) mdMotif(0, M, 16, icR - 7, i * 2 * Math.PI / kol, Math.PI / kol).forEach(function (d) { yollar.push(d); }); yollar.push(bsC(M, M, 16)); }
  else if (ic === 1) { yollar.push(bsYildiz(M, M, icR - 9, .46, Math.min(10, kol / 2))); yollar.push(bsC(M, M, 26)); yollar.push(bsC(M, M, 13)); }
  else if (ic === 2) { mdCicek(M, 0, -Math.PI / 2, icR - 10, 8).forEach(function (d) { yollar.push(d); }); yollar.push(bsC(M, M, 18)); }
  else { yollar.push(bsC(M, M, 46)); yollar.push(bsC(M, M, 27)); for (let i = 0; i < kol; i++) yollar.push(bsC(mdN(M, 58, i * 2 * Math.PI / kol)[0], mdN(M, 58, i * 2 * Math.PI / kol)[1], 8)); }
  const dis = r.int(0, 3);                                            /* dış bezeme */
  if (dis === 0) for (let i = 0; i < kol * 2; i++) yollar.push(bsC(mdN(M, disR + 20, i * Math.PI / kol)[0], mdN(M, disR + 20, i * Math.PI / kol)[1], 10));
  else if (dis === 1) for (let i = 0; i < kol; i++) mdMotif(0, M, disR + 4, disR + 46, i * 2 * Math.PI / kol, Math.PI / kol).forEach(function (d) { yollar.push(d); });
  else if (dis === 2) { yollar.push(bsC(M, M, disR + 16)); for (let i = 0; i < kol * 2; i++) mdMotif(13, M, disR + 18, disR + 44, i * Math.PI / kol, Math.PI / (kol * 2)).forEach(function (d) { yollar.push(d); }); }
  return { no: no, ad: kol + ' kollu mandala ' + (no + 1), konu: 'Mandala', zor: z, tur: 'mandala', yollar: yollar };
}
/* kullanıcının verdiği hazır boyama sayfaları (art/boyama/*.webp) */
function boOzelListe() { return typeof BOYAMA_OZEL === 'object' ? Object.keys(BOYAMA_OZEL).sort() : []; }
function boOzel(i) {
  const l = boOzelListe(), k = l[i]; if (!k) return null;
  return { no: i, anahtar: k, ad: (typeof BOYAMA_OZEL_AD === 'object' && BOYAMA_OZEL_AD[k]) || ('Boyama ' + k), konu: 'Özel sayfa', zor: 0, tur: 'ozel', yollar: [], resim: BOYAMA_OZEL[k] };
}
function boSayfa(tur, i) { return tur === 'ozel' ? boOzel(i) : tur === 'mandala' ? boMandala(i) : boResim(i); }
/* MANTIK-SON */
/* boyama resimleri (Gemini çizgi resimleri, art/boyama_cizim): blob adresi + yükleme önbelleği */
const BO_URL = {}, BO_IMG = {};
function boUrl(k) {
  if (BO_URL[k]) return BO_URL[k];
  const d = typeof BOYAMA_CIZIM === 'object' ? BOYAMA_CIZIM[k] : null; if (!d) return '';
  try { const b = atob(d.slice(d.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); BO_URL[k] = URL.createObjectURL(new Blob([a], { type: 'image/webp' })); } catch (e) { BO_URL[k] = d; }
  return BO_URL[k];
}
function boYukle(k) {
  if (BO_IMG[k]) return BO_IMG[k];
  return (BO_IMG[k] = new Promise(function (ok) { const im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = boUrl(k); }));
}
const BO_SINIR = 96;                                                 /* çizgi katmanında bu alfanın üstü sınır sayılır */
const BO_PALET = ['#E8384F', '#FF6B35', '#FFA600', '#FFD24A', '#A3D44A', '#4CAF50', '#0A7A4F', '#35C3C9', '#2D9CDB', '#1A4CB0', '#6B4FD1', '#A05CD6', '#E8488B', '#FF9EC4', '#8A5A2B', '#C98A3C', '#F2D7B6', '#FFFFFF', '#D7DEEB', '#9AA8C2', '#5B6C93', '#22305A', '#000000', '#7A4A2B'];
const BO_ARAC = [{ k: 'kova', ad: 'Boya kovası', s: '🪣' }, { k: 'firca', ad: 'Fırça', s: '🖌️' }, { k: 'sprey', ad: 'Sprey', s: '💨' }, { k: 'silgi', ad: 'Silgi', s: '🧽' }];
const Boyama = {
  kod: 'bo', st: null, liste: true, tur: 'mandala',
  ac: function () { this.st = null; this.liste = true; Masa.ac(this, null); this.listeCiz(); },
  dur: function () { BoMuzik.dur(); },
  listeCiz: function (tur, zor) {
    this.liste = true; this.st = null; Masa.pano('');
    this.tur = tur || this.tur; this.zor = zor || this.zor || 1;
    const self = this, bitmis = Kayit.al().boyama || {};
    Masa.skor('<b>🎨 Boyama</b><span>500 mandala · 500 resim' + (boOzelListe().length ? ' · ' + boOzelListe().length + ' özel sayfa' : '') + '</span>');
    Masa.ipucu('Bir sayfa seç, paletten renk al ve boya.');
    const ozel = this.tur === 'ozel', bas = ozel ? 0 : (this.zor - 1) * 100, say = ozel ? boOzelListe().length : 100;
    let kart = '';
    for (let i = bas; i < bas + say; i++) {
      const sy = boSayfa(this.tur, i); if (!sy) continue;
      kart += '<button class="bo-karo' + (bitmis[self.tur + i] ? ' bitti' : '') + '" data-bo-ac="' + i + '" title="' + esc(sy.ad) + '">' +
        (sy.resim ? '<img src="' + sy.resim + '" alt="">' : '<svg viewBox="0 0 1000 1000">' + sy.yollar.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + (sy.resimler || []).map(function (r) { return '<image href="' + boUrl(r.k) + '" x="' + (r.x - r.s / 2) + '" y="' + (r.y - r.s / 2) + '" width="' + r.s + '" height="' + r.s + '" preserveAspectRatio="xMidYMid meet"/>'; }).join('') + '</svg>') +
        '<span>' + (i + 1) + '</span>' + (ozel ? '<u>' + esc(sy.ad) + '</u>' : '') + '</button>';
    }
    $('#ms-alan').innerHTML = '<div class="bo-liste-kap">' +
      '<div class="bo-sekmeler"><button class="btn kucuk' + (this.tur === 'mandala' ? ' sun' : '') + '" data-bo-tur="mandala">Mandalalar</button>' +
      '<button class="btn kucuk' + (this.tur === 'resim' ? ' sun' : '') + '" data-bo-tur="resim">Resimler</button>' +
      (boOzelListe().length ? '<button class="btn kucuk' + (this.tur === 'ozel' ? ' sun' : '') + '" data-bo-tur="ozel">Özel sayfalar</button>' : '') +
      (this.tur === 'ozel' ? '' : '<span class="bo-ayrac"></span>' + [1, 2, 3, 4, 5].map(function (z) {
        return '<button class="btn kucuk' + (self.zor === z ? ' sun' : '') + '" data-bo-zor="' + z + '">' + z + '. seviye</button>';
      }).join('')) + '</div><div class="bo-liste' + (this.tur === 'ozel' ? ' ozel' : '') + '">' + kart + '</div></div>';
  },
  sayfaAc: function (i) {
    const s = boSayfa(this.tur, i); if (!s) return;
    this.liste = false; this.st = { s: s, renk: BO_PALET[0], arac: 'kova', kalinlik: 18, gecmis: [], basili: false, tasirma: false };
    Masa.pano(''); this.ciz();
  },
  ciz: function () {
    const s = this.st, al = Masa.alan(), boy = Math.max(260, Math.min(al.w - 180, al.h - 120, 720));
    const palet = BO_PALET.map(function (c) { return '<button class="bo-renk' + (s.renk === c ? ' secili' : '') + '" style="background:' + c + '" data-bo-renk="' + c + '" aria-label="renk"></button>'; }).join('');
    const arac = BO_ARAC.map(function (a) { return '<button class="bo-arac' + (s.arac === a.k ? ' secili' : '') + '" data-bo-arac="' + a.k + '"><span>' + a.s + '</span><u>' + a.ad + '</u></button>'; }).join('');
    $('#ms-alan').innerHTML = '<div class="bo-kap">' +
      '<div class="bo-araclar">' + arac +
      '<div class="bo-kalin"><label for="bo-kalinlik">Kalınlık</label><input id="bo-kalinlik" type="range" min="4" max="60" value="' + s.kalinlik + '"></div>' +
      '<button class="btn kucuk' + (s.tasirma === false ? ' sun' : '') + '" data-bo-is="tasirma" aria-pressed="' + (s.tasirma === false) + '">' + (s.tasirma === false ? '🚫 Taşırma yok' : '✋ Serbest boya') + '</button>' +
      '<button class="btn kucuk" data-bo-is="geri">↩︎ Geri al</button><button class="btn kucuk" data-bo-is="temizle">Temizle</button>' +
      '<button class="btn kucuk" data-bo-is="muzik" aria-pressed="' + BoMuzik.acik + '">' + (BoMuzik.acik ? '🎵 ' + BoMuzik.parcaAd() : '🔇 Müzik kapalı') + '</button>' +
      '<button class="btn kucuk" data-bo-is="liste">Sayfalar</button></div>' +
      '<div class="bo-orta"><div class="bo-tuval" id="bo-tuval" style="width:' + boy + 'px;height:' + boy + 'px">' +
      '<canvas id="bo-boya" width="' + boy + '" height="' + boy + '"></canvas><canvas id="bo-cizgi" width="' + boy + '" height="' + boy + '"></canvas></div>' +
      '<div class="bo-palet">' + palet + '</div></div></div>';
    this.boy = boy; this.cizgiCiz(); this.olaylar();
    Masa.skor('<b>🎨 ' + esc(s.s.ad) + '</b><span>' + s.s.konu + (s.s.zor ? ' · ' + s.s.zor + '. seviye' : '') + '</span>');
    Masa.ipucu('Boya kovasıyla bölgeleri doldur, fırçayla serbest boya.');
  },
  cizgiCiz: function () {
    const s = this.st, c = $('#bo-cizgi'), g = c.getContext('2d'), o = this.boy / 1000, self = this;
    g.clearRect(0, 0, this.boy, this.boy);
    if (s.s.resim) {                                                 /* hazır boyama sayfası: görseli çizgi katmanına koy */
      const im = new Image(); im.onload = function () { g.clearRect(0, 0, self.boy, self.boy); g.drawImage(im, 0, 0, self.boy, self.boy); };
      im.src = s.s.resim; return;
    }
    g.save(); g.scale(o, o);
    g.strokeStyle = '#1B2642'; g.lineWidth = 4 / o * (this.boy / 720) * (s.s.tur === 'mandala' ? 0.9 : 1.1); g.lineJoin = 'round'; g.lineCap = 'round';
    if (s.s.cerceve) g.strokeRect(16, 16, 968, 968);
    s.s.yollar.forEach(function (d) { try { g.stroke(new Path2D(d)); } catch (e) { } });
    g.restore();
    const gor = s.s.resimler;
    if (gor && gor.length) {                                          /* çizgi resimleri (alfa katmanı) tuvale yerleştir */
      Promise.all(gor.map(function (r) { return boYukle(r.k); })).then(function (ims) {
        if (self.st !== s) return;
        g.save(); g.scale(o, o);
        ims.forEach(function (im, i) { if (!im) return; const r = gor[i], k = Math.min(r.s / im.width, r.s / im.height), w = im.width * k, h = im.height * k; g.drawImage(im, r.x - w / 2, r.y - h / 2, w, h); });
        g.restore();
      });
    }
  },
  olaylar: function () {
    const self = this, t = $('#bo-tuval');
    const nokta = function (e) { const r = t.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return { x: Math.floor((p.clientX - r.left) / r.width * self.boy), y: Math.floor((p.clientY - r.top) / r.height * self.boy) }; };
    const bas = function (e) {
      e.preventDefault(); const s = self.st; if (!s) return;
      self.kaydet(); s.basili = true; const p = nokta(e);
      if (s.arac === 'kova') { self.doldur(p.x, p.y); s.basili = false; }
      else {
        if (s.tasirma === false) { if (!self.maskeKur(p.x, p.y)) { self.maske = null; } }
        s.son = p; self.firca(p, p);
      }
    };
    const hareket = function (e) { const s = self.st; if (!s || !s.basili) return; e.preventDefault(); const p = nokta(e); self.firca(s.son || p, p); s.son = p; };
    const birak = function () { const s = self.st; if (s) { s.basili = false; s.son = null; } self.maske = null; };
    t.addEventListener('pointerdown', bas); window.addEventListener('pointermove', hareket); window.addEventListener('pointerup', birak);
    this.cikar = function () { window.removeEventListener('pointermove', hareket); window.removeEventListener('pointerup', birak); };
    const k = $('#bo-kalinlik'); if (k) k.addEventListener('input', function () { self.st.kalinlik = +this.value; });
  },
  kaydet: function () {
    const s = this.st, c = $('#bo-boya'); if (!c) return;
    try { s.gecmis.push(c.getContext('2d').getImageData(0, 0, this.boy, this.boy)); } catch (e) { return; }
    if (s.gecmis.length > 5) s.gecmis.shift();
  },
  geriAl: function () { const s = this.st, d = s.gecmis.pop(); if (d) $('#bo-boya').getContext('2d').putImageData(d, 0, 0); },
  firca: function (a, b) {
    const s = this.st, kirp = s.tasirma === false && this.maske, hedefG = kirp ? this.karalama.getContext('2d') : $('#bo-boya').getContext('2d');
    const g = hedefG;
    g.save();
    if (s.arac === 'silgi' && !kirp) { g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.fillStyle = '#000'; }
    else { g.strokeStyle = s.renk; g.fillStyle = s.renk; }
    g.lineWidth = s.kalinlik; g.lineCap = 'round'; g.lineJoin = 'round';
    if (s.arac === 'sprey') {
      for (let i = 0; i < 26; i++) { const a2 = Math.random() * Math.PI * 2, r = Math.random() * s.kalinlik; g.globalAlpha = 0.5; g.beginPath(); g.arc(b.x + Math.cos(a2) * r, b.y + Math.sin(a2) * r, 1.3, 0, 7); g.fill(); }
    } else { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    g.restore();
    if (!kirp) return;
    /* karalamayı maskeyle kırpıp asıl tuvale aktar (yalnız değişen dikdörtgen) */
    const r = s.kalinlik + 4, n = this.boy;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - r)), y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - r));
    const x1 = Math.min(n, Math.ceil(Math.max(a.x, b.x) + r)), y1 = Math.min(n, Math.ceil(Math.max(a.y, b.y) + r));
    if (x1 <= x0 || y1 <= y0) return;
    const w = x1 - x0, h = y1 - y0, t = document.createElement('canvas'); t.width = w; t.height = h;
    const tg = t.getContext('2d');
    tg.drawImage(this.karalama, x0, y0, w, h, 0, 0, w, h);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(this.maske, x0, y0, w, h, 0, 0, w, h);
    const bg = $('#bo-boya').getContext('2d');
    bg.save();
    if (s.arac === 'silgi') bg.globalCompositeOperation = 'destination-out';
    bg.drawImage(t, x0, y0);
    bg.restore();
    hedefG.clearRect(x0, y0, w, h);
  },
  /* bir noktadan başlayarak çizgilerle çevrili bölgeyi tarar; {gor, boya, bd} döndürür */
  bolge: function (x, y) {
    const n = this.boy, bg = $('#bo-boya').getContext('2d'), cg = $('#bo-cizgi').getContext('2d');
    let boya, cizgi;
    try { boya = bg.getImageData(0, 0, n, n); cizgi = cg.getImageData(0, 0, n, n); } catch (e) { return null; }
    const bd = boya.data, cd = cizgi.data, bas = (y * n + x) * 4;
    if (x < 0 || y < 0 || x >= n || y >= n || cd[bas + 3] > BO_SINIR) return null;
    const esk = [bd[bas], bd[bas + 1], bd[bas + 2], bd[bas + 3]];
    const ayni = function (i) { return cd[i * 4 + 3] <= BO_SINIR && bd[i * 4 + 3] === esk[3] && (esk[3] === 0 || (bd[i * 4] === esk[0] && bd[i * 4 + 1] === esk[1] && bd[i * 4 + 2] === esk[2])); };
    const gor = new Uint8Array(n * n), yigin = [y * n + x];
    gor[y * n + x] = 1;
    while (yigin.length) {
      const i = yigin.pop(), ix = i % n, iy = (i - ix) / n;
      if (ix > 0 && !gor[i - 1] && ayni(i - 1)) { gor[i - 1] = 1; yigin.push(i - 1); }
      if (ix < n - 1 && !gor[i + 1] && ayni(i + 1)) { gor[i + 1] = 1; yigin.push(i + 1); }
      if (iy > 0 && !gor[i - n] && ayni(i - n)) { gor[i - n] = 1; yigin.push(i - n); }
      if (iy < n - 1 && !gor[i + n] && ayni(i + n)) { gor[i + n] = 1; yigin.push(i + n); }
    }
    return { gor: gor, boya: boya, bd: bd, n: n, bg: bg };
  },
  /* fırça ve sprey için kırpma maskesi: bölge + 2 piksel genişletme (çizginin altı da boyanabilsin) */
  maskeKur: function (x, y) {
    const b = this.bolge(x, y); if (!b) { this.maske = null; return false; }
    const n = b.n, g = b.gor, d = new Uint8Array(n * n);
    for (let i = 0; i < g.length; i++) {
      if (!g[i]) continue; const ix = i % n, iy = (i - ix) / n;
      d[i] = 1;
      if (ix > 0) d[i - 1] = 1; if (ix < n - 1) d[i + 1] = 1;
      if (iy > 0) d[i - n] = 1; if (iy < n - 1) d[i + n] = 1;
    }
    for (let k = 0; k < 2; k++) { const o = d.slice();
      for (let i = 0; i < o.length; i++) { if (!o[i]) continue; const ix = i % n, iy = (i - ix) / n;
        if (ix > 0) d[i - 1] = 1; if (ix < n - 1) d[i + 1] = 1; if (iy > 0) d[i - n] = 1; if (iy < n - 1) d[i + n] = 1; } }
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g2 = c.getContext('2d'), im = g2.createImageData(n, n), p = im.data;
    for (let i = 0; i < d.length; i++) if (d[i]) p[i * 4 + 3] = 255;
    g2.putImageData(im, 0, 0); this.maske = c;
    const t = document.createElement('canvas'); t.width = t.height = n; this.karalama = t;
    return true;
  },
  /* boya kovası: çizgilerin içinde kalan bölgeyi tarayarak doldurur */
  doldur: function (x, y) {
    const b = this.bolge(x, y); if (!b) return;
    const hedef = this.renkCoz(this.st.renk), bd = b.bd, g = b.gor;
    const bas0 = (y * b.n + x) * 4;
    if (bd[bas0 + 3] > 0 && bd[bas0] === hedef[0] && bd[bas0 + 1] === hedef[1] && bd[bas0 + 2] === hedef[2]) return;
    for (let i = 0; i < g.length; i++) if (g[i]) { bd[i * 4] = hedef[0]; bd[i * 4 + 1] = hedef[1]; bd[i * 4 + 2] = hedef[2]; bd[i * 4 + 3] = 255; }
    b.bg.putImageData(b.boya, 0, 0);
    OyunSes.kisa('bo-dolu', [[420, 0.06, 0.16], [560, 0.07, 0.14]]);
    const k = Kayit.al(); k.boyama = k.boyama || {}; k.boyama[this.tur + this.st.s.no] = 1; Kayit.yaz(k);
  },
  renkCoz: function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; },
  dugme: function (is) { },
  yerlestir: function () { if (!this.liste && this.st) { const eski = this.boy, c = $('#bo-boya'); let v = null; try { v = c.getContext('2d').getImageData(0, 0, eski, eski); } catch (e) { } this.ciz(); if (v) try { $('#bo-boya').getContext('2d').putImageData(v, 0, 0); } catch (e) { } } },
  tikla: function (e) {
    const self = this;
    const t = e.target.closest('[data-bo-tur]'); if (t) { this.listeCiz(t.dataset.boTur, this.zor); return; }
    const z = e.target.closest('[data-bo-zor]'); if (z) { this.listeCiz(this.tur, +z.dataset.boZor); return; }
    const a = e.target.closest('[data-bo-ac]'); if (a) { this.sayfaAc(parseInt(a.dataset.boAc, 10)); return; }
    const r = e.target.closest('[data-bo-renk]'); if (r) { this.st.renk = r.dataset.boRenk; if (this.st.arac === 'silgi') this.st.arac = 'firca'; hepsi('.bo-renk').forEach(function (x) { x.classList.toggle('secili', x.dataset.boRenk === self.st.renk); }); hepsi('.bo-arac').forEach(function (x) { x.classList.toggle('secili', x.dataset.boArac === self.st.arac); }); return; }
    const c = e.target.closest('[data-bo-arac]'); if (c) { this.st.arac = c.dataset.boArac; hepsi('.bo-arac').forEach(function (x) { x.classList.toggle('secili', x.dataset.boArac === self.st.arac); }); return; }
    const i = e.target.closest('[data-bo-is]'); if (!i) return;
    const is = i.dataset.boIs;
    if (is === 'liste') { if (this.cikar) this.cikar(); this.listeCiz(); }
    else if (is === 'geri') this.geriAl();
    else if (is === 'temizle') { this.kaydet(); $('#bo-boya').getContext('2d').clearRect(0, 0, this.boy, this.boy); }
    else if (is === 'tasirma') { this.st.tasirma = this.st.tasirma === false ? true : false; i.setAttribute('aria-pressed', String(this.st.tasirma === false)); i.classList.toggle('sun', this.st.tasirma === false); i.textContent = this.st.tasirma === false ? '🚫 Taşırma yok' : '✋ Serbest boya'; }
    else if (is === 'muzik') { BoMuzik.degistir(); i.setAttribute('aria-pressed', String(BoMuzik.acik)); i.textContent = BoMuzik.acik ? '🎵 ' + BoMuzik.parcaAd() : '🔇 Müzik kapalı'; }
  }
};
/* --- 50 sözsüz, hafif parça: her biri beş dakikalık döngüdür, program içinde üretilir --- */
const BO_DIZI = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 2, 3, 7, 9], [0, 2, 5, 7, 9], [0, 4, 7, 9, 11]];
const BO_PARCA_AD = ['Sakin Sabah', 'Bulutlar', 'Deniz Kıyısı', 'Yağmur Sonrası', 'Küçük Yıldız', 'Mavi Göl', 'Orman Yolu', 'Pamuk Tarlası', 'Ilık Rüzgâr', 'Kuş Sesi'];
const BoMuzik = {
  acik: false, zaman: null, adim: 0, parca: 0, basla0: 0,
  parcaAd: function () { return BO_PARCA_AD[this.parca % BO_PARCA_AD.length] + ' ' + (Math.floor(this.parca / BO_PARCA_AD.length) + 1); },
  ayar: function () { const r = Rast(this.parca * 613 + 11); return { dizi: BO_DIZI[this.parca % BO_DIZI.length], kok: 196 * Math.pow(2, (this.parca % 5) / 12), tempo: 520 + r.int(0, 260), dalga: r.pick(['sine', 'triangle']) }; },
  basla: function () {
    this.dur(); if (!this.acik) return; const self = this; this.adim = 0; this.basla0 = Date.now();
    const a = this.ayar();
    this.zaman = setInterval(function () { self.vur(a); }, a.tempo);
  },
  dur: function () { if (this.zaman) { clearInterval(this.zaman); this.zaman = null; } },
  degistir: function () { this.acik = !this.acik; if (this.acik) this.basla(); else this.dur(); },
  vur: function (a) {
    if (Date.now() - this.basla0 > 300000) { this.parca = (this.parca + 1) % 50; this.basla(); return; }   /* beş dakikada bir sonraki parça */
    const c = OyunSes.hazir('bo-muzik'); if (!c) return;
    const t = c.currentTime + 0.02, i = this.adim, d = a.dizi, n = d[(i * 3) % d.length] + (i % 8 < 4 ? 0 : 12);
    const f = function (y) { return a.kok * Math.pow(2, y / 12); };
    OyunSes.nota(t, f(n), 1.8, 0.055, a.dalga);
    if (i % 4 === 0) OyunSes.nota(t, f(d[0] - 12), 2.6, 0.045, 'sine');
    if (i % 8 === 2) OyunSes.nota(t + 0.2, f(d[2] + 12), 1.4, 0.03, 'triangle');
    this.adim++;
  }
};
