/* Aralıklı tekrar. Her profilin ve her dilin defteri ayrıdır: Depo 'tekrar_<dil>' = { k: { sözcük: [kutu, sorulacağı gün, doğru, yanlış] }, s: { gün: [sorulan, bilinen, yeni] }, y: günlük yeni sözcük }.
   Kutu 1–5 → 1, 3, 7, 16, 35 gün sonra yeniden sorulur; bilinmeyen sözcük 1. kutuya döner. kutu -1: artık sorulmaz. */
const TekrarDefter = function (dil) {
  const A = 'tekrar_' + dil, ARA = [0, 1, 3, 7, 16, 35], R = Object.assign({ k: {}, s: {}, y: 10 }, Depo.al(A)), an = function (w) { return w.toLowerCase(); };
  const bugun = function () { const d = new Date(Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  const yaz = function () { Depo.yaz(A, R); }, st = function () { const g = bugun(); return R.s[g] || (R.s[g] = [0, 0, 0]); };
  /* cihazın tarihi geri alınmışsa hiçbir sözcük kendi aralığından uzağa itilmiş kalmasın */
  function duzelt() { const g = bugun(); for (const w in R.k) { const c = R.k[w]; if (c[0] > 0 && c[1] - g > ARA[c[0]]) c[1] = g + ARA[c[0]]; } const G = Object.keys(R.s); if (G.length > 400) G.sort(function (a, b) { return a - b; }).slice(0, G.length - 400).forEach(function (x) { delete R.s[x]; }); }
  duzelt();
  const T = { R: R, ARA: ARA, an: an, bugun: bugun, st: st,
    kart: function (w) { return R.k[an(w)]; },
    gelen: function (gun) { const g = gun == null ? bugun() : gun, L = []; for (const w in R.k) if (R.k[w][0] > 0 && R.k[w][1] <= g) L.push(w); return L.sort(function (a, b) { return R.k[a][1] - R.k[b][1] || R.k[a][0] - R.k[b][0]; }); },
    yeniHak: function () { return Math.max(0, R.y - st()[2]); }, yeniSay: function (n) { R.y = n; yaz(); },
    /* bildi: true | false | 'yardim' (ipucuyla bildi: kutusu değişmez). Dönen: kaç gün sonra sorulacağı */
    yanit: function (w, bildi) { const a = an(w), yeni = !R.k[a], c = R.k[a] || (R.k[a] = [0, 0, 0, 0]), s = st(); s[0]++; if (yeni) s[2]++; if (bildi) { s[1]++; c[2]++; c[0] = bildi === 'yardim' ? Math.max(1, c[0]) : Math.min(5, c[0] + 1); } else { c[3]++; c[0] = 1; } c[1] = bugun() + ARA[c[0]]; yaz(); return ARA[c[0]]; },
    birak: function (w) { const a = an(w); R.k[a] = [-1, 0, 0, 0]; yaz(); },
    ozet: function () { const o = [0, 0, 0]; for (const w in R.k) { const k = R.k[w][0]; if (k > 0) o[k < 3 ? 0 : k < 5 ? 1 : 2]++; } return o; } };
  return T;
};
/* Sorulabilecek yeni sözcükler: önce yıldızlananlar, sonra en son geçilen derslerden geriye doğru. X: { W, D } (tekrar_<dil>), dersler: geçilen ders kimlikleri (geçiş sırasıyla), yildiz: [sözcük…] */
function TekrarYeni(Df, X, dersler, yildiz) {
  const L = [], gor = {}, ek = function (w) { const a = Df.an(w); if (!gor[a] && !Df.R.k[a]) { gor[a] = 1; L.push(a); } };
  yildiz.forEach(ek); dersler.slice().reverse().forEach(function (d) { (X.D[d] || []).forEach(function (i) { ek(X.W[i][0]); }); }); return L;
}
/* o: { X, M: sözlük maddeleri, dersler, yildiz } */
function Tekrar(kok, V, o) {
  const h = OY.h, dil = V.dil, Df = TekrarDefter(dil), TUR = 20, X = o.X, HARF = function (w) { return Array.from(w.toLowerCase()).filter(function (c) { return OY.ALF[dil].indexOf(c) >= 0; }); }; let T = null, tus = null, no = 0, zam = 0;
  kok.classList.add('sy', 'oy', 'tkr');
  const parca = function (t) { return t.toLocaleLowerCase('tr').replace(/\([^)]*\)/g, '').split(/[,;]/).map(function (p) { return p.trim(); }).filter(Boolean); };
  const yap = function (w, t, r, s, k) { return { s: w, t: t, r: r && Kaynak.resimVar(r) ? Kaynak.resim(r) : null, h: s || 0, k: k || 'a1', P: parca(t) }; };
  const H = {}; X.W.forEach(function (x) { H[Df.an(x[0])] = x; }); const MB = {}; (o.M || []).forEach(function (m) { const a = Df.an(m[0]); if (!MB[a]) MB[a] = m; });
  const bul = function (a) { const x = H[a]; if (x) return yap(x[0], x[1], x[2], x[3], x[4]); const m = MB[a]; if (!m) return null; let t = m[1]; if (t.length > 40) t = t.replace(/\s*\([^)]*\)/g, ''); if (t.length > 40) t = t.split(/[;,]/)[0]; return yap(m[0], t.trim(), m[3], m[4], m[2]); };
  const gec = {}; o.dersler.forEach(function (d) { (X.D[d] || []).forEach(function (i) { gec[i] = 1; }); }); const DZ = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
  let havuz = null; function hv() { if (havuz) return havuz; const G = Object.keys(gec).map(function (i) { return X.W[i]; }); return havuz = G.length >= 40 ? G : G.concat(X.W.filter(function (x, i) { return !gec[i] && x[4] === 'a1'; }).slice(0, 160)); }
  function dur() { no++; clearTimeout(zam); Ses.dur(); tus = null; kok.textContent = ''; }
  const cal = function (x) { return OY.cal(x); }, sesli = function (x) { return !!Kaynak.ses(x.h); };
  const nezaman = function (g) { return g === 1 ? 'yarın' : g + ' gün sonra'; };

  /* ---- giriş ---- */
  function giris() {
    dur(); T = null; const G = Df.gelen().filter(bul), Y = TekrarYeni(Df, X, o.dersler, o.yildiz).filter(bul), y = Math.min(Y.length, Df.yeniHak()), top = G.length + y, oz = Df.ozet();
    h('h1', {}, kok, top ? 'Bugün ' + top + ' sözcük' : 'Bugünlük tamam'); h('p', {}, kok, top ? (G.length ? G.length + ' tekrar' : '') + (G.length && y ? ', ' : '') + (y ? y + ' yeni sözcük' : '') + '. Bildiğin sözcük giderek daha seyrek sorulur: 1, 3, 7, 16 ve 35 gün sonra.' : !oz[0] && !oz[1] && !oz[2] && !Y.length ? 'Burada, geçtiğin derslerin sözcükleri ve sözlükte yıldızladıkların sorulur. Önce bir ders geç ya da sözlükte bir sözcüğü yıldızla.' : yarinYazi());
    if (top) { const b = h('button', { class: 'ana tkbas', 'data-is': 'basla' }, kok, Math.min(top, TUR) < top ? 'Başla (ilk ' + TUR + ' sözcük)' : 'Başla'); b.onclick = basla; }
    const k = h('div', { class: 'tkkutu' }, kok); [['Yeni', 'sık sorulur'], ['Pekişen', 'haftalar sonra sorulur'], ['Kalıcı', 'beş kez üst üste bilindi']].forEach(function (a, i) { const d = h('div', {}, k); h('b', {}, d, oz[i]); h('span', {}, d, a[0]); h('small', {}, d, a[1]); });
    const s = h('div', { class: 'dzsec', role: 'group', 'aria-label': 'Günde kaç yeni sözcük' }, kok); h('span', { class: 'tkety' }, s, 'Günde yeni sözcük:'); [5, 10, 20].forEach(function (n) { h('button', { 'data-yeni': n, 'aria-pressed': String(Df.R.y === n) }, s, n).onclick = function () { Df.yeniSay(n); giris(); }; });
  }
  function yarinYazi() { const g = Df.bugun(), n = Df.gelen(g + 1).filter(bul).length; if (n) return 'Yarın tekrar edilecek ' + n + ' sözcük var.'; let en = 0; for (const w in Df.R.k) { const c = Df.R.k[w]; if (c[0] > 0 && (!en || c[1] < en)) en = c[1]; } return en ? 'Sıradaki tekrar ' + (en - g) + ' gün sonra.' : 'Yeni dersler geçtikçe buraya sözcük gelir.'; }

  /* ---- tur ---- */
  function basla() {
    const G = Df.gelen().filter(bul).slice(0, TUR), Y = TekrarYeni(Df, X, o.dersler, o.yildiz).filter(bul).slice(0, Math.min(Df.yeniHak(), TUR - G.length)), K = OY.kar(G).map(function (a) { return { a: a, x: bul(a), tur: 'sor' }; });
    /* yeni sözcük önce tanıtılır, araya iki üç soru girdikten sonra sorulur */
    Y.forEach(function (a, i) { const c = { a: a, x: bul(a) }, y = Math.min(K.length, i * 3); K.splice(y, 0, { a: a, x: c.x, tur: 'tanis' }); K.splice(Math.min(K.length, y + 3), 0, { a: a, x: c.x, tur: 'sor', yeni: 1 }); });
    T = { K: K, i: 0, R: {}, toplam: G.length + Y.length, bitti: 0 }; adim();
  }
  function tip(c) {
    const x = c.x, k = c.yeni ? 0 : (Df.kart(c.a) || [0])[0], n = HARF(x.s).length, yazilir = n >= 2 && n <= 12 && x.s.split(' ').length < 3; if (c.yine) return 'anlam';
    if (k <= 1) return OY.net(x.r) && Math.random() < .5 ? 'resim' : 'anlam'; if (k === 2) return 'sozcuk'; if (k === 3) return sesli(x) ? 'dinle' : 'sozcuk'; return yazilir ? 'yaz' : sesli(x) ? 'dinle' : 'sozcuk';
  }
  function secenek(x, r) {
    const O = [x], P = {}, S = {}; x.P.forEach(function (p) { P[p] = 1; }); S[Df.an(x.s)] = 1; const uz = function (y) { return Math.abs(y[r === 'a' ? 1 : 0].length - x[r === 'a' ? 't' : 's'].length) + Math.random() * 6; };
    const L = OY.kar(r === 'r' ? X.W.filter(function (y) { return y[2]; }) : hv()).slice(0, 120).map(function (y) { return [uz(y), y]; }).sort(function (a, b) { return a[0] - b[0]; });
    for (const z of L) { if (O.length >= 4) break; const w = z[1], a = Df.an(w[0]); if (S[a] || r === 'r' && O.some(function (q) { return q.rr === w[2]; })) continue; const q = yap(w[0], w[1], w[2], w[3], w[4]); if (r === 'r' && (!OY.net(q.r) || q.r === x.r)) continue; if (q.P.some(function (p) { return P[p] || x.P.some(function (u) { return u.indexOf(p) >= 0 || p.indexOf(u) >= 0; }); }) || q.h && q.h === x.h) continue; q.rr = w[2]; S[a] = 1; q.P.forEach(function (p) { P[p] = 1; }); O.push(q); }
    return OY.kar(O);
  }
  function ustcizgi(ad) { const u = h('div', { class: 'ust' }, kok); h('span', {}, u, ad); const c = h('div', { class: 'sure' }, u); h('i', {}, c).style.transform = 'scaleX(' + (T.toplam ? T.bitti / T.toplam : 0) + ')'; h('b', {}, u, T.bitti + ' / ' + T.toplam); }
  function adim() {
    dur(); if (T.i >= T.K.length) { son(); return; } const c = T.c = T.K[T.i], x = c.x; T.yan = false; window.scrollTo(0, 0);
    if (c.tur === 'tanis') {
      ustcizgi('Yeni sözcük'); const s = h('div', { class: 'soru2 tktan' }, kok); if (x.r) h('img', { src: x.r, alt: '', draggable: 'false' }, s); h('b', { class: 'soz2', lang: dil }, s, x.s); h('p', { class: 'tr2' }, s, x.t); if (sesli(x)) OY3.dinle(s, function () { cal(x); });
      alt([['Tanıdım', 'devam', ileri, true], ['Artık sorma', 'birak', function () { birak(c); }]]); tus = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ileri(); } }; ses(x); return;
    }
    const t = T.tip = tip(c); ustcizgi({ anlam: 'Anlamı hangisi?', resim: 'Resmi hangisi?', sozcuk: 'Sözcük hangisi?', dinle: 'Ne duydun?', yaz: 'Yaz' }[t]); const s = T.s = h('div', { class: 'soru2' }, kok);
    if (t === 'yaz') { yazma(c, s); return; }
    if (t === 'sozcuk') { if (x.r) h('img', { src: x.r, alt: '', draggable: 'false' }, s); h('p', { class: 'cum2' }, s, x.t); } else if (t === 'dinle') { OY3.dinle(s, function () { cal(x); }, 'Dinle, anlamını seç.'); } else { h('b', { class: 'soz2', lang: dil }, s, x.s); if (sesli(x)) OY3.dinle(s, function () { cal(x); }); }
    const O = T.O = secenek(x, t === 'resim' ? 'r' : t === 'sozcuk' ? 's' : 'a'), g = T.g = h('div', { class: 'siklar' + (t === 'resim' ? ' resimli' : ' ikili') }, kok); O.forEach(function (y, i) { const b = h('button', { 'data-i': i, lang: t === 'sozcuk' ? dil : 'tr' }, g); if (t === 'resim') h('img', { src: y.r, alt: y.t, draggable: 'false' }, b); else b.textContent = t === 'sozcuk' ? y.s : y.t; b.onclick = function () { sec(i); }; });
    tus = function (e) { const n = +e.key - 1; if (n >= 0 && n < O.length) sec(n); }; if (t !== 'sozcuk') ses(x);
  }
  function ses(x) { const n = no; zam = setTimeout(function () { if (n === no) cal(x); }, 250); }
  function alt(L) { const g = h('div', { class: 'satir dort' }, kok); L.forEach(function (y) { h('button', { 'data-is': y[1], class: y[3] ? 'ana' : null }, g, y[0]).onclick = y[2]; }); return g; }
  function sec(i) { if (T.yan) return; const d = T.O.findIndex(function (y) { return y.s === T.c.x.s; }), ok = i === d, B = T.g.children; B[d].classList.add('ok'); if (!ok) B[i].classList.add('yan'); for (const b of B) b.disabled = true; sonra(ok, T.O[i]); }
  function sonra(ok, sec_) {
    T.yan = true; const c = T.c, x = c.x, s = T.s; let y; if (c.yine) y = ok ? 'Şimdi bildin. Yarın yeniden sorulacak.' : 'Doğrusunu bir daha oku, birazdan yine soracağım.'; else { const g = Df.yanit(c.a, ok); T.R[c.a] = ok; y = ok ? (ok === 'yardim' ? 'Harf açarak buldun. ' : 'Bildin! ') + (g === 35 && ok === true && Df.kart(c.a)[2] >= 5 ? 'Bu sözcük artık kalıcı. ' : '') + 'Yeniden: ' + nezaman(g) + '.' : 'Olmadı. Yarın yeniden sorulacak.'; }
    if (ok) T.bitti++; else T.K.splice(Math.min(T.K.length, T.i + 4), 0, { a: c.a, x: x, tur: 'sor', yine: 1 });
    s.textContent = ''; s.classList.add('tktan'); if (x.r && T.tip !== 'resim') h('img', { src: x.r, alt: '', draggable: 'false' }, s); h('b', { class: 'soz2', lang: dil }, s, x.s); h('p', { class: 'tr2' }, s, x.t); if (sesli(x)) OY3.dinle(s, function () { cal(x); });
    h('div', { class: 'ileti ' + (ok ? 'iyi' : 'uyari'), 'aria-live': 'polite' }, kok, y + (!ok && sec_ && T.tip !== 'resim' ? ' Seçtiğin: ' + sec_.s + ' = ' + sec_.t + '.' : '')); alt([['Sıradaki', 'devam', ileri, true], ['Artık sorma', 'birak', function () { birak(c); }]]); tus = function (e) { if (e.key === 'Enter') { e.preventDefault(); ileri(); } }; cal(x);
  }
  function birak(c) { const n = T.K.length, once = T.R[c.a] === undefined || !T.R[c.a]; Df.birak(c.a); T.K = T.K.filter(function (k, i) { return i <= T.i || k.a !== c.a; }); if (T.K.length < n || once) { if (T.R[c.a] !== true && T.bitti < T.toplam) T.toplam--; } delete T.R[c.a]; ileri(); }
  function ileri() { T.i++; adim(); }

  /* ---- yazma ---- */
  function yazma(c, s) {
    const x = c.x, HR = HARF(x.s), y = []; let ip = 0; if (x.r) h('img', { src: x.r, alt: '', draggable: 'false' }, s); h('p', { class: 'cum2' }, s, x.t); const k = h('div', { class: 'tkyaz', lang: dil }, s); const kl = OY.klavye(kok, dil, yaz), a = alt([['Sil', 'sil', sil], ['Harf aç', 'ipucu', ac], ['Bilmiyorum', 'bilmem', function () { bitir(false); }]]);
    function ciz() { k.textContent = ''; let j = 0; Array.from(x.s).forEach(function (q) { if (OY.ALF[dil].indexOf(q.toLowerCase()) < 0) { h('i', { class: 'bosl' }, k, q === ' ' ? ' ' : q); return; } h('i', { class: j < y.length ? '' : 'yer' }, k, j < y.length ? y[j] : '_'); j++; }); }
    function yaz(q) { if (T.yan || y.length >= HR.length) return; y.push(q); ciz(); if (y.length === HR.length) { if (y.join('') === HR.join('')) bitir(ip ? 'yardim' : true); else { k.classList.add('yan'); zam = setTimeout(function () { if (!T.yan) bitir(false, y.join('')); }, 500); } } }
    function sil() { if (!T.yan) { clearTimeout(zam); k.classList.remove('yan'); y.pop(); ciz(); } }
    function ac() { if (T.yan) return; let j = 0; while (j < y.length && y[j] === HR[j]) j++; y.length = j; ip++; k.classList.remove('yan'); clearTimeout(zam); yaz(HR[j]); }
    function bitir(ok, y_) { if (T.yan) return; kl.el.remove(); a.remove(); sonra(ok); if (y_) { const e = kok.querySelector('.ileti'); e.textContent += ' Yazdığın: ' + y_ + '.'; } }
    T.yaz = yaz; T.HR = HR; tus = function (e) { if (e.key === 'Backspace') { e.preventDefault(); sil(); } else { const q = dil === 'ka' ? OY.LAT[e.key] || OY.LAT[e.key.toLowerCase()] || e.key : e.key.toLowerCase(); if (q.length === 1 && OY.ALF[dil].indexOf(q) >= 0) { e.preventDefault(); yaz(q); } } }; ciz();
  }

  /* ---- sonuç ---- */
  function son() {
    const A = Object.keys(T.R), d = A.filter(function (a) { return T.R[a]; }).length, kalan = Df.gelen().filter(bul).length + Math.min(TekrarYeni(Df, X, o.dersler, o.yildiz).filter(bul).length, Df.yeniHak()); bitisSimge(kok, d === A.length && d > 0, d >= A.length * .5, 'roket'); h('h1', {}, kok, kalan ? 'Bu tur bitti!' : 'Bugünkü tekrar bitti!'); h('div', { class: 'buyukpuan' }, kok, d + ' / ' + A.length); h('p', {}, kok, A.length + ' sözcükten ' + (d ? d === A.length ? 'hepsini ilk soruşta bildin. ' : d + ' tanesini ilk soruşta bildin. ' : 'hiçbirini ilk soruşta bilemedin, ama yarın yine karşına çıkacaklar. ') + (kalan ? 'Bugün için ' + kalan + ' sözcük daha var.' : yarinYazi()));
    const g = h('div', { class: 'satir' }, kok); if (kalan) { const b = h('button', { class: 'ana', 'data-is': 'yine' }, g, 'Bir tur daha'); b.onclick = basla; } h('button', { 'data-is': 'cik', class: kalan ? null : 'ana' }, g, 'Tamam').onclick = giris;
    const Y = A.filter(function (a) { return !T.R[a]; }), u = h('ul', {}, kok); Y.concat(A.filter(function (a) { return T.R[a]; })).forEach(function (a) { const x = bul(a), l = h('li', {}, u); if (sesli(x)) simgeli(h('button', { class: 'kucuk', 'aria-label': x.s + ' dinle' }, l), 'ses').onclick = function () { cal(x); }; const m = h('span', {}, l); h('b', { lang: dil }, m, x.s); h('small', {}, m, x.t); if (x.r) h('img', { src: x.r, alt: '' }, l); const k = Df.kart(a); h('em', { class: T.R[a] ? null : 'yok' }, l, nezaman(Df.ARA[k[0]])); }); T = null; window.scrollTo(0, 0);
  }
  const dinleyici = function (e) { if (tus && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) tus(e); }; document.addEventListener('keydown', dinleyici);
  giris();
  return { kapat: function () { dur(); document.removeEventListener('keydown', dinleyici); }, geri: function () { if (!T) return false; giris(); return true; }, durum: function () { return T; }, defter: Df, sec: sec, ileri: ileri, basla: basla };
}
