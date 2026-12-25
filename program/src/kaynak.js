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
  /* seçilen okuyucu ses: { ad, v: o seste kaydı bulunan karmaların ilk 10 harfi }. Kaydı olmayan parça ana sesten okunur */
  let sec = null;
  function yol(h, ad) { return ad ? G.ses[ad + ':' + h] || (G.yalniz ? null : 'ses/' + ad + '/' + h.slice(0, 2) + '/' + h + '.mp3') : G.ses[h] || (G.yalniz ? null : 'ses/' + h.slice(0, 2) + '/' + h + '.mp3'); }
  return {
    sesSec: function (ad, metin) { if (!ad) { sec = null; return; } const v = new Set(); metin = metin || ''; for (let i = 0; i < metin.length; i += 10) v.add(metin.slice(i, i + 10)); sec = { ad: ad, v: v }; }, sesYolu: yol, get sesAdi() { return sec && sec.ad; },
    veri: veri, var_: function (ad) { return ad in hazir; }, gom: G,
    resim: function (ad) { return G.resim[ad] || 'resim/' + ad + '.webp'; },
    resimVar: function (ad) { return !G.yalniz || ad in G.resim; },
    ses: function (h) { return !h ? null : sec && sec.v.has(h.slice(0, 10)) ? yol(h, sec.ad) || yol(h) : yol(h); }
  };
})();
