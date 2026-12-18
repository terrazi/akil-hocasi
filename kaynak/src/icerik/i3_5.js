/* ===== 3. sınıf İngilizce · ek üniteler (kelime grupları) ===== */

/* kısa yol: tablo + emoji listesi + grup adları + kalıplardan konu üretir */
function ingKonu3(o) {
  const t = o.tablo;
  const ad = o.id.replace(/-/g, '');
  ingTurkcesi('x' + ad + 'Tr', o.cikti, t);
  ingIngilizcesi('x' + ad + 'Ing', o.cikti, t);
  ingOkunus('x' + ad + 'Ok', o.cikti, t);
  const yari = Math.ceil(t.length / 2);
  const adim = [[o.ikiliAciklama || 'Kelimeleri iki gruba ayıralım.', null, null, o.ikili[0] + ' / ' + o.ikili[1]]];
  for (let i = 0; i < 3; i++) {
    if (t[i]) adim.push(['"' + t[i][0] + '" (' + t[i][2] + ') ' + t[i][1] + ' demektir.', 0, t[i][0]]);
    if (t[yari + i]) adim.push(['"' + t[yari + i][0] + '" (' + t[yari + i][2] + ') ' + t[yari + i][1] + ' demektir.', 1, t[yari + i][0]]);
  }
  ingKonu({ id: o.id, sinif: o.sinif || 3, birim: o.birim, ad: o.ad, cikti: o.cikti, tablo: t,
    tanit: o.tanit, giris: o.giris, seritYazi: o.serit,
    ikili: o.ikili, ikiliAdim: adim, ikiliSes: o.ikiliSes || 'Kelimeleri gruplayarak kolay öğreniriz.', ikiliSerit: o.ikili[0] + ' · ' + o.ikili[1],
    kalip: o.kalip, kalipSes: o.kalipSes || 'Bu kalıplarla konuşabiliriz.', kalipSerit: o.kalipSerit || 'Konuşma kalıpları',
    turler: ['x' + ad + 'Tr', 'x' + ad + 'Ing', 'x' + ad + 'Ok'] });
}

ingKonu3({ id: 'i3-1-3', birim: 0, cikti: 'İNG.3.1.3', ad: 'Numbers 1-10: Sayılar',
  tablo: [['one', 'bir', 'van'], ['two', 'iki', 'tu'], ['three', 'üç', 'thri'], ['four', 'dört', 'for'],
    ['five', 'beş', 'fayv'], ['six', 'altı', 'siks'], ['seven', 'yedi', 'sevın'], ['eight', 'sekiz', 'eyt'],
    ['nine', 'dokuz', 'nayn'], ['ten', 'on', 'ten']],
  tanit: [['one', '1️⃣'], ['three', '3️⃣'], ['five', '5️⃣'], ['ten', '🔟']],
  giris: 'Birden ona kadar sayıları İngilizce sayalım.', serit: 'Sayılar 1-10',
  ikili: ['1-5', '6-10'], ikiliAciklama: 'Sayıları beşerli iki gruba ayıralım.',
  kalip: [['"How many?" → Kaç tane?', 'How many?'], ['"I have three pencils." → Üç kalemim var.', 'I have three.'],
    ['"Count to ten." → Ona kadar say.', 'Count to ten.'], ['"Number five, please." → Beş numara, lütfen.', 'Number five.'],
    ['"I am eight years old." → Sekiz yaşındayım.', 'I am eight.']] });

