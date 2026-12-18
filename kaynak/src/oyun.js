/* ============================================================================================================
   PENALTI OYUNU — ödül oyunu. Aslan şut çeker, kartal kaleyi korur (figürler kullanıcıdan; tools_oyun.py keser).
   • Öğrenci bir testte / sınavda yöneticinin belirlediği başarı yüzdesine ulaşınca 3 el kazanır; her el 5 penaltıdır.
   • İki kip: "Sen at" (nişangâhı kalede gezdir, dokun: aslan oraya vurur, kartal kurtarmaya çalışır) ve
     "Sen kurtar" (kamera kaleye yaklaşır; geri sayım sürerken kartalın atlayacağı yer nişangâhla işaretlenir; sayım bitince aslan vurur, top işaretin yakınına gelirse kurtarış).
   • Sesler Web Audio ile üretilir (düdük, vuruş, tribün uğultusu, gol sevinci, alkış, tezahürat ritmi, kısa ezgiler).
   Sahne 1000 x 640 birimlik sabit bir düzlemdir; ekrana göre ölçeklenir.
   ============================================================================================================ */
const OYUN_ATIS = 5;                                                              // bir eldeki penaltı sayısı (hak sistemi: odul.js)

/* ------------------------------------------------ sesler ------------------------------------------------ */
const OyunSes = {
  ctx: null, ana: null, gurultuT: null, trb: null, sessiz: false, gunluk: [],
  acikMi: function () { return !this.sessiz && Ayar.oyun().ses; },
  hazir: function (ad) {
    if (ad) { this.gunluk.push(ad); if (this.gunluk.length > 60) this.gunluk.shift(); }
    if (!this.acikMi()) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!this.ctx) {
        const c = this.ctx = new AC(), s = c.createDynamicsCompressor(), g = this.ana = c.createGain();
        g.gain.value = 0.62; g.connect(s); s.connect(c.destination);
        const n = Math.floor(c.sampleRate * 2), b = this.gurultuT = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended' && this.ctx.resume) this.ctx.resume();
      return this.ctx;
    } catch (e) { return null; }
  },
  /* süzülmüş gürültü patlaması: kalabalık, alkış, vuruş hışırtısı */
  gurultu: function (t0, sure, frek, q, tepe, atak, tip) {
    const c = this.ctx, k = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    k.buffer = this.gurultuT; k.loop = true; f.type = tip || 'bandpass'; f.frequency.value = frek; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(tepe, t0 + atak); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    k.connect(f); f.connect(g); g.connect(this.ana); k.start(t0, Math.random() * 1.5); k.stop(t0 + sure + 0.05);
  },
  nota: function (t0, frek, sure, tepe, dalga, frek2) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = dalga || 'triangle'; o.frequency.setValueAtTime(frek, t0);
    if (frek2) o.frequency.exponentialRampToValueAtTime(frek2, t0 + sure * 0.9);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(tepe, t0 + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    o.connect(g); g.connect(this.ana); o.start(t0); o.stop(t0 + sure + 0.04);
  },
  /* hakem düdüğü: iki yakın ince ses, hızlı titreme */
  duduk: function () {
    const c = this.hazir('duduk'); if (!c) return; const t = c.currentTime + 0.02, zarf = c.createGain(), tit = c.createOscillator(), titG = c.createGain(), ara = c.createGain();
    ara.gain.value = 0.11; tit.frequency.value = 31; titG.gain.value = 0.07; tit.connect(titG); titG.connect(ara.gain);
    zarf.gain.setValueAtTime(0.0001, t); zarf.gain.linearRampToValueAtTime(1, t + 0.02); zarf.gain.setValueAtTime(1, t + 0.42); zarf.gain.linearRampToValueAtTime(0.0001, t + 0.5);
    [2380, 2545].forEach(function (f) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(ara); o.start(t); o.stop(t + 0.55); });
    ara.connect(zarf); zarf.connect(this.ana); tit.start(t); tit.stop(t + 0.55);
  },
  vurus: function () { const c = this.hazir('vurus'); if (!c) return; const t = c.currentTime + 0.005; this.nota(t, 175, 0.16, 0.7, 'sine', 52); this.gurultu(t, 0.06, 1900, 0.7, 0.3, 0.003, 'highpass'); },
  davul: function (t, s) { this.nota(t, 112, 0.2, s || 0.55, 'sine', 46); },
  el: function (t, s) { this.gurultu(t, 0.07, 1500 + Math.random() * 500, 1.3, s || 0.4, 0.004); },
  /* tribün uğultusu: oyun boyunca kısık sesle sürer */
  tribun: function (ac) {
    if (!ac) { if (this.trb) { try { this.trb.g.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3); this.trb.k.stop(this.ctx.currentTime + 0.35); this.trb.l.stop(this.ctx.currentTime + 0.35); } catch (e) { /* yoksay */ } this.trb = null; } return; }
    const c = this.hazir('tribun'); if (!c || this.trb) return;
    const k = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), t = c.currentTime;
    k.buffer = this.gurultuT; k.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.45;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.8); l.frequency.value = 0.17; lg.gain.value = 0.018; l.connect(lg); lg.connect(g.gain);
    k.connect(f); f.connect(g); g.connect(this.ana); k.start(t); l.start(t); this.trb = { k: k, g: g, l: l };
  },
  /* kalabalık: geniş uğultu + birlikte bağıran sesler (yukari: sevinç, değilse hayıflanma) */
  kalabalik: function (t0, sure, tepe, yukari) {
    const c = this.ctx; this.gurultu(t0, sure, 880, 0.5, tepe, 0.16); this.gurultu(t0, sure * 0.9, 2300, 0.8, tepe * 0.42, 0.22);
    for (let i = 0; i < 7; i++) {
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), f0 = 185 + Math.random() * 190, b = t0 + Math.random() * 0.07;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, b); o.frequency.exponentialRampToValueAtTime(f0 * (yukari ? 1.24 : 0.74), b + (yukari ? 0.32 : 0.7));
      f.type = 'bandpass'; f.frequency.value = yukari ? 950 : 640; f.Q.value = 1.1;
      g.gain.setValueAtTime(0.0001, b); g.gain.linearRampToValueAtTime(tepe * 0.12, b + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, b + sure * 0.75);
      o.connect(f); f.connect(g); g.connect(this.ana); o.start(b); o.stop(b + sure * 0.8);
    }
  },
  alkis: function (t0, sure, yogun) { const n = Math.round(sure * 34); for (let i = 0; i < n; i++) { const p = Math.random(), tt = t0 + p * sure; this.gurultu(tt, 0.05 + Math.random() * 0.04, 1000 + Math.random() * 1700, 1.4, yogun * (0.3 + Math.random() * 0.5) * (1 - p * 0.7), 0.004); } },
  muzik: function (ad, t0) {
    const c = this.hazir('muzik:' + ad); if (!c) return; let t = t0 || c.currentTime + 0.03; const self = this;
    ({ giris: [[392, 0.14], [523, 0.14], [659, 0.14], [784, 0.28], [659, 0.14], [784, 0.46]],
      gol: [[523, 0.11], [659, 0.11], [784, 0.11], [1047, 0.3], [784, 0.11], [1047, 0.5]],
      iyi: [[523, 0.14], [523, 0.14], [659, 0.14], [784, 0.28], [880, 0.14], [784, 0.14], [1047, 0.6]],
      orta: [[523, 0.18], [587, 0.18], [659, 0.36], [523, 0.5]],
      az: [[392, 0.2], [349, 0.2], [330, 0.5]] })[ad].forEach(function (n) { self.nota(t, n[0], n[1] * 1.6, 0.17, 'triangle'); self.nota(t, n[0] * 2, n[1] * 1.1, 0.045, 'square'); self.nota(t, n[0] / 2, n[1] * 1.6, 0.09, 'sine'); t += n[1]; });
  },
  gol: function () { const c = this.hazir('gol'); if (!c) return; const t = c.currentTime + 0.02; this.kalabalik(t, 3.3, 0.5, true); this.alkis(t + 0.5, 2.5, 0.34); this.muzik('gol', t + 0.2); },
  kurtaris: function () { const c = this.hazir('kurtaris'); if (!c) return; const t = c.currentTime + 0.02; this.kalabalik(t, 1.7, 0.34, true); this.alkis(t + 0.3, 1.8, 0.32); },
  ah: function () { const c = this.hazir('ah'); if (!c) return; this.kalabalik(c.currentTime + 0.02, 1.2, 0.3, false); },
  direk: function () { const c = this.hazir('direk'); if (!c) return; const t = c.currentTime + 0.005; this.nota(t, 820, 0.5, 0.35, 'sine'); this.nota(t, 1640, 0.3, 0.14, 'sine'); this.kalabalik(t + 0.08, 1.2, 0.3, false); },
  /* tezahürat ritmi: dum · dum · dum-dum-dum (iki kez), davul ve el çırpma */
  tezahurat: function () { const c = this.hazir('tezahurat'); if (!c) return; const t = c.currentTime + 0.05, b = 0.25, self = this; [0, 2, 4, 5, 6, 8, 10, 12, 13, 14].forEach(function (i) { self.davul(t + i * b, 0.4); self.el(t + i * b, 0.3); self.el(t + i * b + 0.012, 0.2); }); },
  sus: function () { this.tribun(false); }
};

