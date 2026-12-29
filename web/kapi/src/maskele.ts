// Kişisel veri maskeleme: akil_hocasi/core/maskeleme.py ile aynı kurallar. Motor maskesiz metni hiç görmez.
const TC = /(?<![\p{L}\p{N}_])[1-9]\d{10}(?![\p{L}\p{N}_])/gu;
const IBAN = /(?<![\p{L}\p{N}_])TR\d{2}(?: ?[A-Z0-9]){22}(?![\p{L}\p{N}_])/giu;

// Boşluk ya da tireyle bölünmüş TC no ("123 456 789 50"): yalnız sağlaması tutuyorsa (telefon, tutar bozulmasın)
// Evrak sayısı (E-…-903.05-123456) gibi daha uzun bir numaranın parçası olan rakamlara dokunulmaz.
const TC_BOLUK = /(?<![\p{L}\p{N}_]|\p{N}[.-])[1-9](?:[ .-]?\d){10}(?![\p{L}\p{N}_]|[.-]\d)/gu;
function tcGecerli(t: string): boolean {
  const d = [...t].map(Number), tek = d[0] + d[2] + d[4] + d[6] + d[8], cift = d[1] + d[3] + d[5] + d[7];
  return (((tek * 7 - cift) % 10) + 10) % 10 === d[9] && (tek + cift + d[9]) % 10 === d[10];
}

export function maskele(metin: string): string {
  return metin
    .replace(IBAN, (m) => {
      const t = m.replace(/\s/g, "").toUpperCase();
      return (t.slice(0, 4) + "*".repeat(t.length - 6) + t.slice(-2)).match(/.{1,4}/g)!.join(" ");
    })
    .replace(TC, (m) => m.slice(0, 3) + "******" + m.slice(-2))
    .replace(TC_BOLUK, (m) => {
      const t = m.replace(/\D/g, "");
      return tcGecerli(t) ? t.slice(0, 3) + "******" + t.slice(-2) : m;
    });
}
