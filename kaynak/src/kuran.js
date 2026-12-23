/* ============================================================================================================
   KUR'AN OKUMA ALIŞTIRMASI — adım adım okuma takibi.
   • Harfler, harekeli heceler, cezm-şedde-tenvin-med örnekleri, kelimeler ve sûreler ayrı ayrı çalışılır.
   • "Oku" düğmesine basınca sıra sırayla ilerler: okunan öge büyür ve rengi değişir; altında Türkçe okunuşu yazar.
   • Hız ibresi ile okuma hızı ayarlanır; her adımda ses (cihazda Arapça ses varsa Arapça, yoksa Türkçe okunuş) verilir.
   • Arapça sağdan sola aktığı için satırlar da sağdan sola dizilir. Yazılar büyüktür; öge kutuları sabit
     ölçüdedir, bu yüzden okuma sırasında sayfada kayma olmaz.
   ============================================================================================================ */
/* MANTIK-BAS */
/* Gerçek kâri kaydı (izinli mp3) verilirse buraya 'sureNo_ayetNo': 'kuran/001_001.mp3' biçiminde eklenir; kayıt varsa
   cihaz sesi yerine o çalınır. Boşken tüm okuma cihazın sesiyle yapılır. */
const KO_KAYIT = {};
const KO_NOT = 'Cihazın sesi tecvitli kıraat değildir; doğru okuyuşu öğretmeninden veya kâri kaydından dinle.';
/* Arapça ses cihazda yoksa Arapça yazı okunamaz; yalnız Türkçe okunuşu söylenir. Bu durum açıkça yazılır. */
function koNot() {
  return KO_NOT + (Ses.var && Ses.turkce() && !Ses.engelli() && !Ses.dilVar('ar')
    ? ' <b>Bu tablette Arapça ses yüklü değil:</b> Arapça yazılar Türkçe sesle okunmaz, yalnız Türkçe okunuşları söylenir. Doğru telaffuz için Arapça ses verisini yükleyin (Ayarlar \u2192 Erişilebilirlik \u2192 Metin okuma \u2192 Dil).' : '');
}
const KO_HIZ = [2600, 2100, 1700, 1400, 1150, 950, 800];             /* ibre kademeleri: bir öge için süre (ms) */
const KO_BOLUM = [
  { k: 'harf', ad: 'Harfler', alt: '28 harfi adıyla tanı', simge: 'ا' },
  { k: 'hece', ad: 'Harekeli heceler', alt: 'üstün, esre, ötre', simge: 'بَ' },
  { k: 'isaret', ad: 'Cezm · şedde · tenvin · med', alt: 'okuma işaretleri', simge: 'بّ' },
  { k: 'kelime', ad: 'Kelimeler', alt: 'kısa kelimeleri oku', simge: 'كِتَاب' },
  { k: 'sure', ad: 'Sûreler', alt: 'âyet âyet takip et', simge: 'سُورَة' },
  { k: 'nsure', ad: 'Namaz Sûreleri', alt: 'namazda okunan sûreler', simge: 'صَلَاة' },
  { k: 'dua', ad: 'Namaz Duaları', alt: 'Sübhâneke, Ettehiyyâtü, Kunut…', simge: 'دُعَاء' },
  { k: 'dinle', ad: 'Kur\u2019an Dinle', alt: '114 sûreyi kâriden dinle', simge: 'ٱلْقُرْآن' }
];
/* Namaz sûreleri: sıra, "Namaz Sûreleri ve Namaz Duaları" listesindeki gibidir. */
const KO_NAMAZ_SURE = ['Âyetel-Kürsî', 'Fâtiha Sûresi', 'Fîl Sûresi', 'Kureyş Sûresi', 'Mâûn Sûresi', 'Kevser Sûresi', 'Kâfirûn Sûresi',
  'Nasr Sûresi', 'Tebbet Sûresi', 'İhlâs Sûresi', 'Felak Sûresi', 'Nâs Sûresi'];
