/* ===== Arapça okunuş kaydı =====
   Ders içeriklerindeki her Arapça metnin Türkçe okunuşu burada kaydedilir. Böylece:
   • Cihazda Arapça ses yoksa anlatım, harfi Türkçe adıyla ("elif", "be") ve âyeti okunuşuyla söyler;
   • Arap harfleri hiçbir zaman Türkçe ses motoruna ham olarak verilmez. */
(function () {
  const ciftler = function (tablo, i0, i1) {
    if (typeof tablo === 'undefined' || !tablo) return;
    tablo.forEach(function (x) { if (x && x[i0] && x[i1]) arKayit(x[i0], x[i1]); });
  };
  ciftler(typeof AR_HARF !== 'undefined' ? AR_HARF : null, 0, 1);
  ciftler(typeof AR_HECE !== 'undefined' ? AR_HECE : null, 0, 1);
  ciftler(typeof AR_SEDDE !== 'undefined' ? AR_SEDDE : null, 0, 1);
  ciftler(typeof AR_CEZM !== 'undefined' ? AR_CEZM : null, 0, 1);
  ciftler(typeof AR_TENVIN !== 'undefined' ? AR_TENVIN : null, 0, 1);
  ciftler(typeof AR_MED !== 'undefined' ? AR_MED : null, 0, 1);
  ciftler(typeof AR_KELIME !== 'undefined' ? AR_KELIME : null, 0, 1);
  [typeof SURE !== 'undefined' ? SURE : null, typeof SURE4 !== 'undefined' ? SURE4 : null,
    typeof NAMAZ_EK !== 'undefined' ? NAMAZ_EK : null, typeof NAMAZ_DUA !== 'undefined' ? NAMAZ_DUA : null].forEach(function (liste) {
    if (!liste) return;
    liste.forEach(function (s) { (s.ayet || []).forEach(function (a) { if (a[0] && a[1]) { arKayit(a[0], a[1]); arAyetKayit(a[0], a[1]); } }); });
  });
  /* harf adları AR_HARF'ten geldi; hareke işaretleri tek başına okunmaz */
  ['\u064E', '\u0650', '\u064F', '\u0652', '\u0651', '\u064B', '\u064D', '\u064C', '\u0670'].forEach(function (h) { AR_OKU[h] = ''; });
  /* sık kullanılan birkaç söz */
  arKayit('\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u0651\u064E\u0647\u0650', 'Bismillâh');
  arKayit('\u0627\u0644\u0644\u0651\u064E\u0647', 'Allah');
  arKayit('\u0642\u064F\u0631\u0652\u0622\u0646', 'Kur\u2019ân');
})();
