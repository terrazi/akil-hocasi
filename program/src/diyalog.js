/* Diyalog ekranı (kalıp kullanıcı onaylı, 23.12): sahne resmi, bütün konuşmayı ya da tek repliği dinleme, rol yapma, sözcüğe dokununca anlam,
   art arda seçilen sözcüklerin birlikte anlamı, Türkçesini göster/gizle, karakterin ses tonu.
   Diyalog(kok, D, V, { dinlendi:()=>, sonraki:()=> })  D: { id, sev, ad, tr, r, k:[[ad, Türkçe]…], c:[[kişi, cümle, Türkçe, karma]…], s:{sözcük:karma}, o:{kalıp:anlam} } */
function Diyalog(kok, D, V, S) {
  const ANA = 'diyton_' + V.dil; let ton = Depo.al(ANA) || {}, trAcik = !!(Depo.al('diytr_' + V.dil)), rol = -1, no = 0, caliyor = false, sec = [];
  kok.classList.add('dy');
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) if (o[k] != null) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  const bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, tem = function (w) { return w.replace(/[.,!?“”";:…]/g, ''); };
  const sol = h('div', { class: 'sahne' }, kok); h('img', { src: V.resim(D.r), alt: '' }, sol); const b = h('div', { class: 'bilgi' }, sol); h('h1', { lang: V.dil }, b, D.ad); h('p', {}, b, D.tr + ' · ' + D.sev + ' · ' + D.k.length + ' kişi');
  const ar = h('div', { class: 'arac' }, b), tum = h('button', { class: 'ana', 'data-is': 'tum' }, ar); simgeli(tum, 'oynat', 'Konuşmayı dinle'); tum.onclick = function () { if (caliyor) dur(); else hepsi(); };
  const r = h('select', { 'aria-label': 'Rol seç', 'data-is': 'rol' }, ar); h('option', { value: -1 }, r, 'Yalnız dinle'); D.k.forEach(function (x, i) { h('option', { value: i }, r, 'Ben ' + x[1] + ' olayım'); }); r.onchange = function () { rol = +r.value; dur(); kok.classList.toggle('rollu', rol >= 0); L.forEach(function (s, i) { s.classList.toggle('benim', D.c[i][0] === rol); }); not.hidden = rol < 0; };
  const t = h('button', { 'data-is': 'turkce', 'aria-pressed': String(trAcik) }, ar); const trYaz = function () { t.textContent = trAcik ? 'Türkçesini gizle' : 'Türkçesini göster'; t.setAttribute('aria-pressed', String(trAcik)); kok.classList.toggle('trk', trAcik); }; t.onclick = function () { trAcik = !trAcik; Depo.yaz('diytr_' + V.dil, trAcik); trYaz(); }; trYaz();
  const not = h('p', { class: 'not', hidden: '' }, b, 'Konuşmayı başlat. Sıra sana gelince program susar, repliği sen söyle.');
  /* konuşanın yüzü (diyalog/yuz.py seçer: rolüne, yaşına, sesinin cinsiyetine göre); resmi olmayan masal kişisinde baş harfi */
  const yuz = function (el, i) { const k = D.k[i]; if (k[2]) { const g = h('img', { class: 'yz', alt: '', draggable: 'false', src: V.resim(k[2]) }, el); g.loading = 'lazy'; } else h('i', { class: 'yz', 'aria-hidden': 'true' }, el, k[0].charAt(0)); };
  const td = h('details', { class: 'ton' }, b); h('summary', {}, td, 'Karakterlerin ses tonu'); D.k.forEach(function (x, i) { const l = h('label', {}, td); yuz(l, i); h('span', {}, l, x[1]); h('small', {}, l, 'Kalın'); const c = h('input', { type: 'range', min: .82, max: 1.22, step: .01, value: ton[x[0]] || 1 }, l); h('small', {}, l, 'İnce'); c.onchange = function () { ton[x[0]] = +c.value; Depo.yaz(ANA, ton); replik(D.c.findIndex(function (y) { return y[0] === i; })); }; });

  /* ---- replikler ---- */
  const kon = h('div', { class: 'konusma' }, kok), L = D.c.map(function (c, i) {
    const s = h('div', { class: 'rep y' + (c[0] % 2) + ' k' + c[0], 'data-i': i }, kon); yuz(s, c[0]); const u = h('div', { class: 'kim' }, s); h('b', { lang: V.dil }, u, D.k[c[0]][0]); h('span', {}, u, D.k[c[0]][1]); const g = h('div', { class: 'balon' }, s), d = simgeli(h('button', { class: 'dn', 'aria-label': 'Bu repliği dinle' }, g), 'ses'); d.onclick = function () { dur(); replik(i); };
    const m = h('div', { class: 'metin' }, g), p = h('p', { lang: V.dil }, m); c[1].split(/(\s+)/).forEach(function (w) { if (!w.trim() || !tem(w)) { p.append(w); return; } const n = p.querySelectorAll('.kz').length, z = h('span', { class: 'kz', role: 'button', tabindex: 0, 'data-n': n }, p, w); z.onclick = function () { dokun(i, n, z); }; z.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dokun(i, n, z); } }; });
    h('p', { class: 'tr' }, m, c[2]); return s;
  });
  if (S && S.sonraki) { const a = h('div', { class: 'son' }, kon); h('button', { 'data-is': 'sonrakidiy' }, a, 'Sıradaki diyalog').onclick = function () { S.sonraki(); }; }
  function isaretle(i) { L.forEach(function (s, j) { s.classList.toggle('simdi', i === j); }); if (i >= 0 && L[i].scrollIntoView) L[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  function replik(i) { const c = D.c[i]; return Ses.cal('y:' + c[3], V.sesKarma(c[3]), ton[D.k[c[0]][0]] || 1); }
  function dur() { no++; caliyor = false; Ses.dur(); isaretle(-1); simgeli(tum, 'oynat', 'Konuşmayı dinle'); }
  async function hepsi() {
    const n = ++no; caliyor = true; kapat(); simgeli(tum, 'durdur', 'Durdur');
    for (let i = 0; i < D.c.length; i++) { isaretle(i); if (D.c[i][0] === rol) { L[i].classList.add('sira'); await bekle(1500 + D.c[i][1].length * 75); L[i].classList.remove('sira'); } else await replik(i); if (n !== no) { L[i].classList.remove('sira'); return; } await bekle(300); if (n !== no) return; }
    dur(); if (S && S.dinlendi) S.dinlendi();
  }

  /* ---- anlam kutusu ---- */
  const kutu = h('div', { class: 'anlamlar', hidden: '', 'aria-live': 'polite' }, kok), ic = h('div', {}, kutu);
  function ara(w) { const z = V.sozluk, k = V.dil === 'en' ? w.toLowerCase() : w; return z[k] || z[k.replace(/['’]/g, 'ʼ')] || z[k.replace(/[ʼ’]/g, "'")]; }
  function soyle(w) { const k = V.dil === 'en' ? w.toLowerCase() : w; return Ses.cal('w:' + w, V.sozSes(k) || V.ses(k) || V.sesKarma(D.s[w])); }
  function dokun(i, n, z) { if (caliyor) dur(); const k = sec.findIndex(function (x) { return x[0] === i && x[1] === n; }); if (sec.length && sec[0][0] !== i) { sec = []; } if (k >= 0) sec.splice(k, 1); else { sec.push([i, n]); soyle(tem(z.textContent)); } sec.sort(function (a, b) { return a[1] - b[1]; }); goster(); }
  function kapat() { sec = []; goster(); }
  function goster() {
    L.forEach(function (s, i) { s.querySelectorAll('.kz').forEach(function (z) { z.classList.toggle('ac', sec.some(function (x) { return x[0] === i && x[1] === +z.dataset.n; })); }); }); kutu.hidden = !sec.length; ic.textContent = ''; if (!sec.length) return;
    const c = D.c[sec[0][0]], W = c[1].split(/\s+/).filter(tem).map(tem), G = []; sec.forEach(function (x) { const g = G[G.length - 1]; if (g && g[1] === x[1] - 1) g[1] = x[1]; else G.push([x[1], x[1]]); });
    const sat = function (ad, an, ack, f, cl) { const s = h('div', { class: 'sz ' + (cl || '') }, ic); simgeli(h('button', { class: 'dn', 'aria-label': 'Dinle' }, s), 'ses').onclick = f; const m = h('span', {}, s); h('b', { lang: V.dil }, m, ad); m.append(' ' + an); if (ack) h('small', {}, m, ack); };
    G.forEach(function (g) { for (let i = g[0]; i <= g[1]; i++) for (let j = Math.min(g[1], i + 6); j > i; j--) { const o = W.slice(i, j + 1).join(' '), k = D.o[o] || D.o[o.toLowerCase()]; if (k) { sat(o, k, 'birlikte anlamı', function () { soyleSira(W.slice(i, j + 1)); }, 'kalip'); i = j; break; } } for (let i = g[0]; i <= g[1]; i++) { const a = ara(W[i]); sat(W[i], a ? a[0] : 'Bu sözcüğün anlamı sözlükte yok.', a && a[1], function () { soyle(W[i]); }); } });
    const a = h('div', { class: 'altb' }, ic); h('p', {}, a, 'Cümlenin tamamı: ' + c[2]); const x = simgeli(h('button', { 'data-is': 'anlamkapat', 'aria-label': 'Kapat' }, a), 'kapat'); x.onclick = kapat;
  }
  async function soyleSira(w) { const n = ++no; for (const x of w) { if (n !== no) return; await soyle(x); } }
  return { hepsi: hepsi, dur: dur, get caliyor() { return caliyor; }, get L() { return L; }, kapat: function () { dur(); kok.textContent = ''; } };
}
