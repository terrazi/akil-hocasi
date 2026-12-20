/* Arapça dersinde sahne düzeni sağdan sola akar (yazı yönüyle aynı olsun diye). */
function sYon() { try { return (typeof D !== 'undefined' && D && D.ders === 'kur') ? -1 : 1; } catch (e) { return 1; } }
/* ===== Şablon kitaplığı: konu kaydı, sahne şablonları, hazır etkinlikler, soru kalıpları =====
   Konular bu kalıplarla yazılır; böylece bütün derslerde aynı düzen, aynı renkler ve aynı etkileşim kullanılır.
   Sahne tuvali 640 x 360'tır. Her şablon { b: bölüm sırası, kur: function (S) } döndürür. */
const RENK = { mavi: ['#D9E8FF', '#1A4CB0'], turuncu: ['#FFE4C7', '#B85A00'], yesil: ['#D3F4E4', '#0A7A4F'], mor: ['#EEE8FF', '#5B3FD1'], sari: ['#FFF3C4', '#8A6400'], pembe: ['#FFE1EC', '#B3245F'], gri: ['#EEF3FC', '#22305A'], beyaz: ['#FFFFFF', '#22305A'] };
const RENK_SIRA = ['mavi', 'turuncu', 'yesil', 'mor', 'sari', 'pembe'];

/* ---------- konu kaydı ---------- */
/* bolumTur: her bölümün ara sorusunda kullanılacak soru türleri (verilmezse konunun bütün türleri) */
/* ---- "anlatılandan sor" süzgeci ----
   Konunun sahnelerinde geçen anlatım, alt yazı ve şerit metinleri toplanır; bölüm soruları ve konu testi
   öncelikle bu metinlerde geçen cevapları sorar. Böylece öğrenciye anlatılmayan ayrıntı sorulmaz. */
function ogretilen(k) {
  if (k.__ogr) return k.__ogr;
  const perB = {}, hep = [];
  (k.sahneler || []).forEach(function (sh) {
    const b = sh && typeof sh.b === 'number' ? sh.b : 0, yazilar = [];
    const S = {
      e: function () { return { o: 0, y: 0, y0: 0 }; },
      serit: function (t) { if (t) yazilar.push(String(t)); return { o: 0, y: 0, y0: 0 }; },
      adim: function (say, alt) { if (say) yazilar.push(String(say)); if (alt && alt !== say) yazilar.push(String(alt)); }
    };
    try { if (sh && sh.kur) sh.kur(S); } catch (e) { /* sahne kurulamazsa süzgeçsiz devam */ }
    const m = yazilar.join(' ');
    perB[b] = (perB[b] || '') + ' ' + m; hep.push(m);
  });
  k.__ogr = { b: perB, hep: hep.join(' ') };
  return k.__ogr;
}
function ogrNorm(t) { return String(t).toLocaleLowerCase('tr').replace(/[^0-9a-zçğıöşü\u0600-\u06FF]+/gi, ' ').replace(/\s+/g, ' '); }
function ogrKok(w) { return w.length > 5 ? w.slice(0, w.length - 2) : w; }   /* kaba gövde: ekleri at */
function ogretildiMi(q, metin) {
  if (!metin) return true;
  const c = q && q.opts && q.ans !== undefined && q.ans !== null ? q.opts[q.ans] : null;
  if (c === null || c === undefined) return true;
  const cc = ogrNorm(c).trim();
  if (!cc || cc.length < 3 || /^[0-9 ]+$/.test(cc)) return true;      /* sayı ve çok kısa cevaplarda süzme yok */
  const m = ogrNorm(metin);
  if (m.indexOf(cc) >= 0) return true;
  const kel = cc.split(' ').filter(function (w) { return w.length > 3; });
  if (!kel.length) return m.indexOf(cc) >= 0;
  const bulunan = kel.filter(function (w) { return m.indexOf(ogrKok(w)) >= 0; }).length;
  return bulunan / kel.length >= 0.6;                                 /* anlatımda geçen sözcük oranı */
}
function soruSec(turler, metinler, kez) {
  let son = null;
  const liste = [].concat(metinler).filter(Boolean);
  for (let m = 0; m < liste.length; m++) {
    for (let i = 0; i < (kez || 12); i++) {
      const q = soruUret(turler[Math.floor(Math.random() * turler.length)], Math.floor(Math.random() * 1e9) + 1);
      son = q;
      if (ogretildiMi(q, liste[m])) return q;
    }
  }
  return son || soruUret(turler[0], Math.floor(Math.random() * 1e9) + 1);
}
/* ---- otomatik "Özet ve örnekler" bölümü ----
   Konunun soru üreteçlerinden farklı açıklamalar toplanır ve test öncesinde tek tek anlatılır.
   Böylece testte sorulan her ayrıntı derste en az bir kez anlatılmış olur. */