/* ------------------------------------------------ sahne ------------------------------------------------ */
const OY = { W: 1000, H: 640, x0: 260, x1: 740, y0: 96, y1: 336, K: 0.64, A: 0.8, tx: 470, ty: 612 };   // kale ağzı; kartal ve aslan ölçeği; topun durduğu yer
/* atlayış karelerinde öndeki elin yeri (kare koordinatı) ve karenin baktığı yan */
const OY_EL = { uzan: { x: 22, y: 118, yon: -1 }, ters: { x: 282, y: 80, yon: 1 }, uzan_alt: { x: 240, y: 58, yon: 1 } };
/* "Sen kurtar" görünümü: kamera kaleye yaklaşır (yalnız kale ve kartal görünür); geri sayım süresi (sn) ve kartalın yetişme yarıçapı */
const OY_YAKIN = { z: 1.6, x: 187.5, y: 36 }, OY_SAYIM = 3, OY_ERISIM = 82;
function oyBolge(y) { return y < 185 ? 'ust' : y < 268 ? 'orta' : 'alt'; }
function oySinir(v, a, b) { return Math.max(a, Math.min(b, v)); }
function oyHedef(x, y) { return { x: oySinir(x, OY.x0 + 20, OY.x1 - 20), y: oySinir(y, OY.y0 + 20, OY.y1 - 22) }; }

