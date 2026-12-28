// Kişisel veri maskeleme: akil_hocasi/core/maskeleme.py ile aynı kurallar. Motor maskesiz metni hiç görmez.
const TC = /(?<![\p{L}\p{N}_])[1-9]\d{10}(?![\p{L}\p{N}_])/gu;
const IBAN = /(?<![\p{L}\p{N}_])TR\d{2}(?: ?[A-Z0-9]){22}(?![\p{L}\p{N}_])/giu;

export function maskele(metin: string): string {
  return metin
    .replace(IBAN, (m) => {
      const t = m.replace(/\s/g, "").toUpperCase();
      return (t.slice(0, 4) + "*".repeat(t.length - 6) + t.slice(-2)).match(/.{1,4}/g)!.join(" ");
    })
    .replace(TC, (m) => m.slice(0, 3) + "******" + m.slice(-2));
}
