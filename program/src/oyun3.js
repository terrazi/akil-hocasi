/* Üçüncü oyun grubu. Ortak veri: V.ek = oyunek_<dil> { kat, zit, ata, ben, fiil, say, saat } (oyunveri/yap.py üretir). */
const OY3 = (function () {
  const h = OY.h, BES = ['Isınma', 'Kolay', 'Orta', 'Zor', 'Usta'], kar = OY.kar, rast = OY.rast;
  const res = function (a) { return a && Kaynak.resimVar(a) ? Kaynak.resim(a) : null; }, soz = function (w) { return { s: w[0], t: w[1], r: res(w[2]), h: w[3] }; };
  const der = function (f) { return BES.map(function (a, i) { return { ad: a, acik: f(i) }; }); }, cal = function (k) { const y = k && Kaynak.ses(k); return y ? Ses.cal(k, y) : Promise.resolve(false); };
  /* aynı anda sepet ya da şık olamayacak konular */
  const CAT = { hayvan: 'kus', kus: 'hayvan', meyve: 'yiyecek', sebze: 'yiyecek', yiyecek: 'meyve sebze icecek', icecek: 'yiyecek', doga: 'hava yer', hava: 'doga', okul: 'ev yer meslek', ev: 'okul', yer: 'okul doga', meslek: 'okul', gun: 'zaman', ay: 'zaman', zaman: 'gun ay mevsim', mevsim: 'zaman' };
  const uyar = function (a, b) { return a !== b && (CAT[a] || '').split(' ').indexOf(b) < 0; };
  const IKI = 'tomato cucumber pumpkin pepper პომიდორი კიტრი გოგრა ბადრიჯანი'.split(' ');   /* meyve mi sebze mi, tartışmalı olanlar */
  function dinle(el, f, y) { const b = simgeli(h('button', { class: 'ses2', 'data-is': 'dinle', 'aria-label': 'Yeniden dinle' }, el), 'ses'); b.onclick = f; if (y) h('p', { class: 'tr2' }, el, y); return b; }
  function bosluklu(el, dil, c, w, dolu) { const p = h('p', { class: 'cum2', lang: dil }, el), i = c.indexOf(w); p.append(c.slice(0, i)); h('span', { class: 'bos2' + (dolu ? ' dolu' : '') }, p, dolu ? w : ' '); p.append(c.slice(i + w.length)); }
  /* yazılışı yakın olanlar öne */
  function yakin(a, L, f) { const A = Array.from(a); return L.map(function (x) { const b = Array.from(f(x)); let n = 0; for (let i = 0; i < Math.min(A.length, b.length); i++) n += (A[i] === b[i] ? 1 : 0) + (A[A.length - 1 - i] === b[b.length - 1 - i] ? 1 : 0); return [n - Math.abs(A.length - b.length) * 1.2 + Math.random() * .6, x]; }).sort(function (p, q) { return q[0] - p[0]; }).map(function (z) { return z[1]; }); }
  return { h: h, BES: BES, kar: kar, rast: rast, res: res, soz: soz, der: der, cal: cal, uyar: uyar, IKI: IKI, dinle: dinle, bosluklu: bosluklu, yakin: yakin };
})();

/* ---- Zıt Anlamlılar ---- */
function ZitAnlam(kok, V) {
  const h = OY.h, dil = V.dil, Z = V.ek.zit, AR = [[0, 20], [8, 34], [18, 50], [28, 99], [40, 99]], SIK = [3, 4, 4, 5, 5];
  const YK = (dil === 'ka' ? 'დაწყება დასაწყისი პირველი|გამარჯვება მოგება|კარგი სიკეთე ლამაზი|მართალი სიმართლე|დღე სინათლე|ახალი მოხუცი|ადვილი რბილი მსუბუქი|ბედნიერი სიცილი|ზემოთ მაღალი' : 'beginning start first|increase expand win success|easy soft light|good polite generous|true good|start arrive arrival|happy laugh|up high|private inside|open').split('|').map(function (x) { return x.split(' '); });
  function uret(d) {
    const A = Z.slice(AR[d][0], AR[d][1]);
    return OY.kar(A).slice(0, 10).map(function (z) {
      const ters = Math.random() < .5, q = ters ? [z[1], z[3], z[5]] : [z[0], z[2], z[4]], c = ters ? [z[0], z[2], z[4]] : [z[1], z[3], z[5]], yas = {}; yas[q[0]] = yas[c[0]] = 1; Z.forEach(function (y) { if (y[0] === q[0]) yas[y[1]] = 1; if (y[1] === q[0]) yas[y[0]] = 1; }); YK.forEach(function (g) { if (g.indexOf(z[0]) >= 0) Z.forEach(function (y) { if (y !== z && g.indexOf(y[0]) >= 0) yas[y[0]] = yas[y[1]] = 1; }); });
      const Y = []; OY.kar(A.filter(function (y) { return y !== z; })).forEach(function (y) { const k = [[y[0], y[2]], [y[1], y[3]]]; (d > 1 ? OY.kar(k) : [k[rastgele()]]).forEach(function (w) { if (Y.length < SIK[d] - 1 && !yas[w[0]]) { yas[w[0]] = 1; Y.push(w); } }); }); const S = OY.kar([c].concat(Y));
      return { x: { s: q[0] + ' – ' + c[0], t: q[1] + ' – ' + c[1], h: q[2] }, ciz: function (el) { h('b', { class: 'soz2', lang: dil }, el, q[0]); if (d < 3) h('p', { class: 'tr2' }, el, q[1]); h('p', { class: 'tr2' }, el, 'Karşıtı hangisi?'); }, S: S.map(function (w) { return { y: w[0], l: dil }; }), d: S.indexOf(c), basta: function () { OY3.cal(q[2]); }, oku: function () { OY3.cal(c[2]); }, son: q[0] + ' (' + q[1] + ') – ' + c[0] + ' (' + c[1] + ')' };
    });
  }
  function rastgele() { return Math.random() < .5 ? 0 : 1; }
  return SikliOyun(kok, V, { is: 'zit', ad: 'Zıt Anlamlılar', acik: 'Verilen sözcüğün karşıtını bul.', TUR: 10, BIR: 3, uret: uret, sure: function (d) { return d === 4 ? 12 : 0; }, dereceler: OY3.der(function (i) { return ['En sık karşıtlar', 'Temel karşıtlar', 'Günlük karşıtlar', 'Türkçesi gösterilmez', 'İleri sözcükler, 12 saniye'][i] + ', ' + SIK[i] + ' seçenek'; }) });
}

