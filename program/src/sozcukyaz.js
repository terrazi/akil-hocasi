/* Sözcük Yaz: kılavuz harflerin üzerinden elle geçerek sözcüğü süre içinde yazma oyunu.
   SozcukYaz(kok, { harf: {ა:{w,v:[[[x,y]…]]}}, sozcuk: [{s,t,r}], harfSes: h=>, sozSes: s=>, dil: 'ka' }) — harf verisi harf_yaz/yol.py'den gelir. */
function SozcukYaz(kok, V) {
  const NS = 'http://www.w3.org/2000/svg', KAL = 13, UST = -176, BOY = 292, ADIM = 4;
  const DUZEY = {
    kolay: { ad: 'Kolay', acik: '2–4 harfli sözcükler, bol süre', en: 2, cok: 4, hiz: 48, ek: 3 },
    orta: { ad: 'Orta', acik: '5–6 harfli sözcükler', en: 5, cok: 6, hiz: 75, ek: 2 },
    zor: { ad: 'Zor', acik: '7 ve daha çok harf, ince kılavuz, az süre', en: 7, cok: 99, hiz: 110, ek: 1.5 }
  };
  const azHareket = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let dz = 'kolay', sureli = true, liste = [], sira = 0, sonuc = [], T = null, cerceve = 0;
  const O = { durum: function () { return T; } };                                     /* sınama için */
  kok.classList.add('sy');
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function g(ad, o, ust) { const e = document.createElementNS(NS, ad); for (const k in o || {}) e.setAttribute(k, o[k]); if (ust) ust.append(e); return e; }
  const yol = function (v) { return 'M' + v.map(function (p) { return p.join(' '); }).join('L'); };
  const uz = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const yildiz = function (n) { return '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i>'; };
  function karistir(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- giriş ---- */
  function giris() {
    birak(); kok.textContent = '';
    h('h1', {}, kok, 'Sözcük Yaz'); h('p', {}, kok, 'Silik harflerin üzerinden parmağınla geç. Kırmızı noktadan başla, akan okların yönüne git. Süre ilk dokunuşunla başlar.');
    const d = h('div', { class: 'duzey' }, kok);
    Object.keys(DUZEY).forEach(function (k) { const b = h('button', { 'data-d': k }, d); dereceSimge(b, DUZEY[k].ad); h('b', {}, b, DUZEY[k].ad); h('span', {}, b, DUZEY[k].acik); b.onclick = function () { dz = k; basla(); }; });
    const s = h('button', { 'aria-pressed': sureli, 'data-is': 'sure' }, h('div', { class: 'satir' }, kok), ''); const yaz = function () { simgeli(s, 'sure', sureli ? 'Süre: açık' : 'Süre: kapalı'); s.setAttribute('aria-pressed', sureli); }; yaz();
    s.onclick = function () { sureli = !sureli; yaz(); };
  }
  function basla(sozler) {
    const D = DUZEY[dz], u = function (x) { return Array.from(x.s).length; };
    liste = sozler || karistir(V.sozcuk.filter(function (x) { return u(x) >= D.en && u(x) <= D.cok && Array.from(x.s).every(function (c) { return V.harf[c]; }); })).slice(0, 5);
    sira = 0; sonuc = []; tur();
  }

  /* ---- bir sözcük ---- */
  function tur() {
    birak(); kok.textContent = ''; const x = liste[sira], D = DUZEY[dz], L = Array.from(x.s);
    T = { x: x, L: L, li: 0, n: 0, i: 0, basili: false, hata: 0, gec: 0, basladi: false, bitti: false, vx: 0, son: performance.now(), bos: performance.now(), goster: 0 };
    const ust = h('div', { class: 'ust' }, kok); h('span', {}, ust, (sira + 1) + ' / ' + liste.length); T.cubuk = h('div', { class: 'sure', role: 'presentation' }, ust); T.dolu = h('i', {}, T.cubuk); T.saat = h('b', {}, ust);
    const kart = h('div', { class: 'kart' }, kok); if (x.r) h('img', { src: x.r, alt: '' }, kart); const y = h('div', {}, kart); T.soz = h('div', { class: 'soz', lang: V.dil || 'ka' }, y); h('small', {}, y, x.t);
    T.def = h('div', { class: 'defter' }, kok); const s = T.svg = g('svg', { class: 'tahta', role: 'img', 'aria-label': 'Yazı alanı' }, T.def);
    T.ileti = h('div', { class: 'ileti', 'aria-live': 'polite' }, kok, 'Kırmızı noktadan başla, okları izle.');
    const a = T.dug = h('div', { class: 'satir dort' }, kok);
    const dg = function (sm, ad, is, f) { const b = simgeli(h('button', { 'data-is': is }, a), sm, ad); b.onclick = f; return b; };
    dg('ses', 'Dinle', 'dinle', function () { sozOku(); }); dg('goz', 'Göster', 'goster', goster); dg('gec', 'Geç', 'gec', function () { if (!T.bitti) { sonuc.push({ x: T.x, y: 0 }); ileri(); } }); dg('kapat', 'Bitir', 'cik', giris);
    /* harfleri yan yana diz */
    let X = 0; T.P = L.map(function (c) { const q = V.harf[c], p = { q: q, x: X, v: q.v.map(function (v) { return v.map(function (n) { return [n[0] + X, n[1]]; }); }) }; X += q.w + 4; return p; }); T.gen = X - 4;
    [-161, -68, 0, 100].forEach(function (yy, n) { g('line', { x1: -900, x2: X + 900, y1: yy, y2: yy, stroke: n === 2 ? '#c0392b' : '#93b0ea', 'stroke-width': n === 2 ? 1.4 : 1, 'stroke-dasharray': n === 1 ? '5 4' : 'none' }, s); });
    T.kil = g('g', { fill: 'none', 'stroke-linejoin': 'round', stroke: dz === 'zor' ? '#a8a59b' : '#d5d2ca', 'stroke-width': dz === 'zor' ? 2.5 : KAL, 'stroke-dasharray': dz === 'zor' ? '7 6' : 'none' }, s);
    T.P.forEach(function (p) { p.kil = g('g', {}, T.kil); p.v.forEach(function (v) { g('path', { d: yol(v) }, p.kil); }); });
    T.mur = g('g', { fill: 'none', 'stroke-linejoin': 'round', stroke: '#22313f', 'stroke-width': KAL }, s); T.ok = g('g', {}, s); T.uc = g('g', {}, s);
    T.oklar = [0, 1, 2, 3].map(function () { return g('path', { d: 'M-6 -7L4 0L-6 7', fill: 'none', stroke: '#c0392b', 'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, T.ok); });
    const uzunluk = T.P.reduce(function (t, p) { return t + p.v.reduce(function (n, v) { return n + v.length * ADIM; }, 0); }, 0);
    T.toplam = T.kalan = Math.round(uzunluk / D.hiz + L.length * D.ek) * 1000;
    if (!sureli) { T.cubuk.style.visibility = 'hidden'; }
    s.addEventListener('pointerdown', bas); s.addEventListener('pointermove', surukle); s.addEventListener('pointerup', kaldir); s.addEventListener('pointercancel', kaldir);
    boyutla(true); harfYaz(); nokta(); saat(); cerceve = requestAnimationFrame(kare); sozOku();
  }
  function sozOku() { const x = T.x; return Ses.cal('k:' + x.s, V.sozSes(x.s)); }
  function harfYaz() { T.soz.textContent = ''; T.L.forEach(function (c, i) { h('span', { class: i < T.li ? 'o' : i === T.li && !T.bitti ? 's' : '' }, T.soz, c); }); }
  function ilet(t, c) { T.ileti.textContent = t; T.ileti.className = 'ileti ' + (c || ''); }
  function saat() { if (!sureli) { T.saat.textContent = ''; return; } const k = Math.max(0, T.kalan), o = k / T.toplam; T.dolu.style.transform = 'scaleX(' + o + ')'; T.cubuk.className = 'sure' + (k <= 0 ? ' bitti' : o < .3 ? ' az' : ''); T.saat.textContent = Math.ceil(k / 1000) + ' sn'; }
  /* görünüm: sığıyorsa sözcüğün bütünü, sığmıyorsa sıradaki harf ortada */
  function hedefX() { const p = T.P[Math.min(T.li, T.P.length - 1)]; if (T.gen + 24 <= T.vw) return (T.gen - T.vw) / 2; return Math.max(-12, Math.min(T.gen + 12 - T.vw, p.x + p.q.w / 2 - T.vw * .42)); }
  function boyutla(hemen) { const r = T.svg.getBoundingClientRect(); T.olcek = (r.height || 300) / BOY; T.vw = (r.width || 360) / T.olcek; if (hemen) T.vx = hedefX(); T.svg.setAttribute('viewBox', T.vx + ' ' + UST + ' ' + T.vw + ' ' + BOY); }
  function cizgi() { return T.P[T.li].v[T.n]; }
  function nokta(buyuk) {
    T.uc.textContent = ''; if (T.bitti) return; const a = cizgi()[T.i];
    g('circle', { cx: a[0], cy: a[1], r: buyuk ? 12 : 9.5, fill: '#c0392b', stroke: '#fff', 'stroke-width': 2 }, T.uc);
    if (!T.i) { const t = g('text', { x: a[0], y: a[1] + 4.6, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#fff' }, T.uc); t.textContent = T.n + 1; }
  }
  /* ---- akan yön okları, süre, kayma ---- */
  function kare(t) {
    if (!T) return; const dt = Math.min(100, t - T.son); T.son = t;
    if (sureli && T.basladi && !T.bitti && !T.goster && !document.hidden) { const once = T.kalan; T.kalan -= dt; saat(); if (once > 0 && T.kalan <= 0) ilet('Süre doldu. Olsun, sözcüğü bitir!', 'uyari'); }
    const hx = hedefX(); if (!T.basili && !T.bitti && Math.abs(hx - T.vx) > .3) { T.vx += (hx - T.vx) * Math.min(1, dt / 110); T.svg.setAttribute('viewBox', T.vx + ' ' + UST + ' ' + T.vw + ' ' + BOY); }
    const goz = !T.bitti && !T.goster && (dz !== 'zor' || T.basili === false && t - T.bos > 1500 || !T.i);
    if (goz) { const v = cizgi(), kal = v.length - 1 - T.i, pen = Math.min(kal, T.basili ? 22 : 34);
      T.oklar.forEach(function (e, n) { const f = azHareket ? (n + 1) / 4 : ((t / 1500 + n / 4) % 1), j = T.i + 3 + f * (pen - 4); if (pen < 8 || j > v.length - 2) { e.setAttribute('opacity', 0); return; }
        const k = Math.floor(j), a = v[k], b = v[Math.min(v.length - 1, k + 1)], z = j - k, i0 = v[Math.max(0, k - 1)], i1 = v[Math.min(v.length - 1, k + 2)];
        e.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * z) + ' ' + (a[1] + (b[1] - a[1]) * z) + ') rotate(' + Math.atan2(i1[1] - i0[1], i1[0] - i0[0]) * 180 / Math.PI + ')'); e.setAttribute('opacity', Math.min(1, 5 * f, 5 * (1 - f)) || (azHareket ? 1 : 0)); });
    } else T.oklar.forEach(function (e) { e.setAttribute('opacity', 0); });
    cerceve = requestAnimationFrame(kare);
  }
  /* ---- parmak ---- */
  function yer(e) { const m = T.svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; }
  function pay(en) { return Math.max(en, 21 / T.olcek); }                              /* küçük ekranda parmağa yer bırak */
  function bas(e) {
    if (T.bitti || T.goster) return; e.preventDefault(); const v = cizgi(), p = yer(e), t = pay(25);
    if (uz(p, v[T.i]) <= t) { T.basili = true; T.parmak = e.pointerId; try { T.svg.setPointerCapture(e.pointerId); } catch (x) { } if (!T.basladi) T.basladi = true; T.uc.textContent = ''; ilet(''); return; }
    T.gec++; if (T.gec > 1) nokta(true);
    ilet(uz(p, v[v.length - 1]) <= t && !T.i ? 'Bu, çizginin sonu. Kırmızı noktadan başla.' : 'Kırmızı noktadan başla.', 'uyari');
  }
  function surukle(e) {
    if (!T || !T.basili || e.pointerId !== T.parmak) return; const v = cizgi(), t = pay(19), Z = e.getCoalescedEvents ? e.getCoalescedEvents() : []; Z.push(e);
    for (const z of Z) {
      const p = yer(z); let en = -1, eu = 1e9; for (let j = T.i; j <= Math.min(v.length - 1, T.i + 8); j++) { const u = uz(p, v[j]); if (u <= eu) { eu = u; en = j; } }
      if (eu <= t) { if (en > T.i) { T.i = en; murekkep(); } } else if (eu > t * 2) { T.basili = false; T.hata++; T.bos = performance.now(); ilet('Çizgiden çıktın. Kırmızı noktadan sürdür.', 'uyari'); nokta(true); return; }
      if (T.i >= v.length - 2) { T.i = v.length - 1; murekkep(); cizgiBitti(); return; }
    }
  }
  function kaldir(e) { if (T && T.basili && e.pointerId === T.parmak) { T.basili = false; T.bos = performance.now(); nokta(true); ilet('Kırmızı noktadan sürdür.'); } }
  function murekkep() { if (!T.yol) T.yol = g('path', {}, T.mur); T.yol.setAttribute('d', yol(cizgi().slice(0, T.i + 1))); }
  function cizgiBitti() {
    T.basili = false; T.yol = null; T.i = 0; T.n++; T.gec = 0; T.bos = performance.now();
    if (T.n < T.P[T.li].v.length) { nokta(); ilet((T.n + 1) + '. çizgiye geç.'); return; }
    const c = T.L[T.li]; T.P[T.li].kil.style.display = 'none'; T.li++; T.n = 0;
    if (T.li < T.L.length) { harfYaz(); nokta(); ilet('Güzel! Sıradaki harf.', 'iyi'); Ses.cal('h:' + c, V.harfSes(c)); return; }
    T.bitti = true; T.uc.textContent = ''; harfYaz(); T.mur.setAttribute('stroke', '#2e7d4f');
    const zamaninda = !sureli || T.kalan > 0, y = !zamaninda ? 1 : T.hata <= Math.max(1, Math.floor(T.L.length / 2)) ? 3 : 2; sonuc.push({ x: T.x, y: y, sn: Math.round((T.toplam - T.kalan) / 1000) });
    ilet(y === 3 ? 'Çok güzel yazdın!' : y === 2 ? 'Zamanında bitirdin!' : 'Sözcüğü tamamladın!', 'iyi');
    const k = T, s = h('div', { class: 'sonuc' }), w = h('span', { class: 'yildiz', role: 'img', 'aria-label': y + ' yıldız' }, s); w.innerHTML = yildiz(y); const b = h('button', { class: 'ana', 'data-is': 'sonraki' }, s, sira + 1 < liste.length ? 'Sonraki sözcük' : 'Sonucu gör'); b.onclick = ileri; T.dug.replaceWith(s); b.focus({ preventScroll: true });
    if (T.gen + 24 > T.vw) { const y0 = BOY * (T.gen + 24) / T.vw; T.svg.setAttribute('viewBox', '-12 ' + (-30 - y0 / 2) + ' ' + (T.gen + 24) + ' ' + y0); }
    Ses.cal('h:' + c, V.harfSes(c)).then(function () { if (T === k) sozOku(); });
  }
  /* sıradaki harfin yazılışını gösterir; bu sırada süre durur */
  function goster() {
    if (T.bitti || T.goster) return; const k = T; T.goster = 1; T.basili = false; T.uc.textContent = ''; const p = T.P[T.li], c = T.L[T.li]; ilet('Kalemi izle.'); Ses.cal('h:' + c, V.harfSes(c));
    let n = 0; const kal = g('circle', { r: 8, fill: '#c0392b', stroke: '#fff', 'stroke-width': 2 }, T.uc);
    (function ciz() { const v = p.v[n], e = g('path', { stroke: '#2256c4', fill: 'none', 'stroke-width': KAL, 'stroke-linejoin': 'round' }, T.ok); let t0 = 0;
      requestAnimationFrame(function f(t) { if (T !== k) return; t0 = t0 || t; const j = Math.min(v.length - 1, Math.floor((t - t0) / 26)); e.setAttribute('d', yol(v.slice(0, j + 1))); kal.setAttribute('cx', v[j][0]); kal.setAttribute('cy', v[j][1]);
        if (j < v.length - 1) requestAnimationFrame(f); else if (++n < p.v.length) setTimeout(ciz, 450); else setTimeout(function () { if (T !== k) return; T.ok.querySelectorAll('path[stroke="#2256c4"]').forEach(function (x) { x.remove(); }); T.goster = 0; T.bos = performance.now(); nokta(); ilet('Şimdi sen yaz.'); }, 500); }); })();
  }
  function ileri() { sira++; if (sira < liste.length) tur(); else son(); }
  function son() {
    birak(); kok.textContent = ''; const top = sonuc.reduce(function (t, s) { return t + s.y; }, 0);
    bitisSimge(kok, top >= liste.length * 3, top >= liste.length * 1.6, 'roket'); h('h1', {}, kok, top >= liste.length * 2.6 ? 'Harika!' : top >= liste.length * 1.6 ? 'Çok iyi!' : 'Güzel başlangıç!'); h('p', {}, kok, liste.length + ' sözcükte ' + top + ' yıldız topladın (en çok ' + liste.length * 3 + ').');
    const u = h('ul', {}, kok); sonuc.forEach(function (s) { const l = h('li', {}, u); if (s.x.r) h('img', { src: s.x.r, alt: '' }, l); const m = h('span', {}, l); h('b', { lang: V.dil || 'ka' }, m, s.x.s); m.append(' '); h('small', {}, m, s.x.t + (s.y && sureli ? ' · ' + s.sn + ' sn' : s.y ? '' : ' · geçildi')); h('span', { class: 'yildiz' }, l).innerHTML = yildiz(s.y); l.lastChild.style.flex = 'none'; });
    const a = h('div', { class: 'satir' }, kok); const b = h('button', { class: 'ana', 'data-is': 'yeni' }, a, 'Yeni beş sözcük'); b.onclick = function () { basla(); }; const c = h('button', { 'data-is': 'aynı' }, a, 'Aynı sözcükler'); c.onclick = function () { basla(liste); }; h('button', { 'data-is': 'duzey' }, a, 'Düzey seç').onclick = giris;
  }
  function birak() { cancelAnimationFrame(cerceve); Ses.dur(); T = null; }
  function yenidenBoyut() { if (T && !T.bitti) boyutla(true); } window.addEventListener('resize', yenidenBoyut);
  O.kapat = function () { birak(); window.removeEventListener('resize', yenidenBoyut); kok.textContent = ''; }; O.basla = function (d, s) { dz = d; basla(s); };
  giris(); return O;
}