/* Bir figürün bütün kareleri üst üste durur; yalnız etkin kare görünür (kare değişirken titreme olmaz) */
function OyFig(grup, sinif) {
  const self = this; this.grup = grup; this.imgs = {}; this.aktif = null; this.ad = ''; this.k = null;
  this.kap = document.createElement('div'); this.kap.className = 'oy-kat ' + sinif;
  Object.keys(OYUN_VERI[grup]).forEach(function (ad) { const i = document.createElement('img'); i.src = OYUN_VERI[grup][ad].u; i.alt = ''; i.className = 'oy-fig'; i.draggable = false; i.style.display = 'none'; self.kap.appendChild(i); self.imgs[ad] = i; });
}
/* kareyi, içindeki (bx, by) noktası sahnede (X, Y) noktasına gelecek biçimde koyar */
OyFig.prototype.koy = function (ad, X, Y, olcek, ayna, bx, by) {
  const f = OYUN_VERI[this.grup][ad], i = this.imgs[ad]; if (this.aktif && this.aktif !== i) this.aktif.style.display = 'none';
  this.aktif = i; this.ad = ad; this.k = { f: f, olcek: olcek, ayna: !!ayna, bx: bx, by: by };
  i.style.width = f.w * olcek + 'px'; i.style.height = f.h * olcek + 'px'; i.style.transform = ayna ? 'scaleX(-1)' : ''; i.style.display = 'block'; this.tasi(X, Y);
};
OyFig.prototype.tasi = function (X, Y) { const k = this.k; this.aktif.style.left = (X - (k.ayna ? k.f.w - k.bx : k.bx) * k.olcek) + 'px'; this.aktif.style.top = (Y - k.by * k.olcek) + 'px'; k.X = X; k.Y = Y; };

