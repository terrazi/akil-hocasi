/* ============================================================================================================
   EĞİTİM OYUNLARI — Teneffüs Arası'nın bir bölümü. İki grup vardır:
   • İngilizce oyunları (resimli eşleştirme, dinle-bul, cümle kurma, kategori sepeti)
   • Kur'an öğretimi oyunları (harf avı, harf hafızası, nokta dedektifi, hece atölyesi)
   Oyunlar kısa turlar hâlinde oynanır, puan tutar ve her turda yanlışları tekrar sorar.
   Tasarımda kanıtlanmış öğrenme mekanikleri kullanıldı: eşleştirme/hafıza (harf ve kelime tanıma),
   süreli tanıma avı (hızlı okuma) ve sınıflandırma (anlam gruplama).
   ============================================================================================================ */
/* MANTIK-BAS */
const EO_OYUN = [
  { k: 'harfav', grup: 'kuran', ad: 'Oku ve Bul', simge: '🎯', soz: 'Söyleneni ekranda hızlıca bul — harf, hece, işaret ya da kelime.', sev: true },
  { k: 'hafiza', grup: 'kuran', ad: 'Okuma Hafızası', simge: '🧠', soz: 'Arapça yazıyı okunuşuyla eşleştir.', sev: true },
  { k: 'nokta', grup: 'kuran', ad: 'Dedektif', simge: '🔍', soz: 'Benzer harfleri noktasından, işaretleri biçiminden ayır.' },
  { k: 'hece', grup: 'kuran', ad: 'Okuma Atölyesi', simge: '🔤', soz: 'Gördüğünü doğru oku: hece, işaret ve kelime.', sev: true },
  { k: 'eslestir', grup: 'ing', ad: 'Resimli Kelime Eşleştirme', simge: '🖼️', soz: 'Resme bak, İngilizce kelimeyi seç.' },
  { k: 'dinle', grup: 'ing', ad: 'Dinle ve Bul', simge: '🔊', soz: 'Kelimeyi dinle, doğru resme dokun.' },
  { k: 'cumle', grup: 'ing', ad: 'Cümle Kur', simge: '🧩', soz: 'Karışık kelimeleri doğru sıraya diz.' },
  { k: 'sepet', grup: 'ing', ad: 'Kategori Sepeti', simge: '🧺', soz: 'Kelimeleri doğru sepete at.' }
];
const EO_SEPET = [
  { ad: 'Animals', tr: 'Hayvanlar', k: ['cat', 'dog', 'bird', 'fish', 'horse', 'cow', 'sheep', 'rabbit', 'lion', 'bear'] },
  { ad: 'Food', tr: 'Yiyecekler', k: ['bread', 'cheese', 'apple', 'banana', 'milk', 'egg', 'rice', 'cake', 'soup', 'honey'] },
  { ad: 'School', tr: 'Okul', k: ['book', 'pencil', 'ruler', 'bag', 'desk', 'board', 'teacher', 'notebook', 'eraser', 'chair'] },
  { ad: 'Clothes', tr: 'Giysiler', k: ['shirt', 'shoe', 'hat', 'coat', 'sock', 'dress', 'scarf', 'glove', 'skirt', 'boot'] },
  { ad: 'Home', tr: 'Ev', k: ['bed', 'sofa', 'table', 'lamp', 'door', 'window', 'mirror', 'carpet', 'fridge', 'towel'] }
];
const EO_SEVIYE = [
  { k: 'harf', ad: 'Harfler', soz: '28 harfi tanı', simge: 'ا' },
  { k: 'hece', ad: 'Harekeli heceler', soz: 'üstün, esre, ötre', simge: 'بَ' },
  { k: 'isaret', ad: 'Okuma işaretleri', soz: 'cezm, şedde, tenvin, med', simge: 'بّ' },
  { k: 'kelime', ad: 'Kelimeler', soz: 'kısa kelimeleri oku', simge: 'كِتَاب' },
  { k: 'karisik', ad: 'Karışık', soz: 'hepsinden birlikte', simge: '✨' }
];
/* Arapça yazının türü: harekesiz tek harf → harf; hareke, şedde, cezm ya da tenvin taşıyan en çok iki harflik yazı → hece (harf değil);
   yalnız işaret → işaret. Kelime havuzundaki öğeler zaten "kelime" etiketlidir. */
