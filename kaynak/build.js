const fs = require('fs');
const rd = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
const b64 = f => fs.readFileSync('/home/claude/bilsem/node_modules/@fontsource-variable/' + f).toString('base64');
const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const face = (fam, file, w, range) => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(file)}) format('woff2');unicode-range:${range}}`;
const ARAB = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+FB50-FDFF,U+FE70-FEFF';
const yerelFont = f => fs.readFileSync(__dirname + '/art/font/' + f).toString('base64');
const faceYerel = (fam, file, w, range) => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${yerelFont(file)}) format('woff2');unicode-range:${range}}`;
const fonts = [
  face('Baloo 2', 'baloo-2/files/baloo-2-latin-wght-normal.woff2', '400 800', LAT), face('Baloo 2', 'baloo-2/files/baloo-2-latin-ext-wght-normal.woff2', '400 800', EXT),
  face('Nunito', 'nunito/files/nunito-latin-wght-normal.woff2', '200 1000', LAT), face('Nunito', 'nunito/files/nunito-latin-ext-wght-normal.woff2', '200 1000', EXT),
  /* Kur'an Okuma dersindeki Arap harfleri için: Amiri (SIL Open Font License 1.1) */
  faceYerel('Amiri', 'amiri-arabic-400-normal.woff2', '400', ARAB), faceYerel('Amiri', 'amiri-arabic-700-normal.woff2', '700', ARAB)
].join('\n');
const krIds = ['zipir', 'pati', 'karabas', 'mavis', 'hoplak', 'tonton', 'kipir', 'citir', 'taklaci', 'fistik', 'emin', 'emine', 'sunucu', 'teyzeb'];
const seritMeta = fs.existsSync(__dirname + '/art/serit.json') ? JSON.parse(fs.readFileSync(__dirname + '/art/serit.json', 'utf8')) : {};
const webp = f => "'data:image/webp;base64," + fs.readFileSync(__dirname + '/art/' + f).toString('base64') + "'";
// canlı karakter şeritleri (10 kare yan yana); şeridi olmayan karakter için durağan resim
const krSerit = 'const KR_SERIT = {' + krIds.filter(id => seritMeta[id]).map(id => id + ':{w:' + seritMeta[id].w + ',h:' + seritMeta[id].h + ',n:' + (seritMeta[id].n || 10) + (seritMeta[id].cocuk ? ',cocuk:1' : '') + (seritMeta[id].sunucu ? ',sunucu:1' : '') + ',src:' + webp(id + '_serit.webp') + '}').join(',') + '};';
const krImg = 'const KR_IMG = {' + krIds.filter(id => !seritMeta[id]).map(id => id + ':' + webp(id + '.webp')).join(',') + '};' + krSerit;
const teyze = "const TEYZE_SERIT = 'data:image/webp;base64," + fs.readFileSync(__dirname + '/art/teyze_serit.webp').toString('base64') + "';";
const teyzeVideo = fs.existsSync(__dirname + '/art/teyze.mp4') ? "const TEYZE_VIDEO = '" + fs.readFileSync(__dirname + '/art/teyze.mp4').toString('base64') + "';" : "const TEYZE_VIDEO = '';";
const teyzeVideo2 = fs.existsSync(__dirname + '/art/teyze2.mp4') ? "const TEYZE_VIDEO2 = '" + fs.readFileSync(__dirname + '/art/teyze2.mp4').toString('base64') + "';" : "const TEYZE_VIDEO2 = '';";
const png64 = f => fs.readFileSync(__dirname + '/art/' + f).toString('base64');
const simge = "const SIMGE = " + webp('simge.webp') + ";const SURUM = '" + new Date().toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric' }) + "';";
// içerik dosyaları: src/ders*.js ve src/icerik/*.js (ad sırasıyla); soru üreteçleri: src/soru.js + src/soru_*.js (yedekler hariç)
const sirala = l => l.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const soruEk = sirala(fs.readdirSync(__dirname + '/src').filter(f => /^soru_[a-z0-9]+\.js$/.test(f) && !/^soru_v\d/.test(f)));
const dersler = sirala(fs.readdirSync(__dirname + '/src').filter(f => /^ders\d+\.js$/.test(f)));
const icerik = fs.existsSync(__dirname + '/src/icerik') ? sirala(fs.readdirSync(__dirname + '/src/icerik').filter(f => /\.js$/.test(f))).map(f => 'icerik/' + f) : [];
const efekt = fs.existsSync(__dirname + '/art/efekt.json') ? 'const EFEKT_VERI = ' + fs.readFileSync(__dirname + '/art/efekt.json', 'utf8') + ';' : 'const EFEKT_VERI = {};';
// penaltı oyunu: kesilmiş kareler (art/oyun/*.webp) ve bağlama ölçüleri (art/oyun.json)
const oyunMeta = JSON.parse(fs.readFileSync(__dirname + '/art/oyun.json', 'utf8')), oyunUri = f => 'data:image/webp;base64,' + fs.readFileSync(__dirname + '/art/oyun/' + f + '.webp').toString('base64');
const oyunV = { top: Object.assign({ u: oyunUri('top') }, oyunMeta.top), aslan: {}, kartal: {} };
['aslan', 'kartal'].forEach(g => Object.keys(oyunMeta[g]).forEach(ad => { oyunV[g][ad] = Object.assign({ u: oyunUri(g + '_' + ad) }, oyunMeta[g][ad]); }));
const oyunVeri = 'const OYUN_VERI = ' + JSON.stringify(oyunV) + ';';
const kartVeri = 'const KART_RESIM = ' + webp('kartlar.webp') + ';const KARTLAR = ' + fs.readFileSync(__dirname + '/art/kartlar.json', 'utf8') + ';';
const hakkindaResim = "const HAKKINDA_RESIM = " + webp('hakkinda.webp') + ";";
// fıkra karikatürleri (art/fikra/NNN.webp) ve kullanıcı boyama sayfaları (art/boyama/NNN.webp)
const klasorUri = (kl) => { const d = __dirname + '/art/' + kl; if (!fs.existsSync(d)) return '{}';
  return '{' + fs.readdirSync(d).filter(f => /\.webp$/.test(f)).sort().map(f => "'" + f.slice(0, -5) + "':" + webp(kl + '/' + f)).join(',') + '}'; };
