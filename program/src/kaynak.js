/* Veri, resim ve ses kaynağı. Program internetsiz ve doğrudan dosyadan (file://) açıldığında da çalışsın diye veriler
   fetch ile değil, veri/<ad>.js dosyalarındaki VERI('ad', …) çağrısıyla yüklenir. Önizlemede hepsi sayfaya gömülüdür. */
const Kaynak = (function () {
  const hazir = {}, bekleyen = {}, G = { resim: {}, ses: {} };
  window.VERI = function (ad, v) { hazir[ad] = v; };
  function veri(ad) {
    if (ad in hazir) return Promise.resolve(hazir[ad]); if (bekleyen[ad]) return bekleyen[ad];
    return bekleyen[ad] = new Promise(function (tamam, hata) {
      const s = document.createElement('script'), son = function () { s.remove(); delete bekleyen[ad]; if (ad in hazir) tamam(hazir[ad]); else hata(new Error(ad)); };
      s.src = 'veri/' + ad + '.js'; s.onload = s.onerror = son; document.head.append(s);
    });
  }
  return {
    veri: veri, var_: function (ad) { return ad in hazir; }, gom: G,
    resim: function (ad) { return G.resim[ad] || 'resim/' + ad + '.webp'; },
    resimVar: function (ad) { return !G.yalniz || ad in G.resim; },
    ses: function (h) { return h ? G.ses[h] || (G.yalniz ? null : 'ses/' + h.slice(0, 2) + '/' + h + '.mp3') : null; }
  };
})();
