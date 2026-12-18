/* ===== 3. sınıf Türkçe · 4. Tema: Bilgi Hazinemiz (1): özel ad - cins ad; tekil - çoğul adlar =====
   Program: T.D.3.4 (söz varlığı ve dil bilgisi), T.Y.3.3 (yazım) */

/* ---------- t3-4-1 Özel ad ve cins ad ---------- */
const OZEL_AD = {
  kisi: ['Elif', 'Mustafa Kemal Atatürk', 'Mehmet Akif Ersoy', 'Yunus Emre', 'Nasreddin Hoca', 'Mimar Sinan', 'Aziz Sancar', 'Cahit Arf', 'Fatih Sultan Mehmet', 'Barış Manço'],
  yer: ['Ankara', 'İstanbul', 'İzmir', 'Trabzon', 'Konya', 'Erzurum', 'Van Gölü', 'Kızılırmak', 'Uludağ', 'Toroslar', 'Türkiye', 'Kapadokya'],
  kurum: ['Türk Dil Kurumu', 'Millî Eğitim Bakanlığı', 'Atatürk İlkokulu', 'Türkiye Büyük Millet Meclisi', 'Kızılay'],
  hayvan: ['Karabaş', 'Pamuk', 'Minnoş', 'Boncuk', 'Tekir'],
  kitap: ['Çalıkuşu', 'Küçük Prens', 'Nasreddin Hoca Fıkraları', 'Safahat'],
  gun: ['Pazartesi', 'Cuma', 'Ocak', 'Nisan', 'Ramazan Bayramı', '29 Ekim Cumhuriyet Bayramı', '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı']
};
const OZEL_TUR_AD = { kisi: 'kişi adı', yer: 'yer adı', kurum: 'kurum adı', hayvan: 'hayvana verilen ad', kitap: 'kitap adı', gun: 'gün, ay ya da bayram adı' };
const CINS_AD = ['kalem', 'defter', 'çanta', 'okul', 'öğretmen', 'öğrenci', 'kitap', 'masa', 'sandalye', 'pencere', 'ağaç', 'çiçek', 'kuş', 'kedi', 'köpek', 'deniz', 'dağ', 'nehir', 'şehir', 'ülke', 'bayram', 'gün', 'ay', 'bisiklet', 'top', 'bahçe', 'sokak', 'ev', 'kapı', 'ekmek', 'su', 'süt', 'elma', 'armut', 'arkadaş', 'kardeş', 'anne', 'baba', 'dede', 'nine', 'doktor', 'çiftçi', 'manav', 'fırın', 'köprü', 'orman', 'göl', 'ada', 'tahta', 'silgi'];
function ozelSec(r) { const t = r.pick(Object.keys(OZEL_AD)); return { ad: r.pick(OZEL_AD[t]), tur: t }; }
turEkle('toOzelMi', 'T.D.3.4', function (r) {
  const ozel = r() < 0.5;
  if (ozel) {
    const x = ozelSec(r), s = secenekKur(r, x.ad, r.shuffle(CINS_AD).slice(0, 3));
    return { q: 'Aşağıdakilerden hangisi özel addır?', gk: 'too|' + x.ad, opts: s.opts, ans: s.ans, why: '"' + x.ad + '" bir ' + OZEL_TUR_AD[x.tur] + 'dır; tek bir varlığa verilir, bu yüzden özel addır ve büyük harfle başlar.' };
  }
  const c = r.pick(CINS_AD), y = [];
  for (let i = 0; i < 3; i++) { const o = ozelSec(r); if (y.indexOf(o.ad) < 0) y.push(o.ad); }
  while (y.length < 3) y.push(ozelSec(r).ad);
  const s = secenekKur(r, c, y);
  return { q: 'Aşağıdakilerden hangisi cins addır?', gk: 'toc|' + c, opts: s.opts, ans: s.ans, why: '"' + c + '" aynı türden bütün varlıkların ortak adıdır; bu yüzden cins addır ve küçük harfle yazılır.' };
});
turEkle('toYazim', 'T.Y.3.3', function (r) {
  const x = ozelSec(r), f = r.pick(['çok sevilir', 'burada anlatılır', 'herkes tanır', 'bizim için önemlidir']);
  const dogru = x.ad + ' ' + f + '.', yanlis = [x.ad.toLocaleLowerCase('tr') + ' ' + f + '.', x.ad.toLocaleUpperCase('tr') + ' ' + f + '.', x.ad.toLocaleLowerCase('tr').charAt(0) + x.ad.slice(1) + ' ' + f + '.'];
  const s = secenekKur(r, dogru, yanlis.filter(function (y, i, a) { return y !== dogru && a.indexOf(y) === i; }));
  return { q: 'Hangi cümle doğru yazılmıştır?', gk: 'toy|' + x.ad, opts: s.opts, ans: s.ans, why: '"' + x.ad + '" özel addır; her sözcüğü büyük harfle başlar.' };
});
turEkle('toTur', 'T.D.3.4', function (r) {
  const x = ozelSec(r), baska = r.shuffle(Object.keys(OZEL_AD).filter(function (t) { return t !== x.tur; })).slice(0, 3).map(function (t) { return OZEL_TUR_AD[t]; });
  const s = secenekKur(r, OZEL_TUR_AD[x.tur], baska);
  return { q: '"' + x.ad + '" hangi tür özel addır?', gk: 'tot|' + x.ad, opts: s.opts, ans: s.ans, why: '"' + x.ad + '" bir ' + OZEL_TUR_AD[x.tur] + 'dır.' };
});
turEkle('toKesme', 'T.Y.3.3', function (r) {
  const t = r.pick(['kisi', 'yer']), ad = r.pick(OZEL_AD[t]), ek = r.pick([['\'e', 'e'], ['\'de', 'de'], ['\'den', 'den'], ['\'nin', 'nin']]);
  const son = trSonUnlu(ad), kalin = 'aıou'.indexOf(son) >= 0, unluBiter = 'aeıioöuü'.indexOf(ad.slice(-1).toLocaleLowerCase('tr')) >= 0;
  const yazi = ek[1] === 'e' ? (kalin ? (unluBiter ? '\'ya' : '\'a') : (unluBiter ? '\'ye' : '\'e'))
    : ek[1] === 'de' ? (trSertMi(ad) ? (kalin ? '\'ta' : '\'te') : (kalin ? '\'da' : '\'de'))
      : ek[1] === 'den' ? (trSertMi(ad) ? (kalin ? '\'tan' : '\'ten') : (kalin ? '\'dan' : '\'den'))
        : (unluBiter ? (kalin ? '\'nın' : '\'nin') : (kalin ? '\'ın' : '\'in'));
  const dogru = ad + yazi, yanlis = [ad + yazi.replace('\'', ''), ad + ' ' + yazi.replace('\'', ''), ad.toLocaleLowerCase('tr') + yazi];
  const s = secenekKur(r, dogru, yanlis);
  return { q: '"' + ad + '" sözcüğüne ek geldiğinde hangisi doğru yazılır?', gk: 'tok|' + ad + yazi, opts: s.opts, ans: s.ans, why: 'Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır: ' + dogru };
});

