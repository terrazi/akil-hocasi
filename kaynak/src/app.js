/* ===== Bilgi Atölyesi örnek ders: ekran, animasyon motoru, etkinlik, test ===== */
const $ = function (s) { return document.querySelector(s); };
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, at, parent, text) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; }
const PAYDA_OKU = { 2: 'ikide', 3: 'üçte', 4: 'dörtte', 5: 'beşte', 6: 'altıda', 7: 'yedide', 8: 'sekizde', 9: 'dokuzda', 10: 'onda', 12: 'on ikide', 100: 'yüzde' };
function kesirOku(a, b) { return (PAYDA_OKU[b] || (oku(b) + ' bölü')) + ' ' + oku(a); }
/* Sayının Türkçe okunuşu (ses için; 0 - 999.999.999). oku() yalnız 1000'e kadar çalışır. */
const SES_B = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const SES_O = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
function sesUcluk(n) {
  const y = Math.floor(n / 100), o = Math.floor(n / 10) % 10, b = n % 10, p = [];
  if (y) p.push(y === 1 ? 'yüz' : SES_B[y] + ' yüz');
  if (o) p.push(SES_O[o]);
  if (b) p.push(SES_B[b]);
  return p.join(' ');
}
function sesSayi(n) {
  n = Math.floor(Math.abs(+n || 0));
  if (n === 0) return 'sıfır';
  const ad = ['', ' bin', ' milyon', ' milyar'], g = [], p = [];
  let x = n;
  while (x > 0 && g.length < 4) { g.push(x % 1000); x = Math.floor(x / 1000); }
  for (let i = g.length - 1; i >= 0; i--) {
    if (!g[i]) continue;
    p.push(i === 1 && g[i] === 1 ? 'bin' : sesUcluk(g[i]) + ad[i]);   /* 1000 "bin", "bir bin" değil */
  }
  return p.join(' ');
}
/* "4, 9, 14, 19, 24" gibi virgülle sıralanmış sayılar: ses motorları virgülü yutup tek büyük sayı gibi okuyor
   ("dört bin dokuz yüz..."). Bu yüzden listedeki her sayı okunuşuyla yazılır; ekranda rakamlar değişmez.
   Ondalık (3,5) ve saat (13:00) biçimleri korunur: ayıraçtan sonra boşluk şartı ve basamak sınırları bunu sağlar. */
function sayiListeSes(t) {
  /* basamak gruplaması boşlukla yazılan büyük sayılar ("345 678"): ses motoru iki ayrı sayı sanıyor, boşluk kaldırılır */
  let m = String(t);
  for (let k = 0; k < 3; k++) m = m.replace(/(\d)[ \u00A0](\d{3})(?!\d)/g, '$1$2');
  return m.replace(/(^|[^\d.,:\/])(\d{1,9}(?:\s*,[ \u00A0]+\d{1,9})+(?:[ \u00A0]+ve[ \u00A0]+\d{1,9})?)(?!\d|[.,:\/]\d)/g, function (m, on, liste) {
    return on + liste.replace(/\d+/g, function (s) { return sesSayi(s); });
  });
}
/* sesli okuma için metni hazırlar: kesirler okunuşuyla, işlem işaretleri sözcükle (ses motorları bu işaretleri atlayabiliyor) */
function kesirSes(t) {
  return sayiListeSes(String(t)).replace(/(\d+)\/(\d+)/g, function (m, a, b) { return kesirOku(+a, +b); })
    .replace(/\s\+\s/g, ' artı ').replace(/\s[−–]\s/g, ' eksi ').replace(/\s×\s/g, ' çarpı ').replace(/\s÷\s/g, ' bölü ').replace(/\s=\s\?/g, ' kaç eder').replace(/\s=\s/g, ' eşittir ')
    .replace(/\s≠\s/g, ' eşit değildir ').replace(/\s<\s/g, ' küçüktür ').replace(/\s>\s/g, ' büyüktür ').replace(/\s≈\s/g, ' yaklaşık ').replace(/\s*→\s*/g, ', ').replace(/\s·\s/g, ', ').replace(/[▢■]/g, 'kutu').replace(/[()]/g, ' ')
    /* düzeltme (inceltme) işaretli harfler: bazı cihaz sesleri bu harfleri hiç okumuyor ("madenî" → "maden"). Sese işaretsiz hâli gider; ekranda yazım değişmez. */
    .replace(/[âîûÂÎÛ]/g, function (h) { return { 'â': 'a', 'î': 'i', 'û': 'u', 'Â': 'A', 'Î': 'İ', 'Û': 'U' }[h]; });
}

/* ---- Arapça metinler: ses ve yazı yönü ----
   Arap harfleri Türkçe ses motoruna verilirse yanlış okunur. Bu yüzden:
   • Cihazda Arapça ses varsa Arapça parçalar o sesle, Türkçe parçalar Türkçe sesle art arda okunur.
   • Arapça ses yoksa Arapça parçaların yerine Türkçe okunuşu (harf adı / hece okunuşu) söylenir; ekranda yazı değişmez.
   AR_OKU kaydını ders içerikleri doldurur (arKayit). */
const AR_BOLGE = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
const AR_KELIME_RE = '[' + AR_BOLGE + ']+';
const AR_RE = new RegExp(AR_KELIME_RE + '(?:[ \\u00A0]+' + AR_KELIME_RE + ')*', 'g');
const AR_OKU = {};
function arKayit(ar, oku) { const k = String(ar).trim(); if (k && oku) AR_OKU[k] = oku; }
function arVar(t) { return new RegExp('[' + AR_BOLGE + ']').test(String(t)); }
function arOkunus(parca) {                                            /* Arapça parçayı Türkçe okunuşa çevirir */
  const k = String(parca).trim();
  if (!k) return '';
  if (AR_OKU[k]) return AR_OKU[k];
  const kelimeler = k.split(/\s+/).map(function (w) {
    if (AR_OKU[w]) return AR_OKU[w];
    const sade = w.replace(/[\u064B-\u0652\u0670]/g, '');          /* harekeleri çıkarıp bir daha bak */
    if (AR_OKU[sade]) return AR_OKU[sade];
    const harfler = sade.split('').map(function (c) { return AR_OKU[c] || ''; }).filter(Boolean);
    return harfler.join(' ');
  }).filter(Boolean);
  const sonuc = kelimeler.join(' ');
  return sonuc || 'Arapça yazı';                                     /* okunuşu bilinmeyen metin sessizce atlanmaz */
}
/* SORU METNİ: ekrandaki Arapça yazı sesli okunmaz. Okunuşunu söylemek ("ب harfinin adı nedir?" → "be harfinin
   adı nedir?") sorunun cevabını vermek olur; Arapça sesle okunması da aynı şekilde cevabı söyler. Bu yüzden soru
   sorulurken Arapça parçanın yerine "ekrandaki harf / hece / kelime" denir — yazı zaten ekranda duruyor. */
const AR_SONEK = { 'harfinin': 'harfin', 'harfi': 'harf', 'harfinde': 'harfte', 'hecesinin': 'hecenin', 'hecesi': 'hece',
  'kelimesinin': 'kelimenin', 'kelimesi': 'kelime', 'kelimesinde': 'kelimede', 'âyeti': 'âyet', 'ayeti': 'âyet', 'âyetinin': 'âyetin' };
/* "Ekrandaki Arapça yazı nasıl okunur / adı nedir / anlamı nedir?" sorusu, sorulan şeyi söylemeden ve göstermeden değil,
   "Hangisi ekranda gördüğünüz metnin doğru okunuşudur?" biçiminde sorulur; Arapça yazı sorunun altında büyük gösterilir,
   SESLİ OKUNMAZ (okunuşunu söylemek cevabı vermek olur). Başka türlü sorular (fark, nokta, yazılış, adı verilmiş harf) değişmez. */
function arSoruBicim(t) {
  const s = String(t);
  if (!arVar(s) || /[()]/.test(s)) return null;
  const ar = s.match(new RegExp(AR_RE.source, 'g'));
  if (!ar || ar.length !== 1) return null;
  const tip = /nasıl okunur|okunuşu (nedir|hangisidir)/.test(s) ? 'okunuş' : /adı nedir/.test(s) ? 'ad' : /anlamı nedir/.test(s) ? 'anlam' : '';
  if (!tip) return null;
  if (/(arasındaki|noktası|yazılışı|örneği|hangi harf)/.test(s)) return null;
  const yaz = ar[0], harekeli = /[\u064B-\u0652\u0670]/.test(yaz), sade = yaz.replace(/[\u064B-\u0652\u0670\s]/g, ''), cok = /[ \u00A0]/.test(yaz.trim());
  let tur = /harf/.test(s) ? 'harf' : /kelime/.test(s) ? 'kelime' : /[âa]yet/.test(s) ? 'âyet' : /hece/.test(s) ? 'hece' : '';
  if (!tur) tur = cok ? 'yazı' : (!harekeli ? (sade.length <= 1 ? 'harf' : 'kelime') : sade.length <= 2 ? 'hece' : 'kelime');
  const ilgi = { 'harf': 'harfin', 'hece': 'hecenin', 'kelime': 'kelimenin', 'âyet': 'âyetin', 'yazı': 'metnin' }[tur];
  const sifat = /^(Tenvinli|Şeddeli|Cezimli|Cezmli|Medli)\b/.exec(s.trim());
  const son = { okunuş: 'okunuşudur', ad: 'adıdır', anlam: 'anlamıdır' }[tip];
  return { s: 'Hangisi ekranda gördüğünüz ' + (sifat ? sifat[1].toLocaleLowerCase('tr') + ' ' : '') + ilgi + ' doğru ' + (tip === 'okunuş' ? 'okunuşu' : tip === 'ad' ? 'adı' : 'anlamı') + (tip === 'okunuş' ? 'dur' : 'dır') + '?', ar: yaz };
}
function arSoruHtml(q) {
  const b = arSoruBicim(q.q); if (!b) return ksr(q.q);
  const kisa = b.ar.replace(/[\u064B-\u0652\u0670\s]/g, '').length <= 7 && !/\s/.test(b.ar.trim());     /* harf, hece, kısa kelime: büyük punto */
  return ksr(b.s) + '<span class="ars-ar' + (kisa ? ' buyuk' : '') + '">' + ksr(b.ar) + '</span>';
}
function arSoruSes(t) {
  let s = String(t);
  if (!arVar(s)) return s;
  const nb = arSoruBicim(s); if (nb) return nb.s;
  const tirnakAc = '["\u00AB\u2018\u201C\u0027]?', tirnakKap = '["\u00BB\u2019\u201D\u0027]?';
  /* "... nedir: ب" gibi sonda duran yazı: tümden düşer, soru kendi başına anlaşılır */
  s = s.replace(new RegExp('\\s*[:\u2192]\\s*' + tirnakAc + '(?:' + AR_KELIME_RE + ')(?:[ \u00A0]+' + AR_KELIME_RE + ')*' + tirnakKap + '\\s*([.?!]?)\\s*$'),
    function (m, nk) { return nk === '?' ? '?' : '?'; });
  const sonekler = Object.keys(AR_SONEK).join('|');
  s = s.replace(new RegExp(tirnakAc + '((?:' + AR_KELIME_RE + ')(?:[ \u00A0]+' + AR_KELIME_RE + ')*)' + tirnakKap + '(?:[ \u00A0]+(' + sonekler + '))?', 'g'),
    function (m, ar, sonek) {
      const sade = String(ar).replace(/[\u064B-\u0652\u0670\s]/g, '');
      const cokKelime = /[ \u00A0]/.test(String(ar).trim());
      /* harekesiz tek harf: harf. Hareke, şedde, cezm ya da tenvin taşıyan en çok iki harflik yazı: hece (harf değil). Daha uzun: kelime. */
      const harekeli = /[\u064B-\u0652\u0670]/.test(String(ar));
      const kelimeMi = typeof AR_KELIME !== 'undefined' && AR_KELIME && AR_KELIME.some(function (x) { return x[0] === String(ar); });   /* anlamlı sözcük: iki harfli olsa da kelime */
      const tur = sonek ? AR_SONEK[sonek] : cokKelime ? 'yazı' : kelimeMi ? 'kelime' : (!harekeli ? (sade.length <= 1 ? 'harf' : 'kelime') : sade.length <= 2 ? 'hece' : 'kelime');
      return 'ekrandaki ' + tur;
    });
  s = s.replace(/(\S+l[iıuü])\s+ekrandaki\s+(\S+)/g, function (m, sifat, tur) {   /* "Şeddeli ekrandaki hece" → "ekrandaki şeddeli hece" */
    return 'ekrandaki ' + sifat.toLocaleLowerCase('tr') + ' ' + tur;
  });
  /* adı zaten soruda verilmiş harf/işaret: "ekrandaki harf (dad) harfi" yerine "dad harfi" */
  s = s.replace(/ekrandaki (?:harf|hece|kelime|yazı) \(([^)]+)\) harfi/g, '$1 harfi')
    .replace(/ekrandaki (harf|hece|kelime) ile ekrandaki (?:harf|hece|kelime) (?:harfleri|heceleri|kelimeleri)/g, 'ekrandaki iki $1')
    .replace(/\s*\(ekrandaki (?:harf|hece|kelime|yazı)\)/g, '')
    .replace(/işareti ekrandaki (?:harf|hece|kelime|yazı) \(([^)]+)\)/g, 'işareti $1');
  s = s.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
  return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
}
/* Arapça parçaları cümleden düşürür (Arapça ses yokken kullanılır); kalan Türkçe cümle düzgün kalsın diye
   boşta kalan tırnak, iki nokta ve çift boşluk temizlenir. */
function arMetinDus(t) {
  return String(t).replace(new RegExp('["\u00AB\u2018\u201C]?(?:' + AR_RE.source + ')["\u00BB\u2019\u201D]?', 'g'), ' ')
    .replace(/\(\s*\)/g, ' ').replace(/\s*[:\u2192]\s*([.?!]|$)/g, '$1')
    .replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/^[\s,;:\u2192-]+/, '').trim();
}
function arMetinOku(t) { return String(t).replace(AR_RE, function (p) { const o = arOkunus(p); return o ? o : ''; }).replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1'); }
function arParcala(t) {                                               /* [{ar:bool, t:'...'}] */
  const s = String(t), re = new RegExp(AR_RE.source, 'g'), l = [];
  let son = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > son) l.push({ ar: false, t: s.slice(son, m.index) });
    l.push({ ar: true, t: m[0] });
    son = m.index + m[0].length;
  }
  if (son < s.length) l.push({ ar: false, t: s.slice(son) });
  return l;
}
/* ---- İngilizce sözcük ve cümleler (İngilizce dersi) ----
   Anlatım Türkçe sesle okunur. Cümlenin içindeki İngilizce sözcük Türkçe sese verilirse yanlış telaffuz edilir
   ("no" → "numara" diye okunur). Bu yüzden İngilizce dersinde metin parçalanır:
   • Cihazda İngilizce ses varsa İngilizce parçalar o sesle, Türkçe parçalar Türkçe sesle art arda okunur.
   • İngilizce ses yoksa İngilizce parçanın yerine Türkçe okunuşu söylenir; ham İngilizce sözcük Türkçe sese hiç gitmez.
   Sözcük ve cümleleri ders tabloları (ingKayit) ve konuşma kalıpları (ingCumleKayit) doldurur. */