function sOzet(b, turler, baslik) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik || 'Özet ve örnekler'), gorulen = {}, satirlar = [];
    for (let i = 0; i < 160 && satirlar.length < 6; i++) {
      let q = null;
      try { q = soruUret(turler[i % turler.length], Math.floor(Math.random() * 1e9) + 1); } catch (e) { q = null; }
      const w = q && q.why ? String(q.why).trim() : '';
      if (w && !gorulen[w] && w.length >= 12 && w.length <= 150) { gorulen[w] = 1; satirlar.push(w); }
    }
    if (!satirlar.length) { S.adim('Öğrendiklerimizi birlikte hatırlayalım.', 'Özet', function () { gir(bs); }); return; }
    const n = satirlar.length, ara = n >= 5 ? 7 : 8, band = 352 - SK_UST;   /* başlığın altı ile tuvalin altı arası */
    const h = Math.max(26, Math.min(n <= 3 ? 58 : n === 4 ? 50 : 42, (band - (n - 1) * ara) / n));
    const satir = h >= 40 ? 2 : 1, boy = Math.min(17, Math.max(13, Math.round(h * (satir === 2 ? 0.40 : 0.44))));
    const top = n * h + (n - 1) * ara, y0 = SK_UST + (band - top) / 2 + h / 2;
    const kutular = satirlar.map(function (t, i) { return sKutu(S, 320, y0 + i * (h + ara), 584, h, RENK_SIRA[i % 6], t, boy, satir); });
    S.adim('Şimdi bu bölümde öğrendiklerimizi örneklerle birlikte hatırlayalım.', 'Özet ve örnekler', function () { gir(bs); });
    satirlar.forEach(function (t, i) { S.adim(t, t, function () { gir(kutular[i], 520); }); });
  } };
}
function konu(k) {
  /* her konuya, test öncesi anlatımı derinleştiren bir özet bölümü eklenir */
  if (k.ozet !== false && k.sahneler && k.sahneler.length && k.bolumler && k.turler && k.turler.length) {
    const yeniB = k.bolumler.length;
    k.bolumler = k.bolumler.concat(['Özet ve örnekler']);
    if (k.bolumTur) k.bolumTur = k.bolumTur.concat([k.turler]);
    k.sahneler = k.sahneler.concat([sOzet(yeniB, k.turler)]);
  }
  /* etkinliği verilmemiş konular için: konunun kendi soru türlerinden 3 soruluk alıştırma */
  if (!k.dene && k.turler && k.turler.length) {
    k.dene = DeneSecim(function (r) {
      let og = '';
      try { og = (typeof ogretilen === 'function') ? ogretilen(k).hep : ''; } catch (e) { og = ''; }
      const out = [], gor = {}; let guard = 0;
      while (out.length < 3 && guard++ < 400) {
        const t = k.turler[r.int(0, k.turler.length - 1)];
        let q = null;
        try { q = soruUret(t, r.int(1, 2000000000)); } catch (e) { q = null; }
        if (!q || !q.opts || !q.opts.length) continue;
        const key = q.q + '|' + (q.gk || '');
        if (gor[key]) continue;
        if (og && guard < 200 && typeof ogretildiMi === 'function' && !ogretildiMi(q, og)) continue;
        gor[key] = 1;
        out.push({ yonerge: 'Doğru seçeneği bul.', soru: q.q, secenekler: q.opts, dogru: q.ans,
          uzun: q.uzun, ipucu: q.why || 'Tekrar düşün ve başka bir seçeneği dene.', tebrik: ['Doğru!', 'Harika!', 'Çok iyi!'][out.length] });
      }
      return out.length ? out : [{ yonerge: 'Doğru seçeneği bul.', soru: 'Bu bölümü dikkatle izledin mi?', secenekler: ['Evet', 'Hayır'], dogru: 0, tebrik: 'Harika!' }];
    });
  }
  if (!k.soru) k.soru = function (b) {
    const l = (k.bolumTur && k.bolumTur[b]) || k.turler, og = ogretilen(k);
    return soruSec(l, [og.b[b] || '', og.hep], 12);
  };
  DERSLER.push(k); return k;
}

