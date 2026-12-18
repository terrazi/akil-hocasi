/* ===== 3. sınıf Türkçe · 4. Tema (2): varlıkların özellikleri (sıfatlar); iş, oluş, hareket bildiren sözcükler (fiiller) ve zaman =====
   Program: T.D.3.4 */

/* ---------- t3-4-3 Varlıkların özellikleri: sıfatlar ---------- */
/* [sıfat, soru, küme] — küme: n nitelik (nasıl), s sayı (kaç), i işaret (hangi/bu), b belgisiz (birkaç) */
const SIFAT = [
  ['kırmızı', 'Nasıl?', 'n'], ['mavi', 'Nasıl?', 'n'], ['yeşil', 'Nasıl?', 'n'], ['sarı', 'Nasıl?', 'n'], ['beyaz', 'Nasıl?', 'n'],
  ['büyük', 'Nasıl?', 'n'], ['küçük', 'Nasıl?', 'n'], ['uzun', 'Nasıl?', 'n'], ['kısa', 'Nasıl?', 'n'], ['geniş', 'Nasıl?', 'n'],
  ['tatlı', 'Nasıl?', 'n'], ['ekşi', 'Nasıl?', 'n'], ['sıcak', 'Nasıl?', 'n'], ['soğuk', 'Nasıl?', 'n'], ['temiz', 'Nasıl?', 'n'],
  ['yeni', 'Nasıl?', 'n'], ['eski', 'Nasıl?', 'n'], ['sessiz', 'Nasıl?', 'n'], ['neşeli', 'Nasıl?', 'n'], ['çalışkan', 'Nasıl?', 'n'],
  ['yumuşak', 'Nasıl?', 'n'], ['sert', 'Nasıl?', 'n'], ['ağır', 'Nasıl?', 'n'], ['hafif', 'Nasıl?', 'n'], ['güzel', 'Nasıl?', 'n'],
  ['bir', 'Kaç?', 's'], ['iki', 'Kaç?', 's'], ['üç', 'Kaç?', 's'], ['beş', 'Kaç?', 's'], ['yedi', 'Kaç?', 's'], ['on', 'Kaç?', 's'], ['yirmi', 'Kaç?', 's'],
  ['bu', 'Hangi?', 'i'], ['şu', 'Hangi?', 'i'], ['o', 'Hangi?', 'i'],
  ['birkaç', 'Kaç?', 'b'], ['bazı', 'Hangi?', 'b'], ['her', 'Hangi?', 'b'], ['bütün', 'Hangi?', 'b'], ['hiçbir', 'Hangi?', 'b']
];
const SIFAT_AD = { n: 'niteleme sıfatı (nasıl olduğunu söyler)', s: 'sayı sıfatı (kaç tane olduğunu söyler)', i: 'işaret sıfatı (hangisi olduğunu gösterir)', b: 'belgisiz sıfat (tam sayısı belli değildir)' };
const SIFAT_VARLIK = ['kalem', 'çanta', 'kitap', 'defter', 'ev', 'ağaç', 'çiçek', 'top', 'bisiklet', 'masa', 'sandalye', 'bahçe', 'oda', 'elma', 'balon', 'şapka', 'kapı', 'pencere', 'kutu', 'halı'];
const SIFAT_CANLI = ['çocuk', 'arkadaş', 'öğrenci', 'kedi', 'köpek', 'kuş', 'komşu', 'kardeş'];
const SIFAT_KISI = ['neşeli', 'çalışkan', 'sessiz'];                 /* yalnız canlılarla kullanılır */
const SIFAT_BOY = ['uzun', 'kısa', 'geniş'];                          /* yiyecek ve çiçeklerle kullanılmaz */
const SIFAT_BOY_YOK = ['elma', 'çiçek'];
function sifatVarlik(r, sf) {
  if (SIFAT_KISI.indexOf(sf[0]) >= 0) return r.pick(SIFAT_CANLI);
  const h = SIFAT_VARLIK.concat(SIFAT_CANLI.slice(0, 3));
  return r.pick(SIFAT_BOY.indexOf(sf[0]) >= 0 ? h.filter(function (x) { return SIFAT_BOY_YOK.indexOf(x) < 0; }) : h);
}
turEkle('tsfBul', 'T.D.3.4', function (r) {
  const sf = r.pick(SIFAT), v = sifatVarlik(r, sf), f = r.pick(['çok dikkatimi çekti', 'herkesin hoşuna gitti', 'hemen gözüme çarptı', 'çok hoşuma gitti']);
  const s = secenekKur(r, sf[0], [v, f.split(' ')[0], r.pick(['gitti', 'geldi', 'duruyor', 'oldu'])].filter(function (x, i, a) { return x !== sf[0] && a.indexOf(x) === i; }));
  const cumle = sf[0].charAt(0).toLocaleUpperCase('tr') + sf[0].slice(1) + ' ' + v + ' ' + f + '.';
  return { q: '"' + cumle + '" cümlesinde varlığın özelliğini bildiren sözcük hangisidir?', gk: 'tsf|' + sf[0] + v, opts: s.opts, ans: s.ans,
    why: '"' + sf[0] + '" sözcüğü "' + v + '" adının özelliğini bildirir; bu yüzden sıfattır. ' + sf[1] + ' sorusunun cevabıdır.' };
});
turEkle('tsfSoru', 'T.D.3.4', function (r) {
  const sf = r.pick(SIFAT), v = sifatVarlik(r, sf);
  const s = secenekKur(r, sf[1], ['Nasıl?', 'Kaç?', 'Hangi?', 'Ne zaman?', 'Nerede?'].filter(function (x) { return x !== sf[1]; }).slice(0, 3));
  return { q: '"' + sf[0] + ' ' + v + '" sözünde "' + sf[0] + '" hangi sorunun cevabıdır?', gk: 'tsfs|' + sf[0], opts: s.opts, ans: s.ans, why: '"' + sf[1] + ' ' + v + '?" diye sorarız, cevabı "' + sf[0] + '" olur.' };
});
turEkle('tsfTur', 'T.D.3.4', function (r) {
  const sf = r.pick(SIFAT), v = sifatVarlik(r, sf);
  const s = secenekKur(r, SIFAT_AD[sf[2]], r.shuffle(Object.keys(SIFAT_AD).filter(function (k) { return k !== sf[2]; })).slice(0, 3).map(function (k) { return SIFAT_AD[k]; }));
  return { q: '"' + sf[0] + ' ' + v + '" sözündeki "' + sf[0] + '" hangi tür sıfattır?', gk: 'tsft|' + sf[0], opts: s.opts, ans: s.ans, why: '"' + sf[0] + '" bir ' + SIFAT_AD[sf[2]] + '.' };
});
turEkle('tsfAd', 'T.D.3.4', function (r) {
  const sf = r.pick(SIFAT), v = sifatVarlik(r, sf);
  const s = secenekKur(r, v, r.shuffle(SIFAT_VARLIK.concat(SIFAT_CANLI).filter(function (x) { return x !== v; })).slice(0, 3));
  return { q: '"' + sf[0] + ' ' + v + '" sözünde sıfatın nitelediği ad hangisidir?', gk: 'tsfa|' + sf[0] + v, opts: s.opts, ans: s.ans, why: 'Sıfat her zaman bir adın önüne gelir ve onu niteler. Burada "' + sf[0] + '" sıfatı "' + v + '" adını niteliyor.' };
});