const ING_SOZ = {};       /* 'good morning' → ['gud morning'] (anahtar: küçük harf, tek boşluk, düz kesme, noktalamasız) */
const ING_CUMLE = {};     /* 'how are you' → true */
const ING_KELIME = {};    /* tek sözcüğün okunuşu: 'what' → 'vat' */
const ING_KLIP = {};      /* uygulamaya gömülü İngilizce kayıtlar: 'good morning' → 12 (ingses/12.mp3); icerik/zz_ingklip.js doldurur */
const ING_ET = ['\uE000', '\uE001'];   /* açıkça İngilizce işaretlenen parça (ingEtiket) */
function ingAnahtar(s) { return String(s).toLowerCase().replace(/[\u2018\u2019`\u00B4]/g, "'").replace(/[.!?,;:"\u201C\u201D\u00AB\u00BB]/g, ' ').replace(/\s+/g, ' ').trim(); }
function ingEtiket(s) { return ING_ET[0] + s + ING_ET[1]; }
function ingKayit(tablo) {
  if (!tablo) return;
  tablo.forEach(function (x) {
    if (!x || !x[0]) return;
    const e = ingAnahtar(x[0]), o = x[2] ? String(x[2]) : '';
    (ING_SOZ[e] = ING_SOZ[e] || []);
    if (o && ING_SOZ[e].indexOf(o) < 0) ING_SOZ[e].push(o);
    const ek = e.split(' '), ok = o.split(/\s+/).filter(Boolean);
    if (o && ek.length === ok.length) ek.forEach(function (w, i) { if (!ING_KELIME[w]) ING_KELIME[w] = ok[i]; });
  });
}
function ingCumleKayit(s) { const k = ingAnahtar(s); if (k) ING_CUMLE[k] = true; }
function ingEkOkunus(o) { Object.keys(o).forEach(function (w) { const a = ingAnahtar(w); if (!ING_KELIME[a]) ING_KELIME[a] = o[w]; }); }   /* tablodan gelen okunuş korunur */
/* sözcük ya da cümlenin Türkçe okunuşu: tabloda varsa o, yoksa sözcük sözcük */
function ingOkunusYap(t) {
  const k = ingAnahtar(t);
  if (ING_SOZ[k]) return ING_SOZ[k][0];
  return String(t).replace(/[A-Za-z\u2019']+/g, function (w) {
    const a = ingAnahtar(w);
    if (ING_KELIME[a]) return ING_KELIME[a];
    if (ING_SOZ[a]) return ING_SOZ[a][0];
    const tek = a.replace(/(?:es|s)$/, '');                                /* çoğul ekli sözcük: tabloda tekili varsa okunuşunun sonuna z ya da s eklenir */
    const tekOku = tek !== a ? (ING_KELIME[tek] || (ING_SOZ[tek] && ING_SOZ[tek][0])) : '';
    if (tekOku) return tekOku + (/[kpçtsşfh]$/i.test(tekOku) ? 's' : 'z');
    return w;
  });
}
/* "Doğru cevap: …" cümlesinde cevap İngilizce sözcükse açıkça İngilizce işaretlenir.
   "… nasıl okunur?" sorusunun seçenekleri okunuş yazısıdır (gud nayt): okunuş yazısı sese verilmez, İngilizce kelimenin kendisi söylenir. */
function cevapSes(q) {
  const c = String(q.opts[q.ans]), soru = String(q.ses || q.q);
  if (!ingBaglam()) return c;
  if (ING_SOZ[ingAnahtar(c)] && /kelimesinin İngilizcesi hangisidir|biçiminde okunan kelime hangisidir|DEĞİLDİR/.test(soru)) return ingEtiket(c);
  if (/nasıl okunur/.test(soru)) {
    const m = soru.match(/["\u201C\u00AB]([^"\u201D\u00BB]{1,60})["\u201D\u00BB]/);
    if (m && ingKaynakMi(ingAnahtar(m[1]))) return ingEtiket(m[1]);
    return 'ekrandaki okunuş';
  }
  if (ingKaynakMi(ingAnahtar(c))) return ingEtiket(c);                   /* İngilizce sözcük ya da cümle olan cevap */
  return c;
}
/* İngilizce dersinde okunuş yazıları (gud nayt, helo …) yalnız ekranda görünür, SESE VERİLMEZ: Türkçe sesle okununca hem bozuk hem komik çıkıyordu.
   Konuşma metninde okunuş yazısı olan kalıplar İngilizce kelimenin kendisine (ingEtiket) çevrilir; İngilizce parçayı İngilizce ses ya da uygulamadaki kayıt okur. */
function ingOkunusSil(t) {
  let s = String(t);
  const T0 = '["\u201C\u00AB]', T1 = '["\u201D\u00BB]';
  /* good night kelimesi "gud nayt" biçiminde okunur ve "iyi geceler" demektir.  →  good night kelimesi iyi geceler demektir. */
  s = s.replace(new RegExp('(?<![A-Za-z\u00E7\u011F\u0131\u00F6\u015F\u00FC\u00C7\u011E\u0130\u00D6\u015E\u00DC\u00E2\u00EE\u00FB])(?:' + T0 + ')?([A-Za-z\u2019\'][A-Za-z\u2019\' .?!-]{0,50}?)(?:' + T1 + ')?\\s+(kelimesi|sözcüğü|cümlesi)\\s+' + T0 + '[^"\u201D\u00BB]{1,60}' + T1 +
    '\\s+(?:biçiminde\\s+)?okunur(?:\\s+ve\\s+' + T0 + '([^"\u201D\u00BB]{1,80})' + T1 + '\\s+demektir)?', 'g'), function (m, w, ek, anlam) {
    /* "bu hello kelimesi": Türkçe ön sözcükler (bu, bir…) dışarıda kalır; İngilizce parça kayıtlı en uzun sondaki sözcük öbeğidir */
    const kel = String(w).replace(/[.?!\s]+$/, '').split(/\s+/);
    let n = 0;
    for (let k = Math.min(5, kel.length); k >= 1 && !n; k--) { const aday = ingAnahtar(kel.slice(kel.length - k).join(' ')); if (ingKaynakMi(aday) || (k === 1 && ING_KELIME[aday])) n = k; }
    if (!n) n = 1;
    const on = kel.slice(0, kel.length - n).join(' ');
    return (on ? on + ' ' : '') + ingEtiket(kel.slice(kel.length - n).join(' ')) + ' ' + ek + (anlam ? ' ' + anlam + ' demektir' : ' böyle okunur');
  });
  /* "hello" okunuşu helo, anlamı merhaba.  →  hello, anlamı merhaba. */
  s = s.replace(new RegExp(T0 + '([^"\u201D\u00BB]{1,60})' + T1 + '\\s+okunuşu\\s+[^,.]{1,60},\\s*anlamı', 'g'), function (m, w) { return ingEtiket(w) + ', anlamı'; });
  /* “My Family: Ailem” (konu adı: İngilizce başlık + Türkçesi): İngilizce başlık İngilizce okunur, Türkçesi Türkçe */
  s = s.replace(/\u201C([A-Za-z\u2019' ,&?!-]{2,50}):\s*([^\u201D:]{1,60})\u201D/g, function (m, en, tr) { return '\u201C' + ingEtiket(en.trim()) + ', ' + tr + '\u201D'; });
  /* "gud morning" biçiminde okunan kelime hangisidir?  →  ekrandaki okunuşa uygun kelime hangisidir? (okunuşu söylemek cevabı verir) */
  s = s.replace(new RegExp(T0 + '[^"\u201D\u00BB]{1,60}' + T1 + '\\s+biçiminde okunan kelime', 'g'), 'ekrandaki okunuşa uygun kelime');
  return s;
}
/* İngilizce parçadan sonra gelen "= anne" ya da önceki "anne = " bağlaçları söze çevrilir */
function ingEsitlikSoz(parcalar) {
  parcalar.forEach(function (p, i) {
    if (p.en) return;
    let t = String(p.t);
    if (i > 0 && parcalar[i - 1].en) t = t.replace(/^\s*=\s*/, ', Türkçesi ');
    if (i + 1 < parcalar.length && parcalar[i + 1].en) t = t.replace(/\s*=\s*$/, ', İngilizcesi ');
    p.t = t.replace(/\s=\s/g, ' eşittir ');
  });
  return parcalar;
}
function ingBaglam() { try { return typeof D !== 'undefined' && !!D && D.ders === 'ing'; } catch (e) { return false; } }
const ING_ISLEV = ['the', 'is', 'are', 'am', 'you', 'your', 'my', 'this', 'that', 'what', 'where', 'who', 'how', 'can', 'do', 'does', 'have', 'has', 'we', 'they', 'he', 'she', 'it', 'i', 'let', 'let\'s', 'don\'t', 'not', 'please'];
function ingCumleMi(s) {                                                    /* kayıtlı olmayan ama İngilizce cümleye benzeyen metin */
  if (!/^[A-Z][A-Za-z\u2019', .!?-]*[.!?]$/.test(s)) return false;
  const w = ingAnahtar(s).split(' ');
  return w.length >= 2 && w.filter(function (x) { return ING_ISLEV.indexOf(x) >= 0; }).length >= 2;
}
function ingKaynakMi(k) { return !!(ING_SOZ[k] || ING_CUMLE[k]); }
/* metni [{en:false,t}, {en:true,t:'hello',ok:'helo'}] parçalarına ayırır (İngilizce parça yoksa tek Türkçe parça) */
function ingParcala(t) {
  const s = String(t), ar = [];
  const bos = function (b, e) { return !ar.some(function (x) { return b < x.e && e > x.b; }); };
  const ekle = function (b, e, metin, ok) { if (e > b && bos(b, e)) ar.push({ b: b, e: e, t: metin, ok: ok }); };
  let m;
  /* 1. açık işaretli parçalar */
  const reEt = new RegExp(ING_ET[0] + '([^' + ING_ET[1] + ']*)' + ING_ET[1], 'g');
  while ((m = reEt.exec(s))) ekle(m.index, m.index + m[0].length, m[1], ingOkunusYap(m[1]));
  /* 2. "hello" (helo) · hello (helo): yanındaki parantez okunuşuysa parantezle birlikte tek parça */
  const reP = /\(([^()]{1,60})\)/g;
  while ((m = reP.exec(s))) {
    let on = s.slice(0, m.index).replace(/\s+$/, '').replace(/[.!?]+$/, ''), basTirnak = 0;   /* "Raise your hand. (reyz yor hend)": cümle sonu noktası okunuştan önce gelebilir */
    const kapanis = /["\u201D\u00BB]$/.test(on); if (kapanis) on = on.slice(0, -1);
    const run = on.match(/[A-Za-z\u2019'][A-Za-z\u2019'-]*(?:[ \u00A0]+[A-Za-z\u2019'][A-Za-z\u2019'-]*){0,5}$/);
    if (!run) continue;
    const kelimeler = run[0].split(/[ \u00A0]+/), okK = ingAnahtar(m[1]);
    for (let n = Math.min(5, kelimeler.length); n >= 1; n--) {
      const aday = kelimeler.slice(kelimeler.length - n).join(' '), k = ingAnahtar(aday);
      if (!ING_SOZ[k] || !ING_SOZ[k].some(function (o) { return ingAnahtar(o) === okK; })) continue;
      let b = on.length - aday.length;
      if (kapanis && /["\u201C\u00AB]/.test(s.charAt(b - 1))) basTirnak = 1;
      ekle(b - basTirnak, m.index + m[0].length, aday, m[1]);
      break;
    }
  }
  /* 3. "sugar kelimesi "şugır" biçiminde okunur…": cümle başındaki İngilizce sözcük */
  m = s.match(/^([A-Za-z\u2019'][A-Za-z\u2019' -]{0,40}?) kelimesi(?= ")/);
  if (m && ING_SOZ[ingAnahtar(m[1])]) ekle(0, m[1].length, m[1], ING_SOZ[ingAnahtar(m[1])][0]);
  /* 4. tırnak içindeki İngilizce sözcük ya da cümle ("No" okunuşu nou…); okunuş / Türkçe karşılık tırnakları (biçiminde, okunur, demektir) Türkçe kalır */
  const reT = /(["\u201C\u00AB])([^"\u201D\u00BB]{1,90})(["\u201D\u00BB])/g;
  while ((m = reT.exec(s))) {
    const icerik = m[2], k = ingAnahtar(icerik), sonra = s.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if (/^\s*(biçiminde|okunur\b|demektir|kelimesinin İngilizcesi)/.test(sonra)) continue;
    const okMi = /^\s*(\u2192|\/\s*["\u201C\u00AB])/.test(sonra) && !/[çğıöşüİÇĞÖŞÜ]/.test(icerik);   /* "Turn left." / "Turn right." → Sola dön. / Sağa dön. */
    if (!(ingKaynakMi(k) || okMi || ingCumleMi(icerik))) continue;
    let bit = m.index + m[0].length, oku = ING_SOZ[k] ? ING_SOZ[k][0] : ingOkunusYap(icerik);
    const par = /^\s*\(([A-Za-z\u00C7\u011E\u0130\u00D6\u015E\u00DC\u00E7\u011F\u0131\u00F6\u015F\u00FC\u00E2\u00EE\u00FB' -]{1,40})\)/.exec(sonra);   /* "sofa" (soufa): bitişik parantez okunuştur */
    if (par) { bit += par[0].length; oku = par[1]; }
    ekle(m.index, bit, icerik, oku);
  }
  if (!ar.length) return [{ en: false, t: s }];
  ar.sort(function (x, y) { return x.b - y.b; });
  const out = []; let son = 0;
  ar.forEach(function (x) {
    if (x.b > son) out.push({ en: false, t: s.slice(son, x.b) });
    out.push({ en: true, t: x.t, ok: x.ok }); son = x.e;
  });
  if (son < s.length) out.push({ en: false, t: s.slice(son) });
  return out;
}
/* İngilizce ses yokken: İngilizce parçaların yerine Türkçe okunuş konur, bütün metin Türkçe sese gider */
function ingMetinTr(parcalar) {
  return parcalar.map(function (p) { return p.en ? ' ' + (p.ok || ingOkunusYap(p.t)) + ' ' : p.t; }).join('').replace(/[\uE000\uE001]/g, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}
/* ---- Arapça dersi: Latin harfli âyet okunuşu (yazının Arapçası kayıtlıysa) Arapça sesle okunur ----
   "Min şerril-vesvâsil-hannâs" gibi Türkçe harflerle yazılmış âyet Türkçe sesle okunursa yanlış telaffuz edilir.
   Âyetin Arapça yazısı kayıtlıysa (arAyetKayit) ve cihazda Arapça ses varsa metindeki Latin okunuş Arapça yazıyla değiştirilir;
   böylece Arapça parçayı Arapça ses okur. Metinde zaten Arap harfi varsa Latin yazı bir açıklamadır, dokunulmaz. */
const AR_AYET = {};       /* 'melikin nâs' → 'مَلِكِ النَّاسِ' */
function arAnahtar(s) { return String(s).toLocaleLowerCase('tr').replace(/[\u2018\u2019`\u00B4]/g, "'").replace(/[.!?,;:"\u201C\u201D\u00AB\u00BB()\-]/g, ' ').replace(/\s+/g, ' ').trim(); }
function arAyetKayit(ar, oku) { const k = arAnahtar(oku); if (k.length >= 6 && ar) AR_AYET[k] = String(ar).trim(); }
function arBaglam() { try { return typeof D !== 'undefined' && !!D && D.ders === 'kur'; } catch (e) { return false; } }
/* Metinde Arap harfi de varsa Latin okunuş yine de Arapça yazıya çevrilir (yalnız Arap harfi olmayan parçalarda): Latin âyet okunuşunu Türkçe ses "Türkçe ağzıyla" okurdu */
function arLatinCevirHepsi(t) {
  const s = String(t);
  if (!arVar(s)) return arLatinCevir(s);
  return arParcala(s).map(function (p) { return p.ar ? p.t : arLatinCevir(p.t); }).join('');
}
function arLatinCevir(t) {
  const s = String(t);
  if (arVar(s) || !Object.keys(AR_AYET).length) return s;             /* yazıda zaten Arap harfi varsa Latin okunuş açıklamadır, değişmez */
  if (!arLatinCevir.re) {
    arLatinCevir.re = new RegExp('(^|[^a-z\u00E0-\u024F\u0131])(' + Object.keys(AR_AYET).sort(function (a, b) { return b.length - a.length; }).map(function (a) {
      return a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019]").replace(/ /g, '[ \\-,;:.!?]+');
    }).join('|') + ')(?![a-z\u00E0-\u024F\u0131])', 'g');
  }
  const low = s.toLocaleLowerCase('tr'), re = new RegExp(arLatinCevir.re.source, 'g');
  let out = '', son = 0, m;
  while ((m = re.exec(low))) {
    const ar = AR_AYET[arAnahtar(m[2])];
    if (!ar) continue;
    const b = m.index + m[1].length;
    out += s.slice(son, b) + ' ' + ar + ' '; son = b + m[2].length;
  }
  return out ? out + s.slice(son) : s;
}
/* Dar ekranda uzun seçenekler (14+ harf) tek sütunda dizilir: iki sütunda taşıyor ve harfler kesiliyordu */
function seceneklerTek(q) { return !!q.uzun || (window.innerWidth < 640 && (q.opts || []).some(function (o) { return String(o).replace(/<[^>]*>/g, '').length > 13; })); }
/* güvenli HTML + kesirler alt alta */
function ksr(t) {
  return esc(t).replace(/(\d+)\/(\d+)/g, '<span class="kesir"><i>$1</i><i>$2</i></span>')
    .replace(new RegExp(AR_YALNIZ_ISARET.source, 'g'), '\u0640$1')                  /* tek başına işaret: tatvil üzerinde görünsün */
    .replace(new RegExp(AR_RE.source, 'g'), function (m) { return '<span class="ar' + (m.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').length > 13 ? ' uz' : '') + '">' + m + '</span>'; });   /* Arap harfleri büyük puntoyla ve sağdan sola; kısa öbek ortadan bölünmez (.uz: uzun, bölünebilir) */
}
function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* st: açık dersin karakteri (dersin kodu → yöneticinin atadığı karakter), adım ve ses durumu */
const st = { kar: 'zipir', adim: 'izle', sesAcik: true };
/* Adıyla hitap: anlatımın başındaki "Merhaba!" öğrencinin adıyla söylenir; kutlamalarda ara sıra ad eklenir */
function adKat(t) { const ad = Oturum.ad(); return ad ? String(t).replace(/^Merhaba!/, 'Merhaba ' + ad + '!') : t; }
function kutla(t) { const ad = Oturum.ad(); return ad && (window.__adHep || Math.random() < 0.6) ? String(t).replace(/^(Harika|Doğru|Aferin|Süper|Çok güzel|Tebrikler)([!,])/, '$1 ' + ad + '$2') : t; }

/* ---- sesli anlatım: cihazın Türkçe sesleri ----
   Tarayıcıda speechSynthesis, tablet uygulamasında yerel köprü (window.BaTTS → Android TextToSpeech) kullanılır.
   Cihazda kadın ve erkek Türkçe sesi varsa narin karakterler kadın sesini, ötekiler erkek sesini kullanır; aynı sesi paylaşan karakterler
   hafif ton ve hız farkıyla ayrılır. Sesin kadın mı erkek mi olduğu adından bilinmiyorsa yönetici "Sesler" bölümünde dinleyip işaretler.
   Her karakterin ses türü ve tonu ayrıca ayarlanabilir (Ayar: sesCins, cins, ton). */
const Ses = (function () {
  const sy = window.speechSynthesis, yerel = window.BaTTS || null; let sesler = [], sira = 0, sonBitince = null, agizBekle = 0;
  const BILINEN = [[/yelda|emel|seda|filiz|google t[üu]rk[çc]e/i, 'k'], [/(^|[^a-z])cem([^a-z]|$)|ahmet|tolga/i, 'e']];
  function tara() {
    if (yerel) {
      try { sesler = JSON.parse(yerel.voices() || '[]').map(function (v, i) { return { id: v.name, ad: 'Türkçe ses ' + (i + 1), alt: v.name }; }); } catch (e) { sesler = []; }
      return;
    }
    try { sesler = sy.getVoices().filter(function (x) { return /^tr/i.test(x.lang); }).map(function (v) { return { id: v.voiceURI || v.name, ad: v.name || 'Türkçe ses', v: v }; }); } catch (e) { sesler = []; }
  }
  function cins(v) {
    const k = (Ayar.al().sesCins || {})[v.id]; if (k) return k;
    for (let i = 0; i < BILINEN.length; i++) if (BILINEN[i][0].test(v.ad || '')) return BILINEN[i][1];
    return '';
  }
  /* karakterin ses türü: yönetici değiştirdiyse o, değiştirmediyse karakterin kendi türü ('k' kadın, 'e' erkek) */
  function kcins(k) { const c = (Ayar.al().cins || {})[k.id]; return c === 'k' || c === 'e' ? c : k.cins; }
  /* karakterin sesi: önce kendi türünden sesler, yoksa türü bilinmeyenler, o da yoksa eldeki sesler; aynı türden karakterlere sırayla dağıtılır */
  function sec(k) {
    if (!sesler.length) return null;
    const c = kcins(k), uygun = sesler.filter(function (v) { return cins(v) === c; }), bos = sesler.filter(function (v) { return !cins(v); });
    const havuz = uygun.length ? uygun : bos.length ? bos : sesler, ayni = KARAKTERLER.filter(function (x) { return kcins(x) === c; });
    return havuz[Math.max(0, ayni.indexOf(k)) % havuz.length];
  }
  /* karakterin tonu: yönetici değiştirdiyse o, değiştirmediyse karakterin kendi tonu */
  function ton(k) { const t = (Ayar.al().ton || {})[k.id]; return typeof t === 'number' && t >= 0.5 && t <= 2 ? t : k.perde; }
  function yenile() { tara(); if (yerel) console.log('BA_TTS sesler=' + sesler.length); if (typeof seslerCiz === 'function') { seslerCiz(); tonCiz(); } }
  if (yerel) { tara(); window.__ttsReady = yenile; window.__ttsBitti = function (id) { if (+id === sira) { agizBekle = 0; Canli.konus(0); const b = sonBitince; sonBitince = null; if (b) b(); } };
    /* konuşma motoru sesi gerçekten başlatınca ağız hareketi başlar (motor ilk cümlede ya da ses değişince gecikebiliyor) */
    window.__ttsBasla = function (id) { if (+id === sira && agizBekle) { const m = agizBekle; agizBekle = 0; Canli.konus(m); } }; }
  else if (sy) {
    tara(); try { sy.onvoiceschanged = yenile; } catch (e) { /* yoksay */ }
    /* Mobil tarayıcılarda ses listesi geç gelir: birkaç kez yeniden tara. */
    [400, 1200, 2500, 5000].forEach(function (ms) { setTimeout(function () { if (!sesler.length) yenile(); }, ms); });
    /* Mobil tarayıcılar konuşmayı ilk dokunuşa kadar kilitler: ilk dokunuşta sessiz bir cümleyle kilidi aç. */
    let acildi = false;
    const kilitAc = function () {
      if (acildi) return; acildi = true;
      try { if (sy.paused && sy.resume) sy.resume(); } catch (e) { /* yoksay */ }
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'tr-TR'; sy.speak(u); } catch (e) { /* yoksay */ }
      if (!sesler.length) setTimeout(yenile, 300);
    };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, kilitAc, { capture: true, passive: true }); });
  }
  /* Karakterin ağzı: Android'de motorun "başladım" bildirimi gelince (gelmezse 1,5 sn sonra), tarayıcıda hemen */
  function agizAc(ms) {
    if (!yerel) { Canli.konus(ms); return; }
    agizBekle = ms; const id = sira;
    setTimeout(function () { if (id === sira && agizBekle) { const m = agizBekle; agizBekle = 0; Canli.konus(m); } }, 1500);
  }
  function konus(metin, ses, perde, hiz, bitince) {
    const id = ++sira;
    klipDur();
    if (yerel) {
      try { sonBitince = bitince || null; yerel.speak(kesirSes(metin), ses ? ses.id : '', String(hiz), String(perde), String(id)); agizAc(String(metin).length * 140 + 5000); return true; } catch (e) { sonBitince = null; return false; }
    }
    if (!sy) return false;
    try {
      if (sy.speaking || sy.pending) sy.cancel();   // art arda cümlelerde gereksiz iptal, bazı cihazlarda sesi yutuyor
      const u = new SpeechSynthesisUtterance(kesirSes(metin));
      u.lang = 'tr-TR'; if (ses && ses.v) u.voice = ses.v; u.rate = hiz; u.pitch = perde;
      u.onend = u.onerror = function () { if (id === sira) { Canli.konus(0); if (bitince) bitince(); } };
      sy.speak(u); Canli.konus(String(metin).length * 140 + 5000); return true;
    } catch (e) { return false; }
  }
  /* başka dilde okuma (sözlüklerde İngilizce kelimeler): cihazda o dilin sesi varsa kullanılır, yoksa okunmaz */
  function dilSesleri(dil) {
    if (yerel) { try { return JSON.parse((yerel.langVoices ? yerel.langVoices(dil) : '[]') || '[]'); } catch (e) { return []; } }
    if (!sy) return [];
    try { return sy.getVoices().filter(function (x) { return new RegExp('^' + dil, 'i').test(x.lang); }); } catch (e) { return []; }
  }
  /* Uygulamaya gömülü İngilizce kayıtlar (ingses/NNN.mp3, kural tabanlı eSpeak NG ile üretilmiş): cihazda İngilizce ses yoksa kullanılır.
     Metin bütün olarak kayıtlıysa o çalınır; değilse bütün sözcükleri kayıtlıysa sözcük sözcük art arda çalınır; yoksa SESSİZ kalınır
     (İngilizce metin hiçbir zaman Türkçe sese verilmez). */
  let klipCalan = null;
  function klipDur() { if (klipCalan) { const a = klipCalan; klipCalan = null; try { a.onended = a.onerror = null; a.pause(); } catch (e) { /* yoksay */ } } }
  function klipListe(metin) {
    const k = ingAnahtar(metin);
    if (!k || !ING_KLIP) return null;
    if (ING_KLIP[k] !== undefined) return [ING_KLIP[k]];
    const w = k.split(' '), l = [];
    for (let i = 0; i < w.length; i++) { const n = ING_KLIP[w[i]]; if (n === undefined) return null; l.push(n); }
    return l.length ? l : null;
  }
  function klipVarMi() { return typeof Audio !== 'undefined' && !!ING_KLIP && Object.keys(ING_KLIP).length > 0; }
  function klipCal(liste, bitince, id) {
    let i = 0;
    const sonraki = function () {
      if (id !== sira) return;                                          /* araya başka konuşma girdi */
      if (i >= liste.length) { klipCalan = null; Canli.konus(0); if (bitince) bitince(); return; }
      let bitti = false;
      const a = klipCalan = new Audio('ingses/' + liste[i++] + '.mp3');
      const git = function () { if (bitti) return; bitti = true; if (klipCalan === a) setTimeout(sonraki, liste.length > 1 ? 90 : 0); };
      a.onended = git; a.onerror = git;
      try { const p = a.play(); if (p && p.catch) p.catch(git); } catch (e) { git(); }
    };
    Canli.konus(liste.length * 900 + 3000);
    sonraki();
    return true;
  }
  function konusDil(metin, dil, bitince, hiz) {
    const id = ++sira, ls = dilSesleri(dil);
    const h = hiz || 0.9;                                            /* kelime öğretiminde daha yavaş okunur */
    klipDur();
    if (!ls.length) {
      if (dil === 'en') { const l = klipListe(metin); if (l) return klipCal(l, bitince, id); }
      return false;
    }
    if (yerel) {
      try { sonBitince = bitince || null; yerel.speakLang(metin, dil, String(h), '1', String(id)); agizAc(String(metin).length * 150 + 4000); return true; } catch (e) { sonBitince = null; return false; }
    }
    try {
      if (sy.speaking || sy.pending) sy.cancel();
      const u = new SpeechSynthesisUtterance(metin);
      u.voice = ls[0]; u.lang = ls[0].lang || dil; u.rate = h; u.pitch = 1;
      u.onend = u.onerror = function () { if (id === sira) { Canli.konus(0); if (bitince) bitince(); } };
      sy.speak(u); Canli.konus(String(metin).length * 150 + 4000); return true;
    } catch (e) { return false; }
  }
  /* Dil dil ayrılmış parçaları art arda okur: Türkçe parça Türkçe sesle, İngilizce ve Arapça parça kendi sesiyle.
     İngilizce parçanın sesi cihazda yoksa gömülü kayıt çalınır, o da yoksa parça atlanır (okunuş yazısı Türkçe sese verilmez). */
  function cokDilli(parcalar, k, bitince, uzunluk) {
    let i = 0, oldu = false;
    const ilerle = function () {
      if (i >= parcalar.length) { Canli.konus(0); if (bitince) bitince(); return; }
      const p = parcalar[i++], metinP = String(p.t).trim();
      if (!metinP || !/[^\s.,;:!?"'\u2019\u201C\u201D\u00AB\u00BB()\u2192-]/.test(metinP)) return ilerle();
      oldu = true;
      let basarili;
      if (p.dil === 'ar') {
        basarili = konusDil(metinP, 'ar', ilerle, 0.68);
        if (!basarili) { const tr = arOkunus(metinP); basarili = tr ? konus(tr, sec(k), ton(k), k.hiz, ilerle) : false; }
      } else if (p.dil === 'en') {
        basarili = konusDil(metinP, 'en', ilerle, metinP.indexOf(' ') < 0 ? 0.65 : 0.75);     /* İngilizce ses → gömülü kayıt → sessiz; Türkçe sese ASLA verilmez */
      } else basarili = konus(metinP, sec(k), ton(k), k.hiz, ilerle);
      if (!basarili) ilerle();
    };
    ilerle();
    return oldu;
  }
  const ayarDegis = function (alan, id, v) { const o = Ayar.al(); o[alan] = o[alan] || {}; if (v === null || v === undefined || v === '') delete o[alan][id]; else o[alan][id] = v; Ayar.yaz(o); };
  return {
    var: !!(sy || yerel), yerel: !!yerel,
    turkce: function () { return sesler.length > 0; },
    /* tarayıcıda konuşma motoru var ama hiç ses yoksa (önizleme çerçevesi, eksik ses paketi) */
    engelli: function () { return !yerel && !!sy && sesler.length === 0; },
    liste: function () { return sesler.map(function (v) { return { id: v.id, ad: v.ad, alt: v.alt || '', cins: cins(v) }; }); },
    kimin: function (k) { const v = sec(k); return v ? v.id : ''; },
    cinsYaz: function (id, c) { ayarDegis('sesCins', id, c); },
    ton: ton,
    tonYaz: function (id, v) { ayarDegis('ton', id, typeof v === 'number' ? v : null); },
    kcins: kcins,
    kcinsYaz: function (id, c) { ayarDegis('cins', id, c && c !== krBul(id).cins ? c : null); },
    /* karakterlerin ses türü ve ton ayarlarını ilk hâline döndür (seslerin kadın / erkek işaretleri kalır) */
    sifirla: function () { const o = Ayar.al(); delete o.ton; delete o.cins; Ayar.yaz(o); },
    /* karakterin sesini kendi sesi, tonu ve hızıyla dinlet */
    dene: function (k, bitince) { return konus('Merhaba! Ben ' + k.ad + '. Sesim böyle olsun mu?', sec(k), ton(k), k.hiz, bitince); },
    /* ses listesinde deneme: sesi kendi tonunda dinlet */
    dinle: function (id, bitince) { const v = sesler.filter(function (x) { return x.id === id; })[0]; return konus('Merhaba! Ben bu sesle konuşuyorum. Birlikte sayı saymaya ne dersin?', v || null, 1, 0.95, bitince); },
    /* kar: konuşan karakter (verilmezse açık dersin karakteri) */
    soyle: function (metin, bitince, kar) {
      if (!(sy || yerel) || !st.sesAcik) { ++sira; return false; }
      const k = krBul(kar || st.kar);
      metin = String(metin);
      const arSes = dilSesleri('ar').length > 0;
      /* Arapça dersinde Latin harfli âyet okunuşu, Arapça yazısı kayıtlıysa Arapça sesle okunsun */
      if (arSes && arBaglam()) metin = arLatinCevirHepsi(metin);
      /* İngilizce dersinde (ve açıkça işaretlenen yerlerde) İngilizce sözcük ve cümleler ayrılır */
      let ingParca = null;
      if (ingBaglam() || metin.indexOf(ING_ET[0]) >= 0) {
        if (ingBaglam()) metin = ingOkunusSil(metin);                /* okunuş yazıları (gud nayt) sese verilmez */
        const pp = ingParcala(metin);
        if (pp.some(function (x) { return x.en; })) ingParca = ingEsitlikSoz(pp);   /* İngilizce parça: İngilizce ses ya da gömülü kayıt; Türkçe sese verilmez */
      }
      metin = metin.replace(/[\uE000\uE001]/g, '');
      if (arVar(metin) || ingParca) {                                /* birden çok dil: parça parça oku */
        let parcalar = [];
        if (arVar(metin) && arSes) arParcala(metin).forEach(function (p) { parcalar.push(p.ar ? { dil: 'ar', t: p.t } : { dil: 'tr', t: p.t }); });
        else if (arVar(metin)) {
          /* Cihazda Arapça ses yok: Arap harfleri Türkçe sesle okunmaz. Türkçe ses, Arapça harfleri Türk harflerine
             benzetip yanlış söyler; çocuk yanlış telaffuzu öğrenir. Bu yüzden Arapça parça atlanır, yazı ekranda kalır.
             Türkçe cümlelerde okunuş zaten tırnak içinde yazılıdır ("ب → be"), onu Türkçe ses doğru söyler. */
          metin = arMetinDus(metin);
          if (!String(metin).trim()) { ++sira; return false; }
        }
        if (!parcalar.length && ingParca) parcalar = ingParca.map(function (p) { return p.en ? { dil: 'en', t: p.t, ok: p.ok } : { dil: 'tr', t: p.t.replace(/[\uE000\uE001]/g, '') }; });
        else if (ingParca) {                                         /* hem Arapça hem İngilizce: Türkçe parçalar ayrıca bölünür */
          let yeniP = [];
          parcalar.forEach(function (p) {
            if (p.dil !== 'tr') { yeniP.push(p); return; }
            ingParcala(p.t).forEach(function (q) { yeniP.push(q.en ? { dil: 'en', t: q.t, ok: q.ok } : { dil: 'tr', t: q.t }); });
          });
          parcalar = yeniP;
        }
        if (parcalar.length) return cokDilli(parcalar, k, bitince, metin.length);
      }
      const ok = konus(metin, sec(k), ton(k), k.hiz, bitince);
      if (ok && /^\s*Merhaba/.test(String(metin))) Canli.selam();
      return ok;
    },
    /* dil: 'en' gibi. Cihazda o dilin sesi yoksa false döner (sayfa yazıyı gösterir, ses çıkmaz). */
    /* İngilizce için cihaz sesi YA DA gömülü kayıt yeterli; metin verilirse o metnin kaydı da aranır (sözlükte binlerce kelime var, hepsi kayıtlı değil) */
    dilVar: function (dil, metin) { return dilSesleri(dil).length > 0 || (dil === 'en' && klipVarMi() && (metin === undefined || !!klipListe(metin))); },
    klipVar: function (metin) { return klipVarMi() && (metin === undefined || !!klipListe(metin)); },
    /* Üç dilin ses durumu: uygulama Türkçe anlatım, İngilizce kelime ve Arapça okuma için ayrı ses kullanır. */
    dilDurum: function () {
      return { tr: sesler.length, en: dilSesleri('en').length, ar: dilSesleri('ar').length, enKlip: klipVarMi() };
    },
    /* Cihazın seslendirme ayarlarını açar: yönetici eksik dili oradan kurar. Tarayıcıda çalışmaz. */
    ayarAc: function (indir) {
      if (!yerel) return false;
      try { return !!(indir && yerel.installVoiceData ? yerel.installVoiceData() : yerel.openTtsSettings && yerel.openTtsSettings()); }
      catch (e) { return false; }
    },
    ayarVar: function () { return !!(yerel && (yerel.openTtsSettings || yerel.installVoiceData)); },
    /* Ses listesini yeniden tarar: yönetici dili kurup geri döndüğünde çağrılır. */
    tazele: function () { yenile(); },
    soyleDil: function (metin, dil, bitince, hiz) {
      if (!(sy || yerel) || !st.sesAcik) { ++sira; return false; }
      return konusDil(String(metin), dil, bitince, hiz);
    },
    sus: function () { sira++; sonBitince = null; agizBekle = 0; klipDur(); Canli.konus(0); try { if (yerel) yerel.stop(); else if (sy) sy.cancel(); } catch (e) { /* yoksay */ } }
  };
})();

/* ---- onluk taban blokları: birlik sarı, onluk yeşil, yüzlük mavi. Bir resimde hep aynı ölçek (u) kullanılır:
   1 birlik = onluğun bir karesi, 1 onluk = yüzlüğün bir sırası. ---- */
const RB = { b: ['#FFC61A', '#B88600'], o: ['#3CCB8A', '#12784B'], y: ['#5B9BFF', '#1A4CB0'] };
function kup(p, x, y, u) { return svgEl('rect', { x: x, y: y, width: u, height: u, rx: u * 0.18, fill: RB.b[0], stroke: RB.b[1], 'stroke-width': Math.max(1.2, u * 0.13) }, p); }
function cubuk(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u, height: u * 10, rx: u * 0.18, fill: RB.o[0], stroke: RB.o[1], 'stroke-width': Math.max(1.2, u * 0.13) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + u;
  svgEl('path', { d: d, stroke: RB.o[1], 'stroke-width': Math.max(0.8, u * 0.09), fill: 'none' }, g);
  return g;
}
function levha(p, x, y, u) {
  const g = svgEl('g', {}, p);
  svgEl('rect', { x: x, y: y, width: u * 10, height: u * 10, rx: u * 0.25, fill: RB.y[0], stroke: RB.y[1], 'stroke-width': Math.max(1.4, u * 0.15) }, g);
  let d = ''; for (let i = 1; i < 10; i++) d += 'M' + x + ' ' + (y + i * u) + 'h' + (u * 10) + 'M' + (x + i * u) + ' ' + y + 'v' + (u * 10);
  svgEl('path', { d: d, stroke: RB.y[1], 'stroke-width': Math.max(0.6, u * 0.07), fill: 'none', opacity: 0.75 }, g);
  return g;
}
/* Tek başına yazılan durak/okuma işareti (ۖ ۗ ۘ ۚ …) harfsiz kalınca küçücük ve satırın üstünde görünür; tatvil (ـ) üzerine konup büyütülür. */
const AR_YALNIZ_ISARET = /(?<![\u0621-\u064A\u0671-\u06D5\u064B-\u065F\u0670\u06D6-\u06ED\u0640])([\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED])/g;
function yazi(p, x, y, t, boy, renk, hiza) {
  const e = svgEl('text', { x: x, y: y, 'font-size': boy, fill: renk || '#22305A', 'text-anchor': hiza || 'middle' }, p);
  if (typeof t === 'string' && new RegExp(AR_YALNIZ_ISARET.source).test(t)) {
    t.split(new RegExp(AR_YALNIZ_ISARET.source, 'g')).forEach(function (par, i) {
      if (!par) return;
      if (i % 2) svgEl('tspan', { 'font-size': Math.round(boy * 1.5), style: 'font-family:Amiri,serif;font-weight:400' }, e, '\u0640' + par + ' ');
      else e.appendChild(document.createTextNode(par));
    });
  } else if (t !== undefined) e.textContent = t;
  return e;
}
/* Sayıyı bloklarla çizer; hepsi aynı ölçekte (u = 10). sabit: tuval yüksekliği değişmesin (etkinlik ekranı) */
function bloklariCiz(svg, k, sabit) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const u = 10, satir = Math.ceil(k.y / 5), y0 = 8 + (sabit ? 2 : satir) * 108;
  for (let i = 0; i < k.y; i++) levha(svg, 8 + (i % 5) * 108, 8 + Math.floor(i / 5) * 108, u);
  for (let i = 0; i < k.o; i++) cubuk(svg, 12 + i * 18, y0, u);
  for (let i = 0; i < k.b; i++) kup(svg, 200 + i * 22, y0 + 90, u);
  svg.setAttribute('viewBox', '0 0 556 ' + (y0 + 108));
}

/* ---- animasyon motoru ----
   Her sahne adımlardan oluşur. Bir adım = anlatıcının bir cümlesi + o cümlede sözü geçen nesnelerin
   ekrana girmesi ya da çıkması. Sıradaki adıma, cümle bittiğinde ve hareket tamamlandığında geçilir;
   böylece ses ile görüntü birlikte ilerler. Bütün hareketler yumuşak (yavaş başlar, yavaş biter). */
function ciz(e) { e.n.setAttribute('transform', 'translate(' + e.x.toFixed(2) + ' ' + e.y.toFixed(2) + ')' + (e.a !== undefined ? ' rotate(' + e.a.toFixed(2) + ')' : '')); e.n.setAttribute('opacity', e.o.toFixed(3)); }
const Tw = {
  l: [], raf: 0, ani: false, son: 0,
  ekle: function (e, hedef, ms, gec) {
    if (this.ani) { for (const k in hedef) e[k] = hedef[k]; ciz(e); return; }
    const hiz = window.__hiz || 1, t0 = performance.now() + (gec || 0) / hiz, d = Math.max(1, ms / hiz);
    for (const k in hedef) this.l.push({ e: e, k: k, b: hedef[k], t0: t0, d: d, a: undefined });
    this.son = Math.max(this.son, t0 + d);
    if (!this.raf) this.raf = requestAnimationFrame(Tw.kare);
  },
  kare: function () {
    const T = Tw, now = performance.now(), kalan = [];
    for (let i = 0; i < T.l.length; i++) {
      const w = T.l[i]; if (now < w.t0) { kalan.push(w); continue; }
      if (w.a === undefined) w.a = w.e[w.k];
      const u = Math.min(1, (now - w.t0) / w.d), q = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      w.e[w.k] = w.a + (w.b - w.a) * q; ciz(w.e); if (u < 1) kalan.push(w);
    }
    T.l = kalan; T.raf = kalan.length ? requestAnimationFrame(T.kare) : 0;
  },
  temizle: function () { this.l = []; this.son = 0; cancelAnimationFrame(this.raf); this.raf = 0; }
};
function gir(e, ms, gec) { if (e.o < 0.01) e.y = e.y0 + 8; Tw.ekle(e, { o: 1, y: e.y0 }, ms || 650, gec); return e; }
function cik(e, ms, gec) { Tw.ekle(e, { o: 0 }, ms || 500, gec); return e; }
function don(e, a, ms, gec) { if (e.a === undefined) e.a = 0; Tw.ekle(e, { a: a }, ms || 1200, gec); return e; }
function git(e, x, y, ms, gec) { e.y0 = y; Tw.ekle(e, { x: x, y: y }, ms || 1100, gec); return e; }
function Sahne(g) { this.g = g; this.adimlar = []; }
Sahne.prototype.e = function (x, y, kur) { const n = svgEl('g', {}, this.g); kur(n); const e = { n: n, x: x, y: y, y0: y, o: 0 }; ciz(e); return e; };
/* ara: birikimli alt yazının ara adımı (sayma dizisi büyürken); sahnenin son hâlindeki özet yazıya yalnızca dizinin tamamı girer */
Sahne.prototype.adim = function (say, alt, fn, ara) { this.adimlar.push({ say: say, alt: alt || say, fn: fn, ara: !!ara }); };
Sahne.prototype.yazi = function (x, y, t, boy, renk) { return this.e(x, y, function (n) { yazi(n, 0, 0, t, boy, renk); }); };
Sahne.prototype.kup = function (x, y, u) { return this.e(x, y, function (n) { kup(n, 0, 0, u); }); };
Sahne.prototype.cubuk = function (x, y, u) { return this.e(x, y, function (n) { cubuk(n, 0, 0, u); }); };
Sahne.prototype.levha = function (x, y, u) { return this.e(x, y, function (n) { levha(n, 0, 0, u); }); };
Sahne.prototype.serit = function (t, y) { return this.e(320, y || 334, function (n) { svgEl('rect', { x: -260, y: -27, width: 520, height: 40, rx: 20, fill: '#FFFFFF', stroke: '#C6D3EA', 'stroke-width': 2.5 }, n); yazi(n, 0, 2, t, 22, '#22305A'); }); };
Sahne.prototype.tablo = function (x, y, rakamlar) {
  const adlar = ['Yüzler', 'Onlar', 'Birler'], renk = [RB.y, RB.o, RB.b], self = this;
  const kutu = this.e(x, y, function (n) {
    for (let i = 0; i < 3; i++) {
      svgEl('rect', { x: i * 92, y: 0, width: 86, height: 34, rx: 10, fill: renk[i][0], stroke: renk[i][1], 'stroke-width': 2.5 }, n);
      yazi(n, i * 92 + 43, 24, adlar[i], 19, i === 2 ? '#4A3600' : '#FFFFFF');
      svgEl('rect', { x: i * 92, y: 40, width: 86, height: 74, rx: 12, fill: '#FFFFFF', stroke: renk[i][1], 'stroke-width': 2.5 }, n);
    }
  });
  return { kutu: kutu, r: rakamlar.map(function (d, i) { return self.yazi(x + i * 92 + 43, y + 98, String(d), 58, renk[i][1]); }) };
};

/* ---- dersin sahneleri: 4 bölüm. Her adımda: say = sesli anlatım (sayılar okunuşuyla), alt = ekrandaki altyazı ---- */
const BOLUMLER = ['Birlik, onluk, yüzlük', 'Üç basamaklı sayıyı oluşturalım', 'Basamak değeri ve çözümleme', 'Sıfır olan basamaklar'];
const YUZLER = ['Yüz.', 'İki yüz.', 'Üç yüz.', 'Dört yüz.', 'Beş yüz.', 'Altı yüz.', 'Yedi yüz.', 'Sekiz yüz.', 'Dokuz yüz.'];
const SAHNELER = [
  { b: 0, kur: function (S) {
      const bas = S.yazi(320, 170, 'Üç basamaklı sayılar', 44, '#22305A'), alt = S.yazi(320, 214, '1000\'e kadar', 26, '#5A2FB0');
      const kupler = [], cubuklar = [];
      for (let i = 0; i < 10; i++) kupler.push(S.kup(40 + i * 30, 150, 22));
      const ilk = S.cubuk(40, 40, 22);
      for (let i = 1; i < 10; i++) cubuklar.push(S.cubuk(40 + i * 30, 40, 22));
      const lev = S.levha(40, 40, 22);
      const e1 = S.yazi(470, 110, '10 birlik = 1 onluk', 25, '#12784B'), e2 = S.yazi(470, 166, '10 onluk = 1 yüzlük', 25, '#1A4CB0'), e3 = S.yazi(470, 222, '1 yüzlük = 100 birlik', 25, '#7A5900');
      S.adim('Merhaba! Bugün üç basamaklı sayıları öğreniyoruz.', null, function () { gir(bas); gir(alt, 650, 250); });
      S.adim('Önce hatırlayalım. On birlik, bir onluk eder.', 'Önce hatırlayalım: 10 birlik, 1 onluk eder.', function () {
        cik(bas); cik(alt);
        kupler.forEach(function (k, i) { gir(k, 500, 350 + i * 40); git(k, 40, 40 + i * 22, 1200, 1500); cik(k, 450, 2950); });
        gir(ilk, 500, 2800); gir(e1, 650, 2900);
      });
      S.adim('On onluk, bir yüzlük eder.', '10 onluk, 1 yüzlük eder.', function () {
        cubuklar.forEach(function (c, i) { gir(c, 500, i * 45); git(c, 40 + (i + 1) * 22, 40, 1200, 1300); cik(c, 450, 2750); });
        cik(ilk, 450, 2750); gir(lev, 500, 2600); gir(e2, 650, 2700);
      });
      S.adim('Bir yüzlükte yüz tane birlik vardır.', '1 yüzlükte 100 tane birlik vardır.', function () { gir(e3); });
    } },
  { b: 0, kur: function (S) {
      const lv = [], sy = [];
      for (let i = 0; i < 10; i++) { const x = 44 + (i % 5) * 114, y = 20 + Math.floor(i / 5) * 132; lv.push(S.levha(x, y, 9)); sy.push(S.yazi(x + 45, y + 114, String((i + 1) * 100), 22, i === 9 ? '#5A2FB0' : '#1A4CB0')); }
      const sr = S.serit('10 yüzlük = 1000 (bin)');
      S.adim('Şimdi yüzlükleri yüzer yüzer sayalım.', 'Yüzlükleri yüzer yüzer sayalım.', null);
      YUZLER.forEach(function (t, i) { S.adim(t, String((i + 1) * 100), function () { gir(lv[i], 550); gir(sy[i], 550, 120); }); });
      S.adim('Bin.', '1000', function () { gir(lv[9], 550); gir(sy[9], 550, 120); });
      S.adim('On tane yüzlük, bin eder. Bin, dört basamaklı bir sayıdır.', '10 yüzlük bin eder. Bin, dört basamaklı bir sayıdır.', function () { gir(sr); });
    } },
  { b: 1, kur: function (S) {
      const u = 13, lv = [S.levha(24, 36, u), S.levha(164, 36, u)], cb = [], kp = [];
      for (let i = 0; i < 4; i++) cb.push(S.cubuk(322 + i * 24, 36, u));
      for (let i = 0; i < 3; i++) kp.push(S.kup(446 + i * 24, 36 + 9 * u, u));
      const a1 = S.yazi(159, 204, '2 yüzlük', 25, '#1A4CB0'), a2 = S.yazi(364, 204, '4 onluk', 25, '#12784B'), a3 = S.yazi(476, 204, '3 birlik', 25, '#7A5900');
      const d1 = S.yazi(159, 254, '200', 44, '#1A4CB0'), d2 = S.yazi(364, 254, '40', 44, '#12784B'), d3 = S.yazi(476, 254, '3', 44, '#7A5900');
      S.adim('Bu bloklara bakalım.', null, function () { lv.concat(cb, kp).forEach(function (e, i) { gir(e, 600, i * 60); }); });
      S.adim('İki yüzlük,', '2 yüzlük,', function () { gir(a1); });
      S.adim('dört onluk', '4 onluk', function () { gir(a2); });
      S.adim('ve üç birlik var.', 've 3 birlik var.', function () { gir(a3); });
      S.adim('İki yüzlük, iki yüz eder.', '2 yüzlük 200 eder.', function () { gir(d1); });
      S.adim('Dört onluk, kırk eder.', '4 onluk 40 eder.', function () { gir(d2); });
      S.adim('Üç birlik, üç eder.', '3 birlik 3 eder.', function () { gir(d3); });
    } },
  { b: 1, kur: function (S) {
      const u = 7, kucuk = [S.levha(40, 22, u), S.levha(118, 22, u)];
      for (let i = 0; i < 4; i++) kucuk.push(S.cubuk(200 + i * 13, 22, u));
      for (let i = 0; i < 3; i++) kucuk.push(S.kup(262 + i * 13, 22 + 9 * u, u));
      const t = S.tablo(30, 124, [2, 4, 3]), buyuk = S.yazi(480, 150, '243', 84, '#22305A'), oku1 = S.yazi(480, 204, 'iki yüz kırk üç', 28, '#5A2FB0');
      S.adim('Sayıyı basamak tablosuna yazalım.', null, function () { kucuk.forEach(function (e) { gir(e, 500); }); gir(t.kutu, 650, 300); });
      S.adim('Yüzler basamağına iki,', 'Yüzler basamağına 2,', function () { gir(t.r[0]); });
      S.adim('onlar basamağına dört,', 'onlar basamağına 4,', function () { gir(t.r[1]); });
      S.adim('birler basamağına üç yazarız.', 'birler basamağına 3 yazarız.', function () { gir(t.r[2]); });
      S.adim('Sayımız iki yüz kırk üç.', 'Sayımız 243: iki yüz kırk üç.', function () { gir(buyuk); gir(oku1, 650, 350); });
    } },
  { b: 2, kur: function (S) {
      const rk = [RB.y[1], RB.o[1], '#B88600'], rak = ['2', '4', '3'], deg = ['200', '40', '3'], ad = ['yüzler', 'onlar', 'birler'], bas = S.yazi(320, 40, 'Basamak değeri', 28, '#22305A');
      const R = [], O = [], D = [], A = [];
      for (let i = 0; i < 3; i++) {
        const x = 190 + i * 130;
        R.push(S.yazi(x, 136, rak[i], 96, rk[i]));
        O.push(S.e(x, 156, function (n) { svgEl('path', { d: 'M0 0v44M-10 32l10 14 10-14', fill: 'none', stroke: rk[i], 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, n); }));
        D.push(S.yazi(x, 258, deg[i], 54, rk[i])); A.push(S.yazi(x, 288, ad[i] + ' basamağı', 17, '#5B6C93'));
      }
      const tek = S.serit('4 tek başına 4; onlar basamağında 40');
      S.adim('Bir rakamın basamak değeri, bulunduğu basamağa göre değişir.', null, function () { gir(bas); R.forEach(function (e, i) { gir(e, 650, 250 + i * 120); }); });
      S.adim('İki yüz kırk üç sayısında, ikinin basamak değeri iki yüz.', '243 sayısında 2\'nin basamak değeri 200.', function () { gir(O[0], 500); gir(D[0], 650, 250); gir(A[0], 650, 250); });
      S.adim('Dördün basamak değeri kırk.', '4\'ün basamak değeri 40.', function () { gir(O[1], 500); gir(D[1], 650, 250); gir(A[1], 650, 250); });
      S.adim('Üçün basamak değeri üçtür.', '3\'ün basamak değeri 3\'tür.', function () { gir(O[2], 500); gir(D[2], 650, 250); gir(A[2], 650, 250); });
      S.adim('Dört rakamı tek başına dörttür. Ama onlar basamağında olduğu için burada değeri kırktır.', '4 rakamı tek başına 4\'tür. Onlar basamağında olduğu için burada değeri 40\'tır.', function () { A.forEach(function (e) { cik(e); }); gir(tek, 650, 300); });
    } },
  { b: 2, kur: function (S) {
      const bas = S.yazi(320, 58, 'Sayıyı çözümleme', 28, '#22305A');
      const p = [['243', 104, '#22305A'], ['=', 198, '#22305A'], ['200', 286, RB.y[1]], ['+', 374, '#22305A'], ['40', 436, RB.o[1]], ['+', 502, '#22305A'], ['3', 552, '#B88600']].map(function (x) { return S.yazi(x[1], 180, x[0], 62, x[2]); });
      const sr = S.serit('2 yüzlük + 4 onluk + 3 birlik', 262), ad = S.serit('Buna "çözümleme" denir');
      S.adim('Basamak değerlerini toplarsak sayının kendisini buluruz.', null, function () { gir(bas); gir(p[0], 650, 250); gir(p[1], 650, 500); });
      S.adim('İki yüz,', '200', function () { gir(p[2]); });
      S.adim('artı kırk,', '+ 40', function () { gir(p[3], 450); gir(p[4], 650, 200); });
      S.adim('artı üç,', '+ 3', function () { gir(p[5], 450); gir(p[6], 650, 200); });
      S.adim('iki yüz kırk üç eder.', '200 + 40 + 3 = 243', function () { gir(sr); });
      S.adim('Buna sayıyı çözümleme denir.', null, function () { gir(ad); });
    } },
  { b: 3, kur: function (S) {
      const u = 7, lv = [S.levha(24, 20, u), S.levha(102, 20, u), S.levha(180, 20, u)], kp = [];
      const bos = S.e(262, 20, function (n) { svgEl('rect', { x: 0, y: 0, width: 58, height: 70, rx: 10, fill: 'none', stroke: RB.o[1], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, n); yazi(n, 29, 31, 'onluk', 16, RB.o[1]); yazi(n, 29, 52, 'yok', 16, RB.o[1]); });
      for (let i = 0; i < 5; i++) kp.push(S.kup(338 + i * 13, 20 + 9 * u, u));
      const t = S.tablo(30, 118, [3, 0, 5]), buyuk = S.yazi(480, 160, '305', 84, '#22305A'), oku1 = S.yazi(480, 210, 'üç yüz beş', 28, '#5A2FB0'), yn = S.yazi(480, 256, '35 değil!', 24, '#A82A24');
      S.adim('Dikkat! Bu sayıda üç yüzlük', 'Dikkat! Bu sayıda 3 yüzlük', function () { lv.forEach(function (e, i) { gir(e, 600, i * 120); }); });
      S.adim('ve beş birlik var.', 've 5 birlik var.', function () { kp.forEach(function (e, i) { gir(e, 500, i * 70); }); });
      S.adim('Ama hiç onluk yok.', null, function () { gir(bos); });
      S.adim('Boş kalan basamağa sıfır yazarız.', 'Boş kalan basamağa 0 yazarız.', function () { gir(t.kutu, 600); gir(t.r[0], 600, 350); gir(t.r[2], 600, 350); gir(t.r[1], 700, 1000); });
      S.adim('Sayımız üç yüz beş.', 'Sayımız 305: üç yüz beş.', function () { gir(buyuk); gir(oku1, 650, 350); });
      S.adim('Sıfır yazmazsak sayı otuz beş olurdu.', '0 yazmazsak sayı 35 olurdu.', function () { gir(yn); });
    } },
  { b: 3, kur: function (S) {
      const u = 5, sol = [], sag = [];
      for (let i = 0; i < 3; i++) { sol.push(S.levha(34 + i * 56, 30, u)); sag.push(S.levha(354 + i * 56, 30, u)); }
      for (let i = 0; i < 4; i++) { sol.push(S.kup(210 + i * 11, 30 + 9 * u, u)); sag.push(S.cubuk(530 + i * 11, 30, u)); }
      const n1 = S.yazi(160, 160, '304', 72, '#22305A'), o1 = S.yazi(160, 200, 'üç yüz dört', 24, '#5A2FB0'), n2 = S.yazi(480, 160, '340', 72, '#22305A'), o2 = S.yazi(480, 200, 'üç yüz kırk', 24, '#5A2FB0');
      const cz = S.e(320, 20, function (n) { svgEl('path', { d: 'M0 0v200', stroke: '#C6D3EA', 'stroke-width': 3, 'stroke-dasharray': '8 8' }, n); }), sr = S.serit('Rakamlar aynı, yerleri farklı: sayılar da farklı', 262);
      S.adim('Şimdi iki sayıyı karşılaştıralım. Üç yüzlük ve dört birlik: üç yüz dört.', '3 yüzlük ve 4 birlik: 304, üç yüz dört.', function () { sol.forEach(function (e, i) { gir(e, 550, i * 70); }); gir(n1, 650, 700); gir(o1, 650, 900); });
      S.adim('Üç yüzlük ve dört onluk: üç yüz kırk.', '3 yüzlük ve 4 onluk: 340, üç yüz kırk.', function () { gir(cz, 500); sag.forEach(function (e, i) { gir(e, 550, i * 70); }); gir(n2, 650, 700); gir(o2, 650, 900); });
      S.adim('Rakamlar aynı, ama sıfırın yeri değişince sayı da değişir.', null, function () { gir(sr); });
    } },
  { b: 3, kur: function (S) {
      const bas = S.yazi(320, 48, 'Aklında kalsın', 32, '#5A2FB0'), self = S;
      const kart = function (y, t, renk) { return self.e(320, y, function (n) { svgEl('rect', { x: -255, y: -30, width: 510, height: 50, rx: 16, fill: '#FFFFFF', stroke: renk, 'stroke-width': 3 }, n); yazi(n, 0, 6, t, 24, '#22305A'); }); };
      const k1 = kart(110, '10 birlik = 1 onluk · 10 onluk = 1 yüzlük', RB.o[1]), k2 = kart(172, 'Yüzler · Onlar · Birler basamağı', RB.y[1]), k3 = kart(234, 'Basamak değeri basamağa bağlıdır', '#8E5BEA'), k4 = kart(296, 'Boş basamağa 0 yazılır', RB.b[1]);
      S.adim('Aklında kalsın.', null, function () { gir(bas); });
      S.adim('On birlik bir onluk, on onluk bir yüzlük eder.', '10 birlik 1 onluk, 10 onluk 1 yüzlük eder.', function () { gir(k1); });
      S.adim('Üç basamaklı sayılarda soldan sağa yüzler, onlar ve birler basamağı bulunur.', null, function () { gir(k2); });
      S.adim('Bir rakamın basamak değeri, bulunduğu basamağa bağlıdır.', null, function () { gir(k3); });
      S.adim('Boş kalan basamağa sıfır yazılır.', 'Boş kalan basamağa 0 yazılır.', function () { gir(k4); });
    } }
];
/* Bölüm sonu "Anladın mı?" soruları (üreteçten; cevaplar hesaplanır) */
function bolumSorusu(b) {
  const seed = Math.floor(Math.random() * 1e9) + 1;
  if (b === 0) return soruUret('iliski', seed);
  if (b === 1) return soruUret('blok', seed);
  if (b === 2) return soruUret('deger', seed);
  for (let i = 0; i < 400; i++) { const q = soruUret('yob', seed + i); if (/ 0 onluk| 0 birlik/.test(q.q)) return q; }
  return soruUret('yob', seed);
}

/* ---- ders kaydı: her ders kendi sahnelerini, bölüm sorularını, etkinliğini ve soru türlerini taşır ---- */
const DERSLER = [{ id: 'm3-1-1', sinif: 3, ders: 'mat', birim: 0, ad: 'Üç basamaklı sayılar ve basamak değeri', cikti: 'MAT.3.1.1 · MAT.3.1.2', bolumler: BOLUMLER, sahneler: SAHNELER, soru: bolumSorusu,
  turler: ['blok', 'yob', 'deger', 'hane', 'yaz', 'okunus', 'topla', 'cozumle', 'iliski'] }];
let D = DERSLER[0];
/* Öğretim programındaki birimler (tema / ünite adları): BIRIM['sınıf|ders'] = [ad, ...]; konular kendi birim sırasını taşır */
const DERS_AD = { mat: 'Matematik', tur: 'Türkçe', hay: 'Hayat Bilgisi', fen: 'Fen Bilimleri', sos: 'Sosyal Bilgiler', ing: 'İngilizce', kur: "Kur'an Okuma" };
const SINIF_DERS = { 3: ['mat', 'tur', 'hay', 'fen', 'ing', 'kur'], 4: ['mat', 'tur', 'fen', 'sos', 'ing', 'kur'] };
/* Yöneticinin açık bıraktığı dersler (sınıf sınıf); kapalı dersler öğrenci ekranında görünmez */
function acikDersler(sinif) { return SINIF_DERS[sinif].filter(function (d) { return Ayar.aktif(sinif, d); }); }
/* İki öğretim programı birlikte bulunur; yönetici hangisinin kullanılacağını seçer.
   BIRIM: önceki (2018) öğretim programı · BIRIM_M: Türkiye Yüzyılı Maarif Modeli
   HARITA_M: aynı konuların Maarif Modeli'ndeki ünite/tema sırası (konu kimliği -> birim no) */
const BIRIM = {};
const BIRIM_M = {};
const HARITA_M = {};
const HARITA_O = {};
/* Konuların 'birim' alanı hangi programa göre yazıldı: TEMEL['sınıf|ders'] */
const TEMEL = {};
const MUFREDAT_AD = { maarif: 'Türkiye Yüzyılı Maarif Modeli', onceki: 'Önceki öğretim programı (2018)' };
/* 2026-2027'de ilkokulda 1, 2 ve 3. sınıflar Maarif Modeli; 4. sınıf önceki programla okur. */
const MUFREDAT_VARSAYILAN = { 3: 'maarif', 4: 'onceki' };
Ayar.mufredat = function (sinif) { return (this.al().muf || {})[sinif] || MUFREDAT_VARSAYILAN[sinif] || 'onceki'; };
Ayar.mufredatYaz = function (sinif, deger) { const o = this.al(); o.muf = o.muf || {}; o.muf[sinif] = deger; this.yaz(o); };
function birimAdlari(sinif, ders) {
  const k = sinif + '|' + ders;
  if (Ayar.mufredat(sinif) === 'maarif' && BIRIM_M[k]) return BIRIM_M[k];
  if (Ayar.mufredat(sinif) === 'onceki' && BIRIM[k]) return BIRIM[k];
  return BIRIM[k] || BIRIM_M[k] || [];
}
function konuBirimi(x) {
  const k = x.sinif + '|' + x.ders, prog = Ayar.mufredat(x.sinif), temel = TEMEL[k] || 'onceki';
  if (prog === temel) return x.birim;
  const h = (prog === 'maarif' ? HARITA_M : HARITA_O)[k];
  if (h && h[x.id] != null) return h[x.id];
  return x.birim;
}
/* iki programda da aynı birimleri kullanan dersler için kısa yol */
function mufredatEs(k, temel) { TEMEL[k] = temel; }
BIRIM_M['3|mat'] = ['1. Tema: Sayılar ve Nicelikler (1)', '2. Tema: Sayılar ve Nicelikler (2)', '3. Tema: İşlemlerden Cebirsel Düşünmeye', '4. Tema: Nesnelerin Geometrisi (1)', '5. Tema: Nesnelerin Geometrisi (2)', '6. Tema: Veriye Dayalı Araştırma'];
TEMEL['3|mat'] = 'maarif';
BIRIM['3|mat'] = ['1. Ünite: Doğal Sayılar', '2. Ünite: Doğal Sayılarla Toplama ve Çıkarma', '3. Ünite: Doğal Sayılarla Çarpma ve Bölme', '4. Ünite: Kesirler', '5. Ünite: Geometri', '6. Ünite: Ölçme ve Veri'];
function dersBul(id) { for (let i = 0; i < DERSLER.length; i++) if (DERSLER[i].id === id) return DERSLER[i]; return null; }
function birimKonulari(sinif, ders, birim) { return DERSLER.filter(function (d) { return d.sinif === sinif && d.ders === ders && konuBirimi(d) === birim; }); }
function dersKonulari(sinif, ders) { return DERSLER.filter(function (d) { return d.sinif === sinif && d.ders === ders; }); }
function durum(id) { const k = Kayit.al(); return (k.d && k.d[id || D.id]) || {}; }
function durumYaz(degis) { const k = Kayit.al(); k.d = k.d || {}; const x = k.d[D.id] || {}; degis(x); k.d[D.id] = x; Kayit.yaz(k); }

/* ---- görünümler ---- */
function goster(v) {
  Array.prototype.forEach.call(document.querySelectorAll('#app > .view'), function (el) { el.hidden = el.id !== 'v-' + v; });
  const el = $('#v-' + v); if (el && el.scrollTo) el.scrollTo(0, 0);
  st.gorunum = v; if (v !== 'ders') { Sure.yaz(); Sure.ders = ''; }
  if (v !== 'kuran' && typeof KuranDinle !== 'undefined' && KuranDinle.a) KuranDinle.dur();
}

/* ---- açılış ve kapanış: Adile Teyze zil çalar ---- */
const Zil = {
  ctx: null,
  cal: function (anlar) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx || (this.ctx = new AC()); if (c.state === 'suspended' && c.resume) c.resume();
      anlar.forEach(function (ms) {
        [[1318, 0.28], [2637, 0.13], [3951, 0.06]].forEach(function (f) {
          const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + ms / 1000;
          o.type = 'sine'; o.frequency.value = f[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(f[1], t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
          o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.9);
        });
      });
    } catch (e) { /* ses yoksa sessiz geç */ }
  }
};
/* ---- karakterlerin doğa sesleri ----
   Kısa sesler uygulamaya gömülüdür (kayıt değil, üretilmiş sesler). Yalnız anlatıcı karakter, anlatım yokken, atıştırırken ya da
   keyiflenince, en çok 22 saniyede bir ve kısık sesle çıkarır. Yönetici "Ayarlar" bölümünden kapatabilir. */
/* Karakter sesleri GERÇEK KAYITLARDIR (tools_efekt2.py; kaynaklar art/efekt_kaynak/KAYNAKLAR.txt). Kaydı bulunmayan hayvanlar (sincap, tavşan, ayı, kirpi, güvercin) ses çıkarmaz;
   üretilmiş (yapay) sesler 17.12.2026'da kaldırıldı: kullanıcı "ilgisiz" buldu. Yeni kayıt gelince: tools_efekt2.py SESLER + aşağıdaki iki tablo. */
const EFEKT_AD = { miyav: 'Miyavlama', miyav2: 'Kısa miyavlama', hav: 'Havlama', hav1: 'Tek havlama', civ: 'Cıvıltı', civ2: 'Ötüş', viz: 'Vızıltı', sip: 'Su şıpırtısı', damla: 'Su damlası' };
const EFEKT_KR = {
  pati: { gul: 'miyav', dusun: 'miyav2' }, karabas: { gul: 'hav', dusun: 'hav1' }, mavis: { gul: 'civ', dusun: 'civ2' }, kipir: { gul: 'viz', dusun: 'viz' }, fistik: { gul: 'sip', dusun: 'damla' }
};
const EFEKT_KAYNAK = 'Sesler gerçek kayıtlardır. Kaynak: ESC-50 veri kümesi (K. J. Piczak, CC BY-NC 3.0); freesound.org kayıtları: tuberatanka (kedi), LittleBigSounds ve fabiopx (köpek), keweldog (kuş), CGEffex (arı, CC BY 3.0), Adam_N ve Elfman-Rox (su).';
const Efekt = {
  ctx: null, tampon: {}, son: 0,
  cal: function (ad, siddet) {
    const veri = typeof EFEKT_VERI === 'object' ? EFEKT_VERI[ad] : null; if (!veri) return false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.ctx || (this.ctx = new AC()), self = this; if (c.state === 'suspended' && c.resume) c.resume();
      const oynat = function (b) { const k = c.createBufferSource(), g = c.createGain(); k.buffer = b; g.gain.value = siddet || 0.35; k.connect(g); g.connect(c.destination); k.start(); };
      if (this.tampon[ad]) { oynat(this.tampon[ad]); return true; }
      const ikili = atob(veri.split(',')[1]), bayt = new Uint8Array(ikili.length); for (let i = 0; i < ikili.length; i++) bayt[i] = ikili.charCodeAt(i);
      const tamam = function (b) { self.tampon[ad] = b; oynat(b); }, r = c.decodeAudioData(bayt.buffer, tamam, function () { /* çözülemezse sessiz */ });
      if (r && r.catch) r.catch(function () { /* yoksay */ });
      return true;
    } catch (e) { return false; }
  },
  /* karakterin bir ara davranışı başladı: uygunsa sesini çıkarır */
  olay: function (kr, tur, el) {
    if (Ayar.al().efekt === false || !st.sesAcik || !el || !el.closest('.anlatici') || Canli.konusuyorMu()) return;
    if ((st.gorunum === 'ders' && D && D.ders === 'kur') || (st.gorunum === 'konular' && nav.ders === 'kur')) return;   // Kur'an okuma dersinde hayvan sesi yok
    const n = Date.now(); if (n - this.son < 22000 || (!window.__efektHep && Math.random() > 0.75)) return;
    let s = (EFEKT_KR[kr] || {})[tur]; if (!s) return;
    if (Array.isArray(s)) s = s[Math.floor(Math.random() * s.length)];
    this.son = n; window.__sonEfekt = kr + ':' + s; this.cal(s, 0.32);
  }
};
/* ---- açılış / kapanış: Adile Teyze yürüyerek gelir, güler, zilini çalar ve uzaklaşır ----
   Kullanıcının verdiği 10 saniyelik video (beyaz zeminli) oynatılır; zemin, perde rengiyle çarpılarak görünmez olur.
   Video oynatılamazsa (eski cihaz, otomatik oynatma kapalı) 10 karelik şeride dönülür. */
/* iki video: açılışta soldan gelir, sağdan çıkar; ders bitince (kapanışta) sağdan gelir, soldan çıkar.
   dur: durduğu noktanın kare genişliğine oranı; yon: çıkış yönü; x0 ve hiz: 8. saniyeden sonra çıkış kenarına yakın kenarının konumu
   (1280 genişlikte, piksel) ve hızı (piksel/sn); yazi: alt yazının göründüğü saniye; maske: sol ve sağ kenarda yumuşak kaybolma payı (%) */
const TEYZE = {
  ac: { veri: function () { return typeof TEYZE_VIDEO === 'string' ? TEYZE_VIDEO : ''; }, dur: 0.40, yon: 1, x0: 515, hiz: 307, yazi: 2.5, maske: [4, 16], metin: 'Hoş geldiniz! Ders zili çaldı.' },
  kapat: { veri: function () { return typeof TEYZE_VIDEO2 === 'string' ? TEYZE_VIDEO2 : ''; }, dur: 0.525, yon: -1, x0: 751, hiz: 250, yazi: 2.2, maske: [22, 4], metin: 'Ders bitti! Güle güle, yine bekleriz.' }
};
const teyzeUrl = {};
function teyzeVideoUrl(tur) {
  if (teyzeUrl[tur] !== undefined) return teyzeUrl[tur];
  teyzeUrl[tur] = '';
  try {
    const veri = TEYZE[tur].veri();
    if (!veri || !window.Blob || !window.URL || !document.createElement('video').canPlayType('video/mp4; codecs="avc1.4D401F"')) return '';
    const ham = atob(veri), n = ham.length, b = new Uint8Array(n);
    for (let i = 0; i < n; i++) b[i] = ham.charCodeAt(i);
    teyzeUrl[tur] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }));
  } catch (e) { teyzeUrl[tur] = ''; }
  return teyzeUrl[tur];
}
function perde(tur, bitince) {
  if (window.__perdeYok) { if (bitince) bitince(); return; }
  const url = window.__videoYok ? '' : teyzeVideoUrl(tur);
  if (url) perdeVideo(tur, bitince, url); else perdeSerit(tur, bitince);
}
function perdeVideo(tur, bitince, url) {
  const p = $('#perde'), v = $('#teyze-video'), sahne = $('#teyze-sahne'), T = TEYZE[tur];
  let bitti = false, basladi = false, iv = 0, yedek = 0, tSon = 9.8;
  /* video 16:9. Dar ekranda video ekrandan geniş tutulur ve Adile Teyze'nin durduğu nokta ortalanır. */
  const yerles = function () {
    const vw = window.innerWidth, vh = window.innerHeight;
    const h = Math.round(Math.min(vh * 0.8, Math.max(vw * 9 / 16, vh * 0.46))), w = Math.round(h * 16 / 9);
    const sol = w <= vw ? (vw - w) / 2 : Math.max(vw - w, Math.min(0, vw / 2 - T.dur * w));
    sahne.style.height = h + 'px'; v.style.width = w + 'px'; v.style.left = sol + 'px';
    /* ekrandan çıktığı an: sağa çıkıyorsa sol kenarı ekranın sağını, sola çıkıyorsa sağ kenarı ekranın solunu geçince */
    const kenar = T.yon > 0 ? (vw - sol) / w * 1280 : -sol / w * 1280;
    tSon = Math.max(8.6, Math.min(9.8, 8 + (T.yon > 0 ? kenar - T.x0 : T.x0 - kenar) / T.hiz));
  };
  const temizle = function () { clearInterval(iv); clearTimeout(yedek); window.removeEventListener('resize', yerles); v.onplaying = v.onended = v.onerror = null; v.classList.remove('oynuyor'); try { v.pause(); } catch (e) { /* yoksay */ } };
  const son = function () {
    if (bitti) return; bitti = true; temizle(); p.onclick = null; p.classList.add('kapaniyor');
    setTimeout(function () { p.hidden = true; p.className = ''; if (bitince) bitince(); }, 340);
  };
  const serideDon = function () { if (bitti || basladi) return; bitti = true; temizle(); p.className = ''; perdeSerit(tur, bitince); };
  $('#perde-yazi').textContent = T.metin;
  p.hidden = false; p.className = 'video';
  const maske = 'linear-gradient(90deg,transparent 0,#000 ' + T.maske[0] + '%,#000 ' + (100 - T.maske[1]) + '%,transparent 100%)';
  v.style.webkitMaskImage = maske; v.style.maskImage = maske;
  yerles(); window.addEventListener('resize', yerles);
  v.onplaying = function () { basladi = true; v.classList.add('oynuyor'); }; v.onended = son; v.onerror = serideDon;
  if (v.getAttribute('src') !== url) v.src = url;
  try { v.currentTime = 0; } catch (e) { /* yoksay */ }
  v.playbackRate = window.__hiz ? 4 : 1;
  /* önce sesli dene; tarayıcı dokunmadan sesli oynatmaya izin vermezse sessiz oynat */
  const oynat = function () {
    let r; try { r = v.play(); } catch (e) { serideDon(); return; }
    if (r && r.catch) r.catch(function () { if (bitti) return; if (!v.muted) { v.muted = true; oynat(); } else serideDon(); });
  };
  v.muted = false; oynat();
  yedek = setTimeout(serideDon, 1100);   /* otomatik oynatma kapalıysa beklemeden çizgi şeride geç */
  iv = setInterval(function () { const t = v.currentTime || 0; p.classList.toggle('caliyor', t > T.yazi); if (t >= tSon) son(); }, 70);
  p.onclick = son;
}
function perdeSerit(tur, bitince) {
  /* Yedek yol (video oynatılamazsa). 10 karelik şerit: 0-4 zil çalma, 5-9 yürüme. Kareler birbirine yumuşak geçer (iki katman arasında solma).
     Sıra: yürüyerek gir, zili çal, kolu indir, yürüyerek çık. */
  const p = $('#perde'), yol = $('#teyze-yol'), kat = [$('#tk1'), $('#tk2')], hiz = window.__hiz ? 6 : 1, zamanlar = [];
  kat.forEach(function (k) { k.style.backgroundImage = 'url(' + TEYZE_SERIT + ')'; });
  let on = 0, seq = [7, 8, 9, 8], i = 0, bitti = false;
  const kare = function (k) { on = 1 - on; kat[on].style.backgroundPosition = (k / 9 * 100) + '% 0'; kat[on].classList.add('acik'); kat[1 - on].classList.remove('acik'); };
  const son = function () { if (bitti) return; bitti = true; zamanlar.forEach(clearTimeout); clearInterval(perdeSerit.iv); p.hidden = true; p.className = ''; p.onclick = null; if (bitince) bitince(); };
  const sonra = function (ms, f) { zamanlar.push(setTimeout(function () { if (!bitti) f(); }, ms / hiz)); };
  $('#perde-yazi').textContent = TEYZE[tur].metin;
  p.hidden = false; p.className = '';
  yol.style.transition = 'none'; yol.style.transform = 'translateX(-115vw)'; void yol.offsetWidth;
  yol.style.transition = 'transform ' + (1.6 / hiz) + 's cubic-bezier(.2,.7,.25,1)'; yol.style.transform = 'translateX(0)';
  kare(seq[0]); clearInterval(perdeSerit.iv); perdeSerit.iv = setInterval(function () { i++; kare(seq[i % seq.length]); }, 230 / hiz);
  sonra(1600, function () { seq = [0, 1, 2, 1]; i = 0; kare(0); p.className = 'caliyor'; Zil.cal([0, 920, 1840]); });
  sonra(4400, function () { seq = [4]; i = 0; kare(4); p.className = 'ugurla'; });
  sonra(4800, function () { seq = [5, 6, 7, 8, 9, 8, 7, 8, 9, 8]; i = 0; kare(5); yol.style.transition = 'transform ' + (2.2 / hiz) + 's cubic-bezier(.45,0,.75,.45)'; yol.style.transform = 'translateX(125vw)'; });
  sonra(7000, son);
  p.onclick = son;
}
/* Karakterlerin sesi: her karakter için ses türü (kadın / erkek) ve kalın ↔ ince ton kaydırıcısı. Değişince kaydedilir ve karakter yeni sesiyle konuşur. */
const TON_ALT = 0.6, TON_UST = 1.6;
function tonCiz() {
  const kutu = $('#ton-liste'); if (!kutu) return;
  if (!Ses.var || !Ses.turkce()) { kutu.innerHTML = ''; return; }
  const l = Ses.liste(), kadin = l.filter(function (v) { return v.cins === 'k'; }).length, erkek = l.filter(function (v) { return v.cins === 'e'; }).length;
  const uyari = l.length < 2 ? 'Kadın / Erkek seçimi, cihazda ikinci bir Türkçe ses olduğunda duyulur.'
    : !kadin || !erkek ? 'Kadın / Erkek seçiminin duyulması için yukarıdaki listede en az bir sesi "Kadın sesi", bir sesi "Erkek sesi" olarak işaretleyin.' : '';
  kutu.innerHTML = (uyari ? '<p class="not">' + uyari + '</p>' : '') + KARAKTERLER.map(function (k) {
    const t = Ses.ton(k), c = Ses.kcins(k), degisti = Math.abs(t - k.perde) > 0.001 || c !== k.cins;
    return '<div class="ton-satir"><div class="ton-ad"><b>' + k.ad + '</b><span>' + k.tur + (degisti ? ' · değiştirildi' : '') + '</span></div>' +
      '<div class="ses-cins" role="group" aria-label="' + k.ad + ' ses türü"><button data-kcins="k" data-kid="' + k.id + '" aria-pressed="' + (c === 'k') + '">Kadın</button><button data-kcins="e" data-kid="' + k.id + '" aria-pressed="' + (c === 'e') + '">Erkek</button></div>' +
      '<label class="ton-kaydir"><span>Kalın</span><input type="range" min="' + TON_ALT + '" max="' + TON_UST + '" step="0.01" value="' + t.toFixed(2) + '" data-ton="' + k.id + '" aria-label="' + k.ad + ' ses tonu: soldan sağa kalından inceye"><span>İnce</span></label>' +
      '<button class="dinle" data-tdinle="' + k.id + '" aria-pressed="false">' + DINLE + 'Dinle</button></div>';
  }).join('') + '<div class="orta"><button class="btn kucuk" id="ton-sifirla">Sesleri ilk hâline getir</button></div>';
}
function tonDinle(id) {
  const d = $('[data-tdinle="' + id + '"]'); Ses.sus();
  Array.prototype.forEach.call(document.querySelectorAll('#ton-liste .dinle'), function (x) { x.setAttribute('aria-pressed', 'false'); });
  if (d && Ses.dene(krBul(id), function () { d.setAttribute('aria-pressed', 'false'); })) d.setAttribute('aria-pressed', 'true');
}
/* Sesler: cihazdaki Türkçe sesler dinlenir, kadın sesi mi erkek sesi mi olduğu işaretlenir; hangi karakterin hangi sesi kullandığı görünür */
/* Yönetici · seslendirme dilleri: Türkçe anlatım, İngilizce kelime, Arapça okuma için ayrı ses gerekir.
   Eksik dil varsa cihazın seslendirme ayarları açılarak kurulması istenir. */