/* ---- Farklı Olanı Bul ---- */
function FarkliyiBul(kok, V) {
  const h = OY.h, dil = V.dil, SIK = [4, 4, 5, 5, 6], YAK = { meyve: 'sebze', sebze: 'meyve', gun: 'ay', ay: 'gun', ev: 'giysi', giysi: 'vucut', vucut: 'giysi', tasit: 'yer', yer: 'tasit', aile: 'meslek', meslek: 'aile', renk: 'sayi', sayi: 'ay', yiyecek: 'okul', icecek: 'meyve', hayvan: 'meslek', kus: 'tasit' };
  function uret(d, K) {
    const r = K.sec === 'r', G = V.ek.kat.map(function (g) { return { k: g[0], ad: g[1], W: g[2].map(OY3.soz).filter(function (x) { return !r || x.r; }) }; }).filter(function (g) { return g.W.length >= (r ? 3 : 6); }), n = r ? 4 : SIK[d], B = G.filter(function (g) { return g.W.length >= n - 1; }), Q = [], son = {}; let t = 0;
    while (Q.length < 10 && t++ < 300) {
      const a = B[OY.rast(0, B.length - 1)]; if ((son[a.k] || 0) > (r ? 2 : 1)) continue; const ay = d > 1 && G.find(function (g) { return g.k === YAK[a.k]; }), U = G.filter(function (g) { return OY3.uyar(a.k, g.k); }), b = ay && Math.random() < .7 ? ay : U[OY.rast(0, U.length - 1)]; if (!b) continue; const ms = /meyve|sebze/.test(a.k) && /meyve|sebze/.test(b.k), uy = function (x) { return !ms || OY3.IKI.indexOf(x.s) < 0; }, AW = {}; a.W.forEach(function (x) { AW[x.s] = 1; });
      const f = OY.kar(b.W.filter(function (x) { return !AW[x.s] && uy(x) && !Q.some(function (q) { return q.x.s === x.s; }); }))[0], BW = {}; if (!f) continue; b.W.forEach(function (x) { BW[x.s] = 1; }); const L = OY.kar(a.W.filter(function (x) { return !BW[x.s] && uy(x); })).slice(0, n - 1); if (L.length < n - 1) continue; const S = OY.kar([f].concat(L)); son[a.k] = (son[a.k] || 0) + 1;
      Q.push({ x: f, ciz: function (el) { h('p', { class: 'tr2 buy' }, el, 'Hangisi ötekilerle aynı gruptan değil?'); }, S: S.map(function (x) { return { y: x.s, l: dil, r: r ? x.r : null }; }), d: S.indexOf(f), oku: function () { OY.cal(f); }, son: f.s + ' = ' + f.t + '. Ötekiler: ' + a.ad + '.' });
    }
    return Q;
  }
  return SikliOyun(kok, V, { is: 'fark', ad: 'Farklı Olanı Bul', acik: 'Sözcüklerden biri öteki gruptan. Onu bul.', secim: { ad: 'Seçenekler', liste: [['s', 'Sözcük'], ['r', 'Resim']] }, TUR: 10, BIR: 3, uret: uret, sure: function (d) { return [0, 0, 0, 20, 14][d]; }, dereceler: ['Isınma', 'Kolay', 'Orta', 'Zor', 'Usta'].map(function (a, i) { return { ad: a, acik: function (s) { return (s === 'r' ? 4 : SIK[i]) + ' seçenek' + (i > 1 ? ', birbirine yakın gruplar' : '') + (i > 2 ? ', ' + [20, 14][i - 3] + ' saniye' : ''); } }; }) });
}

/* ---- Sayıyı Bul ---- */
function SayiBul(kok, V) {
  const h = OY.h, dil = V.dil, AR = [[0, 10], [0, 30], [20, 100], [101, 999], [1000, 9999]];
  function uret(d, K) {
    const A = V.ek.say.filter(function (x) { return x[0] >= AR[d][0] && x[0] <= AR[d][1]; }), SL = A.filter(function (x) { return Kaynak.ses(x[2]); }), o = K.sec === 'o' || SL.length < 10, H = o ? A : SL;   /* sesi yoksa okuyarak */
    return OY.kar(H).slice(0, 10).map(function (x) {
      const n = x[0], Y = {}, ek = function (m) { if (m >= 0 && m !== n && m <= (d < 2 ? AR[d][1] : 9999) && (d < 3 || String(m).length === String(n).length)) Y[m] = 1; }, s = String(n); if (d === 0) for (let i = 0; i <= 10; i++) ek(i); else { [n - 1, n + 1, n - 10, n + 10, n - 20, n + 20, +s.split('').reverse().join(''), n + 3, n - 2].forEach(ek); if (s.length > 2) [n + 100, n - 100, +(s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1)), n + 9, n - 9].forEach(ek); if (s.length > 3) [n + 1000, n - 1000].forEach(ek); }
      const S = OY.kar([n].concat(OY.kar(Object.keys(Y).map(Number)).slice(0, d ? 3 : 2)));
      return { x: { s: x[1], t: String(n), h: x[2] }, sinif: 'rakam', ciz: function (el, son) { el.textContent = ''; if (o || son) h('b', { class: 'cum2', lang: dil }, el, x[1]); if (!o || son) OY3.dinle(el, function () { OY3.cal(x[2]); }, son ? null : 'Hangi sayıyı duydun?'); else h('p', { class: 'tr2' }, el, 'Bu hangi sayı?'); }, ciz2: function (el) { this.ciz(el, true); }, S: S.map(function (m) { return { y: String(m) }; }), d: S.indexOf(n), basta: o ? null : function () { OY3.cal(x[2]); }, oku: function () { OY3.cal(x[2]); }, son: x[1] + ' = ' + n };
    });
  }
  return SikliOyun(kok, V, { is: 'sayi', ad: 'Sayıyı Bul', acik: 'Sayıyı dinle ya da oku, rakamla yazılışını bul.', secim: { ad: 'Soru', liste: [['s', 'Dinle'], ['o', 'Oku']] }, TUR: 10, BIR: 2, uret: uret, sure: function (d) { return d === 4 ? 20 : 0; }, dereceler: OY3.der(function (i) { return ['0–10', '0–30', '20–100', 'Üç basamaklı sayılar', 'Dört basamaklı sayılar ve yıllar, 20 saniye'][i]; }) });
}

/* ---- Saat Kaç? ---- */
/* zemin: kullanıcının duvar saati resminden çıkarılan boş kadran (betik/kadran.py) */
function saatKadrani(s, d) { return '<svg viewBox="0 0 100 100" class="kadran" aria-hidden="true"><image href="' + Kaynak.resim('foto/saat-kadran') + '" width="100" height="100"/><path class="ak" d="M50 57V28" transform="rotate(' + (s % 12 * 30 + d / 2) + ' 50 50)"/><path class="yel" d="M50 58V15" transform="rotate(' + d * 6 + ' 50 50)"/><circle cx="50" cy="50" r="2.2"/></svg>'; }
function SaatKac(kok, V) {
  const h = OY.h, dil = V.dil, DK = [[0], [0, 30], [0, 15, 30, 45], [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], [5, 10, 20, 25, 35, 40, 50, 55]], iki = function (n) { return (n < 10 ? '0' : '') + n; };
  function uret(d, K) {
    const H = V.ek.saat.filter(function (x) { return DK[d].indexOf(x[1]) >= 0 && (d < 4 || Kaynak.ses(x[3])); }), k = K.sec === 'k';
    return OY.kar(H.length >= 10 ? H : V.ek.saat.filter(function (x) { return DK[d].indexOf(x[1]) >= 0; })).slice(0, 10).map(function (x) {
      const s = x[0], m = x[1], Y = {}, ek = function (a, b) { a = (a + 11) % 12 + 1; const z = a + ':' + iki(b); if (b < 60 && z !== s + ':' + iki(m)) Y[z] = [a, b]; }; ek(s + 1, m); ek(s - 1, m); if (d) { ek(s, (m + 30) % 60); ek(s + 1, (60 - m) % 60); ek(s, (60 - m) % 60); } else { ek(s + 3, 0); ek(s + 6, 0); } if (d > 1) { ek(s, (m + 15) % 60); ek(s + 1, (m + 45) % 60); } if (d > 2) { ek(s, (m + 5) % 60); ek(s, (m + 55) % 60); }
      const S = OY.kar([[s, m]].concat(OY.kar(Object.keys(Y)).slice(0, 3).map(function (z) { return Y[z]; }))), dog = S.findIndex(function (z) { return z[0] === s && z[1] === m; });
      return { x: { s: x[2], t: s + ':' + iki(m), h: x[3] }, sinif: k ? 'saatler' : 'rakam', ciz: function (el, son) { el.textContent = ''; if (d < 4 || son || !Kaynak.ses(x[3])) h('p', { class: 'cum2', lang: dil }, el, x[2]); OY3.dinle(el, function () { OY3.cal(x[3]); }); }, ciz2: function (el) { this.ciz(el, true); }, S: S.map(function (z) { return { y: z[0] + ':' + iki(z[1]), ic: k ? saatKadrani(z[0], z[1]) : null }; }), d: dog, basta: function () { OY3.cal(x[3]); }, son: x[2] + ' ' + s + ':' + iki(m) };
    });
  }
  return SikliOyun(kok, V, { is: 'saat', ad: 'Saat Kaç?', acik: 'Söylenen saati bul.', secim: { ad: 'Seçenekler', liste: [['k', 'Kadranlı saat'], ['d', 'Rakamlı saat']] }, TUR: 10, BIR: 2, uret: uret, dereceler: OY3.der(function (i) { return ['Tam saatler', 'Tam ve buçuk', 'Çeyrekler', 'Beşer dakika', 'Yalnız dinleyerek, beşer dakika'][i]; }) });
}

