/* ===== Öğretim programı eşlemeleri =====
   Konular iki programda da aynı içeriği taşır; yalnızca ünite/tema yerleşimi değişir.
   TEMEL: konuların 'birim' alanının hangi programa göre yazıldığı.
   3. sınıf 2026-2027'de Türkiye Yüzyılı Maarif Modeli ile, 4. sınıf önceki programla okur. */

/* ---------- 3. sınıf Türkçe: konular Maarif temalarına göre yazıldı ---------- */
TEMEL['3|tur'] = 'maarif';

/* ---------- 3. sınıf Fen Bilimleri ---------- */
TEMEL['3|fen'] = 'onceki';
BIRIM_M['3|fen'] = ['1. Ünite: Bilimsel Keşif Yolculuğu', '2. Ünite: Canlılar Dünyasına Yolculuk',
  '3. Ünite: Yer Bilimciler İş Başında', '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
  '5. Ünite: Hareketi Keşfediyorum', '6. Ünite: Yaşamımızı Kolaylaştıran Elektrik',
  '7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum', '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
  '9. Ek Konular: Işık ve Ses'];
HARITA_M['3|fen'] = {
  'f3-6-1': 1, 'f3-6-3': 1, 'f3-2-1': 1, 'f3-2-2': 1, 'f3-2-3': 1,
  'f3-1-1': 2, 'f3-1-2': 2, 'f3-1-4': 2, 'f3-1-3': 2,
  'f3-4-1': 3, 'f3-4-2': 3,
  'f3-3-1': 4, 'f3-2-4': 4,
  'f3-7-1': 5, 'f3-7-2': 5,
  'f3-8-1': 0, 'f3-8-2': 0,
  'f3-8-3': 6, 'f3-8-4': 6,
  'f3-6-2': 7, 'f3-8-5': 7,
  'f3-5-1': 8, 'f3-5-2': 8, 'f3-5-3': 8,
  'f3-1-5': 2, 'f3-1-6': 2, 'f3-1-7': 2, 'f3-8-9': 2,
  'f3-2-5': 1, 'f3-2-6': 1, 'f3-2-7': 1, 'f3-6-4': 1, 'f3-6-5': 1, 'f3-6-6': 1,
  'f3-3-2': 4, 'f3-3-3': 4, 'f3-3-4': 4,
  'f3-4-3': 3, 'f3-4-4': 3, 'f3-4-5': 3, 'f3-4-6': 3,
  'f3-5-4': 8, 'f3-5-5': 8, 'f3-5-6': 8,
  'f3-6-7': 7, 'f3-7-3': 5, 'f3-7-4': 5,
  'f3-8-6': 0, 'f3-8-7': 0, 'f3-8-8': 0,
  'f3-8-10': 6, 'f3-8-11': 6
};

/* ---------- 3. sınıf Hayat Bilgisi ---------- */
TEMEL['3|hay'] = 'onceki';
BIRIM_M['3|hay'] = ['1. Öğrenme Alanı: Ben ve Okulum', '2. Öğrenme Alanı: Sağlığım ve Güvenliğim',
  '3. Öğrenme Alanı: Ailem ve Toplum', '4. Öğrenme Alanı: Yaşadığım Yer ve Ülkem',
  '5. Öğrenme Alanı: Doğa ve Çevre', '6. Öğrenme Alanı: Bilim, Teknoloji ve Sanat'];
HARITA_M['3|hay'] = {
  'h3-1-1': 0, 'h3-1-2': 0, 'h3-1-3': 0, 'h3-1-4': 0, 'h3-3-3': 0,
  'h3-3-1': 1, 'h3-3-2': 1, 'h3-2-4': 1, 'h3-2-5': 1, 'h3-4-1': 1, 'h3-4-2': 1,
  'h3-2-1': 2, 'h3-2-2': 2, 'h3-4-3': 2, 'h3-5-3': 2,
  'h3-5-1': 3, 'h3-5-2': 3, 'h3-6-2': 3,
  'h3-6-1': 4,
  'h3-7-1': 5, 'h3-7-2': 5, 'h3-7-3': 5,
  'h3-1-9': 0, 'h3-1-10': 0,
  'h3-2-9': 2, 'h3-3-8': 1, 'h3-4-7': 1, 'h3-4-8': 1,
  'h3-5-6': 3, 'h3-6-5': 4, 'h3-7-5': 5
};

