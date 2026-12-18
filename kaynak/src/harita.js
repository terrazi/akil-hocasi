/* ===== TÜRKİYE HARİTASI OYUNLARI =====
   Beş bölüm: İl bulma, Nehir bulma, Ova bulma, Dağ bulma ve Keşif (serbest gezinme).
   Harita 81 ilin gerçek sınırlarından çizilir (turkey-map-react verisi, MIT).
   Nehirler illerin merkezlerinden geçen yumuşak eğrilerle, dağ/ova/göller ile merkezine göre yerleştirilir.
   Bölümün anlatıcısını yönetici kendi panelinden seçer (Ayar.kar('hrt')). */

const HR_BOLGE = {
  marmara: { ad: 'Marmara', r: '#BFD9F2', k: '#2E6DA4' },
  ege: { ad: 'Ege', r: '#CDE8C8', k: '#3F7D36' },
  akdeniz: { ad: 'Akdeniz', r: '#FFD9B0', k: '#B4651A' },
  'ic-anadolu': { ad: 'İç Anadolu', r: '#F2E3B3', k: '#8A6D1F' },
  karadeniz: { ad: 'Karadeniz', r: '#C9E3E8', k: '#2B6F7D' },
  'dogu-anadolu': { ad: 'Doğu Anadolu', r: '#E2D4EC', k: '#6A4A8C' },
  'guneydogu-anadolu': { ad: 'Güneydoğu Anadolu', r: '#F6CFC9', k: '#A4453A' }
};
const HR_MOD = [
  { k: 'il', ad: 'İl Bulma', simge: '🏙️', soz: 'Haritada illeri bulalım mı?' },
  { k: 'nehir', ad: 'Nehir Bulma', simge: '🌊', soz: 'Irmaklarımızı tanıyalım.' },
  { k: 'dag', ad: 'Dağ Bulma', simge: '⛰️', soz: 'Dağlarımızın yerini öğrenelim.' },
  { k: 'ova', ad: 'Ova Bulma', simge: '🌾', soz: 'Verimli ovalarımızı bulalım.' },
  { k: 'kesif', ad: 'Keşif Modu', simge: '🧭', soz: 'Haritaya dokun, anlatayım.' }
];
/* yönetici ayarı: harita bölümleri açık mı */
Ayar.harita = function () { return this.al().harita || {}; };
Ayar.haritaYaz = function (k, v) { const o = this.al(); o.harita = o.harita || {}; o.harita[k] = v; this.yaz(o); };

const HrVeri = {
  h: null, ilHar: null,
  il: function () { if (!this.h) this.h = (typeof HARITA_VERI !== 'undefined' && HARITA_VERI) || { il: [] }; return this.h.il; },
  bul: function (id) {
    if (!this.ilHar) { this.ilHar = {}; const l = this.il(); for (let i = 0; i < l.length; i++) this.ilHar[l[i].id] = l[i]; }
    return this.ilHar[id] || null;
  },
  /* bir ilin merkezine göre kaydırılmış nokta */
  nokta: function (o) { const c = this.bul(o.il); return c ? [c.x + (o.dx || 0), c.y + (o.dy || 0)] : [0, 0]; },
  nehirYolu: function (n, sira) {
    const p = [], ax = ((sira % 5) - 2) * 2.6, ay = ((sira % 3) - 1) * 2.6;
    const ilk = this.bul(n.il[0]);
    if (n.k && ilk) p.push([ilk.x + n.k[0] + ax, ilk.y + n.k[1] + ay]);          // kaynak ucu
    for (let i = 0; i < n.il.length; i++) { const c = this.bul(n.il[i]); if (c) p.push([c.x + ax, c.y + ay]); }
    const son = this.bul(n.il[n.il.length - 1]);
    if (n.s && son) p.push([son.x + n.s[0] + ax, son.y + n.s[1] + ay]);          // denize döküldüğü ağız
    if (p.length === 1) { p.push([p[0][0] + 14, p[0][1] + 14]); }
    return czEgri(p, false, 1);
  }
};