/* ---- Ben Neyim? ---- */
function BenNeyim(kok, V) {
  const h = OY.h, dil = V.dil, SIK = [3, 4, 4, 5, 6], DZ = [['a1'], ['a1', 'a2'], ['a2'], ['a2', 'b1'], ['b1', 'b2']];
  function uret(d, K) {
    const r = K.sec === 'r', L = V.ek.ben.map(function (b) { return { k: b[0], g: b[1], x: { s: b[2], t: b[3], r: OY3.res(b[4]), h: b[5] }, C: b[6] }; }).filter(function (b) { return !r || b.x.r; }), H = L.filter(function (b) { return DZ[d].indexOf(b.k) >= 0; });
    return OY.kar(H.length >= 8 ? H : L).slice(0, 8).map(function (b) {
      const A = OY.kar(L.filter(function (y) { return y !== b && y.g === b.g; })), B = OY.kar(L.filter(function (y) { return y.g !== b.g; })), S = OY.kar([b].concat((d > 1 ? A.concat(B) : d ? A.slice(0, 1).concat(B) : B).slice(0, SIK[d] - 1))); let n = 1;
      const q = { x: b.x, ciz: function (el, son) { el.textContent = ''; el.classList.add('ipl'); b.C.forEach(function (c, i) { if (i >= n && !son) return; const s = h('div', { class: 'ip1' }, el), z = simgeli(h('button', { class: 'kucuk', 'aria-label': 'İpucunu dinle' }, s), 'ses'); z.onclick = function () { OY3.cal(c[2]); }; const p = h('p', {}, s); h('b', { lang: dil }, p, c[0]); if (d < 2 || son) h('span', {}, p, c[1]); }); if (n < 3 && !son) h('button', { 'data-is': 'ipucu', class: 'dahaip' }, el, 'Bir ipucu daha (–1 puan)').onclick = function () { n++; q.ciz(el); OY3.cal(b.C[n - 1][2]); }; }, ciz2: function (el) { q.ciz(el, true); }, puan: function () { return 4 - n; }, S: S.map(function (y) { return { y: y.x.s, l: dil, r: r ? y.x.r : null }; }), d: S.indexOf(b), basta: function () { OY3.cal(b.C[0][2]); }, oku: function () { OY.cal(b.x); }, son: b.x.s + ' = ' + b.x.t }; return q;
    });
  }
  return SikliOyun(kok, V, { is: 'ben', ad: 'Ben Neyim?', acik: 'İpuçlarını oku ve dinle, kim ya da ne olduğumu bul. Ne kadar az ipucuyla bulursan o kadar çok puan.', secim: { ad: 'Seçenekler', liste: [['s', 'Sözcük'], ['r', 'Resim']] }, TUR: 8, BIR: 3, uret: uret, dereceler: OY3.der(function (i) { return SIK[i] + ' seçenek, ' + ['ipuçlarının Türkçesi yazar', 'ipuçlarının Türkçesi yazar', 'Türkçesi sonda', 'B1 ipuçları', 'B düzeyi ipuçları'][i]; }) });
}

/* ---- Atasözünü Tamamla ---- */
function Atasozu(kok, V) {
  const h = OY.h, dil = V.dil, SIK = [3, 4, 4, 5, 5], DZ = [['a1', 'a2'], ['a2', 'b1'], ['b1'], ['b1', 'b2'], ['b2', 'c1']];
  function uret(d) {
    const L = V.ek.ata, H = L.filter(function (a) { return DZ[d].indexOf(a[0]) >= 0; }), D = H.length >= 8 ? H : H.concat(OY.kar(L.filter(function (a) { return H.indexOf(a) < 0; })).slice(0, 8 - H.length)), W = L.map(function (a) { return a[2]; }).filter(function (w, i, A) { return A.indexOf(w) === i; });
    return OY.kar(D).slice(0, 8).map(function (a) { const Y = W.filter(function (w) { return w !== a[2] && a[1].indexOf(w) < 0; }), S = OY.kar([a[2]].concat((d > 1 ? OY3.yakin(a[2], Y, String) : OY.kar(Y)).slice(0, SIK[d] - 1))); return { x: { s: a[1], t: a[3], h: a[4] }, ciz: function (el, son) { el.textContent = ''; OY3.bosluklu(el, dil, a[1], a[2], son); if (d < 3 || son) h('p', { class: 'tr2' }, el, a[3]); }, ciz2: function (el) { this.ciz(el, true); }, S: S.map(function (w) { return { y: w, l: dil }; }), d: S.indexOf(a[2]), oku: function () { OY3.cal(a[4]); } }; });
  }
  return SikliOyun(kok, V, { is: 'atasozu', ad: 'Atasözünü Tamamla', acik: 'Atasözündeki eksik sözcüğü bul, sonra bütününü dinle. Altında aynı ya da yakın anlamdaki Türkçesi yazar.', TUR: 8, BIR: 3, uret: uret, dereceler: OY3.der(function (i) { return SIK[i] + ' seçenek' + (i > 2 ? ', Türkçesi sonda' : ''); }) });
}