konu({ id: 't3-4-1', sinif: 3, ders: 'tur', birim: 3, ad: 'Özel ad ve cins ad', cikti: 'T.D.3.4 · T.Y.3.3',
  bolumler: ['Adlar ikiye ayrılır', 'Özel adın yazımı', 'Kesme işareti'],
  sahneler: [
    sIki(0, 'Tek bir varlık mı, hepsi mi?', 'Özel ad', 'Cins ad', [
      ['Merhaba! Varlıklara verdiğimiz adlar iki çeşittir: özel ad ve cins ad.', null, null, 'Merhaba! Adlar özel ve cins olmak üzere ikiye ayrılır.'],
      ['Elif. Bu, tek bir kişinin adıdır. Özel addır.', 0, 'Elif'],
      ['Öğrenci. Bütün öğrencilerin ortak adıdır. Cins addır.', 1, 'öğrenci'],
      ['Ankara. Tek bir şehrin adıdır: özel ad.', 0, 'Ankara'],
      ['Şehir. Bütün şehirlerin ortak adı: cins ad.', 1, 'şehir'],
      ['Karabaş. Bir köpeğe verilen addır: özel ad.', 0, 'Karabaş'],
      ['Köpek. Bütün köpeklerin ortak adı: cins ad.', 1, 'köpek']
    ], ['Özel ad tek bir varlığa, cins ad aynı türden varlıkların hepsine verilir.', 'Özel ad: tek varlık · Cins ad: tür']),
    sOrnek(1, 'Özel adlar büyük harfle başlar', [
      ['Kişi adları ve soyadları büyük harfle başlar.', '*M*ustafa *K*emal *A*tatürk', 'Kişi adı'],
      ['Yer adları da büyük harfle başlar.', '*A*nkara, *V*an *G*ölü, *U*ludağ', 'Yer adı'],
      ['Kurum adlarının her sözcüğü büyük harfle başlar.', '*T*ürk *D*il *K*urumu', 'Kurum adı'],
      ['Gün, ay ve bayram adları da özel addır.', '*P*azartesi, *N*isan, *2*3 *N*isan', 'Gün, ay, bayram']
    ], ['Özel adın her sözcüğü büyük harfle başlar.', 'Özel ad → büyük harf']),
    sKart(2, 'Kesme işareti', [
      ['Kural', 'Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır.'],
      ['Örnek', 'Ankara\'da · Elif\'in · Türkiye\'ye · Nisan\'da'],
      ['Dikkat', 'Cins adlarda kesme işareti kullanılmaz: okulda, kitabın, bahçeye.']
    ], ['Özel ad + ek = kesme işareti. Cins adda kesme yoktur.', 'Özel ad\'da ✓ · cins adda ✗'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [];
      for (let i = 0; i < 3; i++) { const o = ozelSec(r); if (l.filter(function (x) { return x.ad === o.ad; }).length) { i--; continue; } l.push({ ad: o.ad, grup: 0, neden: 'Tek bir varlığa verilmiş bir ' + OZEL_TUR_AD[o.tur] + 'dır: özel ad.' }); }
      r.shuffle(CINS_AD).slice(0, 3).forEach(function (c) { l.push({ ad: c, grup: 1, neden: 'Aynı türden bütün varlıkların ortak adıdır: cins ad.' }); });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Adları özel ad ve cins ad olarak ayır. Tek bir varlığa mı verilmiş, yoksa hepsinin ortak adı mı?', gruplar: ['Özel ad', 'Cins ad'], ogeler: tur(), tebrik: 'Harika! Özel ve cins adları ayırt ediyorsun.' },
      { yonerge: 'Bir tur daha. Büyük harfle başlıyorsa çoğu zaman özel addır.', gruplar: ['Özel ad', 'Cins ad'], ogeler: tur(), tebrik: 'Doğru! Özel adlar büyük harfle başlar.' },
      { yonerge: 'Son tur. Bu ad bir tek varlığı mı gösteriyor?', gruplar: ['Özel ad', 'Cins ad'], ogeler: tur(), tebrik: 'Tebrikler! Konuyu iyi öğrendin.' }
    ];
  }),
  turler: ['toOzelMi', 'toYazim', 'toTur', 'toKesme'], bolumTur: [['toOzelMi', 'toTur'], ['toYazim'], ['toKesme', 'toOzelMi']] });