ingKonu3({ id: 'i3-1-4', birim: 0, cikti: 'İNG.3.1.4', ad: 'Days of the Week: Haftanın günleri',
  tablo: [['Monday', 'pazartesi', 'mandey'], ['Tuesday', 'salı', 'tyuzdey'], ['Wednesday', 'çarşamba', 'venzdey'],
    ['Thursday', 'perşembe', 'thörzdey'], ['Friday', 'cuma', 'fraydey'], ['Saturday', 'cumartesi', 'setırdey'],
    ['Sunday', 'pazar', 'sandey'], ['today', 'bugün', 'tudey'], ['tomorrow', 'yarın', 'tumoro'], ['week', 'hafta', 'vik']],
  tanit: [['Monday', '📅'], ['Friday', '📆'], ['Sunday', '🌞'], ['today', '🗓️']],
  giris: 'Haftanın günlerini İngilizce söyleyelim.', serit: 'Haftanın günleri',
  ikili: ['Hafta içi', 'Hafta sonu'], ikiliAciklama: 'Günleri hafta içi ve hafta sonu diye ayıralım.',
  kalip: [['"What day is it today?" → Bugün günlerden ne?', 'What day is it?'],
    ['"Today is Monday." → Bugün pazartesi.', 'Today is Monday.'],
    ['"See you on Friday." → Cuma günü görüşürüz.', 'See you on Friday.'],
    ['"I go to school on Monday." → Pazartesi okula giderim.', 'I go on Monday.'],
    ['"Have a nice weekend!" → İyi hafta sonları!', 'Nice weekend!']] });

ingKonu3({ id: 'i3-1-5', birim: 0, cikti: 'İNG.3.1.5', ad: 'Colours: Renkler',
  tablo: [['red', 'kırmızı', 'red'], ['blue', 'mavi', 'blu'], ['yellow', 'sarı', 'yelo'], ['green', 'yeşil', 'grin'],
    ['black', 'siyah', 'blek'], ['white', 'beyaz', 'vayt'], ['orange', 'turuncu', 'orinc'], ['purple', 'mor', 'pörpıl'],
    ['brown', 'kahverengi', 'braun'], ['pink', 'pembe', 'pink']],
  tanit: [['red', '🔴'], ['blue', '🔵'], ['yellow', '🟡'], ['green', '🟢']],
  giris: 'Renkleri İngilizce öğrenelim.', serit: 'Renkler',
  ikili: ['Sıcak renkler', 'Soğuk renkler'], ikiliAciklama: 'Renkleri sıcak ve soğuk diye ayıralım.',
  kalip: [['"What colour is it?" → Bu ne renk?', 'What colour?'], ['"It is red." → O kırmızı.', 'It is red.'],
    ['"My favourite colour is blue." → En sevdiğim renk mavi.', 'My favourite is blue.'],
    ['"I like green." → Yeşili severim.', 'I like green.'],
    ['"The sky is blue." → Gökyüzü mavidir.', 'The sky is blue.']] });

ingKonu3({ id: 'i3-2-3', birim: 1, cikti: 'İNG.3.2.3', ad: 'My Body: Vücudum',
  tablo: [['head', 'baş', 'hed'], ['hair', 'saç', 'her'], ['eye', 'göz', 'ay'], ['ear', 'kulak', 'iır'],
    ['nose', 'burun', 'nouz'], ['mouth', 'ağız', 'mauth'], ['hand', 'el', 'hend'], ['arm', 'kol', 'arm'],
    ['leg', 'bacak', 'leg'], ['foot', 'ayak', 'fut']],
  tanit: [['eye', '👁️'], ['ear', '👂'], ['nose', '👃'], ['hand', '✋']],
  giris: 'Vücudumuzun bölümlerini İngilizce söyleyelim.', serit: 'Vücudum',
  ikili: ['Başta', 'Gövdede'], ikiliAciklama: 'Bölümleri baştakiler ve gövdedekiler diye ayıralım.',
  kalip: [['"This is my head." → Bu benim başım.', 'This is my head.'],
    ['"I have two eyes." → İki gözüm var.', 'I have two eyes.'],
    ['"Touch your nose." → Burnuna dokun.', 'Touch your nose.'],
    ['"Wash your hands." → Ellerini yıka.', 'Wash your hands.'],
    ['"My foot hurts." → Ayağım ağrıyor.', 'My foot hurts.']] });