/* ---------- 3. sınıf İngilizce ---------- */
TEMEL['3|ing'] = 'onceki';
BIRIM_M['3|ing'] = ['1. Tema: School Life (Okul Hayatı)', '2. Tema: Classroom Life (Sınıf Hayatı)',
  '3. Tema: Personal Life (Kişisel Hayat)', '4. Tema: Family Life (Aile Hayatı)',
  '5. Tema: Homes & Houses & Neighbourhoods (Evler ve Mahalleler)',
  '6. Tema: Life in the City & the World (Şehirde ve Dünyada Hayat)'];
HARITA_M['3|ing'] = {
  'i3-1-1': 0, 'i3-1-2': 0, 'i3-1-3': 0,
  'i3-11-1': 1, 'i3-11-2': 1, 'i3-11-3': 1,
  'i3-4-1': 2, 'i3-4-2': 2, 'i3-4-3': 2, 'i3-5-1': 2, 'i3-5-2': 2, 'i3-5-3': 2,
  'i3-2-1': 3, 'i3-2-2': 3, 'i3-2-3': 3, 'i3-3-1': 3, 'i3-3-2': 3, 'i3-3-3': 3,
  'i3-6-1': 4, 'i3-6-2': 4, 'i3-6-3': 4,
  'i3-7-1': 5, 'i3-7-2': 5, 'i3-7-3': 5, 'i3-8-1': 5, 'i3-8-2': 5, 'i3-8-3': 5,
  'i3-9-1': 5, 'i3-9-2': 5, 'i3-9-3': 5, 'i3-10-1': 5, 'i3-10-2': 5, 'i3-10-3': 5
};

/* ---------- 4. sınıf: dersler önceki programa göre yazıldı ---------- */
TEMEL['4|mat'] = 'onceki'; TEMEL['4|tur'] = 'onceki'; TEMEL['4|fen'] = 'onceki';
TEMEL['4|sos'] = 'onceki'; TEMEL['4|ing'] = 'onceki';
TEMEL['3|kur'] = 'onceki'; TEMEL['4|kur'] = 'onceki';

/* ================= 4. sınıf: Türkiye Yüzyılı Maarif Modeli karşılıkları =================
   4. sınıf 2026-2027'de önceki programla okur; yönetici isterse Maarif yerleşimini seçebilir. */
BIRIM_M['4|mat'] = ['1. Tema: Sayılar ve Nicelikler (1)', '2. Tema: Sayılar ve Nicelikler (2)',
  '3. Tema: İşlemlerden Cebirsel Düşünmeye', '4. Tema: Nesnelerin Geometrisi (1)',
  '5. Tema: Nesnelerin Geometrisi (2)', '6. Tema: Nesnelerin Geometrisi (3)',
  '7. Tema: Olayların Olasılığı ve Veriye Dayalı Araştırma'];
HARITA_M['4|mat'] = {
  'm4-1-1': 0, 'm4-1-2': 0, 'm4-1-3': 0, 'm4-1-4': 0, 'm4-1-5': 0, 'm4-1-6': 0, 'm4-1-7': 0, 'm4-1-8': 0,
  'm4-4-1': 1, 'm4-4-2': 1, 'm4-4-3': 1,
  'm4-2-1': 2, 'm4-2-2': 2, 'm4-2-3': 2, 'm4-3-1': 2, 'm4-3-2': 2,
  'm4-5-1': 3, 'm4-5-2': 3,
  'm4-5-3': 4,
  'm4-6-1': 5, 'm4-6-2': 5,
  'm4-6-3': 6,
  'm4-1-15': 0, 'm4-3-7': 2, 'm4-3-8': 2, 'm4-4-8': 1,
  'm4-5-7': 3, 'm4-5-8': 3, 'm4-6-11': 5, 'm4-6-12': 5, 'm4-6-13': 6,
  'm4-2-7': 2, 'm4-3-9': 2
};
BIRIM_M['4|tur'] = ['1. Tema: Erdemler', '2. Tema: Millî Mücadele ve Atatürk', '3. Tema: Doğa ve İnsan',
  '4. Tema: Kütüphanemiz', '5. Tema: Kendimizi Geliştiriyoruz', '6. Tema: Bilim ve Teknoloji',
  '7. Tema: Geçmişten Geleceğe Mirasımız', '8. Tema: Demokratik Yaşam'];
