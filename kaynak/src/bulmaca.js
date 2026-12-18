/* ===== Teneffüs Arası · BULMACALAR (kare bulmaca üreteci) =====
   Kelimeler ortak havuzdan (KELIME) gelir. Izgara tohumla üretilir; her bulmaca aynı tohumda hep aynı çıkar.
   Yerleştirme kuralı: kelime ya boş hücrelere konur ya da var olan harfle kesişir; komşu hücrelerde istenmeyen
   yan yana dizilişler oluşmaz (kelimenin iki ucu boş kalır, kesişmeyen harflerin yanları boş kalır). */
/* MANTIK-BAS */
const BM_EN = 13, BM_BOY = 13;                                   /* ızgara en çok bu kadar büyür */
function bmHarf(s) { return s.toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ]/g, ''); }
function bmBos(en, boy) { const g = []; for (let r = 0; r < boy; r++) g.push(new Array(en).fill('')); return g; }
/* kelimeyi (r, c) noktasından yatay (yon 0) ya da dikey (yon 1) koymak uygun mu? dönen değer: kesişme sayısı, -1 uygunsuz */
function bmUygun(g, k, r, c, yon) {
  const en = g[0].length, boy = g.length, n = k.length, dr = yon ? 1 : 0, dc = yon ? 0 : 1;
  if (r < 0 || c < 0 || r + dr * (n - 1) >= boy || c + dc * (n - 1) >= en) return -1;
  const or = r - dr, oc = c - dc, sr = r + dr * n, sc = c + dc * n;                    /* kelimenin iki ucu boş olmalı */
  if (or >= 0 && oc >= 0 && g[or][oc]) return -1;
  if (sr < boy && sc < en && g[sr][sc]) return -1;
  let kesis = 0;
  for (let i = 0; i < n; i++) {
    const y = r + dr * i, x = c + dc * i, h = g[y][x];
    if (h) { if (h !== k[i]) return -1; kesis++; continue; }
    const a = yon ? [[y, x - 1], [y, x + 1]] : [[y - 1, x], [y + 1, x]];               /* kesişmeyen harfin yanları boş olmalı */
    for (let j = 0; j < 2; j++) { const p = a[j]; if (p[0] >= 0 && p[1] >= 0 && p[0] < boy && p[1] < en && g[p[0]][p[1]]) return -1; }
  }
  return kesis;
}
function bmKoy(g, k, r, c, yon) { for (let i = 0; i < k.length; i++) g[r + (yon ? i : 0)][c + (yon ? 0 : i)] = k[i]; }
/* tohumdan bulmaca üretir: {g: ızgara, kelimeler: [{s, t, r, c, yon, no}], en, boy, soldan: [...], yukaridan: [...]} */
function bmUret(havuz, tohum, hedef) {
  const r0 = Rast(tohum), liste = [];
  const gor = {};
  r0.shuffle(havuz).forEach(function (x) { const s = bmHarf(x.s); if (s.length >= 3 && s.length <= 11 && !gor[s]) { gor[s] = 1; liste.push({ s: s, t: x.t }); } });
  liste.sort(function (a, b) { return b.s.length - a.s.length; });
  const g = bmBos(BM_EN, BM_BOY), konan = [];
  const ilk = liste.shift(); if (!ilk) return null;
  const r = Math.floor(BM_BOY / 2), c = Math.max(0, Math.floor((BM_EN - ilk.s.length) / 2));
  bmKoy(g, ilk.s, r, c, 0); konan.push({ s: ilk.s, t: ilk.t, r: r, c: c, yon: 0 });
  const n = hedef || 12;
  for (let tur = 0; tur < 3 && konan.length < n; tur++) {
    for (let i = 0; i < liste.length && konan.length < n; i++) {
      const k = liste[i]; if (!k || gor[k.s] === 2) continue;
      let en = null;
      for (let y = 0; y < BM_BOY; y++) for (let x = 0; x < BM_EN; x++) {
        const h = g[y][x]; if (!h) continue;
        for (let j = 0; j < k.s.length; j++) {
          if (k.s[j] !== h) continue;
          [0, 1].forEach(function (yon) {
            const rr = yon ? y - j : y, cc = yon ? x : x - j, ks = bmUygun(g, k.s, rr, cc, yon);
            if (ks > 0) { const puan = ks * 10 + k.s.length - Math.abs(rr - BM_BOY / 2) - Math.abs(cc - BM_EN / 2); if (!en || puan > en.p) en = { r: rr, c: cc, yon: yon, p: puan }; }
          });
        }
      }
      if (en) { bmKoy(g, k.s, en.r, en.c, en.yon); konan.push({ s: k.s, t: k.t, r: en.r, c: en.c, yon: en.yon }); gor[k.s] = 2; }
    }
  }
  if (konan.length < 6) return null;
  /* ızgarayı dolu alana kırp */
  let r1 = BM_BOY, r2 = -1, c1 = BM_EN, c2 = -1;
  for (let y = 0; y < BM_BOY; y++) for (let x = 0; x < BM_EN; x++) if (g[y][x]) { if (y < r1) r1 = y; if (y > r2) r2 = y; if (x < c1) c1 = x; if (x > c2) c2 = x; }
  const boy = r2 - r1 + 1, en = c2 - c1 + 1, gg = bmBos(en, boy);
  for (let y = 0; y < boy; y++) for (let x = 0; x < en; x++) gg[y][x] = g[y + r1][x + c1];
  konan.forEach(function (k) { k.r -= r1; k.c -= c1; });
  /* numaralandırma: soldan sağa, yukarıdan aşağı */
  let no = 0; const numara = bmBos(en, boy), soldan = [], yukaridan = [];
  for (let y = 0; y < boy; y++) for (let x = 0; x < en; x++) {
    if (!gg[y][x]) continue;
    const solBas = (x === 0 || !gg[y][x - 1]) && x + 1 < en && gg[y][x + 1];
    const ustBas = (y === 0 || !gg[y - 1][x]) && y + 1 < boy && gg[y + 1][x];
    if (solBas || ustBas) {
      no++; numara[y][x] = no;
      if (solBas) { const k = konan.filter(function (a) { return a.yon === 0 && a.r === y && a.c === x; })[0]; if (k) { k.no = no; soldan.push(k); } }
      if (ustBas) { const k = konan.filter(function (a) { return a.yon === 1 && a.r === y && a.c === x; })[0]; if (k) { k.no = no; yukaridan.push(k); } }
    }
  }
  return { g: gg, en: en, boy: boy, numara: numara, kelimeler: konan, soldan: soldan, yukaridan: yukaridan };
}
/* MANTIK-SON */