/* ---- Fiil Çekimi (Gürcüce) / Düzensiz Fiiller (İngilizce) ---- */
function FiilOyunu(kok, V) {
  const h = OY.h, dil = V.dil, F = V.ek.fiil;
  const KS = { n: ['მე', 'შენ', 'ის', 'ჩვენ', 'თქვენ', 'ისინი'], m: ['მე', 'შენ', 'მან', 'ჩვენ', 'თქვენ', 'მათ'], d: ['მე', 'შენ', 'მას', 'ჩვენ', 'თქვენ', 'მათ'] }, TK = ['ben', 'sen', 'o', 'biz', 'siz', 'onlar'], ZM = { s: 'şimdiki zaman', g: 'geçmiş zaman', l: 'gelecek zaman' };
  function uretKa(d) {
    const Q = []; for (const f of OY.kar(F.filter(function (f) { return d === 4 ? f[0] > 3 : f[0] === d + 1; })).concat(OY.kar(F.filter(function (f) { return f[0] === d + 1; })))) { if (Q.length >= 10) break; const i = OY.rast(0, 5), w = f[4][i], Y = OY.kar(f[4].filter(function (z) { return z[0] !== w[0]; })), S = OY.kar([w].concat(d ? Y.slice(0, d > 2 ? 4 : 3) : Y.slice(0, 2))); Q.push(soru(KS[f[2]][i], TK[i] + ' · ' + f[3], ZM[f[1]], w, S, KS[f[2]][i] + ' ' + w[0], TK[i] + ', ' + f[3] + ' (' + ZM[f[1]] + ')')); } return Q;
  }
  function uretEn(d) {
    const Z = [[1], [2], [1, 2], [3], [1, 2, 3]][d], H = F.filter(function (f) { return Z.indexOf(f[0]) >= 0; });
    return OY.kar(H).slice(0, 10).map(function (f) { const k = d < 2 ? 2 : d === 2 ? 3 : OY.rast(2, 3), w = f[k], o = f[5 - k], Y = OY3.yakin(w[0], F.filter(function (y) { return y !== f && y[k][0] !== w[0] && y[k][0] !== o[0] && y[k][0] !== f[1][0]; }), function (y) { return y[k][0]; }).map(function (y) { return y[k]; }).filter(function (y, i, A) { return A.findIndex(function (z) { return z[0] === y[0]; }) === i; }), E = []; if (d && o[0] !== w[0]) E.push(o); if (d && f[1][0] !== w[0] && f[1][0] !== o[0]) E.push(f[1]); const S = OY.kar([w].concat(E.concat(Y).slice(0, d ? 3 : 2))); return soru(f[1][0], f[4], k === 2 ? 'geçmiş zaman biçimi (yesterday)' : 'üçüncü biçim (have + …)', w, S, f[1][0] + ' – ' + f[2][0] + ' – ' + f[3][0], f[4], f[1][1]); });
  }
  function soru(bas, tr, zm, w, S, sn, st, bs) { return { x: { s: sn, t: st, h: w[1] }, ciz: function (el) { h('b', { class: 'soz2', lang: dil }, el, bas); h('p', { class: 'tr2' }, el, tr); h('p', { class: 'zmn' }, el, zm); }, S: S.map(function (z) { return { y: z[0], l: dil }; }), d: S.indexOf(w), basta: function () { OY3.cal(bs); }, oku: function () { OY3.cal(w[1]); }, son: sn }; }
  return SikliOyun(kok, V, dil === 'ka' ? { is: 'fiil', ad: 'Fiil Çekimi', acik: 'Kişiye ve zamana uyan fiil biçimini bul.', TUR: 10, BIR: 3, uret: uretKa, dereceler: OY3.der(function (i) { return ['Şimdiki zaman, sık fiiller', 'Şimdiki zaman, yeni fiiller', 'Düzensiz ve “bana” kalıplı fiiller', 'Geçmiş zaman', 'Geçmiş ve gelecek zaman'][i]; }) } : { is: 'fiil', ad: 'Düzensiz Fiiller', acik: 'Fiilin istenen biçimini bul.', TUR: 10, BIR: 3, uret: uretEn, sure: function (d) { return d === 4 ? 12 : 0; }, dereceler: OY3.der(function (i) { return ['En sık fiiller, geçmiş zaman', 'Geçmiş zaman, 32 fiil', 'Üçüncü biçim (gone, seen…)', 'Zor fiiller, iki biçim', 'Bütün fiiller, 12 saniye'][i]; }) });
}

/* ---- Dinle ve Anla ---- */
function DinleAnla(kok, V) {
  const h = OY.h, dil = V.dil, DZ = [['a1'], ['a1', 'a2'], ['a2', 'b1'], ['b1', 'b2'], ['b2', 'c1', 'c2']], UZ = [[3, 4], [4, 6], [4, 8], [5, 10], [6, 12]], SIK = [3, 3, 4, 4, 5];
  function uret(d) {
    let H = []; DZ[d].forEach(function (k) { H = H.concat(V.cumle[k] || []); }); H = H.filter(function (x) { return Kaynak.ses(x[2]); }); if (H.length < 14) for (const k in V.cumle) H = H.concat(V.cumle[k].filter(function (x) { return Kaynak.ses(x[2]) && H.indexOf(x) < 0; })); let U = H.filter(function (x) { const n = x[0].split(' ').length; return n >= UZ[d][0] && n <= UZ[d][1]; }); if (U.length < 12) U = H; const kel = function (t) { return t.toLocaleLowerCase('tr').replace(/[.,!?]/g, '').split(' '); };
    return OY.kar(U).slice(0, 10).map(function (x) { const a = kel(x[1]), Y = U.filter(function (y) { return y[1] !== x[1] && y[0] !== x[0]; }).map(function (y) { const b = kel(y[1]); return [b.filter(function (w) { return a.indexOf(w) >= 0; }).length * (d ? 1.6 : 0) - Math.abs(a.length - b.length) * .5 + Math.random() * 1.5, y]; }).sort(function (p, q) { return q[0] - p[0]; }).map(function (z) { return z[1][1]; }).filter(function (t, i, A) { return A.indexOf(t) === i; }).slice(0, SIK[d] - 1), S = OY.kar([x[1]].concat(Y)); return { x: { s: x[0], t: x[1], h: x[2] }, ciz: function (el, son) { el.textContent = ''; OY3.dinle(el, function () { OY3.cal(x[2]); }, son ? null : 'Ne duydun?'); if (son) h('p', { class: 'cum2', lang: dil }, el, x[0]); }, ciz2: function (el) { this.ciz(el, true); }, S: S.map(function (t) { return { y: t }; }), sinif: 'uzunsik', d: S.indexOf(x[1]), basta: function () { OY3.cal(x[2]); }, oku: function () { OY3.cal(x[2]); } }; });
  }
  return SikliOyun(kok, V, { is: 'dinleanla', ad: 'Dinle ve Anla', acik: 'Cümleyi dinle, ne dediğini bul. İstediğin kadar yeniden dinleyebilirsin.', TUR: 10, BIR: 3, uret: uret, dereceler: OY3.der(function (i) { return ['Kısa A1 cümleleri', 'A cümleleri', 'A2–B1 cümleleri', 'B cümleleri', 'İleri cümleler'][i] + ', ' + SIK[i] + ' seçenek'; }) });
}

/* ---- Hızlı Göz ---- */
function HizliGoz(kok, V) {
  const h = OY.h, dil = V.dil, MS = [1500, 1000, 700, 450, 280], SIK = [3, 3, 4, 4, 5], BOY = [[2, 5], [3, 6], [4, 8], [5, 10], [6, 13]];
  function uret(d, K) {
    const H = OY.havuz(V.sozcuk, dil, d, { tek: true, en: BOY[d][0], cok: BOY[d][1] }), T = V.sozcuk.filter(function (x) { return Array.from(x.s).every(function (c) { return OY.ALF[dil].indexOf(c) >= 0; }); });
    return OY.ayri(H, 10).map(function (x) { const S = OY.kar([x].concat(OY3.yakin(x.s, T.filter(function (y) { return y.s !== x.s && !y.P.some(function (p) { return x.P.indexOf(p) >= 0; }); }), function (y) { return y.s; }).slice(0, SIK[d] - 1))); let n = 1, b;
      const parla = function () { const e = b; e.textContent = x.s; e.classList.remove('gizli_'); K.sonra(function () { if (e.isConnected && !e.dataset.son) { e.textContent = '?'; e.classList.add('gizli_'); } }, MS[d]); };
      return { x: x, ciz: function (el) { b = h('b', { class: 'soz2 gizli_', lang: dil, 'aria-live': 'off' }, el, '?'); h('button', { 'data-is': 'yine', class: 'dahaip' }, el, 'Yeniden göster (–1 puan)').onclick = function () { n = Math.min(3, n + 1); parla(); }; }, ciz2: function (el) { b.dataset.son = 1; b.textContent = x.s; b.classList.remove('gizli_'); el.querySelector('.dahaip').remove(); }, puan: function () { return 4 - n; }, S: S.map(function (y) { return { y: y.s, l: dil }; }), d: S.indexOf(x), basta: function () { K.sonra(parla, 500); }, oku: function () { OY.cal(x); }, son: x.s + ' = ' + x.t }; });
  }
  return SikliOyun(kok, V, { is: 'hizli', ad: 'Hızlı Göz', acik: 'Sözcük bir an görünüp kaybolur. Hangisi olduğunu bul.', TUR: 10, BIR: 3, uret: uret, dereceler: OY3.der(function (i) { return 'Görünme süresi ' + String(MS[i] / 1000).replace('.', ',') + ' saniye, ' + SIK[i] + ' seçenek'; }) });
}

