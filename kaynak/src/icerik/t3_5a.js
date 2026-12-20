/* ===== 3. sınıf Türkçe · 5. Tema: Yeteneklerimizi Kullanıyoruz (1): olayların oluş sırası; kişi özellikleri =====
   Program: T.O.3.7 (metni anlama), T.O.3.9 (çıkarım) */

/* ---------- t3-5-1 Olayların oluş sırası ---------- */
soruOkuma('tsrSira', 'T.O.3.7', OKUMA3, function (x) { return x[4] === 'sira'; });
soruOkuma('tsrOlay', 'T.O.3.7', OKUMA3, function (x) { return x[4] === 'olay'; });
soruOkuma('tsrSonuc', 'T.O.3.7', OKUMA3, function (x) { return x[4] === 'sonuc'; });
/* kendi başına sıralama üreteci: günlük işler */
const SIRA_DIZI = [
  ['Sabah uyanma', ['Çalar saat çaldı.', 'Yataktan kalktım.', 'Yüzümü yıkadım.', 'Kahvaltı yaptım.', 'Okula gittim.']],
  ['Çiçek yetiştirme', ['Saksıya toprak koyduk.', 'Tohumu toprağa ektik.', 'Her gün suladık.', 'Birkaç gün sonra filiz çıktı.', 'Çiçek açtı.']],
  ['Kek yapma', ['Malzemeleri hazırladık.', 'Hepsini karıştırdık.', 'Kalıba döktük.', 'Fırında pişirdik.', 'Soğuyunca dilimledik.']],
  ['Kitap okuma', ['Kitaplıktan bir kitap seçtim.', 'Rahat bir yere oturdum.', 'Sayfaları tek tek okudum.', 'Sevdiğim cümlelerin altını çizdim.', 'Kitabı bitirip yerine koydum.']],
  ['Resim yapma', ['Kâğıt ve boyaları aldım.', 'Kurşun kalemle çizdim.', 'Boyalarla renklendirdim.', 'Kuruması için beklettim.', 'Panoya astım.']],
  ['Mektup gönderme', ['Mektubu yazdım.', 'Zarfa koydum.', 'Adresi yazdım.', 'Pul yapıştırdım.', 'Posta kutusuna attım.']],
  ['Ağaç dikme', ['Çukuru kazdık.', 'Fidanı çukura yerleştirdik.', 'Üzerini toprakla kapattık.', 'Bolca suladık.', 'Etrafına koruma yaptık.']],
  ['Sınava hazırlanma', ['Konuları tekrar ettim.', 'Soru çözdüm.', 'Yanlışlarımı inceledim.', 'Erken yattım.', 'Sabah sınava girdim.']]
];
turEkle('tsrDizi', 'T.O.3.7', function (r) {
  const d = r.pick(SIRA_DIZI), i = r.int(1, d[1].length - 1);
  const s = secenekKur(r, d[1][i], d[1].filter(function (x, j) { return j !== i; }));
  return { q: '"' + d[0] + '" sırasında "' + d[1][i - 1] + '" adımından hemen sonra ne yapılır?', gk: 'tsrd|' + d[0] + i, opts: s.opts, ans: s.ans,
    why: 'Sıra şöyledir: ' + d[1].join(' → ') };
});
turEkle('tsrIlk', 'T.O.3.7', function (r) {
  const d = r.pick(SIRA_DIZI), ilkMi = r() < 0.5, dogru = ilkMi ? d[1][0] : d[1][d[1].length - 1];
  const s = secenekKur(r, dogru, d[1].filter(function (x) { return x !== dogru; }));
  return { q: '"' + d[0] + '" işlerinde ' + (ilkMi ? 'ilk' : 'son') + ' adım hangisidir?', gk: 'tsri|' + d[0] + (ilkMi ? 'i' : 's'), opts: s.opts, ans: s.ans, why: 'Sıra: ' + d[1].join(' → ') };
});

