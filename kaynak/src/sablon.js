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
/* ===== Konu çerçevesi: bilgi envanteri, "Bilgi turu", "Birlikte çözelim", köprü sahneleri =====
   Sorunlar ve çözüm:
   • Testte sorulan bilgi derste anlatılmamış olabiliyordu. Çözüm: her konunun soru üreteçlerinden (soruUret) sabit tohumlarla
     bir "bilgi envanteri" çıkarılır. Cevabın gerekçesi (why) soruya ait bilgiyi söyler; sınırlı sayıda bilgi üreten türlerde (olgu türleri)
     bütün bilgiler "Bilgi turu" bölümünde tek tek anlatılır, sorular yalnızca anlatılan bilgilerden gelir.
     Sınırsız çeşitlilikte soru üreten türlerde (sayı işlemleri gibi, beceri türleri) kural "Birlikte çözelim" bölümünde örnekle gösterilir.
   • Konular arası kopukluk: her konu "Hatırlayalım ve hedefler" ile başlar (önceki konuya bağ, bu konuda neler var),
     "Özet ve sıradaki konu" ile biter.
   • Ünite testi ve ara sınav, içerdiği konularda anlatılan bilgilerin birleşiminden sorar. */
const BIL_ORNEK = 240;            /* tür başına örneklenen soru sayısı (sabit tohumlar) */
const BIL_ORNEK_PAYLASIM = 900;     /* paylaşılan (çok konulu) havuzlarda daha çok örnek */
const BIL_KONU_ENCOK = 48;        /* bir konuda anlatılacak en çok olgu sayısı */
const BIL_TUR_ENAZ = 6;           /* her olgu türünden en az bu kadar olgu (varsa) */
const BIL_SAYFA = 4;              /* bir kart sayfasındaki olgu sayısı */
const BIL_BOLUM_SAYFA = 3;        /* bir "Bilgi turu" bölümündeki sayfa sayısı (bölüm sonunda bir soru sorulur) */
function bilgiAnahtar(w) { return String(w === undefined || w === null ? '' : w).replace(/\s+/g, ' ').trim(); }
function bilgiKisalt(t, n) {
  t = bilgiAnahtar(t); if (t.length <= n) return t;
  const kes = t.slice(0, n), c = Math.max(kes.lastIndexOf('. '), kes.lastIndexOf('; '));
  if (c > n * 0.5) return kes.slice(0, c + 1);
  return kes.slice(0, kes.lastIndexOf(' ')) + '…';
}
/* soru türü havuzu: tür konudan bağımsızdır; bir kez örneklenir (paylaşılan "doğru-yanlış" havuzları için daha çok örnek) */
const BIL_HAVUZ = {};
function bilgiHavuz(t, n) {
  let h = BIL_HAVUZ[t];
  if (h && h.n >= n) return h;
  const gor = {}, liste = [], ornek = [], tohum = {}; let gecerli = 0, rakamli = 0;
  for (let i = 0; i < n; i++) {
    let q = null; const sd = 7000 + i * 97 + 13;
    try { q = soruUret(t, sd); } catch (e) { q = null; }
    if (!q || !q.opts || q.ans === undefined || q.ans === null) continue;
    gecerli++;
    const w = bilgiAnahtar(q.why);
    if (!w) continue;
    if (!gor[w]) { gor[w] = 1; liste.push(w); tohum[w] = []; if (/\d/.test(w)) rakamli++; }
    if (tohum[w].length < 6) tohum[w].push(sd);
    if (ornek.length < 6 && w.length >= 14 && !q.blok && !q.svg && !q.metin && String(q.q).length <= 160 && q.opts.length <= 4) ornek.push(q);
  }
  if (BANKA_SIRA[t]) {                                   /* banka: bilgiler yazıldığı (öğretim) sırasıyla anlatılır */
    const sira = BANKA_SIRA[t], yer = function (w) { const i = sira.indexOf(w); return i < 0 ? 1e6 : i; };
    liste.sort(function (a, b) { return yer(a) - yer(b); });
  }
  h = BIL_HAVUZ[t] = { n: n, gecerli: gecerli, rakamli: rakamli, liste: liste, ornek: ornek, tohum: tohum };
  return h;
}
/* aynı sınıf-dersin kaç konusu bu türü kullanıyor? (3 ve üstü: paylaşılan havuz, konuya özgü değil) */
let BIL_PAYLASIM = null;
function bilgiPaylasim(k, t) {
  if (!BIL_PAYLASIM) {
    BIL_PAYLASIM = {};
    DERSLER.forEach(function (d) { (d.turler || []).forEach(function (x) { const a = d.sinif + '|' + d.ders + '|' + x; BIL_PAYLASIM[a] = (BIL_PAYLASIM[a] || 0) + 1; }); });
  }
  return BIL_PAYLASIM[k.sinif + '|' + k.ders + '|' + t] || 1;
}
/* kural uygulaması mı? Arapça yazı ve tırnaklı örnekler çıkarılınca gerekçeler birkaç kalıba iniyorsa, soru türü bir kuralın örnekleridir (ör. tenvinli harf okuma) */
function bilgiKalip(liste) {
  if (liste.length < 24) return false;
  const kal = {}; let n = 0;
  liste.forEach(function (w) {
    const k = w.replace(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+/g, '□').replace(/[“”"][^“”"]*[“”"]/g, '"■"').replace(/\d+/g, '#');
    if (!kal[k]) { kal[k] = 1; n++; }
  });
  return n <= Math.max(6, liste.length / 6);
}
/* Türkçe için kaba kök kümesi: 4+ harfli sözcüklerin ilk 5 harfi; kısa sözcükler ve Arapça yazı bütün olarak */
function bilgiKokler(t) {
  const r = {};
  String(t).toLocaleLowerCase('tr').split(/[^a-zçğıöşüâîû0-9\u0600-\u06FF]+/).forEach(function (w) {
    if (!w) return;
    if (/[\u0600-\u06FF]/.test(w)) { r[w] = 1; return; }          /* Arapça yazı: sözcüğün tamamı */
    if (w.length >= 4) r[w.slice(0, 5)] = 1; else if (w.length >= 2) r[w] = 1;
  });
  return r;
}
/* paylaşılan havuzdan yalnız bu konuyla ilgili bilgileri seç: konunun adı/bölüm başlıkları (güçlü) ve özgün anlatımı (zayıf) ile kök eşleşmesi */
/* her konuda geçen genel kalıp sözcükleri ("Yanlış olan: … Doğrusu: …", "denir", "olmalıdır") eşleşme sayılmaz */
const BIL_GENEL = { 'yanlı': 1, 'doğru': 1, 'olan': 1, 'denir': 1, 'olmal': 1, 'vardı': 1, 'önemli': 1, 'gerek': 1, 'bunla': 1, 'bunda': 1, 'konu': 1, 'sözcü': 1 };
function bilgiIlgili(k, liste, ref, siki) {
  const kok = liste.map(bilgiKokler), df = {};
  kok.forEach(function (m) { Object.keys(m).forEach(function (x) { df[x] = (df[x] || 0) + 1; }); });
  const esik = Math.max(3, Math.floor(liste.length * 0.2));
  return liste.filter(function (w, i) {
    let guclu = 0, zayif = 0;
    Object.keys(kok[i]).forEach(function (x) {
      if (df[x] > esik || BIL_GENEL[x]) return;
      if (ref.guclu[x]) guclu++; else if (ref.zayif[x]) zayif++;
    });
    return guclu >= 1 || (!siki && zayif >= 2);      /* siki: özel bankalı konunun eski türleri yalnız konu adı / bölüm başlığıyla eşleşirse anlatılır */
  });
}
function bilgiReferans(k) {
  const og = ogretilen(k);
  /* çerçevenin eklediği genel bölüm adları (Hatırlayalım ve hedefler, Bilgi turu, Özet ve sıradaki konu …) konuya özgü değildir; eşleşmeye katılmaz */
  const ozgun = (k.bolumler || []).filter(function (b) { return !/^(Hatırlayalım|Bilgi turu|Birlikte çözelim|Özet ve sıradaki|Ayrıntılı anlatım)/.test(b); });
  const guclu = bilgiKokler(k.ad + ' ' + ozgun.join(' '));
  ['ve', 'ile', 'bir', 'bu', 'de', 'da', 'mi', 'ne', 'ya'].forEach(function (x) { delete guclu[x]; });
  return { guclu: guclu, zayif: bilgiKokler(og && og.hep || '') };
}
/* Bir konunun bilgi envanteri: { tur: { ad: {beceri, liste:[why...], ornek:[q...]} }, olgular:[{t,w}], ogr:{why:1} } */
function bilgiEnvanter(k) {
  if (k.__bil) return k.__bil;
  bankaUygula(k);
  const env = { tur: {}, olgular: [], ogr: {} }, olguTurleri = []; let ref = null;
  (k.turler || []).forEach(function (t, ti) {
    const pay = bilgiPaylasim(k, t) >= 3, h = bilgiHavuz(t, pay ? BIL_ORNEK_PAYLASIM : BIL_ORNEK);
    let liste = h.liste;
    const oran = h.gecerli ? liste.length / h.gecerli : 1;
    /* beceri: sınırsız çeşitlilik (sayı işlemleri) ya da gerekçeleri sayıya bağlı çok sayıda örnek (tek-çift toplamı gibi) */
    const beceri = !liste.length || h.gecerli < 20 || oran >= 0.8 || (liste.length >= 60 && h.rakamli / liste.length >= 0.5) || bilgiKalip(liste);
    /* paylaşılan havuz ya da özel bankalı konunun eski (başka konuya ait olabilen) türü: yalnız bu konuyla ilgili bilgiler anlatılır */
    if ((pay || (k.__banka && t.indexOf('bk_') !== 0)) && !beceri) { if (!ref) ref = bilgiReferans(k); liste = bilgiIlgili(k, liste, ref, !!k.__banka); }
    env.tur[t] = { beceri: beceri, liste: liste, ornek: h.ornek, ti: ti, paylasimli: pay };
    if (!beceri) olguTurleri.push(t);
  });
  /* olgu türlerine bölüştür: küçük türler tam, büyükler payı kadar. Türler aynı bilgiyi paylaşabilir; bir bilgi bir kez anlatılır. */
  olguTurleri.sort(function (a, b) { return env.tur[a].liste.length - env.tur[b].liste.length; });
  let kalan = BIL_KONU_ENCOK;
  olguTurleri.forEach(function (t, i) {
    const x = env.tur[t], pay = Math.floor(kalan / (olguTurleri.length - i)), hedef = Math.min(x.liste.length, Math.max(pay, BIL_TUR_ENAZ));
    let var_ = x.liste.filter(function (w) { return env.ogr[w]; }).length;
    for (let j = 0; j < x.liste.length && var_ < hedef; j++) {
      const w = x.liste[j];
      if (env.ogr[w]) continue;
      env.ogr[w] = 1; env.olgular.push({ t: t, w: w, ti: x.ti }); kalan--; var_++;
    }
  });
  /* anlatım sırası: konunun tür sırası, tür içinde envanter sırası */
  env.olgular.sort(function (a, b) { return a.ti - b.ti; });
  k.__bil = env; return env;
}
/* soru, konuda (ya da ünite/ara sınavda ilgili konularda) anlatılan bilgiye dayanıyor mu? */
function bilgiTamam(q, k) {
  if (!q || !k) return true;
  let env; try { env = bilgiEnvanter(k); } catch (e) { return true; }
  const x = env.tur[q.tur];
  if (!x) return true;
  if (x.beceri) return true;
  return !!env.ogr[bilgiAnahtar(q.why)];
}
function bilgiTamamSinav(q, idler) {
  let var_ = false;
  for (let i = 0; i < idler.length; i++) {
    const k = dersBul(idler[i]); if (!k) continue;
    let env; try { env = bilgiEnvanter(k); } catch (e) { continue; }
    const x = env.tur[q.tur]; if (!x) continue;
    var_ = true;
    if (x.beceri || env.ogr[bilgiAnahtar(q.why)]) return true;
  }
  return !var_;
}
/* konunun kendi türlerinden, anlatılan bilgiye dayanan bir soru (bölüm sorusu); metin: bölümün anlatımı varsa önce ona uyan */
/* öğretilmiş bir bilgiden (olgu) soru üretir: whys verilirse yalnız o kümeden, metin verilirse anlatımda geçenlere öncelik */
function bilgiSoruUret(k, whys, metin) {
  const env = bilgiEnvanter(k); let ad = env.olgular;
  if (whys) { const a = ad.filter(function (o) { return whys[o.w]; }); if (a.length) ad = a; }
  if (!ad.length) return null;
  const yap = function (o) {
    const h = BIL_HAVUZ[o.t], sd = h && h.tohum && h.tohum[o.w];
    return sd && sd.length ? soruUret(o.t, sd[Math.floor(Math.random() * sd.length)]) : null;
  };
  if (metin) {
    const uy = ad.map(yap).filter(function (q) { return q && ogretildiMi(q, metin); });
    if (uy.length) return uy[Math.floor(Math.random() * uy.length)];
  }
  for (let i = 0; i < 6; i++) { const q = yap(ad[Math.floor(Math.random() * ad.length)]); if (q) return q; }
  return null;
}
function soruSec(turler, metinler, kez, k) {
  let son = null;
  const liste = [].concat(metinler).filter(Boolean), gecerli = function (q) { return !k || bilgiTamam(q, k); };
  for (let m = 0; m < liste.length; m++) {
    for (let i = 0; i < (kez || 12); i++) {
      const q = soruUret(turler[Math.floor(Math.random() * turler.length)], Math.floor(Math.random() * 1e9) + 1);
      if (!gecerli(q)) continue;
      son = q;
      if (ogretildiMi(q, liste[m])) return q;
    }
  }
  if (!son && k) son = bilgiSoruUret(k, null, liste[0]);
  for (let i = 0; i < 400 && !son; i++) {
    const q = soruUret(turler[Math.floor(Math.random() * turler.length)], Math.floor(Math.random() * 1e9) + 1);
    if (gecerli(q)) son = q;
  }
  return son || soruUret(turler[0], Math.floor(Math.random() * 1e9) + 1);
}
/* ---- sahneler ---- */
function bilgiKartlar(b, baslik, olgular) {
  return { b: b, kur: function (S) {
    const ad = [];
    olgular.forEach(function (w) { ad.push([w, bilgiKisalt(w, 130), w]); });
    return sKart(b, baslik, ad).kur(S);
  } };
}
/* Birlikte çözelim: bir örnek soru, seçenekler, doğru cevap ve nedeni */
function ornekKartlar(b, baslik, q) {
  return { b: b, kur: function (S) {
    const soru = bilgiAnahtar(q.ses || q.q).replace(/<[^>]*>/g, ''), sec = q.opts.map(function (o) { return bilgiAnahtar(o).replace(/<[^>]*>/g, ''); }), dogru = sec[q.ans], nedeni = bilgiAnahtar(q.why);
    const ad = [
      ['Örnek soru: ' + soru, 'Soru: ' + bilgiKisalt(soru, 120), soru],
      ['Seçenekler şunlar: ' + sec.join('; ') + '.', 'Seçenekler: ' + sec.join(' · '), 'Seçenekler: ' + sec.join(' · ')],
      ['Doğru cevap: ' + dogru + '.', 'Doğru cevap: ' + dogru, 'Doğru cevap: ' + dogru],
      ['Çünkü ' + nedeni.charAt(0).toLocaleLowerCase('tr') + nedeni.slice(1), 'Neden? ' + bilgiKisalt(nedeni, 120), nedeni]
    ];
    return sKart(b, baslik, ad).kur(S);
  } };
}
/* aynı dersin sırası: önce ünite, sonra konu sırası (konular listesindeki sıra) */
function konuSirasi(k) {
  return dersKonulari(k.sinif, k.ders).slice().sort(function (a, b) { return konuBirimi(a) - konuBirimi(b); });
}
function koprukartlari(k, orj, bolumBas) {
  const l = konuSirasi(k), i = l.indexOf(k), onceki = i > 0 ? l[i - 1] : null, sonraki = i >= 0 && i < l.length - 1 ? l[i + 1] : null;
  return { onceki: onceki, sonraki: sonraki, ilk: i <= 0 };
}
function konuGiris(k, orj) {
  return { b: 0, soruYok: true, kur: function (S) {
    const kp = koprukartlari(k), adlar = orj.filter(function (x) { return x && !/^Özet/.test(x); });
    const ad = [['Merhaba! Bugün “' + k.ad + '” konusunu öğreneceğiz.', 'Bugünkü konu: ' + k.ad, 'Bugünkü konu: ' + k.ad]];
    if (kp.onceki && kp.onceki.ders === k.ders) ad.push(['Geçen konuda “' + kp.onceki.ad + '” konusunu öğrenmiştik. Şimdi onun üzerine yeni bilgiler ekleyeceğiz.', 'Önceki konu: ' + bilgiKisalt(kp.onceki.ad, 70), 'Önceki konu: ' + kp.onceki.ad]);
    else ad.push(['Bu dersin yeni bir konusuna başlıyoruz. Önceki bilgilerini de hatırlayarak ilerleyeceğiz.', 'Yeni bir konuya başlıyoruz', 'Yeni bir konuya başlıyoruz']);
    if (adlar.length) ad.push(['Bu konuda şu başlıkları göreceğiz: ' + adlar.join(', ') + '.', 'Başlıklar: ' + adlar.join(' · '), 'Başlıklar: ' + adlar.join(' · ')]);
    ad.push(['Önce anlatımı izleyeceksin, sonra bilgileri tek tek gözden geçireceğiz. Hazırsan başlayalım!', null, 'Hazırsan başlayalım!']);
    return sKart(0, 'Hatırlayalım ve hedefler', ad).kur(S);
  } };
}
function konuOzet(k, b, orj) {
  return { b: b, kur: function (S) {
    const kp = koprukartlari(k), adlar = orj.filter(function (x) { return x && !/^Özet/.test(x); });
    const ad = [['Şimdi “' + k.ad + '” konusunu özetleyelim.', null, 'Konu özeti']];
    if (adlar.length) ad.push(['Bu konuda şunları öğrendik: ' + adlar.join(', ') + '.', 'Öğrendiklerimiz: ' + adlar.join(' · '), 'Öğrendiklerimiz: ' + adlar.join(' · ')]);
    ad.push(['Şimdi “Sen dene” ve “Test” adımlarıyla öğrendiklerini pekiştirebilirsin.', 'Sıradaki adım: Sen dene ve Test', 'Sıradaki adım: Sen dene ve Test']);
    if (kp.sonraki && kp.sonraki.ders === k.ders) ad.push(['Sıradaki konumuz: “' + kp.sonraki.ad + '”.', 'Sıradaki konu: ' + bilgiKisalt(kp.sonraki.ad, 70), 'Sıradaki konu: ' + kp.sonraki.ad]);
    else ad.push(['Bu dersin son konusunu tamamladın. Tebrikler!', 'Dersin son konusu', 'Bu dersin son konusunu tamamladın. Tebrikler!']);
    return sKart(b, 'Özet ve sıradaki konu', ad).kur(S);
  } };
}
/* Konu ilk açıldığında çerçeve sahnelerini kurar (envanter dolu olduğu için yüklemede değil açılışta) */
function konuHazirla(k) {
  if (!k || k.__hazir || !k.__cerceve) return k;
  bankaUygula(k);
  k.__hazir = true;
  const orj = k.bolumler.slice(), orjSahne = k.sahneler.slice(), turler = k.turler;
  let env; try { env = bilgiEnvanter(k); } catch (e) { return k; }
  /* 0. bölüm: hatırlayalım ve hedefler; özgün bölümler bir kayar */
  const kaydirilmis = orjSahne.map(function (s) { return Object.assign({}, s, { b: s.b + 1 }); });
  const bolumler = ['Hatırlayalım ve hedefler'].concat(orj), bolumTur = [turler].concat(k.bolumTur || orj.map(function () { return turler; }));
  const sahneler = [konuGiris(k, orj)].concat(kaydirilmis);
  /* özgün ilk sahnenin "Merhaba!" selamı giriş sahnesinde söylendi: yinelenmesin */
  if (kaydirilmis[0] && kaydirilmis[0].kur) {
    const kur0 = kaydirilmis[0].kur;
    kaydirilmis[0].kur = function (S) {
      const adim0 = S.adim; let ilk = true;
      S.adim = function (say, alt, fn, ara) {
        if (ilk) { ilk = false; const t = function (x) { return x === undefined || x === null ? x : String(x).replace(/^Merhaba[!,.]?\s*/, ''); }; say = t(say) || 'Şimdi başlayalım.'; if (alt) alt = t(alt) || say; }
        return adim0.call(this, say, alt, fn, ara);
      };
      return kur0.call(this, S);
    };
  }
  const bolumSoru = {};
  /* ayrıntılı anlatım (elle yazılmış ek içerik) */
  const ek = typeof ANLATIM_EK === 'object' && ANLATIM_EK ? ANLATIM_EK[k.id] : null;
  if (ek && ek.length) {
    const b = bolumler.length; bolumler.push('Ayrıntılı anlatım'); bolumTur.push(turler);
    for (let i = 0; i < ek.length; i += 4) sahneler.push(bilgiKartlarEk(b, 'Ayrıntılı anlatım', ek.slice(i, i + 4)));
    /* ek girdisi [anlatım, kutu, soru, doğru, [yanlışlar]] ise, o girdide anlatılan bilgiyi yoklayan bölüm sorusu olur */
    const eks = [];
    ek.forEach(function (e, i) { if (Array.isArray(e) && e.length >= 5 && e[2] && e[3] && e[4] && e[4].length >= 2) eks.push({ i: i, s: e[2], d: e[3], y: e[4], a: e[1] || e[0] }); });
    if (eks.length) bolumSoru[b] = { ek: eks };
  }
  /* bilgi turu: olgular sayfa sayfa, her 3 sayfada bir bölüm sonu sorusu */
  const olgular = env.olgular.map(function (o) { return o.w; });
  if (olgular.length) {
    const sayfa = []; for (let i = 0; i < olgular.length; i += BIL_SAYFA) sayfa.push(olgular.slice(i, i + BIL_SAYFA));
    const nB = Math.ceil(sayfa.length / BIL_BOLUM_SAYFA);
    for (let j = 0; j < nB; j++) {
      const b = bolumler.length, ps = sayfa.slice(j * BIL_BOLUM_SAYFA, (j + 1) * BIL_BOLUM_SAYFA), tum = [].concat.apply([], ps);
      bolumler.push('Bilgi turu' + (nB > 1 ? ' ' + (j + 1) + '/' + nB : '')); bolumTur.push(turler);
      const w = {}; tum.forEach(function (x) { w[x] = 1; }); bolumSoru[b] = { whys: w };
      ps.forEach(function (p, i) { sahneler.push(bilgiKartlar(b, 'Bilgi turu' + (nB > 1 ? ' (' + (j + 1) + '/' + nB + ')' : ''), p)); });
    }
  }
  /* birlikte çözelim: beceri türlerinden örnek sorular */
  const ornekler = [];
  turler.forEach(function (t) { const x = env.tur[t]; if (x && x.beceri && x.ornek.length && ornekler.length < 4) ornekler.push(x.ornek[0]); });
  if (ornekler.length) {
    const b = bolumler.length; bolumler.push('Birlikte çözelim'); bolumTur.push(turler);
    ornekler.forEach(function (q) { sahneler.push(ornekKartlar(b, 'Birlikte çözelim', q)); });
  }
  /* özet ve sıradaki konu */
  const bOz = bolumler.length; bolumler.push('Özet ve sıradaki konu'); bolumTur.push(turler);
  sahneler.push(konuOzet(k, bOz, orj));
  k.bolumler = bolumler; k.bolumTur = bolumTur; k.sahneler = sahneler; k.bolumSoru = bolumSoru; k.orjBolum = orj.length + 1; delete k.__ogr;
  const ozel = k.__ozelSoru ? k.soru : null;                        /* elle yazılmış bölüm soruları (özgün bölüm numaralarıyla) */
  k.soru = function (b) {
    if (ozel && b >= 1 && b <= orj.length) {
      let q0 = null;
      for (let i = 0; i < 40; i++) { const q = ozel.call(k, b - 1); if (!q0) q0 = q; if (bilgiTamam(q, k)) return q; }
      return q0;
    }
    const bs = k.bolumSoru[b];
    if (bs && bs.ek) {
      const kay = bs.ek[Math.floor(Math.random() * bs.ek.length)], sec = [kay.d].concat(kay.y.slice(0, 3));
      for (let i = sec.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = sec[i]; sec[i] = sec[j]; sec[j] = t; }
      return { q: kay.s, opts: sec, ans: sec.indexOf(kay.d), why: kay.a, gk: 'ek:' + k.id + ':' + kay.i };
    }
    if (bs && bs.whys) {
      const q = bilgiSoruUret(k, bs.whys);
      if (q) return q;
    }
    const l = (k.bolumTur && k.bolumTur[b]) || turler, og = ogretilen(k);
    return soruSec(l, [og.b[b] || '', og.hep], 12, k);
  };
  return k;
}
function bilgiKartlarEk(b, baslik, ogeler) {
  return { b: b, kur: function (S) {
    return sKart(b, baslik, ogeler.map(function (o) { const t = Array.isArray(o) ? o : [o, o]; return [t[0], bilgiKisalt(t[1] || t[0], 130), t[0]]; })).kur(S);
  } };
}
const ANLATIM_EK = {};            /* konu kimliği → [anlatım cümlesi | [anlatım, kutu yazısı], ...] (icerik/zz_anlatim*.js dosyalarında doldurulur) */
/* DERSLER.push ile elle kaydedilmiş konular da çerçeveye alınır (özgün bölüm soruları korunur) */
function cerceveIsaretle(k) {
  if (!k || k.__cerceve || k.sinav || k.ozet === false) return;
  if (k.sahneler && k.sahneler.length && k.bolumler && k.turler && k.turler.length) { k.__cerceve = true; if (k.soru) k.__ozelSoru = true; }
}
function konu(k) {
  /* her konuya, açılışta çerçeve sahneleri (hatırlayalım, bilgi turu, birlikte çözelim, özet) eklenir */
  if (k.ozet !== false && k.sahneler && k.sahneler.length && k.bolumler && k.turler && k.turler.length) k.__cerceve = true;
  /* etkinliği verilmemiş konular için: konunun kendi soru türlerinden 3 soruluk alıştırma (yalnız anlatılan bilgiden) */
  if (!k.dene && k.turler && k.turler.length) {
    k.dene = DeneSecim(function (r) {
      const out = [], gor = {}; let guard = 0;
      while (out.length < 3 && guard++ < 600) {
        const t = k.turler[r.int(0, k.turler.length - 1)];
        let q = null;
        try { q = soruUret(t, r.int(1, 2000000000)); } catch (e) { q = null; }
        if (!q || !q.opts || !q.opts.length) continue;
        const key = q.q + '|' + (q.gk || '');
        if (gor[key]) continue;
        if (!bilgiTamam(q, k)) continue;
        gor[key] = 1;
        out.push({ yonerge: 'Doğru seçeneği bul.', soru: q.q, secenekler: q.opts, dogru: q.ans,
          uzun: q.uzun, ipucu: q.why || 'Tekrar düşün ve başka bir seçeneği dene.', tebrik: ['Doğru!', 'Harika!', 'Çok iyi!'][out.length] });
      }
      return out.length ? out : [{ yonerge: 'Doğru seçeneği bul.', soru: 'Bu bölümü dikkatle izledin mi?', secenekler: ['Evet', 'Hayır'], dogru: 0, tebrik: 'Harika!' }];
    });
  }
  if (!k.soru) k.soru = function (b) {
    const l = (k.bolumTur && k.bolumTur[b]) || k.turler, og = ogretilen(k);
    return soruSec(l, [og.b[b] || '', og.hep], 12, k);
  };
  else k.__ozelSoru = true;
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
/* Konuya özgü bilgi bankası: bankaEkle(konuId, kazanım, [[soru, doğru, [yanlışlar], açıklama], ...], tutulacakTürler?)
   Açıklama, konunun öğrettiği bilgidir: "Bilgi turu" sahnesinde okunur ve sorunun gerekçesi olarak gösterilir.
   Böylece banka soruları tanım gereği anlatılmış bilgiye dayanır. Soru türü konuya özgüdür ('bk_' + konu). */
const BILGI_BANKA = {}, BANKA_SIRA = {};
function bankaEkle(id, cikti, liste, tut) {
  const tur = 'bk_' + id;
  soruListe(tur, cikti, liste);
  BANKA_SIRA[tur] = liste.map(function (x) { return bilgiAnahtar(x[3]); });
  BILGI_BANKA[id] = { tur: tur, tut: tut || null };
}
function bankaUygula(k) {
  const b = k && BILGI_BANKA[k.id];
  if (!b || k.__banka) return k;
  k.__banka = true;
  const sade = function (l) { return (l || []).filter(function (t) { return !b.tut || b.tut.indexOf(t) >= 0; }); };
  k.turler = [b.tur].concat(sade(k.turler));
  if (k.bolumTur) k.bolumTur = k.bolumTur.map(function (l) { return [b.tur].concat(sade(l)); });
  return k;
}
function bankaHepsi() { DERSLER.forEach(bankaUygula); }
/* Sayı cevaplı soru: dogru sayı, yakin çeldiriciler; alt ve üst sınır dışındakiler atılır */
function sayiSecenek(r, dogru, adaylar, alt, ust) {
  const gor = {}, out = []; gor[dogru] = 1; alt = alt === undefined ? 0 : alt; ust = ust === undefined ? 100000 : ust;
  adaylar.forEach(function (c) { if (c >= alt && c <= ust && !gor[c] && out.length < 3 && c === Math.round(c * 100) / 100) { gor[c] = 1; out.push(c); } });
  let k = 1, g = 0; while (out.length < 3 && g++ < 200) { const c = dogru + (g % 2 ? k : -k) * (dogru > 200 ? 10 : 1); if (g % 2 === 0) k++; if (c >= alt && c <= ust && !gor[c]) { gor[c] = 1; out.push(c); } }
  const hepsi = r.shuffle([dogru].concat(out)); return { opts: hepsi.map(String), ans: hepsi.indexOf(dogru) };
}
