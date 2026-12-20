/* ===== Türkçe dersleri için ortak araçlar: okuma metni kutusu, cümle sahneleri, sözcük çifti soruları =====
   Yazı içinde *yıldızlar* arasına alınan sözcükler vurgulu (renkli ve kalın) gösterilir. Sesli okumada yıldızlar söylenmez. */
const TR_VURGU = '#C2255C';
function trDuz(t) { return String(t).replace(/\*/g, ''); }
/* metni sözcüklere ayırır: [{s: [{t, v}], uz}] — her sözcük bir ya da birkaç parçadan oluşur (v: vurgulu). Yıldız sözcüğün içinde de olabilir: *B*ugün */
function trParca(metin) {
  const out = []; let v = false;
  String(metin).split(/\s+/).filter(Boolean).forEach(function (w) {
    const seg = []; let c = '';
    for (let i = 0; i < w.length; i++) { const h = w.charAt(i); if (h === '*') { if (c) seg.push({ t: c, v: v }); c = ''; v = !v; } else c += h; }
    if (c) seg.push({ t: c, v: v });
    if (seg.length) out.push({ s: seg, uz: seg.reduce(function (a, x) { return a + x.t.length; }, 0) });
  });
  return out;
}
/* sözcükleri en çok `harf` karakterlik satırlara böler */
function trSar(metin, harf) {
  const satirlar = []; let s = [], uz = 0;
  trParca(metin).forEach(function (p) { if (uz + p.uz + 1 > harf + 1 && s.length) { satirlar.push(s); s = []; uz = 0; } s.push(p); uz += p.uz + 1; });
  if (s.length) satirlar.push(s); return satirlar;
}
function trSatirUz(s) { return s.reduce(function (a, p) { return a + p.uz + 1; }, 0); }
function trSatirHtml(s) { let h = ''; s.forEach(function (p, i) { if (i) h += ' '; p.s.forEach(function (x) { h += x.v ? '<tspan fill="' + TR_VURGU + '" font-weight="900">' + esc(x.t) + '</tspan>' : esc(x.t); }); }); return h; }
/* Okuma metni kutusu (soruların üstünde gösterilir). Paragraflar \n ile ayrılır. */
function okumaSvg(metin, baslik) {
  const W = 420, boy = 16.5, ara = 23, l = []; String(metin).split('\n').forEach(function (p, i) { if (i) l.push(null); trSar(p, 47).forEach(function (s) { l.push(s); }); });
  let y = baslik ? 50 : 26, h = '';
  l.forEach(function (s) { if (!s) { y += 8; return; } h += '<text x="18" y="' + y + '" font-size="' + boy + '" fill="#22305A" style="font-family:var(--f-body);font-weight:700">' + trSatirHtml(s) + '</text>'; y += ara; });
  const H = y - ara + 20;
  return '<svg class="okuma" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Okuma metni"><rect x="1.5" y="1.5" width="' + (W - 3) + '" height="' + (H - 3) + '" rx="14" fill="#FFFDF4" stroke="#E2C98A" stroke-width="2.5"/>' +
    (baslik ? '<text x="' + W / 2 + '" y="27" font-size="18" fill="#8A5A00" text-anchor="middle">' + esc(baslik) + '</text>' : '') + h + '</svg>';
}
/* Aynı metnin HTML hâli: test ve etkinlik ekranlarında kullanılır (ekrana göre kendiliğinden satırlanır, yazı her cihazda okunaklı kalır) */
function okumaHtml(metin, baslik) {
  return '<div class="okuma-kutu">' + (baslik ? '<b class="bas">' + esc(baslik) + '</b>' : '') + '<p>' + esc(metin).replace(/\*([^*]+)\*/g, '<b class="vurgu">$1</b>').replace(/\n/g, '<br>') + '</p></div>';
}
/* soruya okuma metni ekler: sahnede (bölüm sorusu) SVG, test ve etkinlikte HTML gösterilir */
function okumaEkle(q, metin, baslik) { q.svg = okumaSvg(metin, baslik); q.metin = metin; if (baslik) q.metinBaslik = baslik; return q; }
/* sahne içinde sola dayalı, vurgulu satır çizer */
function trSatirCiz(n, x, y, s, boy, renk) {
  const t = svgEl('text', { x: x, y: y, 'font-size': boy, fill: renk || '#22305A', 'text-anchor': 'start', style: 'font-family:var(--f-body);font-weight:800' }, n);
  s.forEach(function (p, i) { if (i) t.appendChild(document.createTextNode(' ')); p.s.forEach(function (x) { if (x.v) svgEl('tspan', { fill: TR_VURGU, 'font-weight': 900 }, t, x.t); else t.appendChild(document.createTextNode(x.t)); }); });
  return t;
}
/* Metin sahnesi: kâğıt üzerinde cümle cümle beliren okuma metni. cumleler: [[yazı, say?, alt?], ...] (say verilmezse yazının kendisi okunur) */
function sMetin(b, baslik, cumleler, serit, giris) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), harf = 62, bloklar = cumleler.map(function (c) { return trSar(c[0], harf); }), toplam = bloklar.reduce(function (a, x) { return a + x.length; }, 0) + (bloklar.length - 1) * 0.35;
    const alan = (serit ? 208 : 262), ara = Math.min(27, alan / toplam), boy = Math.min(19, ara * 0.74), kagit = S.e(0, 0, function (n) { svgEl('rect', { x: 26, y: 64, width: 588, height: alan + 22, rx: 16, fill: '#FFFDF4', stroke: '#E2C98A', 'stroke-width': 2.5 }, n); });
    let y = 64 + 11 + (alan - toplam * ara) / 2 + ara * 0.72;
    const el = bloklar.map(function (bl) { const y0 = y; y += bl.length * ara + ara * 0.35; return S.e(44, y0, function (n) { bl.forEach(function (s, k) { trSatirCiz(n, 0, k * ara, s, boy); }); }); });
    if (giris) S.adim(giris[0], giris[1] || giris[0], function () { gir(bs); gir(kagit, 500, 300); });
    cumleler.forEach(function (c, i) { S.adim(c[1] || trDuz(c[0]), c[2] || c[1] || trDuz(c[0]), function () { if (!giris && i === 0) { gir(bs); gir(kagit, 400, 0); } gir(el[i], 500, !giris && i === 0 ? 500 : 0); }); });
    seritAdimi(S, serit);
  } };
}
/* Örnek sahnesi: renkli kutularda örnek cümleler, altlarında küçük açıklama. ornekler: [[say, 'örnek *vurgu*' | null, açıklama?, alt?], ...] */
function sOrnek(b, baslik, ornekler, serit) {
  return { b: b, kur: function (S) {
    const bs = sBaslik(S, baslik), d = ornekler.filter(function (o) { return o[1]; }), n = d.length, alan = (serit ? 300 : 330) - 70, ara = Math.min(72, alan / n), y0 = 70 + (alan - ara * n) / 2 + ara / 2;
    let i = 0, ilk = true;
    ornekler.forEach(function (o) {
      let e = null;
      if (o[1]) {
        const y = y0 + i * ara, renk = RENK[RENK_SIRA[i % RENK_SIRA.length]], notVar = !!o[2], hk = Math.min(ara - 8, notVar ? 62 : 48), sat = trSar(o[1], 200)[0], uz = trSatirUz(sat), boy = Math.min(notVar ? 19 : 21, 560 / (uz * 0.56));
        e = S.e(320, y, function (g) {
          svgEl('rect', { x: -292, y: -hk / 2, width: 584, height: hk, rx: 14, fill: renk[0], stroke: renk[1], 'stroke-width': 2.5 }, g);
          trSatirCiz(g, -276, (notVar ? -hk * 0.1 : boy * 0.35), sat, boy);
          if (notVar) metinCizSol(g, -276, hk * 0.33, o[2], Math.min(14.5, 560 / (String(o[2]).length * 0.52)), renk[1]);
        }); i++;
      }
      const bas = ilk; ilk = false;
      S.adim(o[0], o[3] || o[0], function () { if (bas) gir(bs); if (e) gir(e); });
    });
    seritAdimi(S, serit);
  } };
}
function metinCizSol(n, x, y, t, boy, renk) { return svgEl('text', { x: x, y: y, 'font-size': boy, fill: renk || '#5B6C93', 'text-anchor': 'start', style: 'font-family:var(--f-body);font-weight:800' }, n, t); }