HARITA_M['4|tur'] = {
  't4-1-1': 0, 't4-1-2': 0, 't4-3-1': 0,
  't4-2-2': 1, 't4-2-3': 1,
  't4-3-3': 2, 't4-3-4': 2,
  't4-2-1': 6, 't4-3-2': 6,
  't4-4-1': 4, 't4-4-2': 4, 't4-5-2': 4, 't4-5-3': 4, 't4-6-2': 4, 't4-7-2': 4,
  't4-4-5': 3, 't4-4-6': 3, 't4-5-1': 3, 't4-7-1': 3,
  't4-6-1': 5,
  't4-8-1': 7
};
BIRIM_M['4|fen'] = ['1. Ünite: Bilime Yolculuk', '2. Ünite: Sağlıklı Besleniyorum',
  "3. Ünite: Dünya'mızı Keşfedelim", '4. Ünite: Maddenin Değişimi', '5. Ünite: Mıknatısı Keşfediyorum',
  '6. Ünite: Elektrik ve Enerji Kaynakları', '7. Ünite: Işığı Tanıyalım', '8. Ünite: Sürdürülebilir Yaşam Alanları'];
HARITA_M['4|fen'] = {
  'f4-8-1': 0, 'f4-8-2': 0,
  'f4-2-1': 1, 'f4-2-2': 1, 'f4-2-3': 1,
  'f4-1-1': 2, 'f4-1-2': 2, 'f4-1-3': 2, 'f4-1-4': 2,
  'f4-4-1': 3, 'f4-4-2': 3, 'f4-4-3': 3, 'f4-4-4': 3,
  'f4-3-1': 4, 'f4-3-2': 4, 'f4-3-3': 4,
  'f4-7-1': 5,
  'f4-5-1': 6, 'f4-5-2': 6,
  'f4-6-1': 7, 'f4-6-2': 7, 'f4-6-3': 7,
  'f4-1-5': 2, 'f4-1-6': 2, 'f4-1-7': 2, 'f4-1-8': 2, 'f4-1-9': 2,
  'f4-2-4': 1, 'f4-2-5': 1, 'f4-2-6': 1, 'f4-2-7': 1, 'f4-2-8': 1, 'f4-2-9': 1,
  'f4-3-4': 4, 'f4-3-5': 4, 'f4-3-6': 4, 'f4-3-7': 4,
  'f4-4-5': 3, 'f4-4-6': 3, 'f4-4-7': 3,
  'f4-5-3': 6, 'f4-5-4': 5, 'f4-5-5': 6,
  'f4-6-4': 7, 'f4-6-5': 7, 'f4-6-6': 7,
  'f4-7-2': 5, 'f4-7-3': 5, 'f4-8-3': 5, 'f4-8-4': 0
};
BIRIM_M['4|sos'] = ['1. Öğrenme Alanı: Birlikte Yaşamak', '2. Öğrenme Alanı: Evimiz Dünya',
  '3. Öğrenme Alanı: Ortak Mirasımız', '4. Öğrenme Alanı: Yaşayan Demokrasimiz',
  '5. Öğrenme Alanı: Hayatımızdaki Ekonomi', '6. Öğrenme Alanı: Teknoloji ve Sosyal Bilimler'];
HARITA_M['4|sos'] = {
  's4-1-1': 0, 's4-1-2': 0, 's4-1-3': 0,
  's4-3-1': 1, 's4-3-2': 1, 's4-3-3': 1, 's4-3-4': 1, 's4-7-1': 1, 's4-7-2': 1,
  's4-2-1': 2, 's4-2-2': 2, 's4-2-3': 2, 's4-2-4': 2,
  's4-6-1': 3, 's4-6-2': 3, 's4-6-3': 3,
  's4-5-1': 4, 's4-5-2': 4, 's4-5-3': 4,
  's4-4-1': 5, 's4-4-2': 5
};
BIRIM_M['4|ing'] = ['1. Tema: School Life (Okul Hayatı)', '2. Tema: Classroom Life (Sınıf Hayatı)',
  '3. Tema: Personal Life (Kişisel Hayat)', '4. Tema: Family Life (Aile Hayatı)',
  '5. Tema: Homes & Houses & Neighbourhoods (Evler ve Mahalleler)',
  '6. Tema: Life in the City & the World (Şehirde ve Dünyada Hayat)'];
HARITA_M['4|ing'] = {
  'i4-11-1': 4, 'i4-11-2': 4, 'i4-11-3': 4,
  'i4-1-1': 0, 'i4-1-2': 0,
  'i4-5-1': 1, 'i4-5-2': 1, 'i4-6-1': 1, 'i4-6-2': 1,
  'i4-4-1': 2, 'i4-4-2': 2, 'i4-8-1': 2, 'i4-8-2': 2, 'i4-9-1': 2, 'i4-9-2': 2,
  'i4-7-1': 3, 'i4-7-2': 3, 'i4-3-1': 3, 'i4-3-2': 3,
  'i4-2-1': 5, 'i4-2-2': 5, 'i4-10-1': 5, 'i4-10-2': 5
};