/* ---- Sepetlere Ayır ---- */
function Sepet(kok, V) {
  const KS = { aile: 'kisiler', ay: 'takvim2', doga: 'agac', ev: 'koltuk', giysi: 'aski', gun: 'plan', hava: 'bulut', hayvan: 'pati', icecek: 'kahve', kus: 'kus', meslek: 'evrakcanta', mevsim: 'gunes', meyve: 'elma', okul: 'mezuniyet', renk: 'palet', sayi: 'sayi', sebze: 'filiz', tasit: 'araba', vucut: 'kulak', yer: 'konum', yiyecek: 'yemek', zaman: 'saat2' };   /* konunun simgesi */
  const h = OY.h, dil = V.dil, KAC = [2, 2, 3, 3, 4], N = [8, 10, 12, 12, 16], BIR = 2, SURE = [0, 0, 0, 80, 80]; let T = null;
  const K = OY.kutu(kok, { is: 'sepet', dil: dil, ad: 'Sepetlere Ayır', acik: 'Sözcüğü uygun sepete sürükle ya da sepete dokun.', dereceler: OY3.der(function (i) { return KAC[i] + ' sepet, ' + N[i] + ' sözcük' + (SURE[i] ? ', ' + SURE[i] + ' saniye' : i ? '' : ', Türkçesi yazar'); }), en: function (d) { return N[d] * BIR; }, basla: basla });
  function basla() {
    const G = OY.kar(V.ek.kat.filter(function (g) { return g[2].length >= 6; })), S = []; for (const g of G) if (S.length < KAC[K.d] && S.every(function (z) { return OY3.uyar(z[0], g[0]); })) S.push(g);
    const say = {}, L = []; S.forEach(function (g) { g[2].forEach(function (w) { say[w[0]] = (say[w[0]] || 0) + 1; }); }); const ms = S.filter(function (g) { return /meyve|sebze/.test(g[0]); }).length > 1, H = S.map(function (g, i) { return OY.kar(g[2].filter(function (w) { return say[w[0]] === 1 && !(ms && OY3.IKI.indexOf(w[0]) >= 0); })).map(function (w) { return { x: OY3.soz(w), i: i }; }); }); for (let k = 0; L.length < N[K.d] && k < 20; k++) H.forEach(function (z) { if (z[k] && L.length < N[K.d]) L.push(z[k]); });
    T = { S: S, L: OY.kar(L), i: 0, R: [], bitti: true }; const a = K.alan; T.y = h('div', { class: 'spk' }, a); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a); const g = h('div', { class: 'sepetler n' + S.length }, a); T.B = S.map(function (z, i) { const b = h('button', { 'data-i': i }, g); if (KS[z[0]]) h('img', { class: 'ks', src: Kaynak.resim('simge/' + KS[z[0]]), alt: '', draggable: 'false' }, b); h('b', {}, b, z[1]); h('span', {}, b); b.onclick = function () { koy(i); }; return b; }); K.dugmeler(a, [['kapat', 'cik', 'Bitir', K.giris]]); K.tus = function (e) { const n = +e.key - 1; if (n >= 0 && n < T.B.length) koy(n); }; if (SURE[K.d]) K.sure(SURE[K.d], sureBitti); tur();
  }
  function tur() {
    const z = T.z = T.L[T.i]; T.bitti = false; K.ust((T.i + 1) + ' / ' + T.L.length); T.y.textContent = ''; const e = T.e = h('div', { class: 'spkart' }, T.y); if (z.x.r && K.d < 2) h('img', { src: z.x.r, alt: '', draggable: 'false' }, e); h('b', { lang: dil }, e, z.x.s); if (!K.d) h('span', {}, e, z.x.t); OY.cal(z.x); let b0 = null;
    const alt = function (v) { return T.B.findIndex(function (b) { const r = b.getBoundingClientRect(); return v.clientX > r.left && v.clientX < r.right && v.clientY > r.top - 20 && v.clientY < r.bottom; }); };
    e.onpointerdown = function (v) { b0 = [v.clientX, v.clientY]; try { e.setPointerCapture(v.pointerId); } catch (x) { } e.classList.add('tut'); }; e.onpointermove = function (v) { if (!b0) return; e.style.transform = 'translate(' + (v.clientX - b0[0]) + 'px,' + (v.clientY - b0[1]) + 'px)'; const i = alt(v); T.B.forEach(function (b, j) { b.classList.toggle('uz', i === j); }); }; e.onpointerup = e.onpointercancel = function (v) { if (!b0) return; b0 = null; e.classList.remove('tut'); e.style.transform = ''; T.B.forEach(function (b) { b.classList.remove('uz'); }); const i = v.type === 'pointerup' ? alt(v) : -1; if (i >= 0) koy(i); };
  }
  function koy(i) { if (T.bitti) return; T.bitti = true; const z = T.z, ok = i === z.i, p = ok ? BIR : 0, b = T.B[z.i]; K.puan(p); T.R.push({ x: z.x, p: p, y: 'yanlış' }); h('i', { lang: dil, class: ok ? null : 'yan' }, b.lastChild, z.x.s); T.B[i].classList.add(ok ? 'ok' : 'yan'); if (!ok) b.classList.add('ok'); T.e.hidden = true; T.y.classList.toggle('bos_', true); K.ilet((ok ? 'Doğru! +2 ' : 'Olmadı, ' + T.S[z.i][1] + ' sepetine. ') + z.x.s + ' = ' + z.x.t, ok ? 'iyi' : 'uyari'); K.sonra(function () { T.B.forEach(function (q) { q.classList.remove('ok', 'yan'); }); T.y.classList.remove('bos_'); T.i++; if (T.i < T.L.length) tur(); else { K.sureDur(); K.bitir(T.R); } }, ok ? 650 : 1700); }
  function sureBitti() { T.bitti = true; for (let j = T.R.length; j < T.L.length; j++) T.R.push({ x: T.L[j].x, p: 0, y: 'süre bitti' }); K.bitir(T.R); }
  K.dis.durum = function () { return T; }; K.dis.koy = koy; return K.dis;
}

