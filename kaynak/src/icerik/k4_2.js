/* ===== 4. sınıf Kur'an Okuma · ek kelime ve soru türleri ===== */
[['رَبّ', 'rabb', 'Rab, terbiye eden'], ['دِين', 'dîn', 'din'], ['عَبْد', 'abd', 'kul'],
 ['حَمْد', 'hamd', 'övgü'], ['خَيْر', 'hayr', 'iyilik'], ['صَبْر', 'sabr', 'sabır'],
 ['عَدْل', 'adl', 'adalet'], ['رِزْق', 'rızk', 'rızık'], ['دُعَاء', 'duâ', 'dua'],
 ['جَنَّة', 'cennet', 'cennet'], ['نَفْس', 'nefs', 'kendi, can'], ['قَلْب', 'kalb', 'kalp'],
 ['أَرْض', 'ard', 'yeryüzü'], ['سَمَاء', 'semâ', 'gök'], ['لَيْل', 'leyl', 'gece'],
 ['نَهَار', 'nehâr', 'gündüz'], ['رَحْمَة', 'rahmet', 'merhamet'], ['عِبَادَة', 'ibâdet', 'ibadet']].forEach(function (x) { AR_KELIME.push(x); });

/* harf tanıma soruları 3. sınıf tablosunu da kullanır */
turEkle('k4HarfTekrar', 'KUR.4.1.1', function (r) {
  const x = r.pick(AR_HARF), y = tekilAl(r.shuffle(AR_HARF.filter(function (h) { return h[1] !== x[1]; })).map(function (h) { return h[1]; }), 3);
  const s = secenekKur(r, x[1], y);
  return { q: '"' + x[0] + '" harfinin adı nedir?', gk: 'k4ht|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' harfinin adı ' + x[1] + '; Türkçedeki "' + x[2] + '" sesine yakındır.' };
});
turEkle('k4KelimeCift', 'KUR.4.1.3', function (r) {
  const x = r.pick(AR_KELIME), y = tekilAl(r.shuffle(AR_KELIME.filter(function (k) { return k[0] !== x[0]; })).map(function (k) { return k[0]; }), 3);
  const s = secenekKur(r, x[0], y);
  return { q: '"' + x[1] + '" (' + x[2] + ') kelimesi hangisidir?', gk: 'k4kc|' + x[1] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[0] + ' → "' + x[1] + '" okunur ve "' + x[2] + '" demektir.' };
});
turEkle('k4SureSira', 'KUR.4.3.2', function (r) {
  const su = r.pick(SURE4.concat(typeof SURE !== 'undefined' ? SURE : []));
  const i = r.int(0, su.ayet.length - 1), a = su.ayet[i];
  const y = tekilAl(r.shuffle(su.ayet.filter(function (b) { return b[1] !== a[1]; })).map(function (b) { return b[1]; }), 3);
  if (y.length < 3) return { q: 'Fâtiha Sûresi kaç âyettir?', gk: 'k4ss|fatiha', opts: ['7', '5', '6', '4'], ans: 0, why: 'Fâtiha Sûresi yedi âyettir.' };
  const s = secenekKur(r, a[1], y);
  return { q: su.ad + '\u2019nin ' + (i + 1) + '. âyeti hangisidir?', gk: 'k4ss|' + su.ad + '|' + i, opts: s.opts, ans: s.ans,
    why: su.ad + ' ' + (i + 1) + '. âyet: "' + a[1] + '" (' + a[2] + ')', uzun: true };
});
turEkle('k4TecvidOrnek', 'KUR.4.2.1', function (r) {
  const x = r.pick(TECVID), y = tekilAl(r.shuffle(TECVID.filter(function (t) { return t[2] !== x[2]; })).map(function (t) { return t[2]; }), 3);
  const s = secenekKur(r, x[2], y);
  return { q: 'Hangisi ' + x[0] + ' örneğidir?', gk: 'k4to|' + x[0] + '|' + y[0], opts: s.opts, ans: s.ans,
    why: x[2] + ' kelimesi ' + x[0] + ' örneğidir. ' + x[1] };
});
soruDogruYanlis('k4Dy', 'KUR.4.1.1', 'Kur\u2019an okuma',
  ['Arapçada harfler birleşerek kelime oluşturur.', 'Altı harf kendinden sonraki harfe bitişmez.',
   'Fâtiha Sûresi yedi âyettir.', 'Nâs Sûresi Kur\u2019an\u2019ın son sûresidir.',
   'Tecvid, Kur\u2019an\u2019ı güzel okuma kurallarıdır.', 'Şeddeli harf iki kez okunur.'],
  [['Arapçada bütün harfler birbirine bitişir.', 'Elif, dal, zel, ra, ze ve vav sonraki harfe bitişmez.'],
   ['Fâtiha Sûresi üç âyettir.', 'Fâtiha Sûresi yedi âyettir.'],
   ['Felak Sûresi Kur\u2019an\u2019ın son sûresidir.', 'Son sûre Nâs Sûresi\u2019dir.'],
   ['Tecvid yalnızca hızlı okumak demektir.', 'Tecvid, harfleri ve kuralları doğru uygulayarak güzel okumaktır.']]);

(function () {
  const bul = function (id) { return DERSLER.filter(function (d) { return d.id === id; })[0]; };
  const ekle = function (id, l) { const k = bul(id); if (k && k.turler) l.forEach(function (t) { if (k.turler.indexOf(t) < 0) k.turler.push(t); }); };
  ekle('k4-1-1', ['k4HarfTekrar', 'k4KelimeCift', 'k4Dy']);
  ekle('k4-2-1', ['k4TecvidOrnek', 'k4Dy']);
  ekle('k4-3-1', ['k4SureSira', 'k4Dy']);
  ekle('k4-4-1', ['k4SureSira']);
  ekle('k4-5-1', ['k4KelimeCift', 'k4Dy']);
})();