konu({ id: 't3-5-1', sinif: 3, ders: 'tur', birim: 4, ad: 'Olayların oluş sırası', cikti: 'T.O.3.7',
  bolumler: ['Sıra neden önemli?', 'Sıra bildiren sözcükler', 'Metinde sırayı bulalım'],
  sahneler: [
    sSira(0, 'Her işin bir sırası vardır', [
      ['Merhaba! Bazı işler belli bir sırayla yapılır. Önce malzemeleri hazırlarız.', '🥣', 'Önce', 'Malzemeleri hazırla'],
      ['Sonra hepsini karıştırırız.', '🥄', 'Sonra', 'Karıştır'],
      ['Daha sonra fırında pişiririz.', '🔥', 'Daha sonra', 'Fırında pişir'],
      ['En sonunda dilimleyip yeriz.', '🍰', 'En sonunda', 'Dilimle ve ye']
    ], ['Sırayı bozarsak iş istediğimiz gibi olmaz.', 'Önce · sonra · daha sonra · en sonunda']),
    sOrnek(1, 'Sırayı gösteren sözcükler', [
      ['Önce, ilk olarak sözcükleri başlangıcı gösterir.', '*İlk olarak* tohumu ektik.', 'Başlangıç'],
      ['Sonra, daha sonra, ardından sözcükleri devamı gösterir.', '*Sonra* bolca suladık.', 'Devam'],
      ['En sonunda, nihayet sözcükleri bitişi gösterir.', '*En sonunda* çiçek açtı.', 'Bitiş'],
      ['Zaman sözcükleri de sırayı gösterir.', '*Sabah* kalktı, *öğlen* yedi, *akşam* uyudu.', 'Zaman sırası']
    ], ['Sıra sözcükleri olayların düzenini gösterir.', 'Önce → sonra → en sonunda']),
    sKart(2, 'Metinde sırayı bulmak', [
      ['Nasıl yaparız?', 'Olayları okuduğumuz sırayla not alırız.'],
      ['İpucu sözcükler', 'Önce, sonra, ardından, daha sonra, en sonunda.'],
      ['Kontrol', 'Olayların sırasını değiştirirsek metin anlamsız olur mu? Oluyorsa sıra önemlidir.']
    ], ['Olayları okuduğun sırayla takip et.', 'Oku → sırala → kontrol et'])
  ],
  dene: DeneSirala(function (r) {
    const l = [];
    for (let t = 0; t < 3; t++) {
      const d = r.pick(SIRA_DIZI.filter(function (x) { return !l.some(function (y) { return y.baslik === x[0]; }); }));
      l.push({ yonerge: (t === 0 ? 'Adımları doğru sıraya koy: ' : 'Bu işin de adımlarını sırala: ') + d[0] + '. Kartlara sırayla dokun.',
        ogeler: d[1].slice(0, 4), ipucu: 'Önce ne yapılır? Sonra ne gelir?', tebrik: 'Harika! Doğru sıra: ' + d[1].slice(0, 4).join(' → ') });
    }
    return l;
  }),
  turler: ['tsrSira', 'tsrOlay', 'tsrSonuc', 'tsrDizi', 'tsrIlk'], bolumTur: [['tsrDizi', 'tsrIlk'], ['tsrDizi', 'tsrSira'], ['tsrSira', 'tsrOlay', 'tsrSonuc']] });

/* ---------- t3-5-2 Metindeki kişiler ve özellikleri ---------- */
soruOkuma('tkiKisi', 'T.O.3.9', OKUMA3, function (x) { return x[4] === 'kisi'; });
soruOkuma('tkiDuygu', 'T.O.3.9', OKUMA3, function (x) { return x[4] === 'duygu'; });
soruOkuma('tkiCikarim', 'T.O.3.9', OKUMA3, function (x) { return x[4] === 'cikarim'; });
/* davranıştan kişilik özelliği çıkarma */
const DAVRANIS = [
  ['Bulduğu cüzdanı sahibine götürdü.', 'dürüst', ['cimri', 'çekingen', 'şakacı']],
  ['Arkadaşının çantasını taşımasına yardım etti.', 'yardımsever', ['bencil', 'unutkan', 'aceleci']],
  ['Yemeğini sınıftaki arkadaşıyla paylaştı.', 'paylaşımcı', ['kıskanç', 'sessiz', 'meraklı']],
  ['Ödevlerini her gün zamanında yapar.', 'sorumluluk sahibi', ['dalgın', 'inatçı', 'neşeli']],
  ['Yaşlı komşusunun alışverişini yaptı.', 'saygılı', ['korkak', 'şakacı', 'dağınık']],
  ['Zor soruyu çözene kadar vazgeçmedi.', 'azimli', ['tembel', 'alıngan', 'konuşkan']],
  ['Hatasını kabul edip özür diledi.', 'erdemli', ['kaba', 'ürkek', 'hızlı']],
  ['Herkese güler yüzle selam verir.', 'güler yüzlü', ['asık suratlı', 'unutkan', 'sakar']],
  ['Kitaplarını her zaman düzenli tutar.', 'düzenli', ['dağınık', 'utangaç', 'meraklı']],
  ['Yeni öğrenciyi oyununa davet etti.', 'arkadaş canlısı', ['kıskanç', 'kuralcı', 'sessiz']],
  ['Sokaktaki çöpü görüp çöp kutusuna attı.', 'duyarlı', ['umursamaz', 'aceleci', 'şakacı']],
  ['Söz verdiği saatte geldi.', 'sözüne güvenilir', ['dakik olmayan', 'unutkan', 'ürkek']],
  ['Kardeşinin oyuncağını izinsiz almadı.', 'saygılı', ['bencil', 'inatçı', 'dalgın']],
  ['Kuşlar için balkona yem koydu.', 'merhametli', ['acımasız', 'tembel', 'kaygısız']],
  ['Öğretmen anlatırken dikkatle dinledi.', 'saygılı dinleyici', ['dikkatsiz', 'gürültücü', 'uykucu']]
];
turEkle('tkoOzellik', 'T.O.3.9', function (r) {
  const x = r.pick(DAVRANIS), ad = r.pick(TR_ADLAR);
  const s = secenekKur(r, x[1], x[2]);
  return { q: '"' + ad + ' ' + x[0] + '" Bu davranış ' + ad + '\u2019' + trEk(ad, 'in') + ' hangi özelliğini gösterir?', gk: 'tko|' + x[0], opts: s.opts, ans: s.ans, why: 'Bu davranış ' + x[1] + ' olmanın bir göstergesidir.' };
});
turEkle('tkoDavranis', 'T.O.3.9', function (r) {
  const x = r.pick(DAVRANIS);
  const s = secenekKur(r, x[0], r.shuffle(DAVRANIS.filter(function (y) { return y !== x && y[1] !== x[1]; })).slice(0, 3).map(function (y) { return y[0]; }));
  return { q: '"' + x[1] + '" bir kişi hangi davranışı gösterir?', gk: 'tkod|' + x[1] + x[0], opts: s.opts, ans: s.ans, why: x[1] + ' bir kişi şöyle davranır: ' + x[0] };
});

