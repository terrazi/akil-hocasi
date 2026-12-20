/* ===== 3. sınıf Hayat Bilgisi · ek içerik ve soru türleri =====
   Var olan veri tablolarını genişletir ve ikili karşılaştırma soruları ekler.
   Bu dosya h3_1 ... h3_6 dosyalarından SONRA yüklenir. */

/* --- iller (Ülkemizde Hayat) --- */
[['Çanakkale', 'şehitliklerimizin bulunduğu ilimizdir', 'Çanakkale Savaşı burada kazanılmıştır.'],
 ['Edirne', 'Selimiye Camisi\'nin bulunduğu ilimizdir', 'Mimar Sinan\'ın ustalık eseri buradadır.'],
 ['Kayseri', 'Erciyes Dağı\'nın eteğindeki ilimizdir', 'Pastırması ve sucuğuyla ünlüdür.'],
 ['Gaziantep', 'mutfağıyla ünlü ilimizdir', 'Baklavası ve bakır işlemeciliğiyle bilinir.'],
 ['Rize', 'çay bahçeleriyle ünlü ilimizdir', 'Yağmurlu iklimi ve yaylalarıyla bilinir.'],
 ['Van', 'Türkiye\'nin en büyük gölünün bulunduğu ilimizdir', 'Van kedisi ve kahvaltısıyla ünlüdür.'],
 ['Erzurum', 'kış sporlarıyla ünlü ilimizdir', 'Palandöken Kayak Merkezi buradadır.'],
 ['Adana', 'Çukurova\'nın merkezindeki ilimizdir', 'Pamuk tarımı ve kebabıyla bilinir.'],
 ['Samsun', 'Atatürk\'ün 19 Mayıs 1919\'da çıktığı ilimizdir', 'Kurtuluş Savaşı burada başlamıştır.'],
 ['Mardin', 'taş evleriyle ünlü ilimizdir', 'Mezopotamya Ovası\'na bakan tarihî bir şehirdir.'],
 ['Eskişehir', 'lületaşıyla ünlü ilimizdir', 'Porsuk Çayı şehrin içinden geçer.'],
 ['Muğla', 'mavi yolculuğun yapıldığı ilimizdir', 'Bodrum, Marmaris ve Fethiye buradadır.'],
 ['Kars', 'kaşar peyniri ve kazlarıyla ünlü ilimizdir', 'Ani Harabeleri buradadır.'],
 ['Malatya', 'kayısısıyla ünlü ilimizdir', 'Dünya kayısı üretiminde ilk sıradadır.'],
 ['Afyonkarahisar', 'mermeri ve sucuğuyla ünlü ilimizdir', 'Kaplıcalarıyla da bilinir.'],
 ['Sivas', 'Kongre\'nin toplandığı ilimizdir', 'Divriği Ulu Camisi buradadır.'],
 ['Diyarbakır', 'surlarıyla ünlü ilimizdir', 'Karpuzuyla da bilinir.'],
 ['Zonguldak', 'taş kömürü çıkarılan ilimizdir', 'Madencilik şehridir.'],
 ['Balıkesir', 'Kaz Dağları\'nın bulunduğu ilimizdir', 'Zeytinyağı ve süt ürünleriyle bilinir.'],
 ['Giresun', 'fındığıyla ünlü ilimizdir', 'Karadeniz kıyısındadır.']].forEach(function (x) { ILIMIZ.push(x); });

/* --- besinler --- */
[['kefir', 'süt grubu', 'bağışıklığı destekler'], ['lor peyniri', 'süt grubu', 'protein ve kalsiyum sağlar'],
 ['hindi eti', 'et grubu', 'protein kaynağıdır'], ['nohut', 'et grubu', 'bitkisel protein sağlar'],
 ['ceviz', 'et grubu', 'faydalı yağ ve protein içerir'], ['badem', 'et grubu', 'enerji ve protein verir'],
 ['muz', 'sebze ve meyve grubu', 'potasyum ve enerji verir'], ['karpuz', 'sebze ve meyve grubu', 'su ihtiyacını destekler'],
 ['salatalık', 'sebze ve meyve grubu', 'su ve lif sağlar'], ['biber', 'sebze ve meyve grubu', 'C vitamini içerir'],
 ['armut', 'sebze ve meyve grubu', 'lif sağlar'], ['üzüm', 'sebze ve meyve grubu', 'enerji verir'],
 ['kabak', 'sebze ve meyve grubu', 'vitamin sağlar'], ['patates', 'sebze ve meyve grubu', 'enerji verir'],
 ['çilek', 'sebze ve meyve grubu', 'C vitamini içerir'], ['kayısı', 'sebze ve meyve grubu', 'A vitamini sağlar'],
 ['simit', 'tahıl grubu', 'enerji verir'], ['pide', 'tahıl grubu', 'enerji kaynağıdır'],
 ['arpa', 'tahıl grubu', 'lif sağlar'], ['mısır', 'tahıl grubu', 'enerji verir'],
 ['tarhana', 'tahıl grubu', 'kışın tok tutar']].forEach(function (x) { BESIN.push(x); });