const DIL_BILGI = [
  { k: 'tr', ad: 'Türkçe', ne: 'Derslerin anlatımı, karakterlerin konuşması' },
  { k: 'en', ad: 'İngilizce', ne: 'İngilizce kelimelerin okunuşu, sözlük ve oyunlar' },
  { k: 'ar', ad: 'Arapça', ne: 'Kur\u2019an dersinde harf, hece ve âyetlerin okunuşu' }
];
function dillerCiz() {
  const kutu = $('#dil-liste'); if (!kutu) return;
  const d = Ses.dilDurum ? Ses.dilDurum() : { tr: 0, en: 0, ar: 0 };
  const eksik = DIL_BILGI.filter(function (x) { return !d[x.k]; });
  kutu.innerHTML = DIL_BILGI.map(function (x) {
    const n = d[x.k] || 0, klip = x.k === 'en' && !n && d.enKlip;
    return '<div class="dil-satir"><div class="dil-ad"><b>' + x.ad + '</b><span>' + x.ne + '</span></div>' +
      '<div class="dil-durum ' + (n || klip ? 'var' : 'yok') + '">' + (n ? '\u2713 kurulu' + (n > 1 ? ' (' + n + ' ses)' : '') : klip ? '\u2713 uygulamadaki kayıtlar' : '\u2715 kurulu değil') + '</div></div>';
  }).join('') +
  (eksik.length
    ? '<p class="not">' + eksik.map(function (x) { return x.ad; }).join(' ve ') + ' sesi cihazda yok. ' +
      (eksik.some(function (x) { return x.k === 'en'; }) && d.enKlip ? 'İngilizce sözcük ve cümleler uygulamanın içindeki kısa kayıtlarla okunur (yapay, robotik bir ses; Türkçe sese hiç okutulmaz). Daha doğal ses için cihazın İngilizce sesini yükleyebilirsiniz. ' : '') +
      (Ses.ayarVar && Ses.ayarVar()
        ? 'Aşağıdaki düğmeyle cihazın seslendirme ayarlarını açın; "Dil yükle" (ya da "Ses verilerini yükle") bölümünden eksik dili indirin. İndirdikten sonra bu sayfaya dönüp <b>Yeniden denetle</b>ye dokunun.'
        : 'Tablette Ayarlar \u2192 Erişilebilirlik \u2192 Metin okuma bölümünden eksik dili indirebilirsiniz.') + '</p>' +
      '<div class="dil-dugme">' +
      (Ses.ayarVar && Ses.ayarVar() ? '<button class="btn kucuk go" data-dil="indir">Dil kurulum ekranını aç</button>' +
        '<button class="btn kucuk" data-dil="ayar">Seslendirme ayarları</button>' : '') +
      '<button class="btn kucuk" data-dil="tazele">Yeniden denetle</button></div>'
    : '<p class="not">Üç dilin de sesi kurulu. Uygulama Türkçe anlatırken İngilizce kelimeleri ve Arapça yazıları kendi dillerinde okur.</p>');
}
function seslerCiz() {
  const kutu = $('#ses-liste'); if (!kutu) return;
  const l = Ses.liste();
  if (!Ses.var || !l.length) { kutu.innerHTML = '<p class="not">Bu cihazda Türkçe ses bulunamadı. Anlatım yazıyla ilerler.</p>'; return; }
  let h = l.length === 1 ? '<p class="not">Bu cihazda tek Türkçe ses var. Bütün karakterler bu sesi kullanır; birbirlerinden hafif ton ve hız farkıyla ayrılırlar.</p>' : '';
  h += l.map(function (v) {
    const kimler = KARAKTERLER.filter(function (k) { return Ses.kimin(k) === v.id; }).map(function (k) { return k.ad; });
    return '<div class="ses-satir"><div class="ses-ad"><b>' + esc(v.ad) + '</b><span>' + (kimler.length ? esc(kimler.join(', ')) : 'Şu an kimse kullanmıyor') + (v.alt ? ' · ' + esc(v.alt) : '') + '</span></div>' +
      '<button class="dinle" data-sdinle="' + esc(v.id) + '" aria-pressed="false">' + DINLE + 'Dinle</button>' +
      '<div class="ses-cins"><button data-scins="k" data-sid="' + esc(v.id) + '" aria-pressed="' + (v.cins === 'k') + '">Kadın sesi</button><button data-scins="e" data-sid="' + esc(v.id) + '" aria-pressed="' + (v.cins === 'e') + '">Erkek sesi</button></div></div>';
  }).join('');
  kutu.innerHTML = h;
}
function yildiz(d, n) { const o = d / n; return o >= 0.85 ? 3 : o >= 0.6 ? 2 : o >= 0.35 ? 1 : 0; }
function yildizHtml(k) { let h = ''; for (let i = 0; i < 3; i++) h += '<i class="' + (i < k ? 'dolu' : 'bos') + '">★</i>'; return h; }
$('#ton-liste').addEventListener('change', function (e) {
  const r = e.target.closest('[data-ton]'); if (!r) return;
  const k = krBul(r.dataset.ton), v = Math.round(parseFloat(r.value) * 100) / 100;
  Ses.tonYaz(k.id, Math.abs(v - k.perde) < 0.001 ? null : v);
  const ad = r.closest('.ton-satir').querySelector('.ton-ad span'); ad.textContent = k.tur + (Math.abs(v - k.perde) < 0.001 && Ses.kcins(k) === k.cins ? '' : ' · değiştirildi');
  tonDinle(k.id);
});
$('#ton-liste').addEventListener('click', function (e) {
  const d = e.target.closest('[data-tdinle]'), c = e.target.closest('[data-kcins]');
  if (d) { tonDinle(d.dataset.tdinle); return; }
  if (c) { Ses.kcinsYaz(c.dataset.kid, c.dataset.kcins); seslerCiz(); tonCiz(); tonDinle(c.dataset.kid); return; }
  if (e.target.closest('#ton-sifirla')) { Ses.sus(); Ses.sifirla(); seslerCiz(); tonCiz(); }
});
$('#ses-liste').addEventListener('click', function (e) {
  const d = e.target.closest('[data-sdinle]'), c = e.target.closest('[data-scins]');
  if (d) { Ses.sus(); d.setAttribute('aria-pressed', 'true'); if (!Ses.dinle(d.dataset.sdinle, function () { d.setAttribute('aria-pressed', 'false'); })) d.setAttribute('aria-pressed', 'false'); return; }
  if (c) { Ses.cinsYaz(c.dataset.sid, c.getAttribute('aria-pressed') === 'true' ? '' : c.dataset.scins); seslerCiz(); tonCiz(); }
});
/* ---- ders: adımlar ---- */
function adimSec(a) {
  st.adim = a; Oy.dur(); Ses.sus();
  if (D.sinav) a = 'test';
  ['izle', 'dene', 'test'].forEach(function (x) { $('#p-' + x).hidden = x !== a; $('#a-' + x).setAttribute('aria-selected', String(x === a)); });
  const k = durum(); $('#a-izle').classList.toggle('bitti', !!k.izle); $('#a-dene').classList.toggle('bitti', !!k.dene); $('#a-test').classList.toggle('bitti', !!k.test);
  if (a === 'izle' && !D.sinav) { $('#iz-karakter').innerHTML = krCiz(st.kar); Oy.sahne(Oy.i || 0, Oy.i > 0); }
  if (a === 'dene' && !D.sinav) { $('#dn-karakter').innerHTML = krCiz(st.kar); D.dene.basla(); }
  if (a === 'test') { $('#ts-karakter').innerHTML = krCiz(st.kar); Test.giris(); }
  const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0);
}
/* Konu açılır: dersin karakteri yöneticinin atadığı karakterdir; çalışma süresi bu derse yazılır */
function dersAc(id) {
  D = typeof id === 'string' ? dersBul(id) : id; if (!D) return;
  try { if (!D.sinav && typeof konuHazirla === 'function') { cerceveIsaretle(D); konuHazirla(D); } } catch (e) { /* çerçeve kurulamazsa özgün konu açılır */ }
  st.kar = Ayar.kar(D.ders); Sure.ders = D.ders; Sure.dokun();
  const b = (birimAdlari(D.sinif, D.ders) || [])[konuBirimi(D)] || '';
  $('#d-baslik').innerHTML = esc(D.ad) + '<small>' + esc([D.sinif + '. sınıf ' + DERS_AD[D.ders], b.replace(/:.*$/, ''), (D.cikti || '').replace(/ · /g, ', ')].filter(Boolean).join(' · ')) + '</small>';
  $('#d-adimlar').hidden = !!D.sinav; goster('ders'); Sure.ders = D.ders; Oy.i = 0; adimSec(D.sinav ? 'test' : 'izle');
}
function derstenCik() { Oy.dur(); Ses.sus(); if (st.inceleme) { const f = st.inceleme; st.inceleme = null; f(); return; } konularCiz(); goster('konular'); }
$('#d-geri').addEventListener('click', derstenCik);
$('#a-izle').addEventListener('click', function () { adimSec('izle'); });
$('#a-dene').addEventListener('click', function () { adimSec('dene'); });
$('#a-test').addEventListener('click', function () { adimSec('test'); });

