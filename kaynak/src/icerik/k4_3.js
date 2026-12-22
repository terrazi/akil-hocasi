/* ===== 4. sınıf Kur'an Okuma · ek veriler ===== */
const K4_ESMA = [
  ['Allah', 'Bütün güzel isimlerin sahibi, yaratıcı'], ['er-Rahmân', 'Dünyada bütün canlılara merhamet eden'],
  ['er-Rahîm', 'Merhameti sonsuz olan'], ['el-Melik', 'Mülkün gerçek sahibi'],
  ['el-Kuddûs', 'Her türlü eksiklikten uzak olan'], ['es-Selâm', 'Esenlik veren'],
  ['el-Hâlik', 'Yaratan'], ['er-Rezzâk', 'Rızık veren'],
  ['el-Alîm', 'Her şeyi bilen'], ['es-Semî', 'Her şeyi işiten'],
  ['el-Basîr', 'Her şeyi gören'], ['el-Hakîm', 'Hikmet sahibi'],
  ['el-Gafûr', 'Çok bağışlayan'], ['el-Kerîm', 'Çok cömert olan'],
  ['el-Hafîz', 'Koruyan, gözeten'], ['el-Vedûd', 'Çok seven ve sevilen'],
  ['el-Kadîr', 'Her şeye gücü yeten'], ['el-Hayy', 'Daima diri olan'],
  ['el-Latîf', 'En ince işlerin bütün inceliklerini bilen'], ['es-Sabûr', 'Çok sabırlı olan']
];
const K4_DUA = [
  ['Yemekten önce', 'Bismillâhirrahmânirrahîm', 'Rahman ve Rahim olan Allah\u2019ın adıyla.'],
  ['Yemekten sonra', 'Elhamdülillâh', 'Hamd Allah\u2019a mahsustur.'],
  ['Bir işe başlarken', 'Bismillâh', 'Allah\u2019ın adıyla.'],
  ['Güzel bir haber duyunca', 'Mâşâallah', 'Allah ne güzel dilemiş.'],
  ['Bir şey planlarken', 'İnşâallah', 'Allah dilerse.'],
  ['Zorlukta', 'Lâ havle velâ kuvvete illâ billâh', 'Güç ve kuvvet ancak Allah\u2019ındır.'],
  ['Hata yapınca', 'Estağfirullah', 'Allah\u2019tan bağışlanma dilerim.'],
  ['Hapşırana', 'Yerhamukellah', 'Allah sana merhamet etsin.']
];
const K4_MAHREC = [
  ['boğaz harfleri', 'ء ه ع ح غ خ', 'Boğazın derin, orta ve ön kısmından çıkar.'],
  ['dil harfleri', 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث', 'Dilin farklı bölgelerinden çıkar.'],
  ['dudak harfleri', 'ف ب م و', 'Dudaklardan çıkar.'],
  ['genizden çıkan ses', 'ن م', 'Şeddeli nûn ve mîm\u2019de geniz sesi (gunne) duyulur.']
];
const K4_VAKIF = [
  ['ۘ (mim)', 'Burada durulur, geçilmez.'],
  ['ۚ (cim)', 'Durmak da geçmek de câizdir.'],
  ['ۖ (sad-lam-ya)', 'Geçmek daha uygundur.'],
  ['ۗ (kaf-lam-ya)', 'Durmak daha uygundur.'],
  ['∴ ∴ (üç nokta)', 'İkisinden birinde durulur, ikisinde birden durulmaz.']
];
const K4_BILGI = [
  ['Kur\u2019an kaç sûredir?', '114 sûre'], ['Kur\u2019an kaç cüzdür?', '30 cüz'],
  ['İlk sûre hangisidir?', 'Fâtiha Sûresi'], ['Son sûre hangisidir?', 'Nâs Sûresi'],
  ['En kısa sûre hangisidir?', 'Kevser Sûresi'], ['En uzun sûre hangisidir?', 'Bakara Sûresi'],
  ['Kur\u2019an kaç yılda indirilmiştir?', '23 yıl'], ['Kur\u2019an hangi dilde indirilmiştir?', 'Arapça'],
  ['Kur\u2019an\u2019ı ezberleyene ne denir?', 'Hâfız'], ['Besmelesiz başlayan sûre hangisidir?', 'Tevbe Sûresi']
];

turEkle('k4Esma', 'KUR.4.6.1', function (r) {
  const x = r.pick(K4_ESMA), y = tekilAl(r.shuffle(K4_ESMA.filter(function (e) { return e[1] !== x[1]; })).map(function (e) { return e[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" isminin anlamı nedir?', gk: 'k4es|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1], uzun: true };
});
turEkle('k4Dua', 'KUR.4.6.2', function (r) {
  const x = r.pick(K4_DUA), y = tekilAl(r.shuffle(K4_DUA.filter(function (d) { return d[1] !== x[1]; })).map(function (d) { return d[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0] + ' ne söylenir?', gk: 'k4du|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': "' + x[1] + '" (' + x[2] + ')', uzun: true };
});
turEkle('k4Mahrec', 'KUR.4.2.3', function (r) {
  const x = r.pick(K4_MAHREC), y = tekilAl(r.shuffle(K4_MAHREC.filter(function (m) { return m[2] !== x[2]; })).map(function (m) { return m[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: '"' + x[0] + '" hakkında hangisi doğrudur?', gk: 'k4mh|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[2], uzun: true };
});
turEkle('k4Vakif', 'KUR.4.2.4', function (r) {
  const x = r.pick(K4_VAKIF), y = tekilAl(r.shuffle(K4_VAKIF.filter(function (v) { return v[1] !== x[1]; })).map(function (v) { return v[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: 'Durak işareti ' + x[0] + ' ne anlama gelir?', gk: 'k4vk|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ': ' + x[1] };
});
turEkle('k4Bilgi', 'KUR.4.6.3', function (r) {
  const x = r.pick(K4_BILGI), y = tekilAl(r.shuffle(K4_BILGI.filter(function (b) { return b[1] !== x[1]; })).map(function (b) { return b[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: x[0], gk: 'k4bl|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans, why: x[0] + ' ' + x[1] + '.' };
});
soruDogruYanlis('k4Dy2', 'KUR.4.6.3', 'Kur\u2019an bilgisi',
  ['Kur\u2019an 114 sûreden oluşur.', 'Kur\u2019an Arapça indirilmiştir.', 'Kur\u2019an\u2019ı ezberleyen kişiye hâfız denir.',
   'Arapça sağdan sola yazılır.', 'Bitişmeyen harfler altı tanedir.', 'Medd-i tabiî bir elif miktarı uzatılır.',
   'Şeddeli harf iki kez okunur.', 'Fâtiha Sûresi her namazda okunur.'],
  ['Kur\u2019an 40 sûreden oluşur.', 'Kur\u2019an Türkçe indirilmiştir.', 'Kur\u2019an\u2019ı ezberleyene müezzin denir.',
   'Arapça soldan sağa yazılır.', 'Bütün harfler birbirine bitişir.', 'Medd-i tabiî okunmadan geçilir.',
   'Şeddeli harf hiç okunmaz.', 'Fâtiha Sûresi hiç okunmaz.']);