const sozlukVeri = 'const SZ_HAM = {' + ['tr', 'imla', 'en', 'te', 'deyim', 'ata'].map(function (a) {
  const p = __dirname + '/veri/sozluk_' + a + '.json';
  return fs.existsSync(p) ? JSON.stringify(a) + ':' + JSON.stringify(fs.readFileSync(p, 'utf8')) : '';
}).filter(Boolean).join(',') + '};';
const haritaVeri = 'const HARITA_VERI = ' + (fs.existsSync(__dirname + '/art/turkiye.json') ? fs.readFileSync(__dirname + '/art/turkiye.json', 'utf8') : 'null') + ';';
const fikraResim = 'const FIKRA_RESIM = ' + klasorUri('fikra') + ';';
const ikonResim = 'const OY_IKON = ' + klasorUri('ikon') + ';';
const fotoResim = 'const FOTO_IKON = ' + klasorUri('foto') + ';';
const boyamaOzel = 'const BOYAMA_OZEL = ' + klasorUri('boyama') + ';const BOYAMA_OZEL_AD = ' +
  (fs.existsSync(__dirname + '/art/boyama.json') ? fs.readFileSync(__dirname + '/art/boyama.json', 'utf8') : '{}') + ';';
const boyamaCizim = 'const BOYAMA_CIZIM = ' + klasorUri('boyama_cizim') + ';';
const nesneResim = 'const FOTO_NESNE = ' + klasorUri('nesne') + ';';
const asmacaSerit = "const ASMACA_SERIT = " + webp('asmaca_serit.webp') + ";const ASMACA_KARE = 10;";
const parcalar = ['soru.js'].concat(soruEk).map(rd).concat([krImg, teyze, teyzeVideo, teyzeVideo2, simge, hakkindaResim, asmacaSerit, fikraResim, ikonResim, fotoResim, boyamaOzel, boyamaCizim, nesneResim, efekt, rd('karakter.js'), rd('depo.js'), rd('app.js')]).concat(fs.existsSync(__dirname + '/src/sablon.js') ? [rd('sablon.js')] : []).concat(dersler.concat(icerik).map(rd)).concat([oyunVeri, kartVeri, rd('odul.js'), rd('oyun.js'), rd('esbul.js'), rd('sudoku.js'), rd('blok.js'), rd('bulmaca.js'), rd('egitim_oyun.js'), rd('eglence.js'), rd('asmaca.js'), rd('piyano_sarki.js'), rd('piyano.js'), rd('yilan.js'), rd('bulmacaoyun.js'), rd('hazine.js'), rd('boyama_sekil.js'), rd('boyama_cizim.js'), rd('boyama.js'), sozlukVeri, rd('sozluk.js'), haritaVeri, rd('harita_veri.js'), rd('harita.js'), rd('bilsem_motor.js'), rd('bilsem.js'), rd('kelime_kart.js'), rd('kelime_kart2.js'), rd('kelime_kart3.js'), rd('kelime_kart_duzelt.js'), rd('ingoyun.js'), rd('ingmekan_veri.js'), rd('ingmekan_resim.js'), rd('ingmekan.js'), rd('kuran.js'), rd('kuran_dinle.js'), rd('foto.js'), rd('kabuk.js')]);
/* --onizleme: Claude önizlemesi için yapı (dist/onizleme.html). Tek farkı: Teneffüs Arası'nda kilitli oyunlarda "Dene" düğmesi çıkar. Tablet yapısı (dist/index.html) etkilenmez. */
const ONIZLEME = process.argv.includes('--onizleme');
const js = 'const ONIZLEME = ' + ONIZLEME + ';\n' + parcalar.join('\n');
if (js.indexOf('</script') >= 0) throw new Error('script kapanışı içeriyor');
const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Bilgi Atölyesi</title>
<link rel="icon" type="image/png" href="data:image/png;base64,${png64('simge_64.png')}">
<meta name="claude:search" content="Bilgi Atölyesi: ilkokul 3. ve 4. sınıf için MEB öğretim programına uygun etkileşimli eğitim uygulaması. Animasyonlu sesli konu anlatımı, sen dene etkinlikleri, konu testleri, ünite testleri ve ara sınavlar; öğrenci hesapları, çalışma süresi ve sınav sonuçlarını grafiklerle gösteren yönetici paneli; dersleri anlatan canlı hayvan karakterleri.">
<meta name="theme-color" content="#E4EEFF">
<style>
${fonts}
${rd('style.css')}
</style>
</head>
<body>
${rd('body.html')}
<script>
(function(){
'use strict';
${js}
})();
</script>
</body>
</html>
`;
/* sözdizimi denetimi: bozuk betikle dosya üretme (tek bir tırnak hatası bütün uygulamayı durdurur) */
try { new Function("(function(){'use strict';\n" + js + "\n})();"); } catch (e) { console.error('SÖZDİZİMİ HATASI: ' + e.message); process.exit(1); }
const cikti = ONIZLEME ? 'onizleme.html' : 'index.html';
fs.writeFileSync(__dirname + '/dist/' + cikti, html);
console.log('dist/' + cikti, (html.length / 1024).toFixed(0) + ' KB');
