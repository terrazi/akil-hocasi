/* Rozetler (görseller kullanıcının: rozet/duzey-a1…c2 ve dokuz başarı rozeti). Her dilin rozetleri ayrıdır ve var olan kayıtlardan hesaplanır; Depo 'rozet_<dil>' yalnız bildirilmiş olanların listesidir.
   Rozet.hesap(D, al) → [{ k, r, ad, ack, v, n }]  al(ad) → o dilin kaydı ('ders', 'sure', 'tekrar', 'diy', 'oku', 'oyun_…') · kazanıldı: v >= n */
const Rozet = (function () {
  const h = OY.h, DUZEY = { a1: 'Başlangıç', a2: 'Temel', b1: 'Orta', b2: 'Orta üstü', c1: 'İleri', c2: 'Ustalık' };
  /* en az bir dakika çalışılan art arda günlerin en uzunu */
  function ustuste(S) { const G = Object.keys(S).filter(function (g) { return S[g] >= 60; }).map(Number).sort(function (a, b) { return a - b; }); let en = 0, n = 0; G.forEach(function (g, i) { n = i && g === G[i - 1] + 1 ? n + 1 : 1; en = Math.max(en, n); }); return en; }
  function hesap(D, al, oyunlar) {
    const P = al('ders') || {}, say = function (o) { return Object.keys(o || {}).length; }, L = []; let ders = 0, kon = 0, harf = 0, harfN = 0, tam = 0;
    Object.keys(D).forEach(function (k) {
      D[k].u.forEach(function (u) { u.d.forEach(function (d) { const g = P[k + '_' + u.n + '_' + d.no]; if (g) { ders++; if (d.alan === 'Konuşma') kon++; } if (d.h) { harfN++; if (g) harf++; } }); if (P[k + '_' + u.n] >= u.s) tam = 1; });
      (D[k].ara || []).concat(D[k].bitirme || []).forEach(function (u) { if (P[k + '_' + u.n] >= u.s) tam = 1; });
    });
    const R = (al('tekrar') || {}).k || {}, soz = Object.keys(R).filter(function (w) { return R[w][0] > 0; }).length, oyun = oyunlar.filter(function (i) { const k = al(i) || {}; return i === 'duydiz' ? [0, 1, 2, 3, 4].some(function (d) { return +k[d] > 0; }) : k.toplam > 0; }).length;
    const ek = function (k, ad, ack, v, n) { L.push({ k: k, r: 'rozet/' + k, ad: ad, ack: ack, v: Math.min(v, n), n: n }); };
    Object.keys(DUZEY).forEach(function (z) { if (D[z] && D[z].bitirme) ek('duzey-' + z, z.toUpperCase() + ' · ' + DUZEY[z], z.toUpperCase() + ' bitirme sınavını geç.', P[z + '_bitirme'] ? 1 : 0, 1); });
    ek('ilkders', 'İlk ders', 'Bir ders bitir.', ders, 1); ek('yedigun', 'Yedi gün üst üste', 'Yedi gün art arda çalış.', ustuste(al('sure') || {}), 7); ek('yuzsozcuk', 'Yüz sözcük', 'Tekrar bölümünde 100 sözcük çalış.', soz, 100);
    if (harfN) ek('alfabe', 'Alfabe tamam', 'Bütün harf derslerini bitir.', harf, harfN); ek('kusursuz', 'Kusursuz sınav', 'Bir ünite testinde ya da sınavda hiç yanlış yapma.', tam, 1);
    ek('kulak', 'İyi kulak', '20 diyalog dinle.', say(al('diy')), 20); ek('soz', 'Söz ustası', '15 konuşma dersi bitir.', kon, 15); ek('kitap', 'Kitap dostu', '15 metin oku.', say(al('oku')), 15); ek('oyun', 'Oyun şampiyonu', '10 ayrı oyunda puan topla.', oyun, 10);
    return L;
  }
  const var_ = function (x) { return x.v >= x.n; };
  /* rozet sayfası */
  function sayfa(kok, L, resim) {
    const n = L.filter(var_).length; h('p', { class: 'ack' }, kok, n ? L.length + ' rozetten ' + n + ' tanesini kazandın.' : 'Henüz rozetin yok. İlk dersini bitir, ilk rozetini al.');
    [['Düzey rozetleri', /^duzey/], ['Başarı rozetleri', /^(?!duzey)/]].forEach(function (g) {
      h('h2', { class: 'dzad' }, kok, g[0]); const u = h('ul', { class: 'rozl' }, kok);
      L.filter(function (x) { return g[1].test(x.k); }).forEach(function (x) { const l = h('li', { class: var_(x) ? 'ok' : null, 'data-roz': x.k }, u); resim(l, x.r); h('b', {}, l, x.ad); h('small', {}, l, x.ack); if (var_(x)) h('em', {}, l, 'Kazandın'); else if (x.n > 1) { const c = h('span', { class: 'rozc' }, l), b = h('span', { class: 'cubuk' }, c); h('i', {}, b).style.transform = 'scaleX(' + x.v / x.n + ')'; h('span', {}, c, x.v + ' / ' + x.n); } });
    });
  }
  /* yeni kazanılanları bir kez bildirir; dönen: yeni sayısı */
  function bak(dil, L, resim, git) {
    const A = 'rozet_' + dil, B = Depo.al(A) || [], Y = L.filter(function (x) { return var_(x) && B.indexOf(x.k) < 0; }); if (!Y.length) return 0; Depo.yaz(A, B.concat(Y.map(function (x) { return x.k; })));
    kapat(); const t = h('div', { class: 'uyg rozb', role: 'status' }, document.body), b = h('button', { 'data-is': 'rozetgor' }, t); resim(b, Y[Y.length - 1].r).loading = 'eager'; const s = h('span', {}, b); h('small', {}, s, Y.length > 1 ? Y.length + ' yeni rozet kazandın!' : 'Yeni rozet kazandın!'); h('b', {}, s, Y.map(function (x) { return x.ad; }).slice(0, 3).join(', ') + (Y.length > 3 ? ' …' : ''));
    b.onclick = function () { kapat(); git(); }; const x = simgeli(h('button', { class: 'rozk', 'data-is': 'rozetkapat', 'aria-label': 'Kapat' }, t), 'kapat'); x.onclick = kapat; zam = setTimeout(kapat, 9000); return Y.length;
  }
  let zam = 0; function kapat() { clearTimeout(zam); const t = document.querySelector('.rozb'); if (t) t.remove(); }
  return { hesap: hesap, sayfa: sayfa, bak: bak, kapat: kapat, kazanildi: var_ };
})();