/* ---- harita çizimi ---- */
function hrSvg() {
  const il = HrVeri.il();
  let s = '<svg id="hr-svg" viewBox="0 0 1050 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Türkiye haritası">' +
    '<defs><linearGradient id="hr-su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFEAF7"/><stop offset="1" stop-color="#A9D6EE"/></linearGradient>' +
    '<linearGradient id="hr-gol-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FC6E8"/><stop offset="1" stop-color="#3E9BC9"/></linearGradient>' +
    '<linearGradient id="hr-dag-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C7A55"/><stop offset="1" stop-color="#6B4F33"/></linearGradient>' +
    '<filter id="hr-golge" x="-8%" y="-8%" width="116%" height="116%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#1C3A52" flood-opacity="0.32"/></filter>' +
    '<filter id="hr-parla" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#FFC400" flood-opacity="0.95"/></filter></defs>' +
    '<rect class="hr-deniz" x="-200" y="-200" width="1600" height="1100" fill="url(#hr-su)"/>' +
    '<g id="hr-ulke" filter="url(#hr-golge)"><g id="hr-il">';
  for (let i = 0; i < il.length; i++) {
    const c = il[i], b = HR_BOLGE[c.b] || { r: '#ddd', k: '#999' };
    s += '<path class="hr-p" data-il="' + c.id + '" d="' + c.d + '" fill="' + b.r + '" stroke="#FFFFFF" stroke-width="1.1" stroke-linejoin="round"><title>' + esc(c.ad) + '</title></path>';
  }
  s += '</g></g><g id="hr-gol">';
  for (let i = 0; i < HR_GOL.length; i++) {
    const g = HR_GOL[i], p = HrVeri.nokta(g);
    s += '<g class="hr-g" data-gol="' + i + '"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + g.rx + '" ry="' + g.ry + '" fill="url(#hr-gol-r)" stroke="#2A7FA8" stroke-width="1"/>' +
      '<ellipse cx="' + (p[0] - g.rx * 0.25) + '" cy="' + (p[1] - g.ry * 0.3) + '" rx="' + g.rx * 0.45 + '" ry="' + g.ry * 0.3 + '" fill="#BFE6F6" opacity="0.5"/></g>';
  }
  s += '</g><g id="hr-nehir">';
  for (let i = 0; i < HR_NEHIR.length; i++) {
    const d = HrVeri.nehirYolu(HR_NEHIR[i], i);
    s += '<g class="hr-n" data-nehir="' + i + '"><path class="hr-n-tut" d="' + d + '" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round"/>' +
      '<path class="hr-n-alt" d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" opacity="0.65"/>' +
      '<path class="hr-n-ust" d="' + d + '" fill="none" stroke="#2E8BC0" stroke-width="2.6" stroke-linecap="round"/></g>';
  }
  s += '</g><g id="hr-isaret">';
  for (let i = 0; i < HR_OVA.length; i++) {
    const p = HrVeri.nokta(HR_OVA[i]);
    s += '<g class="hr-o" data-ova="' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')">' +
      '<circle class="hr-tut" r="15" fill="transparent"/>' +
      '<ellipse cx="0" cy="1" rx="11" ry="7" fill="#9BD168" stroke="#4E7D22" stroke-width="1.2"/>' +
      '<path d="M-6 2q3 -5 6 0t6 0" fill="none" stroke="#4E7D22" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M-2 -1v-4M2 -1v-5M0 -1v-6" stroke="#C9A227" stroke-width="1.3" stroke-linecap="round"/></g>';
  }
  for (let i = 0; i < HR_DAG.length; i++) {
    const p = HrVeri.nokta(HR_DAG[i]), y = HR_DAG[i].y, b = 9 + Math.min(7, (y - 1000) / 600);
    s += '<g class="hr-d" data-dag="' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')">' +
      '<circle class="hr-tut" r="15" fill="transparent"/>' +
      '<path d="M' + (-b) + ' 6 L0 ' + (-b - 2) + ' L' + b + ' 6 Z" fill="url(#hr-dag-r)" stroke="#4A361F" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M' + (-b * 0.38) + ' ' + (-b * 0.35) + ' L0 ' + (-b - 2) + ' L' + (b * 0.38) + ' ' + (-b * 0.35) + ' q' + (-b * 0.18) + ' ' + (b * 0.2) + ' ' + (-b * 0.38) + ' 0 q' + (-b * 0.2) + ' ' + (-b * 0.18) + ' ' + (-b * 0.38) + ' 0 Z" fill="#FFFFFF" opacity="0.92"/></g>';
  }
  return s + '</g><g id="hr-etiket"></g></svg>';
}

/* ad içindeki parantezli açıklama konuşulmaz: "Nemrut Dağı (Bitlis)" -> "Nemrut Dağı" */
function hrAdSade(ad) { return String(ad).replace(/\s*\([^)]*\)/g, '').trim(); }
/* belirtme ekini doğru getir: Karacadağ'ı, Tendürek Dağı'nı, Asi'yi, Konya Ovası'nı */
function hrEkle(ad) {
  const s = hrAdSade(ad), e = trEk(s, 'i'), d = e.slice(-1);
  const iyelik = /(dağı|dağları|ovası|gölü|nehri|ırmağı|çayı|deltası|doruğu|tepesi|zirvesi|boğazı|vadisi)$/i.test(s);
  return s + '\u2019' + (iyelik ? 'n' + d : e);
}