/* ---------- soru yardımcıları ---------- */
function trBuyuk(s) { return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); }
/* listeden doğruyla çakışmayan n çeldirici seçer (dislananlar: doğru cevapla aynı anlama gelebilecekler) */
function trCeldirici(r, havuz, dislanan, n) { const d = {}; dislanan.forEach(function (x) { d[x] = 1; }); return r.shuffle(havuz.filter(function (x) { return !d[x]; })).slice(0, n || 3); }
/* Okuma metni sorusu: metinler [{id, baslik, metin, sorular: [[soru, doğru, [yanlışlar], açıklama], ...]}] */
function soruOkuma(ad, cikti, metinler, secici) {
  const uygun = metinler.filter(function (m) { return !secici || m.sorular.some(secici); });
  turEkle(ad, cikti, function (r) {
    const m = r.pick(uygun), l = secici ? m.sorular.filter(secici) : m.sorular, x = r.pick(l), s = secenekKur(r, x[1], x[2]);
    return okumaEkle({ q: x[0], gk: m.id + '|' + x[0], opts: s.opts, ans: s.ans, why: x[3], uzun: true, okuma: m.id }, m.metin, m.baslik);
  });
}
/* Cümle sorusu: kutuda bir cümle (ya da kısa metin), altında soru. liste: [[cümle, soru, doğru, [yanlışlar], açıklama], ...] */
function soruCumle(ad, cikti, liste) {
  turEkle(ad, cikti, function (r) { const x = r.pick(liste), s = secenekKur(r, x[2], x[3]); return okumaEkle({ q: x[1], gk: x[0], opts: s.opts, ans: s.ans, why: x[4] }, x[0]); });
}