/* 100 bulmaca: konu + tohum. Aynı tohum hep aynı bulmacayı üretir, bu yüzden ızgaraları saklamaya gerek yoktur. */
const BULMACA = (function () {
  const l = [], konular = ['Hayvanlar', 'Meyve ve Sebze', 'Okul', 'Doğa', 'Ev ve Eşyalar', 'Taşıtlar ve Meslekler', 'Vücudumuz ve Sağlık', 'Türkiye ve Dünya', 'Yiyecek ve Günlük Hayat'];
  konular.forEach(function (konu, ki) { for (let i = 0; i < 9; i++) l.push({ ad: konu + ' ' + (i + 1), konu: konu, tohum: (ki + 1) * 7919 + i * 131 + 17, hedef: 10 + (i % 4) }); });
  for (let i = 0; i < 19; i++) l.push({ ad: 'Karışık ' + (i + 1), konu: '', tohum: 90001 + i * 313, hedef: 11 + (i % 4) });
  return l;
})();
function bmBulmaca(i) {
  const b = BULMACA[i]; if (!b) return null;
  const havuz = b.konu ? KELIME.filter(function (x) { return x.k === b.konu; }) : KELIME;
  for (let d = 0; d < 6; d++) { const s = bmUret(havuz, b.tohum + d * 1009, b.hedef); if (s) { s.ad = b.ad; s.konu = b.konu || 'Karışık'; s.no = i; return s; } }
  return null;
}
