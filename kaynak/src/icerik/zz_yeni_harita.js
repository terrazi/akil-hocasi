/* Yeni eklenen konuların öteki programdaki ünite/tema yerleşimi.
   TEMEL programda yazılan konular için HARITA_M (Maarif yerleşimi), Maarif'e göre yazılanlar için HARITA_O (önceki program) kullanılır. */
function haritaEkle(harita, grup, eslem) { harita[grup] = Object.assign(harita[grup] || {}, eslem); }

/* 3. sınıf Fen Bilimleri (TEMEL: önceki). Maarif birimleri: 0 Bilimsel Keşif, 1 Canlılar Dünyası, 2 Yer Bilimciler, 3 Madde,
   4 Hareket, 5 Elektrik, 6 Toprak ve Tarım, 7 Canlıların Yaşam Alanları, 8 Işık ve Ses */
haritaEkle(HARITA_M, '3|fen', {
  'f3-9-1': 1, 'f3-9-2': 1, 'f3-9-3': 1, 'f3-9-4': 1, 'f3-9-5': 1,
  'f3-9-6': 2, 'f3-9-7': 2, 'f3-9-8': 2, 'f3-9-9': 7
});

/* 3. sınıf Hayat Bilgisi (TEMEL: önceki). Maarif alanları: 0 Ben ve Okulum, 1 Sağlığım ve Güvenliğim, 2 Ailem ve Toplum,
   3 Yaşadığım Yer ve Ülkem, 4 Doğa ve Çevre, 5 Bilim, Teknoloji ve Sanat */
haritaEkle(HARITA_M, '3|hay', {
  'h3-9-1': 0, 'h3-9-2': 0, 'h3-9-3': 0, 'h3-9-4': 2, 'h3-9-5': 2,
  'h3-9-6': 3, 'h3-9-7': 3, 'h3-9-8': 3, 'h3-9-9': 3, 'h3-9-10': 4, 'h3-9-11': 5
});

/* 4. sınıf Matematik (TEMEL: önceki). Maarif temaları: 0 Sayılar ve Nicelikler (1), 1 Sayılar ve Nicelikler (2), 2 İşlemlerden Cebirsel Düşünmeye,
   3 Nesnelerin Geometrisi (1), 4 Nesnelerin Geometrisi (2), 5 Nesnelerin Geometrisi (3), 6 Olayların Olasılığı ve Veriye Dayalı Araştırma */
haritaEkle(HARITA_M, '4|mat', {
  'm4-9-1': 0, 'm4-9-2': 2, 'm4-9-3': 2, 'm4-9-4': 2, 'm4-9-5': 2, 'm4-9-6': 2,
  'm4-9-7': 3, 'm4-9-8': 3, 'm4-9-9': 4, 'm4-9-10': 5
});

/* ---- Eşlemesi olmayan konular için tamamlama ----
   Bir konunun öteki programdaki yeri yazılmamışsa, aynı (temel programdaki) ünitede eşlemesi bulunan konuların çoğunluğu kullanılır;
   çoğunluk uymayan konular için aşağıda açıkça verilir. Böylece hiçbir konu, öteki programda var olmayan bir üniteye düşmez. */
function haritaTamamla(harita, grup, ozel) {
  const p = grup.split('|'), sinif = +p[0], ders = p[1], h = (harita[grup] = harita[grup] || {});
  Object.keys(ozel || {}).forEach(function (id) { h[id] = ozel[id]; });
  const sayim = {};
  DERSLER.forEach(function (k) {
    if (k.sinif === sinif && k.ders === ders && h[k.id] != null) { const s = (sayim[k.birim] = sayim[k.birim] || {}); s[h[k.id]] = (s[h[k.id]] || 0) + 1; }
  });
  DERSLER.forEach(function (k) {
    if (k.sinif !== sinif || k.ders !== ders || h[k.id] != null) return;
    const s = sayim[k.birim]; if (!s) return;
    let en = null; Object.keys(s).forEach(function (u) { if (en === null || s[u] > s[en]) en = u; });
    if (en !== null) h[k.id] = +en;
  });
}
haritaTamamla(HARITA_M, '3|hay', {
  'h3-1-8': 0, 'h3-1-7': 0, 'h3-1-5': 0, 'h3-1-6': 0, 'h3-2-7': 2, 'h3-2-8': 2, 'h3-2-6': 2,
  'h3-3-5': 1, 'h3-3-4': 1, 'h3-3-6': 1, 'h3-3-7': 1, 'h3-4-5': 1, 'h3-4-4': 1, 'h3-4-6': 4,
  'h3-5-5': 3, 'h3-5-4': 3, 'h3-6-4': 4, 'h3-6-3': 4, 'h3-7-4': 5
});
haritaTamamla(HARITA_M, '3|ing', {
  'i3-1-5': 0, 'i3-1-4': 0, 'i3-12-4': 0, 'i3-11-5': 1, 'i3-11-4': 1, 'i3-11-6': 1,
  'i3-12-1': 2, 'i3-12-2': 2, 'i3-12-3': 2, 'i3-2-4': 3, 'i3-3-4': 3, 'i3-4-4': 2, 'i3-5-4': 2,
  'i3-6-4': 4, 'i3-7-4': 5, 'i3-8-4': 5, 'i3-9-4': 2, 'i3-10-4': 5
});
haritaTamamla(HARITA_M, '4|ing', {
  'i4-12-1': 0, 'i4-12-2': 0, 'i4-11-4': 5, 'i4-11-5': 5, 'i4-11-6': 2, 'i4-12-3': 2, 'i4-12-4': 2,
  'i4-1-3': 0, 'i4-1-4': 1, 'i4-2-3': 5, 'i4-2-4': 5, 'i4-3-3': 2, 'i4-3-4': 2, 'i4-4-3': 2, 'i4-4-4': 3,
  'i4-5-3': 1, 'i4-5-4': 1, 'i4-6-3': 5, 'i4-6-4': 5, 'i4-7-3': 5, 'i4-7-4': 5, 'i4-8-3': 2, 'i4-8-4': 5,
  'i4-9-3': 2, 'i4-9-4': 3, 'i4-10-3': 3, 'i4-10-4': 2
});
haritaTamamla(HARITA_M, '4|sos', { 's4-7-4': 2, 's4-7-3': 2 });
haritaTamamla(HARITA_M, '4|tur', {});
haritaTamamla(HARITA_M, '4|mat', { 'm4-6-9': 6, 'm4-6-5': 4 });
haritaTamamla(HARITA_M, '4|fen', {});
haritaTamamla(HARITA_M, '4|sos', {});
