/* ===== Depolama, hesaplar, oturum, ayarlar =====
   Her şey cihazda durur (localStorage); depolama kapalıysa bellekte tutulur. Şifrelerin ve gizli cevapların
   yalnızca tuzlanmış özeti saklanır. Yönetici şifresi pakete gömülü değildir: uygulamayı ilk açan kişi belirler. */
const Depo = (function () {
  const bellek = {};
  return {
    al: function (k, d) { try { const v = localStorage.getItem(k); if (v !== null) return JSON.parse(v); } catch (e) { /* bellekten */ } return k in bellek ? bellek[k] : d; },
    yaz: function (k, v) { bellek[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* yoksay */ } },
    sil: function (k) { delete bellek[k]; try { localStorage.removeItem(k); } catch (e) { /* yoksay */ } }
  };
})();

function sha256(ascii) {
  const rr = function (v, a) { return (v >>> a) | (v << (32 - a)); };
  const maxWord = Math.pow(2, 32), words = [], bitLen = ascii.length * 8;
  let hash = sha256.h = sha256.h || [], i, j, result = '';
  const k = sha256.k = sha256.k || [];
  let pc = k.length;
  const comp = {};
  for (let cand = 2; pc < 64; cand++) {
    if (!comp[cand]) {
      for (i = 0; i < 313; i += cand) comp[i] = cand;
      hash[pc] = (Math.pow(cand, 0.5) * maxWord) | 0;
      k[pc++] = (Math.pow(cand, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = ((bitLen / maxWord) | 0);
  words[words.length] = (bitLen);
  for (j = 0; j < words.length;) {
    const w = words.slice(j, j += 16), old = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash);
      hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? '0' : '') + b.toString(16); }
  return result;
}
function baytlar(str) {
  let bin = '';
  try { new TextEncoder().encode(str).forEach(function (b) { bin += String.fromCharCode(b); }); }
  catch (e) { bin = unescape(encodeURIComponent(str)); }
  return bin;
}
const ozet = function (tuz, metin) { return sha256(baytlar(tuz + '|' + metin)); };
const anahtar = function (s) { return String(s || '').trim().replace(/[İIı]/g, 'i').toLowerCase(); };
const kimlikUret = function () { let s = ''; for (let i = 0; i < 10; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random() * 36)); return s; };

const A_YON = 'ba2.yonetici', A_KUL = 'ba2.kullanicilar', A_AYAR = 'ba2.ayar', A_OTURUM = 'ba2.oturum', A_ILERLEME = 'ba2.i.', A_ACILIS = 'ba2.acilis';
const YONETICI_ADI = 'admin';
const GIZLI_SORULAR = ['En sevdiğin hayvan hangisi?', 'En sevdiğin renk hangisi?', 'En sevdiğin oyun hangisi?', 'En yakın arkadaşının adı ne?', 'En sevdiğin yemek hangisi?', 'İlk öğretmeninin adı ne?'];

const Yonetici = {
  hazir: function () { return !!Depo.al(A_YON, null); },
  kur: function (pw) { const t = kimlikUret(); Depo.yaz(A_YON, { t: t, o: ozet(t, pw), z: Date.now() }); },
  dogru: function (pw) { const a = Depo.al(A_YON, null); return !!a && ozet(a.t, pw) === a.o; }
};

/* Ad ve soyad ayrı tutulur (isim, soyad); karakterler öğrenciye yalnız adıyla (isim) seslenir. ad = "isim soyad" (liste ve raporlar için). */
const AD_KALIP = /^[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû' -]+$/;
function adDuzelt(t) { return String(t || '').trim().replace(/\s+/g, ' ').split(' ').map(function (w) { return w ? w.charAt(0).toLocaleUpperCase('tr') + w.slice(1) : w; }).join(' '); }
const Kullanici = {
  /* eski kayıtlarda yalnız "ad" vardır: son sözcük soyad, öncekiler ad sayılır */
  isim: function (u) { if (u.isim) return u.isim; const p = String(u.ad || '').trim().split(/\s+/); return p.length > 1 ? p.slice(0, -1).join(' ') : p[0] || ''; },
  soyad: function (u) { if (u.isim) return u.soyad || ''; const p = String(u.ad || '').trim().split(/\s+/); return p.length > 1 ? p[p.length - 1] : ''; },
  hepsi: function () { return Depo.al(A_KUL, []); },
  liste: function () { return this.hepsi().slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); }); },
  bul: function (id) { const l = this.hepsi(); for (let i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; },
  adla: function (un) { const k = anahtar(un), l = this.hepsi(); for (let i = 0; i < l.length; i++) if (l[i].k === k) return l[i]; return null; },
  /* Hesap bilgilerini denetler; sorun varsa açıklamasını, yoksa boş metin döndürür. haric: düzenlenen hesabın kimliği */
  denetle: function (o, haric) {
    const isim = adDuzelt(o.isim), soyad = adDuzelt(o.soyad), un = String(o.un || '').trim();
    if (isim.length < 2) return 'Ad en az 2 harf olmalı.';
    if (soyad.length < 2) return 'Soyad en az 2 harf olmalı.';
    if (isim.length > 25 || soyad.length > 25) return 'Ad ve soyad en çok 25 harf olabilir.';
    if (!AD_KALIP.test(isim) || !AD_KALIP.test(soyad)) return 'Ad ve soyadda yalnız harf kullanılabilir.';
    if (!/^[A-Za-zÇĞİÖŞÜçğıöşü0-9._-]{3,20}$/.test(un)) return 'Kullanıcı adı 3-20 karakter olmalı; harf, rakam, nokta, alt çizgi ve tire kullanılabilir (boşluk olmaz).';
    if (anahtar(un) === YONETICI_ADI) return 'Bu kullanıcı adı yöneticiye ayrılmıştır. Başka bir ad seç.';
    const var_ = this.adla(un); if (var_ && var_.id !== haric) return 'Bu kullanıcı adı kullanılıyor. Başka bir ad seç.';
    if (o.pw !== undefined && String(o.pw).length < 4) return 'Şifre en az 4 karakter olmalı.';
    if (o.pw2 !== undefined && o.pw !== o.pw2) return 'İki şifre birbirinin aynısı olmalı.';
    if (o.sinif !== undefined && o.sinif !== 3 && o.sinif !== 4) return 'Sınıf 3 ya da 4 olmalı.';
    if (o.gc !== undefined && String(o.gc).trim().length < 2) return 'Gizli sorunun cevabı en az 2 harf olmalı.';
    return '';
  },
  olustur: function (o) {
    const t = kimlikUret(), u = { id: kimlikUret(), isim: adDuzelt(o.isim), soyad: adDuzelt(o.soyad), ad: adDuzelt(o.isim) + ' ' + adDuzelt(o.soyad), un: o.un.trim(), k: anahtar(o.un), sinif: o.sinif, t: t, so: ozet(t, o.pw), gs: o.gs || '', gc: o.gc ? ozet(t, anahtar(o.gc)) : '', z: Date.now() };
    const l = this.hepsi(); l.push(u); Depo.yaz(A_KUL, l); return u;
  },
  guncelle: function (id, d) {
    const l = this.hepsi(); let u = null;
    for (let i = 0; i < l.length; i++) if (l[i].id === id) u = l[i];
    if (!u) return null;
    if (d.isim !== undefined) { u.isim = adDuzelt(d.isim); u.soyad = adDuzelt(d.soyad); u.ad = u.isim + ' ' + u.soyad; }
    if (d.un !== undefined) { u.un = d.un.trim(); u.k = anahtar(d.un); }
    if (d.sinif !== undefined) u.sinif = d.sinif;
    if (d.pw) u.so = ozet(u.t, d.pw);
    if (d.gs !== undefined && d.gc) { u.gs = d.gs; u.gc = ozet(u.t, anahtar(d.gc)); }
    Depo.yaz(A_KUL, l); return u;
  },
  sil: function (id) { Depo.yaz(A_KUL, this.hepsi().filter(function (u) { return u.id !== id; })); Depo.sil(A_ILERLEME + id); },
  sifreDogru: function (u, pw) { return ozet(u.t, pw) === u.so; },
  cevapDogru: function (u, c) { return !!u.gc && ozet(u.t, anahtar(c)) === u.gc; },
  ilerleme: function (id) { return Depo.al(A_ILERLEME + id, {}); }
};