/* ---- Sözcük Zinciri ---- */
function SozcukZinciri(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 10, BIR = 3, SIK = [3, 3, 4, 4, 5], ENAZ = [2, 3, 3, 4, 5]; let T = null;
  const TEK = V.sozcuk.filter(function (x) { return Array.from(x.s).length > 1 && Array.from(x.s).every(function (c) { return OY.ALF[dil].indexOf(c) >= 0; }); }), VAR = {}, BAS = {}; TEK.forEach(function (x) { VAR[x.s] = x; (BAS[x.s[0]] = BAS[x.s[0]] || []).push(x); });
  const sonh = function (s) { return dil === 'ka' && s.length > 2 && s[s.length - 1] === 'ი' && 'აეიოუ'.indexOf(s[s.length - 2]) < 0 ? s.length - 2 : s.length - 1; };
  const K = OY.kutu(kok, { is: 'zincir', dil: dil, ad: 'Sözcük Zinciri', acik: 'Her sözcük, öncekinin renkli harfiyle başlar.' + (dil === 'ka' ? ' Gürcücede adların çoğu “ი” ile bittiği için sondaki “ი” sayılmaz, ondan önceki harfe bakılır.' : ' Renkli harf, sözcüğün son harfidir.'), secim: { ad: 'Nasıl?', liste: [['s', 'Seçerek'], ['y', 'Yazarak']] }, dereceler: OY3.BES.map(function (a, i) { return { ad: a, acik: function (s) { return s === 'y' ? 'En az ' + ENAZ[i] + ' harfli sözcükler' + (i > 2 ? ', 45 saniye' : '') : SIK[i] + ' seçenek' + (i > 2 ? ', 12 saniye' : ''); } }; }), en: function () { return TUR * BIR; }, basla: basla });
  function uygun(c, en) { return (BAS[c] || []).filter(function (x) { return !T.K_[x.s] && Array.from(x.s).length >= (en || 2); }); }
  const gider = function (x) { return uygun(x.s[sonh(x.s)]).length > 3; };
  function basla() { T = { Z: [], K_: {}, R: [], i: 0 }; const H = OY.kar(OY.havuz(V.sozcuk, dil, K.d, { tek: true, en: 3, cok: 9 })), x = H.find(gider) || H[0]; ekle(x); const a = K.alan; T.zn = h('div', { class: 'zinc', lang: dil }, a); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, 'İlk sözcük: ' + x.s + ' = ' + x.t); T.o = h('div', {}, a); T.alt = h('div', {}, a); K.sonra(function () { OY.cal(x); }, 200); tur(); }
  function ekle(x) { T.K_[x.s] = 1; T.Z.push(x); }
  function ciz() { T.zn.textContent = ''; T.Z.slice(-4).forEach(function (x) { const i = sonh(x.s), e = h('span', {}, T.zn); e.append(x.s.slice(0, i)); h('b', {}, e, x.s[i]); e.append(x.s.slice(i + 1)); }); }
  function tur() {
    const o = T.Z[T.Z.length - 1], c = T.c = o.s[sonh(o.s)]; T.bitti = false; ciz(); K.ust((T.i + 1) + ' / ' + TUR); T.o.textContent = ''; T.alt.textContent = ''; const H = {}; OY.havuz(V.sozcuk, dil, K.d, { tek: true, cok: 10 }).forEach(function (x) { H[x.s] = 1; });
    if (K.sec === 's') {
      let D = uygun(c).filter(gider); const E = D.filter(function (x) { return H[x.s]; }); if (E.length) D = E; if (!D.length) D = uygun(c); const d = T.d = D[OY.rast(0, D.length - 1)], son = o.s[o.s.length - 1], Y = OY.kar(Object.keys(H)).filter(function (s) { return VAR[s] && s[0] !== c && !T.K_[s]; }), yk = Y.filter(function (s) { return s[0] === o.s[0] || s[0] === son || s[s.length - 1] === c; }), S = OY.kar([d].concat((K.d > 1 ? yk.concat(Y) : Y).filter(function (s, i, A) { return A.indexOf(s) === i; }).slice(0, SIK[K.d] - 1).map(function (s) { return VAR[s]; }))); const g = T.g = h('div', { class: 'siklar' }, T.o); S.forEach(function (x) { const b = h('button', { lang: dil, 'data-d': x === d ? 1 : 0 }, g, x.s); b.onclick = function () { cevap(x === d ? x : null, b); }; }); K.tus = function (e) { const n = +e.key - 1; if (n >= 0 && g.children[n]) g.children[n].click(); }; if (K.d > 2) K.sure(12, function () { cevap(null, null); });
    } else {
      T.y = ''; T.kt = h('div', { class: 'yazi_', lang: dil, 'aria-live': 'polite' }, T.o); const k = OY.klavye(T.o, dil, function (z) { harf(z); }); T.kl = k; yaz(); K.dugmeler(T.o, [['sil', 'sil', 'Sil', function () { if (Array.from(T.y).length > 1) { T.y = Array.from(T.y).slice(0, -1).join(''); yaz(); } }], ['ampul', 'ipucu', 'Bir sözcük göster', function () { const D = uygun(c, ENAZ[K.d]).filter(gider); cevap(null, null, OY.kar(D.length ? D : uygun(c))[0]); }], [null, 'ekle', 'Zincire ekle', dene, true]]);
      K.tus = function (e) { if (e.key === 'Enter') { e.preventDefault(); dene(); } else if (e.key === 'Backspace') { e.preventDefault(); T.o.querySelector('[data-is=sil]').click(); } else harf(e.key.toLowerCase(), e); }; if (K.d > 2) K.sure(45, function () { cevap(null, null, OY.kar(uygun(c))[0]); });
    }
    K.dugmeler(T.alt, [['kapat', 'cik', 'Bitir', K.giris]]);
  }
  function harf(z, e) { if (T.bitti || OY.ALF[dil].indexOf(z) < 0 || z.length !== 1 || Array.from(T.y).length > 15) return; if (e) e.preventDefault(); T.y += z; yaz(); }
  function yaz() { if (!T.y) T.y = T.c; T.kt.textContent = T.y; }
  function dene() { if (T.bitti) return; const x = VAR[T.y]; if (!x) { K.ilet('“' + T.y + '” sözlükte yok, başka bir sözcük dene.', 'uyari'); return; } if (T.K_[x.s]) { K.ilet('Bu sözcük zincirde var.', 'uyari'); return; } if (Array.from(x.s).length < ENAZ[K.d]) { K.ilet('En az ' + ENAZ[K.d] + ' harfli bir sözcük yaz.', 'uyari'); return; } cevap(x, null); }
  function cevap(x, b, goster) {
    if (T.bitti) return; T.bitti = true; K.sureDur(); const p = x ? BIR : 0, y = x || goster || T.d; K.puan(p); T.R.push({ x: y, p: p, y: b ? 'yanlış' : goster ? 'gösterildi' : 'süre bitti' }); ekle(y); if (T.g && K.sec === 's') for (const q of T.g.children) { q.disabled = true; if (q.dataset.d === '1') q.classList.add('ok'); else if (q === b) q.classList.add('yan'); } K.ilet((x ? 'Doğru! +3 ' : b ? 'Olmadı. ' : '') + y.s + ' = ' + y.t, x ? 'iyi' : 'uyari'); OY.cal(y); ciz(); T.i++;
    K.sonra(function () { if (T.i >= TUR) { K.bitir(T.R); return; } if (!uygun(y.s[sonh(y.s)]).length) { const H = OY.kar(TEK).find(function (z) { return !T.K_[z.s] && gider(z); }); ekle(H); K.ilet('Bu harfle başlayan sözcük kalmadı, yeni sözcük: ' + H.s + ' = ' + H.t); } tur(); }, x ? 1300 : 2200);
  }
  K.dis.durum = function () { return T; }; K.dis.uygun = uygun; K.dis.gider = gider; K.dis.yazdir = function (s) { T.y = s; yaz(); dene(); }; return K.dis;
}