/* ---------- t3-4-2 Tekil ve çoğul adlar ---------- */
function cogulEk(s) {
  const u = trSonUnlu(s), kalin = 'aıou'.indexOf(u) >= 0;
  return s + (kalin ? 'lar' : 'ler');
}
turEkle('tcCogulYap', 'T.D.3.4', function (r) {
  const c = r.pick(CINS_AD), d = cogulEk(c);
  const yanlis = [c + (d.slice(-3) === 'lar' ? 'ler' : 'lar'), c + 'ler' + 'ler', c + 'lar' + 'lar'].filter(function (x, i, a) { return x !== d && a.indexOf(x) === i; });
  const s = secenekKur(r, d, yanlis.slice(0, 3));
  return { q: '"' + c + '" sözcüğünün çoğulu hangisidir?', gk: 'tcc|' + c, opts: s.opts, ans: s.ans, why: '"' + c + '" sözcüğünün son ünlüsü "' + trSonUnlu(c) + '". ' + ('aıou'.indexOf(trSonUnlu(c)) >= 0 ? 'Kalın ünlü olduğu için "-lar" gelir' : 'İnce ünlü olduğu için "-ler" gelir') + ': ' + d };
});
turEkle('tcTekilMi', 'T.D.3.4', function (r) {
  const c = r.pick(CINS_AD), cogul = r() < 0.5, sz = cogul ? cogulEk(c) : c;
  const s = secenekKur(r, cogul ? 'çoğul ad' : 'tekil ad', cogul ? ['tekil ad', 'özel ad', 'topluluk adı'] : ['çoğul ad', 'özel ad', 'topluluk adı']);
  return { q: '"' + sz + '" sözcüğü için ne söylenebilir?', gk: 'tct|' + sz, opts: s.opts, ans: s.ans,
    why: cogul ? '"' + sz + '" sözcüğünde "-' + sz.slice(c.length) + '" çokluk eki vardır; birden çok varlığı anlatır, çoğul addır.' : '"' + sz + '" tek bir varlığı anlatır ve çokluk eki almamıştır; tekil addır.' };
});
turEkle('tcCumle', 'T.D.3.4', function (r) {
  const c = r.pick(CINS_AD), d = cogulEk(c), say = r.int(2, 9);
  const dogru = say + ' ' + c, yanlis = [say + ' ' + d, d + ' ' + say, say + ' ' + c + 'ler' + 'i'].filter(function (x, i, a) { return x !== dogru && a.indexOf(x) === i; });
  const s = secenekKur(r, dogru, yanlis.slice(0, 3));
  return { q: 'Hangisi doğru kullanımdır?', gk: 'tcu|' + c + say, opts: s.opts, ans: s.ans, why: 'Sayı sıfatından sonra ad çoğul yapılmaz: "' + dogru + '" doğru, "' + say + ' ' + d + '" yanlıştır.' };
});
soruDogruYanlis('tcBilgi', 'T.D.3.4', 'Tekil ve çoğul adlar',
  ['Tek bir varlığı anlatan adlara tekil ad denir.', 'Birden çok varlığı anlatan adlara çoğul ad denir.', 'Çoğul adlar "-lar" ya da "-ler" eki alır.', 'Kalın ünlüyle biten sözcükler "-lar" ekini alır.', 'İnce ünlüyle biten sözcükler "-ler" ekini alır.', 'Sayı belirten sözcüklerden sonra ad çoğul yapılmaz.'],
  [['Çoğul adlar "-ler" ve "-lar" dışında ekler de alır.', 'Çokluk eki yalnız "-lar" ve "-ler"dir.'],
   ['Bütün adlar "-lar" ekini alır.', 'Kalın ünlülü sözcükler "-lar", ince ünlülü sözcükler "-ler" alır.'],
   ['"Üç kalemler" doğru bir kullanımdır.', 'Sayıdan sonra ad çoğul yapılmaz: "üç kalem" doğrudur.'],
   ['Tekil ad birden çok varlığı anlatır.', 'Tekil ad tek bir varlığı anlatır.']]);

