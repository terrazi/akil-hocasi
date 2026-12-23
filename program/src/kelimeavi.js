/* Kelime Avı: harf tablosuna sözcük gizler. Sözcükler sağa, aşağı ve çapraz yerleşir. */
function kaUret(dil, kel, tohum, n) {
  const r = Rast(tohum), H = DIL_HARF[dil], g = bmBos(n, n), yer = []; BM_DIL = dil;
  r.shuffle(kel).map(function (x) { return { s: bmHarf(x.s), t: x.t }; }).filter(function (x) { return x.s.length >= 3 && x.s.length <= n; })
    .filter(function (x, i, a) { return !a.some(function (y, j) { return j !== i && y.s !== x.s && y.s.indexOf(x.s) >= 0; }); })
    .slice(0, 10).forEach(function (x) {
      for (let d = 0; d < 300; d++) {
        const y = [[0, 1], [1, 0], [1, 1]][r.int(0, 2)], a = r.int(0, n - 1), b = r.int(0, n - 1), L = x.s.length - 1;
        if (a + y[0] * L >= n || b + y[1] * L >= n) continue;
        if (!x.s.split('').every(function (h, i) { const q = g[a + y[0] * i][b + y[1] * i]; return !q || q === h; })) continue;
        x.s.split('').forEach(function (h, i) { g[a + y[0] * i][b + y[1] * i] = h; }); yer.push({ s: x.s, t: x.t, r: a, c: b, y: y }); break;
      }
    });
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (!g[a][b]) g[a][b] = H[r.int(0, H.length - 1)];
  return { g: g, yer: yer };
}
