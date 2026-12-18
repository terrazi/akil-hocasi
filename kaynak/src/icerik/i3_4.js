/* ===== 3. sınıf İngilizce · Classroom Life (Sınıf Hayatı) =====
   Maarif Modeli 2. teması: sınıf eşyaları, sınıf yönergeleri ve sınıf kuralları. */

const ING_SINIF = [
  ['desk', 'sıra', 'desk'], ['chair', 'sandalye', 'çeir'], ['board', 'tahta', 'bord'],
  ['book', 'kitap', 'buk'], ['notebook', 'defter', 'notbuk'], ['pencil', 'kurşun kalem', 'pensıl'],
  ['pen', 'tükenmez kalem', 'pen'], ['eraser', 'silgi', 'ireysır'], ['ruler', 'cetvel', 'rulır'],
  ['bag', 'çanta', 'beg'], ['glue', 'yapıştırıcı', 'glu'], ['scissors', 'makas', 'sizırs'],
  ['crayon', 'pastel boya', 'kreyon'], ['window', 'pencere', 'vindo'], ['door', 'kapı', 'dor'],
  ['clock', 'saat', 'klok'], ['map', 'harita', 'mep'], ['teacher', 'öğretmen', 'tiçır'],
  ['student', 'öğrenci', 'stüdınt'], ['classroom', 'sınıf', 'klasrum']
];
const ING_YONERGE = [
  ['stand up', 'ayağa kalk', 'stend ap'], ['sit down', 'otur', 'sit daun'],
  ['open your book', 'kitabını aç', 'opın yor buk'], ['close your book', 'kitabını kapat', 'kloz yor buk'],
  ['listen', 'dinle', 'lisın'], ['look', 'bak', 'luk'],
  ['write', 'yaz', 'rayt'], ['read', 'oku', 'rid'],
  ['be quiet', 'sessiz ol', 'bi kuayıt'], ['raise your hand', 'elini kaldır', 'reyz yor hend'],
  ['come here', 'buraya gel', 'kam hiır'], ['line up', 'sıraya gir', 'layn ap']
];
const ING_KURAL = [
  ['Be on time.', 'Zamanında gel.', 'bi on taym'], ['Listen to the teacher.', 'Öğretmeni dinle.', 'lisın tu dı tiçır'],
  ['Raise your hand.', 'Elini kaldır.', 'reyz yor hend'], ['Share your things.', 'Eşyalarını paylaş.', 'şeır yor things'],
  ['Keep the class clean.', 'Sınıfı temiz tut.', 'kiip dı klas kliin'], ['Do your homework.', 'Ödevini yap.', 'du yor homvörk'],
  ['Respect your friends.', 'Arkadaşlarına saygı göster.', 'rispekt yor frends'], ['Do not run.', 'Koşma.', 'du not ran']
];
ingTurkcesi('iSinifTr', 'İNG.3.2.1', ING_SINIF); ingIngilizcesi('iSinifIng', 'İNG.3.2.1', ING_SINIF); ingOkunus('iSinifOk', 'İNG.3.2.1', ING_SINIF);
ingTurkcesi('iYonergeTr', 'İNG.3.2.2', ING_YONERGE); ingIngilizcesi('iYonergeIng', 'İNG.3.2.2', ING_YONERGE); ingOkunus('iYonergeOk', 'İNG.3.2.2', ING_YONERGE);
ingTurkcesi('iKuralTr', 'İNG.3.2.3', ING_KURAL); ingIngilizcesi('iKuralIng', 'İNG.3.2.3', ING_KURAL);
ingKonu({ id: 'i3-11-1', birim: 10, ad: 'Classroom Objects: Sınıf eşyaları', cikti: 'İNG.3.2.1',
  tablo: ING_SINIF,
  tanit: [['desk', '🪑'], ['board', '📋'], ['book', '📘'], ['pencil', '✏️']],
  giris: 'Merhaba! Sınıfımızdaki eşyaların İngilizcesini öğrenelim.', seritYazi: 'Sınıf eşyaları',
  ikili: ['Çantamızda', 'Sınıfta'],
  ikiliAdim: [
    ['Bazı eşyalar çantamızda, bazıları sınıfta durur.', null, null, 'Çanta / sınıf'],
    ['"pencil" (pensıl) kurşun kalem demektir.', 0, 'pencil'],
    ['"board" (bord) tahta demektir.', 1, 'board'],
    ['"eraser" (ireysır) silgi demektir.', 0, 'eraser'],
    ['"door" (dor) kapı demektir.', 1, 'door'],
    ['"ruler" (rulır) cetvel demektir.', 0, 'ruler'],
    ['"window" (vindo) pencere demektir.', 1, 'window']
  ],
  ikiliSes: 'Eşyaları çantamızdakiler ve sınıfta duranlar olarak ayırabiliriz.', ikiliSerit: 'Çanta · sınıf',
  kalip: [
    ['"What is this?" → Bu nedir?', 'What is this?'],
    ['"It is a pencil." → Bu bir kurşun kalemdir.', 'It is a ...'],
    ['"Is this your book?" → Bu senin kitabın mı?', 'Is this your ...?'],
    ['"Yes, it is." / "No, it is not." → Evet, öyle. / Hayır, değil.', 'Yes / No'],
    ['"May I have a pencil, please?" → Bir kalem alabilir miyim, lütfen?', 'May I have ...?']
  ],
  kalipSes: 'Bu kalıplarla sınıfta eşya sorabiliriz.', kalipSerit: 'Eşya sorma',
  turler: ['iSinifTr', 'iSinifIng', 'iSinifOk'] });