/* Ayarlar (yönetici belirler, bütün öğrenciler için geçerlidir): derslerin karakterleri, sesler, sınav soru sayıları */
const AYAR_VARSAYILAN = { kar: { mat: 'zipir', tur: 'mavis', hay: 'pati', fen: 'kipir', sos: 'karabas', ing: 'hoplak', kur: 'emin', szt: 'citir', szi: 'tonton', szet: 'hoplak', szte: 'taklaci', szd: 'kipir', sza: 'karabas', hrt: 'fistik' }, uniteN: 15, araN: 20 };
const Ayar = {
  al: function () { return Depo.al(A_AYAR, {}); },
  yaz: function (o) { Depo.yaz(A_AYAR, o); },
  /* dersin anlatıcısı: yalnız o derste seçilebilen karakterlerden biri olabilir (Kur'an Okuma'da Emin / Emine, öteki derslerde hayvanlar) */
  kar: function (ders) { const k = (this.al().kar || {})[ders], uy = krSecenek(ders).map(function (x) { return x.id; }); return uy.indexOf(k) >= 0 ? k : uy.indexOf(AYAR_VARSAYILAN.kar[ders]) >= 0 ? AYAR_VARSAYILAN.kar[ders] : uy[0] || 'zipir'; },
  karYaz: function (ders, id) { const o = this.al(); o.kar = o.kar || {}; o.kar[ders] = id; this.yaz(o); },
  /* dersin açık olup olmadığı: kapali['sınıf|ders'] işaretliyse kapalı */
  aktif: function (sinif, ders) { return !((this.al().kapali || {})[sinif + '|' + ders]); },
  aktifYaz: function (sinif, ders, acik) { const o = this.al(); o.kapali = o.kapali || {}; if (acik) delete o.kapali[sinif + '|' + ders]; else o.kapali[sinif + '|' + ders] = 1; this.yaz(o); },
  sayi: function (ad) { const v = this.al()[ad]; return typeof v === 'number' && v >= 5 && v <= 40 ? v : AYAR_VARSAYILAN[ad]; },
  sayiYaz: function (ad, v) { const o = this.al(); o[ad] = v; this.yaz(o); }
};