/* kolaydan zora il havuzu: önce çocukların sıkça duyduğu iller */
const HR_KOLAY_IL = ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana', 'konya', 'trabzon', 'samsun', 'erzurum',
  'van', 'diyarbakir', 'gaziantep', 'kayseri', 'eskisehir', 'edirne', 'canakkale', 'rize', 'mugla', 'sivas'];
const HR_ORTA_IL = HR_KOLAY_IL.concat(['sanliurfa', 'malatya', 'mersin', 'manisa', 'balikesir', 'kocaeli', 'denizli', 'aydin',
  'hatay', 'kahramanmaras', 'tokat', 'ordu', 'giresun', 'sakarya', 'tekirdag', 'isparta', 'afyonkarahisar', 'kutahya', 'elazig', 'kars']);

const Harita = {
  mod: 'il', kurulu: false, cizildi: false, zorluk: 1, soru: 0, dogru: 0, yanlis: 0, deneme: 0,
  hedef: null, liste: [], bitti: false, vb: null, zum: 1, kx: 0, ky: 0,
  SORU: 10,
  acikModlar: function () { const a = Ayar.harita(); return HR_MOD.filter(function (m) { return a[m.k] !== false; }); },
  kar: function () { return Ayar.kar('hrt'); },
  ac: function (mod) {
    const acik = this.acikModlar(); if (!acik.length) return;
    this.mod = mod && acik.filter(function (m) { return m.k === mod; }).length ? mod : acik[0].k;
    this.kur();
    if (!this.cizildi) { $('#hr-harita').innerHTML = hrSvg(); this.cizildi = true; }
    goster('harita'); Sure.ders = 'harita';
    if (!this.vb || !this.vb[2]) this.vbKur();
    this.zum = 1; this.kx = 0; this.ky = 0; this.vbUygula();
    if (this.mod === 'kesif') this.kesifBasla(); else this.oyunBasla();
  },
  /* ülkeyi çerçeveye oturt */
  vbKur: function () {
    const g = $('#hr-ulke');
    try {
      const b = g.getBBox(), p = Math.max(b.width, b.height) * 0.03;
      this.vb = b.width > 10 ? [b.x - p, b.y - p, b.width + p * 2, b.height + p * 2] : [60, 140, 990, 460];
    } catch (e) { this.vb = [60, 140, 990, 460]; }
  },
  vbUygula: function () {
    if (!this.vb) return;
    const s = $('#hr-svg'); if (!s) return;
    const w = this.vb[2] / this.zum, h = this.vb[3] / this.zum;
    const x = Math.max(this.vb[0] - this.vb[2] * 0.2, Math.min(this.vb[0] + this.vb[2] - w + this.vb[2] * 0.2, this.vb[0] + (this.vb[2] - w) / 2 + this.kx));
    const y = Math.max(this.vb[1] - this.vb[3] * 0.2, Math.min(this.vb[1] + this.vb[3] - h + this.vb[3] * 0.2, this.vb[1] + (this.vb[3] - h) / 2 + this.ky));
    s.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
  },
  kur: function () {
    if (this.kurulu) return; this.kurulu = true; const self = this;
    $('#hr-geri').addEventListener('click', function () { self.kapat(); });
    $('#hr-ust').addEventListener('click', function (e) {
      const m = e.target.closest('[data-hr-mod]'); if (m) { self.ac(m.dataset.hrMod); return; }
      const i = e.target.closest('[data-hr-is]'); if (i) self.is(i.dataset.hrIs);
    });
    $('#hr-alt').addEventListener('click', function (e) { const i = e.target.closest('[data-hr-is]'); if (i) self.is(i.dataset.hrIs); });
    const h = $('#hr-harita');
    h.addEventListener('click', function (e) {
      if (self.suruklendi) { self.suruklendi = false; return; }
      const n = e.target.closest('[data-nehir]'), d = e.target.closest('[data-dag]'), o = e.target.closest('[data-ova]'),
        g = e.target.closest('[data-gol]'), il = e.target.closest('[data-il]');
      if (self.mod === 'kesif') { self.kesifSec(n ? ['nehir', +n.dataset.nehir] : d ? ['dag', +d.dataset.dag] : o ? ['ova', +o.dataset.ova] : g ? ['gol', +g.dataset.gol] : il ? ['il', il.dataset.il] : null); return; }
      if (self.mod === 'nehir' && n) self.dene('nehir', +n.dataset.nehir);
      else if (self.mod === 'dag' && d) self.dene('dag', +d.dataset.dag);
      else if (self.mod === 'ova' && o) self.dene('ova', +o.dataset.ova);
      else if (self.mod === 'il' && il) self.dene('il', il.dataset.il);
    });
    /* parmakla kaydırma */
    let bx = 0, by = 0, basili = false;
    h.addEventListener('pointerdown', function (e) { basili = true; self.suruklendi = false; bx = e.clientX; by = e.clientY; });
    h.addEventListener('pointermove', function (e) {
      if (!basili || !self.vb) return;
      const dx = e.clientX - bx, dy = e.clientY - by;
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      self.suruklendi = true;
      const r = h.getBoundingClientRect(), ol = self.vb[2] / self.zum / r.width;
      self.kx -= dx * ol; self.ky -= dy * ol; bx = e.clientX; by = e.clientY; self.vbUygula();
    });
    const birak = function () { basili = false; };
    h.addEventListener('pointerup', birak); h.addEventListener('pointerleave', birak); h.addEventListener('pointercancel', birak);
  },
  kapat: function () { Ses.sus(); Sure.ders = ''; this.temizle(); anaCiz(); goster('ana'); },
  is: function (a) {
    if (a === 'yakin') { this.zum = Math.min(5, this.zum * 1.4); this.vbUygula(); }
    else if (a === 'uzak') { this.zum = Math.max(1, this.zum / 1.4); if (this.zum === 1) { this.kx = 0; this.ky = 0; } this.vbUygula(); }
    else if (a === 'sigdir') { this.zum = 1; this.kx = 0; this.ky = 0; this.vbUygula(); }
    else if (a === 'dinle') this.sor(true);
    else if (a === 'ipucu') this.ipucu();
    else if (a === 'gec') { this.yanlis++; this.gosterDogru(); const self = this; setTimeout(function () { self.sonraki(); }, 1400); }
    else if (a === 'tekrar') this.oyunBasla();
    else if (a === 'zorluk') { this.zorluk = (this.zorluk + 1) % 3; this.oyunBasla(); }
  },
  /* ---- oyun ---- */
  havuz: function () {
    if (this.mod === 'nehir') return HR_NEHIR.map(function (x, i) { return i; });
    if (this.mod === 'dag') return HR_DAG.map(function (x, i) { return i; });
    if (this.mod === 'ova') return HR_OVA.map(function (x, i) { return i; });
    const l = this.zorluk === 0 ? HR_KOLAY_IL : this.zorluk === 1 ? HR_ORTA_IL : HrVeri.il().map(function (c) { return c.id; });
    return l.slice();
  },
  adi: function (t) {
    if (this.mod === 'il') { const c = HrVeri.bul(t); return c ? c.ad : ''; }
    const l = this.mod === 'nehir' ? HR_NEHIR : this.mod === 'dag' ? HR_DAG : HR_OVA;
    return (l[t] || {}).ad || '';
  },
  oyunBasla: function () {
    const h = this.havuz();
    for (let i = h.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = h[i]; h[i] = h[j]; h[j] = t; }
    this.liste = h.slice(0, Math.min(this.SORU, h.length));
    this.soru = 0; this.dogru = 0; this.yanlis = 0; this.bitti = false;
    this.katmanKur(); this.temizle(); this.sor();
  },
  /* oyun türüne göre hangi katmanlar görünsün */
  katmanKur: function () {
    const m = this.mod;
    const ac = function (id, v) { const e = $(id); if (e) e.style.display = v ? '' : 'none'; };
    const gl = $('#hr-gol'); if (gl) gl.style.pointerEvents = m === 'kesif' ? '' : 'none';
    ac('#hr-nehir', m === 'nehir' || m === 'kesif');
    ac('#hr-isaret', m === 'dag' || m === 'ova' || m === 'kesif');
    if ($('#hr-isaret')) {
      const d = m === 'kesif' || m === 'dag', o = m === 'kesif' || m === 'ova';
      [].forEach.call(document.querySelectorAll('#hr-isaret .hr-d'), function (e) { e.style.display = d ? '' : 'none'; });
      [].forEach.call(document.querySelectorAll('#hr-isaret .hr-o'), function (e) { e.style.display = o ? '' : 'none'; });
    }
    $('#v-harita').setAttribute('data-mod', m);
  },
  temizle: function () {
    [].forEach.call(document.querySelectorAll('.hr-dogru,.hr-yanlis,.hr-vurgu'), function (e) { e.classList.remove('hr-dogru', 'hr-yanlis', 'hr-vurgu'); });
    const e = $('#hr-etiket'); if (e) e.innerHTML = '';
  },
  oge: function (tur, t) {
    if (tur === 'il') return document.querySelector('[data-il="' + t + '"]');
    return document.querySelector('[data-' + tur + '="' + t + '"]');
  },
  sor: function (yalnizSes) {
    if (this.soru >= this.liste.length) return this.bitir();
    this.hedef = this.liste[this.soru]; this.deneme = 0;
    const ad = this.adi(this.hedef), m = this.mod;
    const soru = m === 'il' ? ad + ' ilini bul.' : hrEkle(ad) + ' bul.';
    if (!yalnizSes) { this.temizle(); this.ustCiz(soru); }
    Ses.sus(); Ses.soyle(soru, null, this.kar());
  },
  dene: function (tur, t) {
    if (this.bitti || tur !== this.mod) return;
    const dogru = String(t) === String(this.hedef);
    const el = this.oge(tur, t);
    if (dogru) {
      if (el) el.classList.add('hr-dogru');
      this.dogru += this.deneme === 0 ? 1 : 0;
      OyunSes.kisa('dogru', [[660, 0.07, 0.18], [880, 0.09, 0.18], [1170, 0.12, 0.16]]);
      this.etiket(tur, t, this.adi(t), true);
      Ses.sus(); Ses.soyle('Aferin! ' + hrAdSade(this.adi(t)) + ' burada.', null, this.kar());
      const self = this; setTimeout(function () { self.sonraki(); }, 1500);
    } else {
      this.deneme++; this.yanlis++;
      if (el) { el.classList.add('hr-yanlis'); setTimeout(function () { if (el) el.classList.remove('hr-yanlis'); }, 700); }
      OyunSes.kisa('yanlis', [[320, 0.12, 0.16], [240, 0.16, 0.14]]);
      const bu = this.adi(t);
      if (this.deneme >= 2) {
        this.gosterDogru();
        Ses.sus(); Ses.soyle('Burası ' + hrAdSade(bu) + '. Aradığımız ' + hrAdSade(this.adi(this.hedef)) + ' şurada.', null, this.kar());
        const self = this; setTimeout(function () { self.sonraki(); }, 2200);
      } else {
        this.ustCiz(this.mod === 'il' ? this.adi(this.hedef) + ' ilini bul.' : hrEkle(this.adi(this.hedef)) + ' bul.', 'Burası ' + bu + '. Bir kez daha dene!');
        Ses.sus(); Ses.soyle('Burası ' + hrAdSade(bu) + '. Bir kez daha dene.', null, this.kar());
      }
    }
    this.ustCiz();
  },
  gosterDogru: function () {
    const el = this.oge(this.mod, this.hedef);
    if (el) el.classList.add('hr-vurgu');
    this.etiket(this.mod, this.hedef, this.adi(this.hedef), false);
  },
  etiket: function (tur, t, ad, yesil) {
    const g = $('#hr-etiket'); if (!g) return;
    let x = 0, y = 0;
    if (tur === 'il') { const c = HrVeri.bul(t); if (!c) return; x = c.x; y = c.y; }
    else if (tur === 'nehir') { const n = HR_NEHIR[t], c = HrVeri.bul(n.il[Math.floor(n.il.length / 2)]); if (!c) return; x = c.x; y = c.y - 10; }
    else { const o = (tur === 'dag' ? HR_DAG : HR_OVA)[t], p = HrVeri.nokta(o); x = p[0]; y = p[1] - 14; }
    const en = Math.max(44, ad.length * 7.6 + 16);
    g.innerHTML = '<g class="hr-etk"><rect x="' + (x - en / 2) + '" y="' + (y - 26) + '" width="' + en + '" height="20" rx="8" fill="' + (yesil ? '#1F9D55' : '#C2410C') + '"/>' +
      '<text x="' + x + '" y="' + (y - 11.5) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(ad) + '</text></g>';
  },
  ipucu: function () {
    const m = this.mod;
    let ip = '';
    if (m === 'il') { const c = HrVeri.bul(this.hedef); ip = c ? (HR_BOLGE[c.b] || {}).ad + ' Bölgesi\u2019nde, plaka numarası ' + c.no + '.' : ''; }
    else if (m === 'nehir') { const n = HR_NEHIR[this.hedef], c = HrVeri.bul(n.il[0]); ip = (c ? c.ad + ' çevresinden doğar. ' : '') + n.b; }
    else { const o = (m === 'dag' ? HR_DAG : HR_OVA)[this.hedef], c = HrVeri.bul(o.il); ip = (c ? c.ad + ' ilinde. ' : '') + o.b; }
    this.ustCiz(null, ip);
    Ses.sus(); Ses.soyle(ip, null, this.kar());
  },
  sonraki: function () { this.soru++; this.temizle(); if (this.soru >= this.liste.length) this.bitir(); else this.sor(); },
  bitir: function () {
    this.bitti = true;
    const n = this.liste.length, p = n ? Math.round(this.dogru / n * 100) : 0, yildiz = p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0;
    const k = Kayit.al(); k.hr = k.hr || {}; const e = k.hr[this.mod] || { en: 0, kez: 0 };
    e.kez++; if (p > e.en) e.en = p; k.hr[this.mod] = e; Kayit.yaz(k);
    $('#hr-ust').innerHTML = this.modSerit() +
      '<div class="hr-sonuc"><h3>' + (p >= 70 ? '🎉 Harikasın!' : p >= 50 ? '👏 Güzel iş!' : '💪 Biraz daha çalışalım.') + '</h3>' +
      '<p>' + n + ' sorudan <b>' + this.dogru + '</b> tanesini ilk denemede bildin. (%' + p + ')</p>' +
      '<p class="hr-yildiz">' + '⭐'.repeat(yildiz) + '☆'.repeat(3 - yildiz) + '</p>' +
      '<div class="orta"><button class="btn go" data-hr-is="tekrar">Yeniden oyna</button></div></div>';
    $('#hr-alt').innerHTML = this.araclar();
    OyunSes.kisa('bitti', p >= 70 ? [[523, 0.1, 0.2], [659, 0.1, 0.2], [784, 0.1, 0.2], [1047, 0.2, 0.18]] : [[440, 0.12, 0.18], [349, 0.18, 0.16]]);
    Ses.sus(); Ses.soyle(p >= 70 ? 'Tebrikler! ' + n + ' sorudan ' + this.dogru + ' tanesini bildin.' : 'Oyun bitti. ' + n + ' sorudan ' + this.dogru + ' tanesini bildin. Tekrar deneyelim mi?', null, this.kar());
  }
};

