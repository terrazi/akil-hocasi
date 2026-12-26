/* Kayıt deposu: profiller ve her profilin ayrı ilerlemesi. localStorage kapalıysa bellekte sürer.
   Depo.al('ders_ka') / Depo.yaz('ders_ka', {...}) seçili profilin kaydıdır; Depo.genel(...) cihazın tamamınındır. */
const Depo = (function () {
  const ON = 'dilprog_', bellek = {};
  function oku(k) { if (k in bellek) return bellek[k]; let v; try { v = JSON.parse(localStorage.getItem(ON + k)); } catch (e) { } if (v == null) v = undefined; return bellek[k] = v; }
  function koy(k, v) { bellek[k] = v; Kabuk.degisti(); try { if (v === undefined) localStorage.removeItem(ON + k); else localStorage.setItem(ON + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  let P = oku('profiller') || { secili: null, liste: [] };
  const sakla = function () { koy('profiller', P); }, bul = function (id) { return P.liste.find(function (p) { return p.id === id; }); };
  const ad = function (id, k) { return 'p' + id + '_' + k; };
  function anahtarlar(id) { const o = {}; Object.keys(bellek).forEach(function (k) { o[k] = 1; }); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(ON) === 0) o[k.slice(ON.length)] = 1; } } catch (e) { } return Object.keys(o).filter(function (k) { return k.indexOf('p' + id + '_') === 0; }); }
  return {
    al: function (k) { return P.secili == null ? oku('misafir_' + k) : oku(ad(P.secili, k)); },
    yaz: function (k, v) { return koy(P.secili == null ? 'misafir_' + k : ad(P.secili, k), v); },
    /* seçili olmayan profilin kaydı (veli paneli, yedek) */
    alP: function (id, k) { return oku(ad(id, k)); },
    hepsi: function (id) { const o = {}, n = ad(id, '').length; anahtarlar(id).forEach(function (k) { const v = oku(k); if (v !== undefined) o[k.slice(n)] = v; }); return JSON.parse(JSON.stringify(o)); },
    hepsiYaz: function (id, V) { anahtarlar(id).forEach(function (k) { koy(k, undefined); }); return Object.keys(V).every(function (k) { return koy(ad(id, k), V[k]); }); },
    genel: function (k, v) { return arguments.length > 1 ? koy('g_' + k, v) : oku('g_' + k); },
    profiller: function () { return P.liste.slice(); },
    profil: function () { return bul(P.secili) || null; },
    ekle: function (p) { const id = P.liste.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; P.liste.push(Object.assign({}, p, { id: id })); P.secili = id; sakla(); return id; },
    degistir: function (id, p) { Object.assign(bul(id), p, { id: id }); sakla(); },
    sec: function (id) { P.secili = bul(id) ? id : null; sakla(); },
    sil: function (id) { anahtarlar(id).forEach(function (k) { koy(k, undefined); }); P.liste = P.liste.filter(function (p) { return p.id !== id; }); if (P.secili === id) P.secili = null; sakla(); }
  };
})();
