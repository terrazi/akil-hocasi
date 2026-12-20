/* ============================================================================================================
   BOYAMA — ortak eğri yardımcısı (mandala bezemeleri kullanır). Boyama resimleri artık kodla çizilmez:
   art/boyama_cizim/*.webp içindeki çizgi resimler (BOYAMA_CIZIM) kullanılır.
   ============================================================================================================ */
/* MANTIK-BAS */
function czEgri(n, kapali, g) {                                      /* Catmull-Rom eğrisini kübik Bézier'e çevirir */
  g = g === undefined ? 1 : g; const m = n.length; if (m < 3) return 'M' + n.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L');
  const al = function (i) { return kapali ? n[(i + m) % m] : n[Math.max(0, Math.min(m - 1, i))]; };
  let d = 'M' + n[0][0].toFixed(1) + ' ' + n[0][1].toFixed(1);
  const son = kapali ? m : m - 1;
  for (let i = 0; i < son; i++) {
    const p0 = al(i - 1), p1 = al(i), p2 = al(i + 1), p3 = al(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * g, p1[1] + (p2[1] - p0[1]) / 6 * g];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6 * g, p2[1] - (p3[1] - p1[1]) / 6 * g];
    d += 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
  }
  return d + (kapali ? 'z' : '');
}
/* MANTIK-SON */