/* ---- Parçaları Birleştir ---- */
function ParcaBirlestir(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 3, N = [2, 3, 3, 4, 4], TAM = 4, BOY = [[4, 6], [5, 7], [6, 8], [7, 10], [8, 13]]; let T = null;
  const K = OY.kutu(kok, { is: 'parca', dil: dil, ad: 'Parçaları Birleştir', acik: 'Sözcüklerin parçaları karışmış. Türkçesi verilen sözcüğü parçalarına sırayla dokunarak kur.', en: function (d) { return TUR * N[d] * TAM; }, dereceler: OY3.der(function (i) { return 'Bir arada ' + N[i] + ' sözcük, ' + BOY[i][0] + '–' + BOY[i][1] + ' harf'; }), basla: basla });
  function bol(s) {
    if (dil === 'ka') { const M = s.match(/[^აეიოუ]*[აეიოუ]/g) || [s], kal = s.slice(M.join('').length); M[M.length - 1] += kal; for (let i = 1; i < M.length; i++) if (/^[რლნმსშვბდ][^აეიოუ]/.test(M[i]) && !/^მ[^აეიოუ]{2}/.test(M[i])) { M[i - 1] += M[i][0]; M[i] = M[i].slice(1); } return M; }
    const P = []; let i = 0; while (i < s.length) { let n = s.length - i <= 3 ? s.length - i : s.length - i === 4 ? 2 : OY.rast(2, 3); P.push(s.slice(i, i + n)); i += n; } return P;
  }
  function basla() { const H = OY.havuz(V.sozcuk, dil, K.d, { tek: true, en: BOY[K.d][0], cok: BOY[K.d][1] }).map(function (x) { return { x: x, P: bol(x.s) }; }).filter(function (z) { return z.P.length > 1 && z.P.length < 7; }), A = OY.ayri(H.map(function (z) { return z.x; }), TUR * N[K.d]); T = { L: A.map(function (x) { return { x: x, P: H.find(function (z) { return z.x === x; }).P }; }), i: 0, R: [] }; tur(); }
  function tur() {
    const a = K.alan, L = T.Y = T.L.slice(T.i * N[K.d], (T.i + 1) * N[K.d]); a.textContent = ''; K.ust((T.i + 1) + ' / ' + TUR); T.bitti = false; const u = h('div', { class: 'psat' }, a); L.forEach(function (z) { z.k = 0; z.p = TAM; z.ok = false; const b = z.b = h('button', {}, u); if (z.x.r && K.d < 3) h('img', { src: z.x.r, alt: '', draggable: 'false' }, b); h('span', {}, b, z.x.t); z.e = h('b', { lang: dil }, b); z.P.forEach(function () { h('i', {}, z.e); }); b.onclick = function () { if (!z.ok) sec(z); }; });
    K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, 'Seçili sözcüğün parçalarına sırayla dokun.'); T.g = h('div', { class: 'hav2 par', lang: dil }, a); let P = []; L.forEach(function (z) { P = P.concat(z.P); }); T.B = OY.kar(P).map(function (p) { const b = h('button', { 'data-p': p }, T.g, p); b.onclick = function () { koy(b); }; return b; }); T.alt = h('div', {}, a); K.dugmeler(T.alt, [['ampul', 'ipucu', 'Sıradaki parça', ipucu], ['kapat', 'cik', 'Bitir', K.giris]]); sec(L[0]);
  }
  function sec(z) { T.z = z; T.Y.forEach(function (y) { y.b.setAttribute('aria-pressed', String(y === z)); }); }
  function koy(b) {
    const z = T.z; if (T.bitti || b.disabled || z.ok) return; if (b.dataset.p !== z.P[z.k]) { z.p = Math.max(1, z.p - 1); b.classList.add('sal_'); K.sonra(function () { b.classList.remove('sal_'); }, 400); K.ilet('Bu parça buraya uymuyor, 1 puan eksildi.', 'uyari'); return; }
    b.disabled = true; z.e.children[z.k].textContent = b.dataset.p; z.e.children[z.k].className = 'dolu'; z.k++; if (z.k < z.P.length) return; z.ok = true; z.b.classList.add('ok'); K.puan(z.p); T.R.push({ x: z.x, p: z.p }); K.ilet(z.x.s + ' = ' + z.x.t + '  +' + z.p, 'iyi'); OY.cal(z.x); const y = T.Y.find(function (q) { return !q.ok; }); if (y) { sec(y); return; }
    T.bitti = true; T.alt.textContent = ''; K.dugmeler(T.alt, [[null, 'sonraki', T.i + 1 < TUR ? 'Sonraki' : 'Sonucu gör', function () { T.i++; if (T.i < TUR) tur(); else K.bitir(T.R); }, true]]);
  }
  function ipucu() { const z = T.z; if (T.bitti || z.ok) return; z.p = Math.max(1, z.p - 1); K.ilet('Parça yerine kondu, 1 puan eksildi.'); koy(T.B.find(function (b) { return !b.disabled && b.dataset.p === z.P[z.k]; })); }
  K.dis.durum = function () { return T; }; K.dis.koy = koy; K.dis.bol = bol; return K.dis;
}

