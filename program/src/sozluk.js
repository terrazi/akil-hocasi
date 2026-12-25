/* Sözlük: tek yönlü, tek dilli çift. Sozluk(kok, { dil, yon:'dt'|'td', veri:{M,T}, ad, durum, madde, ac(i), kapandi(), kayit:{al,koy} })
   M: [madde, anlam, düzey, resim, ses, [[biçim, anlam]…], [[cümle, Türkçe, ses]…], çekimli]   T: [[Türkçe madde, [M sırası…]]…] */
function Sozluk(kok, o) {
  const dil = o.dil, dt = o.yon === 'dt', M = o.veri.M, T = o.veri.T, F = o.durum, GEN = window.matchMedia('(min-width:900px)');
  const h = function (ad, a, ust, yazi) { const e = document.createElement(ad); for (const k in a || {}) if (a[k] != null) e.setAttribute(k, a[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; };
  const dugme = function (ust, c, is, f, yazi) { const b = h('button', { class: c, 'data-is': is, type: 'button' }, ust, yazi); b.onclick = f; return b; };
  const ALF = dil === 'ka' && dt ? 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ' : dt ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ', YAB = dil === 'ka' ? 'ka' : 'en', SOL = dt ? YAB : 'tr', SAG = dt ? 'tr' : YAB;
  /* ---- arama anahtarı: aksan ve büyük/küçük harf farkı aranırken önemsizdir; Gürcüce Latin harfle de aranabilir ---- */
  const KL = { ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: 'k', ლ: 'l', მ: 'm', ნ: 'n', ო: 'o', პ: 'p', ჟ: 'c', რ: 'r', ს: 's', ტ: 't', უ: 'u', ფ: 'p', ქ: 'k', ღ: 'g', ყ: 'k', შ: 's', ჩ: 'c', ც: 'ts', ძ: 'dz', წ: 'ts', ჭ: 'c', ხ: 'h', ჯ: 'c', ჰ: 'h' };
  const TK = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }, kucuk = function (s) { return (SOL === 'en' ? s.toLowerCase() : s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase()).replace(/[’ʼ]/g, "'").trim(); };
  const yalin = function (s) { return kucuk(s).replace(/[çğıöşüâîû]/g, function (c) { return TK[c]; }).replace(/^[-.\s]+/, ''); };
  const latin = function (s) { return Array.from(s).map(function (c) { return KL[c] || c; }).join(''); };
  const latinGir = function (s) { return yalin(s).replace(/sh/g, 's').replace(/ch/g, 'c').replace(/kh/g, 'h').replace(/gh/g, 'g').replace(/zh/g, 'c').replace(/j/g, 'c').replace(/q/g, 'k').replace(/x/g, 'h').replace(/f/g, 'p').replace(/w/g, 'v'); };
  /* L: ekranda satır olabilecekler { a: madde, k: arama anahtarı, i: sıra, b: biçimler } */
  const L = dt ? M.map(function (x, i) { return { a: x[0], s: x[1], k: yalin(x[0]), i: i, c: x[7], b: x[5] }; }) : T.map(function (x, i) { return { a: x[0], s: x[1].map(function (j) { return M[j][0]; }).join(', '), k: yalin(x[0]), i: i, c: x[2], b: [] }; });
  const harf = function (x) { const s = x.a.replace(/^[^\wა-ჰçğıöşüâîûÇĞİÖŞÜ]+/, ''); let c = s[0] || '-'; if (!(dil === 'ka' && dt)) { c = dt ? c.toUpperCase() : c === 'i' ? 'İ' : c.toUpperCase(); c = { Â: 'A', Î: 'İ', Û: 'U' }[c] || c; } return ALF.indexOf(c) < 0 ? ALF[0] : c; };
  const benim = function () { return o.kayit.al(); };
  function bul(q) {
    const s = yalin(q); if (!s) return []; const gur = /[ა-ჰ]/.test(s), lt = dil === 'ka' && dt && !gur ? latinGir(q) : null, tam = kucuk(q), A = [[], [], [], [], [], [], []], ozel = !lt && !gur && tam.replace(/^[-.\s]+/, '') !== s;   /* kullanıcı ı, ş, ğ… yazdıysa harfi harfine aranır */
    L.forEach(function (x) {
      const k = lt ? x.l || (x.l = latin(x.k)) : x.k, kx = kucuk(x.a), p = ozel && kx.indexOf(tam) < 0 ? -1 : k.indexOf(lt || s);
      if (p === 0) { A[k.length === (lt || s).length ? 0 : kx.indexOf(tam) === 0 || lt ? 1 : 2].push([x]); return; }
      const f = x.b.find(function (z) { const y = lt ? latin(z[0]) : yalin(z[0]); return y.indexOf(lt || s) === 0; }); if (f) { A[(lt ? latin(f[0]) : yalin(f[0])) === (lt || s) ? 0 : 3].push([x, f]); return; }
      if (p > 0) { const bas = k[p - 1] === ' ', es = lt || kx.indexOf(tam) >= 0; if (bas || (lt || s).length > 2) A[bas ? (es ? 4 : 5) : es ? 5 : 6].push([x]); }
    });
    A[0].sort(function (a, b) { return !!a[1] - !!b[1] || (kucuk(b[0].a) === tam) - (kucuk(a[0].a) === tam); }); return [].concat.apply([], A);
  }

  /* ---- ekran ---- */
  kok.className = 'sz4'; const sol = h('section', { class: 'sol4' }, kok), sag = h('section', { class: 'mad4', 'aria-live': 'polite' }, kok);
  const ar = h('div', { class: 'ara4' }, sol), gir = h('input', { type: 'text', inputmode: 'search', enterkeyhint: 'search', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', lang: SOL, 'aria-label': dt ? o.ad + ' sözcük ara' : 'Türkçe sözcük ara', placeholder: dt ? o.ad + ' sözcük ara' : 'Türkçe sözcük ara', 'data-is': 'ara' }, ar);
  const sil = dugme(ar, 'sil4', 'arasil', function () { gir.value = F.q = ''; dizi(); gir.focus(); }); simgeli(sil, 'kapat'); sil.setAttribute('aria-label', 'Aramayı sil');
  let kl = null; if (dil === 'ka' && dt) {
    const kb = dugme(sol, 'dug4', 'klavye', function () { F.kl = !F.kl; klavye(); }), kk = h('div', { class: 'klavye4', lang: 'ka' }, sol);
    Array.from(ALF + '⌫').forEach(function (c) { const b = dugme(kk, '', null, function () { gir.value = c === '⌫' ? Array.from(gir.value).slice(0, -1).join('') : gir.value + c; F.q = gir.value; dizi(); }, c); b.dataset.t = c; if (c === '⌫') b.setAttribute('aria-label', 'Son harfi sil'); });
    const klavye = function () { kk.hidden = !F.kl; kb.setAttribute('aria-expanded', String(!!F.kl)); kb.textContent = F.kl ? 'Gürcü klavyesini kapat' : 'Gürcü klavyesini aç'; }; klavye();
  }
  const sec = h('div', { class: 'cip', role: 'group', 'aria-label': 'Gösterilecek sözcükler' }, sol), S1 = dugme(sec, '', 'hepsi', function () { F.ben = false; dizi(); }, 'Bütün sözcükler'), S2 = dugme(sec, '', 'benim', function () { F.ben = true; dizi(); });
  const ser = h('nav', { class: 'serit4', 'aria-label': 'Harfler', lang: SOL }, sol), HV = {}; L.forEach(function (x) { if (!x.c) HV[harf(x)] = 1; });
  Array.from(ALF).forEach(function (c) { if (!HV[c]) return; const b = dugme(ser, '', null, function () { F.harf = c; F.q = gir.value = ''; F.yer = 0; dizi(); }, c); b.dataset.h = c; });
  const bil = h('p', { class: 'ack', role: 'status' }, sol), lis = h('div', { class: 'lis4' }, sol); let G = [], n = 0, goz = null;
  gir.value = F.q || ''; F.harf = F.harf || ALF[0]; let zaman = 0; gir.oninput = function () { clearTimeout(zaman); zaman = setTimeout(function () { F.q = gir.value; dizi(); }, 90); };
  gir.onkeydown = function (e) { if (e.key === 'Enter') { clearTimeout(zaman); F.q = gir.value; dizi(); if (G.length) { ac(G[0][0].i); gir.blur(); } } };

  function satir(g) {
    const x = g[0], b = dugme(lis, 'st4', null, function () { ac(x.i); }); b.dataset.i = x.i; h('b', { lang: SOL }, b, x.a); if (g[1]) { const f = h('em', {}, b); h('span', { lang: SOL }, f, g[1][0]); f.append(' bu sözcüğün bir biçimi: ' + g[1][1]); }
    h('span', { lang: SAG }, b, x.s); if (x.i === acikI) b.setAttribute('aria-current', 'true');
  }
  function cogalt(k) { const y = Math.min(G.length, n + k); while (n < y) satir(G[n++]); if (goz) goz.disconnect(); if (n < G.length) { goz = new IntersectionObserver(function (e) { if (e.some(function (z) { return z.isIntersecting; })) cogalt(80); }, { rootMargin: '600px' }); goz.observe(lis.lastChild); } }
  function dizi() {
    const B = benim(), q = (F.q || '').trim(), say = Object.keys(B).length; S2.textContent = 'Sözcüklerim' + (say ? ' (' + say + ')' : ''); S1.setAttribute('aria-pressed', String(!F.ben)); S2.setAttribute('aria-pressed', String(!!F.ben)); sil.hidden = !gir.value;
    const ben = function (x) { return dt ? B[x.a] : T[x.i][1].some(function (j) { return B[M[j][0]]; }); };
    G = q ? bul(q) : L.filter(function (x) { return F.ben ? ben(x) : !x.c && harf(x) === F.harf; }).map(function (x) { return [x]; }); if (q && F.ben) G = G.filter(function (g) { return ben(g[0]); });
    ser.hidden = !!(q || F.ben); ser.querySelectorAll('button').forEach(function (b) { if (b.dataset.h === F.harf) { b.setAttribute('aria-current', 'true'); if (!ser.hidden) ser.scrollLeft = b.offsetLeft - ser.clientWidth / 2 + 20; } else b.removeAttribute('aria-current'); });
    bil.textContent = G.length ? G.length + ' sözcük' : q ? '“' + q + '” için bir şey bulunamadı. Daha az harf yazmayı dene.' : F.ben ? 'Bir sözcüğü açıp yıldızına dokunursan burada birikir.' : ''; lis.textContent = ''; n = 0; if (G.length) cogalt(80);
  }

  /* ---- madde ---- */
  let acikI = null;
  const cal = function (ust, s, c, ad) { const y = Kaynak.ses(s); if (!y) return null; const b = dugme(ust, c, 'dinle', function () { Ses.cal(s, y); }); b.innerHTML = simge('ses'); b.setAttribute('aria-label', ad + ' dinle'); return b; };
  function yildiz(ust, x) { const b = dugme(ust, 'yil4', 'yildiz', function () { o.kayit.koy(x[0], !benim()[x[0]]); goster_(); const y = lis.scrollTop; dizi(); lis.scrollTop = y; }), goster_ = function () { const v = !!benim()[x[0]]; b.setAttribute('aria-pressed', String(v)); b.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z" fill="' + (v ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>'; h('span', {}, b, v ? 'Sözcüklerimde' : 'Sözcüklerime ekle'); }; goster_(); }
  function madde(ust, x, bas) {   /* yabancı dildeki maddenin bütünü */
    const u = h('div', { class: 'bas4' }, ust); if (x[3] && Kaynak.resimVar(x[3])) h('img', { src: Kaynak.resim(x[3]), alt: '', draggable: 'false' }, u); const t = h('div', {}, u); const w = h(bas, { lang: YAB }, t, x[0]); const an = h('p', { class: 'anl4' }, t, x[1]); if (x[2]) h('small', {}, an, x[2].toUpperCase());
    const a = h('div', { class: 'is4' }, ust); const d = cal(a, x[4], 'ses4', x[0]); if (d) h('span', {}, d, 'Dinle'); yildiz(a, x);
    if (x[6].length) { h('h3', {}, ust, 'Derslerden örnek'); x[6].forEach(function (c) { const s = h('div', { class: 'orn4' }, ust); cal(s, c[2], 'ses4k', 'Cümleyi'); const p = h('p', {}, s); h('b', { lang: YAB }, p, c[0]); h('span', {}, p, c[1]); }); }
    if (x[5].length) { h('h3', {}, ust, 'Derslerde geçen biçimleri'); const dl = h('dl', {}, ust); x[5].forEach(function (b) { const s = h('div', {}, dl); h('dt', { lang: YAB }, s, b[0]); h('dd', {}, s, b[1]); }); }
  }
  function ciz(i) {
    acikI = i; sag.textContent = ''; kok.classList.toggle('acik4', i != null); lis.querySelectorAll('[aria-current]').forEach(function (b) { b.removeAttribute('aria-current'); }); if (i == null) { h('p', { class: 'ack bos4' }, sag, 'Soldan bir sözcük seç.'); return; }
    const s = lis.querySelector('[data-i="' + i + '"]'); if (s) s.setAttribute('aria-current', 'true');
    if (dt) madde(sag, M[i], 'h2'); else { h('h2', { lang: 'tr', class: 'tr4' }, sag, T[i][0]); T[i][1].forEach(function (j) { madde(h('article', {}, sag), M[j], 'h3'); }); }
  }
  let sy = 0;
  function ac(i) { if (acikI == null) sy = window.scrollY; const ilk = acikI == null; ciz(i); o.ac(i, ilk); if (!GEN.matches) window.scrollTo(0, 0); else sag.scrollTop = 0; const x = dt ? M[i] : M[T[i][1][0]], y = Kaynak.ses(x[4]); if (y && dt) Ses.cal(x[4], y); }
  function geri() { if (acikI == null || GEN.matches) return false; ciz(null); o.kapandi(); window.scrollTo(0, sy); return true; }
  dizi(); ciz(o.madde != null && (dt ? M : T)[o.madde] ? o.madde : null);
  return { geri: geri, kapat: function () { if (goz) goz.disconnect(); clearTimeout(zaman); Ses.dur(); }, bul: bul, ac: ac, L: L, get acikI() { return acikI; } };
}
