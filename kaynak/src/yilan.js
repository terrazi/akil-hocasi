/* ============================================================================================================
   SAYI YUTAN YILAN — ödül oyunu.
   • Tahtada renkli sayılar belirir. Sıcak renkler (kırmızı, pembe, turuncu, sarı) PUAN KAZANDIRIR;
     soğuk renkler (mavi, mor, yeşil, turkuaz) PUAN KAYBETTİRİR. Kazanılan/kaybedilen puan sayının kendisidir.
   • Yılanın halka sayısı puanla birlikte artar ve azalır: iyi sayı yutunca uzar, kötü sayı yutunca kısalır.
   • Hız oyunun içinden ibre ile ayarlanır (1 en yavaş, 7 en hızlı); yılan eskisine göre belirgin biçimde yavaştır.
   • Oyunun kısa açıklaması tahtanın altında yazar.
   • GÖRÜNÜM (v1.0.33): tahta artık bir <canvas>; yılan kareler arasında akıcı kayar, gövdesi pullu ve desenlidir,
     başında gözler, dil ve açılan ağız vardır; sayılar parlak toplar (iyiler "+", kötüler "−" rozetli) olarak çizilir;
     yutulan topun gövdede ilerleyen şişkinliği, yıldız/duman parçacıkları ve uçan puan yazıları vardır.
     Oyun mantığı (MANTIK-BAS…MANTIK-SON arası) değişmedi.
   ============================================================================================================ */
/* MANTIK-BAS */
const YI_EN = 17, YI_BOY = 13;                                       /* tahta ölçüsü (hücre) */
const YI_HIZ = [520, 440, 380, 320, 270, 230, 195];                  /* ibre kademeleri: bir hamlenin süresi (ms) */
const YI_IYI = [                                                     /* puan kazandıran sıcak renkler */
  { ad: 'kırmızı', kz: '#FFD9DC', kk: '#C62828' }, { ad: 'pembe', kz: '#FFE0F0', kk: '#C2185B' },
  { ad: 'turuncu', kz: '#FFE6CC', kk: '#E65100' }, { ad: 'sarı', kz: '#FFF6CC', kk: '#B28700' }
];
const YI_KOTU = [                                                    /* puan kaybettiren soğuk renkler */
  { ad: 'mavi', kz: '#D8E7FF', kk: '#1565C0' }, { ad: 'mor', kz: '#E8DEFF', kk: '#5E35B1' },
  { ad: 'yeşil', kz: '#DCF2DC', kk: '#2E7D32' }, { ad: 'turkuaz', kz: '#D4F3F0', kk: '#00796B' }
];
const YI_ACIKLAMA = 'Yılan kenara çarpınca durur, yön tuşuyla çevirince yoluna devam eder. ' +
  'Sıcak renkli sayıları (kırmızı, pembe, turuncu, sarı) yut: puanın ve yılanın boyu artar. ' +
  'Soğuk renkli sayılardan (mavi, mor, yeşil, turkuaz) kaç: puanın ve boyun azalır. Hızı aşağıdaki ibreyle ayarlayabilirsin.';
