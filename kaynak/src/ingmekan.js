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
function imkGorsel(w, boy) {                                          /* nesnenin resmi: hazır fotoğraf/ikon kartları (kodla çizilmiş nesne yok) */
  if (typeof kk4Var === 'function' && kk4Var(w)) return kk4Ciz(w, boy);
  if (typeof kk3Var === 'function' && kk3Var(w)) return kk3Ciz(w, boy);
  if (typeof kkSahneVar === 'function' && kkSahneVar(w)) return kkSahne(w, boy);
  if (typeof kkVar === 'function' && kkVar(w)) return kkCiz(w, boy);
  return '';
}
function imkRes(id) { return (typeof IMK_RESIM !== 'undefined' && IMK_RESIM[id]) || null; }   /* resimli mekân verisi (yoksa eski kart görünümü) */
function imkN(m) { const r = imkRes(m.id); return r ? Object.keys(r.n) : m.n; }
function imkTr(w) {
  const st = typeof IngMekan !== 'undefined' ? IngMekan.st : null;
  if (st && st.res && st.res.n[w]) return String(st.res.n[w].tr || w).replace(/\s*\(.*?\)\s*/g, ' ').trim() || w;   /* "yastık (minder)" → "yastık" */
  const t = typeof kkTr === 'function' ? kkTr(w) : ''; return t || w;
}
/* Resimdeki bir nesnenin kırpılmış görüntüsü (test sorusu ve bilgi kartı için); çok küçük nesneler biraz geniş kırpılır. */
function imkKirp(st, w, boy) {
  const d = st.res.n[w]; if (!d) return '';
  const r = st.res.r, a = d.a.slice();
  const gen = Math.max(a[2] - a[0], 1), yuk = Math.max(a[3] - a[1], 1);
  const ekX = Math.max(0, (14 - gen) / 2), ekY = Math.max(0, (14 * r - yuk) / 2);
  a[0] = Math.max(0, a[0] - ekX); a[2] = Math.min(100, a[2] + ekX); a[1] = Math.max(0, a[1] - ekY); a[3] = Math.min(100, a[3] + ekY);
  const bw = a[2] - a[0], bh = a[3] - a[1], oran = bw / (bh * r);
  const kw = oran >= 1 ? boy : boy * oran, kh = oran >= 1 ? boy / oran : boy;
  const iw = kw * 100 / bw, ih = iw * r;
  return '<span class="imk-kirp" style="width:' + kw.toFixed(0) + 'px;height:' + kh.toFixed(0) + 'px;background-image:url(kesif/' + st.m.id + '.webp);background-size:' + iw.toFixed(0) + 'px ' + ih.toFixed(0) + 'px;background-position:' +
    (-a[0] / 100 * iw).toFixed(0) + 'px ' + (-a[1] / 100 * ih).toFixed(0) + 'px" aria-hidden="true"></span>';
}
function imkGor(w, boy) { const st = IngMekan.st; return st && st.res ? imkKirp(st, w, boy) : imkGorsel(w, boy); }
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
        (imkRes(m.id) ? '<span class="imk-mekan-gor imk-mekan-foto"><img src="kesif/k_' + m.id + '.webp" alt="" loading="lazy" draggable="false"></span>' : '<span class="imk-mekan-gor">' + imkGorsel(m.n[0], 46) + '</span>') +
        '<span class="imk-mekan-ad"><b>' + m.tr + '</b><i>' + m.en + '</i><small>' + imkN(m).length + ' nesne</small></span>' +
        (k.tam ? '<span class="imk-tik">✓</span>' : '') + (k.en ? '<span class="imk-en">' + k.en + ' puan</span>' : '') + '</button>';
    }).join('') + '</div>';
    $('#imk-alt').innerHTML = '<div class="orta"><button class="btn" data-imk-gruplar="1">Gruplara dön</button></div>';
  },
  mekan: function (id, kip) {                                         /* sahneyi kur */
    Ses.sus();
    const m = imkMekanBul(id); if (!m) return this.ac();
    this.st = { m: m, kip: kip || 'kesif', bulunan: {}, puan: 0, dogru: 0, i: 0, liste: [], sec: '', res: imkRes(id), nes: imkN(m), alan: false, hepsi: false, tam: false, gm: {} };
    this.st.esik = Math.min(15, this.st.nes.length);
    if (this.st.res) this.fotoHazirla(this.st);
    if (kip === 'bul') this.st.liste = imkKaristir(this.st.nes).slice(0, Math.min(IMK_SORU_SAY, this.st.nes.length));
    if (kip === 'test') this.st.liste = this.testKur(m);
    this.ciz();
    if (!kip || kip === 'kesif') this.tanit();
    else this.soru();
  },
  sahneHtml: function () {
    const s = this.st, m = s.m;
    if (s.res) return this.fotoHtml();
    const sa = IMK_SAHNE[m.s] || IMK_SAHNE.ic, yer = imkYerlesim(m.n.length);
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
    if (s.kip === 'kesif') ust += '<p class="small">Keşfedilen: <b class="imk-say">' + bulSay + ' / ' + s.nes.length + '</b></p>';
    else ust += '<p class="small">Puan: <b>' + s.puan + '</b> · Soru: <b>' + Math.min(s.i + 1, s.liste.length) + ' / ' + s.liste.length + '</b></p>';
    ust += '</div>';
    if (s.kip === 'kesif') ust += this.diger();
    $('#imk-ust').innerHTML = ust;
    $('#imk-alan').innerHTML = this.sahneHtml() + (s.res && s.kip === 'kesif' ? '<div class="imk-rozet" id="imk-rozet"></div>' : '') + '<div class="imk-yazi" id="imk-yazi"></div>';
    if (s.res) { this.fotoBagla(); this.fotoRozet(); }
    let alt = '<div class="imk-dugmeler">';
    if (s.kip === 'kesif') {
      alt += '<button class="btn" data-imk-tanit="1">📖 Mekanı tanıt</button>' +
        '<button class="btn go" data-imk-kip="bul">🔎 Bul bakalım</button>' +
        '<button class="btn go" data-imk-kip="test">📝 Test</button>';
      if (s.res) alt += '<button class="btn" data-imk-alan="1">' + (s.alan ? 'Alanları gizle' : 'Alanları göster') + '</button>' +
        '<button class="btn" data-imk-hepsi="1">' + (s.hepsi ? 'Tümünü gizle' : 'Tümünü numaralı göster') + '</button>' +
        '<button class="btn" data-imk-temizle="1">Tümünü temizle</button>';
    } else {
      alt += '<button class="btn" data-imk-oku="1">🔊 Tekrar dinle</button>' +
        '<button class="btn" data-imk-kip="kesif">↩ Keşfe dön</button>';
    }
    alt += '<button class="btn" data-imk-grup="' + m.g + '">Mekan listesi</button></div>';
    $('#imk-alt').innerHTML = alt;
  },
  /* ---- Resimli sahne: her nesnenin tıklama alanı kendi dış hattını izler (IMK_RESIM) ---- */
  fotoYol: function (d) {                                             /* nesnenin çokgen parçaları (yüzde koordinat) */
    if (d.p && d.p.length) { const l = Array.isArray(d.p[0][0]) ? d.p : [d.p]; if (l[0].length > 2) return l; }
    const a = d.a; return [[[a[0], a[1]], [a[2], a[1]], [a[2], a[3]], [a[0], a[3]]]];
  },
  fotoAlan: function (l) {                                            /* çokgenlerin gerçek alanı: sıralama ölçüsü */
    let t = 0;
    l.forEach(function (c) { let q = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; q += a[0] * b[1] - b[0] * a[1]; } t += Math.abs(q) / 2; });
    return t;
  },
  fotoHazirla: function (s) {                                         /* her nesneye sabit renk ve numara; büyükler altta, küçükler üstte */
    const anah = Object.keys(s.res.n), self = this;
    s.renk = {}; s.renkF = {}; s.num = {};
    anah.forEach(function (w, i) {
      const h = (i * 137.508) % 360, l = i % 2 ? 36 : 46;
      s.renk[w] = 'hsl(' + h.toFixed(0) + ' 72% ' + l + '%)'; s.renkF[w] = 'hsla(' + h.toFixed(0) + ',72%,' + l + '%,.16)'; s.num[w] = i + 1;
    });
    const al = {}; anah.forEach(function (w) { al[w] = self.fotoAlan(self.fotoYol(s.res.n[w])); });
    s.sira = anah.slice().sort(function (x, y) { return al[y] - al[x]; });
  },
  fotoHtml: function () {
    const s = this.st, self = this;
    let h = '<div class="imk-foto' + (s.kip !== 'kesif' ? ' gorevde' : '') + '" id="imk-sahne"><img alt="' + esc(s.m.tr) + '" src="kesif/' + s.m.id + '.webp" draggable="false">' +
      '<svg class="imk-kat" viewBox="0 0 100 100" preserveAspectRatio="none">';
    s.sira.forEach(function (w) {
      const d = s.res.n[w], pl = self.fotoYol(d), acik = s.kip === 'kesif' && !!s.bulunan[w];
      const ana = pl.slice().sort(function (x, y) { return self.fotoAlan([y]) - self.fotoAlan([x]); })[0];
      const cx = Math.max.apply(null, ana.map(function (q) { return q[0]; })), cy = Math.min.apply(null, ana.map(function (q) { return q[1]; }));
      const yol = pl.map(function (c) { return 'M' + c.map(function (q) { return q[0] + ' ' + q[1]; }).join('L') + 'Z'; }).join(' ');
      h += '<g class="imk-g' + (acik ? ' bulundu' : '') + '" data-w="' + esc(w) + '" style="--r:' + s.renk[w] + ';--rf:' + s.renkF[w] + '">' +
        '<path class="' + (acik ? 'bulundu ' : '') + (s.alan ? 'gor' : '') + '" d="' + yol + '" data-imk-nesne="' + esc(w) + '" vector-effect="non-scaling-stroke"></path>' +
        '<rect class="rz" x="' + (cx - 2.6).toFixed(1) + '" y="' + (cy - 1.3).toFixed(1) + '" width="5.2" height="4.4" rx="2.2" fill="' + s.renk[w] + '"></rect>' +
        '<text class="ad" x="' + cx.toFixed(1) + '" y="' + (cy + 0.95).toFixed(1) + '">' + s.num[w] + '</text></g>';
    });
    return h + '</svg></div>';
  },
  fotoBagla: function () {                                            /* çizilen grupları kelimeye göre bul (seçici kullanmadan) */
    const s = this.st, sh = $('#imk-sahne'); s.gm = {};
    if (!sh) return;
    Array.prototype.forEach.call(sh.querySelectorAll('g[data-w]'), function (g) { s.gm[g.dataset.w] = g; });
  },
  fotoIsaret: function (w, ac) {
    const g = this.st.gm[w]; if (!g) return;
    g.classList.toggle('bulundu', ac); const p = g.querySelector('path'); if (p) p.classList.toggle('bulundu', ac);
  },
  fotoSecili: function (w) {                                          /* dokunulan nesne kısa süre kalın çizilir */
    const s = this.st, sh = $('#imk-sahne'); if (!sh) return;
    Array.prototype.forEach.call(sh.querySelectorAll('path.secili'), function (x) { x.classList.remove('secili'); });
    const g = s.gm[w], p = g ? g.querySelector('path') : null; if (!p) return;
    p.classList.add('secili'); setTimeout(function () { p.classList.remove('secili'); }, 900);
  },
  fotoSay: function () {
    const s = this.st, e = $('#imk-ust') ? $('#imk-ust').querySelector('.imk-say') : null;
    if (e) e.textContent = Object.keys(s.bulunan).length + ' / ' + s.nes.length;
  },
  fotoKart: function (w, not) {
    const s = this.st, d = s.res.n[w];
    this.yaz('<div class="imk-kart-yazi">' + imkKirp(s, w, 64) + '<div><b>' + s.num[w] + '. ' + esc(w) + '</b><span>' + esc(imkTr(w)) + '</span>' +
      (d.ok ? '<span class="imk-ok">okunuşu: ' + esc(d.ok) + '</span>' : '') + (not ? '<span class="imk-ok">' + not + '</span>' : '') + '</div></div>');
  },
  fotoRozet: function () {                                            /* bulunan nesneler: numara + İngilizce ad + Türkçe; "Tümü" açıkken tam liste */
    const s = this.st, r = $('#imk-rozet'); if (!r) return;
    r.classList.toggle('tam', !!s.hepsi);
    r.innerHTML = Object.keys(s.res.n).filter(function (w) { return s.bulunan[w]; }).map(function (w) {
      const t = imkTr(w);
      if (s.hepsi) return '<span style="--r:' + s.renk[w] + '"><u>' + s.num[w] + '</u><em>' + esc(w) + '<i>' + esc(t) + '</i></em></span>';
      return '<span style="--r:' + s.renk[w] + '"><u>' + s.num[w] + '</u>' + esc(w) + ' <i>· ' + esc(t) + '</i></span>';
    }).join('');
  },
  fotoDokun: function (w) {
    const s = this.st; if (!s.res.n[w]) return;
    if (s.hepsi) { this.fotoSecili(w); this.fotoKart(w); this.soyle(w); return; }     /* "Tümü" açıkken dokunuş yalnız adı okutur */
    if (s.bulunan[w]) {                                               /* ikinci dokunuş işareti kaldırır */
      delete s.bulunan[w]; this.fotoIsaret(w, false); this.fotoKart(w, 'İşaret kaldırıldı.'); this.fotoSay(); this.fotoRozet(); return;
    }
    s.bulunan[w] = true; this.fotoIsaret(w, true); this.fotoSecili(w); this.fotoKart(w); this.soyle(w); this.fotoSay(); this.fotoRozet();
    if (!s.tam && Object.keys(s.bulunan).length >= s.esik) { s.tam = true; const self = this; setTimeout(function () { if (self.st === s) self.tamamla(); }, 2600); }
  },
  fotoDugme: function () {
    const s = this.st, a = $('[data-imk-alan]'), h = $('[data-imk-hepsi]');
    if (a) a.textContent = s.alan ? 'Alanları gizle' : 'Alanları göster';
    if (h) h.textContent = s.hepsi ? 'Tümünü gizle' : 'Tümünü numaralı göster';
  },
  fotoAlanDegis: function () {
    const s = this.st; s.alan = !s.alan;
    Array.prototype.forEach.call(($('#imk-sahne') || document).querySelectorAll('path[data-imk-nesne]'), function (p) { p.classList.toggle('gor', s.alan); });
    this.fotoDugme();
  },
  fotoHepsi: function () {                                            /* bütün nesneleri numarayla işaretle; adlar altta tam listede */
    const s = this.st, self = this; s.hepsi = !s.hepsi;
    Object.keys(s.res.n).forEach(function (w) { if (s.hepsi) s.bulunan[w] = true; else delete s.bulunan[w]; self.fotoIsaret(w, s.hepsi); });
    Ses.sus();
    this.yaz('<div class="imk-gorev">' + (s.hepsi ? 'Bütün nesneler numaralı işaretlendi. Adlar aşağıdaki listede; bir nesneye dokunursan okunur.' : 'İşaretler kaldırıldı. Bir nesneye dokun.') + '</div>');
    this.fotoSay(); this.fotoRozet(); this.fotoDugme();
  },
  fotoTemizle: function () {
    const s = this.st, self = this; s.bulunan = {}; s.hepsi = false; Ses.sus();
    Object.keys(s.gm).forEach(function (w) { self.fotoIsaret(w, false); });
    this.yaz('<div class="imk-gorev">Tüm işaretler temizlendi. Bir nesneye dokun.</div>');
    this.fotoSay(); this.fotoRozet(); this.fotoDugme();
  },
  /* "Diğer mekânlar": gruplar iç içe akordiyon; aynı anda tek grup açık kalır */
  diger: function () {
    const s = this.st, self = this;
    let h = '<div class="imk-diger' + (this.dAc ? ' acik' : '') + '"><button type="button" class="imk-dbas" data-imk-dac="1" aria-expanded="' + (this.dAc ? 'true' : 'false') + '">Diğer mekânlar <i>▾</i></button>' +
      '<div class="imk-dgov"><div class="imk-dic"><div class="imk-dgruplar">';
    IMK_GRUP.forEach(function (g) {
      const ms = IMK_MEKAN.filter(function (x) { return x.g === g; }); if (!ms.length) return;
      h += '<div class="imk-dg' + (s.m.g === g ? ' acik aktif' : '') + '"><button type="button" class="imk-dgbas" data-imk-dgrup="1"><span class="nok"></span><span>' + g + '</span><span class="gsay">' + ms.length + ' mekân</span><i>▸</i></button>' +
        '<div class="imk-dgo"><div class="imk-dgi"><div class="imk-dsec">' +
        ms.map(function (x) { return '<button type="button" data-imk-mekan="' + x.id + '"' + (x.id === s.m.id ? ' class="ac"' : '') + '>' + esc(x.tr) + '</button>'; }).join('') +
        '</div></div></div></div>';
    });
    return h + '</div><button type="button" class="imk-dkapa" data-imk-dac="1">▲ Mekânları gizle</button></div></div></div>';
  },
  dacDegis: function (e) {
    const k = e.target.closest('.imk-diger'); if (!k) return;
    this.dAc = !k.classList.contains('acik'); k.classList.toggle('acik', this.dAc);
    const b = k.querySelector('.imk-dbas'); if (b) b.setAttribute('aria-expanded', this.dAc ? 'true' : 'false');
  },
  dgrupDegis: function (e) {
    const g = e.target.closest('.imk-dg'), k = e.target.closest('.imk-diger'); if (!g || !k) return;
    const ac = !g.classList.contains('acik');
    Array.prototype.forEach.call(k.querySelectorAll('.imk-dg'), function (x) { x.classList.remove('acik'); });
    g.classList.toggle('acik', ac);
  },
  yaz: function (h) { const e = $('#imk-yazi'); if (e) e.innerHTML = h; },
  dokun: function (w) {
    const s = this.st; if (!s) return;
    if (s.kip === 'kesif') {
      if (s.res) return this.fotoDokun(w);
      const yeni = !s.bulunan[w]; s.bulunan[w] = true;
      this.yaz('<div class="imk-kart-yazi">' + imkGor(w, 64) + '<div><b>' + w + '</b><span>' + imkTr(w) + '</span></div></div>');
      const el = $('#imk-sahne') ? $('#imk-sahne').querySelector('[data-imk-nesne="' + w + '"]') : null;
      if (el) { el.classList.add('acik'); const et = el.querySelector('.imk-etiket'); if (et) et.textContent = w; }
      this.soyle(w);
      if (yeni) {
        const bs = Object.keys(s.bulunan).length;
        const b = $('#imk-ust').querySelector('b'); if (b) b.textContent = bs + ' / ' + s.nes.length;
        if (bs === s.nes.length) this.tamamla();
      }
      return;
    }
    if (s.kip === 'bul') return this.bulCevap(w);
    if (s.kip === 'test' && s.sec === 'resim') return this.testCevap(w);
  },
  soyle: function (w) {                                               /* önce İngilizce, sonra Türkçe */
    const tr = imkTr(w);
    if (Ses.dilVar && Ses.dilVar('en', w)) { const self = this; Ses.soyleDil(w, 'en', function () { Ses.soyle(tr, null, self.kar()); }, 0.6); }
    else Ses.soyle(tr + '.', null, this.kar());                       /* İngilizce ses ve kayıt yok: İngilizce sözcük Türkçe sese verilmez, yalnız Türkçesi söylenir */
  },
  tanit: function () {
    const s = this.st, m = s.m, self = this;
    this.yaz('<div class="imk-tanit"><p class="imk-tr">' + m.mt + '</p><p class="imk-ing">' + m.me + '</p></div>');
    Ses.soyle(m.mt, function () { if (Ses.dilVar && Ses.dilVar('en', m.me)) Ses.soyleDil(m.me, 'en', null, 0.78); }, this.kar());
  },
  tamamla: function () {
    const s = this.st, k = Kayit.al(); k.imk = k.imk || {}; k.imk[s.m.id] = k.imk[s.m.id] || {};
    k.imk[s.m.id].tam = true; Kayit.yaz(k);
    this.yaz(s.res ? '<div class="imk-kutla">🎉 Bu mekanda <b>' + s.esik + '</b> nesne keşfettin! İstersen devam et, istersen test ile dene.</div>'
      : '<div class="imk-kutla">🎉 Bu mekandaki <b>' + s.m.n.length + '</b> nesnenin hepsini keşfettin! Şimdi test ile dene.</div>');
    if (typeof Odul !== 'undefined' && Odul.ver) Odul.ver('kesif');
    Ses.soyle(s.res ? 'Tebrikler! Bu mekanda ' + s.esik + ' nesne keşfettin.' : 'Tebrikler! Bu mekandaki bütün nesneleri keşfettin.', null, this.kar());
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
    if (Ses.dilVar && Ses.dilVar('en', 'Find the ' + w)) Ses.soyleDil('Find the ' + w, 'en', null, 0.65);
    else Ses.soyle('Ekrandaki nesneyi bul.', null, this.kar());      /* İngilizce sözcük Türkçe sese verilmez */
  },
  bulCevap: function (w) {
    const s = this.st, dogru = s.liste[s.i];
    if (w === dogru) {
      s.puan += 10; s.dogru++;
      if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-ok', [[523, .1], [659, .1], [784, .14]]);
      this.yaz('<div class="imk-gorev dogru">✓ ' + w + ' — ' + imkTr(w) + '</div>');
      if (s.res) { this.fotoIsaret(w, true); this.fotoSecili(w); }
      else {
        const el = $('#imk-sahne').querySelector('[data-imk-nesne="' + w + '"]');
        if (el) { el.classList.add('acik', 'dogru'); const et = el.querySelector('.imk-etiket'); if (et) et.textContent = w; }
      }
      s.i++;
      const self = this; setTimeout(function () { self.ciz(); self.soru(); }, 900);
    } else {
      if (typeof OyunSes !== 'undefined') OyunSes.kisa('imk-no', [[300, .14, .26], [200, .2, .24]], 'sawtooth');
      this.yaz('<div class="imk-gorev yanlis">✗ Bu <b>' + w + '</b> (' + imkTr(w) + '). Aradığımız: <b>' + dogru + '</b></div>');
    }
  },
  /* ---- Test ---- */
  testKur: function (m) {
    const n = this.st.nes, liste = [], tur = ['resim-kelime', 'kelime-resim', 'turkce-kelime'];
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
      h = '<div class="imk-soru"><div class="imk-soru-gor">' + imkGor(q.w, 96) + '</div><p>Bu nesnenin İngilizcesi hangisi?</p>' +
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
    else if (Ses.dilVar && Ses.dilVar('en', q.w)) Ses.soyleDil(q.w, 'en', null, 0.6);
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
      let b = e.target.closest('[data-imk-dac]'); if (b) return self.dacDegis(e);
      b = e.target.closest('[data-imk-dgrup]'); if (b) return self.dgrupDegis(e);
      b = e.target.closest('[data-imk-alan]'); if (b) return self.fotoAlanDegis();
      b = e.target.closest('[data-imk-hepsi]'); if (b) return self.fotoHepsi();
      b = e.target.closest('[data-imk-temizle]'); if (b) return self.fotoTemizle();
      b = e.target.closest('[data-imk-grup]'); if (b) return self.grup(b.dataset.imkGrup);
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
    /* Fare bir nesnenin üzerinde kısa süre durunca adı okunur (İngilizce, sonra Türkçe); hızla geçerken okunmaz. */
    let hovW = '', hovT = 0;
    if (gv) {
      gv.addEventListener('pointerover', function (e) {
        const s = self.st; if (e.pointerType !== 'mouse' || !s || !s.res || s.kip !== 'kesif') return;
        const y = e.target.closest ? e.target.closest('path[data-imk-nesne]') : null, w = y ? y.dataset.imkNesne : '';
        if (w === hovW) return;
        hovW = w; clearTimeout(hovT);
        if (!w) return;
        hovT = setTimeout(function () { if (self.st === s && s.res.n[w]) self.soyle(w); }, 280);
      });
      gv.addEventListener('pointerleave', function () { hovW = ''; clearTimeout(hovT); });
    }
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
