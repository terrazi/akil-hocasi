/* Gürcüce alfabe bölümü: 'Harf ve Ses' dersleri, bütün alfabe (yazılış + örnekler), Sözcük Yaz ve Duy ve Diz.
   AlfabeBolumu(kok, { dersler:[{unite, ders}], V, oyunSozcuk:[{s,t,r}], kayit:{al:i=>puan, koy:(i,puan)=>}, oyunsuz }) */
function AlfabeBolumu(kok, A) {
  const V = A.V, ANA = 'alfabe_ka'; let acik = null, gecen = {}; if (A.kayit) A.dersler.forEach(function (d, i) { const p = A.kayit.al(i); if (p) gecen[i] = p; }); else gecen = Depo.al(ANA) || {};
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function kapat() { if (acik && acik.kapat) acik.kapat(); acik = null; Ses.dur(); kok.textContent = ''; kok.className = ''; window.scrollTo(0, 0); }
  function menu() {
    kapat(); const k = h('div', { class: 'alf' }, kok); h('h1', {}, k, 'Gürcü alfabesi'); const n = A.dersler.filter(function (d, i) { return gecen[i]; }).length; h('p', {}, k, n ? A.dersler.length + ' dersin ' + n + ' tanesini geçtin.' : '33 harf, ' + A.dersler.length + ' ders. Her harfi dinle, yazılışını izle, kendin yaz.');
    const kt = h('div', { class: 'kart' }, k), ky = function (sm, ad, acikla, is, f) { const b = h('button', { 'data-is': is }, kt); simgeli(h('b', {}, b), sm, ad); h('span', {}, b, acikla); b.onclick = f; };
    ky('hepsi', 'Bütün alfabe', '33 harfin yazılışı, sesi ve örnekleri', 'alfabe', function () { ekran(function (y) { h('h1', {}, y, 'Bütün alfabe'); return HarfYaz(h('div', {}, y), { harf: V.harf, harfSes: V.harfSes, ornek: V.ornek, resim: V.resim, sozSes: V.sozSes }); }); });
    if (!A.oyunsuz) ky('kalem', 'Sözcük Yaz', 'Harflerin üzerinden geçerek sözcüğü yaz', 'sozcukyaz', function () { ekran(function (y) { return SozcukYaz(h('div', {}, y), { dil: 'ka', harf: V.harf, sozcuk: A.oyunSozcuk, harfSes: V.harfSes, sozSes: V.sozSes }); }); });
    if (!A.oyunsuz) ky('ses', 'Duy ve Diz', 'Duyduğun sözcüğün harflerini sürükle', 'duydiz', function () { ekran(function (y) { return DuyDiz(h('div', {}, y), { dil: 'ka', sozcuk: A.oyunSozcuk, harfSes: V.harfSes, sozSes: V.sozSes }); }); });
    h('h2', {}, k, 'Dersler'); const dl = h('div', { class: 'dl' }, k);
    A.dersler.forEach(function (d, i) { const b = h('button', { class: gecen[i] ? 'ok' : '', 'data-ders': i }, dl), H = d.ders.izle.filter(function (s) { return s.t === 'harf'; }).map(function (s) { return s.h; }); h('i', {}, b, gecen[i] ? '✓' : i + 1); const s = h('span', {}, b); h('b', { lang: 'ka' }, s, H.join(' ')); h('small', {}, s, 'Ünite ' + d.unite + (gecen[i] ? ' · ' + gecen[i] + ' / 5 doğru' : ' · ' + H.length + ' harf')); b.onclick = function () { ders(i); }; });
  }
  function ekran(f) { kapat(); const k = h('div', { class: 'alf' }, kok), g = simgeli(h('button', { class: 'don', 'data-is': 'don' }, k), 'geri', 'Alfabe bölümü'); g.onclick = menu; acik = f(k); }
  function ders(i) {
    kapat(); const d = A.dersler[i]; acik = Ders(h('div', {}, kok), d.ders, V, { ust: 'Gürcü alfabesi · Ünite ' + d.unite, cik: menu, sonuc: function (g, p) { if (g && p > (gecen[i] || 0)) { gecen[i] = p; if (A.kayit) A.kayit.koy(i, p); else Depo.yaz(ANA, gecen); } }, bitti: menu });
  }
  menu(); return { menu: menu, ders: ders, kapat: kapat, geri: function () { if (!acik) return false; menu(); return true; }, get acik() { return acik; } };
}