konu({ id: 't3-4-2', sinif: 3, ders: 'tur', birim: 3, ad: 'Tekil ve çoğul adlar', cikti: 'T.D.3.4',
  bolumler: ['Tek mi, çok mu?', 'Hangi ek gelir?', 'Dikkat edilecek nokta'],
  sahneler: [
    sIki(0, 'Bir varlık mı, birden çok mu?', 'Tekil ad', 'Çoğul ad', [
      ['Merhaba! Bir adın tek bir varlığı mı yoksa birden çok varlığı mı anlattığına bakarız.', null, null, 'Merhaba! Adlar tekil ya da çoğul olur.'],
      ['Kalem. Tek bir varlık: tekil ad.', 0, 'kalem'],
      ['Kalemler. Birden çok varlık: çoğul ad.', 1, 'kalemler'],
      ['Kuş: tekil.', 0, 'kuş'],
      ['Kuşlar: çoğul.', 1, 'kuşlar'],
      ['Öğretmen: tekil.', 0, 'öğretmen'],
      ['Öğretmenler: çoğul.', 1, 'öğretmenler']
    ], ['Çokluk eki "-lar" ya da "-ler"dir.', 'Çokluk eki: -lar / -ler']),
    sOrnek(1, 'Kalın mı ince mi?', [
      ['Sözcüğün son ünlüsüne bakarız. Kalın ünlüyse "-lar" gelir.', 'kal*a*m → kalem değil; kit*a*p → kitap*lar*', 'a, ı, o, u → -lar'],
      ['İnce ünlüyse "-ler" gelir.', 'kal*e*m → kalem*ler*, çiç*e*k → çiçek*ler*', 'e, i, ö, ü → -ler'],
      ['Son ünlüye bakmak yeterlidir, öncekilere değil.', 'ok*u*l → okul*lar*', 'Yalnız son ünlü'],
      ['Yanlış ek seçersek kulağımız hemen fark eder.', 'kitapler ✗ · kitaplar ✓', 'Kulağın kuralı bilir.']
    ], ['Son ünlü kalınsa -lar, inceyse -ler.', 'Son ünlüye bak.']),
    sKart(2, 'Aklında kalsın', [
      ['Tekil ad', 'Tek bir varlığı anlatır: kuş, kalem, okul.'],
      ['Çoğul ad', 'Birden çok varlığı anlatır: kuşlar, kalemler, okullar.'],
      ['Önemli kural', 'Sayı belirten sözcükten sonra ad çoğul yapılmaz: "beş kalem" ✓, "beş kalemler" ✗']
    ], ['Sayıdan sonra ad çoğul yapılmaz.', 'beş kalem ✓ · beş kalemler ✗'])
  ],
  dene: DeneSinifla(function (r) {
    const tur = function () {
      const l = [], se = r.shuffle(CINS_AD).slice(0, 6);
      se.forEach(function (c, i) {
        const cogul = i % 2 === 1, sz = cogul ? cogulEk(c) : c;
        l.push({ ad: sz, grup: cogul ? 1 : 0, neden: cogul ? '"' + sz + '" çokluk eki almış; birden çok varlığı anlatır.' : '"' + sz + '" çokluk eki almamış; tek bir varlığı anlatır.' });
      });
      return r.shuffle(l);
    };
    return [
      { yonerge: 'Adları tekil ve çoğul olarak ayır. Sonunda "-lar" ya da "-ler" var mı?', gruplar: ['Tekil ad', 'Çoğul ad'], ogeler: tur(), tebrik: 'Harika! Çokluk ekini iyi tanıyorsun.' },
      { yonerge: 'Bir tur daha. Sözcük bir varlığı mı, birden çoğunu mu anlatıyor?', gruplar: ['Tekil ad', 'Çoğul ad'], ogeler: tur(), tebrik: 'Doğru! Tekil ve çoğulu ayırt ediyorsun.' },
      { yonerge: 'Son tur. Dikkatli bak.', gruplar: ['Tekil ad', 'Çoğul ad'], ogeler: tur(), tebrik: 'Tebrikler! Konuyu öğrendin.' }
    ];
  }),
  turler: ['tcCogulYap', 'tcTekilMi', 'tcCumle', 'tcBilgi'], bolumTur: [['tcTekilMi', 'tcBilgi'], ['tcCogulYap'], ['tcCumle', 'tcBilgi']] });
