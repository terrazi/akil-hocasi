/* veri/mekan*.txt -> src/ingmekan_veri.js */
const fs = require('fs');
const src = fs.readFileSync('src/kelime_kart.js', 'utf8') + '\n' + fs.readFileSync('src/kelime_kart2.js', 'utf8');
const o = new Function(src + '; return {KK:KK,KKT:KKT};')();
const cizIc = (fs.readFileSync('src/ingmekan_cizim.js', 'utf8').match(/IM_CIZ\.[a-zA-Z_]+ =/g) || []).map(s => s.slice(7, -2));
const cizInline = (fs.readFileSync('src/ingmekan_cizim.js', 'utf8').match(/^  ([a-z_]+):/gm) || []).map(s => s.trim().slice(0, -1));
const ciz = new Set([...cizIc, ...cizInline]);
const AD = { 'ice cream': 'ice cream' };
const mekanlar = [], trYok = new Set();
for (const f of ['1', '2', '3', '4', '5']) {
  for (const ln of fs.readFileSync('veri/mekan' + f + '.txt', 'utf8').split('\n').filter(Boolean)) {
    const p = ln.split('|');
    if (p.length < 8) { console.log('BİÇİM HATASI:', p[0]); continue; }
    const ws = [...new Set(p[5].split(' ').filter(Boolean))].filter(w => o.KK[w] || ciz.has(w));
    ws.forEach(w => { if (!o.KKT[w]) trYok.add(w); });
    if (ws.length < 5) { console.log('AZ NESNE:', p[0], ws.length); continue; }
    mekanlar.push({ id: p[0], tr: p[1], en: p[2], g: p[3], s: p[4], n: ws, mt: p[6], me: p[7] });
  }
}
let out = '/* İngilizce Keşif: mekanlar ve nesneleri */\n';
out += 'const IMK_MEKAN = ' + JSON.stringify(mekanlar) + ';\n';
out += 'const IMK_GRUP = ' + JSON.stringify([...new Set(mekanlar.map(m => m.g))]) + ';\n';
fs.writeFileSync('src/ingmekan_veri.js', out);
const nesne = new Set(); mekanlar.forEach(m => m.n.forEach(w => nesne.add(w)));
console.log('mekan:', mekanlar.length, '| grup:', new Set(mekanlar.map(m => m.g)).size,
  '| farklı nesne:', nesne.size, '| ortalama nesne:', (mekanlar.reduce((a, m) => a + m.n.length, 0) / mekanlar.length).toFixed(1),
  '| KB:', Math.round(out.length / 1024));
if (trYok.size) console.log('Türkçesi olmayan:', [...trYok].join(' '));