ingKonu3({ id: 'i3-2-4', birim: 1, cikti: 'İNG.3.2.4', ad: 'Birthday: Doğum günü',
  tablo: [['birthday', 'doğum günü', 'börthdey'], ['cake', 'pasta', 'keyk'], ['candle', 'mum', 'kendıl'],
    ['present', 'hediye', 'prezınt'], ['party', 'parti', 'parti'], ['balloon', 'balon', 'bılun'],
    ['card', 'kart', 'kard'], ['song', 'şarkı', 'song'], ['friend', 'arkadaş', 'frend'], ['happy', 'mutlu', 'hepi']],
  tanit: [['birthday', '🎂'], ['present', '🎁'], ['balloon', '🎈'], ['party', '🎉']],
  giris: 'Doğum günü kelimelerini öğrenelim.', serit: 'Doğum günü',
  ikili: ['Kutlama', 'Duygular'], ikiliAciklama: 'Kelimeleri kutlama ve duygu diye ayıralım.',
  kalip: [['"Happy birthday!" → Doğum günün kutlu olsun!', 'Happy birthday!'],
    ['"How old are you?" → Kaç yaşındasın?', 'How old are you?'],
    ['"This is for you." → Bu senin için.', 'This is for you.'],
    ['"Thank you very much." → Çok teşekkür ederim.', 'Thank you!'],
    ['"Let us sing a song." → Şarkı söyleyelim.', 'Sing a song.']] });

ingKonu3({ id: 'i3-3-3', birim: 2, cikti: 'İNG.3.3.3', ad: 'Jobs: Meslekler',
  tablo: [['teacher', 'öğretmen', 'tiçır'], ['doctor', 'doktor', 'doktır'], ['nurse', 'hemşire', 'nörs'],
    ['driver', 'şoför', 'drayvır'], ['farmer', 'çiftçi', 'farmır'], ['cook', 'aşçı', 'kuk'],
    ['pilot', 'pilot', 'paylıt'], ['dentist', 'diş hekimi', 'dentist'], ['singer', 'şarkıcı', 'singır'],
    ['vet', 'veteriner', 'vet']],
  tanit: [['teacher', '👩‍🏫'], ['doctor', '👨‍⚕️'], ['pilot', '👨‍✈️'], ['cook', '👨‍🍳']],
  giris: 'Meslekleri İngilizce öğrenelim.', serit: 'Meslekler',
  ikili: ['Sağlık', 'Diğer'], ikiliAciklama: 'Meslekleri sağlık ve diğerleri diye ayıralım.',
  kalip: [['"What is your job?" → Mesleğin ne?', 'What is your job?'],
    ['"I am a teacher." → Ben öğretmenim.', 'I am a teacher.'],
    ['"My mother is a doctor." → Annem doktordur.', 'My mother is a doctor.'],
    ['"I want to be a pilot." → Pilot olmak istiyorum.', 'I want to be a pilot.'],
    ['"He works at a hospital." → O hastanede çalışır.', 'He works at a hospital.']] });

ingKonu3({ id: 'i3-3-4', birim: 2, cikti: 'İNG.3.3.4', ad: 'Helping: Yardımlaşma',
  tablo: [['help', 'yardım', 'help'], ['please', 'lütfen', 'pliz'], ['sorry', 'özür dilerim', 'sori'],
    ['share', 'paylaşmak', 'şer'], ['kind', 'nazik', 'kaynd'], ['together', 'birlikte', 'tugedır'],
    ['listen', 'dinlemek', 'lisın'], ['respect', 'saygı', 'rispekt'], ['smile', 'gülümsemek', 'smayl'],
    ['thank', 'teşekkür etmek', 'thenk']],
  tanit: [['help', '🤝'], ['share', '🫱'], ['smile', '🙂'], ['together', '👫']],
  giris: 'Yardımlaşma ve nezaket sözlerini öğrenelim.', serit: 'Yardımlaşma',
  ikili: ['Davranış', 'Söz'], ikiliAciklama: 'Kelimeleri davranış ve söz diye ayıralım.',
  kalip: [['"Can you help me?" → Bana yardım eder misin?', 'Can you help me?'],
    ['"Yes, of course." → Evet, tabii ki.', 'Yes, of course.'],
    ['"Let us share." → Paylaşalım.', 'Let us share.'],
    ['"I am sorry." → Özür dilerim.', 'I am sorry.'],
    ['"Be kind to everyone." → Herkese nazik ol.', 'Be kind.']] });
