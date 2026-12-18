/* ============================================================================================================
   İNGİLİZCE KEŞİF — yüzlerce mekan, her mekanda nesneler
   • Keşif: nesneye dokun → İngilizcesi ve Türkçesi sesli okunur, altta yazı görünür
   • Tanıtım: mekanı anlatan Türkçe ve İngilizce metin okunur
   • Bul bakalım: istenen nesneyi sahnede bul (puanlı)
   • Test: resim→kelime, kelime→resim ve Türkçe→İngilizce soruları (puanlı)
   Mekan ve nesne verisi ingmekan_veri.js dosyasındadır (IMK_MEKAN, IMK_GRUP); görseller kelime kartlarından
   (KK) ya da çizim kütüphanesinden (IM_CIZ) gelir.
   ============================================================================================================ */
/* MANTIK-BAS */
const IMK_SAHNE = {
  ic: { ad: 'oda', ust: '#dbe7f6', alt: '#c9a978', cizgi: '#b08f62' },
  dis: { ad: 'açık hava', ust: '#9fd4f5', alt: '#8cc06a', cizgi: '#6ea84f' },
  deniz: { ad: 'deniz', ust: '#8fd3f2', alt: '#3f9fd0', cizgi: '#2f84b4' },
  orman: { ad: 'orman', ust: '#bfe3b0', alt: '#5f9a53', cizgi: '#4a7e40' },
  kar: { ad: 'kar', ust: '#dff0fb', alt: '#eef6fc', cizgi: '#c3dbeb' },
  gece: { ad: 'gece', ust: '#1b2a4a', alt: '#2f3f63', cizgi: '#4a5c85' }
};
const IMK_SORU_SAY = 10;
Ayar.ingMekan = function () { return this.al().ingMekan || {}; };
Ayar.ingMekanYaz = function (k, v) { const o = this.al(); o.ingMekan = o.ingMekan || {}; o.ingMekan[k] = v; this.yaz(o); };
function imkGorsel(w, boy) {                                          /* nesnenin resmi: önce sade ikon, sonra kart, sonra çizim */
  if (typeof kk4Var === 'function' && kk4Var(w)) return kk4Ciz(w, boy);
  if (typeof kk3Var === 'function' && kk3Var(w)) return kk3Ciz(w, boy);
  if (typeof kkSahneVar === 'function' && kkSahneVar(w)) return kkSahne(w, boy);
  if (typeof IM_CIZ !== 'undefined' && IM_CIZ[w]) return '<svg viewBox="0 0 100 100" width="' + boy + '" height="' + boy + '" aria-hidden="true">' + IM_CIZ[w]('imk' + w.replace(/[^a-z]/g, '')) + '</svg>';
  if (typeof kkVar === 'function' && kkVar(w)) return kkCiz(w, boy);
  return '';
}
function imkTr(w) { const t = typeof kkTr === 'function' ? kkTr(w) : ''; return t || w; }
function imkKaristir(a, f) { const d = a.slice(); for (let i = d.length - 1; i > 0; i--) { const j = f ? f.int(0, i) : Math.floor(Math.random() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
function imkMekanBul(id) { for (let i = 0; i < IMK_MEKAN.length; i++) if (IMK_MEKAN[i].id === id) return IMK_MEKAN[i]; return null; }
function imkYerlesim(n) {                                             /* nesneleri sahneye dizer: arka sıra küçük, ön sıra büyük */
  const sut = n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5, sira = Math.ceil(n / sut), yer = [];
  const ustY = 17, altY = 85, adim = sira > 1 ? (altY - ustY) / (sira - 1) : 0;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / sut), c = i % sut, buSut = Math.min(sut, n - r * sut);
    const oran = sira === 1 ? 0.5 : r / (sira - 1);
    yer.push({
      x: (c + 0.5) / buSut * 100 + (r % 2 ? 1.5 : -1.5),
      y: ustY + r * adim,
      b: +(100 / sut * (0.60 + oran * 0.16)).toFixed(1)          /* sahne genişliğinin yüzdesi */
    });
  }
  return yer;
}
const IngMekan = {
  st: null,
  kar: function () { return Ayar.ingMekan().kar || 'sunucu'; },
  ac: function () {                                                   /* grup listesi */
    Ses.sus(); this.st = null; goster('ingmekan'); Sure.ders = 'ingmekan';
    const kay = Kayit.al().imk || {};
    const sayi = {}; IMK_MEKAN.forEach(function (m) { sayi[m.g] = (sayi[m.g] || 0) + 1; });
    $('#imk-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_ingmekan', 30) || e3d('\u{1F30D}', 30)) + ' İngilizce Keşif</h2>' +
      '<p class="small">' + IMK_MEKAN.length + ' mekan, ' + IMK_GRUP.length + ' grup. Bir mekan seç; nesnelere dokunarak İngilizcelerini öğren.</p></div>';
    $('#imk-alan').innerHTML = '<div class="imk-gruplar">' + IMK_GRUP.map(function (g) {
      const ms = IMK_MEKAN.filter(function (m) { return m.g === g; });
      const bit = ms.filter(function (m) { return (kay[m.id] || {}).tam; }).length;
      return '<button class="imk-grup" data-imk-grup="' + g + '"><span class="imk-grup-ad">' + g + '</span>' +
        '<span class="imk-grup-say">' + sayi[g] + ' mekan</span>' +
        (bit ? '<span class="imk-grup-bit">✓ ' + bit + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    $('#imk-alt').innerHTML = '';
  },
  grup: function (g) {                                                /* bir gruptaki mekanlar */
    Ses.sus(); const kay = Kayit.al().imk || {};
    $('#imk-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + g + '</h2>' +
      '<p class="small">Mekana dokun, içindeki nesneleri keşfet.</p></div>';
    $('#imk-alan').innerHTML = '<div class="imk-liste">' + IMK_MEKAN.filter(function (m) { return m.g === g; }).map(function (m) {
      const k = kay[m.id] || {}, s = IMK_SAHNE[m.s] || IMK_SAHNE.ic;
      return '<button class="imk-mekan" data-imk-mekan="' + m.id + '" style="--imk-ust:' + s.ust + ';--imk-alt:' + s.alt + '">' +
        '<span class="imk-mekan-gor">' + imkGorsel(m.n[0], 46) + '</span>' +
        '<span class="imk-mekan-ad"><b>' + m.tr + '</b><i>' + m.en + '</i><small>' + m.n.length + ' nesne</small></span>' +
        (k.tam ? '<span class="imk-tik">✓</span>' : '') + (k.en ? '<span class="imk-en">' + k.en + ' puan</span>' : '') + '</button>';
    }).join('') + '</div>';
    $('#imk-alt').innerHTML = '<div class="orta"><button class="btn" data-imk-gruplar="1">Gruplara dön</button></div>';
  },
  mekan: function (id, kip) {                                         /* sahneyi kur */
    Ses.sus();
    const m = imkMekanBul(id); if (!m) return this.ac();
    this.st = { m: m, kip: kip || 'kesif', bulunan: {}, puan: 0, dogru: 0, i: 0, liste: [], sec: '' };
    if (kip === 'bul') this.st.liste = imkKaristir(m.n).slice(0, Math.min(IMK_SORU_SAY, m.n.length));
    if (kip === 'test') this.st.liste = this.testKur(m);
    this.ciz();
    if (!kip || kip === 'kesif') this.tanit();
    else this.soru();
  },
  sahneHtml: function () {
    const s = this.st, m = s.m, sa = IMK_SAHNE[m.s] || IMK_SAHNE.ic, yer = imkYerlesim(m.n.length);
    let h = '<div class="imk-sahne imk-s-' + m.s + '" id="imk-sahne" style="--ust:' + sa.ust + ';--alt:' + sa.alt + ';--cizgi:' + sa.cizgi + '">';
    h += '<div class="imk-arka"></div>';
    for (let i = 0; i < m.n.length; i++) {
      const w = m.n[i], y = yer[i], acik = !!s.bulunan[w], g = imkGorsel(w, 96);
      h += '<button class="imk-nesne' + (acik ? ' acik' : '') + '" data-imk-nesne="' + w + '" ' +
        'style="left:' + y.x.toFixed(1) + '%;top:' + y.y.toFixed(1) + '%;width:' + y.b + '%" aria-label="' + w + '">' +
        g + '<span class="imk-etiket">' + (acik ? w : '?') + '</span></button>';
    }
    h += '</div>';
    return h;
  },
  ciz: function () {
    const s = this.st, m = s.m;
    const bulSay = Object.keys(s.bulunan).length;
    let ust = '<div class="card imk-baslik"><h2 style="font-size:21px">' + m.tr + ' <i class="imk-en-ad">' + m.en + '</i></h2>';
    if (s.kip === 'kesif') ust += '<p class="small">Keşfedilen: <b>' + bulSay + ' / ' + m.n.length + '</b></p>';
    else ust += '<p class="small">Puan: <b>' + s.puan + '</b> · Soru: <b>' + Math.min(s.i + 1, s.liste.length) + ' / ' + s.liste.length + '</b></p>';
    ust += '</div>';
    $('#imk-ust').innerHTML = ust;
    $('#imk-alan').innerHTML = this.sahneHtml() + '<div class="imk-yazi" id="imk-yazi"></div>';
    let alt = '<div class="imk-dugmeler">';
    if (s.kip === 'kesif') {
      alt += '<button class="btn" data-imk-tanit="1">📖 Mekanı tanıt</button>' +
        '<button class="btn go" data-imk-kip="bul">🔎 Bul bakalım</button>' +
        '<button class="btn go" data-imk-kip="test">📝 Test</button>';
    } else {
      alt += '<button class="btn" data-imk-oku="1">🔊 Tekrar dinle</button>' +
        '<button class="btn" data-imk-kip="kesif">↩ Keşfe dön</button>';
    }
    alt += '<button class="btn" data-imk-grup="' + m.g + '">Mekan listesi</button></div>';
    $('#imk-alt').innerHTML = alt;
  },
  yaz: function (h) { const e = $('#imk-yazi'); if (e) e.innerHTML = h; },
  dokun: function (w) {
    const s = this.st; if (!s) return;
    if (s.kip === 'kesif') {
      const yeni = !s.bulunan[w]; s.bulunan[w] = true;
      this.yaz('<div class="imk-kart-yazi">' + imkGorsel(w, 64) + '<div><b>' + w + '</b><span>' + imkTr(w) + '</span></div></div>');
      const el = $('#imk-sahne') ? $('#imk-sahne').querySelector('[data-imk-nesne="' + w + '"]') : null;
      if (el) { el.classList.add('acik'); const et = el.querySelector('.imk-etiket'); if (et) et.textContent = w; }
      this.soyle(w);
      if (yeni) {
        const bs = Object.keys(s.bulunan).length;
        const b = $('#imk-ust').querySelector('b'); if (b) b.textContent = bs + ' / ' + s.m.n.length;
        if (bs === s.m.n.length) this.tamamla();
      }
      return;
    }
    if (s.kip === 'bul') return this.bulCevap(w);
    if (s.kip === 'test' && s.sec === 'resim') return this.testCevap(w);
  },
  soyle: function (w) {                                               /* önce İngilizce, sonra Türkçe */
    const tr = imkTr(w);
    if (Ses.dilVar && Ses.dilVar('en')) { const self = this; Ses.soyleDil(w, 'en', function () { Ses.soyle(tr, null, self.kar()); }, 0.6); }
    else Ses.soyle(w + '. Türkçesi: ' + tr + '.', null, this.kar());
  },
  tanit: function () {
    const s = this.st, m = s.m, self = this;
    this.yaz('<div class="imk-tanit"><p class="imk-tr">' + m.mt + '</p><p class="imk-ing">' + m.me + '</p></div>');
    Ses.soyle(m.mt, function () { if (Ses.dilVar && Ses.dilVar('en')) Ses.soyleDil(m.me, 'en', null, 0.78); }, this.kar());
  },
  tamamla: function () {
    const s = this.st, k = Kayit.al(); k.imk = k.imk || {}; k.imk[s.m.id] = k.imk[s.m.id] || {};
    k.imk[s.m.id].tam = true; Kayit.yaz(k);
    this.yaz('<div class="imk-kutla">🎉 Bu mekandaki <b>' + s.m.n.length + '</b> nesnenin hepsini keşfettin! Şimdi test ile dene.</div>');
    if (typeof Odul !== 'undefined' && Odul.ver) Odul.ver('kesif');
    Ses.soyle('Tebrikler! Bu mekandaki bütün nesneleri keşfettin.', null, this.kar());
  },
  /* ---- Bul bakalım ---- */
  soru: function () {
    const s = this.st;
    if (s.i >= s.liste.length) return this.bitir();
    if (s.kip === 'bul') {
      const w = s.liste[s.i];
      this.yaz('<div class="imk-gorev">Bul: <b>' + w + '</b> <span class="imk-ipucu" data-imk-ipucu="1">ipucu</span></div>');
      return this.okuGorev();
    }
    return this.testCiz();
  },
  okuGorev: function () {
    const s = this.st, w = s.kip === 'bul' ? s.liste[s.i] : (s.liste[s.i] || {}).w;
    if (!w) return;
    if (Ses.dilVar && Ses.dilVar('en')) Ses.soyleDil('Find the ' + w, 'en', null, 0.65);
    else Ses.soyle(w + ' nerede?', null, this.kar());
  },
  bulCevap: function (w) {
    const s = this.st, dogru = s.liste[s.i];
    if (w === dogru) {
      s.puan += 10; s.dogru++;
      if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-ok', [[523, .1], [659, .1], [784, .14]]);
      this.yaz('<div class="imk-gorev dogru">✓ ' + w + ' — ' + imkTr(w) + '</div>');
      const el = $('#imk-sahne').querySelector('[data-imk-nesne="' + w + '"]');
      if (el) { el.classList.add('acik', 'dogru'); const et = el.querySelector('.imk-etiket'); if (et) et.textContent = w; }
      s.i++;
      const self = this; setTimeout(function () { self.ciz(); self.soru(); }, 900);
    } else {
      if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-no', [[300, .14, .26], [200, .2, .24]], 'sawtooth');
      this.yaz('<div class="imk-gorev yanlis">✗ Bu <b>' + w + '</b> (' + imkTr(w) + '). Aradığımız: <b>' + dogru + '</b></div>');
    }
  },
  /* ---- Test ---- */
  testKur: function (m) {
    const n = m.n, liste = [], tur = ['resim-kelime', 'kelime-resim', 'turkce-kelime'];
    const sira = imkKaristir(n).slice(0, Math.min(IMK_SORU_SAY, n.length));
    for (let i = 0; i < sira.length; i++) {
      const w = sira[i], t = tur[i % tur.length];
      const digerleri = imkKaristir(n.filter(function (x) { return x !== w; })).slice(0, 3);
      liste.push({ w: w, t: t, sec: imkKaristir([w].concat(digerleri)) });
    }
    return liste;
  },
  testCiz: function () {
    const s = this.st, q = s.liste[s.i]; s.sec = q.t === 'kelime-resim' ? 'resim' : 'secenek';
    let h = '';
    if (q.t === 'resim-kelime') {
      h = '<div class="imk-soru"><div class="imk-soru-gor">' + imkGorsel(q.w, 96) + '</div><p>Bu nesnenin İngilizcesi hangisi?</p>' +
        '<div class="imk-secenek">' + q.sec.map(function (x) { return '<button class="btn" data-imk-cevap="' + x + '">' + x + '</button>'; }).join('') + '</div></div>';
    } else if (q.t === 'turkce-kelime') {
      h = '<div class="imk-soru"><p><b>' + imkTr(q.w) + '</b> kelimesinin İngilizcesi hangisi?</p>' +
        '<div class="imk-secenek">' + q.sec.map(function (x) { return '<button class="btn" data-imk-cevap="' + x + '">' + x + '</button>'; }).join('') + '</div></div>';
    } else {
      h = '<div class="imk-soru"><p>Dinle ve sahnede <b>doğru nesneye</b> dokun.</p>' +
        '<div class="orta"><button class="btn" data-imk-oku="1">🔊 Dinle</button></div></div>';
    }
    this.yaz(h);
    if (q.t === 'kelime-resim') this.okuGorev();
    else if (Ses.dilVar && Ses.dilVar('en')) Ses.soyleDil(q.w, 'en', null, 0.6);
  },
  testCevap: function (c) {
    const s = this.st, q = s.liste[s.i], dogru = c === q.w;
    if (dogru) { s.puan += 10; s.dogru++; if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-ok', [[523, .1], [659, .1], [784, .14]]); }
    else if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-no', [[300, .14, .26], [200, .2, .24]], 'sawtooth');
    this.yaz('<div class="imk-gorev ' + (dogru ? 'dogru' : 'yanlis') + '">' + (dogru ? '✓ Doğru! ' : '✗ Doğrusu: ') +
      '<b>' + q.w + '</b> — ' + imkTr(q.w) + '</div>');
    s.i++;
    const self = this; setTimeout(function () { self.ciz(); self.soru(); }, 1100);
  },
  bitir: function () {
    const s = this.st, k = Kayit.al();
    k.imk = k.imk || {}; k.imk[s.m.id] = k.imk[s.m.id] || {};
    k.imk[s.m.id].kez = (k.imk[s.m.id].kez || 0) + 1;
    if (s.puan > (k.imk[s.m.id].en || 0)) k.imk[s.m.id].en = s.puan;
    Kayit.yaz(k);
    $('#imk-ust').innerHTML = '<div class="card orta"><h2 style="font-size:22px">' + s.m.tr + ' — ' + (s.kip === 'bul' ? 'Bul bakalım' : 'Test') + ' bitti</h2>' +
      '<div class="io-puan"><b>' + s.puan + '</b><span>puan</span></div><p>' + s.dogru + ' / ' + s.liste.length + ' doğru.</p></div>';
    $('#imk-alan').innerHTML = '';
    $('#imk-alt').innerHTML = '<div class="imk-dugmeler"><button class="btn go" data-imk-kip="' + s.kip + '">Yeniden</button>' +
      '<button class="btn" data-imk-kip="kesif">Keşfe dön</button><button class="btn" data-imk-grup="' + s.m.g + '">Mekan listesi</button></div>';
    if (typeof Odul !== 'undefined' && Odul.ver && s.puan >= 80) Odul.ver('kesif');
    Ses.soyle((s.puan >= 80 ? 'Harika! ' : s.puan >= 50 ? 'Güzel iş! ' : 'İyi bir deneme oldu. ') + s.puan + ' puan aldın.', null, this.kar());
  },
  kur: function () {
    const self = this;
    const git = function (e) {
      let b = e.target.closest('[data-imk-grup]'); if (b) return self.grup(b.dataset.imkGrup);
      b = e.target.closest('[data-imk-gruplar]'); if (b) return self.ac();
      b = e.target.closest('[data-imk-mekan]'); if (b) return self.mekan(b.dataset.imkMekan, 'kesif');
      b = e.target.closest('[data-imk-nesne]'); if (b) return self.dokun(b.dataset.imkNesne);
      b = e.target.closest('[data-imk-cevap]'); if (b) return self.testCevap(b.dataset.imkCevap);
      b = e.target.closest('[data-imk-kip]'); if (b) return self.mekan(self.st.m.id, b.dataset.imkKip);
      b = e.target.closest('[data-imk-tanit]'); if (b) return self.tanit();
      b = e.target.closest('[data-imk-oku]'); if (b) return self.okuGorev();
      b = e.target.closest('[data-imk-ipucu]'); if (b) return self.yaz('<div class="imk-gorev">Bul: <b>' + self.st.liste[self.st.i] + '</b> — ipucu: <i>' + imkTr(self.st.liste[self.st.i]) + '</i></div>');
    };
    const gv = document.getElementById('v-ingmekan'); if (gv) gv.addEventListener('click', git);
    const ak = $('#a-ingmekan'); if (ak) ak.addEventListener('click', function (e) { if (e.target.closest('[data-imk-ac]')) self.ac(); });
    const gb = $('#imk-geri'); if (gb) gb.addEventListener('click', function () { Ses.sus(); anaCiz(); goster('ana'); });
  }
};
function ingMekanKartCiz() {
  const el = $('#a-ingmekan'); if (!el) return;
  if (Ayar.ingMekan().acik === false) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const kay = Kayit.al().imk || {}, bit = IMK_MEKAN.filter(function (m) { return (kay[m.id] || {}).tam; }).length;
  el.innerHTML = '<div class="card"><h2 style="font-size:22px">' + e3d('\u{1F30D}', 30) + ' İngilizce Keşif</h2>' +
    '<p class="small">' + IMK_MEKAN.length + ' mekan: evden okula, ormandan uzaya. Nesnelere dokun, İngilizcesini duy; sonra bul ve test ol.</p>' +
    '<div class="imk-mini">' + IMK_GRUP.slice(0, 8).map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>' +
    (bit ? '<p class="small">Tamamlanan mekan: <b>' + bit + '</b></p>' : '') +
    '<div class="orta"><button class="btn go" data-imk-ac="1">Keşfe başla</button></div></div>';
}
/* MANTIK-SON */