function oyZemin() {
  let s = '<svg class="oy-zemin" viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true"><defs>' +
    '<linearGradient id="oyg-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#d6efff"/></linearGradient>' +
    '<linearGradient id="oyg-cim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46b660"/><stop offset="1" stop-color="#2a8a45"/></linearGradient>' +
    '<pattern id="oyp-ag" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 .8H20M.8 0V20" stroke="#fff" stroke-width="1.6" opacity=".75"/></pattern></defs>' +
    '<rect width="1000" height="90" fill="url(#oyg-gok)"/><path d="M-10 262V58Q500 -6 1010 58V262Z" fill="#27407f"/><g id="oy-tribun">';
  const renk = ['#F4473F', '#FFC61A', '#ffffff', '#22B573', '#9fd0ff', '#FF8A1F', '#f6c9a4', '#8E5BEA']; let tohum = 7;
  const rs = function () { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
  for (let y = 62; y < 240; y += 17) for (let x = 8 + (y % 34 ? 9 : 0); x < 1000; x += 18) { const yy = y - (1 - Math.pow((x - 500) / 500, 2)) * 34 + rs() * 3; if (yy < 28) continue; s += '<circle cx="' + (x + rs() * 4).toFixed(0) + '" cy="' + yy.toFixed(0) + '" r="6" fill="' + renk[Math.floor(rs() * renk.length)] + '"/>'; }
  s += '</g><rect y="236" width="1000" height="50" fill="#16264f"/>';
  [['#F4473F', 'AFERİN!'], ['#2F7BFF', 'BİLGİ ATÖLYESİ'], ['#22B573', 'OKU · DÜŞÜN · OYNA'], ['#8E5BEA', 'BİLGİ ATÖLYESİ'], ['#FF8A1F', 'HAYDİ!']].forEach(function (p, i) { s += '<rect x="' + (i * 200 + 4) + '" y="241" width="192" height="40" rx="6" fill="' + p[0] + '"/><text x="' + (i * 200 + 100) + '" y="268" font-size="19" fill="#fff" text-anchor="middle">' + p[1] + '</text>'; });
  s += '<rect y="286" width="1000" height="354" fill="url(#oyg-cim)"/>';
  [[286, 24], [336, 40], [420, 62], [548, 92]].forEach(function (b) { s += '<rect y="' + b[0] + '" width="1000" height="' + b[1] + '" fill="#fff" opacity=".07"/>'; });
  s += '<path d="M0 338H1000" stroke="#fff" stroke-width="5" opacity=".9"/><path d="M168 338L92 500H908L832 338" fill="none" stroke="#fff" stroke-width="5" opacity=".85" stroke-linejoin="round"/>' +
    '<ellipse cx="' + OY.tx + '" cy="' + (OY.ty + 1) + '" rx="9" ry="3.5" fill="#fff" opacity=".75"/>' +
    /* kale: ağ, yan derinlik, direkler */
    '<g id="oy-ag"><path d="M260 96L286 120V318L260 336ZM740 96L714 120V318L740 336Z" fill="#17306b" opacity=".28"/><rect x="260" y="96" width="480" height="240" fill="#17306b" opacity=".2"/><rect x="260" y="96" width="480" height="240" fill="url(#oyp-ag)"/></g>' +
    '<path d="M254 340V90H746V340" fill="none" stroke="#dfe6f3" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M252 338V88H744" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return s;
}

const Oyun = {
  kurulu: false, st: null, el: {}, hiz: 1, yakin: false, olcek: 1, zamanlar: [], animlar: [], geri: null,
  zar: function () { return Math.random(); },
  bekle: function (ms, fn) { const self = this, id = setTimeout(function () { self.zamanlar = self.zamanlar.filter(function (x) { return x !== id; }); fn(); }, ms / this.hiz); this.zamanlar.push(id); return id; },
  /* p: 0→1 ilerleme; adim(p) her karede çağrılır */
  tw: function (sure, adim, bitti) {
    const self = this, a = { dur: false }, t0 = performance.now(), s = sure / this.hiz; this.animlar.push(a);
    const kare = function (z) { if (a.dur) return; const p = Math.min(1, (z - t0) / s); adim(p); if (p < 1) requestAnimationFrame(kare); else { self.animlar = self.animlar.filter(function (x) { return x !== a; }); if (bitti) bitti(); } };
    requestAnimationFrame(kare); return a;
  },
  temizle: function () { this.zamanlar.forEach(clearTimeout); this.zamanlar = []; this.animlar.forEach(function (a) { a.dur = true; }); this.animlar = []; if (this.el.sahne) { hepsi('#oy-sahne .oy-dalga').forEach(function (d) { d.parentNode.removeChild(d); }); this.el.sahne.classList.remove('sevinc'); this.aslan.kap.classList.remove('zipla'); } },

  kur: function () {
    if (this.kurulu) return; this.kurulu = true; const self = this, sahne = $('#oy-sahne');
    sahne.innerHTML = oyZemin() + '<div class="oy-alan" id="oy-alan" hidden></div><div class="oy-nisan" id="oy-nisan" hidden><i></i></div><div class="oy-iz" id="oy-iz" hidden></div><div class="oy-sayac" id="oy-sayac" hidden></div>';
    this.kartal = new OyFig('kartal', 'oy-kartal'); this.aslan = new OyFig('aslan', 'oy-aslan');
    const top = this.el.top = document.createElement('img'); top.src = OYUN_VERI.top.u; top.alt = ''; top.className = 'oy-fig oy-top'; top.draggable = false; top.style.display = 'none';
    const golge = this.el.golge = document.createElement('div'); golge.className = 'oy-golge';
    sahne.appendChild(this.kartal.kap); sahne.appendChild(top); sahne.appendChild(golge); sahne.appendChild(this.aslan.kap);
    const pankart = this.el.pankart = document.createElement('div'); pankart.className = 'oy-pankart'; pankart.hidden = true; sahne.appendChild(pankart);
    const dok = this.el.dok = document.createElement('div'); dok.className = 'oy-dok'; dok.id = 'oy-dok'; sahne.appendChild(dok);
    const pano = this.el.pano = document.createElement('div'); pano.className = 'oy-pano'; pano.id = 'oy-pano'; pano.hidden = true; sahne.appendChild(pano);
    this.el.nisan = $('#oy-nisan'); this.el.iz = $('#oy-iz'); this.el.alan = $('#oy-alan'); this.el.sayac = $('#oy-sayac'); this.el.sahne = sahne; this.el.ag = $('#oy-ag');
    /* nişan alma ve dokunma: fare kalenin üstünde gezerken (ya da parmak basılıyken) nişangâh onu izler; bırakınca / tıklayınca şut */
    const yer = function (e) { const r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * OY.W, y: (e.clientY - r.top) / r.height * OY.H }; };
    const nisanCiz = function (h, sabit) { const n = self.el.nisan; n.style.left = h.x + 'px'; n.style.top = h.y + 'px'; n.hidden = false; n.classList.toggle('sabit', !!sabit); };
    /* "Sen at": nişangâh fareyi / parmağı izler. "Sen kurtar": geri sayım sürerken fare gezerken nişangâh görünür; tıklayınca / dokununca (ya da basılı sürükleyince) işaret oraya konur */
    const nisanKoy = function (e) {
      const s = self.st; if (!s) return null;
      if (s.kip === 'kurtar') {
        if (s.asama !== 'isaret') return null;
        const h = oyHedef(yer(e).x, yer(e).y);
        if (e.type === 'pointerdown' || (e.type === 'pointermove' && (e.buttons & 1))) self.isaretKoy(h); else if (!s.isaret && e.pointerType === 'mouse') nisanCiz(h, false);
        return h;
      }
      if (s.kip !== 'at' || s.asama !== 'nisan') { self.el.nisan.hidden = true; return null; }
      const h = oyHedef(yer(e).x, yer(e).y); nisanCiz(h, false); return h;
    };
    this.nisanCiz = nisanCiz;
    dok.addEventListener('pointermove', nisanKoy); dok.addEventListener('pointerenter', nisanKoy);
    dok.addEventListener('pointerdown', function (e) { nisanKoy(e); const s = self.st; if (s && s.kip === 'kurtar' && s.asama !== 'isaret') self.kurtarDokun(); if (e.pointerType !== 'mouse' && dok.setPointerCapture) { try { dok.setPointerCapture(e.pointerId); } catch (x) { /* yoksay */ } } });
    dok.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !self.el.nisan.classList.contains('sabit')) self.el.nisan.hidden = true; });
    dok.addEventListener('pointerup', function (e) { const s = self.st; if (s && s.kip === 'at' && s.asama === 'nisan') { const p = yer(e); if (p.x > 200 && p.x < 800 && p.y > 40 && p.y < 400) self.sutCek(oyHedef(p.x, p.y)); } });
    pano.addEventListener('click', function (e) { const b = e.target.closest('[data-oy]'); if (!b) return; const is = b.dataset.oy; if (is === 'at' || is === 'kurtar') self.elBasla(is); else if (is === 'sonraki') self.secim(); else if (is === 'cik') self.kapat(); });
    $('#oy-geri').addEventListener('click', function () { self.kapat(); });
    $('#oy-ses').addEventListener('click', function () { OyunSes.sessiz = !OyunSes.sessiz; if (OyunSes.sessiz) OyunSes.sus(); else OyunSes.tribun(true); self.sesDugme(); });
    window.addEventListener('resize', function () { if (st.gorunum === 'oyun') self.olcekle(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) OyunSes.sus(); else if (st.gorunum === 'oyun') OyunSes.tribun(true); });
  },
  sesDugme: function () { const b = $('#oy-ses'), acik = OyunSes.acikMi(); b.setAttribute('aria-pressed', String(acik)); b.textContent = acik ? 'Ses açık' : 'Ses kapalı'; b.disabled = !Ayar.oyun().ses; },
  olcekle: function () {
    const c = $('#oy-cerceve'), kap = $('#v-oyun .oyun-kap'), ust = $('#v-oyun .oyun-ust'), alt = $('#oy-alt');
    const gen = kap.clientWidth - 20, yuk = window.innerHeight - ust.offsetHeight - alt.offsetHeight - 44, s = Math.max(0.2, Math.min(gen / OY.W, yuk / OY.H));
    c.style.width = OY.W * s + 'px'; c.style.height = OY.H * s + 'px'; this.olcek = s; this.kamera(this.yakin, 0);
  },
  /* kamera: uzak = bütün saha; yakın = kale ağzı ekranı doldurur (aslan görüntünün dışında kalır) */
  kamera: function (yakin, sure) {
    const sah = this.el.sahne, o = this.olcek || 1; if (this.yakin && !yakin) this.el.pankart.hidden = true;
    this.yakin = !!yakin; sah.style.transition = sure ? 'transform ' + Math.round(sure / this.hiz) + 'ms cubic-bezier(.4,0,.2,1)' : 'none';
    sah.style.transform = yakin ? 'scale(' + o * OY_YAKIN.z + ') translate(' + (-OY_YAKIN.x) + 'px,' + (-OY_YAKIN.y) + 'px)' : 'scale(' + o + ')';
    sah.classList.toggle('yakin', !!yakin);
  },

  /* ---- figür yardımcıları ---- */
  aslanKoy: function (ad) { const f = OYUN_VERI.aslan[ad]; this.aslan.koy(ad, OY.tx, OY.ty, OY.A, false, f.ox, f.oy); },
  /* kartal, çizimdeki gibi kale ağzının orta-yer noktasına göre yerleşir (dx: yana kaydırma) */
  kartalDogal: function (ad, dx) { const f = OYUN_VERI.kartal[ad]; this.kartal.koy(ad, 500 + (dx || 0), OY.y1, OY.K, false, 201 - f.kx, 231 - f.ky); },
  topKoy: function (x, y, olcek, aci) { const t = this.el.top, w = OYUN_VERI.top.w * olcek, h = OYUN_VERI.top.h * olcek; t.style.width = w + 'px'; t.style.height = h + 'px'; t.style.left = (x - w / 2) + 'px'; t.style.top = (y - h / 2) + 'px'; t.style.transform = 'rotate(' + (aci || 0) + 'deg)'; t.style.display = 'block'; this.topYer = { x: x, y: y, o: olcek, a: aci || 0 }; },
  pankart: function (yazi, tur) { const p = this.el.pankart; p.textContent = yazi; p.className = 'oy-pankart ' + tur; p.hidden = false; const self = this; this.bekle(1700, function () { self.el.pankart.hidden = true; }); },
  ipucu: function (h) { $('#oy-alt').innerHTML = h; },
  skorCiz: function () {
    const s = this.st, gol = s.sonuc.filter(function (x) { return x === 'gol'; }).length, kurt = s.sonuc.filter(function (x) { return x === 'kurtaris'; }).length;
    let n = ''; for (let i = 0; i < OYUN_ATIS; i++) { const r = s.sonuc[i]; n += '<i class="' + (r === 'gol' ? 'g' : r ? 'k' : '') + (i === s.sonuc.length && s.asama !== 'secim' && s.asama !== 'bitti' ? ' s' : '') + '"></i>'; }
    $('#oy-skor').innerHTML = '<b>' + (s.deneme ? 'Deneme' : s.elNo + '. el') + '</b><span class="oy-nokta" aria-label="' + s.sonuc.length + ' / ' + OYUN_ATIS + ' atış">' + n + '</span><span class="oy-tabela"><em' + (s.kip === 'at' ? ' class="ben"' : '') + '>Aslan ' + gol + '</em><em' + (s.kip === 'kurtar' ? ' class="ben"' : '') + '>Kartal ' + kurt + '</em></span>';
  },

  /* ---- açılış, el seçimi ---- */
  ac: function (o) {
    o = o || {}; this.kur(); this.temizle(); this.geri = o.geri || null;
    const hak = o.deneme ? 1 : Odul.durum().hak.pen;
    this.st = { deneme: !!o.deneme, kalan: hak, elNo: 0, kip: '', asama: 'secim', sonuc: [], hedef: null };
    goster('oyun'); this.sesDugme(); this.ipucu(''); this.olcekle();
    this.sahneSifirla(); OyunSes.tribun(true); OyunSes.muzik('giris');
    if (hak > 0) this.secim(); else this.panoGoster('<h2>Penaltı oyunu kilitli</h2><p>Bir testte ' + Odul.esikYazi('pen') + ', ' + Ayar.oyun().pen.hak + ' el penaltı oyunu kazan!</p><div class="orta"><button class="btn primary" data-oy="cik">Geri dön</button></div>');
  },
  kapat: function () { this.temizle(); OyunSes.sus(); this.st = null; this.el.pano.hidden = true; if (this.geri) this.geri(); else { anaCiz(); goster('ana'); } },
  sahneSifirla: function () { this.el.top.style.display = 'none'; this.el.nisan.hidden = true; this.el.nisan.classList.remove('sabit'); this.el.iz.hidden = true; this.el.alan.hidden = true; this.el.sayac.hidden = true; if (this.yakin) this.kamera(false, 0); this.el.pankart.hidden = true; this.el.golge.style.opacity = 0; this.kartal.kap.classList.remove('sal'); this.el.top.style.zIndex = ''; this.kartalDogal('hazir'); this.aslanKoy('hazir'); },
  panoGoster: function (h) { this.el.pano.innerHTML = '<div class="oy-pano-ic">' + h + '</div>'; this.el.pano.hidden = false; },
  secim: function () {
    const s = this.st; if (s.kalan <= 0) { this.kapat(); return; }
    s.asama = 'secim'; s.sonuc = []; s.kip = ''; this.sahneSifirla(); this.ipucu('');
    $('#oy-skor').innerHTML = '<b>Penaltı oyunu</b><span>' + (s.deneme ? 'Deneme oyunu' : s.kalan + ' el hakkın var · her elde ' + OYUN_ATIS + ' penaltı') + '</span>';
    this.panoGoster('<h2>' + (s.deneme ? 'Deneme oyunu' : (s.elNo + 1) + '. el') + ': hangisini oynamak istersin?</h2><div class="oy-secenek">' +
      '<button data-oy="at"><img alt="" src="' + OYUN_VERI.aslan.geril.u + '"><b>Sen at</b><span>Aslan olursun. Nişan al, şutunu çek!</span></button>' +
      '<button data-oy="kurtar"><img alt="" src="' + OYUN_VERI.kartal.kurtar_orta.u + '"><b>Sen kurtar</b><span>Kartal olursun. Atlayacağın yeri işaretle, kaleyi koru!</span></button></div>');
  },
  elBasla: function (kip) {
    const s = this.st; if (!s || s.asama !== 'secim') return;
    if (!s.deneme && !Odul.harca('pen')) { this.kapat(); return; }
    s.kalan--; s.elNo++; s.kip = kip; s.sonuc = []; this.el.pano.hidden = true; OyunSes.tezahurat(); this.yeniAtis();
  },

  /* ---- bir atışın akışı ---- */
  yeniAtis: function () {
    const s = this.st, self = this; s.asama = 'hazirlik'; s.hedef = null; s.isaret = null; this.sahneSifirla(); this.aslanKoy('yerlestir'); this.skorCiz();
    this.el.sahne.classList.toggle('nisanli', s.kip === 'at');
    this.ipucu(s.kip === 'at' ? '<p><b>Nişan al:</b> kalede topu göndermek istediğin yere dokun. Aslan oraya vursun!</p>' : '<p><b>Hazır ol!</b> Geri sayım bitmeden, kartalın atlayacağı yeri kalede işaretle.</p>');
    this.bekle(650, function () {
      self.aslanKoy('hazir');
      if (s.kip === 'at') { s.asama = 'nisan'; self.kartal.kap.classList.add('sal'); }
      else self.isaretBasla();
    });
  },
  /* "Sen at": öğrenci kalede bir noktaya dokundu */
  sutCek: function (h) {
    const s = this.st, self = this; if (s.asama !== 'nisan') return; s.asama = 'kosu'; s.hedef = h; this.el.nisan.style.left = h.x + 'px'; this.el.nisan.style.top = h.y + 'px'; this.el.nisan.hidden = false; this.el.nisan.classList.add('sabit');
    this.kartal.kap.classList.remove('sal');
    /* sonuç: direğe yakın şut direkten dönebilir; kalecinin kurtarma olasılığı merkeze yakın şutlarda yüksek, köşelerde düşüktür */
    const kenar = Math.min(h.x - OY.x0, OY.x1 - h.x, h.y - OY.y0), dx = Math.abs(h.x - 500) / 240, dy = (OY.y1 - h.y) / 240, uzak = Math.min(1, Math.sqrt(dx * dx + 0.3 * dy * dy) * 1.05);
    let sonuc = 'gol'; if (kenar < 27 && this.zar() < 0.4) sonuc = 'direk'; else if (this.zar() < oySinir(0.66 - 0.52 * uzak, 0.14, 0.66)) sonuc = 'kurtaris';
    const yan = h.x >= 500 ? 1 : -1; let dal;
    if (sonuc === 'kurtaris') dal = { x: h.x, y: h.y };
    else if (this.zar() < 0.6) dal = { x: h.x - yan * (62 + this.zar() * 30), y: h.y + 10 };            // doğru yana atladı ama yetişemedi
    else dal = { x: oySinir(1000 - h.x + (this.zar() - 0.5) * 60, OY.x0 + 30, OY.x1 - 30), y: h.y };          // ters yana atladı
    if (Math.abs(dal.x - 500) < 40) dal.x = 500 - yan * 110;
    OyunSes.duduk();
    this.bekle(520, function () { self.vurusDizisi(h, 640, function (T) { self.bekle(T * 0.3, function () { self.kartalDal(dal.x, dal.y, T * 0.66); }); }, function () { self.varis(h, sonuc); }); });
  },
  /* "Sen kurtar": kamera kaleye yaklaşır, geri sayım başlar. Öğrenci bu sürede kartalın atlayacağı yeri nişangâhla işaretler (değiştirebilir).
     Sayım bitince aslan vurur; top, işaretin OY_ERISIM yakınına gelirse kurtarış olur. Hiç işaretlemezse kartal ortada bekler. */
  isaretBasla: function () {
    const s = this.st, self = this; s.asama = 'isaret'; s.isaret = null; this.el.sahne.classList.add('nisanli'); this.kamera(true, 450);
    let n = OY_SAYIM;
    const say = function () {
      if (self.st !== s || s.asama !== 'isaret') return;
      if (n <= 0) { self.el.sayac.hidden = true; self.aslanSut(); return; }
      const e = self.el.sayac; e.textContent = n; e.hidden = false; e.classList.remove('vur'); void e.offsetWidth; e.classList.add('vur');
      if (OyunSes.kisa) OyunSes.kisa('sayim', [[n === 1 ? 784 : 587, 0.09, 0.16]]);
      n--; self.bekle(1000, say);
    };
    this.bekle(450, say);
  },
  isaretKoy: function (h) {
    const s = this.st; if (!s || s.kip !== 'kurtar' || s.asama !== 'isaret') return;
    const ilk = !s.isaret; s.isaret = h; this.nisanCiz(h, true);
    const a = this.el.alan; a.style.left = h.x + 'px'; a.style.top = h.y + 'px'; a.hidden = false;
    if (ilk) { this.ipucu('<p><b>İşaretlendi!</b> Süre bitene kadar yerini değiştirebilirsin. Halkanın içi kartalın yetişeceği alandır.</p>'); if (OyunSes.kisa) OyunSes.kisa('isaret', [[660, 0.05, 0.16], [880, 0.07, 0.16]]); }
  },
  aslanSut: function () {
    const s = this.st, self = this; if (s.asama !== 'isaret') return; s.asama = 'kosu'; this.el.sahne.classList.remove('nisanli');
    const orta = this.zar() < 0.12, yan = this.zar() < 0.5 ? -1 : 1, T = 700;
    const h = orta ? oyHedef(500 + (this.zar() - 0.5) * 110, 160 + this.zar() * 130) : oyHedef(500 + yan * (95 + this.zar() * 125), 122 + this.zar() * 190);
    const m = s.isaret || { x: 500, y: 225 }, bekliyor = !s.isaret || (Math.abs(m.x - 500) < 46 && m.y > 236);
    s.hedef = h; if (!s.isaret) this.el.nisan.hidden = true;
    this.ipucu(s.isaret ? '<p><b>Süre bitti!</b> Aslan vuruyor; kartal işaretlediğin yere atlıyor.</p>' : '<p><b>Süre bitti!</b> Yer işaretlemedin; kartal ortada bekliyor.</p>');
    OyunSes.duduk();
    this.bekle(520, function () {
      self.vurusDizisi(h, T, function () { s.asama = 'ucus'; if (!bekliyor) self.bekle(T * 0.3, function () { self.kartalDal(m.x, m.y, T * 0.66); }); },
        function () { self.varis(h, Math.hypot(m.x - h.x, m.y - h.y) <= OY_ERISIM ? 'kurtaris' : 'gol'); });
    });
  },
  /* sayım dışında kaleye dokunulursa kısa bir hatırlatma */
  kurtarDokun: function () {
    const s = this.st; if (!s || s.kip !== 'kurtar') return;
    if (s.asama === 'hazirlik') this.ipucu('<p><b>Biraz bekle!</b> Geri sayım başlayınca kartalın atlayacağı yeri işaretle.</p>');
  },
  /* aslanın koşusu ve vuruşu; top T sürede hedefe uçar. basla(T): top ayaktan çıktığı an; bitti(): top hedefe vardı */
  vurusDizisi: function (h, T, basla, bitti) {
    const self = this; this.aslanKoy('kos');
    this.bekle(140, function () { self.aslanKoy('geril'); });
    this.bekle(290, function () { self.aslanKoy('vur'); OyunSes.vurus(); });
    this.bekle(370, function () {
      self.aslanKoy('savur'); basla(T);
      const x0 = OY.tx, y0 = OY.ty - 34 * OY.A, donus = (h.x < 500 ? -1 : 1) * (400 + Math.random() * 200);
      self.el.top.style.zIndex = '';
      self.tw(T, function (p) { const e = 1 - Math.pow(1 - p, 1.55); self.topKoy(x0 + (h.x - x0) * e, y0 + (h.y - y0) * e - Math.sin(Math.PI * p) * 46, OY.A + (OY.K - OY.A) * e, donus * p); }, bitti);
    });
    this.bekle(560, function () { self.aslanKoy('savur2'); });
    this.bekle(860, function () { if (self.aslan.ad === 'savur2') self.aslanKoy('izle'); });
  },
  /* kartal, öndeki eli (x, y) noktasına varacak biçimde atlar */
  kartalDal: function (x, y, sure) {
    const yan = x >= 500 ? 1 : -1, b = oyBolge(y), ad = b === 'ust' ? 'ters' : b === 'orta' ? 'uzan' : 'uzan_alt', e = OY_EL[ad], f = OYUN_VERI.kartal[ad], kartal = this.kartal;
    const y1 = Math.min(y, 366 - (f.h - e.y) * OY.K), bx = 500 + yan * 34, by = 272;
    kartal.koy(ad, bx, by, OY.K, e.yon !== yan, e.x, e.y);
    this.tw(sure, function (p) { const q = 1 - Math.pow(1 - p, 2.2); kartal.tasi(bx + (x - bx) * q, by + (y1 - by) * q); });
  },
  /* top hedefe vardı */
  varis: function (h, sonuc) {
    const s = this.st, self = this, yan = h.x >= 500 ? 1 : -1, uz = Math.abs(h.x - 500), b = oyBolge(h.y), K = OYUN_VERI.kartal; s.asama = 'sonuc'; this.el.nisan.hidden = true; this.el.nisan.classList.remove('sabit'); this.el.iz.hidden = true; this.el.alan.hidden = true;
    if (this.yakin) this.bekle(1250, function () { self.kamera(false, 450); });
    const top0 = this.topYer;
    if (sonuc === 'kurtaris') {
      /* kurtarış karesi: içindeki top hedefe gelecek biçimde yerleşir; oyunun topu gizlenir */
      if (b === 'ust' && uz < 70) {
        const f = K.yumruk; this.kartal.koy('yumruk', h.x, h.y, OY.K, false, f.tx, f.ty + 34);                      // yumrukla çelme: top direğin üstünden dışarı gider
        this.tw(520, function (p) { self.topKoy(top0.x + yan * 70 * p, top0.y - 190 * p, top0.o * (1 - 0.25 * p), top0.a + 300 * p); }, function () { self.el.top.style.display = 'none'; });
      } else if (b === 'alt' && uz < 60) { const f = K.tut; this.kartal.koy('tut', h.x, 290, OY.K, false, f.tx, f.ty); this.el.top.style.display = 'none'; }
      else {
        const ad = b === 'ust' ? 'kurtar_ust' : b === 'orta' ? 'kurtar_orta' : uz < 150 ? 'ayak' : 'kurtar_alt', f = K[ad], ayna = ad === 'kurtar_alt' ? yan > 0 : yan < 0;
        this.kartal.koy(ad, h.x, Math.min(h.y, 366 - (f.h - f.ty) * OY.K), OY.K, ayna, f.tx, f.ty); this.el.top.style.display = 'none';
      }
      OyunSes.kurtaris(); this.pankart(s.kip === 'kurtar' ? 'KURTARDIN!' : 'Kartal kurtardı!', s.kip === 'kurtar' ? 'iyi' : 'kotu');
      this.bekle(950, function () { if (self.kartal.ad !== 'tut') self.kartalDogal('tut'); self.el.top.style.display = 'none'; });
    } else if (sonuc === 'direk') {
      /* top direğe ya da üst direğe çarpıp sahaya döner */
      const d = Math.min(h.x - OY.x0, OY.x1 - h.x) < h.y - OY.y0 ? { x: h.x < 500 ? OY.x0 - 6 : OY.x1 + 6, y: h.y } : { x: h.x, y: OY.y0 - 6 };
      this.topKoy(d.x, d.y, top0.o, top0.a); OyunSes.direk(); this.pankart('DİREK!', 'orta');
      this.tw(620, function (p) { const q = 1 - Math.pow(1 - p, 2); self.topKoy(d.x + (500 - d.x) * 0.35 * q, d.y + (470 - d.y) * q - Math.sin(Math.PI * p) * 40, top0.o + (0.74 - top0.o) * q, top0.a - 240 * p); });
      this.bekle(700, function () { self.kartalDogal('hazir'); });
    } else {
      /* gol: top ağa girer, ağ dalgalanır, top yere düşer */
      this.el.top.style.zIndex = 1; this.el.sahne.classList.add('sevinc');
      const dalga = document.createElement('div'); dalga.className = 'oy-dalga'; dalga.style.left = h.x + 'px'; dalga.style.top = h.y + 'px'; this.el.sahne.appendChild(dalga); this.bekle(700, function () { if (dalga.parentNode) dalga.parentNode.removeChild(dalga); });
      this.tw(170, function (p) { self.topKoy(top0.x + yan * 5 * p, top0.y - 4 * p, top0.o * (1 - 0.1 * p), top0.a + 40 * p); }, function () {
        const t1 = self.topYer; self.tw(520, function (p) { const q = p * p; self.topKoy(t1.x, t1.y + (OY.y1 - 16 - t1.y) * q, t1.o, t1.a + 60 * p); });
      });
      if (s.kip === 'at') { OyunSes.gol(); this.pankart('GOOOL!', 'iyi'); } else { OyunSes.ah(); this.pankart('Gol oldu!', 'kotu'); }
      this.bekle(140, function () { self.aslanKoy(['sevin1', 'sevin2', 'sevin3', 'sevin4'][Math.floor(Math.random() * 4)]); self.aslan.kap.classList.add('zipla'); });
      this.bekle(820, function () { self.kartalDogal(['uzgun_otur', 'uzgun_diz', 'uzgun_yat', 'uzgun_bak'][Math.floor(Math.random() * 4)]); });
      this.bekle(1500, function () { self.el.sahne.classList.remove('sevinc'); });
    }
    s.sonuc.push(sonuc); this.skorCiz();
    this.bekle(2500, function () { self.aslan.kap.classList.remove('zipla'); if (s.sonuc.length >= OYUN_ATIS) self.elBitir(); else { if (s.sonuc.length === 2 || s.sonuc.length === 4) OyunSes.tezahurat(); self.yeniAtis(); } });
  },
  elBitir: function () {
    const s = this.st, gol = s.sonuc.filter(function (x) { return x === 'gol'; }).length, kurt = s.sonuc.filter(function (x) { return x === 'kurtaris'; }).length, puan = s.kip === 'at' ? gol : kurt;
    s.asama = 'bitti'; this.skorCiz(); this.ipucu(''); this.el.sahne.classList.remove('nisanli');
    if (!s.deneme) Odul.ist('pen', { gol: s.kip === 'at' ? gol : 0, kurt: s.kip === 'kurtar' ? kurt : 0 });
    const yz = puan >= 4 ? 3 : puan >= 2 ? 2 : puan >= 1 ? 1 : 0, soz = yz === 3 ? 'Harikasın!' : yz === 2 ? 'Güzel oyun!' : yz === 1 ? 'Fena değil, bir dahaki sefere daha iyi olacak.' : 'Bu sefer olmadı; yine denersin.';
    OyunSes.muzik(yz === 3 ? 'iyi' : yz >= 1 ? 'orta' : 'az'); if (yz === 3) OyunSes.alkis(OyunSes.ctx ? OyunSes.ctx.currentTime + 0.2 : 0, 2, 0.3);
    this.aslanKoy(s.kip === 'at' && yz >= 2 ? 'sevin4' : 'hazir'); this.kartalDogal(s.kip === 'kurtar' && yz >= 2 ? 'tut' : 'hazir');
    this.panoGoster('<h2>' + (s.deneme ? 'Deneme oyunu' : s.elNo + '. el') + ' bitti</h2><div class="yildiz oy-yildiz">' + yildizHtml(yz) + '</div><p class="oy-sonuc"><b>' + (s.kip === 'at' ? OYUN_ATIS + ' penaltıdan ' + gol + ' gol attın' : OYUN_ATIS + ' şuttan ' + kurt + ' tanesini kurtardın') + '.</b> ' + soz + '</p>' +
      '<div class="orta">' + (s.kalan > 0 ? '<button class="btn go" data-oy="sonraki">Sonraki el (' + s.kalan + ' el kaldı)</button>' : '') + '<button class="btn' + (s.kalan > 0 ? '' : ' primary') + '" data-oy="cik">' + (s.kalan > 0 ? 'Sonra oynarım' : 'Oyunu bitir') + '</button></div>' +
      (s.kalan > 0 || s.deneme ? '' : '<p class="small">Yeni oyun için bir testte ' + Odul.esikYazi('pen') + '.</p>'));
  }
};