ingKonu({ id: 'i3-11-2', birim: 10, ad: 'Classroom Instructions: Sınıf yönergeleri', cikti: 'İNG.3.2.2',
  tablo: ING_YONERGE,
  tanit: [['stand up', '🧍'], ['sit down', '🪑'], ['listen', '👂'], ['write', '✍️']],
  giris: 'Öğretmenimizin sınıfta verdiği yönergeleri öğrenelim.', seritYazi: 'Sınıf yönergeleri',
  ikili: ['Hareket', 'Sessizlik'],
  ikiliAdim: [
    ['Bazı yönergeler hareket ister, bazıları sakinlik ister.', null, null, 'Hareket / sessizlik'],
    ['"stand up" (stend ap) ayağa kalk demektir.', 0, 'stand up'],
    ['"be quiet" (bi kuayıt) sessiz ol demektir.', 1, 'be quiet'],
    ['"line up" (layn ap) sıraya gir demektir.', 0, 'line up'],
    ['"listen" (lisın) dinle demektir.', 1, 'listen'],
    ['"come here" (kam hiır) buraya gel demektir.', 0, 'come here'],
    ['"look" (luk) bak demektir.', 1, 'look']
  ],
  ikiliSes: 'Yönergeleri hareket isteyenler ve dikkat isteyenler olarak ayırabiliriz.', ikiliSerit: 'Hareket · dikkat',
  kalip: [
    ['"Stand up, please." → Lütfen ayağa kalk.', 'Stand up, please.'],
    ['"Open your book, please." → Lütfen kitabını aç.', 'Open your book.'],
    ['"Listen carefully." → Dikkatle dinle.', 'Listen carefully.'],
    ['"Raise your hand." → Elini kaldır.', 'Raise your hand.'],
    ['"Line up, please." → Lütfen sıraya gir.', 'Line up, please.']
  ],
  kalipSes: 'Bu yönergeleri her gün sınıfta duyarız.', kalipSerit: 'Yönerge kalıpları',
  turler: ['iYonergeTr', 'iYonergeIng', 'iYonergeOk'] });
ingKonu({ id: 'i3-11-3', birim: 10, ad: 'Classroom Rules: Sınıf kuralları', cikti: 'İNG.3.2.3',
  tablo: ING_KURAL,
  tanit: [['Be on time.', '⏰'], ['Listen to the teacher.', '👂'], ['Share your things.', '🤝'], ['Keep the class clean.', '🧹']],
  giris: 'Sınıf kurallarını İngilizce söylemeyi öğrenelim.', seritYazi: 'Sınıf kuralları',
  ikili: ['Yapmalıyız', 'Yapmamalıyız'],
  ikiliAdim: [
    ['Bazı davranışları yapmalı, bazılarından kaçınmalıyız.', null, null, 'Yapmalı / yapmamalı'],
    ['"Listen to the teacher." öğretmeni dinle demektir.', 0, 'Listen'],
    ['"Do not run." koşma demektir.', 1, 'Do not run'],
    ['"Raise your hand." elini kaldır demektir.', 0, 'Raise your hand'],
    ['"Do not shout." bağırma demektir.', 1, 'Do not shout'],
    ['"Share your things." eşyalarını paylaş demektir.', 0, 'Share'],
    ['"Do not litter." çöp atma demektir.', 1, 'Do not litter']
  ],
  ikiliSes: 'Kuralları yapmamız ve yapmamamız gerekenler olarak ayırabiliriz.', ikiliSerit: 'Yapmalı · yapmamalı',
  kalip: [
    ['"We must listen to the teacher." → Öğretmeni dinlemeliyiz.', 'We must ...'],
    ['"We must not run in class." → Sınıfta koşmamalıyız.', 'We must not ...'],
    ['"Can I go out, please?" → Dışarı çıkabilir miyim, lütfen?', 'Can I ...?'],
    ['"Sorry, I am late." → Üzgünüm, geç kaldım.', 'Sorry, I am late.'],
    ['"Thank you, teacher." → Teşekkür ederim, öğretmenim.', 'Thank you.']
  ],
  kalipSes: 'Bu kalıplarla sınıf kurallarını anlatırız.', kalipSerit: 'Kural kalıpları',
  turler: ['iKuralTr', 'iKuralIng'] });