/* ---------- yazı yardımcıları ---------- */
const HARF_EN = 0.56;
/* metni en çok `satir` satıra böler (satır başına yaklaşık `harf` karakter) */
function satirBol(t, harf, satir) {
  const s = String(t).split(' '), out = []; let c = '';
  s.forEach(function (w) { if (c && (c + ' ' + w).length > harf && out.length < (satir || 2) - 1) { out.push(c); c = w; } else c = c ? c + ' ' + w : w; });
  if (c) out.push(c); return out;
}
/* w genişliğine sığacak biçimde (gerekirse iki satır, gerekirse küçülterek) ortalanmış yazı çizer */
function metinCiz(n, x, y, t, boy, w, renk, enCokSatir) {
  t = String(t); let b = boy, l = [t];
  /* yalnız Arapça yazı: Latin yazı gibi karakter sayısıyla değil, gerçek ölçüsüyle kutuya sığdırılır (hareke ve inen harfler taşmasın) */
  if (typeof arSigdir === 'function' && /[\u0600-\u06FF]/.test(t) && /^[\s\u0600-\u06FF\u200c\u200f\u00b7]+$/.test(t))
    { arSigdir(n, t, x, y, w, boy * 2.1, boy * 1.9, { fill: renk || '#22305A' }); return boy; }
  const sigar = function (b_, l_) { return Math.max.apply(null, l_.map(function (s) { return s.length; })) * b_ * HARF_EN <= w; };
  if (!sigar(b, l)) {
    const ms = enCokSatir || 2;
    while (ms === 1 && !sigar(b, l) && b > 15) b -= 1;
    for (let sn = 2; sn <= Math.max(ms, 2) && !sigar(b, l); sn++) l = satirBol(t, Math.ceil(t.length / sn) + 4, sn);
    while (!sigar(b, l) && b > 11) b -= 1;
  }
  const ara = b * 1.18, y0 = y - (l.length - 1) * ara / 2;
  l.forEach(function (s, i) { yazi(n, x, y0 + i * ara + b * 0.35, s, b, renk); });
  return b;
}
function kutuCiz(n, x, y, w, h, renk, metin, boy, satir) {
  const r = typeof renk === 'string' ? RENK[renk] : renk;
  svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: Math.min(16, h / 2.4), fill: r[0], stroke: r[1], 'stroke-width': 2.5 }, n);
  const lm = typeof metin === 'string' ? /^([\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED])\s*([\s\S]*)$/.exec(metin) : null;
  if (lm && typeof arSigdir === 'function') {
    /* satır tek başına bir durak/okuma işaretiyle başlıyorsa işaret, solda yuvarlak içinde büyük gösterilir; açıklama kalan yere yazılır */
    const rr = h * 0.4, cx = x - w / 2 + h * 0.56;
    svgEl('circle', { cx: cx, cy: y, r: rr, fill: '#FFFFFF', stroke: r[1], 'stroke-width': 1.6 }, n);
    arSigdir(n, lm[1], cx, y, rr * 1.35, rr * 1.35, 400, { fill: '#22305A' });   /* yalnız işaretin kendisi ölçülüp daireyi dolduracak kadar büyütülür */
    metinCiz(n, x + h * 0.55, y, lm[2], boy || 20, w - 18 - h * 1.1, r[1] === '#22305A' ? '#22305A' : r[1], satir);
    return;
  }
  if (metin !== undefined && metin !== null && metin !== '') metinCiz(n, x, y, metin, boy || 20, w - 18, r[1] === '#22305A' ? '#22305A' : r[1], satir);
}
function sKutu(S, x, y, w, h, renk, metin, boy, satir) { return S.e(x, y, function (n) { kutuCiz(n, 0, 0, w, h, renk, metin, boy, satir); }); }
function sEmoji(S, x, y, ch, boy) { return S.e(x, y, function (n) { svgEl('text', { x: 0, y: boy * 0.36, 'font-size': boy, 'text-anchor': 'middle' }, n, ch); }); }
function sOk(S, x1, y1, x2, y2, renk) {
  return S.e(0, 0, function (n) {
    const a = Math.atan2(y2 - y1, x2 - x1), u = 9, c = renk || '#5B6C93';
    svgEl('path', { d: 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + (x2 - u * Math.cos(a - 0.5)).toFixed(1) + ' ' + (y2 - u * Math.sin(a - 0.5)).toFixed(1) + 'L' + x2 + ' ' + y2 + 'L' + (x2 - u * Math.cos(a + 0.5)).toFixed(1) + ' ' + (y2 - u * Math.sin(a + 0.5)).toFixed(1), fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, n);
  });
}
function sBaslik(S, t) { return S.e(320, 40, function (n) { metinCiz(n, 0, 0, t, 27, 600, '#22305A', 1); }); }
/* ---------- Arapça yazıyı kutuya ÖLÇEREK sığdırma ----------
   Amiri fontunda harfler çizgi üstüne ve altına çok taşar (ج ز ظ aşağı, hareke yukarı). Harf sayısına bakan tahmin yetmediği için
   yazının gerçek mürekkep sınırı (canvas ölçümü) alınır; punto kutuya sığacak kadar küçültülür, yazı kutunun tam ortasına konur. */
const AR_REF = 100, AR_OLC_ONBELLEK = {}, AR_BEKLEYEN = [];
const AR_ORN = '\u0627\u0628\u062c', AR_YAZI = '700 ' + AR_REF + 'px Amiri';   /* yazı tipi unicode-range ile bölünmüş: yüklemek/denetlemek için Arapça örnek metin şart */
/* sahnedeki yazı kalın Amiri (svg text kuralı yazı tipini CSS'ten alır) */
function arFontHazir() { try { return !document.fonts || document.fonts.check(AR_YAZI, AR_ORN); } catch (e) { return true; } }
function arOlc(metin) {
  const an = String(metin);
  if (AR_OLC_ONBELLEK[an]) return AR_OLC_ONBELLEK[an];
  const c = (arOlc.c = arOlc.c || document.createElement('canvas').getContext('2d'));
  c.font = AR_YAZI; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText(an), o = { a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight };
  if (arFontHazir()) AR_OLC_ONBELLEK[an] = o;                      /* font yüklenmeden ölçülen değer saklanmaz */
  return o;
}
function arYerlestir(t, metin, cx, cy, w, h, enBuyuk) {
  const o = arOlc(metin), iw = Math.max(1, o.l + o.r), ih = Math.max(1, o.a + o.d);
  const olcek = Math.min(w / iw, h / ih, (enBuyuk || 400) / AR_REF), s = Math.max(8 / AR_REF, olcek);
  t.setAttribute('font-size', (AR_REF * s).toFixed(1));
  t.setAttribute('x', (cx - (o.r - o.l) / 2 * s).toFixed(1));
  t.setAttribute('y', (cy + (o.a - o.d) / 2 * s).toFixed(1));
}
if (typeof document !== 'undefined' && document.fonts && document.fonts.load) { try { document.fonts.load(AR_YAZI, AR_ORN); } catch (e) {} }   /* sahne açılmadan yazı tipini hazırla */
/* nd içine, (cx,cy) merkezli ve w x h kutuya sığan Arapça yazı koyar; en büyük punto: enBuyuk */
function arSigdir(nd, metin, cx, cy, w, h, enBuyuk, ek) {
  const t = svgEl('text', Object.assign({ direction: 'rtl', 'text-anchor': 'middle', style: 'font-family:Amiri,serif;font-weight:700' }, ek || {}), nd, metin);
  arYerlestir(t, metin, cx, cy, w, h, enBuyuk);
  if (!arFontHazir()) {
    AR_BEKLEYEN.push([t, metin, cx, cy, w, h, enBuyuk]);
    if (AR_BEKLEYEN.length === 1 && document.fonts && document.fonts.load) document.fonts.load(AR_YAZI, AR_ORN).then(function () { AR_BEKLEYEN.splice(0).forEach(function (x) { arYerlestir.apply(null, x); }); });
  }
  return t;
}
/* resimli döşeme: üstte emoji, altında etiket */
function sDoseme(S, x, y, w, h, renk, em, etiket, emBoy) {
  return S.e(x, y, function (n) {
    kutuCiz(n, 0, 0, w, h, renk);
    const arap = typeof arVar === 'function' && em && arVar(em);
    /* Arap harfleri Amiri fontunda çizgi üstü ve altına taşar; etiket varsa harf küçültülüp yukarı alınır,
       yoksa kutuyu rahat doldurur. Böylece harf ne kutudan taşar ne de altındaki yazıyı kapatır. */
    const arUst = etiket ? Math.min(w * 0.62, h * 0.50) : Math.min(w * 0.82, h * 0.70);
    /* Arapça yazının genişliği harekesiz harf sayısına bağlıdır; punto kutuya sığacak şekilde hesaplanır
       (kısa harfler için büyük, uzun yazılarda küçük). Taban 13: daha küçüğü okunmaz, o yüzden sığmıyorsa küçülmeye devam etmez. */
    const arHarf = String(em || '').replace(/[\u064B-\u0652\u0670\s]/g, '').length || 1;
    const eb = emBoy || (arap ? Math.max(13, Math.min(arUst, (w - 14) / (arHarf * 0.58))) : Math.min(60, w * 0.5, h * 0.5));
    /* etiketin gerçek fotoğraflı kartı varsa emoji yerine fotoğraf konur */
    let foto = '';
    if (!arap && etiket && typeof kk4Anahtar === 'function') {
      const ilk = String(etiket).split(/[·,(]/)[0].trim();
      const an = kk4Anahtar(ilk);
      if (an) foto = KK4[an];
    }
    if (foto) {
      const ib = Math.min(h * 0.64, w * 0.76), my = (etiket ? -h * 0.12 : 0);
      svgEl('rect', { x: -ib / 2 - 3, y: my - ib / 2 - 3, width: ib + 6, height: ib + 6, rx: 10,
        fill: '#FFFFFF', stroke: 'rgba(34,48,90,0.12)', 'stroke-width': 1 }, n);
      svgEl('image', { x: -ib / 2, y: my - ib / 2, width: ib, height: ib,
        preserveAspectRatio: 'xMidYMid meet', href: 'data:image/webp;base64,' + foto }, n);
    } else if (em && arap) {
      /* etiket varsa harf, etiketin üstündeki boşluğa; yoksa kutunun tamamına ölçülerek sığdırılır */
      const ust = -h / 2 + 8, alt = etiket ? h * 0.3 - 24 : h / 2 - 8;
      arSigdir(n, em, 0, (ust + alt) / 2, w - 16, alt - ust, emBoy || 400);
    } else if (em) {
      svgEl('text', { x: 0, 'font-size': eb, 'text-anchor': 'middle', y: (etiket ? -h * 0.12 : 0) + eb * 0.36 }, n, em);
    }
    if (etiket) metinCiz(n, 0, em ? h * 0.3 : 0, etiket, em ? 17 : 20, w - 12, '#22305A', 2);
  });
}


/* Arap harfi sahnesi: her adımda harf çok büyük gösterilir (çocuklar rahat görsün), önceki harfler
   sağdan sola küçük şerit hâlinde kalır. ogeler: [anlatım, 'ا', 'elif', altyazı?] */
function sArapHarf(b, baslik, ogeler, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), yB = serit ? 168 : 180;   /* kutunun üstü başlığın altında kalsın */
    let ilk = true, i = 0, oncekiler = [];
    ogeler.forEach(function (o) {
      let buyuk = null, ad = null;
      if (o[1]) {
        const sira = i;
        /* Kutu, içindeki yazıya göre genişler: tek harf küçük kutuda büyük görünür, âyet gibi uzun yazı
           geniş kutuya sığacak puntoyla yazılır. Böylece hiçbir yazı kutusundan taşmaz. */
        const hs = String(o[1]).replace(/[\u064B-\u0652\u0670\s]/g, '').length || 1;
        const kw = hs <= 2 ? 330 : hs <= 6 ? 440 : 600;
        const punto = Math.max(22, Math.min(164, (kw - 36) / (hs * 0.58)));
        buyuk = S.e(320, yB, function (nd) {
          kutuCiz(nd, 0, 0, kw, 206, RENK_SIRA[sira % 6]);
          arSigdir(nd, o[1], 0, 0, kw - 40, 206 - 34, 164, { fill: '#15224A' });
        });
        ad = S.e(320, yB + 122, function (nd) { metinCiz(nd, 0, 0, o[2] || '', 29, 320, '#22305A', 1); });
        i++;
      }
      const bas = ilk, kapat = oncekiler.slice(); ilk = false;
      if (buyuk) oncekiler = [buyuk, ad];
      S.adim(o[0], o[3] || o[0], function () {
        if (bas) gir(bs);
        kapat.forEach(function (e) { cik(e, 320); });
        if (buyuk) { gir(buyuk, 620, kapat.length ? 300 : 0); gir(ad, 560, kapat.length ? 460 : 180); }
      });
    });
    seritAdimi(S, serit);
  } };
}
/* ---------- sahne şablonları ---------- */
/* adım biçimi: [say, ...] ; say = sesli anlatım. Alt yazı ayrıca verilmezse sesli anlatımın aynısıdır.
   serit: [say, şeritteki kısa yazı] (sahnenin sonunda alta gelen özet) */
