/* Dokunulan sözcüğün anlamı: SozAnlam(S, dil, w) → [Türkçesi, not?] | null. Oku, ders ve diyalog aynı kuralı kullanır. */
function SozAnlam(S, dil, w) {
  if (!S || !w) return null;
  const al = function (x) { return Object.prototype.hasOwnProperty.call(S, x) ? S[x] : null; }, tek = function (x) { return al(x) || al(x.toLowerCase()) || al(x.toLowerCase().replace(/['’]/g, 'ʼ')) || al(x.toLowerCase().replace(/[ʼ’]/g, "'")) || al(x.charAt(0).toUpperCase() + x.slice(1)); };
  let x = tek(w); if (x) return x; let m;
  if (dil === 'ka') {
    if (/^[ა-ჰ]$/.test(w)) return ['harf'];
    if ((m = w.match(/^(.+)-(თქო|მეთქი)$/)) && (x = tek(m[1]))) return [x[0] + (m[2] === 'თქო' ? ' (“…” de, diye söyle)' : ' (“…” dedim)'), m[1] + ' + ' + m[2]];
  } else {
    if (/^[A-Za-z]$/.test(w)) return ['harf'];
    if ((m = w.match(/^(.+)['’ʼ]s$/)) && (x = tek(m[1]))) return [x[0] + ' (iyelik: -in, -nin)', m[1]];
  }
  if (w.indexOf('-') > 0) { if ((x = tek(w.replace(/-/g, '')))) return [x[0], w.replace(/-/g, '')]; const p = w.split('-'), y = p.map(function (a) { return a.length > 1 ? tek(a) : null; }); if (y.every(Boolean)) return [y.map(function (a) { return a[0].split(/[,(]/)[0].trim(); }).join(' + '), p.join(' + ')]; }   /* birleşik sözcük: parçalarının anlamı */
  return dil === 'en' && /^[A-ZÀ-Þ]/.test(w) ? ['özel ad'] : null;
}