/* --- canlılar --- */
[['koyun', 'hayvan', 'memeli'], ['keçi', 'hayvan', 'memeli'], ['fil', 'hayvan', 'memeli'], ['aslan', 'hayvan', 'memeli'],
 ['tilki', 'hayvan', 'memeli'], ['sincap', 'hayvan', 'memeli'], ['yunus', 'hayvan', 'memeli'],
 ['karga', 'hayvan', 'kuş'], ['baykuş', 'hayvan', 'kuş'], ['tavuk', 'hayvan', 'kuş'], ['ördek', 'hayvan', 'kuş'],
 ['levrek', 'hayvan', 'balık'], ['palamut balığı', 'hayvan', 'balık'], ['mezgit', 'hayvan', 'balık'],
 ['timsah', 'hayvan', 'sürüngen'], ['bukalemun', 'hayvan', 'sürüngen'],
 ['semender', 'hayvan', 'çift yaşamlı'],
 ['çınar', 'bitki', 'ağaç'], ['ceviz ağacı', 'bitki', 'ağaç'], ['elma ağacı', 'bitki', 'ağaç'], ['söğüt', 'bitki', 'ağaç'],
 ['menekşe', 'bitki', 'çiçek'], ['karanfil', 'bitki', 'çiçek'], ['sümbül', 'bitki', 'çiçek'], ['nergis', 'bitki', 'çiçek'],
 ['arpa bitkisi', 'bitki', 'tarım bitkisi'], ['pamuk', 'bitki', 'tarım bitkisi'], ['ayçiçeği', 'bitki', 'tarım bitkisi'],
 ['patlıcan', 'bitki', 'tarım bitkisi'], ['nohut bitkisi', 'bitki', 'tarım bitkisi']].forEach(function (x) { CANLI_GRUP.push(x); });

/* --- davranışlar --- */
['Büyüklerin elini öpmek', 'Teşekkür etmek', 'Özür dilemek', 'Sıranı beklemek', 'Arkadaşını dinlemek',
 'Oyuncağını paylaşmak', 'Kütüphane kitabını zamanında geri vermek', 'Yere düşeni kaldırmak',
 'Küçüklere yardım etmek', 'Hasta arkadaşını ziyaret etmek', 'Sınıfı temiz tutmak',
 'Komşuya selam vermek'].forEach(function (x) { DAVRANIS_DOGRU.push(x); });
['Arkadaşına lakap takmak', 'Sırada itişmek', 'Yemek yerken konuşmak', 'Başkasının defterine karalamak',
 'Söz almadan bağırmak', 'Sınıf eşyasını kırmak', 'Arkadaşını dışlamak',
 'Büyüklerin sözünü kesmek'].forEach(function (x) { DAVRANIS_YANLIS.push(x); });

/* --- trafik --- */
['Bisiklet sürerken kuralları bilmek', 'Otobüste tutunarak durmak', 'Arka koltukta oturmak',
 'Karşıya geçerken koşmamak', 'Yaya geçidinde sürücüyle göz göze gelmek',
 'Gece açık renk kıyafet giymek'].forEach(function (x) { TRAFIK_DOGRU.push(x); });
['Araç içinde ayağa kalkmak', 'Yolda bisiklet yarışı yapmak', 'Kulaklıkla karşıya geçmek',
 'Durakta sıraya girmemek', 'Araç hareket hâlindeyken kapıyı açmak',
 'Kaldırımda koşarak itişmek'].forEach(function (x) { TRAFIK_YANLIS.push(x); });