/* Oturum: giriş yapan öğrenci (ya da yönetici). Uygulama yeniden açılırsa 12 saat içinde kaldığı yerden sürer; "Çıkış" ile kapanır. */
const Oturum = {
  id: null, yonetici: false, misafir: null,
  kullanici: function () { return this.id ? Kullanici.bul(this.id) : null; },
  /* Karakterlerin seslenirken kullandığı ad: kayıttaki "Adı" kutusu (soyad söylenmez) */
  ad: function () { const u = this.kullanici(); return u ? Kullanici.isim(u) : ''; },
  sinif: function () { const u = this.kullanici(); return u ? u.sinif : 3; },
  gir: function (id) { this.id = id; this.yonetici = false; Depo.yaz(A_OTURUM, { id: id, z: Date.now() }); const k = Kayit.al(); k.giris = Date.now(); Kayit.yaz(k); },
  yoneticiGir: function () { this.id = null; this.yonetici = true; Depo.sil(A_OTURUM); },
  cik: function () { this.id = null; this.yonetici = false; Depo.sil(A_OTURUM); },
  surdur: function () { const o = Depo.al(A_OTURUM, null); if (o && o.id && Date.now() - o.z < 12 * 3600 * 1000 && Kullanici.bul(o.id)) { this.id = o.id; return true; } return false; }
};