function koListe(k) {                                                /* [arapça, okunuş, açıklama] üçlüleri */
  const al = function (t, a, b, c) { return (typeof t === 'undefined' || !t) ? [] : t.map(function (x) { return [x[a], x[b], c ? (x[c] || '') : '']; }); };
  if (k === 'harf') return al(typeof AR_HARF !== 'undefined' ? AR_HARF : null, 0, 1, 2);
  if (k === 'hece') return al(typeof AR_HECE !== 'undefined' ? AR_HECE : null, 0, 1, 2);
  if (k === 'isaret') return [].concat(
    al(typeof AR_CEZM !== 'undefined' ? AR_CEZM : null, 0, 1, 2),
    al(typeof AR_SEDDE !== 'undefined' ? AR_SEDDE : null, 0, 1, 2),
    al(typeof AR_TENVIN !== 'undefined' ? AR_TENVIN : null, 0, 1, 2),
    al(typeof AR_MED !== 'undefined' ? AR_MED : null, 0, 1, 2));
  if (k === 'kelime') return al(typeof AR_KELIME !== 'undefined' ? AR_KELIME : null, 0, 1, 2);
  return [];
}
function koSureler() {
  const l = [];
  [typeof SURE !== 'undefined' ? SURE : null, typeof SURE4 !== 'undefined' ? SURE4 : null, typeof NAMAZ_EK !== 'undefined' ? NAMAZ_EK : null].forEach(function (g) {
    if (!g) return;
    g.forEach(function (s) { if (!l.filter(function (x) { return x.ad === s.ad; }).length) l.push(s); });
  });
  return l;
}
function koNamazSure() {
  const t = koSureler();
  return KO_NAMAZ_SURE.map(function (ad) { return t.filter(function (s) { return s.ad === ad; })[0]; }).filter(Boolean);
}
function koDualar() { return typeof NAMAZ_DUA !== 'undefined' ? NAMAZ_DUA : []; }
function koListeSure(mod) { return mod === 'dua' ? koDualar() : mod === 'nsure' ? koNamazSure() : koSureler(); }
Ayar.kuran = function () { const o = this.al().kuran || {}; return { hiz: o.hiz || 3, sesli: o.sesli !== false, acik: o.acik !== false }; };
Ayar.kuranYaz = function (k, v) { const o = this.al(); o.kuran = o.kuran || {}; o.kuran[k] = v; this.yaz(o); };
/* MANTIK-SON */
const Kuran = {
  st: null, zaman: null,
  kar: function () { return Ayar.kar('kur'); },
  ac: function () {
    this.dur(); this.st = null; this.mod = null; this.gos = null; goster('kuran'); Sure.ders = 'kur';
    const kay = Kayit.al().ko || {};
    $('#ko-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + (ikonCiz('bas_kuran', 30) || e3d('\u{1F4D6}', 30)) + ' Kur\u2019an Okuma Alıştırması</h2>' +
      '<p class="small">Bir bölüm seç. "Oku" dediğinde sıra kendiliğinden ilerler; okunan öge renk değiştirir, altında Türkçe okunuşu görünür. Hızı istediğin gibi ayarlayabilirsin.</p></div>';
    $('#ko-alan').innerHTML = '<div class="ko-bolumler">' + KO_BOLUM.map(function (b) {
      const listeli = b.k === 'sure' || b.k === 'nsure' || b.k === 'dua' || b.k === 'dinle';
      const n = b.k === 'dinle' ? 114 : listeli ? koListeSure(b.k).length : koListe(b.k).length;
      const bit = (kay[b.k] || {}).tur || 0;
      return '<button class="ko-bolum" data-ko-bolum="' + b.k + '"' + (n ? '' : ' disabled') + '>' +
        '<span class="ko-simge">' + b.simge + '</span>' +
        '<span class="ko-ad"><b>' + b.ad + '</b><i>' + b.alt + '</i><small>' + n + (b.k === 'dua' ? ' dua' : listeli ? ' sûre' : ' öge') + '</small></span>' +
        (bit ? '<span class="ko-tur">' + bit + ' tur</span>' : '') + '</button>';
    }).join('') + '</div>';
    $('#ko-alt').innerHTML = '';
  },
  dur: function () { if (this.zaman) { clearTimeout(this.zaman); this.zaman = null; } if (this.st) this.st.calisiyor = false; this.kayitDur(); Ses.sus(); if (typeof KuranDinle !== 'undefined') KuranDinle.dur(); },
  bolum: function (k) {
    this.dur();
    if (k === 'dinle') return KuranDinle.liste();
    if (k === 'sure' || k === 'nsure' || k === 'dua') return this.sureListe(k);
    const l = koListe(k); if (!l.length) return this.ac();
    this.baslat(k, l, (KO_BOLUM.filter(function (b) { return b.k === k; })[0] || {}).ad || '');
  },
  sureListe: function (mod) {
    mod = mod || 'sure';
    const l = koListeSure(mod); this.mod = mod; this.gos = l;
    const baslik = mod === 'dua' ? 'Namaz Duaları' : mod === 'nsure' ? 'Namaz Sûreleri' : 'Sûreler';
    const yonerge = mod === 'dua' ? 'Çalışmak istediğin duayı seç; bölümler sırayla okunur.' : 'Çalışmak istediğin sûreyi seç; âyetler sırayla okunur.';
    $('#ko-ust').innerHTML = '<div class="card"><h2 style="font-size:22px">' + baslik + '</h2><p class="small">' + yonerge + '</p><p class="small ko-not">' + koNot() + '</p></div>';
    $('#ko-alan').innerHTML = '<div class="ko-sureler">' + l.map(function (s, i) {
      return '<button class="ko-sure" data-ko-sure="' + i + '"><b>' + s.ad + '</b><span>' + (s.ayet || []).length + (s.parca ? ' bölüm' : ' âyet') + '</span></button>';
    }).join('') + '</div>';
    $('#ko-alt').innerHTML = '<div class="orta"><button class="btn" data-ko-geri="1">← Bölümler</button></div>';
  },
  sure: function (i) {
    const s = (this.gos || koSureler())[i]; if (!s) return this.ac();
    const bir = s.parca ? '. bölüm: ' : '. âyet: ';
    const l = (s.ayet || []).map(function (a, n) { return [a[0], a[1], (n + 1) + bir + (a[2] || ''), s.parca ? '' : (KO_KAYIT[s.n + '_' + (n + 1)] || '')]; });
    this.baslat(this.mod || 'sure', l, s.ad, s.parca ? (s.bilgi || '') : '');
    if (!s.parca && s.n >= 1 && s.n <= 114) { this.st.sureNo = s.n; this.kumanda(); }
  },
  baslat: function (k, liste, baslik, bilgi) {
    const a = Ayar.kuran();
    this.st = { k: k, liste: liste, baslik: baslik, bilgi: bilgi || '', i: -1, kademe: a.hiz, sesli: a.sesli, calisiyor: false, tur: 0 };
    this.ciz();
  },
  ciz: function () {
    const s = this.st; if (!s) return;
    const uzun = s.k === 'sure' || s.k === 'nsure' || s.k === 'dua' || s.k === 'kelime';
    $('#ko-ust').innerHTML = '<div class="card ko-baslik"><h2 style="font-size:21px">' + esc(s.baslik) + '</h2>' +
      (s.bilgi ? '<p class="small">' + esc(s.bilgi) + '</p>' : '') +
      '<p class="small">Okunan öge <b>renkli</b> görünür. ' + s.liste.length + ' öge · sağdan sola okunur.</p><p class="small ko-not">' + koNot() + '</p></div>';
    $('#ko-alan').innerHTML = '<div class="ko-tahta' + (uzun ? ' uzun' : '') + '" id="ko-tahta">' + s.liste.map(function (x, i) {
      return '<div class="ko-oge" data-ko-oge="' + i + '"><span class="ko-ar">' + esc(x[0]) + '</span><span class="ko-tr">' + esc(x[1] || '') + '</span></div>';
    }).join('') + '</div><div class="ko-perde" id="ko-perde"></div>';
    this.kumanda();
    this.isaretle();
  },
  kumanda: function () {
    const s = this.st, self = this;
    $('#ko-alt').innerHTML = '<div class="ko-kumanda">' +
      '<button class="btn go" data-ko="oynat">' + (s.calisiyor ? '⏸ Duraklat' : '▶ Oku') + '</button>' +
      '<button class="btn" data-ko="geriBir">◀ Önceki</button>' +
      '<button class="btn" data-ko="ileriBir">Sonraki ▶</button>' +
      '<button class="btn" data-ko="bastan">⟲ Baştan</button>' +
      '<button class="btn" data-ko="ses" aria-pressed="' + s.sesli + '">' + (s.sesli ? '🔊 Ses açık' : '🔇 Ses kapalı') + '</button>' +
      (s.sureNo ? '<button class="btn" id="ko-kari" data-kd="kari" data-kd-no="' + s.sureNo + '">🎧 Kâriden dinle</button>' : '') +
      '<button class="btn" data-ko-geri="1">← Bölümler</button></div>' +
      '<div class="yi-hiz"><label for="ko-ibre">Okuma hızı</label>' +
      '<button class="yi-hiz-ok" data-ko-hiz="' + (s.kademe - 1) + '" aria-label="Yavaşlat">−</button>' +
      '<input id="ko-ibre" type="range" min="1" max="' + KO_HIZ.length + '" step="1" value="' + s.kademe + '" aria-label="Okuma hızı">' +
      '<button class="yi-hiz-ok" data-ko-hiz="' + (s.kademe + 1) + '" aria-label="Hızlandır">+</button><b>' + s.kademe + '</b></div>';
    const ib = $('#ko-ibre');
    if (ib) ib.addEventListener('input', function () { self.hiz(parseInt(ib.value, 10)); });
  },
  hiz: function (k) {
    const s = this.st; if (!s) return;
    s.kademe = Math.max(1, Math.min(KO_HIZ.length, k)); Ayar.kuranYaz('hiz', s.kademe);
    this.kumanda();
    if (s.calisiyor) { if (this.zaman) clearTimeout(this.zaman); this.sirada(s.i >= 0); }   /* hız değişince okunan öğe yeni süreyle yeniden başlar */
  },
  isaretle: function () {
    const s = this.st, t = $('#ko-tahta'); if (!s || !t) return;
    Array.prototype.forEach.call(t.children, function (e, i) {
      e.classList.toggle('okunan', i === s.i);
      e.classList.toggle('okundu', i < s.i);
    });
    const e = s.i >= 0 ? t.children[s.i] : null;
    if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const p = $('#ko-perde');
    if (p) {
      const x = s.i >= 0 ? s.liste[s.i] : null;
      p.innerHTML = x ? '<span class="ko-perde-ar">' + esc(x[0]) + '</span><span class="ko-perde-tr">' + esc(x[1] || '') + '</span>' +
        (x[2] ? '<span class="ko-perde-not">' + esc(x[2]) + '</span>' : '') : '<span class="ko-perde-bos">Başlamak için “Oku” düğmesine dokun.</span>';
    }
  },
  oynat: function () {
    const s = this.st; if (!s) return;
    if (typeof KuranDinle !== 'undefined' && KuranDinle.a) KuranDinle.dur();
    s.calisiyor = !s.calisiyor;
    this.kumanda();
    /* duraklatılan öğe kaldığı yerden değil baştan okunur (yarım kalan âyet atlanmasın) */
    if (s.calisiyor) { this.sirada(s.i >= 0 && s.i < s.liste.length); }
    else { if (this.zaman) { clearTimeout(this.zaman); this.zaman = null; } this.kayitDur(); Ses.sus(); }
  },
  /* uygulama arka plana geçince: okuma duraklar (kayıt ve konuşma susar) */
  duraklat: function () {
    const s = this.st;
    if (this.zaman) { clearTimeout(this.zaman); this.zaman = null; }
    if (s && s.calisiyor) { s.calisiyor = false; this.kumanda(); }
    this.kayitDur();
  },
  /* âyet kaydı (mp3) çalıyorsa durdurur: Ses.sus() yalnız konuşma motorunu susturur */
  kayitDur: function () { const a = this.ses; this.ses = null; if (a) { try { a.onended = a.onerror = null; a.pause(); } catch (e) { /* yoksay */ } } },
  sirada: function (tekrar) {
    const s = this.st, self = this; if (!s || !s.calisiyor) return;
    if (!tekrar) s.i++;
    if (s.i >= s.liste.length) {
      s.i = s.liste.length - 1; s.calisiyor = false; s.tur++;
      const k = Kayit.al(); k.ko = k.ko || {}; k.ko[s.k] = k.ko[s.k] || {}; k.ko[s.k].tur = (k.ko[s.k].tur || 0) + 1; Kayit.yaz(k);
      this.kumanda(); this.isaretle();
      if (typeof Odul !== 'undefined' && Odul.ver) Odul.ver('kuran');
      Ses.soyle('Aferin! Bu bölümü baştan sona okudun.', null, this.kar());
      return;
    }
    this.isaretle();
    /* Sıradaki öğeye, ibre süresi dolduğunda VE ses bittiğinde geçilir: ses bitmeden öğe değişirse konuşma kesilir, ses erken biterse ekran boşa beklemez. */
    const tut = this.tut = (this.tut || 0) + 1;
    let konusuyor = 0, bitti = false, doldu = false;
    const ilerle = function () {
      if (tut !== self.tut || self.st !== s || !s.calisiyor) return;
      if (doldu && (bitti || !konusuyor)) { self.zaman = null; self.sirada(); }
    };
    if (s.sesli) konusuyor = this.soyle(s.liste[s.i], function () { bitti = true; ilerle(); });
    this.zaman = setTimeout(function () {
      doldu = true; ilerle();
      /* bitiş bildirimi hiç gelmezse (motor çöktü) takılmasın */
      if (tut === self.tut && s.calisiyor && konusuyor && !bitti) self.zaman = setTimeout(function () { bitti = true; ilerle(); }, konusuyor);
    }, KO_HIZ[s.kademe - 1]);
  },
  /* x öğesini okur; ses başladıysa en geç kaç ms sonra bitmiş sayılacağını döndürür (0: ses yok), bitince bitince() çağrılır */
  soyle: function (x, bitince) {
    if (!x) return 0;
    const self = this;
    if (typeof KuranDinle !== 'undefined' && KuranDinle.a && KuranDinle.tek) KuranDinle.dur();
    this.kayitDur(); Ses.sus();
    const bit = function () { if (bitince) { const f = bitince; bitince = null; f(); } };
    const yedek = function () { if (!Ses.soyle(x[1] || x[0], bit, null)) bit(); };
    if (x[3]) {
      try {
        const a = this.ses = new Audio(x[3]);
        a.onended = bit;
        a.onerror = function () { if (self.ses === a) { self.ses = null; yedek(); } };
        const p = a.play(); if (p && p.catch) p.catch(function () { if (self.ses === a) { self.ses = null; yedek(); } });
        return 180000;
      } catch (e) { /* kayıt çalınamazsa konuşmaya düşer */ }
    }
    const sureYedek = String(x[0] || x[1] || '').length * 200 + 8000;
    if (Ses.dilVar && Ses.dilVar('ar')) return Ses.soyleDil(x[0], 'ar', bit, 0.6) ? sureYedek : 0;
    return Ses.soyle(x[1] || x[0], bit, this.kar()) ? sureYedek : 0;
  },
  adim: function (d) {
    const s = this.st; if (!s) return;
    if (this.zaman) { clearTimeout(this.zaman); this.zaman = null; }
    s.calisiyor = false;
    s.i = Math.max(0, Math.min(s.liste.length - 1, s.i + d));
    this.tut = (this.tut || 0) + 1;
    this.kumanda(); this.isaretle();
    if (s.sesli) this.soyle(s.liste[s.i]); else { this.kayitDur(); Ses.sus(); }
  },
  bastan: function () {
    const s = this.st; if (!s) return;
    if (this.zaman) { clearTimeout(this.zaman); this.zaman = null; }
    s.i = -1; s.calisiyor = false; this.tut = (this.tut || 0) + 1; this.kumanda(); this.isaretle(); this.kayitDur(); Ses.sus();
  },
  sesDegis: function () { const s = this.st; if (!s) return; s.sesli = !s.sesli; Ayar.kuranYaz('sesli', s.sesli); if (!s.sesli) { this.kayitDur(); Ses.sus(); } this.kumanda(); },
  kur: function () {
    const self = this;
    const gv = document.getElementById('v-kuran');
    if (gv) gv.addEventListener('click', function (e) {
      let b = e.target.closest('[data-kd]'); if (b) return KuranDinle.tikla(b);
      b = e.target.closest('[data-ko-bolum]'); if (b) return self.bolum(b.dataset.koBolum);
      b = e.target.closest('[data-ko-sure]'); if (b) return self.sure(+b.dataset.koSure);
      b = e.target.closest('[data-ko-geri]'); if (b) { self.dur(); return self.ac(); }
      b = e.target.closest('[data-ko-hiz]'); if (b) return self.hiz(parseInt(b.dataset.koHiz, 10));
      b = e.target.closest('[data-ko-oge]'); if (b) { const s = self.st; if (s) { if (self.zaman) { clearTimeout(self.zaman); self.zaman = null; } s.calisiyor = false; self.tut = (self.tut || 0) + 1; s.i = +b.dataset.koOge; self.kumanda(); self.isaretle(); if (s.sesli) self.soyle(s.liste[s.i]); else { self.kayitDur(); Ses.sus(); } } return; }
      b = e.target.closest('[data-ko]');
      if (b) {
        const is = b.dataset.ko;
        if (is === 'oynat') return self.oynat();
        if (is === 'ileriBir') return self.adim(1);
        if (is === 'geriBir') return self.adim(-1);
        if (is === 'bastan') return self.bastan();
        if (is === 'ses') return self.sesDegis();
      }
    });
    const ak = $('#a-kuran'); if (ak) ak.addEventListener('click', function (e) { if (e.target.closest('[data-ko-ac]')) self.ac(); });
    const gb = $('#ko-geri'); if (gb) gb.addEventListener('click', function () { self.dur(); anaCiz(); goster('ana'); });
  }
};
function kuranKartCiz() {
  const el = $('#a-kuran'); if (!el) return;
  if (Ayar.kuran().acik === false) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  const kay = Kayit.al().ko || {}, tur = Object.keys(kay).reduce(function (a, k) { return a + (kay[k].tur || 0); }, 0);
  el.innerHTML = '<div class="card"><h2 style="font-size:22px">' + e3d('\u{1F4D6}', 30) + ' Kur\u2019an Okuma Alıştırması</h2>' +
    '<p class="small">Harfler, heceler, okuma işaretleri, kelimeler ve sûreler. Okunan öge renk değiştirir; hızını kendin ayarlarsın.</p>' +
    '<div class="ko-mini">' + KO_BOLUM.map(function (b) { return '<span>' + b.ad + '</span>'; }).join('') + '</div>' +
    (tur ? '<p class="small">Tamamlanan tur: <b>' + tur + '</b></p>' : '') +
    '<div class="orta"><button class="btn go" data-ko-ac="1">Okumaya başla</button></div></div>';
}
