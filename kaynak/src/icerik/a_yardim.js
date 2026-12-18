/* ===== içerik yazımını kısaltan yardımcı ===== */
/* kKonu(id, sinif, ders, birim, ad, cikti, turler, bolumler)
   bolumler: [ [baslikB, [[metin, etiket], ...], [ozetMetni, ozetEtiketi]], ... ] (3 bölüm) */
function kKonu(id, sinif, ders, birim, ad, cikti, turler, bolumler) {
  const bAdlar = bolumler.map(function (b) { return b[0]; });
  const bTur = bolumler.map(function (b, i) {
    if (turler.length <= 1) return turler;
    if (i === bolumler.length - 1) return turler;
    return [turler[Math.min(i, turler.length - 2)]];
  });
  return konu({
    id: id, sinif: sinif, ders: ders, birim: birim, ad: ad, cikti: cikti,
    bolumler: bAdlar, turler: turler, bolumTur: bTur,
    sahneler: bolumler.map(function (b, i) { return sKart(i, b[0], b[1], b[2]); })
  });
}
/* resimli bölüm için: [metin, emoji, etiket1, etiket2] dizileriyle */
function kKonuR(id, sinif, ders, birim, ad, cikti, turler, bolumler) {
  const bAdlar = bolumler.map(function (b) { return b[0]; });
  const bTur = bolumler.map(function (b, i) {
    if (turler.length <= 1) return turler;
    if (i === bolumler.length - 1) return turler;
    return [turler[Math.min(i, turler.length - 2)]];
  });
  return konu({
    id: id, sinif: sinif, ders: ders, birim: birim, ad: ad, cikti: cikti,
    bolumler: bAdlar, turler: turler, bolumTur: bTur,
    sahneler: bolumler.map(function (b, i) {
      return b[3] === 'r' ? sResim(i, b[0], b[1], b[2])
        : b[3] === 's' ? sSira(i, b[0], b[1], b[2])
        : sKart(i, b[0], b[1], b[2]);
    })
  });
}