function yiSayilar(n, zar, dolu, kotuPay) {                          /* boş hücrelere renkli sayılar serpiştirir */
  const out = [], gor = {}; dolu.forEach(function (p) { gor[p] = 1; });
  for (let g = 0; g < 600 && out.length < n; g++) {
    const x = Math.floor(zar() * YI_EN), y = Math.floor(zar() * YI_BOY), k = y * YI_EN + x;
    if (gor[k]) continue;
    gor[k] = 1;
    const kotu = zar() < (kotuPay === undefined ? 0.42 : kotuPay);
    const renk = kotu ? YI_KOTU[Math.floor(zar() * YI_KOTU.length)] : YI_IYI[Math.floor(zar() * YI_IYI.length)];
    out.push({ x: x, y: y, d: 1 + Math.floor(zar() * 9), kotu: kotu, r: renk });
  }
  return out;
}
/* bir sonraki kare; tahtanın dışına çıkılmaz (kenarda null döner) */
function yiIleri(bas, yon) {
  const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][yon];
  const x = bas.x + d[0], y = bas.y + d[1];
  if (x < 0 || y < 0 || x >= YI_EN || y >= YI_BOY) return null;
  return { x: x, y: y };
}
function yiHizKademe(a) { const h = a && a.hiz ? a.hiz : 2; return Math.max(1, Math.min(YI_HIZ.length, h)); }
/* MANTIK-SON */
const Yilan = {
  kod: 'yi', st: null, deneme: false, zar: Math.random, vuru: null, sayac: null,
  kv: null, cx: null, zemin: null, raf: null, parc: [], font: 'sans-serif', dpr: 1,
  hak: function () { return this.deneme ? 1 : Odul.durum().hak.yi; },
  ac: function (o) { o = o || {}; this.dur(); this.deneme = !!o.deneme; this.st = null; Masa.ac(this, o.geri); this.giris(); },
  dur: function () {
    if (this.vuru) { clearInterval(this.vuru); this.vuru = null; }
    if (this.sayac) { clearInterval(this.sayac); this.sayac = null; }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    YiMuzik.dur(); if (this.st) this.st.calisiyor = false;
    if (this.tus) { window.removeEventListener('keydown', this.tus); this.tus = null; }
  },
  giris: function () {
    const a = Ayar.oyun().yi, hak = this.hak();
    Masa.skor('<b>Sayı Yutan Yılan</b><span>' + (this.deneme ? 'Deneme oyunu' : hak ? hak + ' oyun hakkın var' : 'Kilitli') + '</span>'); Masa.ipucu(''); $('#ms-alan').innerHTML = '';
    if (hak <= 0) { Masa.pano('<h2>Sayı Yutan Yılan kilitli</h2><p>Bir testte ' + Odul.esikYazi('yi') + ', ' + Odul.hakYazi('yi', a.hak) + ' kazan!</p><div class="orta"><button class="btn primary" data-ms="cik">Geri dön</button></div>'); return; }
    Masa.pano('<div class="yi-ornek">' + yiOnizleme() + '</div><h2>Sayı Yutan Yılan</h2>' +
      '<p>' + YI_ACIKLAMA + '</p>' +
      '<p class="small">Her bölüm ' + a.sure + ' saniye · ' + a.tur + ' bölüm · yılan üç halkanın altına inerse oyun biter</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Başla</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  dugme: function (is) { if (is === 'basla') this.basla(); else if (is === 'giris') this.giris(); else if (is === 'muzik') { YiMuzik.degistir(); this.ust(); } },
  basla: function () {
    if (!this.deneme && !Odul.harca('yi')) { Masa.kapat(); return; }
    const a = Ayar.oyun().yi;
    this.st = { a: a, tur: 0, puan: 0, kademe: yiHizKademe(a), calisiyor: true, bitti: false };
    Masa.pano(''); this.kur(); this.bolum();
  },
  bolum: function () {
    const s = this.st, orta = { x: Math.floor(YI_EN / 2), y: Math.floor(YI_BOY / 2) };
    s.yilan = [orta, { x: orta.x - 1, y: orta.y }, { x: orta.x - 2, y: orta.y }, { x: orta.x - 3, y: orta.y }, { x: orta.x - 4, y: orta.y }];
    s.yon = 1; s.istek = 1; s.kalan = s.a.sure; s.bolumPuan = 0;
    s.onceki = null; s.t0 = performance.now(); s.tickMs = YI_HIZ[s.kademe - 1]; s.aci = 0; s.yutT = -1e9; s.vurT = -1e9; s.ucus = [];
    this.parc = [];
    s.sayi = yiSayilar(12, this.zar, s.yilan.map(function (p) { return p.y * YI_EN + p.x; }));
    this.ciz(); this.ust(); Masa.ipucu(YI_ACIKLAMA);
    this.zamanla();
    if (this.sayac) clearInterval(this.sayac);
    const self = this;
    this.sayac = setInterval(function () { self.saniye(); }, 1000);
    YiMuzik.basla();
  },
  zamanla: function () {                                             /* seçili hıza göre hareket zamanlayıcısını kurar */
    const s = this.st, self = this; if (!s) return;
    if (this.vuru) clearInterval(this.vuru);
    this.vuru = setInterval(function () { self.hamle(); }, YI_HIZ[s.kademe - 1]);
  },
  hizDegistir: function (k) {
    const s = this.st; if (!s) return;
    s.kademe = Math.max(1, Math.min(YI_HIZ.length, k));
    Ayar.oyunYaz('yi.hiz', s.kademe);
    this.zamanla(); this.ust();
  },
  saniye: function () {
    const s = this.st; if (!s || !s.calisiyor) return;
    s.kalan--; this.ust();
    if (s.kalan <= 5 && s.kalan > 0) OyunSes.kisa('yi-tik', [[s.kalan % 2 ? 880 : 660, 0.06, 0.22]], 'square');
    if (s.kalan <= 0) this.bolumBitti();
  },
  kur: function () {
    let h = '<div class="yi-kap"><div class="yi-ust" id="yi-ust"></div><div class="yi-tahta" id="yi-tahta"><canvas id="yi-cv" aria-label="Yılan oyunu tahtası" role="img"></canvas></div>' +
      '<div class="yi-hiz" id="yi-hiz"></div>' +
      '<p class="yi-aciklama">' + YI_ACIKLAMA + '</p>' +
      '<div class="yi-tuslar"><button data-yi-yon="3" aria-label="Sol">◀</button><div><button data-yi-yon="0" aria-label="Yukarı">▲</button><button data-yi-yon="2" aria-label="Aşağı">▼</button></div><button data-yi-yon="1" aria-label="Sağ">▶</button></div></div>';
    $('#ms-alan').innerHTML = h; this.tahta = $('#yi-tahta'); this.kv = $('#yi-cv'); this.cx = this.kv.getContext('2d');
    try { this.font = (getComputedStyle(document.documentElement).getPropertyValue('--f-display') || '').trim() || 'sans-serif'; } catch (e) { this.font = 'sans-serif'; }
    this.yerlestir();
    const self = this, t = this.tahta;
    let bx = 0, by = 0;
    t.addEventListener('touchstart', function (e) { const p = e.touches[0]; bx = p.clientX; by = p.clientY; }, { passive: true });
    t.addEventListener('touchend', function (e) {
      const p = e.changedTouches[0], dx = p.clientX - bx, dy = p.clientY - by;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      self.yonVer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    }, { passive: true });
    this.tus = function (e) { const m = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (m !== undefined) { e.preventDefault(); self.yonVer(m); } };
    window.addEventListener('keydown', this.tus);
    if (this.raf) cancelAnimationFrame(this.raf);
    const kare = function (z) { self.raf = requestAnimationFrame(kare); self.sahne(z); };
    this.raf = requestAnimationFrame(kare);
  },
  yerlestir: function () {
    const al = Masa.alan(), kap = $('.yi-kap'); if (!kap) return;
    const h = Math.max(13, Math.min(Math.floor((al.w - 8) / YI_EN), Math.floor((al.h - 230) / YI_BOY), 40));
    this.h = h; kap.style.width = (h * YI_EN + 8) + 'px';
    if (this.tahta) { this.tahta.style.width = (h * YI_EN) + 'px'; this.tahta.style.height = (h * YI_BOY) + 'px'; }
    if (this.kv) {                                                   /* çizim alanı: ekran yoğunluğuna göre keskin */
      const d = Math.min(2, window.devicePixelRatio || 1), W = h * YI_EN, H = h * YI_BOY;
      this.dpr = d; this.kv.width = Math.round(W * d); this.kv.height = Math.round(H * d);
      this.kv.style.width = W + 'px'; this.kv.style.height = H + 'px';
      this.cx.setTransform(d, 0, 0, d, 0, 0);
      this.zemin = yiZemin(h, d, this.font);
    }
    this.ciz();
  },
  yonVer: function (y) { const s = this.st; if (!s || !s.calisiyor) return; if ((y + 2) % 4 === s.yon) return; s.istek = y; },
  hamle: function () {
    const s = this.st; if (!s || !s.calisiyor) return;
    s.yon = s.istek;
    const yeni = yiIleri(s.yilan[0], s.yon);
    if (!yeni) {                                                     /* kenara çarptı: olduğu yerde bekler */
      if (!s.duvarda) { s.duvarda = true; s.vurT = performance.now(); if (typeof YiMuzik === 'object' && YiMuzik.carp) YiMuzik.carp(); }
      this.ciz(); this.ust(); return;
    }
    s.duvarda = false;
    s.onceki = s.yilan.slice(); s.t0 = performance.now(); s.tickMs = YI_HIZ[s.kademe - 1];
    s.yilan.unshift(yeni);
    const i = s.sayi.findIndex(function (r) { return r.x === yeni.x && r.y === yeni.y; });
    if (i >= 0) {
      const r = s.sayi[i]; s.sayi.splice(i, 1); s.yutT = s.t0;
      if (r.kotu) this.kotuYut(r); else this.iyiYut(r);
      const dolu = s.yilan.map(function (p) { return p.y * YI_EN + p.x; }).concat(s.sayi.map(function (x) { return x.y * YI_EN + x.x; }));
      if (s.sayi.length < 7) s.sayi = s.sayi.concat(yiSayilar(6, this.zar, dolu));
    } else s.yilan.pop();
    if (s.yilan.length < 3) { this.bitir(false, 'Yılan çok kısaldı!'); return; }
    this.ciz(); this.ust();
  },
  iyiYut: function (r) {                                             /* sıcak renk: puan ve boy artar */
    const s = this.st;
    s.puan += r.d; s.bolumPuan += r.d;
    for (let i = 0; i < Math.min(3, Math.ceil(r.d / 3)); i++) s.yilan.push(s.yilan[s.yilan.length - 1]);
    OyunSes.kisa('yi-iyi', [[420 + r.d * 40, 0.07, 0.22], [620 + r.d * 40, 0.09, 0.2]]);
    this.balon('+' + r.d, r, true);
  },
  kotuYut: function (r) {                                            /* soğuk renk: puan ve boy azalır */
    const s = this.st;
    s.puan = Math.max(0, s.puan - r.d); s.bolumPuan -= r.d;
    for (let i = 0; i < Math.min(3, Math.ceil(r.d / 3)) && s.yilan.length > 2; i++) s.yilan.pop();
    OyunSes.kisa('yi-kotu', [[300, 0.1, 0.26], [200, 0.16, 0.24]], 'sawtooth');
    this.balon('−' + r.d, r, false);
    const t = $('#yi-tahta'); if (t) { t.classList.add('yandi'); setTimeout(function () { t.classList.remove('yandi'); }, 380); }
  },
  balon: function (yazi, r, iyi) {                                   /* uçan puan yazısı + yıldız / duman parçacıkları */
    const h = this.h || 22, now = performance.now(), x = (r.x + 0.5) * h, y = (r.y + 0.5) * h;
    this.parc.push({ tip: 'yazi', t0: now, ms: 900, x: x, y: y, vx: 0, vy: -h * 1.5, txt: yazi, col: iyi ? '#FFF3A0' : '#FFD0D0', koyu: iyi ? '#1B7A3D' : '#8E1B1B' });
    this.parc.push({ tip: 'halka', t0: now, ms: 520, x: x, y: y, col: r.r.kk });
    for (let i = 0; i < (iyi ? 14 : 9); i++) {
      const a = Math.random() * Math.PI * 2, v = h * (iyi ? 2.4 : 1.4) * (0.4 + Math.random() * 0.8);
      this.parc.push(iyi
        ? { tip: 'yildiz', t0: now, ms: 520 + Math.random() * 300, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - h * 0.8, g: h * 5, d: h * (0.10 + Math.random() * 0.12), col: Math.random() < 0.5 ? '#FFE66D' : r.r.kk, ac: Math.random() * 6 }
        : { tip: 'duman', t0: now, ms: 650 + Math.random() * 250, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - h * 0.5, g: -h * 0.6, d: h * (0.14 + Math.random() * 0.14), col: '#6B6F85' });
    }
  },
  bolumBitti: function () {
    const s = this.st; s.tur++;
    OyunSes.kisa('yi-ok', [[523, .09], [659, .09], [784, .09], [1047, .18]]);
    if (s.tur >= s.a.tur) { this.bitir(true, ''); return; }
    const self = this; s.calisiyor = false;
    if (this.vuru) { clearInterval(this.vuru); this.vuru = null; }
    Masa.pano('<h2>⏱ Bölüm bitti</h2><p>Bu bölümde <b>' + s.bolumPuan + '</b> puan topladın.</p><p class="small">' + (s.tur + 1) + '. bölüm başlıyor.</p>');
    setTimeout(function () { if (!self.st) return; Masa.pano(''); self.st.calisiyor = true; self.bolum(); }, 1400);
  },
  ust: function () {
    const s = this.st, u = $('#yi-ust'); if (!u || !s || !s.yilan) return;
    const kalanYuzde = Math.max(0, s.kalan) / s.a.sure * 100;
    u.innerHTML = '<div class="yi-toplam"><span>PUAN</span><b class="' + (s.puan ? 'dolu' : '') + '">' + s.puan + '</b></div>' +
      '<div class="yi-boy"><span>BOY</span><b>' + s.yilan.length + '</b></div>' +
      '<div class="yi-sure' + (s.kalan <= 5 ? ' az' : '') + '"><span>SÜRE</span><b>' + Math.max(0, s.kalan) + '</b><i style="width:' + kalanYuzde + '%"></i></div>' +
      '<div class="yi-bolum"><span>BÖLÜM</span><b>' + (s.tur + 1) + ' / ' + s.a.tur + '</b></div>' +
      '<button class="btn kucuk" data-ms-ic="muzik" data-yi-muzik aria-pressed="' + YiMuzik.acik + '">' + (YiMuzik.acik ? '🎵 Müzik açık' : '🔇 Müzik kapalı') + '</button>';
    const hz = $('#yi-hiz');
    if (hz) {
      hz.innerHTML = '<label for="yi-ibre">Hız</label><button class="yi-hiz-ok" data-yi-hiz="' + (s.kademe - 1) + '" aria-label="Yavaşlat">−</button>' +
        '<input id="yi-ibre" type="range" min="1" max="' + YI_HIZ.length + '" step="1" value="' + s.kademe + '" aria-label="Yılanın hızı">' +
        '<button class="yi-hiz-ok" data-yi-hiz="' + (s.kademe + 1) + '" aria-label="Hızlandır">+</button><b>' + s.kademe + '</b>';
      const self = this, ib = $('#yi-ibre');
      if (ib) ib.addEventListener('input', function () { self.hizDegistir(parseInt(ib.value, 10)); });
    }
    Masa.skor('<b>Sayı Yutan Yılan</b><span>Puan ' + s.puan + ' · Boy ' + s.yilan.length + '</span>');
  },
  ciz: function () { if (!this.raf) this.sahne(performance.now()); },   /* döngü çalışmıyorsa tek kare çiz */
  /* ---- bir kare: zemin → toplar → yılan → parçacıklar ---- */
  sahne: function (now) {
    const s = this.st, c = this.cx, h = this.h; if (!s || !c || !h || !s.sayi || !s.yilan || !this.zemin) return;
    const W = h * YI_EN, H = h * YI_BOY;
    c.clearRect(0, 0, W, H);
    c.drawImage(this.zemin, 0, 0, W, H);
    for (let i = 0; i < s.sayi.length; i++) yiTop(c, s.sayi[i], now, h, this.font);
    this.govde(c, s, now, h);
    this.parcalar(c, now, h);
    if (now - s.vurT < 260) {                                        /* kenara çarpınca kısa kırmızı kenar parıltısı */
      const k = 1 - (now - s.vurT) / 260; c.save(); c.strokeStyle = 'rgba(214,40,40,' + (0.55 * k).toFixed(3) + ')'; c.lineWidth = h * 0.5; c.strokeRect(0, 0, W, H); c.restore();
    }
  },
  govde: function (c, s, now, h) {
    const f = s.onceki ? Math.min(1, (now - s.t0) / Math.max(120, s.tickMs)) : 1, M = 4;
    const P = s.yilan.map(function (p, i) {
      const q = s.onceki ? s.onceki[Math.min(i, s.onceki.length - 1)] : p;
      return { x: (q.x + (p.x - q.x) * f + 0.5) * h, y: (q.y + (p.y - q.y) * f + 0.5) * h };
    });
    const S = yiOrnek(P, M), N = S.length, R = h * 0.45;
    const u = (now - s.yutT) / 750, sisme = u >= 0 && u <= 1;
    const yar = function (j) {
      const t = N > 1 ? j / (N - 1) : 0;
      let k = t < 0.55 ? 1 : 1 - 0.55 * Math.pow((t - 0.55) / 0.45, 1.25);
      if (sisme) k *= 1 + 0.3 * Math.exp(-Math.pow(t - u * 0.92, 2) / 0.006);
      return R * k;
    };
    c.save();
    c.lineCap = 'round';
    for (let j = N - 1; j >= 0; j--) {                                /* gölge */
      c.fillStyle = 'rgba(20,50,20,0.18)'; c.beginPath(); c.arc(S[j].x + h * 0.07, S[j].y + h * 0.1, yar(j) + h * 0.03, 0, 6.2832); c.fill();
    }
    for (let j = N - 1; j >= 0; j--) {                                /* koyu kenar */
      c.fillStyle = '#0B4631'; c.beginPath(); c.arc(S[j].x, S[j].y, yar(j) + h * 0.045, 0, 6.2832); c.fill();
    }
    for (let j = N - 1; j >= 0; j--) {                                /* gövde rengi: baştan kuyruğa zümrüt → ışık yeşili */
      const t = N > 1 ? j / (N - 1) : 0, r = yar(j);
      c.fillStyle = 'hsl(' + (152 - 38 * t).toFixed(0) + ',' + (66 - 6 * t).toFixed(0) + '%,' + (36 + 10 * t).toFixed(0) + '%)';
      c.beginPath(); c.arc(S[j].x, S[j].y, r, 0, 6.2832); c.fill();
    }
    if (N > 2) {                                                      /* sırttaki ışık: tek parça şerit (üst üste binen daireler halka izi bırakırdı) */
      const bit = Math.max(2, Math.floor(N * 0.55));
      c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = R * 0.62; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(S[0].x - R * 0.2, S[0].y - R * 0.28);
      for (let j = 1; j < bit; j++) c.lineTo(S[j].x - R * 0.2, S[j].y - R * 0.28);
      c.stroke();
    }
    for (let j = N - 1; j >= M; j -= M) {                             /* sırt deseni: dönüşümlü elmas benekler */
      const r = yar(j), a = Math.atan2(S[Math.max(0, j - 2)].y - S[Math.min(N - 1, j + 2)].y, S[Math.max(0, j - 2)].x - S[Math.min(N - 1, j + 2)].x), ci = (j / M) | 0;
      c.save(); c.translate(S[j].x, S[j].y); c.rotate(a);
      c.fillStyle = ci % 2 ? '#F4D95B' : '#D4F268';
      c.beginPath(); c.moveTo(r * 0.62, 0); c.lineTo(0, r * 0.52); c.lineTo(-r * 0.62, 0); c.lineTo(0, -r * 0.52); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(11,70,49,0.55)'; c.lineWidth = Math.max(1, h * 0.03); c.stroke();
      c.fillStyle = 'rgba(11,70,49,0.5)'; c.beginPath(); c.arc(0, 0, r * 0.13, 0, 6.2832); c.fill();
      c.restore();
    }
    this.kafa(c, s, now, h, S, P);
    c.restore();
  },
  kafa: function (c, s, now, h, S, P) {
    const hedef = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][s.yon];
    let d = hedef - s.aci; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832;
    s.aci += d * 0.3;
    const u = (now - s.yutT) / 260, yut = u >= 0 && u <= 1, buyuk = yut ? 1 + 0.2 * Math.sin(Math.PI * u) : 1;
    const dx = [0, 1, 0, -1][s.yon], dy = [-1, 0, 1, 0][s.yon], b = s.yilan[0];
    let yakin = false;                                               /* önünde 1-2 hücre içinde top varsa ağzını açar */
    for (let i = 0; i < s.sayi.length; i++) { const r = s.sayi[i]; for (let k = 1; k <= 2; k++) if (r.x === b.x + dx * k && r.y === b.y + dy * k) yakin = true; }
    const R = h * 0.56 * buyuk, ry = R * 0.92;
    c.save(); c.translate(P[0].x + dx * h * 0.06, P[0].y + dy * h * 0.06); c.rotate(s.aci);
    const g = c.createRadialGradient(-R * 0.2, -ry * 0.4, R * 0.1, 0, 0, R * 1.1);
    g.addColorStop(0, '#2FD08C'); g.addColorStop(0.6, '#139C68'); g.addColorStop(1, '#0C7A53');
    const baslik = function () { c.beginPath(); c.moveTo(R * 1.02, 0); c.bezierCurveTo(R * 0.95, -ry * 0.62, R * 0.4, -ry * 1.02, -R * 0.45, -ry * 0.9); c.bezierCurveTo(-R * 1.0, -ry * 0.55, -R * 1.0, ry * 0.55, -R * 0.45, ry * 0.9); c.bezierCurveTo(R * 0.4, ry * 1.02, R * 0.95, ry * 0.62, R * 1.02, 0); c.closePath(); };
    c.fillStyle = 'rgba(20,50,20,0.2)'; c.save(); c.translate(h * 0.05, h * 0.09); baslik(); c.fill(); c.restore();
    baslik(); c.fillStyle = g; c.fill(); c.lineWidth = h * 0.06; c.strokeStyle = '#0B4631'; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = '#D4F268'; c.beginPath(); c.moveTo(-R * 0.1, 0); c.lineTo(-R * 0.55, ry * 0.2); c.lineTo(-R * 0.85, 0); c.lineTo(-R * 0.55, -ry * 0.2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(11,70,49,0.5)'; c.lineWidth = Math.max(1, h * 0.025); c.stroke();
    c.fillStyle = 'rgba(255,140,150,0.45)';                          /* yanaklar */
    c.beginPath(); c.arc(-R * 0.05, -ry * 0.78, R * 0.14, 0, 6.2832); c.fill(); c.beginPath(); c.arc(-R * 0.05, ry * 0.78, R * 0.14, 0, 6.2832); c.fill();
    if (yakin) {                                                     /* açık ağız */
      c.fillStyle = '#7A1530'; c.beginPath(); c.ellipse(R * 0.62, 0, R * 0.34, ry * 0.4, 0, 0, 6.2832); c.fill();
      c.fillStyle = '#F26A86'; c.beginPath(); c.ellipse(R * 0.7, 0, R * 0.17, ry * 0.2, 0, 0, 6.2832); c.fill();
    } else {                                                         /* dil: arada bir fırlar */
      const ph = (now % 1500) / 1500, e = ph < 0.22 ? Math.sin(ph / 0.22 * Math.PI) : 0;
      if (e > 0.02) {
        const L = h * 0.6 * e, x0 = R * 0.98;
        c.strokeStyle = '#E8486B'; c.lineWidth = Math.max(1.5, h * 0.075); c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + L * 0.7, 0); c.stroke();
        c.lineWidth = Math.max(1.2, h * 0.055);
        c.beginPath(); c.moveTo(x0 + L * 0.7, 0); c.lineTo(x0 + L, -h * 0.12 * e); c.moveTo(x0 + L * 0.7, 0); c.lineTo(x0 + L, h * 0.12 * e); c.stroke();
      }
    }
    c.fillStyle = '#0B4631';                                         /* burun delikleri */
    c.beginPath(); c.arc(R * 0.78, -ry * 0.16, h * 0.026, 0, 6.2832); c.fill(); c.beginPath(); c.arc(R * 0.78, ry * 0.16, h * 0.026, 0, 6.2832); c.fill();
    const gz = function (y) {                                        /* göz: beyaz, siyah gözbebeği, ışık */
      const er = h * 0.17 * buyuk;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(R * 0.3, y, er, 0, 6.2832); c.fill(); c.lineWidth = Math.max(1, h * 0.03); c.strokeStyle = '#0B4631'; c.stroke();
      const kay = (yakin ? 0.1 : 0.05) * h;
      c.fillStyle = '#10243A'; c.beginPath(); c.arc(R * 0.3 + kay, y, er * 0.55, 0, 6.2832); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(R * 0.3 + kay - er * 0.15, y - er * 0.2, er * 0.2, 0, 6.2832); c.fill();
    };
    gz(-ry * 0.46); gz(ry * 0.46);
    c.restore();
  },
  parcalar: function (c, now, h) {
    const p = this.parc; if (!p.length) return;
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i], a = now - q.t0;
      if (a >= q.ms) { p.splice(i, 1); continue; }
      const k = a / q.ms, sn = a / 1000, al = Math.max(0, 1 - k);
      c.save(); c.globalAlpha = al;
      if (q.tip === 'yazi') {
        c.font = '800 ' + Math.round(h * (0.9 + 0.3 * Math.sin(Math.PI * Math.min(1, k * 2)))) + 'px ' + this.font; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = h * 0.16; c.lineJoin = 'round'; c.strokeStyle = q.koyu; c.strokeText(q.txt, q.x, q.y + q.vy * sn); c.fillStyle = q.col; c.fillText(q.txt, q.x, q.y + q.vy * sn);
      } else if (q.tip === 'halka') {
        c.strokeStyle = q.col; c.lineWidth = h * 0.12 * (1 - k); c.beginPath(); c.arc(q.x, q.y, h * (0.4 + 1.1 * k), 0, 6.2832); c.stroke();
      } else if (q.tip === 'yildiz') {
        const x = q.x + q.vx * sn, y = q.y + q.vy * sn + 0.5 * q.g * sn * sn;
        c.translate(x, y); c.rotate(q.ac + sn * 5); c.fillStyle = q.col; c.beginPath();
        for (let t = 0; t < 10; t++) { const rr = t % 2 ? q.d * 0.45 : q.d, an = t * Math.PI / 5; c.lineTo(Math.sin(an) * rr, -Math.cos(an) * rr); }
        c.closePath(); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(120,80,0,0.5)'; c.stroke();
      } else if (q.tip === 'duman') {
        const x = q.x + q.vx * sn, y = q.y + q.vy * sn + 0.5 * q.g * sn * sn;
        c.fillStyle = q.col; c.globalAlpha = al * 0.55; c.beginPath(); c.arc(x, y, q.d * (0.7 + k), 0, 6.2832); c.fill();
      }
      c.restore();
    }
  },
  bitir: function (kazandi, neden) {
    const s = this.st; s.calisiyor = false; this.dur(); s.bitti = true;
    if (kazandi) OyunSes.kisa('yi-son', [[523, .1], [659, .1], [784, .1], [1047, .24]]); else OyunSes.kisa('yi-bitti', [[392, .14], [262, .24]], 'sawtooth');
    Masa.pano('<h2>' + (kazandi ? '🏆 Bütün bölümleri bitirdin!' : '🐍 Oyun bitti') + '</h2>' + (neden ? '<p>' + neden + '</p>' : '') +
      '<p><b>' + s.puan + '</b> puan · ' + s.tur + ' bölüm</p>' +
      '<div class="orta"><button class="btn go" data-ms="basla">Yeniden oyna</button><button class="btn" data-ms="cik">Geri dön</button></div>');
  },
  tikla: function (e) {
    const m = e.target.closest('[data-yi-muzik]'); if (m) { YiMuzik.degistir(); this.ust(); return; }
    const hz = e.target.closest('[data-yi-hiz]'); if (hz) { this.hizDegistir(parseInt(hz.dataset.yiHiz, 10)); return; }
    const b = e.target.closest('[data-yi-yon]'); if (b) this.yonVer(parseInt(b.dataset.yiYon, 10));
  }
};
/* hafif, motive eden fon müziği: programa özel yazılmış döngü (pentatonik bas + basit ezgi) */
const YiMuzik = {
  acik: true, zaman: null, adim: 0,
  carp: function () {                                                /* kenara çarpma sesi */
    const c = OyunSes.hazir('yi-carp'); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.01;
      o.type = 'square'; o.frequency.setValueAtTime(120, t);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.13);
    } catch (e) { /* ses yoksa sessiz geç */ }
  },
  nota: [0, 3, 5, 7, 10, 7, 5, 3], bas: [0, 0, 5, 5, 3, 3, 7, 7],
  basla: function () { this.dur(); if (!this.acik) return; const self = this; this.adim = 0; this.zaman = setInterval(function () { self.vur(); }, 300); },
  dur: function () { if (this.zaman) { clearInterval(this.zaman); this.zaman = null; } },
  degistir: function () { this.acik = !this.acik; if (this.acik) this.basla(); else this.dur(); },
  vur: function () {
    const c = OyunSes.hazir('yi-muzik'); if (!c) return;
    const t = c.currentTime + 0.01, i = this.adim % 8, f = function (y) { return 220 * Math.pow(2, y / 12); };
    OyunSes.nota(t, f(this.bas[i] - 12), 0.22, 0.1, 'sine');
    if (i % 2 === 0) OyunSes.nota(t, f(this.nota[i] + 12), 0.2, 0.055, 'triangle');
    this.adim++;
  }
};

