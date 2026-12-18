// Soru üreteçlerinin bağımsız denetimi: okunuşlar, cevap doğruluğu, seçenek benzersizliği
const S = require('./src/soru.js');
let hata = 0; const say = {};
function bek(c, m) { if (!c) { hata++; if (hata < 15) console.log('HATA:', m); } }
// 1) Okunuş: bilinen örnekler + 1..1000 için ters çözümleme
const ornek = { 0: 'sıfır', 7: 'yedi', 10: 'on', 11: 'on bir', 40: 'kırk', 100: 'yüz', 101: 'yüz bir', 110: 'yüz on', 111: 'yüz on bir', 200: 'iki yüz', 243: 'iki yüz kırk üç', 305: 'üç yüz beş', 470: 'dört yüz yetmiş', 999: 'dokuz yüz doksan dokuz', 1000: 'bin' };
Object.keys(ornek).forEach(k => bek(S.oku(+k) === ornek[k], 'okunuş ' + k + ' → ' + S.oku(+k)));
const B = { bir: 1, iki: 2, 'üç': 3, 'dört': 4, 'beş': 5, 'altı': 6, yedi: 7, sekiz: 8, dokuz: 9 }, O = { on: 10, yirmi: 20, otuz: 30, 'kırk': 40, elli: 50, 'altmış': 60, 'yetmiş': 70, seksen: 80, doksan: 90 };
function coz(t) { if (t === 'bin') return 1000; let n = 0, onceki = 0; t.split(' ').forEach(w => { if (w === 'yüz') { n += (onceki || 1) * 100 - onceki; onceki = 0; } else if (B[w]) { n += B[w]; onceki = B[w]; } else if (O[w]) { n += O[w]; onceki = 0; } else throw new Error('bilinmeyen sözcük ' + w); }); return n; }
const gorulen = {};
for (let n = 1; n <= 1000; n++) { const t = S.oku(n); bek(coz(t) === n, 'ters çözümleme ' + n + ' "' + t + '"'); bek(!gorulen[t], 'aynı okunuş iki sayı: ' + t); gorulen[t] = 1; }
// 2) Ek uyumu
bek([0,1,2,3,4,5,6,7,8,9].map(S.nin).join(' ') === "0'ın 1'in 2'nin 3'ün 4'ün 5'in 6'nın 7'nin 8'in 9'un", 'ekler: ' + [0,1,2,3,4,5,6,7,8,9].map(S.nin).join(' '));
// 3) Her türden 3000 soru: cevabı bağımsız hesapla
const imza = {};
S.TUR_ADLARI.forEach(tur => {
  say[tur] = 0; imza[tur] = {};
  for (let seed = 1; seed <= 3000; seed++) {
    const q = S.soruUret(tur, seed * 7919 + 13), d = q.opts[q.ans];
    bek(q.opts.length === (tur === 'hane' || tur === 'karsilastir' ? 3 : 4), tur + ' seçenek sayısı ' + q.opts.length);
    bek(new Set(q.opts).size === q.opts.length, tur + ' yinelenen seçenek: ' + q.opts.join(' | '));
    bek(q.opts.every(o => o && !/NaN|undefined|null/.test(o)), tur + ' bozuk seçenek ' + q.opts.join('|'));
    bek(!/NaN|undefined|null/.test(q.q + q.why), tur + ' bozuk metin');
    let beklenen;
    if (tur === 'blok') beklenen = String(q.blok.y * 100 + q.blok.o * 10 + q.blok.b);
    else if (tur === 'yob') { const m = /^(\d) yüzlük, (\d) onluk ve (\d) birlik/.exec(q.q); beklenen = String(m[1] * 100 + m[2] * 10 + +m[3]); }
    else if (tur === 'deger') { const m = /^(\d+) sayısında (\d)'/.exec(q.q), s = m[1], i = s.indexOf(m[2]); bek(s.lastIndexOf(m[2]) === i, 'rakam yineleniyor ' + s); beklenen = String(m[2] * Math.pow(10, 2 - i)); }
    else if (tur === 'hane') { const m = /^(\d+) sayısında (\d) rakamı/.exec(q.q), i = m[1].indexOf(m[2]); beklenen = ['Yüzler basamağı', 'Onlar basamağı', 'Birler basamağı'][i]; }
    else if (tur === 'yaz') { const m = /^"(.+)" sayısı/.exec(q.q); const kucuk = (m[1].charAt(0) === 'İ' ? 'i' : m[1].charAt(0) === 'I' ? 'ı' : m[1].charAt(0).toLowerCase()) + m[1].slice(1); beklenen = String(coz(kucuk)); }
    else if (tur === 'okunus') { const m = /^(\d+) sayısı/.exec(q.q); beklenen = S.buyuk(S.oku(+m[1])); }
    else if (tur === 'topla') { const m = /^([\d +]+) işleminin/.exec(q.q); beklenen = String(m[1].split(' + ').reduce((a, b) => a + +b, 0)); }
    else if (tur === 'iliski') { let m; if (m = /^(\d+) yüzlük kaç onluk/.exec(q.q)) beklenen = String(m[1] * 10); else if (m = /^(\d+) onluk kaç birlik/.exec(q.q)) beklenen = String(m[1] * 10); else if (m = /^(\d+) onluk kaç yüzlük/.exec(q.q)) beklenen = String(m[1] / 10); else if (m = /^(\d+) yüzlük kaç birlik/.exec(q.q)) beklenen = String(m[1] * 100); }
    else if (tur === 'onceki') { const m = /^(\d+) sayısından bir (sonra|önce)/.exec(q.q); beklenen = String(+m[1] + (m[2] === 'sonra' ? 1 : -1)); bek(+m[1] > 100 && +m[1] < 1000, 'aralık ' + q.q); }
    else if (tur === 'karsilastir') { const m = /^(\d+) ▢ (\d+)/.exec(q.q); beklenen = +m[1] > +m[2] ? '>' : '<'; bek(m[1] !== m[2], 'eşit sayılar'); bek(q.why.indexOf(Math.max(m[1], m[2]) + ' > ' + Math.min(m[1], m[2])) >= 0, 'açıklama yönü: ' + q.why); }
    else if (tur === 'enbuyuk') { const m = /^([\d, ]+) sayılarından en (büyüğü|küçüğü)/.exec(q.q), v = m[1].split(', ').map(Number); beklenen = String(m[2] === 'büyüğü' ? Math.max.apply(null, v) : Math.min.apply(null, v)); bek(new Set(v).size === 4, 'yinelenen sayı'); }
    else if (tur === 'sirala') { const m = /^([\d, ]+) sayılarının (küçükten büyüğe|büyükten küçüğe)/.exec(q.q), v = m[1].split(', ').map(Number), kb = m[2] === 'küçükten büyüğe'; beklenen = v.slice().sort((p, q2) => kb ? p - q2 : q2 - p).join(kb ? ' < ' : ' > '); }
    else if (tur === 'arasinda') { const m = /^(\d+) sayısı hangi iki (yüzlüğün|onluğun)/.exec(q.q), ad = m[2] === 'yüzlüğün' ? 100 : 10, al = Math.floor(m[1] / ad) * ad; beklenen = al + ' ile ' + (al + ad); bek(m[1] % ad !== 0, 'tam kat'); }
    else if (tur === 'yuvarla10') { const m = /^(\d+) sayısı en yakın onluğa/.exec(q.q); beklenen = String(Math.round(m[1] / 10) * 10); bek(m[1] % 10 !== 0, 'tam onluk'); }
    else if (tur === 'yuvarla100') { const m = /^(\d+) sayısı en yakın yüzlüğe/.exec(q.q); beklenen = String(Math.round(m[1] / 100) * 100); bek(m[1] % 100 !== 0, 'tam yüzlük'); }
    else if (tur === 'cozumle') { const m = /^(\d)(\d)(\d) sayısının/.exec(q.q); beklenen = m[1] * 100 + ' + ' + m[2] * 10 + ' + ' + m[3]; bek(d.split(' + ').reduce((a, b) => a + +b, 0) === +(m[1] + m[2] + m[3]), 'çözümleme toplamı'); }
    else if (/^rs/.test(tur)) {
      // ritmik sayma: dizi soru metninden okunur, kural ve cevap burada yeniden hesaplanır
      const AD = { 'altışar': 6, 'yedişer': 7, 'sekizer': 8, 'dokuzar': 9, 'onar': 10, 'yüzer': 100 };
      const adBul = t => { const w = t.split(' ')[0].toLowerCase().replace('i̇', 'i'); return AD[w]; };
      const esit = a => a.every((v, i) => i === 0 || v - a[i - 1] === a[1] - a[0]);
      bek(q.cikti === 'MAT.3.1.4', tur + ' çıktı kodu');
      if (tur === 'rsIleri' || tur === 'rsGeri' || tur === 'rsOnar' || tur === 'rsYuzer') {
        const m = /^(\S+) (ileri|geriye) doğru sayıyoruz: ([\d, ]+), ▢\./.exec(q.q), v = m[3].split(', ').map(Number), k = adBul(m[1]), f = v[1] - v[0];
        bek(esit(v), tur + ' eşit adım değil: ' + q.q); bek(Math.abs(f) === k, tur + ' adım adı uymuyor: ' + q.q); bek((f > 0) === (m[2] === 'ileri'), tur + ' yön: ' + q.q);
        beklenen = String(v[v.length - 1] + f);
        const hepsi = v.concat([+beklenen]);
        if (k < 10) bek(hepsi.every(x => x % k === 0 && x >= k && x <= 10 * k), tur + ' sınır dışı (k..10k): ' + q.q + ' → ' + beklenen);
        else bek(hepsi.every(x => x % k === 0 && x >= 100 && x <= 1000), tur + ' sınır dışı (100..1000): ' + q.q + ' → ' + beklenen);
        bek(q.ses && q.ses.indexOf('▢') < 0 && q.ses.indexOf(m[3]) >= 0, tur + ' sesli metin');
        bek((tur === 'rsIleri') === (m[2] === 'ileri' && k < 10) || tur === 'rsOnar' || tur === 'rsYuzer' || tur === 'rsGeri', tur + ' tür-yön');
        if (tur === 'rsGeri') bek(m[2] === 'geriye' && k < 10, 'rsGeri yön');
        if (tur === 'rsOnar') bek(k === 10, 'rsOnar adım'); if (tur === 'rsYuzer') bek(k === 100, 'rsYuzer adım');
      } else if (tur === 'rsEksik') {
        const m = /^([\d, ▢]+) dizisinde/.exec(q.q), t = m[1].split(', '), h = t.indexOf('▢'), v = t.map(x => x === '▢' ? null : +x);
        bek(t.length === 5 && h >= 1 && h <= 3, 'rsEksik biçim: ' + q.q);
        let f = null; for (let i = 1; i < 5; i++) if (v[i] !== null && v[i - 1] !== null) { if (f === null) f = v[i] - v[i - 1]; else bek(f === v[i] - v[i - 1], 'rsEksik tutarsız adım: ' + q.q); }
        beklenen = String(v[h - 1] + f); bek(v[h + 1] === +beklenen + f, 'rsEksik sonraki terim: ' + q.q);
        bek([6, 7, 8, 9].indexOf(Math.abs(f)) >= 0, 'rsEksik adım ' + f); const tam = v.map(x => x === null ? +beklenen : x); bek(tam.every(x => x % Math.abs(f) === 0 && x >= Math.abs(f) && x <= 10 * Math.abs(f)), 'rsEksik sınır: ' + q.q);
        bek(q.why.indexOf('her adımda ' + Math.abs(f) + (f > 0 ? ' artıyor' : ' azalıyor')) >= 0, 'rsEksik açıklama yönü: ' + q.why);
      } else if (tur === 'rsKural') {
        const m = /^([\d, ]+) sayıları sırayla/.exec(q.q), v = m[1].split(', ').map(Number), f = v[1] - v[0], k = Math.abs(f);
        bek(esit(v) && v.length === 4, 'rsKural eşit adım: ' + q.q); beklenen = S.buyuk(S.RITIM[k]); bek(!!S.RITIM[k], 'rsKural adım ' + k);
        bek(q.opts.every(o => Object.keys(AD).indexOf(o.toLowerCase()) >= 0 || o === 'Altışar'), 'rsKural seçenek adları: ' + q.opts.join('|'));
        bek(q.why.indexOf(S.RITIM[k] + ' yapılmıştır') >= 0 && (q.why.indexOf('geriye doğru') >= 0) === (f < 0), 'rsKural açıklama: ' + q.why);
        if (k < 10) bek(v.every(x => x % k === 0 && x >= k && x <= 10 * k), 'rsKural sınır: ' + q.q); else bek(v.every(x => x >= 100 && x <= 1000 && x % k === 0), 'rsKural sınır (1000): ' + q.q);
      } else if (tur === 'rsVar') {
        const m = /^(\d)'(?:dan|den) başlayarak (\S+) sayıyoruz/.exec(q.q), k = +m[1]; bek(AD[m[2]] === k, 'rsVar ad: ' + q.q);
        const uyan = q.opts.filter(o => +o % k === 0 && +o >= k && +o <= 10 * k); bek(uyan.length === 1, 'rsVar tek doğru olmalı: ' + q.opts.join('|') + ' k=' + k); beklenen = uyan[0];
        bek(q.opts.every(o => +o > 0 && +o <= 10 * k), 'rsVar seçenek sınırı: ' + q.opts.join('|'));
        bek(q.why.indexOf(Array.from({ length: 10 }, (_, i) => k * (i + 1)).join(', ')) >= 0, 'rsVar açıklamadaki dizi: ' + q.why);
      } else if (tur === 'rsYanlis') {
        const m = /^(\S+) ileri doğru sayarken şu sayılar yazılmış: ([\d, ]+)\./.exec(q.q), k = adBul(m[1]), v = m[2].split(', ').map(Number);
        const bozuk = v.filter((x, i) => x !== v[0] + i * k); bek(bozuk.length === 1, 'rsYanlis tek yanlış olmalı: ' + q.q); beklenen = String(bozuk[0]);
        bek(v[0] % k === 0 && v[0] >= k && v[0] + 4 * k <= 10 * k, 'rsYanlis sınır: ' + q.q); bek(q.opts.slice().sort().join() === v.slice(1).map(String).sort().join(), 'rsYanlis seçenekler dizideki sayılar olmalı');
        bek(new Set(v).size === 5, 'rsYanlis yinelenen sayı: ' + q.q);
      }
    }
    else if (/^tc/.test(tur)) {
      // tek ve çift sayılar: tek/çift olma burada birler basamağından değil, 2'ye bölümden kalanla yeniden hesaplanır
      const cift = x => +x % 2 === 0;
      bek(q.cikti === 'MAT.3.1.5', tur + ' çıktı kodu'); bek([20, 100, 1000].indexOf(q.ust) >= 0, tur + ' üst sınır alanı');
      if (tur === 'tcSec') {
        const m = /hangisi (çift|tek) sayıdır/.exec(q.q), uyan = q.opts.filter(o => cift(o) === (m[1] === 'çift')); bek(uyan.length === 1, 'tcSec tek doğru olmalı: ' + q.opts.join('|')); beklenen = uyan[0];
        bek(q.opts.every(o => /^\d+$/.test(o) && +o >= 0 && +o <= q.ust), 'tcSec sınır: ' + q.opts.join('|') + ' üst ' + q.ust);
      } else if (tur === 'tcBirler') {
        const m = /^(\d+) sayısı için/.exec(q.q), n = +m[1]; beklenen = (cift(n) ? 'Çift' : 'Tek') + ' sayıdır; çünkü birler basamağı ' + n % 10;
        bek(q.opts.filter(o => o.indexOf(cift(n) ? 'Çift' : 'Tek') === 0).length >= 1 && q.opts.filter(o => o === beklenen).length === 1, 'tcBirler seçenekler: ' + q.opts.join('|'));
        // doğru yargıyı yanlış gerekçeyle veren seçenek bulunmamalı (iki doğru gibi görünmesin)
        bek(q.opts.filter(o => o.indexOf(cift(n) ? 'Çift' : 'Tek') === 0).length === 1, 'tcBirler: doğru yargı birden çok seçenekte: ' + q.opts.join(' | '));
      } else if (tur === 'tcPaylas') {
        const m = /^(\d+) (\S+) iki arkadaş/.exec(q.q), n = +m[1], uyan = q.opts.filter(o => { const k = /^Her birine (\d+) \S+ düşer, (1 \S+ artar|\S+ artmaz)$/.exec(o); bek(!!k, 'tcPaylas biçim: ' + o); return k && 2 * k[1] + (k[2].charAt(0) === '1' ? 1 : 0) === n; });
        bek(uyan.length === 1, 'tcPaylas tek doğru olmalı: ' + q.q + ' → ' + q.opts.join('|')); beklenen = uyan[0]; bek(n >= 5 && n <= 20, 'tcPaylas sınır');
        bek(q.why.indexOf(n + (cift(n) ? ' çift sayıdır' : ' tek sayıdır')) >= 0, 'tcPaylas açıklama: ' + q.why);
      } else if (tur === 'tcEsli') {
        const m = /^(\d+) /.exec(q.q), n = +m[1]; beklenen = cift(n) ? 'Hiç kalmaz' : '1'; bek(n >= 5 && n <= 20, 'tcEsli sınır'); bek(q.why.indexOf('ikişerli ' + Math.floor(n / 2) + ' grup') >= 0, 'tcEsli grup sayısı');
      } else if (tur === 'tcKac') {
        const m = /^([\d, ]+) sayılarından kaç tanesi (çift|tek)/.exec(q.q), v = m[1].split(', ').map(Number); beklenen = String(v.filter(x => cift(x) === (m[2] === 'çift')).length);
        bek(v.length === 5 && new Set(v).size === 5 && v.every(x => x >= 1 && x <= q.ust), 'tcKac sayılar: ' + q.q); bek(+beklenen >= 1 && +beklenen <= 4, 'tcKac sayım 1-4 olmalı');
        bek(q.why.indexOf(v.filter(x => cift(x) === (m[2] === 'çift')).join(', ')) >= 0, 'tcKac açıklama listesi: ' + q.why);
      } else if (tur === 'tcArdisik') {
        const m = /^(\d+) sayısından hemen (sonra|önce) gelen (çift|tek)/.exec(q.q), n = +m[1], yon = m[2] === 'sonra' ? 1 : -1; let x = n + yon; while (cift(x) !== (m[3] === 'çift')) x += yon; beklenen = String(x);
        bek(q.opts.slice().sort().join() === [n - 2, n - 1, n + 1, n + 2].map(String).sort().join(), 'tcArdisik seçenekler'); bek(n - 2 >= 1 && n + 2 <= 1000, 'tcArdisik sınır');
      } else if (tur === 'tcGrup') {
        const m = /hepsi (çift|tek) sayıdır/.exec(q.q), uyan = q.opts.filter(o => o.split(', ').every(x => cift(x) === (m[1] === 'çift'))); bek(uyan.length === 1, 'tcGrup tek doğru olmalı: ' + q.opts.join(' | ')); beklenen = uyan[0];
        bek(q.opts.every(o => o.split(', ').length === 3 && o.split(', ').every(x => +x >= 1 && +x <= 1000) && new Set(o.split(', ')).size === 3), 'tcGrup biçim: ' + q.opts.join(' | '));
      }
    }
    bek(beklenen !== undefined, tur + ' için denetim yazılmamış');
    bek(d === beklenen, tur + ' cevap: "' + q.q + '" → ' + d + ' (beklenen ' + beklenen + ')');
    // yanlış seçeneklerden hiçbiri doğruya eşdeğer olmamalı (sayısal türlerde)
    if (/^(blok|yob|yaz|topla|deger|iliski|onceki|enbuyuk|yuvarla10|yuvarla100|rsIleri|rsGeri|rsEksik|rsVar|rsYanlis|rsOnar|rsYuzer)$/.test(tur)) bek(q.opts.every(o => /^\d+$/.test(o) && +o >= 1 && +o <= 1000), tur + ' aralık dışı seçenek ' + q.opts.join('|'));
    if (tur === 'okunus') bek(q.opts.every(o => /^[A-ZÇĞİÖŞÜI]/.test(o) && o.charAt(0) !== 'I' || /^(Iki)/.test(o) === false), tur + ' büyük harf ' + q.opts.join('|'));
    bek(q.why.indexOf(tur === 'okunus' ? S.oku(+/^(\d+)/.exec(q.q)[1]) : d) >= 0 || tur === 'hane' || tur === 'karsilastir' || tur === 'rsKural' || tur === 'tcBirler' || (tur === 'tcSec' && d === '0'), tur + ' açıklamada cevap yok: ' + q.why);
    imza[tur][q.q + (q.blok ? JSON.stringify(q.blok) : '')] = 1; say[tur]++;
  }
});
console.log('tür başına farklı soru sayısı:', S.TUR_ADLARI.map(t => t + '=' + Object.keys(imza[t]).length).join('  '));
console.log('toplam farklı soru:', S.TUR_ADLARI.reduce((a, t) => a + Object.keys(imza[t]).length, 0));
const t = S.testUret(42, 8); console.log('örnek test:', t.map(q => q.tur).join(','), '| farklı metin:', new Set(t.map(q => q.q)).size);
console.log(JSON.stringify(S.soruUret('deger', 5), null, 0).slice(0, 420));
console.log(JSON.stringify(S.soruUret('okunus', 9), null, 0).slice(0, 420));
console.log(hata === 0 ? 'TÜM DENETİMLER GEÇTİ' : 'HATA SAYISI: ' + hata);
