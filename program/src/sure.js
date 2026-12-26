/* Çalışma süresi: yalnız ekran açıkken ve son bir dakika içinde dokunma, tuş ya da dinleme varken sayar. Depo 'sure_<dil>' = { gün: saniye } */
const Sure = (function () {
  const ADIM = 5, BOS = 60000; let dil = null, son = 0, birikti = 0;
  const bugun = function () { const d = new Date(Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  function yaz() { if (!birikti || !dil || !Depo.profil()) { birikti = 0; return; } const A = 'sure_' + dil, o = Depo.al(A) || {}, g = bugun(), G = Object.keys(o); if (G.length > 400) G.sort(function (a, b) { return a - b; }).slice(0, G.length - 400).forEach(function (x) { delete o[x]; }); o[g] = (o[g] || 0) + birikti; birikti = 0; Depo.yaz(A, o); }
  const dokun = function () { son = Date.now(); };
  function tik() { if (document.hidden || !dil || !Depo.profil() || Math.abs(Date.now() - son) > BOS) return; birikti += ADIM; if (birikti >= 15) yaz(); }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (o) { document.addEventListener(o, dokun, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) yaz(); }); window.addEventListener('pagehide', yaz); setInterval(tik, ADIM * 1000);
  /* d: çalışılan dil | null; ekran her değiştiğinde çağrılır */
  return { dil: function (d) { if (d !== dil) { yaz(); dil = d; } dokun(); }, dokun: dokun, yaz: yaz, tik: tik, bugun: bugun };
})();