/* ---------- çizim yardımcıları (canvas): renk karışımı, yay örnekleme, zemin, top, tanıtım resmi ---------- */
function yiRgb(hex) { const n = parseInt(String(hex).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function yiKar(hex, hedef, k) {                                      /* rengi hedef renge k oranında yaklaştırır */
  const a = yiRgb(hex);
  return 'rgb(' + a.map(function (v, i) { return Math.round(v + (hedef[i] - v) * k); }).join(',') + ')';
}
/* baş→kuyruk sıralı orta noktalardan Catmull-Rom yayı üzerinde, her aralığa m örnek noktası çıkarır */
function yiOrnek(P, m) {
  const out = [];
  if (P.length < 2) return P.slice();
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < m; k++) {
      const t = k / m, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
/* tahtanın değişmeyen zemini: dama çimen, tutam otlar, küçük çiçekler, kenar çizgisi (bir kez çizilip saklanır) */
function yiZemin(h, d) {
  const W = h * YI_EN, H = h * YI_BOY, k = document.createElement('canvas');
  k.width = Math.round(W * d); k.height = Math.round(H * d);
  const c = k.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  const hs = function (x, y, n) { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
  for (let y = 0; y < YI_BOY; y++) for (let x = 0; x < YI_EN; x++) { c.fillStyle = (x + y) % 2 ? '#D6EEC2' : '#C9E7B2'; c.fillRect(x * h, y * h, h + 0.6, h + 0.6); }
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.78);
  g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(40,110,50,0.22)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.lineCap = 'round';
  for (let y = 0; y < YI_BOY; y++) for (let x = 0; x < YI_EN; x++) {
    const ox = x * h + h * (0.15 + 0.7 * hs(x, y, 2)), oy = y * h + h * (0.62 + 0.3 * hs(x, y, 3));
    if (hs(x, y, 1) > 0.5) {                                         /* ot tutamı */
      c.strokeStyle = 'rgba(70,140,70,0.38)'; c.lineWidth = Math.max(1, h * 0.05);
      for (let b = -1; b <= 1; b++) { c.beginPath(); c.moveTo(ox + b * h * 0.06, oy); c.quadraticCurveTo(ox + b * h * 0.1, oy - h * 0.12, ox + b * h * 0.16, oy - h * 0.2); c.stroke(); }
    }
    if (hs(x, y, 4) > 0.94) {                                        /* çiçek */
      const fx = x * h + h * 0.82, fy = y * h + h * 0.2, pr = h * 0.055;
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let p = 0; p < 5; p++) { const a = p * 1.2566; c.beginPath(); c.arc(fx + Math.cos(a) * pr * 1.3, fy + Math.sin(a) * pr * 1.3, pr, 0, 6.2832); c.fill(); }
      c.fillStyle = '#F2B632'; c.beginPath(); c.arc(fx, fy, pr * 0.9, 0, 6.2832); c.fill();
    }
  }
  c.lineWidth = Math.max(2, h * 0.12); c.strokeStyle = 'rgba(60,130,70,0.55)'; c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
  c.lineWidth = Math.max(1, h * 0.04); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.strokeRect(h * 0.14, h * 0.14, W - h * 0.28, H - h * 0.28);
  return k;
}
/* sayı topu: parlak küre, beyaz sayı; iyi toplarda "+", kötü toplarda "−" rozeti (renk körü çocuklar için de ayırt edilir) */
function yiTop(c, r, now, h, font) {
  const R = h * 0.43, ph = now / 340 + r.x * 1.7 + r.y * 2.3, z = Math.sin(ph) * h * 0.035, es = 1 + Math.sin(ph) * 0.03;
  const x = (r.x + 0.5) * h, y = (r.y + 0.5) * h + z, kk = r.r.kk;
  c.save();
  c.fillStyle = 'rgba(20,70,30,0.2)'; c.beginPath(); c.ellipse(x + h * 0.03, (r.y + 0.5) * h + R * 0.82, R * 0.78, R * 0.26, 0, 0, 6.2832); c.fill();
  c.translate(x, y); c.scale(es, es);
  const g = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05);
  g.addColorStop(0, yiKar(kk, [255, 255, 255], 0.55)); g.addColorStop(0.45, kk); g.addColorStop(1, yiKar(kk, [0, 0, 0], 0.38));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.2832); c.fill();
  c.lineWidth = h * 0.07; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-R * 0.38, -R * 0.45, R * 0.3, R * 0.16, -0.6, 0, 6.2832); c.fill();
  c.font = '800 ' + Math.round(h * 0.58) + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = h * 0.1; c.strokeStyle = yiKar(kk, [0, 0, 0], 0.55); c.strokeText(String(r.d), 0, h * 0.03);
  c.fillStyle = '#fff'; c.fillText(String(r.d), 0, h * 0.03);
  const bx = R * 0.78, by = -R * 0.78, br = R * 0.38;
  c.beginPath(); c.arc(bx, by, br, 0, 6.2832); c.fillStyle = r.kotu ? '#26303F' : '#FFD84A'; c.fill();
  c.lineWidth = h * 0.04; c.strokeStyle = '#fff'; c.stroke();
  c.strokeStyle = r.kotu ? '#fff' : '#7A4A00'; c.lineWidth = h * 0.07; c.lineCap = 'round';
  c.beginPath(); c.moveTo(bx - br * 0.5, by); c.lineTo(bx + br * 0.5, by);
  if (!r.kotu) { c.moveTo(bx, by - br * 0.5); c.lineTo(bx, by + br * 0.5); }
  c.stroke();
  c.restore();
}
/* tanıtım ekranındaki resim: sıcak renkli topa uzanan yılan ve soğuk renkli top (SVG) */
function yiOnizleme() {
  const top = function (cx, cy, r, renk, koyu, sayi, rozet, rk) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + renk + '" stroke="#fff" stroke-width="3"/>' +
      '<ellipse cx="' + (cx - r * 0.38) + '" cy="' + (cy - r * 0.45) + '" rx="' + (r * 0.3) + '" ry="' + (r * 0.16) + '" fill="#fff" opacity=".5" transform="rotate(-34 ' + (cx - r * 0.38) + ' ' + (cy - r * 0.45) + ')"/>' +
      '<text x="' + cx + '" y="' + (cy + r * 0.36) + '" text-anchor="middle" font-size="' + Math.round(r * 1.25) + '" font-weight="800" fill="#fff" stroke="' + koyu + '" stroke-width="3" paint-order="stroke" style="font-family:var(--f-display)">' + sayi + '</text>' +
      '<circle cx="' + (cx + r * 0.78) + '" cy="' + (cy - r * 0.78) + '" r="' + (r * 0.38) + '" fill="' + rk + '" stroke="#fff" stroke-width="2"/>' +
      '<path d="' + (rozet === '+' ? 'M' + (cx + r * 0.78 - r * 0.2) + ' ' + (cy - r * 0.78) + 'h' + (r * 0.4) + 'M' + (cx + r * 0.78) + ' ' + (cy - r * 0.78 - r * 0.2) + 'v' + (r * 0.4) : 'M' + (cx + r * 0.78 - r * 0.2) + ' ' + (cy - r * 0.78) + 'h' + (r * 0.4)) + '" stroke="' + (rozet === '+' ? '#7A4A00' : '#fff') + '" stroke-width="3" stroke-linecap="round" fill="none"/>';
  };
  const yol = 'M232 68 C214 94 190 86 176 66 S142 32 128 54';
  return '<svg class="yi-ornek-svg" viewBox="0 0 290 108" role="img" aria-label="Yılan sıcak renkli sayıya uzanıyor, soğuk renkli sayıdan uzak duruyor">' +
    '<defs><radialGradient id="yo-k" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FF8A8A"/><stop offset=".5" stop-color="#C62828"/><stop offset="1" stop-color="#7C1414"/></radialGradient>' +
    '<radialGradient id="yo-m" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7DB4F5"/><stop offset=".5" stop-color="#1565C0"/><stop offset="1" stop-color="#0A3A7A"/></radialGradient>' +
    '<radialGradient id="yo-b" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#3FD79A"/><stop offset=".6" stop-color="#139C68"/><stop offset="1" stop-color="#0C7A53"/></radialGradient></defs>' +
    '<ellipse cx="150" cy="100" rx="120" ry="6" fill="#2d6a35" opacity=".13"/>' +
    top(34, 56, 28, 'url(#yo-k)', '#7C1414', '7', '+', '#FFD84A') + top(262, 36, 22, 'url(#yo-m)', '#0A3A7A', '4', '−', '#26303F') +
    '<path d="' + yol + '" fill="none" stroke="#0B4631" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + yol + '" fill="none" stroke="#14A06B" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + yol + '" fill="none" stroke="#D4F268" stroke-width="10" stroke-dasharray="7 15" stroke-linecap="butt"/>' +
    '<ellipse cx="108" cy="54" rx="24" ry="20" fill="url(#yo-b)" stroke="#0B4631" stroke-width="3.5"/>' +
    '<path d="M84 54 L70 54 M70 54 L62 48 M70 54 L62 60" stroke="#E8486B" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<circle cx="98" cy="43" r="7.5" fill="#fff" stroke="#0B4631" stroke-width="2"/><circle cx="98" cy="65" r="7.5" fill="#fff" stroke="#0B4631" stroke-width="2"/>' +
    '<circle cx="95.5" cy="43" r="4" fill="#10243A"/><circle cx="95.5" cy="65" r="4" fill="#10243A"/><circle cx="94.4" cy="41.8" r="1.3" fill="#fff"/><circle cx="94.4" cy="63.8" r="1.3" fill="#fff"/>' +
    '<circle cx="86" cy="50" r="1.6" fill="#0B4631"/><circle cx="86" cy="58" r="1.6" fill="#0B4631"/></svg>';
}
