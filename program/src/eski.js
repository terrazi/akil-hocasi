/* Güncellenmemiş Android tarayıcısı (2020 öncesi) esnek kutularda "gap" bilmez: simge yazıya, düğme düğmeye yapışır.
   Yalnız orada çalışır: aralığı, ekrana gelen her esnek kutunun çocuklarına boşluk olarak verir. */
(function () {
  function var_mi() { const k = document.createElement('div'); k.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; k.appendChild(document.createElement('i')); k.appendChild(document.createElement('i')); document.documentElement.appendChild(k); const v = k.scrollHeight === 1; k.remove(); return v; }
  if (!window.DIL_GAPSIZ && var_mi()) return;
  document.documentElement.classList.add('eski');
  const px = function (v) { return parseFloat(v) || 0; }, son = function (k) { for (let n = k.nextSibling; n; n = n.nextSibling) if (n.nodeType === 1 || n.nodeType === 3 && n.nodeValue.trim()) return false; return true; };
  function kutu(e) {
    if (!e.__g) { const c = getComputedStyle(e); if (c.display.indexOf('flex') < 0) return; e.__g = [px(c.columnGap), px(c.rowGap), c.flexDirection.indexOf('column') === 0, c.flexWrap !== 'nowrap']; if (e.__g[0] || e.__g[1]) e.style.gap = '0px'; }
    const g = e.__g; if (!g[0] && !g[1]) return;
    for (let k = e.firstElementChild; k; k = k.nextElementSibling) {
      if (!k.__m) { const s = getComputedStyle(k); if (s.position === 'absolute' || s.position === 'fixed') continue; k.__m = [px(s.marginRight), px(s.marginBottom)]; if (k.__m[0] > 60) k.__m[0] = 0; }
      const u = son(k); if (!g[2]) k.style.marginRight = k.__m[0] + (u ? 0 : g[0]) + 'px'; if (g[2] ? !u : g[3]) k.style.marginBottom = k.__m[1] + g[1] + 'px'; else if (g[2]) k.style.marginBottom = k.__m[1] + 'px';
    }
  }
  new MutationObserver(function (L) { const D = new Set(); L.forEach(function (m) { if (m.target.nodeType === 1) D.add(m.target); m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; D.add(n); n.querySelectorAll('*').forEach(function (x) { D.add(x); }); }); }); D.forEach(function (e) { if (e.isConnected && !e.closest('svg')) kutu(e); }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