/* ---- Gizli Sözcük ---- */
function GizliSozcuk(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 3, HAK = 6, TAM = 5, BOY = [[3, 4], [4, 4], [5, 5], [6, 6], [7, 7]]; let T = null;
  const K = OY.kutu(kok, { is: 'gizli', dil: dil, ad: 'Gizli Sözcük', acik: 'Gizli sözcüğü altı denemede bul. Yeşil: harf doğru yerde. Sarı: harf var ama başka yerde. Gri: harf yok.', en: function () { return TUR * TAM; }, dereceler: OY3.der(function (i) { return ['3–4 harf', '4 harf', '5 harf', '6 harf', '7 harf'][i] + (i < 2 ? ', Türkçesi yazar' : ', Türkçesi istersen açılır'); }), basla: function () { T = { L: OY.ayri(OY.havuz(V.sozcuk, dil, K.d, { tek: true, en: BOY[K.d][0], cok: BOY[K.d][1] }), TUR), i: 0, R: [] }; tur(); } });
  function tur() {
    const x = T.x = T.L[T.i], a = K.alan; a.textContent = ''; K.ust((T.i + 1) + ' / ' + T.L.length); T.H = Array.from(x.s); T.s = 0; T.y = []; T.ek = 0; T.bitti = false; T.ip = h('div', { class: 'gzip' }, a); if (K.d < 2) h('p', {}, T.ip, x.t); else { const b = h('button', { 'data-is': 'turkce', class: 'dahaip' }, T.ip, 'Türkçesini göster (–1 puan)'); b.onclick = function () { T.ek = 1; T.ip.textContent = ''; h('p', {}, T.ip, x.t); }; }
    const g = h('div', { class: 'gzt', lang: dil }, a); g.style.setProperty('--n', T.H.length); T.S = []; for (let i = 0; i < HAK; i++) { const r = h('div', {}, g); T.S.push(T.H.map(function () { return h('span', {}, r); })); } K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a, 'İstediğin harfleri deneyebilirsin.'); T.k = OY.klavye(a, dil, harf); T.alt = h('div', {}, a); K.dugmeler(T.alt, [['sil', 'sil', 'Sil', sil], ['kapat', 'cik', 'Bitir', K.giris], [null, 'dene', 'Dene', dene, true]]);
    K.tus = function (e) { if (T.bitti) { if (e.key === 'Enter') { e.preventDefault(); T.alt.querySelector('[data-is=sonraki]').click(); } return; } if (e.key === 'Enter') { e.preventDefault(); dene(); } else if (e.key === 'Backspace') { e.preventDefault(); sil(); } else if (T.k.B[e.key.toLowerCase()]) { e.preventDefault(); harf(e.key.toLowerCase()); } };
  }
  function yaz() { T.S[T.s].forEach(function (e, i) { e.textContent = T.y[i] || ''; e.classList.toggle('dolu', !!T.y[i]); }); }
  function harf(c) { if (T.bitti || T.y.length >= T.H.length) return; T.y.push(c); yaz(); }
  function sil() { if (T.bitti) return; T.y.pop(); yaz(); }
  function dene() {
    if (T.bitti) return; if (T.y.length < T.H.length) { K.ilet(T.H.length + ' harf yaz.', 'uyari'); return; } const kal = T.H.slice(), D = T.y.map(function (c, i) { if (c === T.H[i]) { kal[i] = null; return 2; } return 0; }); T.y.forEach(function (c, i) { if (D[i]) return; const j = kal.indexOf(c); if (j >= 0) { kal[j] = null; D[i] = 1; } });
    T.S[T.s].forEach(function (e, i) { e.className = ['gri', 'sari', 'yesil'][D[i]]; e.setAttribute('aria-label', T.y[i] + ', ' + ['yok', 'başka yerde', 'doğru yerde'][D[i]]); const b = T.k.B[T.y[i]], o = +(b.dataset.o || -1); if (D[i] > o) { b.dataset.o = D[i]; b.className = ['yok', 'sari', 'var'][D[i]]; } });
    const ok = D.every(function (z) { return z === 2; }); T.s++; T.y = []; if (ok || T.s >= HAK) { son(ok); return; } K.ilet((HAK - T.s) + ' hakkın kaldı.');
  }
  function son(ok) { T.bitti = true; const p = ok ? Math.max(1, (T.s <= 3 ? 5 : 8 - T.s) - T.ek) : 0; K.puan(p); T.R.push({ x: T.x, p: p, y: 'bulunamadı' }); K.ilet((ok ? 'Buldun! +' + p + ' ' : 'Gizli sözcük: ') + T.x.s + ' = ' + T.x.t, ok ? 'iyi' : 'uyari'); K.sonra(function () { OY.cal(T.x); }, 200); T.k.el.hidden = true; T.alt.textContent = ''; K.dugmeler(T.alt, [[null, 'sonraki', T.i + 1 < T.L.length ? 'Sonraki sözcük' : 'Sonucu gör', function () { T.i++; if (T.i < T.L.length) tur(); else K.bitir(T.R); }, true]]); }
  K.dis.durum = function () { return T; }; K.dis.harf = harf; K.dis.dene = dene; return K.dis;
}

/* ---- Sıraya Diz ---- */
function SirayaDiz(kok, V) {
  const h = OY.h, dil = V.dil, TUR = 5, TAM = 4, KAC = [4, 5, 6, 7, 8]; let T = null; const G = {}; V.ek.kat.forEach(function (g) { G[g[0]] = g[2].map(OY3.soz); }); const SY = V.ek.say.map(function (x) { return { n: x[0], s: x[1], t: String(x[0]), h: x[2] }; });
  const K = OY.kutu(kok, { is: 'sirala', dil: dil, ad: 'Sıraya Diz', acik: 'Sözcüklere doğru sırayla dokun: sayılar küçükten büyüğe; günler, aylar ve mevsimler takvimdeki sırasıyla.', en: function () { return TUR * TAM; }, dereceler: OY3.der(function (i) { return ['1–10, günler, mevsimler', '1–20, günler, aylar', '1–100, aylar, zaman birimleri', 'Yüzlük sayılar, aylar', 'Büyük sayılar, bütün yıl'][i]; }), basla: function () { T = { i: 0, R: [], tur_: OY.kar([0, 1, 2]).concat(OY.kar([0, 1, 2])) }; tur(); } });
  function kume(d, z) {
    const n = KAC[d], say = function (a, b) { return { ad: 'Küçükten büyüğe', L: OY.kar(SY.filter(function (x) { return x.n >= a && x.n <= b; })).slice(0, n).sort(function (p, q) { return p.n - q.n; }) }; }, kes = function (k, ad, m) { const A = G[k], c = Math.min(m || n, A.length), b = OY.rast(0, A.length - c); return { ad: ad, L: A.slice(b, b + c) }; };
    const M = [[say(1, 10), kes('gun', 'Haftanın günleri, pazartesiden başlayarak'), kes('mevsim', 'Mevsimler, ilkbahardan başlayarak')], [say(1, 20), kes('gun', 'Haftanın günleri, pazartesiden başlayarak'), kes('ay', 'Aylar, yılın başından')], [say(10, 100), kes('ay', 'Aylar, yılın başından'), kes('zaman', 'Kısadan uzuna zaman birimleri')], [say(101, 999), kes('ay', 'Aylar, yılın başından'), kes('gun', 'Haftanın günleri, pazartesiden başlayarak')], [say(1000, 9999), kes('ay', 'Aylar, yılın başından', 12), kes('zaman', 'Kısadan uzuna zaman birimleri')]]; return M[d][z];
  }
  function tur() {
    const q = T.q = kume(K.d, T.tur_[T.i]), a = K.alan; a.textContent = ''; T.k = 0; T.p = TAM; T.bitti = false; K.ust((T.i + 1) + ' / ' + TUR); h('p', { class: 'tr2 buy' }, a, q.ad); T.o = h('ol', { class: 'dizi', lang: dil }, a); q.L.forEach(function () { h('li', {}, T.o); }); K.il = h('div', { class: 'ileti', 'aria-live': 'polite' }, a); let S = OY.kar(q.L); while (S.every(function (x, i) { return x === q.L[i]; })) S = OY.kar(S); const g = h('div', { class: 'siklar sr' }, a); T.B = S.map(function (x) { const b = h('button', { lang: dil }, g, x.s); b.x = x; b.onclick = function () { bas(b); }; return b; }); T.alt = h('div', {}, a); K.dugmeler(T.alt, [['kapat', 'cik', 'Bitir', K.giris]]);
  }
  function bas(b) {
    if (T.bitti || b.disabled) return; const x = b.x; if (x !== T.q.L[T.k]) { T.p = Math.max(0, T.p - 1); b.classList.add('yan'); K.sonra(function () { b.classList.remove('yan'); }, 500); K.ilet('Sırası bu değil: ' + x.s + ' = ' + x.t, 'uyari'); return; }
    const l = T.o.children[T.k]; l.textContent = x.s; l.className = 'dolu'; b.disabled = true; b.classList.add('git_'); OY.cal(x); T.k++; K.ilet(x.s + ' = ' + x.t, 'iyi'); if (T.k < T.q.L.length) return; T.bitti = true; K.puan(T.p); T.R.push({ x: { s: T.q.L.map(function (z) { return z.s; }).join(', '), t: T.q.ad }, p: T.p, y: '0' }); K.ilet('Sıra tamam! +' + T.p, 'iyi'); T.alt.textContent = ''; K.dugmeler(T.alt, [[null, 'sonraki', T.i + 1 < TUR ? 'Sıradaki' : 'Sonucu gör', function () { T.i++; if (T.i < TUR) tur(); else K.bitir(T.R); }, true]]);
  }
  K.dis.durum = function () { return T; }; K.dis.bas = bas; return K.dis;
}
