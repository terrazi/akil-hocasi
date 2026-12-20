/* Gerçekçi fotoğraflar: derslerdeki emoji yerine Gemini'de üretilen fotoğraf gösterilir (art/foto/<kod>.webp → FOTO_IKON).
   Metin içeriği (textContent) hiç değişmez; böylece cevap karşılaştırması, sesli okuma ve arama bozulmaz:
   - HTML'de emoji, sıfır punto yapılan bir <span class="fe-t"> içinde kalır; dıştaki <span class="fe"> fotoğrafı arka plan olarak çizer.
   - SVG sahnelerinde yalnız bir emojiden oluşan <text> gizlenir, yanına <image> eklenir.
   Fotoğrafı olmayan emoji olduğu gibi (yazı tipiyle) görünür. */
const FOTO = (function () {
  const ANA = (typeof FOTO_IKON === 'object' && FOTO_IKON) || {};
  const harita = {}, parca = [];
  Object.keys(ANA).forEach(function (k) {
    const s = k.split('-').map(function (h) { return String.fromCodePoint(parseInt(h, 16)); }).join('');
    harita[s] = ANA[k]; parca.push(s);
  });
  parca.sort(function (a, b) { return b.length - a.length; });
  const kac = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  const kalip = parca.map(function (s) {            /* tuş kapağı (1️⃣): rakam + isteğe bağlı FE0F + U+20E3 */
    return /\u20E3$/.test(s) ? kac(s.slice(0, -1)) + '\\uFE0F?\\u20E3' : kac(s);
  });
  const kal = parca.length ? '(?:' + kalip.join('|') + ')\\uFE0F?(?![\\u200D\\u20E3\\u{1F3FB}-\\u{1F3FF}])' : '(?!)';
  const re = new RegExp('(?<!\\u200D)' + kal, 'gu');
  const on = /[\u20E3\u2190-\u2BFF\uD83C-\uD83E]/;
  const yok = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, NOSCRIPT: 1 };
  const NS = 'http://www.w3.org/2000/svg';
  function tek(t) { /* metin tam olarak bir (fotoğraflı) emoji mi? */
    t = t.trim(); if (!t || t.length > 12) return null;
    re.lastIndex = 0; const m = re.exec(t);
    if (!m || m[0].length !== t.length) return null;
    return harita[m[0].replace(/\uFE0F/g, '')] || null;
  }
  function svgIsle(tx) {
    const uri = tek(tx.textContent || '');
    if (tx._fi) { if (tx._fi.parentNode) tx._fi.parentNode.removeChild(tx._fi); tx._fi = null; }
    if (!uri) { if (tx._fg) { tx.removeAttribute('visibility'); tx._fg = false; } return; }
    const boy = parseFloat(tx.getAttribute('font-size')) || parseFloat(getComputedStyle(tx).fontSize) || 24;
    const x = parseFloat(tx.getAttribute('x')) || 0, y = parseFloat(tx.getAttribute('y')) || 0, dy = parseFloat(tx.getAttribute('dy')) || 0;
    const hz = tx.getAttribute('text-anchor') || 'start', b = boy * 1.12;
    const cx = hz === 'middle' ? x : hz === 'end' ? x - b / 2 : x + b / 2, cy = y + dy - boy * 0.36;
    const im = document.createElementNS(NS, 'image');
    im.setAttribute('x', (cx - b / 2).toFixed(2)); im.setAttribute('y', (cy - b / 2).toFixed(2));
    im.setAttribute('width', b.toFixed(2)); im.setAttribute('height', b.toFixed(2));
    im.setAttribute('preserveAspectRatio', 'xMidYMid meet'); im.setAttribute('href', uri);
    const tr = tx.getAttribute('transform'); if (tr) im.setAttribute('transform', tr);
    const op = tx.getAttribute('opacity'); if (op) im.setAttribute('opacity', op);
    im.setAttribute('class', 'foto-im'); im.setAttribute('pointer-events', 'none');
    tx.setAttribute('visibility', 'hidden'); tx._fg = true; tx._fi = im;
    if (tx.parentNode) tx.parentNode.insertBefore(im, tx.nextSibling);
  }
  function htmlIsle(tn) {
    const t = tn.nodeValue; if (!t || !on.test(t)) return;
    const p = tn.parentNode; if (!p || yok[p.nodeName] || (p.classList && (p.classList.contains('fe') || p.classList.contains('fe-t'))) || p.isContentEditable) return;
    re.lastIndex = 0; let m, son = 0, f = null;
    while ((m = re.exec(t))) {
      const uri = harita[m[0].replace(/\uFE0F/g, '')]; if (!uri) continue;
      if (!f) f = document.createDocumentFragment();
      if (m.index > son) f.appendChild(document.createTextNode(t.slice(son, m.index)));
      const sp = document.createElement('span'); sp.className = 'fe'; sp.style.backgroundImage = 'url("' + uri + '")';
      const it = document.createElement('span'); it.className = 'fe-t'; it.textContent = m[0]; sp.appendChild(it);
      f.appendChild(sp); son = re.lastIndex;
    }
    if (!f) return;
    if (son < t.length) f.appendChild(document.createTextNode(t.slice(son)));
    p.replaceChild(f, tn);
  }
  function metin(tn) {
    const p = tn.parentNode; if (!p) return;
    if (p.namespaceURI === NS) { const tx = p.nodeName === 'text' ? p : (p.closest ? p.closest('text') : null); if (tx) svgIsle(tx); return; }
    htmlIsle(tn);
  }
  function tara(n) {
    if (n.nodeType === 3) { metin(n); return; }
    if (n.nodeType !== 1 || yok[n.nodeName]) return;
    if (n.nodeName === 'text' && n.namespaceURI === NS) { svgIsle(n); return; }
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), l = []; let x;
    while ((x = w.nextNode())) l.push(x);
    l.forEach(metin);
  }
  function baslat() {
    if (!parca.length || typeof MutationObserver === 'undefined') return;
    const ob = new MutationObserver(function (liste) {
      for (let i = 0; i < liste.length; i++) {
        const m = liste[i];
        if (m.type === 'characterData') { if (m.target.nodeType === 3) metin(m.target); continue; }
        for (let j = 0; j < m.addedNodes.length; j++) tara(m.addedNodes[j]);
      }
    });
    ob.observe(document.body, { childList: true, subtree: true, characterData: true });
    tara(document.body);
  }
  return { var: parca.length, harita: harita, tek: tek, tara: tara, baslat: baslat };
})();
FOTO.baslat();