/* Kayit: oturumdaki öğrencinin ilerlemesi. d[konuKimliği] = {izle, dene, test:{en, son, kez}}; s = sınav kayıtları (ünite testi, ara sınav) */
const Kayit = {
  al: function () { if (Oturum.id) return Depo.al(A_ILERLEME + Oturum.id, {}); return Oturum.misafir || (Oturum.misafir = {}); },
  yaz: function (o) { o.son = Date.now(); if (Oturum.id) Depo.yaz(A_ILERLEME + Oturum.id, o); else Oturum.misafir = o; }
};
const SINAV_KAYIT_SINIRI = 40;

/* Çalışma süresi: öğrenci bir ders ya da sınav ekranındayken, sayfa görünürken ve son 3 dakika içinde dokunmuşsa (ya da anlatım
   oynuyorsa) sayılır. Kayit.g['YYYY-AA-GG'] = { t: toplam saniye, d: { dersKodu: saniye } }; 150 günden eski günler silinir. */
function gunAdi(z) { const d = z ? new Date(z) : new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
const Sure = {
  ADIM: 10, bekleyen: 0, bekleyenDers: {}, sonDokunma: 0, ders: '', aktifMi: null, iv: 0,
  dokun: function () { this.sonDokunma = Date.now(); },
  basla: function () {
    const self = this;
    if (this.iv) return;
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (o) { document.addEventListener(o, function () { self.dokun(); }, true); });
    this.iv = setInterval(function () { self.tik(); }, this.ADIM * 1000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') self.yaz(); });
  },
  tik: function () {
    if (!Oturum.id || !this.ders || document.visibilityState === 'hidden') return;
    const canli = Date.now() - this.sonDokunma < 180000 || (this.aktifMi && this.aktifMi());
    if (!canli) return;
    this.ekle(this.ADIM);
    if (this.bekleyen >= 30) this.yaz();
  },
  ekle: function (sn) { this.bekleyen += sn; this.bekleyenDers[this.ders] = (this.bekleyenDers[this.ders] || 0) + sn; },
  yaz: function () {
    if (!this.bekleyen || !Oturum.id) { this.bekleyen = 0; this.bekleyenDers = {}; return; }
    const k = Kayit.al(), g = gunAdi(); k.g = k.g || {};
    const x = k.g[g] || (k.g[g] = { t: 0, d: {} });
    x.t += this.bekleyen; for (const d in this.bekleyenDers) x.d[d] = (x.d[d] || 0) + this.bekleyenDers[d];
    const gunler = Object.keys(k.g).sort(); while (gunler.length > 150) delete k.g[gunler.shift()];
    this.bekleyen = 0; this.bekleyenDers = {}; Kayit.yaz(k);
  },
  /* özet: bugün, son 7 gün ve toplam saniye; dersler: derse göre toplam; gunler: son n günün [gün, saniye] listesi */
  ozet: function (k, n) {
    const g = (k && k.g) || {}, bugun = gunAdi(), out = { bugun: g[bugun] ? g[bugun].t : 0, hafta: 0, toplam: 0, dersler: {}, gunler: [] };
    for (const gun in g) { out.toplam += g[gun].t; for (const d in g[gun].d) out.dersler[d] = (out.dersler[d] || 0) + g[gun].d[d]; }
    for (let i = (n || 14) - 1; i >= 0; i--) { const ad = gunAdi(Date.now() - i * 86400000), t = g[ad] ? g[ad].t : 0; out.gunler.push([ad, t]); if (i < 7) out.hafta += t; }
    return out;
  }
};
function sureYaz(sn) { const dk = Math.round(sn / 60); if (dk < 1) return sn > 0 ? '1 dk\'dan az' : '0 dk'; if (dk < 60) return dk + ' dk'; const s = Math.floor(dk / 60), k = dk % 60; return s + ' sa' + (k ? ' ' + k + ' dk' : ''); }
