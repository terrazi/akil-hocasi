// Blok Patlatma hedef puanlarını ölçer: src/blok.js içindeki mantık bölümünü çalıştırır, iki oyuncu benzetimi yapar
// (rastgele geçerli grup seçen / her hamlede en büyük grubu seçen) ve BL_HEDEF tablosunu src/blok.js içine yazar.
// Kullanım: node tools_blok_sim.js [oyun sayısı]
const fs = require('fs'), yol = __dirname + '/src/blok.js'; let src = fs.readFileSync(yol, 'utf8');
const mantik = src.split('/* MANTIK-BAS')[1].split('/* MANTIK-SON */')[0].replace(/^[^\n]*\n/, '');
const M = new Function(mantik + '; return { BL_HAMLE, BL_TUR, blYakinlik, blPuan, blTahta, blGruplar, blPatlat, blKaristir };')();
function rast(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function oyna(n, enaz, tur, seed, akilli) {
  const zar = rast(seed), q = M.blYakinlik(tur, enaz), g = M.blTahta(n, tur, q, zar); let puan = 0, karistirma = 0, grupSay = 0, enBuyuk = 0;
  for (let h = 0; h < M.BL_HAMLE; h++) {
    let gr = M.blGruplar(g, n, enaz); if (!gr.length) { karistirma++; M.blKaristir(g, n, enaz, tur, q, zar); gr = M.blGruplar(g, n, enaz); } if (!gr.length) break;
    grupSay += gr.length; const sec = akilli ? gr.reduce((a, b) => b.length > a.length ? b : a) : gr[Math.floor(zar() * gr.length)];
    puan += M.blPuan(sec.length); enBuyuk = Math.max(enBuyuk, sec.length); M.blPatlat(g, n, sec, tur, q, zar);
  }
  return { puan, karistirma, grupSay: grupSay / M.BL_HAMLE, enBuyuk };
}
const N = +process.argv[2] || 300, tablo = {};
for (const n of [8, 10]) { tablo[n] = {}; for (const enaz of [2, 3]) {
  tablo[n][enaz] = M.BL_TUR.map((tur, b) => {
    let r = 0, a = 0, kr = 0, gs = 0, gecR = 0, gecA = 0, eb = 0, ebMax = 0; const pr = [], pa = [];
    for (let i = 0; i < N; i++) { const x = oyna(n, enaz, tur, 1000 + i * 7 + b * 100003 + n * 31 + enaz, false), y = oyna(n, enaz, tur, 500000 + i * 11 + b * 100003 + n * 31 + enaz, true); r += x.puan; a += y.puan; kr += x.karistirma; gs += x.grupSay; eb += y.enBuyuk; ebMax = Math.max(ebMax, y.enBuyuk); pr.push(x.puan); pa.push(y.puan); }
    r /= N; a /= N; pa.sort((x, y) => x - y); const hedef = Math.round(Math.min(r + 0.3 * (a - r), pa[Math.floor(N * 0.3)]) / 50) * 50;   // en büyük grubu seçen oyuncu en az %70 geçmeli
    pr.forEach(p => { if (p >= hedef) gecR++; }); pa.forEach(p => { if (p >= hedef) gecA++; });
    console.log(`${n}x${n} en az ${enaz} | bölüm ${String(b + 1).padStart(2)} (${String(tur).padStart(2)} resim) rastgele ${r.toFixed(0).padStart(5)}  en büyük ${a.toFixed(0).padStart(5)}  hedef ${String(hedef).padStart(5)} | geçme: rastgele %${(gecR / N * 100).toFixed(0).padStart(3)}, en büyük %${(gecA / N * 100).toFixed(0).padStart(3)} | hamle başına grup ${(gs / N).toFixed(1)}, karıştırma ${(kr / N).toFixed(2)} | en büyük grup ort ${(eb / N).toFixed(1)}, en çok ${ebMax} | q ${M.blYakinlik(tur, enaz).toFixed(2)}`);
    return hedef;
  });
} }
src = src.replace(/\/\*HEDEF-BAS\*\/[\s\S]*?\/\*HEDEF-SON\*\//, '/*HEDEF-BAS*/' + JSON.stringify(tablo) + '/*HEDEF-SON*/'); fs.writeFileSync(yol, src); console.log('BL_HEDEF yazıldı');