function seritAdimi(S, serit) { if (!serit) return; const e = S.serit(serit[1]); S.adim(serit[0], serit[2] || serit[0], function () { gir(e); }); }

/* Kart sahnesi: başlık + alt alta bilgi kartları (en çok 6). adimlar: [[say, kartYazısı | null, alt?], ...]
   Kartlar başlık (y 40) ile alt şerit (y 307'den başlar) arasındaki boşluğa sığdırılır: yükseklik, aradaki boşluk
   ve yazı puntosu kart sayısına göre hesaplanır. Böylece 5-6 kartta kartlar başlığın ya da şeridin altında kalmaz. */
const SK_UST = 76;                                                 /* iki satırlı başlığın altı */
function sKart(b, baslik, adimlar, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), kartlar = adimlar.filter(function (a) { return a[1]; }), n = kartlar.length;
    const alt = serit ? 303 : 352, band = alt - SK_UST, ara = n >= 5 ? 8 : 10;
    const h = Math.max(26, Math.min(n <= 2 ? 66 : n === 3 ? 60 : 50, (band - (n - 1) * ara) / n));
    const satir = h >= 46 ? 2 : 1, boy = Math.min(21, Math.max(15, Math.round(h * (satir === 2 ? 0.42 : 0.46))));
    const top = n * h + (n - 1) * ara, y0 = SK_UST + (band - top) / 2 + h / 2;
    let i = 0, ilk = true;
    adimlar.forEach(function (a) {
      const e = a[1] ? sKutu(S, 320, y0 + i * (h + ara), 566, h, RENK_SIRA[i % 6], a[1], boy, satir) : null; if (a[1]) i++;
      const bas = ilk; ilk = false;
      S.adim(a[0], a[2] || a[0], function () { if (bas) gir(bs); if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}
/* Resim sahnesi: başlık + yan yana resimli döşemeler. ogeler: [[say, emoji | null, etiket, alt?], ...] (emoji null: yalnız anlatım) */
function sResim(b, baslik, ogeler, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), d = ogeler.filter(function (o) { return o[1] || o[2]; }), n = d.length, iki = n > 5;
    const sut = iki ? Math.ceil(n / 2) : n, w = Math.min(160, (590 - (sut - 1) * 12) / sut), h = iki ? 108 : 150, y1 = iki ? 120 : (serit ? 178 : 190);
    let i = 0, ilk = true;
    ogeler.forEach(function (o) {
      let e = null;
      if (o[1] || o[2]) { const sat = iki ? Math.floor(i / sut) : 0, kol = iki ? i % sut : i, satN = iki ? (sat === 0 ? sut : n - sut) : n; e = sDoseme(S, 320 + sYon() * (kol - (satN - 1) / 2) * (w + 12), y1 + sat * (h + 12), w, h, RENK_SIRA[i % 6], o[1], o[2]); i++; }
      const bas = ilk; ilk = false;
      S.adim(o[0], o[3] || o[0], function () { if (bas) gir(bs); if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}
/* İki sütun sahnesi: iki başlık altında sırayla beliren ögeler (karşılaştırma, sınıflama).
   sol, sag: sütun başlıkları; adimlar: [[say, 0 | 1 | null, yazı, alt?], ...] (0: sol sütun, 1: sağ sütun) */
function sIki(b, baslik, sol, sag, adimlar, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), xs = [172, 468], ust = [sKutu(S, xs[0], 86, 280, 40, 'mavi', sol, 21, 1), sKutu(S, xs[1], 86, 280, 40, 'turuncu', sag, 21, 1)];
    const say = [0, 0], top = [0, 0]; adimlar.forEach(function (a) { if (a[1] === 0 || a[1] === 1) top[a[1]]++; });
    /* Ögeler sütun başlığının altı (y 110) ile şeridin üstü arasına sığdırılır: 5-6 ögede kutular taşmasın. */
    const en = Math.max(top[0], top[1]), altSinir = serit ? 303 : 352, band = altSinir - 110, ara = en >= 5 ? 6 : 8;
    const h = Math.max(24, Math.min(en <= 3 ? 46 : en === 4 ? 40 : 34, (band - (en - 1) * ara) / en));
    const satir = h >= 34 ? 2 : 1, boy = Math.min(18, Math.max(13, Math.round(h * (satir === 2 ? 0.40 : 0.46))));
    const y1 = 110 + h / 2; let ilk = true;
    adimlar.forEach(function (a) {
      let e = null;
      if (a[1] === 0 || a[1] === 1) { e = sKutu(S, xs[a[1]], y1 + say[a[1]] * (h + ara), 280, h, 'beyaz', a[2], boy, satir); say[a[1]]++; }
      const bas = ilk; ilk = false;
      S.adim(a[0], a[3] || a[0], function () { if (bas) { gir(bs); gir(ust[0], 500, 150); gir(ust[1], 500, 300); } if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}
/* Sıra sahnesi: oklarla bağlanan adımlar (süreç, döngü, sıralama). ogeler: [[say, emoji, etiket, alt?], ...]; dongu: son adımdan ilke ok */
function sSira(b, baslik, ogeler, serit, dongu) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), d = ogeler.filter(function (o) { return o[1] || o[2]; }), n = d.length;
    const bos = n > 6 ? 14 : 34;                                     /* çok ögede kutular arası boşluk daraltılır */
    const w = Math.max(40, Math.min(132, (590 - (n - 1) * bos) / n)), h = 132, y = serit ? 176 : 188;
    let i = 0, ilk = true, onceki = null;
    ogeler.forEach(function (o) {
      let e = null, ok = null;
      if (o[1] || o[2]) {
        const yon = sYon(), x = 320 + yon * (i - (n - 1) / 2) * (w + bos); e = sDoseme(S, x, y, w, h, RENK_SIRA[i % 6], o[1], o[2]);
        if (onceki !== null) ok = yon > 0 ? sOk(S, onceki + w / 2 + 5, y, x - w / 2 - 6, y) : sOk(S, onceki - w / 2 - 5, y, x + w / 2 + 6, y);
        onceki = x; i++;
      }
      const bas = ilk; ilk = false;
      S.adim(o[0], o[3] || o[0], function () { if (bas) gir(bs); if (ok) gir(ok, 400); if (e) gir(e, 650, ok ? 250 : 0); });
    });
    if (dongu && n > 1) {
      const x0 = 320 - (n - 1) / 2 * (w + bos), x1 = 320 + (n - 1) / 2 * (w + bos), yy = y + h / 2 + 6;
      const don = S.e(0, 0, function (g) { svgEl('path', { d: 'M' + x1 + ' ' + yy + 'q0 26 -30 26H' + (x0 + 30) + 'q-30 0 -30 -26M' + (x0 - 8) + ' ' + (yy + 10) + 'L' + x0 + ' ' + yy + 'L' + (x0 + 8) + ' ' + (yy + 10), fill: 'none', stroke: '#5B6C93', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); });
      S.adim(dongu, dongu, function () { gir(don); });
    }
    seritAdimi(S, serit);
  } };
}
/* Yazı sahnesi: alt alta beliren satırlar (çözümlü örnek, kural). satirlar: [[say, yazı | null, {boy, renk, kutu}?, alt?], ...] */
function sYazi(b, baslik, satirlar, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), d = satirlar.filter(function (s) { return s[1]; }), n = d.length, alan = (serit ? 300 : 330) - 76, ara = Math.min(58, alan / n), y0 = 76 + (alan - ara * n) / 2 + ara / 2;
    let i = 0, ilk = true;
    satirlar.forEach(function (s) {
      let e = null;
      if (s[1]) {
        const o = s[2] || {}, y = y0 + i * ara, boy = o.boy || Math.min(30, ara * 0.56);
        e = o.kutu ? sKutu(S, 320, y, 566, Math.min(ara - 8, 52), o.kutu, s[1], Math.min(boy, 22), 2) : S.e(320, y, function (g) { metinCiz(g, 0, 0, s[1], boy, 600, o.renk || '#22305A', 1); });
        i++;
      }
      const bas = ilk; ilk = false;
      S.adim(s[0], s[3] || s[0], function () { if (bas) gir(bs); if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}

/* ---------- hazır etkinlikler ("Sen dene") ----------
   Her etkinlik turlar üretir; uret(r) → tur dizisi. coz(): denetim için doğru cevabı işaretler. */
function etkinlikGovde(o) {
  return Object.assign({
    tur: 0, g: [],
    basla: function () { this.g = o.uret(Rast(Math.floor(Math.random() * 1e9) + 1)); this.tur = 0; this.yeni(); },
    yeni: function () { const g = this.g[this.tur]; dnSifirla(); dnTur(this.g.length, this.tur); this.sifirla(g); dnBalon(g.yonerge); Ses.soyle(arSoruSes(g.ses || g.yonerge)); this.ciz(); },
    son: function () { return this.tur === this.g.length - 1; },
    sonraki: function () { if (this.son()) dnBitir(); else { this.tur++; this.yeni(); } }
  }, o.is);
}
function gorselHtml(g) { return g ? '<div class="dn-gorsel">' + g + '</div>' : ''; }
/* Seçim: bir soru, birkaç seçenek. tur: {yonerge, ses?, gorsel?, soru, secenekler:[...], dogru: sıra, ipucu, tebrik} */
function DeneSecim(uret) {
  return etkinlikGovde({ uret: uret, is: {
    secim: null,
    sifirla: function () { this.secim = null; },
    ciz: function () {
      const g = this.g[this.tur], self = this;
      $('#dn-alan').innerHTML = '<div class="hedef">' + gorselHtml(g.gorsel) + '<p class="dn-soru">' + ksr(g.soru) + '</p></div><div class="secenekler' + (seceneklerTek({ uzun: g.uzun, opts: g.secenekler }) ? ' tek' : '') + '">' + g.secenekler.map(function (s, i) { return '<button data-sc="' + i + '" aria-pressed="' + (self.secim === i) + '"' + (g.uzun ? ' class="uzun"' : '') + '>' + ksr(s) + '</button>'; }).join('') + '</div>';
    },
    tikla: function (e) { const b = e.target.closest('[data-sc]'); if (!b || !$('#dn-sonraki').hidden) return; this.secim = +b.dataset.sc; $('#dn-geri').hidden = true; this.ciz(); },
    kontrol: function () {
      const g = this.g[this.tur];
      if (this.secim === null) { dnGeri(false, 'Önce seçeneklerden birine dokun.'); return; }
      if (this.secim === g.dogru) dnGeri(true, g.tebrik || 'Doğru!', this.son()); else dnGeri(false, g.ipucu || 'Tekrar düşün ve başka bir seçeneği dene.');
    },
    coz: function () { this.secim = this.g[this.tur].dogru; this.ciz(); }
  } });
}
/* Sınıflama: her ögenin altında grup düğmeleri. tur: {yonerge, ses?, gruplar:[ad, ad(, ad)], ogeler:[{ad, grup, neden}], tebrik} */
function DeneSinifla(uret) {
  return etkinlikGovde({ uret: uret, is: {
    sec: {},
    sifirla: function () { this.sec = {}; },
    ciz: function () {
      const g = this.g[this.tur], self = this;
      $('#dn-alan').innerHTML = '<div class="tc-izgara' + (g.gruplar.length > 2 || g.genis || g.gruplar.some(function (ad) { return String(ad).length > 8; }) || g.ogeler.some(function (o) { return String(o.ad).length > 14; }) ? ' genis' : '') + '">' + g.ogeler.map(function (o, i) {
        return '<div class="tc-kart"><b' + (String(o.ad).length > 9 ? ' class="kucuk"' : '') + '>' + ksr(o.ad) + '</b><div>' + g.gruplar.map(function (ad, k) { return '<button data-og="' + i + '" data-gr="' + k + '" aria-pressed="' + (self.sec[i] === k) + '">' + esc(ad) + '</button>'; }).join('') + '</div></div>';
      }).join('') + '</div>';
    },
    tikla: function (e) { const b = e.target.closest('[data-og]'); if (!b || !$('#dn-sonraki').hidden) return; this.sec[b.dataset.og] = +b.dataset.gr; $('#dn-geri').hidden = true; this.ciz(); },
    kontrol: function () {
      const g = this.g[this.tur], self = this, bos = g.ogeler.filter(function (o, i) { return self.sec[i] === undefined; }).length;
      if (bos) { dnGeri(false, 'Önce bütün kartlar için seçim yap: ' + bos + ' kart kaldı.'); return; }
      const yanlis = g.ogeler.filter(function (o, i) { return self.sec[i] !== o.grup; });
      if (!yanlis.length) { dnGeri(true, g.tebrik || 'Harika! Hepsini doğru yere koydun.', this.son()); return; }
      dnGeri(false, '"' + yanlis[0].ad + '" kartına tekrar bak. ' + (yanlis[0].neden || '') + (yanlis.length > 1 ? ' Düzeltilecek ' + yanlis.length + ' kart var.' : ''));
    },
    coz: function () { const self = this; this.g[this.tur].ogeler.forEach(function (o, i) { self.sec[i] = o.grup; }); this.ciz(); }
  } });
}
/* Sayı yazma: tuş takımıyla cevap. tur: {yonerge, ses?, gorsel?, soru, cevap, birim?, ipucu, tebrik} */
function DeneSayi(uret) {
  return etkinlikGovde({ uret: uret, is: {
    yazilan: '',
    sifirla: function () { this.yazilan = ''; },
    ciz: function () {
      const g = this.g[this.tur];
      $('#dn-alan').innerHTML = '<div class="hedef">' + gorselHtml(g.gorsel) + '<p class="dn-soru">' + ksr(g.soru) + '</p><div class="dn-cevap"><span id="dn-yazilan" class="' + (this.yazilan ? '' : 'bos') + '">' + (this.yazilan || '?') + '</span>' + (g.birim ? '<small>' + esc(g.birim) + '</small>' : '') + '</div></div>' +
        '<div class="tus-takimi">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'sil', 0].map(function (t) { return '<button data-tus="' + t + '"' + (t === 'sil' ? ' class="sil" aria-label="Sil"' : '') + '>' + (t === 'sil' ? '⌫' : t) + '</button>'; }).join('') + '</div>';
    },
    tikla: function (e) {
      const b = e.target.closest('[data-tus]'); if (!b || !$('#dn-sonraki').hidden) return;
      if (b.dataset.tus === 'sil') this.yazilan = this.yazilan.slice(0, -1); else if (this.yazilan.length < 5) this.yazilan = (this.yazilan === '0' ? '' : this.yazilan) + b.dataset.tus;
      $('#dn-geri').hidden = true; this.ciz();
    },
    kontrol: function () {
      const g = this.g[this.tur];
      if (this.yazilan === '') { dnGeri(false, 'Önce tuşlarla cevabını yaz.'); return; }
      if (+this.yazilan === g.cevap) dnGeri(true, g.tebrik || 'Doğru!', this.son()); else dnGeri(false, typeof g.ipucu === 'function' ? g.ipucu(+this.yazilan) : (g.ipucu || 'Olmadı. Tekrar hesapla.'));
    },
    coz: function () { this.yazilan = String(this.g[this.tur].cevap); this.ciz(); }
  } });
}
/* Eşleştirme: soldaki karta, sonra sağdaki eşine dokun. tur: {yonerge, ses?, ciftler:[[sol, sağ], ...], tebrik, neden?: function(sol)} */
function DeneEsle(uret) {
  return etkinlikGovde({ uret: uret, is: {
    es: {}, secili: null, sag: [],
    sifirla: function (g) { this.es = {}; this.secili = null; const r = Rast(Math.floor(Math.random() * 1e9) + 1); this.sag = r.shuffle(g.ciftler.map(function (c, i) { return i; })); if (g.ciftler.length > 1 && this.sag.every(function (v, i) { return v === i; })) this.sag.push(this.sag.shift()); },
    ciz: function () {
      const g = this.g[this.tur], self = this, ters = {}; Object.keys(this.es).forEach(function (k) { ters[self.es[k]] = +k; });
      const no = function (i) { return '<i class="es-no">' + (i + 1) + '</i>'; };
      $('#dn-alan').innerHTML = '<div class="esle"><div>' + g.ciftler.map(function (c, i) { return '<button data-sol="' + i + '" class="' + (self.es[i] !== undefined ? 'bagli' : '') + '" aria-pressed="' + (self.secili === i) + '">' + no(i) + '<span>' + ksr(c[0]) + '</span></button>'; }).join('') + '</div><div>' +
        this.sag.map(function (j) { return '<button data-sag="' + j + '" class="' + (ters[j] !== undefined ? 'bagli' : '') + '">' + (ters[j] !== undefined ? no(ters[j]) : '<i class="es-no bos"></i>') + '<span>' + ksr(g.ciftler[j][1]) + '</span></button>'; }).join('') + '</div></div>';
    },
    tikla: function (e) {
      const s = e.target.closest('[data-sol]'), g = e.target.closest('[data-sag]'), self = this; if ((!s && !g) || !$('#dn-sonraki').hidden) return;
      if (s) { const i = +s.dataset.sol; if (this.es[i] !== undefined) delete this.es[i]; this.secili = i; }
      else if (this.secili !== null) { const j = +g.dataset.sag; Object.keys(this.es).forEach(function (k) { if (self.es[k] === j) delete self.es[k]; }); this.es[this.secili] = j; this.secili = null; }
      else { $('#dn-geri').hidden = false; $('#dn-geri').className = 'geri-bildirim yanlis'; $('#dn-geri').textContent = 'Önce soldaki kartlardan birine dokun, sonra sağdaki eşini seç.'; return; }
      $('#dn-geri').hidden = true; this.ciz();
    },
    kontrol: function () {
      const g = this.g[this.tur], self = this, n = g.ciftler.length, bagli = Object.keys(this.es).length;
      if (bagli < n) { dnGeri(false, 'Önce bütün kartları eşleştir: ' + (n - bagli) + ' kart kaldı. Soldaki karta, sonra sağdaki eşine dokun.'); return; }
      const yanlis = g.ciftler.map(function (c, i) { return i; }).filter(function (i) { return self.es[i] !== i; });
      if (!yanlis.length) { dnGeri(true, g.tebrik || 'Harika! Hepsini doğru eşleştirdin.', this.son()); return; }
      dnGeri(false, '"' + g.ciftler[yanlis[0]][0] + '" kartının eşine tekrar bak.' + (g.neden ? ' ' + g.neden(g.ciftler[yanlis[0]]) : '') + (yanlis.length > 1 ? ' Düzeltilecek ' + yanlis.length + ' eşleşme var.' : ''));
    },
    coz: function () { const self = this; this.g[this.tur].ciftler.forEach(function (c, i) { self.es[i] = i; }); this.secili = null; this.ciz(); }
  } });
}
/* Sıralama: kartlara doğru sırayla dokun. tur: {yonerge, ses?, ogeler:[doğru sırayla], tebrik, ipucu} */
function DeneSirala(uret) {
  return etkinlikGovde({ uret: uret, is: {
    sira: [], karisik: [],
    sifirla: function (g) { this.sira = []; const r = Rast(Math.floor(Math.random() * 1e9) + 1); let k = r.shuffle(g.ogeler.map(function (o, i) { return i; })); if (g.ogeler.length > 1 && k.every(function (v, i) { return v === i; })) k.push(k.shift()); this.karisik = k; },
    ciz: function () {
      const g = this.g[this.tur], self = this;
      $('#dn-alan').innerHTML = '<div class="sira-cevap" aria-label="Senin sıran">' + (this.sira.length ? this.sira.map(function (i, n) { return '<span><i>' + (n + 1) + '</i>' + ksr(g.ogeler[i]) + '</span>'; }).join('') : '<em>Kartlara sırayla dokun; seçtiklerin burada dizilir.</em>') + '</div>' +
        '<div class="sira-kartlar">' + this.karisik.map(function (i) { return '<button data-sr="' + i + '"' + (self.sira.indexOf(i) >= 0 ? ' disabled' : '') + '>' + ksr(g.ogeler[i]) + '</button>'; }).join('') + '</div><div class="orta"><button class="btn" data-sr-sil="1"' + (this.sira.length ? '' : ' disabled') + '>Baştan başla</button></div>';
    },
    tikla: function (e) {
      const b = e.target.closest('[data-sr]'), s = e.target.closest('[data-sr-sil]'); if ((!b && !s) || !$('#dn-sonraki').hidden) return;
      if (s) this.sira = []; else if (!b.disabled) this.sira.push(+b.dataset.sr);
      $('#dn-geri').hidden = true; this.ciz();
    },
    kontrol: function () {
      const g = this.g[this.tur], n = g.ogeler.length;
      if (this.sira.length < n) { dnGeri(false, 'Önce bütün kartları sıraya diz: ' + (n - this.sira.length) + ' kart kaldı.'); return; }
      let ilk = -1; for (let i = 0; i < n; i++) if (this.sira[i] !== i) { ilk = i; break; }
      if (ilk < 0) { dnGeri(true, g.tebrik || 'Harika! Sıralama doğru.', this.son()); return; }
      dnGeri(false, (ilk + 1) + '. sıradaki karta tekrar bak. ' + (g.ipucu || '') + ' "Baştan başla" ile yeniden dizebilirsin.');
    },
    coz: function () { this.sira = this.g[this.tur].ogeler.map(function (o, i) { return i; }); this.ciz(); }
  } });
}

/* ---------- soru kalıpları ----------
   Her kalıp TURLER'e bir tür ekler. Üretilen soru: {q, opts, ans, why, cikti, uzun?, svg?, gk?} */
function secenekKur(r, dogru, yanlislar, n) {
  const gor = {}, out = []; gor[String(dogru)] = 1;
  r.shuffle(yanlislar).forEach(function (y) { const k = String(y); if (!gor[k] && out.length < (n || 3)) { gor[k] = 1; out.push(y); } });
  const hepsi = r.shuffle([dogru].concat(out)); return { opts: hepsi.map(String), ans: hepsi.indexOf(dogru) };
}
function uzunMu(opts) { return opts.some(function (o) { return String(o).length > 22; }); }
/* listeden yinelenmeyen en çok n öge seçer (çeldiriciler aynı olmasın diye) */
function tekilAl(liste, n) {
  const gor = {}, out = [];
  for (let i = 0; i < liste.length && out.length < n; i++) { const v = String(liste[i]); if (!gor[v]) { gor[v] = 1; out.push(liste[i]); } }
  return out;
}
function turEkle(ad, cikti, fn) { TURLER[ad] = function (r) { const q = fn(r); q.cikti = cikti; if (q.uzun === undefined) q.uzun = uzunMu(q.opts); return q; }; TUR_ADLARI.push(ad); }
/* Doğru / yanlış ifadeler: dogrular [ifade, ...], yanlislar [[yanlış ifade, düzeltme], ...].
   "Hangisi doğrudur?" (1 doğru + 3 yanlış) ve "Hangisi yanlıştır?" (1 yanlış + 3 doğru) soruları üretir. */
function soruDY(ad, cikti, konuAdi, dogrular, yanlislar) {
  turEkle(ad, cikti, function (r) {
    if (r() < 0.55) { const d = r.pick(dogrular), s = secenekKur(r, d, yanlislar.map(function (y) { return y[0]; })); return { q: konuAdi + ' ile ilgili aşağıdakilerden hangisi doğrudur?', gk: 'dy+' + d, opts: s.opts, ans: s.ans, why: d, uzun: true }; }
    const y = r.pick(yanlislar), s = secenekKur(r, y[0], dogrular); return { q: konuAdi + ' ile ilgili aşağıdakilerden hangisi yanlıştır?', gk: 'dy-' + y[0], opts: s.opts, ans: s.ans, why: 'Yanlış olan: "' + y[0] + '" Doğrusu: ' + y[1], uzun: true };
  });
}
/* Sınıflama sorusu: soru metnine göre dogrular'dan biri doğru cevap, yanlislar'dan üçü çeldirici. neden(d): açıklama */
function soruSinif(ad, cikti, soru, dogrular, yanlislar, neden) {
  turEkle(ad, cikti, function (r) { const d = r.pick(dogrular), s = secenekKur(r, d, yanlislar); return { q: soru, opts: s.opts, ans: s.ans, why: typeof neden === 'function' ? neden(d) : neden.replace('%s', d) }; });
}
/* Eşleme sorusu: ciftler [[a, b], ...]; soru(a) metni, doğru cevap b, çeldiriciler öteki b'ler. neden(a, b): açıklama */
function soruEs(ad, cikti, ciftler, soru, neden) {
  turEkle(ad, cikti, function (r) {
    const c = r.pick(ciftler), s = secenekKur(r, c[1], ciftler.filter(function (x) { return x[1] !== c[1] && x[0] !== c[0]; }).map(function (x) { return x[1]; }));
    return { q: soru(c[0], c[1]), opts: s.opts, ans: s.ans, why: neden(c[0], c[1]) };
  });
}
/* Boşluk doldurma / hazır sorular: liste [[soru, doğru, [yanlışlar], açıklama], ...] */
function soruListe(ad, cikti, liste) {
  turEkle(ad, cikti, function (r) { const x = r.pick(liste), s = secenekKur(r, x[1], x[2]); return { q: x[0], gk: 'sl|' + ad + '|' + x[1], opts: s.opts, ans: s.ans, why: x[3] }; });
}
/* Sayı cevaplı soru: dogru sayı, yakin çeldiriciler; alt ve üst sınır dışındakiler atılır */
function sayiSecenek(r, dogru, adaylar, alt, ust) {
  const gor = {}, out = []; gor[dogru] = 1; alt = alt === undefined ? 0 : alt; ust = ust === undefined ? 100000 : ust;
  adaylar.forEach(function (c) { if (c >= alt && c <= ust && !gor[c] && out.length < 3 && c === Math.round(c * 100) / 100) { gor[c] = 1; out.push(c); } });
  let k = 1, g = 0; while (out.length < 3 && g++ < 200) { const c = dogru + (g % 2 ? k : -k) * (dogru > 200 ? 10 : 1); if (g % 2 === 0) k++; if (c >= alt && c <= ust && !gor[c]) { gor[c] = 1; out.push(c); } }
  const hepsi = r.shuffle([dogru].concat(out)); return { opts: hepsi.map(String), ans: hepsi.indexOf(dogru) };
}