/* ---- üst bölüm, araçlar, keşif ---- */
Harita.modSerit = function () {
  const self = this;
  return '<div class="hr-mod" role="group" aria-label="Harita oyunu seçimi">' + this.acikModlar().map(function (m) {
    return '<button type="button" data-hr-mod="' + m.k + '" aria-pressed="' + (m.k === self.mod) + '"><span>' + m.simge + '</span>' + m.ad + '</button>';
  }).join('') + '</div>';
};
Harita.araclar = function () {
  return '<div class="hr-araclar"><button type="button" class="btn kucuk" data-hr-is="uzak">➖</button>' +
    '<button type="button" class="btn kucuk" data-hr-is="sigdir">⤢ Sığdır</button>' +
    '<button type="button" class="btn kucuk" data-hr-is="yakin">➕</button>' +
    (this.mod === 'kesif' ? '' : '<button type="button" class="btn kucuk" data-hr-is="ipucu">💡 İpucu</button>' +
      '<button type="button" class="btn kucuk" data-hr-is="gec">⏭ Geç</button>') +
    (this.mod === 'il' ? '<button type="button" class="btn kucuk" data-hr-is="zorluk">Zorluk: ' + ['Kolay', 'Orta', 'Zor'][this.zorluk] + '</button>' : '') + '</div>';
};
Harita.ustCiz = function (soru, not) {
  if (soru !== undefined && soru !== null) this.sonSoru = soru;
  if (not !== undefined) this.sonNot = not; else if (soru !== undefined && soru !== null) this.sonNot = '';
  const kar = this.kar(), n = this.liste.length;
  const noktalar = [];
  for (let i = 0; i < n; i++) noktalar.push('<i class="' + (i < this.soru ? 'ge' : i === this.soru ? 'su' : '') + '"></i>');
  $('#hr-ust').innerHTML = this.modSerit() +
    '<div class="hr-soru"><span class="kar">' + krCiz(kar) + '</span><div class="hr-soru-ic">' +
    '<b>' + esc(this.sonSoru || '') + '</b>' + (this.sonNot ? '<span class="hr-not">' + esc(this.sonNot) + '</span>' : '') +
    '<div class="hr-ilerleme">' + noktalar.join('') + '<em>' + this.dogru + ' doğru</em></div></div>' +
    '<button type="button" class="btn kucuk" data-hr-is="dinle">🔊</button></div>';
  $('#hr-alt').innerHTML = this.araclar();
};
Harita.kesifBasla = function () {
  this.bitti = false; this.liste = []; this.katmanKur(); this.temizle();
  $('#hr-ust').innerHTML = this.modSerit() +
    '<div class="hr-soru"><span class="kar">' + krCiz(this.kar()) + '</span><div class="hr-soru-ic"><b>Keşif modu</b>' +
    '<span class="hr-not">Haritada bir ile, nehre, dağa, ovaya ya da göle dokun; sana anlatayım.</span></div></div>';
  $('#hr-alt').innerHTML = this.araclar();
  Ses.sus(); Ses.soyle('Keşif moduna hoş geldin. Haritada bir yere dokun, orayı sana anlatayım.', null, this.kar());
};
Harita.kesifSec = function (s) {
  if (!s) return;
  this.temizle();
  const tur = s[0], t = s[1];
  let ad = '', metin = '', ek = '', bilgi = '';
  if (tur === 'il') {
    const c = HrVeri.bul(t); if (!c) return;
    const b = HR_BOLGE[c.b] || {};
    ad = c.ad;
    ek = b.ad + ' Bölgesi · ' + c.no + ' plaka · ' + c.a.toLocaleString('tr') + ' km² · ' + c.n.toLocaleString('tr') + ' kişi';
    const k = (c.k || []).map(function (x) { const o = HrVeri.bul(x); return o ? o.ad : ''; }).filter(Boolean);
    metin = c.ad + ', ' + b.ad + ' Bölgesi\u2019nde bir ilimizdir. Plaka numarası ' + c.no + '. ' + (k.length ? 'Komşuları: ' + k.join(', ') + '.' : 'Komşu ili yoktur.');
    bilgi = metin;
    const el = this.oge('il', t); if (el) el.classList.add('hr-vurgu');
    this.etiket('il', t, c.ad, true);
  } else {
    const l = tur === 'nehir' ? HR_NEHIR : tur === 'dag' ? HR_DAG : tur === 'ova' ? HR_OVA : HR_GOL, o = l[t]; if (!o) return;
    ad = o.ad; metin = hrAdSade(o.ad) + '. ' + o.b; bilgi = o.b;
    ek = tur === 'nehir' ? 'Uzunluğu ' + o.u + ' km · geçtiği iller: ' + o.il.map(function (x) { const c = HrVeri.bul(x); return c ? c.ad : ''; }).filter(Boolean).join(', ')
      : tur === 'dag' ? 'Yüksekliği ' + o.y.toLocaleString('tr') + ' metre · ' + (HrVeri.bul(o.il) || {}).ad
        : (HrVeri.bul(o.il) || {}).ad + ' çevresinde';
    const el = tur === 'gol' ? document.querySelector('[data-gol="' + t + '"]') : this.oge(tur, t);
    if (el) el.classList.add('hr-vurgu');
    if (tur !== 'gol') this.etiket(tur, t, o.ad, true);
  }
  $('#hr-ust').innerHTML = this.modSerit() +
    '<div class="hr-soru"><span class="kar">' + krCiz(this.kar()) + '</span><div class="hr-soru-ic"><b>' + esc(ad) + '</b>' +
    '<span class="hr-not">' + esc(ek) + '</span><span class="hr-bilgi">' + esc(bilgi) + '</span></div>' +
    '<button type="button" class="btn kucuk" data-hr-is="dinle">🔊</button></div>';
  $('#hr-alt').innerHTML = this.araclar();
  this.sonSoru = ad; this.sonMetin = metin;
  Ses.sus(); Ses.soyle(metin, null, this.kar());
};
/* keşifte "🔊" aynı bilgiyi tekrar okur */
Harita.sorEski = Harita.sor;
Harita.sor = function (yalnizSes) {
  if (this.mod === 'kesif') { if (this.sonMetin) { Ses.sus(); Ses.soyle(this.sonMetin, null, this.kar()); } return; }
  return Harita.sorEski.call(this, yalnizSes);
};
/* ana ekrandaki harita kartı */
function haritaKartCiz() {
  const el = $('#a-harita'), acik = Harita.acikModlar();
  if (!acik.length || !HrVeri.il().length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const k = Kayit.al().hr || {};
  el.innerHTML = '<div class="card harita-kose"><h2 style="font-size:22px">' + (ikonCiz('bas_harita', 30) || e3d('\u{1F5FA}', 30)) + ' Türkiye Haritası</h2><p class="small">81 ilimizi, ırmaklarımızı, dağlarımızı ve ovalarımızı haritada bulmayı öğren.</p><div class="harita-izgara">' +
    acik.map(function (m) {
      const e = k[m.k];
      return '<button class="harita-karo" data-harita="' + m.k + '"><span class="hr-karo-simge">' + (ikonCiz('hr_' + m.k, 50) || e3d(m.simge, 50)) + '</span><b>' + m.ad + '</b><span>' + (e && e.en ? 'En iyi: %' + e.en : m.k === 'kesif' ? 'Serbest gezin' : 'Henüz oynamadın') + '</span></button>';
    }).join('') + '</div></div>';
}