konu({ id: 't3-4-3', sinif: 3, ders: 'tur', birim: 3, ad: 'Varlıkların özellikleri: sıfatlar', cikti: 'T.D.3.4',
  bolumler: ['Sıfat nedir?', 'Sıfatın soruları', 'Sıfat türleri'],
  sahneler: [
    sIki(0, 'Adın önündeki sözcük', 'Sıfat', 'Ad', [
      ['Merhaba! Varlıkların özelliklerini bildiren sözcüklere sıfat deriz. Sıfat her zaman bir adın önüne gelir.', null, null, 'Merhaba! Sıfatlar varlıkların özelliğini bildirir.'],
      ['Kırmızı kalem. Kırmızı sözcüğü kalemin rengini söylüyor.', 0, 'kırmızı'],
      ['Kalem: ad.', 1, 'kalem'],
      ['Üç kitap. Üç sözcüğü kitabın sayısını söylüyor.', 0, 'üç'],
      ['Kitap: ad.', 1, 'kitap'],
      ['Bu çanta. Bu sözcüğü hangi çanta olduğunu gösteriyor.', 0, 'bu'],
      ['Çanta: ad.', 1, 'çanta']
    ], ['Sıfat, adın önüne gelip onun özelliğini bildirir.', 'Sıfat + ad']),
    sOrnek(1, 'Sıfatı nasıl buluruz?', [
      ['Adın önüne "nasıl" sorusunu sorarız. Cevabı sıfattır.', 'Nasıl kalem? → *kırmızı* kalem', 'Nasıl? → niteleme'],
      ['"Kaç" sorusunu sorarız; cevabı sayı sıfatıdır.', 'Kaç kitap? → *üç* kitap', 'Kaç? → sayı'],
      ['"Hangi" sorusunu sorarız; cevabı işaret sıfatı olabilir.', 'Hangi çanta? → *bu* çanta', 'Hangi? → işaret'],
      ['Sayısı tam belli değilse belgisiz sıfattır.', '*birkaç* çocuk, *bazı* günler', 'Tam belli değil → belgisiz']
    ], ['Nasıl, kaç, hangi: sıfatın soruları.', 'Nasıl? Kaç? Hangi?']),
    sKart(2, 'Dört tür sıfat', [
      ['Niteleme sıfatı', 'Nasıl olduğunu söyler: güzel, uzun, temiz, neşeli.'],
      ['Sayı sıfatı', 'Kaç tane olduğunu söyler: bir, iki, beş, on.'],
      ['İşaret sıfatı', 'Hangisi olduğunu gösterir: bu, şu, o.'],
      ['Belgisiz sıfat', 'Tam sayısı belli değildir: birkaç, bazı, her, bütün.']
    ], ['Sıfat türü, sorduğumuz soruya göre belirlenir.', 'Nasıl · Kaç · Hangi'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], gor = {};
      ['n', 's', 'i', 'b'].forEach(function (k) {
        const se = r.shuffle(SIFAT.filter(function (x) { return x[2] === k; })).slice(0, k === 'n' ? 3 : 1);
        se.forEach(function (sf) { if (gor[sf[0]]) return; gor[sf[0]] = 1; l.push({ ad: sf[0] + ' ' + sifatVarlik(r, sf), grup: 'nsib'.indexOf(k), neden: '"' + sf[0] + '" ' + SIFAT_AD[k] + '.' }); });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Sıfatları türlerine göre ayır. Nasıl mı, kaç mı, hangi mi soruyor?', gruplar: ['Niteleme', 'Sayı', 'İşaret', 'Belgisiz'], genis: true, ogeler: tur(), tebrik: 'Harika! Sıfat türlerini ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. Sıfatın sorduğu soruyu bul.', gruplar: ['Niteleme', 'Sayı', 'İşaret', 'Belgisiz'], genis: true, ogeler: tur(), tebrik: 'Doğru! Soruyu bulunca tür kolay.' },
      { yonerge: 'Son tur.', gruplar: ['Niteleme', 'Sayı', 'İşaret', 'Belgisiz'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Sıfatları çok iyi öğrendin.' }
    ];
  }),
  turler: ['tsfBul', 'tsfSoru', 'tsfTur', 'tsfAd'], bolumTur: [['tsfBul', 'tsfAd'], ['tsfSoru'], ['tsfTur', 'tsfSoru']] });

/* ---------- t3-4-4 İş, oluş ve hareket bildiren sözcükler: fiiller ve zaman ---------- */
/* [kök, geçmiş, şimdiki, gelecek, tür] — tür: i iş, o oluş, h hareket */
const FIIL = [
  ['oku', 'okudu', 'okuyor', 'okuyacak', 'i'], ['yaz', 'yazdı', 'yazıyor', 'yazacak', 'i'], ['çiz', 'çizdi', 'çiziyor', 'çizecek', 'i'],
  ['dinle', 'dinledi', 'dinliyor', 'dinleyecek', 'i'], ['pişir', 'pişirdi', 'pişiriyor', 'pişirecek', 'i'], ['topla', 'topladı', 'topluyor', 'toplayacak', 'i'],
  ['sula', 'suladı', 'suluyor', 'sulayacak', 'i'], ['temizle', 'temizledi', 'temizliyor', 'temizleyecek', 'i'], ['boya', 'boyadı', 'boyuyor', 'boyayacak', 'i'],
  ['koş', 'koştu', 'koşuyor', 'koşacak', 'h'], ['yürü', 'yürüdü', 'yürüyor', 'yürüyecek', 'h'], ['zıpla', 'zıpladı', 'zıplıyor', 'zıplayacak', 'h'],
  ['uç', 'uçtu', 'uçuyor', 'uçacak', 'h'], ['yüz', 'yüzdü', 'yüzüyor', 'yüzecek', 'h'], ['otur', 'oturdu', 'oturuyor', 'oturacak', 'h'],
  ['kalk', 'kalktı', 'kalkıyor', 'kalkacak', 'h'], ['git', 'gitti', 'gidiyor', 'gidecek', 'h'], ['gel', 'geldi', 'geliyor', 'gelecek', 'h'],
  ['büyü', 'büyüdü', 'büyüyor', 'büyüyecek', 'o'], ['sarar', 'sarardı', 'sararıyor', 'sararacak', 'o'], ['eri', 'eridi', 'eriyor', 'eriyecek', 'o'],
  ['uyu', 'uyudu', 'uyuyor', 'uyuyacak', 'o'], ['acık', 'acıktı', 'acıkıyor', 'acıkacak', 'o'], ['yorul', 'yoruldu', 'yoruluyor', 'yorulacak', 'o'],
  ['çiçek aç', 'çiçek açtı', 'çiçek açıyor', 'çiçek açacak', 'o'], ['solg', 'soldu', 'soluyor', 'solacak', 'o']
].filter(function (x) { return x[0] !== 'solg'; });
/* öznesi kişi olamayan fiiller ve bunlara yakışan özneler */
const FIIL_OZNE = { 'sarar': ['Yapraklar', 'Otlar', 'Ekinler'], 'eri': ['Kar', 'Buzlar', 'Dondurma'], 'çiçek aç': ['Ağaç', 'Fidan', 'Erik ağacı'], 'büyü': ['Fidan', 'Çiçekler', 'Kardeşim'], 'uç': ['Kuşlar', 'Kelebek', 'Uçak', 'Leylekler'] };
const FIIL_DOGA = Object.keys(FIIL_OZNE);
function fiilOzne(r, f) { return FIIL_OZNE[f[0]] ? r.pick(FIIL_OZNE[f[0]]) : r.pick(TR_ADLAR); }
const ZAMAN_AD = { g: 'geçmiş zaman', s: 'şimdiki zaman', l: 'gelecek zaman' };
const ZAMAN_IPUCU = { g: 'dün, geçen hafta', s: 'şimdi, şu anda', l: 'yarın, gelecek hafta' };
const FIIL_TUR = { i: 'iş (kılış) bildiren fiil', o: 'oluş bildiren fiil', h: 'hareket (durum) bildiren fiil' };
function fiilZaman(f, z) { return z === 'g' ? f[1] : z === 's' ? f[2] : f[3]; }
turEkle('tfZaman', 'T.D.3.4', function (r) {
  const f = r.pick(FIIL), z = r.pick(['g', 's', 'l']), ad = fiilOzne(r, f);
  const s = secenekKur(r, ZAMAN_AD[z], Object.keys(ZAMAN_AD).filter(function (k) { return k !== z; }).map(function (k) { return ZAMAN_AD[k]; }).concat(['soru cümlesi']));
  return { q: '"' + ad + ' ' + fiilZaman(f, z) + '." cümlesindeki iş hangi zamanda yapılmıştır?', gk: 'tfz|' + f[0] + z, opts: s.opts, ans: s.ans,
    why: '"' + fiilZaman(f, z) + '" sözcüğü işin ' + ZAMAN_AD[z] + 'da olduğunu gösterir (' + ZAMAN_IPUCU[z] + ').' };
});
turEkle('tfCevir', 'T.D.3.4', function (r) {
  const f = r.pick(FIIL), z = r.pick(['g', 's', 'l']);
  const s = secenekKur(r, fiilZaman(f, z), ['g', 's', 'l'].filter(function (k) { return k !== z; }).map(function (k) { return fiilZaman(f, k); }).concat([f[0]]));
  return { q: '"' + f[0] + '" sözcüğünün ' + ZAMAN_AD[z] + 'lı biçimi hangisidir?', gk: 'tfc|' + f[0] + z, opts: s.opts, ans: s.ans, why: ZAMAN_AD[z] + ': ' + fiilZaman(f, z) + ' (' + ZAMAN_IPUCU[z] + ')' };
});
turEkle('tfBul', 'T.D.3.4', function (r) {
  const f = r.pick(FIIL.filter(function (x) { return FIIL_DOGA.indexOf(x[0]) < 0; })), z = r.pick(['g', 's', 'l']), ad = r.pick(TR_ADLAR), yer = r.pick(DE_YER), ek = deEk(yer);
  const fz = fiilZaman(f, z);
  const s = secenekKur(r, fz, [ad, yer + ek, r.pick(['çok', 'biraz', 'hemen'])]);
  return { q: '"' + ad + ' ' + yer + ek + ' ' + fz + '." cümlesinde iş, oluş ya da hareket bildiren sözcük hangisidir?', gk: 'tfb|' + f[0] + z + yer, opts: s.opts, ans: s.ans,
    why: '"' + fz + '" sözcüğü bir ' + (f[4] === 'i' ? 'işi' : f[4] === 'o' ? 'oluşu' : 'hareketi') + ' bildiriyor; bu yüzden fiildir.' };
});
turEkle('tfIpucu', 'T.D.3.4', function (r) {
  const f = r.pick(FIIL), z = r.pick(['g', 's', 'l']), ad = fiilOzne(r, f);
  const ip = { g: r.pick(['Dün', 'Geçen hafta', 'Sabah']), s: r.pick(['Şu anda', 'Şimdi']), l: r.pick(['Yarın', 'Gelecek hafta', 'Haftaya']) }[z];
  const s = secenekKur(r, fiilZaman(f, z), ['g', 's', 'l'].filter(function (k) { return k !== z; }).map(function (k) { return fiilZaman(f, k); }));
  return { q: '"' + ip + ' ' + ad + ' ______" cümlesini hangi sözcük doğru tamamlar?', gk: 'tfi|' + f[0] + z + ip, opts: s.opts, ans: s.ans,
    why: '"' + ip + '" sözü ' + ZAMAN_AD[z] + 'ı gösterir; bu yüzden "' + fiilZaman(f, z) + '" gelmelidir.' };
});

konu({ id: 't3-4-4', sinif: 3, ders: 'tur', birim: 3, ad: 'Fiiller ve zaman', cikti: 'T.D.3.4',
  bolumler: ['Fiil nedir?', 'Üç zaman', 'Zaman ipuçları'],
  sahneler: [
    sIki(0, 'İş, oluş ve hareket', 'Sözcük', 'Ne bildirir?', [
      ['Merhaba! Bir iş, oluş ya da hareket bildiren sözcüklere fiil deriz.', null, null, 'Merhaba! Fiiller iş, oluş ve hareket bildirir.'],
      ['Okudu. Bu bir iştir; birinin yaptığı bir iştir.', 0, 'okudu'],
      ['İş bildirir.', 1, 'iş'],
      ['Koştu. Bu bir harekettir.', 0, 'koştu'],
      ['Hareket bildirir.', 1, 'hareket'],
      ['Sarardı. Yaprak kendiliğinden sararır; bu bir oluştur.', 0, 'sarardı'],
      ['Oluş bildirir.', 1, 'oluş']
    ], ['Fiil, iş, oluş ya da hareket bildirir.', 'Fiil = iş · oluş · hareket']),
    sSira(1, 'Zaman çizgisi', [
      ['Olmuş bitmiş işler geçmiş zamandadır. Okudu diyoruz.', '⏮️', 'Geçmiş: okudu', 'Dün, geçen hafta'],
      ['Şu anda yapılan işler şimdiki zamandadır. Okuyor deriz.', '⏯️', 'Şimdi: okuyor', 'Şu anda, şimdi'],
      ['Henüz yapılmamış, yapılacak işler gelecek zamandadır. Okuyacak deriz.', '⏭️', 'Gelecek: okuyacak', 'Yarın, haftaya']
    ], ['Geçmiş, şimdiki ve gelecek zaman.', 'okudu · okuyor · okuyacak']),
    sOrnek(2, 'Cümledeki zaman ipuçları', [
      ['Dün, geçen hafta gibi sözler geçmiş zamanı gösterir.', '*Dün* kitabını okudu.', 'Dün → geçmiş'],
      ['Şu anda, şimdi gibi sözler şimdiki zamanı gösterir.', '*Şu anda* kitabını okuyor.', 'Şu anda → şimdiki'],
      ['Yarın, haftaya gibi sözler gelecek zamanı gösterir.', '*Yarın* kitabını okuyacak.', 'Yarın → gelecek'],
      ['Fiilin sonundaki ek de zamanı söyler.', 'oku*du* · oku*yor* · oku*yacak*', 'Ek zamanı gösterir.']
    ], ['Zamanı hem ipucu sözcükler hem fiilin eki gösterir.', 'İpucu söz + fiil eki'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], se = r.shuffle(FIIL).slice(0, 6);
      se.forEach(function (f, i) {
        const z = ['g', 's', 'l'][i % 3], ad = fiilOzne(r, f);
        l.push({ ad: ad + ' ' + fiilZaman(f, z) + '.', grup: 'gsl'.indexOf(z), neden: '"' + fiilZaman(f, z) + '" ' + ZAMAN_AD[z] + 'ı gösterir.' });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Cümleleri zamanına göre ayır. İş olmuş mu, oluyor mu, olacak mı?', gruplar: ['Geçmiş', 'Şimdiki', 'Gelecek'], genis: true, ogeler: tur(), tebrik: 'Harika! Zamanları ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. Fiilin sonundaki eke bak.', gruplar: ['Geçmiş', 'Şimdiki', 'Gelecek'], genis: true, ogeler: tur(), tebrik: 'Doğru! Ek zamanı gösterir.' },
      { yonerge: 'Son tur.', gruplar: ['Geçmiş', 'Şimdiki', 'Gelecek'], genis: true, ogeler: tur(), tebrik: 'Tebrikler! Üç zamanı da öğrendin.' }
    ];
  }),
  turler: ['tfZaman', 'tfCevir', 'tfBul', 'tfIpucu'], bolumTur: [['tfBul'], ['tfZaman', 'tfCevir'], ['tfIpucu', 'tfZaman']] });