/* ---------- etkinlik yardımcıları ---------- */
/* Soru türlerinden "Sen dene" etkinliği: her tur bir soru türünden üretilir. yonergeler: tur tur yönerge (eksikse ilki) */
function deneSoru(turler, yonergeler) {
  return DeneSecim(function (r) {
    return turler.map(function (t, i) { const q = TURLER[t](Rast(r.int(1, 999999))); return { yonerge: yonergeler[i] || yonergeler[0], gorsel: q.metin ? okumaHtml(q.metin, q.metinBaslik) : q.svg, soru: q.q, secenekler: q.opts, dogru: q.ans, uzun: q.uzun, ipucu: 'Bir daha düşün; soruyu ve seçenekleri yeniden oku.', tebrik: 'Doğru! ' + q.why }; });
  });
}
/* Türk alfabesine göre sıralama */
const TR_ALFABE = 'abcçdefgğhıijklmnoöprsştuüvyz';
function trKarsilastir(a, b) {
  a = a.toLocaleLowerCase('tr'); b = b.toLocaleLowerCase('tr');
  for (let i = 0; i < Math.min(a.length, b.length); i++) { const x = TR_ALFABE.indexOf(a.charAt(i)), y = TR_ALFABE.indexOf(b.charAt(i)); if (x !== y) return x - y; }
  return a.length - b.length;
}
/* soruDY ile aynı, ama her doğru / yanlış ifade ayrı soru sayılsın diye gk verir */
function soruDogruYanlis(ad, cikti, konuAdi, dogrular, yanlislar) {
  turEkle(ad, cikti, function (r) {
    if (r() < 0.55) { const d = r.pick(dogrular), s = secenekKur(r, d, yanlislar.map(function (y) { return y[0]; })); return { q: konuAdi + ' ile ilgili aşağıdakilerden hangisi doğrudur?', gk: 'd|' + d, opts: s.opts, ans: s.ans, why: d, uzun: true }; }
    const y = r.pick(yanlislar), s = secenekKur(r, y[0], dogrular); return { q: konuAdi + ' ile ilgili aşağıdakilerden hangisi yanlıştır?', gk: 'y|' + y[0], opts: s.opts, ans: s.ans, why: 'Yanlış olan: \u201C' + y[0].replace(/"([^"]*)"/g, '\u2018$1\u2019') + '\u201D Doğrusu: ' + String(y[1]).replace(/^Doğrusu:?\s*/i, ''), uzun: true };
  });
}
/* Hazır soru listesi (soruListe gibi), isteğe bağlı kutulu metinle: [[soru, doğru, [yanlışlar], açıklama, kutuMetni?], ...] */
function soruTr(ad, cikti, liste) {
  turEkle(ad, cikti, function (r) { const x = r.pick(liste), s = secenekKur(r, x[1], x[2]), q = { q: x[0], opts: s.opts, ans: s.ans, why: x[3] }; if (x[4]) { okumaEkle(q, x[4]); q.gk = x[4]; } return q; });
}