konu({ id: 't3-5-2', sinif: 3, ders: 'tur', birim: 4, ad: 'Metindeki kişiler ve özellikleri', cikti: 'T.O.3.9',
  bolumler: ['Kişileri tanıyalım', 'Davranış özelliği gösterir', 'Duyguları anlamak'],
  sahneler: [
    sIki(0, 'Davranış, kişiyi anlatır', 'Davranış', 'Özellik', [
      ['Merhaba! Bir metindeki kişiyi, yaptıklarına bakarak tanırız.', null, null, 'Merhaba! Kişileri davranışlarından tanırız.'],
      ['Bulduğu cüzdanı sahibine götürdü.', 0, 'Cüzdanı sahibine götürdü.'],
      ['Bu davranış dürüst olduğunu gösterir.', 1, 'dürüst'],
      ['Arkadaşının çantasını taşımasına yardım etti.', 0, 'Arkadaşına yardım etti.'],
      ['Bu davranış yardımsever olduğunu gösterir.', 1, 'yardımsever'],
      ['Zor soruyu çözene kadar vazgeçmedi.', 0, 'Vazgeçmedi.'],
      ['Bu davranış azimli olduğunu gösterir.', 1, 'azimli']
    ], ['Kişinin özelliğini davranışından anlarız.', 'Davranış → özellik']),
    sOrnek(1, 'Metinde neye bakarız?', [
      ['Kişinin ne yaptığına bakarız.', 'Yemeğini paylaştı. → *paylaşımcı*', 'Ne yaptı?'],
      ['Ne söylediğine bakarız.', '"Benim hatamdı, özür dilerim." → *dürüst*', 'Ne söyledi?'],
      ['Başkalarının ona nasıl davrandığına bakarız.', 'Herkes ona güvenirdi. → *güvenilir*', 'Başkaları ne diyor?'],
      ['Yazarın kullandığı sözcüklere bakarız.', 'Sessizce bekledi. → *sabırlı*', 'Hangi sözcükler?']
    ], ['Ne yaptı, ne söyledi, başkaları ne dedi?', 'Davranış · söz · başkalarının görüşü']),
    sKart(2, 'Duyguları anlamak', [
      ['Nasıl anlarız?', 'Kişinin davranışları ve sözleri duygusunu gösterir.'],
      ['Örnek', 'Gözleri doldu → üzgün · Zıplayarak koştu → sevinçli'],
      ['Dikkat', 'Metinde duygu her zaman doğrudan yazılmaz; çıkarım yaparız.']
    ], ['Duyguyu davranıştan çıkarırız.', 'Davranış → duygu'])
  ],
  dene: DeneSecim(function (r) {
    const l = [];
    for (let t = 0; t < 4; t++) {
      const x = r.pick(DAVRANIS), ad = r.pick(TR_ADLAR), s = secenekKur(r, x[1], x[2]);
      l.push({ yonerge: t === 0 ? 'Bu davranış kişinin hangi özelliğini gösterir?' : 'Peki bu davranış hangi özelliği gösterir?', soru: ad + ' ' + x[0], secenekler: s.opts, dogru: s.ans, ipucu: 'Bu davranışı yapan biri nasıl bir insandır? Kendine sor.' });
    }
    return l;
  }),
  turler: ['tkiKisi', 'tkiDuygu', 'tkiCikarim', 'tkoOzellik', 'tkoDavranis'], bolumTur: [['tkiKisi', 'tkoOzellik'], ['tkoOzellik', 'tkoDavranis'], ['tkiDuygu', 'tkiCikarim']] });