function eoTur(g) {
  const s = String(g), harekeli = /[\u064B-\u0652\u0670]/.test(s), taban = s.replace(/[^\u0621-\u064A\u0671-\u06D3]/g, '');
  if (!taban.length) return 'işaret';
  if (harekeli) return taban.length <= 2 ? 'hece' : 'kelime';
  return taban.length <= 1 ? 'harf' : 'kelime';
}
const EO_TUR_EK = { 'harf': 'harfini', 'hece': 'hecesini', 'kelime': 'kelimesini', 'işaret': 'işaretini' };
function eoHavuz(sev) {                                              /* [arapça, okunuş, açıklama, tür etiketi] */
  const al = function (t, etiket) { return (typeof t === 'undefined' || !t) ? [] : t.map(function (x) { return [x[0], x[1], x[2] || '', etiket || '']; }); };
  if (sev === 'harf') return (typeof AR_HARF !== 'undefined' && AR_HARF) ? AR_HARF.map(function (x) { return [x[0], x[1], (x[2] || '') && ('Türkçedeki ' + x[2] + ' sesine yakındır.'), 'harf']; }) : [];
  if (sev === 'hece') return al(typeof AR_HECE !== 'undefined' ? AR_HECE : null, 'hece');
  if (sev === 'isaret') return [].concat(
    al(typeof AR_CEZM !== 'undefined' ? AR_CEZM : null),
    al(typeof AR_SEDDE !== 'undefined' ? AR_SEDDE : null),
    al(typeof AR_TENVIN !== 'undefined' ? AR_TENVIN : null),
    al(typeof AR_MED !== 'undefined' ? AR_MED : null));
  if (sev === 'kelime') return al(typeof AR_KELIME !== 'undefined' ? AR_KELIME : null, 'kelime');
  return [].concat(eoHavuz('harf'), eoHavuz('hece'), eoHavuz('isaret'), eoHavuz('kelime'));
}
function eoSeviyeAd(k) { const s = EO_SEVIYE.filter(function (x) { return x.k === k; })[0]; return s ? s.ad : ''; }
function eoKaristir(a) { const d = a.slice(); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
function eoHarfler() { return (typeof AR_HARF !== 'undefined' && AR_HARF) ? AR_HARF : []; }
function eoHeceler() { return (typeof AR_HECE !== 'undefined' && AR_HECE) ? AR_HECE : []; }
function eoNoktaCift() {                                             /* benzer harf çiftleri ve farkları */
  return [
    ['ب', 'be', 'altında bir nokta'], ['ت', 'te', 'üstünde iki nokta'], ['ث', 'se', 'üstünde üç nokta'],
    ['ج', 'cim', 'içinde bir nokta'], ['ح', 'ha', 'noktasız'], ['خ', 'hı', 'üstünde bir nokta'],
    ['د', 'dal', 'noktasız'], ['ذ', 'zel', 'üstünde bir nokta'], ['ر', 'ra', 'noktasız'], ['ز', 'ze', 'üstünde bir nokta'],
    ['س', 'sin', 'noktasız'], ['ش', 'şın', 'üstünde üç nokta'], ['ص', 'sad', 'noktasız'], ['ض', 'dad', 'üstünde bir nokta'],
    ['ط', 'tı', 'noktasız'], ['ظ', 'zı', 'üstünde bir nokta'], ['ع', 'ayın', 'noktasız'], ['غ', 'gayın', 'üstünde bir nokta'],
    ['ف', 'fe', 'üstünde bir nokta'], ['ق', 'kaf', 'üstünde iki nokta'], ['ن', 'nun', 'üstünde bir nokta'], ['ي', 'ye', 'altında iki nokta']
  ];
}
/* MANTIK-SON */
const EgOyun = {
  kod: 'eo', st: null, oyun: '', grup: '',
  ac: function (grup) { this.st = null; this.oyun = ''; this.grup = grup || ''; Masa.ac(this); this.liste(); },
  dur: function () { Ses.sus(); if (this.sayac) { clearInterval(this.sayac); this.sayac = null; } },
  liste: function () {
    this.dur(); this.st = null; this.oyun = '';
    const kay = Kayit.al().eo || {}, tek = this.grup;                /* ana ekrandan gelindiyse yalnız o grubun oyunları */
    Masa.skor('<b>' + (tek === 'ing' ? 'İngilizce Oyunları' : tek === 'kuran' ? 'Arapça Oyunları' : 'Eğitim Oyunları') +
      '</b><span>' + (tek === 'ing' ? 'kelime, dinleme, cümle' : tek === 'kuran' ? 'harf, hece, kelime okuma' : 'İngilizce ve Arapça') + '</span>');
    Masa.ipucu('Bir oyuna dokun; her oyun kısa turlar hâlinde oynanır.');
    const grup = function (g, baslik, aciklama) {
      return '<h3 class="eo-grup">' + baslik + '</h3><p class="eo-not">' + aciklama + '</p><div class="eo-izgara">' +
        EO_OYUN.filter(function (o) { return o.grup === g; }).map(function (o) {
          const en = (kay[o.k] || {}).en || 0;
          return '<button class="eo-kart" data-ms="oyun" data-k="' + o.k + '"><span class="eo-simge">' + (ikonCiz((o.grup === 'ing' ? 'io_' : 'eo_') + o.k, 44) || e3d(o.simge, 44)) + '</span>' +
            '<span class="eo-ad"><b>' + o.ad + '</b><i>' + o.soz + '</i>' + (en ? '<small>en iyi ' + en + ' puan</small>' : '') + '</span></button>';
        }).join('') + '</div>';
    };
    const ar = grup('kuran', (ikonCiz('bas_arapca', 30) || e3d('📖', 30)) + ' Arapça Oyunları', 'Harfleri tanı, benzerlerini ayır, harekeli heceleri oku.');
    const ing = grup('ing', (ikonCiz('bas_ingoyun', 30) || e3d('🔤', 30)) + ' İngilizce Oyunları', 'Kelime, dinleme ve cümle kurma; sonra kelimeleri gruplara ayır.');
    $('#ms-alan').innerHTML = '<div class="eo-liste">' + (tek === 'ing' ? ing : tek === 'kuran' ? ar : ar + ing) + '</div>';
    Masa.pano('');
  },
  dugme: function (is, b) {
    if (is === 'oyun') return this.basla(b && b.dataset.k);
    if (is === 'sev') return this.basla(b && b.dataset.k, b && b.dataset.s);
    if (is === 'liste') return this.liste();
    if (is === 'devam') return this.soru();
    if (is === 'yeniden') return this.basla(this.oyun, this.sev);
  },
  basla: function (k, sev) {
    const o = EO_OYUN.filter(function (x) { return x.k === k; })[0]; if (!o) return this.liste();
    this.grup = o.grup;                                              /* oyun bitince aynı grubun listesine dönülür */
    if (o.grup === 'ing' && k !== 'sepet') { Masa.kapat(); IngOyun.ac(k); return; }
    if (o.sev && !sev) return this.seviyeSor(k);
    this.oyun = k; this.sev = sev || 'harf';
    this.st = { k: k, sev: this.sev, i: 0, n: 10, puan: 0, dogru: 0, yanlis: [], kilit: false };
    if (k === 'hafiza') return this.hafizaKur();
    this.soru();
  },
  seviyeSor: function (k) {                                          /* ders ilerledikçe daha ileri düzey okuma */
    const o = EO_OYUN.filter(function (x) { return x.k === k; })[0] || {};
    const liste = EO_SEVIYE.filter(function (x) { return x.k === 'karisik' || eoHavuz(x.k).length >= 6; });
    Masa.skor('<b>' + o.simge + ' ' + o.ad + '</b><span>Seviye seç</span>'); Masa.ipucu('Dersin hangi bölümünü çalışmak istersin?');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hedef">Seviye seç</div><div class="eo-izgara">' +
      liste.map(function (x) {
        return '<button class="eo-kart" data-ms="sev" data-k="' + k + '" data-s="' + x.k + '">' +
          '<span class="eo-simge ko-ar">' + x.simge + '</span>' +
          '<span class="eo-ad"><b>' + x.ad + '</b><i>' + x.soz + '</i><small>' + eoHavuz(x.k).length + ' öge</small></span></button>';
      }).join('') + '</div></div>';
    Masa.pano('');
  },
  bitti: function () {
    const s = this.st, o = EO_OYUN.filter(function (x) { return x.k === s.k; })[0] || {};
    const kay = Kayit.al(); kay.eo = kay.eo || {}; kay.eo[s.k] = kay.eo[s.k] || { kez: 0, en: 0 };
    kay.eo[s.k].kez++; if (s.puan > kay.eo[s.k].en) kay.eo[s.k].en = s.puan; Kayit.yaz(kay);
    Masa.pano('<h2>' + o.simge + ' ' + o.ad + ' bitti</h2><p><b>' + s.puan + '</b> puan · ' + s.dogru + ' doğru</p>' +
      (s.yanlis.length ? '<p class="small">Tekrar bak: ' + s.yanlis.slice(0, 6).map(esc).join(' · ') + '</p>' : '<p class="small">Hiç yanlışın yok!</p>') +
      '<div class="orta"><button class="btn go" data-ms="yeniden">Yeniden oyna</button><button class="btn" data-ms="liste">Oyun listesi</button></div>');
    if (typeof Odul !== 'undefined' && Odul.ver && s.puan >= 70) Odul.ver('egitim');
  },
  cevap: function (dogruMu, aciklama, dogruYazi, sonra) {
    const s = this.st; if (!s || s.kilit) return;
    s.kilit = true;
    if (typeof sonra === 'function') { try { sonra(); } catch (e) { /* ses yoksa sessiz */ } }
    if (dogruMu) { s.puan += 10; s.dogru++; OyunSes.kisa('eo-ok', [[523, .09], [659, .09], [784, .14]]); }
    else { s.yanlis.push(dogruYazi); OyunSes.kisa('eo-no', [[300, .13, .26], [200, .18, .24]], 'sawtooth'); }
    Masa.ipucu('<span class="' + (dogruMu ? 'eo-iyi' : 'eo-kotu') + '">' + (dogruMu ? '✓ Doğru! ' : '✗ Doğrusu: ' + esc(dogruYazi) + '. ') + esc(aciklama || '') + '</span>');
    const self = this;
    setTimeout(function () { s.kilit = false; s.i++; if (s.i >= s.n) self.bitti(); else self.soru(); }, typeof sonra === 'function' ? 2300 : 1150);
  },
  ust: function () {
    const s = this.st, o = EO_OYUN.filter(function (x) { return x.k === s.k; })[0] || {};
    Masa.skor('<b>' + o.simge + ' ' + o.ad + '</b><span>Soru ' + Math.min(s.i + 1, s.n) + ' / ' + s.n + ' · Puan ' + s.puan + '</span>');
  },
  soru: function () {
    const s = this.st; if (!s) return;
    if (s.i >= s.n) return this.bitti();
    this.ust(); Masa.pano('');
    if (s.k === 'harfav') return this.harfAv();
    if (s.k === 'nokta') return this.noktaSoru();
    if (s.k === 'hece') return this.heceSoru();
    if (s.k === 'sepet') return this.sepetSoru();
  },
  /* 1) Harf Avı: söylenen harfi ızgarada bul */
  harfAv: function () {
    const h = eoHavuz(this.st.sev || 'harf'); if (!h.length) return this.liste();
    const uzun = (this.st.sev === 'kelime' || this.st.sev === 'karisik');
    const sec = eoKaristir(h).slice(0, uzun ? 8 : 12), hedef = sec[Math.floor(Math.random() * sec.length)];
    const self = this;
    const tur = hedef[3] || eoTur(hedef[0]);                         /* harekeli yazı hece, uzun yazı kelime: "harf" denmez */
    Masa.ipucu('Aranan ' + tur + ': <b>' + esc(hedef[1]) + '</b> — ızgarada bul ve dokun.');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hedef">Aranan ' + tur + ': <b>' + esc(hedef[1]) + '</b></div>' +
      '<div class="eo-izgara-harf' + (uzun ? ' genis' : '') + '">' + sec.map(function (x) {
        return '<button class="eo-harf" data-eo-harf="' + esc(x[1]) + '"><span class="ko-ar">' + esc(x[0]) + '</span></button>';
      }).join('') + '</div></div>';
    this.hedefAd = hedef[1];
    if (Ses.dilVar && Ses.dilVar('ar')) Ses.soyleDil(hedef[0], 'ar', null, 0.62); else Ses.soyle(hedef[1] + ' ' + (EO_TUR_EK[tur] || 'yazısını') + ' bul.', null, Ayar.kar('kur'));
    this.tiklaHarf = function (ad) { self.cevap(ad === hedef[1], hedef[2] || (hedef[0] + ' → ' + hedef[1]), hedef[1]); };
  },
  /* 2) Harf Hafızası: harf ile adını eşleştir */
  hafizaKur: function () {
    const sev = this.sev || 'harf', havuz = eoHavuz(sev);
    const gor = {}, tekil = havuz.filter(function (x) { if (gor[x[1]]) return false; gor[x[1]] = 1; return !!x[0] && !!x[1]; });
    const h = eoKaristir(tekil).slice(0, 8);
    const kartlar = eoKaristir(h.map(function (x) { return { t: 'ar', v: x[0], e: x[1] }; }).concat(h.map(function (x) { return { t: 'tr', v: x[1], e: x[1] }; })));
    this.st = { k: 'hafiza', sev: sev, n: h.length, i: 0, puan: 0, dogru: 0, yanlis: [], kilit: false, kart: kartlar, acik: [], bulunan: {} };
    this.hafizaCiz();
    Masa.ipucu(sev === 'hece' ? 'Aynı hecenin yazısı ile okunuşunu bul; ikisini açarsan eşleşir.' : sev === 'kelime' ? 'Aynı kelimenin yazısı ile okunuşunu bul; ikisini açarsan eşleşir.' : sev === 'harf' ? 'Aynı harfin yazısı ile adını bul; ikisini açarsan eşleşir.' : 'Aynı yazının görünüşü ile okunuşunu bul; ikisini açarsan eşleşir.');
  },
  hafizaCiz: function () {
    const s = this.st;
    Masa.skor('<b>🧠 Okuma Hafızası</b><span>' + eoSeviyeAd(s.sev || 'harf') + ' · Bulunan ' + Object.keys(s.bulunan).length + ' / ' + s.n + ' · Puan ' + s.puan + '</span>');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hafiza">' + s.kart.map(function (k, i) {
      const acik = s.acik.indexOf(i) >= 0 || s.bulunan[k.e];
      return '<button class="eo-kart-h' + (acik ? ' acik' : '') + (s.bulunan[k.e] ? ' bitti' : '') + '" data-eo-kart="' + i + '">' +
        (acik ? (k.t === 'ar' ? '<span class="ko-ar">' + esc(k.v) + '</span>' : '<span class="eo-tr">' + esc(k.v) + '</span>') : '<span class="eo-arka">؟</span>') + '</button>';
    }).join('') + '</div></div>';
  },
  hafizaTikla: function (i) {
    const s = this.st; if (!s || s.kilit) return;
    const k = s.kart[i]; if (!k || s.bulunan[k.e] || s.acik.indexOf(i) >= 0) return;
    s.acik.push(i); this.hafizaCiz();
    if (s.acik.length < 2) return;
    const a = s.kart[s.acik[0]], b = s.kart[s.acik[1]], self = this;
    if (a.e === b.e && a.t !== b.t) {
      s.bulunan[a.e] = 1; s.puan += 10; s.dogru++; s.acik = [];
      OyunSes.kisa('eo-ok', [[523, .09], [659, .09], [784, .14]]);
      this.hafizaCiz();
      if (Object.keys(s.bulunan).length >= s.n) { s.i = s.n; this.bitti(); }
      return;
    }
    s.kilit = true; OyunSes.kisa('eo-no', [[300, .12, .24]], 'sawtooth');
    setTimeout(function () { s.acik = []; s.kilit = false; self.hafizaCiz(); }, 900);
  },
  /* 3) Nokta Dedektifi: noktasına göre harfi seç */
  noktaSoru: function () {
    if (Math.random() < 0.4) { const i = this.isaretSoru(); if (i) return; }
    const l = eoNoktaCift(), hedef = l[Math.floor(Math.random() * l.length)];
    const yanlis = eoKaristir(l.filter(function (x) { return x[1] !== hedef[1]; })).slice(0, 3);
    const sec = eoKaristir([hedef].concat(yanlis));
    const self = this;
    Masa.ipucu('Noktasına dikkat et.');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hedef">Hangi harfin <b>' + esc(hedef[2]) + '</b> vardır?</div>' +
      '<div class="eo-izgara-harf">' + sec.map(function (x) {
        return '<button class="eo-harf" data-eo-nokta="' + esc(x[1]) + '"><span class="ko-ar">' + esc(x[0]) + '</span><span class="eo-tr">' + esc(x[1]) + '</span></button>';
      }).join('') + '</div></div>';
    this.tiklaNokta = function (ad) { self.cevap(ad === hedef[1], hedef[1] + ' harfinde ' + hedef[2] + ' vardır.', hedef[1]); };
  },
  isaretSoru: function () {                                          /* ileri düzey: cezm, şedde, tenvin, med işaretlerini tanı */
    const gruplar = [
      ['cezm', typeof AR_CEZM !== 'undefined' ? AR_CEZM : null, 'Cezm, harfin üstündeki küçük dairedir; harf harekesiz okunur.'],
      ['şedde', typeof AR_SEDDE !== 'undefined' ? AR_SEDDE : null, 'Şedde, harfin iki kez okunduğunu gösterir.'],
      ['tenvin', typeof AR_TENVIN !== 'undefined' ? AR_TENVIN : null, 'Tenvin, harekenin iki kez yazılmasıdır; sonuna "n" sesi eklenir.'],
      ['med', typeof AR_MED !== 'undefined' ? AR_MED : null, 'Med, sesin uzatılarak okunmasıdır.']
    ].filter(function (g) { return g[1] && g[1].length; });
    if (gruplar.length < 2) return false;
    const kar = eoKaristir(gruplar), dogruG = kar[0];
    const dogru = dogruG[1][Math.floor(Math.random() * dogruG[1].length)];
    const yanlislar = kar.slice(1, 4).map(function (g) { return g[1][Math.floor(Math.random() * g[1].length)]; });
    const sec = eoKaristir([dogru].concat(yanlislar));
    const self = this;
    Masa.ipucu('İşarete dikkat et.');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hedef">Hangisinde <b>' + esc(dogruG[0]) + '</b> vardır?</div>' +
      '<div class="eo-izgara-harf">' + sec.map(function (x) {
        return '<button class="eo-harf" data-eo-nokta="' + esc(x[1]) + '"><span class="ko-ar">' + esc(x[0]) + '</span><span class="eo-tr">' + esc(x[1]) + '</span></button>';
      }).join('') + '</div></div>';
    this.tiklaNokta = function (ad) { self.cevap(ad === dogru[1], dogruG[2], dogru[1]); };
    return true;
  },
  /* 4) Okuma Atölyesi: harekeli hecenin okunuşunu seç */
  heceSoru: function () {
    const l = eoHavuz(this.st.sev === 'harf' ? 'hece' : (this.st.sev || 'hece')); if (!l.length) return this.liste();
    const hedef = l[Math.floor(Math.random() * l.length)];
    const yanlis = eoKaristir(l.filter(function (x) { return x[1] !== hedef[1]; })).slice(0, 3).map(function (x) { return x[1]; });
    const sec = eoKaristir([hedef[1]].concat(yanlis));
    const self = this;
    /* Soru sorulurken ekrandaki Arapça yazı SESLİ OKUNMAZ: okunuşunu söylemek cevabı vermek olur. Soru Türkçe sesle,
       "ekranda gördüğünüz metnin doğru okunuşu" biçiminde sorulur; Arapça okunuş, cevap verildikten SONRA pekiştirme olarak duyulur. */
    const soruMetni = 'Hangisi ekranda gördüğünüz metnin doğru okunuşudur?';
    Masa.ipucu(soruMetni);
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-hedef">' + soruMetni + '</div><div class="eo-buyuk-ar"><span class="ko-ar">' + esc(hedef[0]) + '</span></div>' +
      '<div class="eo-secenek">' + sec.map(function (x) { return '<button class="btn" data-eo-hece="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div></div>';
    Ses.soyle(soruMetni, null, Ayar.kar('kur'));
    this.tiklaHece = function (v) {
      const arSesli = !!(Ses.dilVar && Ses.dilVar('ar'));
      self.cevap(v === hedef[1], hedef[2] || (hedef[0] + ' → ' + hedef[1]), hedef[1], arSesli ? function () { Ses.soyleDil(hedef[0], 'ar', null, 0.6); } : null);   /* doğru okunuş, cevaptan sonra */
    };
  },
  /* 5) Kategori Sepeti: İngilizce kelimeyi doğru gruba at */
  sepetSoru: function () {
    const g = eoKaristir(EO_SEPET).slice(0, 3), dogruG = g[Math.floor(Math.random() * g.length)];
    const kelime = dogruG.k[Math.floor(Math.random() * dogruG.k.length)];
    const self = this;
    const gorsel = (typeof kk4Var === 'function' && kk4Var(kelime)) ? kk4Ciz(kelime, 100)
      : (typeof kk3Var === 'function' && kk3Var(kelime)) ? kk3Ciz(kelime, 100)
      : (typeof kkSahneVar === 'function' && kkSahneVar(kelime)) ? kkSahne(kelime, 100)
      : (typeof kkVar === 'function' && kkVar(kelime)) ? kkCiz(kelime, 100) : '';
    Masa.ipucu('Kelimeyi doğru sepete at.');
    $('#ms-alan').innerHTML = '<div class="eo-sahne"><div class="eo-sepet-kelime">' + gorsel + '<b>' + esc(kelime) + '</b>' +
      (typeof kkTr === 'function' && kkTr(kelime) ? '<i>' + esc(kkTr(kelime)) + '</i>' : '') + '</div>' +
      '<div class="eo-sepetler">' + eoKaristir(g).map(function (x) {
        return '<button class="eo-sepet" data-eo-sepet="' + esc(x.ad) + '">🧺<b>' + esc(x.ad) + '</b><i>' + esc(x.tr) + '</i></button>';
      }).join('') + '</div></div>';
    if (Ses.dilVar && Ses.dilVar('en', kelime)) Ses.soyleDil(kelime, 'en', null, 0.6);
    this.tiklaSepet = function (ad) { self.cevap(ad === dogruG.ad, kelime + ' → ' + dogruG.ad + ' (' + dogruG.tr + ')', dogruG.ad); };
  },
  tikla: function (e) {
    /* liste ve seviye ekranlarının düğmeleri oyun alanında duruyor: Masa yalnız panodaki data-ms'i dağıtır,
       bu yüzden alandaki data-ms düğmelerini burada karşılıyoruz. */
    let b = e.target.closest('[data-ms]');
    if (b) { const is = b.dataset.ms; return is === 'cik' ? Masa.kapat() : this.dugme(is, b); }
    b = e.target.closest('[data-eo-harf]'); if (b && this.tiklaHarf) return this.tiklaHarf(b.dataset.eoHarf);
    b = e.target.closest('[data-eo-nokta]'); if (b && this.tiklaNokta) return this.tiklaNokta(b.dataset.eoNokta);
    b = e.target.closest('[data-eo-hece]'); if (b && this.tiklaHece) return this.tiklaHece(b.dataset.eoHece);
    b = e.target.closest('[data-eo-sepet]'); if (b && this.tiklaSepet) return this.tiklaSepet(b.dataset.eoSepet);
    b = e.target.closest('[data-eo-kart]'); if (b) return this.hafizaTikla(+b.dataset.eoKart);
  }
};

/* ---------- ana ekran: Kur'an Öğretimi Oyunları kartı ---------- */
function kuranOyunKartCiz() {
  const el = $('#a-kuranoyun'); if (!el) return;
  if (Ayar.kuran && Ayar.kuran().acik === false) { el.hidden = true; el.innerHTML = ''; return; }
  const liste = EO_OYUN.filter(function (o) { return o.grup === 'kuran'; });
  if (!liste.length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const kay = (Kayit.al().eo) || {};
  el.innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_arapca', 30) || e3d('\u{1F4D6}', 30)) + ' Arapça Oyunları</h2>' +
    '<p class="small">Harfleri tanı, benzerlerini ayır, harekeli heceleri oku.</p><div class="io-mini">' +
    liste.map(function (o) {
      const e = kay[o.k];
      return '<button class="io-mini-karo" data-ko-oyun="' + o.k + '">' + (ikonCiz('eo_' + o.k, 46) || e3d(o.simge, 46)) + '<b>' + o.ad + '</b>' + (e && e.en ? '<span>' + e.en + ' puan</span>' : '') + '</button>';
    }).join('') + '</div></div>';
}