/* ---- 1. adım: animasyon oynatıcı (adım adım, sesle eşli) ---- */

/* ---------- emoji yerine Fluent 3D ikon (MIT) ---------- */
function e3dAnahtar(em) {
  let k = ''; for (const c of em) { const n = c.codePointAt(0); if (n === 0xfe0f) continue; k += (k ? '-' : '') + n.toString(16).padStart(4, '0'); }
  return 'e' + k;
}
function e3d(em, boy, sinif) {
  if (!em || typeof OY_IKON !== 'object' || !OY_IKON) return em || '';
  const r = OY_IKON[e3dAnahtar(em)];
  if (!r) return em;
  return '<img class="' + (sinif || 'i3d') + '" alt="" width="' + (boy || 48) + '" height="' + (boy || 48) + '" src="' + r + '">';
}
const IKON = { oynat: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7Z" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>', dur: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>' };
/* İngilizce ya da Arapça dersinde o dilin sesi cihazda yoksa uyarı: yabancı sözcükler Türkçe okunuşla söylenir, doğru telaffuz için ses kurulmalı */
function dilNotu() {
  const el = $('#iz-ses-not2'); if (!el) return;
  let dil = '', ad = '';
  if (Ses.var && st.sesAcik && Ses.turkce() && !Ses.engelli() && D) {
    if (D.ders === 'ing' && !Ses.dilDurum().en) { dil = 'en'; ad = 'İngilizce'; }
    else if (D.ders === 'kur' && !Ses.dilVar('ar')) { dil = 'ar'; ad = 'Arapça'; }
  }
  el.hidden = !dil;
  if (!dil) { el.innerHTML = ''; return; }
  el.innerHTML = 'Bu tablette ' + ad + ' ses yüklü değil. ' + (dil === 'en' ? (Ses.dilDurum().enKlip ? 'İngilizce sözcük ve cümleler uygulamanın içindeki kısa kayıtlarla okunur (yapay, robotik bir ses); ' : 'İngilizce sözcük ve cümleler sesli okunamaz, yalnız yazıyla gösterilir; ') : 'Arapça yazılar Türkçe sesle okunmaz, yalnız Türkçe okunuşları söylenir; ') +
    'daha doğal telaffuz için ' + ad + ' ses verisini yükleyin.' + (Ses.ayarVar && Ses.ayarVar() ? ' <button class="btn kucuk go" data-dil-yukle="1">Ses yükleme ekranını aç</button>' : ' Ayarlar → Erişilebilirlik → Metin okuma bölümünden ' + ad + ' dilini indirebilirsiniz.');
}
const Oy = {
  i: 0, k: 0, S: null, oynuyor: false, soru: null, bek: 0, zaman: 0,
  /* sonHal: sahneyi bütün adımları tamamlanmış hâliyle göster (gezinirken) */
  sahne: function (i, sonHal) {
    tepki($('#iz-anlatici'));
    this.dur(); Tw.temizle(); this.i = Math.max(0, Math.min(D.sahneler.length - 1, i)); this.soru = null;
    const s = D.sahneler[this.i], svg = $('#iz-sahne');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    $('#iz-okuma').hidden = true; $('#iz-okuma').innerHTML = ''; svg.style.display = '';
    const g = svgEl('g', { 'class': 'sahne-g' }, svg); this.S = new Sahne(g); s.kur(this.S);
    if (sonHal) { Tw.ani = true; this.S.adimlar.forEach(function (a) { if (a.fn) a.fn(); }); Tw.ani = false; this.k = this.S.adimlar.length; } else this.k = 0;
    $('#iz-bolum').textContent = (s.b + 1) + '. bölüm'; $('#iz-bolum-ad').textContent = D.bolumler[s.b];
    this.altyazi(adKat(sonHal ? this.S.adimlar.filter(function (a) { return !a.ara; }).map(function (a) { return a.alt; }).join(' ') : this.S.adimlar[0].alt));
    $('#iz-secenek').hidden = true; $('#iz-geri').hidden = true; $('#iz-soru-dugme').hidden = true; $('#iz-kontrol').hidden = false;
    this.noktalar(); this.dugme();
    $('#iz-ses-not').hidden = !(Ses.var && !Ses.turkce() && st.sesAcik); $('#iz-ses-not').textContent = Ses.engelli() ? 'Bu ekranda sesli anlatım açılamadı (tarayıcı önizlemesi konuşmayı engelliyor). Tablete kurulan uygulamada anlatım sesli ilerler.' : 'Bu cihazda Türkçe ses bulunamadı. Anlatım yazıyla ilerler; ses farklı bir dille okunabilir.';
    dilNotu();
  },
  altyazi: function (t) { $('#iz-balon').innerHTML = '<small>' + krBul(st.kar).ad + ' anlatıyor</small>' + ksr(t); },
  noktalar: function () {
    const self = this;
    $('#iz-noktalar').innerHTML = D.sahneler.map(function (s, k) { return '<button data-s="' + k + '" class="' + (k < self.i ? 'gecti' : k === self.i ? 'simdi' : '') + '" aria-label="' + (k + 1) + '. sahne"><i></i></button>'; }).join('');
  },
  dugme: function () { $('#iz-oynat').innerHTML = this.oynuyor ? IKON.dur : IKON.oynat; $('#iz-oynat').setAttribute('aria-label', this.oynuyor ? 'Duraklat' : 'Oynat'); $('#iz-anlatici').classList.toggle('konusuyor', this.oynuyor); },
  oynat: function () {
    if (this.soru) return;
    if (!this.S || this.k >= this.S.adimlar.length) this.sahne(this.i);
    this.oynuyor = true; this.dugme(); this.adim();
  },
  /* bir adım: nesneler girer/çıkar, cümle söylenir; ikisi de bitince sıradaki adıma geçilir */
  adim: function () {
    const self = this, a = this.S.adimlar[this.k], hiz = window.__hiz || 1, t0 = performance.now();
    Tw.son = 0; if (a.fn) a.fn(); this.altyazi(adKat(a.alt));
    let bitti = false, bitisSure = 0; const konusuyor = Ses.soyle(adKat(a.say), function () { bitti = true; bitisSure = (performance.now() - t0) * hiz; });
    const okuma = a.say.length * 74 + 650, sinir = a.say.length * 140 + 5000;
    let enAz = konusuyor ? 350 : okuma;
    clearInterval(this.bek);
    this.bek = setInterval(function () {
      if (!self.oynuyor) return;
      const n = performance.now(), gecen = (n - t0) * hiz;
      /* Konuşma motoru hata verip ya da o dilde ses bulamayıp cümleyi hemen "bitti" saydıysa (gerçek konuşma karakter başına en az ~25 ms sürer)
         sahne yazıyı okutmadan geçmesin: sessiz anlatımdaki okuma süresi tanınır. */
      if (bitti && konusuyor && a.say.length > 12 && bitisSure < a.say.length * 18) enAz = okuma;
      if ((bitti || !konusuyor || gecen > sinir) && gecen >= enAz && n >= Tw.son + 200 / hiz) {
        clearInterval(self.bek); self.k++;
        if (self.k < self.S.adimlar.length) self.adim(); else self.bitti();
      }
    }, 40);
  },
  dur: function () { this.oynuyor = false; clearInterval(this.bek); clearTimeout(this.zaman); Ses.sus(); this.dugme(); },
  bitti: function () {
    const self = this, s = D.sahneler[this.i], sonraki = D.sahneler[this.i + 1];
    this.oynuyor = false; this.dugme();
    this.zaman = setTimeout(function () {
      if (!sonraki || (sonraki.b !== s.b && !s.soruYok)) self.soruSor(s.b);
      else { self.sahne(self.i + 1); self.oynat(); }
    }, 900 / (window.__hiz || 1));
  },
  /* bölüm sonu sorusu: karakter sorar, öğrenci seçer, açıklama gelir */
  soruSor: function (b) {
    const self = this, q = D.soru(b), kar = krBul(st.kar); this.soru = q;
    if (q.metin) { $('#iz-sahne').style.display = 'none'; const ok = $('#iz-okuma'); ok.innerHTML = okumaHtml(q.metin, q.metinBaslik); ok.hidden = false; }    // okuma metni: sahnenin yerinde, okunaklı yazıyla
    else if (q.blok) { const svg = $('#iz-sahne'); while (svg.firstChild) svg.removeChild(svg.firstChild); const g = svgEl('svg', { x: 20, y: 14, width: 600, height: 332, preserveAspectRatio: 'xMidYMid meet' }, svg); bloklariCiz(g, q.blok); }
    else if (q.svg) { const svg = $('#iz-sahne'); while (svg.firstChild) svg.removeChild(svg.firstChild); const tmp = document.createElement('div'); tmp.innerHTML = q.svg; const ic = tmp.querySelector('svg'); if (ic) { ic.setAttribute('x', 70); ic.setAttribute('y', 20); ic.setAttribute('width', 500); ic.setAttribute('height', 320); ic.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.appendChild(ic); } }
    $('#iz-balon').innerHTML = '<small>' + kar.ad + ' soruyor</small>' + arSoruHtml(q);
    Ses.soyle('Anladın mı? ' + arSoruSes(q.ses || q.q)); tepki($('#iz-anlatici')); $('#iz-anlatici').classList.add('soruyor');
    const kutu = $('#iz-secenek'); kutu.hidden = false; kutu.className = 'secenekler' + (seceneklerTek(q) ? ' tek' : '');
    kutu.innerHTML = q.opts.map(function (o, k) { return '<button data-o="' + k + '"' + (q.uzun ? ' class="uzun"' : '') + '>' + ksr(o) + '</button>'; }).join('');
    $('#iz-geri').hidden = true; $('#iz-soru-dugme').hidden = true; $('#iz-kontrol').hidden = true;
    kutu.onclick = function (e) {
      const btn = e.target.closest('[data-o]'); if (!btn || btn.disabled) return;
      const sec = +btn.dataset.o, dogru = sec === q.ans;
      Array.prototype.forEach.call(kutu.children, function (c, k) { c.disabled = true; if (k === q.ans) c.classList.add('dogru'); else if (k === sec) c.classList.add('yanlis'); });
      const gb = $('#iz-geri'); gb.hidden = false; gb.className = 'geri-bildirim ' + (dogru ? 'iyi' : 'yanlis');
      const soz = (dogru ? kutla('Aferin, doğru! ') : 'Olmadı, birlikte bakalım. ') + q.why;
      gb.innerHTML = ksr(soz); Ses.soyle(soz);
      tepki($('#iz-anlatici'), dogru ? 'sevinc' : 'uzgun');
      const son = self.i === D.sahneler.length - 1, d = $('#iz-soru-dugme'); d.hidden = false;
      d.innerHTML = (dogru ? '' : '<button class="btn" data-is="tekrar">Bölümü tekrar izle</button>') + '<button class="btn go" data-is="devam">' + (son ? 'Şimdi sen dene' : 'Devam et') + '</button>';
      d.onclick = function (ev) {
        const x = ev.target.closest('[data-is]'); if (!x) return;
        if (x.dataset.is === 'tekrar') { let k = self.i; while (k > 0 && D.sahneler[k - 1].b === b) k--; self.sahne(k); self.oynat(); return; }
        if (son) { durumYaz(function (x) { x.izle = true; }); adimSec('dene'); } else { self.sahne(self.i + 1); self.oynat(); }
      };
    };
  }
};
$('#iz-oynat').addEventListener('click', function () { if (Oy.oynuyor) Oy.dur(); else Oy.oynat(); });
$('#iz-onceki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i - 1, !o); if (o) Oy.oynat(); });
$('#iz-sonraki').addEventListener('click', function () { const o = Oy.oynuyor; Oy.sahne(Oy.i + 1, !o); if (o) Oy.oynat(); });
$('#iz-noktalar').addEventListener('click', function (e) { const b = e.target.closest('[data-s]'); if (b) { Oy.sahne(+b.dataset.s); Oy.oynat(); } });
$('#iz-ses').addEventListener('click', function () { st.sesAcik = !st.sesAcik; this.setAttribute('aria-pressed', String(st.sesAcik)); if (!st.sesAcik) Ses.sus(); });

/* karakterin tepkisi: doğruda sevinir (güler, zıplar), yanlışta üzülür (başını eğer); tur boşsa sıfırlanır */
function tepki(an, tur) {
  an.classList.remove('sevinc', 'uzgun', 'soruyor');
  if (!tur) return;
  void an.offsetWidth; an.classList.add(tur); Canli.tepki(an, tur);
}
/* ---- 2. adım: sen dene (bloklarla sayı oluşturma) ---- */
/* Ortak etkinlik iskeleti: tur çubuğu, karakter balonu, geri bildirim ve düğmeler sabit; #dn-alan dersin kendi etkinliğidir */
function dnTur(n, simdi) { let h = ''; for (let i = 0; i < n; i++) h += '<i class="' + (i < simdi ? 'ok' : i === simdi ? 'simdi' : '') + '"></i>'; $('#dn-tur').innerHTML = h; }
function dnBalon(t) { $('#dn-balon').innerHTML = '<small>' + krBul(st.kar).ad + '</small>' + ksr(t); }
function dnGeri(dogru, m, sonMu) {
  const gb = $('#dn-geri'), an = $('#dn-karakter').parentNode;
  if (dogru) m = kutla(m);
  gb.hidden = false; gb.className = 'geri-bildirim ' + (dogru ? 'iyi' : 'yanlis'); gb.innerHTML = ksr(m); Ses.soyle(m);
  tepki(an, dogru ? 'sevinc' : 'uzgun');
  if (dogru) { $('#dn-kontrol').hidden = true; const b = $('#dn-sonraki'); b.hidden = false; b.textContent = sonMu ? 'Teste geç' : 'Sıradaki'; }
}
function dnSifirla() { tepki($('#dn-karakter').parentNode); $('#dn-geri').hidden = true; $('#dn-kontrol').hidden = false; $('#dn-sonraki').hidden = true; }
function dnBitir() { durumYaz(function (x) { x.dene = true; }); adimSec('test'); }
const DeneBlok = {
  tur: 0, hedef: 0, k: { y: 0, o: 0, b: 0 }, hedefler: [],
  basla: function () {
    $('#dn-alan').innerHTML = '<div class="hedef"><div class="num" id="dn-sayi"></div><p id="dn-okunus"></p></div><div class="sahne"><svg id="dn-blok" viewBox="0 0 556 332" role="img" aria-label="Seçtiğin bloklar"></svg></div>' +
      '<div class="sayaclar">' + [['yuz', 'Yüzlük', 'y'], ['on', 'Onluk', 'o'], ['bir', 'Birlik', 'b']].map(function (x) { return '<div class="' + x[0] + '"><div class="ad">' + x[1] + '</div><div class="satir"><button data-k="' + x[2] + '" data-d="-1" aria-label="' + x[1] + ' azalt">−</button><span class="num" id="dn-' + x[2] + '">0</span><button data-k="' + x[2] + '" data-d="1" aria-label="' + x[1] + ' ekle">+</button></div></div>'; }).join('') + '</div>';
    const r = Rast(Math.floor(Math.random() * 1e9) + 1);
    this.hedefler = [sayi3(r, ''), sayi3(r, 'o'), sayi3(r, 'b'), sayi3(r, '')]; this.tur = 0; this.yeni();
  },
  yeni: function () {
    this.hedef = this.hedefler[this.tur]; this.k = { y: 0, o: 0, b: 0 };
    $('#dn-sayi').textContent = this.hedef; $('#dn-okunus').textContent = buyuk(oku(this.hedef));
    dnBalon('Artı ve eksi düğmeleriyle blok ekle, bu sayıyı oluştur.'); dnSifirla(); dnTur(this.hedefler.length, this.tur);
    this.ciz(); Ses.soyle(oku(this.hedef) + ' sayısını bloklarla oluştur.');
  },
  ciz: function () { $('#dn-y').textContent = this.k.y; $('#dn-o').textContent = this.k.o; $('#dn-b').textContent = this.k.b; bloklariCiz($('#dn-blok'), this.k, true); },
  kontrol: function () {
    const h = basamaklar(this.hedef), k = this.k; let m;
    const dogru = h.y === k.y && h.o === k.o && h.b === k.b;
    if (dogru) m = 'Harika! ' + h.y + ' yüzlük, ' + h.o + ' onluk ve ' + h.b + ' birlik: ' + parcalar(this.hedef).join(' + ') + ' = ' + this.hedef + '.';
    else if (h.y !== k.y) m = 'Yüzlüklere bak: ' + this.hedef + ' sayısının yüzler basamağında ' + h.y + ' var. ' + h.y + ' yüzlük olmalı.';
    else if (h.o !== k.o) m = 'Onluklara bak: ' + this.hedef + ' sayısının onlar basamağında ' + h.o + ' var. ' + (h.o === 0 ? 'Hiç onluk olmamalı.' : h.o + ' onluk olmalı.');
    else m = 'Birliklere bak: ' + this.hedef + ' sayısının birler basamağında ' + h.b + ' var. ' + (h.b === 0 ? 'Hiç birlik olmamalı.' : h.b + ' birlik olmalı.');
    dnGeri(dogru, m, this.tur === this.hedefler.length - 1);
  },
  sonraki: function () { if (this.tur === this.hedefler.length - 1) dnBitir(); else { this.tur++; this.yeni(); } }
};
DERSLER[0].dene = DeneBlok;
$('#dn-alan').addEventListener('click', function (e) {
  const b = e.target.closest('[data-k]');
  if (b && D.dene === DeneBlok) { const k = b.dataset.k; DeneBlok.k[k] = Math.max(0, Math.min(9, DeneBlok.k[k] + (+b.dataset.d))); DeneBlok.ciz(); $('#dn-geri').hidden = true; return; }
  if (D.dene.tikla) D.dene.tikla(e);
});
$('#dn-kontrol').addEventListener('click', function () { D.dene.kontrol(); });
$('#dn-sonraki').addEventListener('click', function () { D.dene.sonraki(); });

/* ---- 3. adım: test ve açıklamalı çözümler ---- */
const DINLE = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const Test = {
  sorular: [], cevap: [], i: 0, tekrar: false,
  giris: function () {
    const n = D.sinav ? D.sinav.n : 8;
    $('#ts-giris-metin').textContent = D.sinav ? (D.sinav.tur === 'a' ? 'Ara sınav zamanı! ' : 'Ünite testi zamanı! ') + n + ' soruyla bu bölümde öğrendiklerine bakalım. Bitince yanlışlarını ve doğru cevapların nedenlerini birlikte inceleyeceğiz.'
      : adKat('Merhaba!').replace('Merhaba', 'Hazır mısın').replace('!', '?') + ' ' + n + ' soruluk kısa bir testle neler öğrendiğine bakalım. Bitince yanlışlarını ve doğru cevapların nedenlerini birlikte inceleyeceğiz.';
    $('#ts-basla').textContent = D.sinav ? 'Sınava başla' : 'Teste başla';
    $('#ts-giris').hidden = false; $('#ts-soru').hidden = true; $('#ts-sonuc').hidden = true;
  },
  basla: function (sorular) {
    this.tekrar = !!sorular;
    this.sorular = sorular || testUret(Math.floor(Math.random() * 1e9) + 1, D.sinav ? D.sinav.n : 8, D.turler); this.cevap = []; this.i = 0;
    $('#ts-giris').hidden = true; $('#ts-sonuc').hidden = true; $('#ts-soru').hidden = false; this.ciz();
  },
  ciz: function () {
    const q = this.sorular[this.i], self = this, n = this.sorular.length;
    $('#ts-say').textContent = 'Soru ' + (this.i + 1) + ' / ' + n; $('#ts-ilerleme').style.width = (this.i / n * 100) + '%';
    $('#ts-metin').innerHTML = arSoruHtml(q);
    const g = $('#ts-gorsel'); g.hidden = !(q.blok || q.svg || q.metin);
    if (q.blok) { g.innerHTML = '<svg viewBox="0 0 556 224" role="img" aria-label="Bloklarla gösterilen sayı"></svg>'; bloklariCiz(g.firstChild, q.blok); }
    else if (q.metin) g.innerHTML = okumaHtml(q.metin, q.metinBaslik);
    else if (q.svg) g.innerHTML = q.svg;
    const kutu = $('#ts-secenek'); kutu.className = 'secenekler' + (seceneklerTek(q) ? ' tek' : '');
    kutu.innerHTML = q.opts.map(function (o, k) { return '<button data-o="' + k + '" aria-pressed="' + (self.cevap[self.i] === k) + '"' + (q.uzun ? ' class="uzun"' : '') + '>' + ksr(o) + '</button>'; }).join('');
    const b = $('#ts-ileri'); b.disabled = this.cevap[this.i] === undefined; b.textContent = this.i === n - 1 ? (D.sinav ? 'Sınavı bitir' : 'Testi bitir') : 'Sonraki soru';
    Ses.soyle(arSoruSes(q.ses || q.q));                              /* soruda Arapça yazı seslendirilmez: cevabı vermiş olur */
  },
  sec: function (k) { this.cevap[this.i] = k; Array.prototype.forEach.call($('#ts-secenek').children, function (c, j) { c.setAttribute('aria-pressed', String(j === k)); }); $('#ts-ileri').disabled = false; },
  ileri: function () { if (this.i === this.sorular.length - 1) this.bitir(); else { this.i++; this.ciz(); const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0); } },
  dogruSayisi: function () { const self = this; let d = 0; this.sorular.forEach(function (q, i) { if (self.cevap[i] === q.ans) d++; }); return d; },
  /* Sonuç kaydı: konu testinde en iyi ve son sonuç konunun durumuna, her testin tamamı (yanlışlarıyla) sınav kayıtlarına yazılır */
  bitir: function () {
    Ses.sus();
    const self = this, d = this.dogruSayisi(), n = this.sorular.length;
    if (!this.tekrar) {
      if (!D.sinav) durumYaz(function (x) { x.test = { en: Math.max(d, x.test ? x.test.en : 0), son: d, kez: (x.test ? x.test.kez : 0) + 1 }; });
      const k = Kayit.al(); k.s = k.s || [];
      k.s.push({ k: D.sinav ? D.sinav.key : D.id, t: D.sinav ? D.sinav.tur : 'k', ad: D.ad, z: Date.now(), n: n, c: d, q: this.sorular.map(function (q, i) { return [q.tur, q.seed, self.cevap[i] === undefined ? -1 : self.cevap[i]]; }) });
      while (k.s.length > SINAV_KAYIT_SINIRI) k.s.shift();
      Kayit.yaz(k);
    }
    /* ödül oyunu: yöneticinin belirlediği başarı yüzdesine ulaşan her yeni test 3 el penaltı kazandırır (yanlışları yeniden çözmek sayılmaz) */
    this.odul = this.tekrar ? null : Odul.kontrol(d, n);
    this.sonucCiz(false);
  },
  /* Kayıtlı bir sınavı yeniden kurup sonuç ekranını gösterir (öğrenci geçmişinden ya da yönetici panelinden) */
  incele: function (kayit, baslik, geri) {
    this.sorular = kayit.q.map(function (x) { return soruUret(x[0], x[1]); }); this.cevap = kayit.q.map(function (x) { return x[2] < 0 ? undefined : x[2]; }); this.tekrar = true;
    D = { id: kayit.k, ad: baslik, sinav: { key: kayit.k, tur: kayit.t, n: kayit.n }, turler: [], sahneler: [], bolumler: [], ders: D && D.ders, sinif: D && D.sinif };
    st.inceleme = geri; $('#d-baslik').innerHTML = esc(baslik) + '<small>' + new Date(kayit.z).toLocaleDateString('tr-TR') + ' · sonuç inceleme</small>';
    $('#d-adimlar').hidden = true; goster('ders'); ['izle', 'dene'].forEach(function (x) { $('#p-' + x).hidden = true; }); $('#p-test').hidden = false; $('#ts-giris').hidden = true; $('#ts-soru').hidden = true;
    this.sonucCiz(true);
  },
  sonucCiz: function (inceleme) {
    const self = this, n = this.sorular.length, kar = krBul(st.kar), d = this.dogruSayisi();
    const yz = yildiz(d, n), yanlis = n - d, od = inceleme ? null : this.odul;
    const soz = inceleme ? 'Bu sınavda ' + n + ' sorudan ' + d + ' tanesi doğru cevaplanmış. Açıklamaları aşağıda bulabilirsin.'
      : d === n ? kutla('Tebrikler! Hepsi doğru. Bu konuyu çok iyi öğrenmişsin.') : yz >= 2 ? 'Çok iyi gidiyorsun. Yanlışlarına birlikte bakalım.' : 'Emeğine sağlık. Açıklamaları dinle, sonra yanlışlarını tekrar çözelim.';
    let h = '<div class="card"><div class="puan"><div class="halka" style="--yuzde:' + (d / n * 100) + '%"><b>' + d + '/' + n + '</b></div><div><div class="yildiz" style="font-size:30px">' + yildizHtml(yz) + '</div><h3>' + d + ' doğru, ' + yanlis + ' yanlış</h3></div></div>' +
      '<div class="anlatici' + (yz >= 2 ? ' sevinc' : '') + '"><span class="kar">' + krCiz(st.kar) + '</span><div class="balon"><small>' + kar.ad + '</small>' + soz + '</div></div>' +
      '<div class="orta">' + (inceleme ? '' : (yanlis ? '<button class="btn sun" id="ts-yanlis">Yanlışlarımı tekrar çöz</button>' : '') + '<button class="btn primary" id="ts-yeni">' + (D.sinav ? 'Yeniden çöz' : 'Yeni test') + '</button>') + '<button class="btn" id="ts-ana">' + (inceleme ? 'Geri dön' : 'Konulara dön') + '</button>' + (!inceleme && !D.sinav && sonrakiKonu(D) ? '<button class="btn go" id="ts-sonraki-konu">Sonraki konu</button>' : '') + '</div></div>';
    if (od && od.kazanilan) h += '<div class="card odul"><img alt="" src="' + OYUN_VERI.aslan.sevin3.u + '"><div><h3>Oyun kazandın!</h3><p>' + od.kazanilan.map(function (x) { return '<b>' + OYUN_BILGI[x.oyun].ad + ':</b> ' + Odul.hakYazi(x.oyun, x.hak); }).join(' · ') + '</p>' +
      (od.kalan.length ? '<p class="small">' + od.kalan.map(function (x) { return OYUN_BILGI[x.oyun].ad + ' için ' + (x.yuzde >= 100 ? 'bütün sorular doğru olmalı' : '%' + x.yuzde + ' başarı gerekir'); }).join('; ') + '.</p>' : '') + '<button class="btn go" id="ts-oyun">Teneffüs Arası\'na git</button></div></div>';
    else if (od && od.sinir) h += '<div class="card odul kucuk"><p>Bugünkü oyun ödüllerinin hepsini kazandın. Yarın yine kazanabilirsin.</p></div>';
    else if (od && od.yok) h += '<div class="card odul kucuk"><p>Oyun kazanmak için bir testte ' + esikSoz(od.esik) + '.</p></div>';
    h += '<div class="card"><h3 style="font-size:21px">Sorular ve açıklamalar</h3>';
    this.sorular.forEach(function (q, i) {
      const dogru = self.cevap[i] === q.ans;
      h += '<div class="cozum ' + (dogru ? 'd' : 'y') + '"><div class="bas"><span class="isaret">' + (dogru ? '✓' : '✗') + '</span><div class="metin">' + (i + 1) + '. ' + ksr(q.q) + '</div></div>' +
        (q.blok ? '<div class="gorsel-k" data-blok="' + i + '"></div>' : q.metin ? '<div class="gorsel-k okuma">' + okumaHtml(q.metin, q.metinBaslik) + '</div>' : q.svg ? '<div class="gorsel-k svg">' + q.svg + '</div>' : '') +
        '<div class="cevaplar">' + (dogru ? (inceleme ? 'Cevap: <b>' : 'Cevabın: <b>') + ksr(q.opts[q.ans]) + '</b>' : (inceleme ? 'Verilen cevap: <b>' : 'Senin cevabın: <b>') + ksr(q.opts[self.cevap[i]] === undefined ? 'boş' : q.opts[self.cevap[i]]) + '</b> · Doğru cevap: <b>' + ksr(q.opts[q.ans]) + '</b>') + '</div>' +
        '<div class="neden"><small>Neden?</small>' + ksr(q.why) + '</div><button class="dinle" data-dinle="' + i + '" aria-pressed="false">' + DINLE + 'Açıklamayı dinle</button></div>';
    });
    h += '</div>';
    const s = $('#ts-sonuc'); s.innerHTML = h; s.hidden = false; $('#ts-soru').hidden = true;
    if (yz >= 2 && !inceleme) Canli.tepki(s, 'sevinc');
    Array.prototype.forEach.call(s.querySelectorAll('[data-blok]'), function (el) { el.innerHTML = '<svg viewBox="0 0 556 224" style="display:block;width:100%;max-width:380px;height:auto;margin:8px 0 0 40px"></svg>'; bloklariCiz(el.firstChild, self.sorular[+el.dataset.blok].blok); });
    if (!D.sinav) $('#a-test').classList.add('bitti'); const v = $('#v-ders'); if (v.scrollTo) v.scrollTo(0, 0);
    if (!inceleme) Ses.soyle(soz + (od && od.kazanilan ? ' Üstelik oyun kazandın!' : ''));
  }
};
$('#ts-basla').addEventListener('click', function () { Test.basla(); });
$('#ts-secenek').addEventListener('click', function (e) { const b = e.target.closest('[data-o]'); if (b) Test.sec(+b.dataset.o); });
$('#ts-ileri').addEventListener('click', function () { Test.ileri(); });
$('#ts-sonuc').addEventListener('click', function (e) {
  const dn = e.target.closest('[data-dinle]');
  if (dn) {
    const q = Test.sorular[+dn.dataset.dinle], acik = dn.getAttribute('aria-pressed') === 'true';
    Array.prototype.forEach.call($('#ts-sonuc').querySelectorAll('[data-dinle]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (acik) { Ses.sus(); return; }
    dn.setAttribute('aria-pressed', 'true');
    const ok = Ses.soyle(arSoruSes(q.ses || q.q) + ' Doğru cevap: ' + cevapSes(q) + '. ' + q.why, function () { dn.setAttribute('aria-pressed', 'false'); });
    if (!ok) dn.setAttribute('aria-pressed', 'false');
    return;
  }
  if (e.target.closest('#ts-yeni')) { Test.basla(); return; }
  if (e.target.closest('#ts-ana')) { derstenCik(); return; }
  if (e.target.closest('#ts-oyun')) { derstenCik(); anaCiz(); goster('ana'); const ok = $('#a-oyun'); if (ok && ok.scrollIntoView) ok.scrollIntoView({ block: 'center' }); return; }
  if (e.target.closest('#ts-sonraki-konu')) { const sk = sonrakiKonu(D); Ses.sus(); if (sk) dersAc(sk.id); return; }
  if (e.target.closest('#ts-yanlis')) {
    const yeni = []; Test.sorular.forEach(function (q, i) { if (Test.cevap[i] !== q.ans) yeni.push(soruUret(q.tur, Math.floor(Math.random() * 1e9) + 1)); });
    Test.basla(yeni);
  }
});