/* --- tasarruf / israf --- */
['Dişlerini fırçalarken musluğu kapatmak', 'Kısa süre duş almak', 'Kâğıdın iki yüzünü de kullanmak',
 'Yemeği tabağa ihtiyacı kadar koymak', 'Eski kıyafetleri ihtiyacı olana vermek',
 'Kitapları özenle kullanıp kardeşine bırakmak'].forEach(function (x) { if (typeof TASARRUF !== 'undefined' && TASARRUF[0] && TASARRUF[0].length === 1) TASARRUF.push([x]); });
['Televizyonu izlemeden açık bırakmak', 'Yarım kalan ekmeği çöpe atmak', 'Oyuncakları kırıp atmak',
 'Defterin bir sayfasını kullanıp atmak', 'Klimayı pencere açıkken çalıştırmak'].forEach(function (x) { ISRAF.push(x); });

/* ---------- ek soru türleri: ikili karşılaştırma ---------- */
turEkle('hiIlCift', 'HB.3.5.3', function (r) {
  const d = r.pick(ILIMIZ), yanlis = r.shuffle(ILIMIZ.filter(function (x) { return x !== d; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, d[0], yanlis);
  return { q: 'Hangi ilimiz ' + d[1] + '?', gk: 'hic|' + d[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans, why: d[0] + ', ' + d[1] + '. ' + d[2] };
});
turEkle('hiIlBilgi', 'HB.3.5.3', function (r) {
  const d = r.pick(ILIMIZ), yanlis = tekilAl(r.shuffle(ILIMIZ.filter(function (x) { return x !== d; })).map(function (x) { return x[2]; }), 3);
  const s = secenekKur(r, d[2], yanlis);
  return { q: d[0] + ' ilimizle ilgili hangisi doğrudur?', gk: 'hib|' + d[0], opts: s.opts, ans: s.ans, why: d[0] + ' ' + d[1] + '. ' + d[2], uzun: true };
});
turEkle('hbBesinCift', 'HB.3.3.4', function (r) {
  const g = r.pick(BESIN_GRUP), d = r.pick(BESIN.filter(function (x) { return x[1] === g; }));
  const yanlis = r.shuffle(BESIN.filter(function (x) { return x[1] !== g; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, d[0], yanlis);
  return { q: 'Hangisi ' + g + 'ndandır?', gk: 'hbc|' + d[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans, why: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ' ' + g + 'ndandır; ' + d[2] + '.' };
});
turEkle('hbBesinFayda', 'HB.3.3.4', function (r) {
  const d = r.pick(BESIN), yanlis = tekilAl(r.shuffle(BESIN.filter(function (x) { return x[2] !== d[2]; })).map(function (x) { return x[2]; }), 3);
  const s = secenekKur(r, d[2], yanlis);
  return { q: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ' vücudumuza nasıl yarar sağlar?', gk: 'hbf|' + d[0], opts: s.opts, ans: s.ans,
    why: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ' ' + d[2] + '. (' + d[1] + ')', uzun: true };
});
turEkle('hcCanliCift', 'HB.3.6.1', function (r) {
  const g = r.pick(['memeli', 'kuş', 'balık', 'sürüngen', 'ağaç', 'çiçek', 'tarım bitkisi']);
  const d = r.pick(CANLI_GRUP.filter(function (x) { return x[2] === g; }));
  const yanlis = r.shuffle(CANLI_GRUP.filter(function (x) { return x[2] !== g; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, d[0], yanlis);
  return { q: 'Hangisi bir ' + trDir(g) + '?', gk: 'hcc|' + d[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ' bir ' + trDir(d[1]) + ' ve ' + g + ' grubundadır.' };
});
turEkle('hcBitkiHayvan', 'HB.3.6.1', function (r) {
  const bitki = r() < 0.5, d = r.pick(CANLI_GRUP.filter(function (x) { return x[1] === (bitki ? 'bitki' : 'hayvan'); }));
  const yanlis = r.shuffle(CANLI_GRUP.filter(function (x) { return x[1] !== d[1]; })).slice(0, 3).map(function (x) { return x[0]; });
  const s = secenekKur(r, d[0], yanlis);
  return { q: 'Hangisi bir ' + (bitki ? 'bitkidir' : 'hayvandır') + '?', gk: 'hbh|' + d[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ' bir ' + trDir(d[1]) + ' (' + d[2] + ').' };
});
turEkle('hdDavranisCift', 'HB.3.1.4', function (r) {
  const dogru = r() < 0.5;
  const d = r.pick(dogru ? DAVRANIS_DOGRU : DAVRANIS_YANLIS);
  const yanlis = r.shuffle(dogru ? DAVRANIS_YANLIS : DAVRANIS_DOGRU).slice(0, 3);
  const s = secenekKur(r, d, yanlis);
  return { q: 'Hangisi ' + (dogru ? 'doğru' : 'yanlış') + ' bir davranıştır?', gk: 'hdc|' + d + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru ? '"' + d + '" saygılı ve nazik bir davranıştır.' : '"' + d + '" başkalarını rahatsız eden bir davranıştır.', uzun: true };
});
turEkle('htTrafikCift', 'HB.3.4.2', function (r) {
  const dogru = r() < 0.5;
  const d = r.pick(dogru ? TRAFIK_DOGRU : TRAFIK_YANLIS);
  const yanlis = r.shuffle(dogru ? TRAFIK_YANLIS : TRAFIK_DOGRU).slice(0, 3);
  const s = secenekKur(r, d, yanlis);
  return { q: 'Trafikte hangisi ' + (dogru ? 'DOĞRUDUR' : 'YANLIŞTIR') + '?', gk: 'htc|' + d + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: dogru ? '"' + d + '" güvenliğimiz için doğru bir davranıştır.' : '"' + d + '" kaza riskini artıran yanlış bir davranıştır.', uzun: true };
});
turEkle('htIsaret', 'HB.3.4.1', function (r) {
  const d = r.pick(TRAFIK_ISARET), yanlis = tekilAl(r.shuffle(TRAFIK_ISARET.filter(function (x) { return x !== d && x[1] !== d[1]; })).map(function (x) { return x[0]; }), 3);
  const s = secenekKur(r, d[0], yanlis);
  return { q: 'Hangisi ' + d[1] + '?', gk: 'hti|' + d[0] + '|' + yanlis[0], opts: s.opts, ans: s.ans, why: d[0] + ': ' + d[1] + '. ' + d[2] };
});
turEkle('hsIsraf', 'HB.3.2.4', function (r) {
  const israf = r() < 0.5;
  const tasarrufL = ['Dişlerini fırçalarken musluğu kapatmak', 'Kısa süre duş almak', 'Kâğıdın iki yüzünü de kullanmak',
    'Yemeği tabağa ihtiyacı kadar koymak', 'Eski kıyafetleri ihtiyacı olana vermek', 'Odadan çıkarken ışığı söndürmek',
    'Kitapları özenle kullanmak', 'Alışverişte liste yapmak'];
  const d = r.pick(israf ? ISRAF : tasarrufL);
  const yanlis = r.shuffle(israf ? tasarrufL : ISRAF).slice(0, 3);
  const s = secenekKur(r, d, yanlis);
  return { q: 'Hangisi ' + (israf ? 'israftır' : 'tasarruftur') + '?', gk: 'hsi|' + d + '|' + yanlis[0], opts: s.opts, ans: s.ans,
    why: israf ? '"' + d + '" kaynakları boşa harcamaktır; bu israftır.' : '"' + d + '" kaynakları korur; bu tasarruftur.', uzun: true };
});
turEkle('hkKultur', 'HB.3.5.4', function (r) {
  const d = r.pick(KULTUR), yanlis = tekilAl(r.shuffle(KULTUR.filter(function (x) { return x !== d; })).map(function (x) { return x[1]; }), 3);
  const s = secenekKur(r, d[1], yanlis);
  return { q: 'Kültürümüzde "' + d[0] + '" nedir?', gk: 'hkk|' + d[0], opts: s.opts, ans: s.ans, why: d[0].charAt(0).toLocaleUpperCase('tr') + d[0].slice(1) + ': ' + d[1] + '.', uzun: true };
});

/* yeni türleri ilgili konulara bağla */
(function () {
  const bul = function (id) { return DERSLER.filter(function (d) { return d.id === id; })[0]; };
  const ekle = function (id, l) { const k = bul(id); if (k && k.turler) l.forEach(function (t) { if (k.turler.indexOf(t) < 0) k.turler.push(t); }); };
  ekle('h3-1-2', ['hdDavranisCift']);
  ekle('h3-2-2', ['hsIsraf']);
  ekle('h3-3-2', ['hbBesinCift', 'hbBesinFayda']);
  ekle('h3-4-1', ['htTrafikCift', 'htIsaret']);
  ekle('h3-5-2', ['hiIlCift', 'hiIlBilgi', 'hkKultur']);
  ekle('h3-6-1', ['hcCanliCift', 'hcBitkiHayvan']);
})();
