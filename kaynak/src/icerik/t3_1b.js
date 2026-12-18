/* ===== 3. sınıf Türkçe · 1. Tema (2): hikâyenin unsurları ve olay sırası; büyük harflerin kullanımı ===== */

/* ---------- t3-1-3 Hikâyede kişiler, yer, zaman ve olay sırası ---------- */
soruOkuma('hkKisi', 'T.O.3.3', OKUMA3, okEtiket('kisi'));
soruOkuma('hkYerZaman', 'T.O.3.3', OKUMA3, okEtiket('yer', 'zaman'));
soruOkuma('hkSira', 'T.O.3.2', OKUMA3, okEtiket('sira'));
const HK_ZAMAN = ['Dün akşam', 'Sabah erkenden', 'Geçen hafta', 'Yaz tatilinde', 'Öğle arasında', 'Pazar günü', 'Bayram sabahı', 'Okul çıkışında', 'Geçen kış', 'Bu sabah'];
const HK_YER = ['parkta', 'okul bahçesinde', 'kütüphanede', 'deniz kıyısında', 'köyde', 'sınıfta', 'ormanda', 'pazarda', 'mutfakta', 'müzede'];
const HK_OLAY = ['top oynadı', 'kitap okudu', 'resim yaptı', 'uçurtma uçurdu', 'çiçekleri suladı', 'arkadaşına yardım etti', 'bisiklete bindi', 'masal dinledi', 'kuşları besledi', 'fotoğraf çekti'];
turEkle('hkUnsur', 'T.O.3.3', function (r) {
  const z = r.pick(HK_ZAMAN), k = r.pick(TR_ADLAR), y = r.pick(HK_YER), o = r.pick(HK_OLAY), hangi = r.int(0, 3), p = [z, k, y, o], ad = ['Zaman', 'Kişi', 'Yer', 'Olay'];
  const cumle = p.map(function (x, i) { return i === hangi ? '*' + x + '*' : x; }).join(' ') + '.', s = secenekKur(r, ad[hangi], ad.filter(function (x, i) { return i !== hangi; }));
  return okumaEkle({ q: 'Cümlede vurgulu yazılan söz, hikâyenin hangi unsurunu bildirir?', gk: cumle, opts: s.opts, ans: s.ans, why: '"' + p[hangi] + '" sözü ' + ['olayın ne zaman olduğunu', 'olayı kimin yaşadığını', 'olayın nerede geçtiğini', 'ne olduğunu'][hangi] + ' bildirir: ' + ad[hangi].toLocaleLowerCase('tr') + '.' }, cumle);
});
/* dört cümlelik küçük hikâyeler (olay sırasıyla) */
const HK_MINI = [
  ['Ece sabah erkenden uyandı.', 'Elini yüzünü yıkadı.', 'Kahvaltısını yaptı.', 'Çantasını alıp okula gitti.'],
  ['Kerem bahçeye bir tohum ekti.', 'Her gün tohumu suladı.', 'Tohum filizlendi.', 'Küçük bir çiçek açtı.'],
  ['Gökyüzü bulutlarla kaplandı.', 'Yağmur yağmaya başladı.', 'Defne şemsiyesini açtı.', 'Yağmur dinince gökkuşağı çıktı.'],
  ['Annem unu ve yumurtayı karıştırdı.', 'Hamuru kalıba döktü.', 'Kalıbı fırına koydu.', 'Kek pişince hep birlikte yedik.'],
  ['Ali kütüphaneye gitti.', 'Raflardan bir kitap seçti.', 'Kitabı görevliye kaydettirdi.', 'Eve gidip kitabını okudu.'],
  ['Selin dişini fırçalamak için banyoya gitti.', 'Fırçasına macun sürdü.', 'Dişlerini güzelce fırçaladı.', 'Ağzını çalkalayıp fırçasını yerine koydu.'],
  ['Zil çaldı ve teneffüs başladı.', 'Çocuklar bahçeye çıktı.', 'Hep birlikte ip atladılar.', 'Zil çalınca sınıfa döndüler.'],
  ['Yusuf kumbarasına para biriktirdi.', 'Kumbarası doldu.', 'Biriktirdiği parayı saydı.', 'Kardeşine doğum günü hediyesi aldı.'],
  ['Kedi ağaca tırmandı.', 'Aşağı inemedi ve miyavladı.', 'İtfaiye merdivenle geldi.', 'Görevli kediyi kucağına alıp indirdi.'],
  ['Öğretmen bir deney yapacağımızı söyledi.', 'Malzemeleri masaya dizdik.', 'Deneyi adım adım yaptık.', 'Sonuçları defterimize yazdık.'],
  ['Mert bisikletinin lastiğinin indiğini gördü.', 'Pompayı getirdi.', 'Lastiği şişirdi.', 'Bisikletine binip parka gitti.'],
  ['Nine yün aldı.', 'Şişlerini eline alıp örmeye başladı.', 'Günlerce ördü.', 'Torununa sıcacık bir atkı hediye etti.']
];
turEkle('hkMini', 'T.O.3.2', function (r) {
  const h = r.pick(HK_MINI), kar = r.shuffle([0, 1, 2, 3]), metin = kar.map(function (i, n) { return (n + 1) + '. ' + h[i]; }).join('\n'), tip = r.int(0, 2);
  if (tip === 0) { const s = secenekKur(r, h[0], [h[1], h[2], h[3]]); return okumaEkle({ q: 'Karışık verilen olaylardan hangisi en önce olmuştur?', gk: h[0] + 'ilk', opts: s.opts, ans: s.ans, uzun: true, why: 'Olayların sırası: ' + h.join(' ') }, metin); }
  if (tip === 1) { const s = secenekKur(r, h[3], [h[0], h[1], h[2]]); return okumaEkle({ q: 'Karışık verilen olaylardan hangisi en son olmuştur?', gk: h[0] + 'son', opts: s.opts, ans: s.ans, uzun: true, why: 'Olayların sırası: ' + h.join(' ') }, metin); }
  const i = r.int(0, 2), s = secenekKur(r, h[i + 1], h.filter(function (x, k) { return k !== i + 1 && k !== i; }).concat(['Bunlardan hiçbiri olmaz.']));
  return okumaEkle({ q: '"' + h[i] + '" olayından hemen sonra hangisi olmuştur?', gk: h[i] + 'sonra', opts: s.opts, ans: s.ans, uzun: true, why: 'Olayların sırası: ' + h.join(' ') }, metin);
});
soruTr('hkTahmin', 'T.O.3.2', [
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Can şemsiyesini açar ya da bir saçağın altına girer.', ['Can denize girer.', 'Can güneş gözlüğünü takar.', 'Can uçurtma uçurur.'], 'Yağmur başladığına göre Can ıslanmamak için bir önlem alır.', 'Can okuldan çıktı. Gökyüzü kararmıştı. Birden yağmur damlaları düşmeye başladı.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Zeynep kedinin önüne süt koyar.', ['Zeynep kediyi kovalar.', 'Zeynep okula gider.', 'Zeynep kapıyı kilitler.'], 'Zeynep kedinin aç olduğunu fark etti ve mutfağa koştu; ona yiyecek getirmesi beklenir.', 'Kapının önünde küçük bir kedi miyavlıyordu. Zeynep kedinin aç olduğunu anladı ve hemen mutfağa koştu.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Emre arkadaşından özür diler.', ['Emre kalemi saklar.', 'Emre güler ve gider.', 'Emre yeni bir kalem ister.'], 'Emre üzülmüş ve arkadaşına doğru yürümüştür; özür dilemesi beklenir.', 'Emre arkadaşının kalemini yanlışlıkla kırdı. Çok üzüldü. Yavaşça arkadaşının yanına yürüdü.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Aile deprem çantasını alıp güvenli alana çıkar.', ['Aile televizyon izler.', 'Aile uyumaya devam eder.', 'Aile asansöre biner.'], 'Sarsıntı bittikten sonra aile sakin biçimde binadan çıkar ve toplanma alanına gider.', 'Gece hafif bir sarsıntı oldu. Aile "Çök, kapan, tutun!" hareketini yaptı. Sarsıntı durdu.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Duru yere düşen çöpü alıp kutuya atar.', ['Duru çöpün üstünden atlar.', 'Duru çöpü başka yere fırlatır.', 'Duru parktan ayrılır.'], 'Duru çöp kutusuna doğru bakmıştır; çöpü alıp atması beklenir.', 'Duru parkta yürürken yerde bir pet şişe gördü. Durdu, şişeye, sonra az ilerideki çöp kutusuna baktı.'],
  ['Bu hikâyenin başında büyük olasılıkla ne olmuştur?', 'Tuna maçta gol atmıştır.', ['Tuna oyuncağını kaybetmiştir.', 'Tuna düşmüştür.', 'Tuna ödevini unutmuştur.'], 'Arkadaşlarının onu omuzlarına alıp tebrik etmesi, güzel bir başarının olduğunu gösterir.', 'Arkadaşları Tuna\'yı omuzlarına aldı. Herkes onu alkışlıyor, "Tebrikler!" diye bağırıyordu.'],
  ['Bu hikâyenin başında büyük olasılıkla ne olmuştur?', 'İpek\'in balonu elinden kaçmıştır.', ['İpek dondurma yemiştir.', 'İpek yeni bir balon almıştır.', 'İpek uyumuştur.'], 'İpek gökyüzüne bakıp ağladığına ve babası yeni balon alacağını söylediğine göre balonu uçmuştur.', 'İpek gökyüzüne bakarak ağlıyordu. Babası, "Üzülme, sana yenisini alırız." dedi.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Kaan kitabı kütüphaneye geri götürür.', ['Kaan kitabı saklar.', 'Kaan kitabı arkadaşına satar.', 'Kaan kitabı yırtar.'], 'Kaan son günün geldiğini fark edip çantasını hazırlamıştır; kitabı teslim etmesi beklenir.', 'Kaan takvime baktı. Kütüphaneden aldığı kitabın geri verilme günü bugündü. Kitabı çantasına koydu.'],
  ['Bu hikâyenin devamında büyük olasılıkla ne olur?', 'Melis kardeşine oyuncağını verir.', ['Melis odadan çıkar.', 'Melis oyuncağı saklar.', 'Melis kardeşine kızar.'], 'Melis annesinin sözünü hatırlayıp gülümsemiştir; paylaşması beklenir.', 'Kardeşi Melis\'in oyuncağına uzandı. Melis önce vermek istemedi. Sonra annesinin "Paylaşmak güzeldir." sözünü hatırladı ve gülümsedi.'],
  ['Bu hikâyenin başında büyük olasılıkla ne olmuştur?', 'Baran geç kalkmıştır.', ['Baran erken kalkmıştır.', 'Baran tatile çıkmıştır.', 'Baran hastalanmıştır.'], 'Koşarak evden çıkması ve servisin gitmiş olması, geç kaldığını gösterir.', 'Baran ayakkabılarını bağlamadan koşarak evden çıktı. Durağa vardığında servis çoktan gitmişti.']
]);
soruDogruYanlis('hkBilgi', 'T.O.3.3', 'Hikâyenin unsurları', [
  'Hikâyede olayı yaşayanlara kişiler (karakterler) denir.', 'Hikâyede olayın geçtiği yere "yer" denir.', 'Hikâyede olayın ne zaman olduğu "zaman" ile anlatılır.', 'Hikâyede olaylar belli bir sırayla anlatılır.', '"Önce, sonra, daha sonra, en sonunda" sözleri olayların sırasını gösterir.', 'Okurken olayların devamını tahmin edebiliriz.'
], [
  ['Hikâyelerde kişi bulunmaz.', 'Her hikâyede olayı yaşayan kişiler (karakterler) vardır.'], ['Hikâyede olayın geçtiği zamana "yer" denir.', 'Olayın geçtiği zamana "zaman", geçtiği mekâna "yer" denir.'], ['Olayların sırası değişse de hikâyenin anlamı değişmez.', 'Olayların sırası değişirse hikâye anlaşılmaz ya da anlamı değişir.'],
  ['"En sonunda" sözü hikâyenin başladığını gösterir.', '"En sonunda" sözü son olayı haber verir.'], ['Hikâyenin kişileri yalnızca insanlar olabilir.', 'Hikâyelerde hayvanlar ve hayalî varlıklar da kişi olabilir.']
]);
konu({ id: 't3-1-3', sinif: 3, ders: 'tur', birim: 0, ad: 'Hikâyede kişiler, yer, zaman ve olay sırası', cikti: 'T.O.3.3 · T.O.3.2',
  bolumler: ['Hikâyenin unsurları', 'Olayların sırası', 'Tahmin edelim'],
  sahneler: [
    sResim(0, 'Bir hikâyede neler bulunur?', [
      ['Merhaba! Her hikâyede dört şey bulunur. Bunlara hikâyenin unsurları denir.', null, null, 'Merhaba! Hikâyenin dört unsuru vardır.'],
      ['Birincisi kişilerdir. Olayı yaşayanlara kişi ya da karakter deriz.', '🧒', 'Kişiler: Kim?'],
      ['İkincisi yerdir. Olayın geçtiği yeri gösterir.', '🏫', 'Yer: Nerede?'],
      ['Üçüncüsü zamandır. Olayın ne zaman olduğunu söyler.', '⏰', 'Zaman: Ne zaman?'],
      ['Dördüncüsü olaydır. Hikâyede neler olduğunu anlatır.', '⚡', 'Olay: Ne oldu?']
    ], ['Kim, nerede, ne zaman, ne oldu? Bu soruların cevabı hikâyenin unsurlarıdır.', 'Kim? · Nerede? · Ne zaman? · Ne oldu?']),
    sOrnek(0, 'Unsurları bulalım', [
      ['Bir cümlede bu unsurları arayalım. Dün akşam Elif parkta uçurtma uçurdu.', '*Dün akşam* Elif parkta uçurtma uçurdu.', 'Ne zaman? → Dün akşam (zaman)'],
      ['Olayı yaşayan kim? Elif. Elif bu cümlenin kişisidir.', 'Dün akşam *Elif* parkta uçurtma uçurdu.', 'Kim? → Elif (kişi)'],
      ['Olay nerede geçiyor? Parkta. Park, olayın yeridir.', 'Dün akşam Elif *parkta* uçurtma uçurdu.', 'Nerede? → parkta (yer)'],
      ['Peki ne oldu? Elif uçurtma uçurdu. Bu da olaydır.', 'Dün akşam Elif parkta *uçurtma uçurdu*.', 'Ne oldu? → uçurtma uçurdu (olay)']
    ], ['Soruları sorarak unsurları buluruz.', 'Soru sor, unsuru bul']),
    sSira(1, 'Olaylar sırayla anlatılır', [
      ['Hikâyelerde olaylar belli bir sırayla olur. Kerem önce bahçeye bir tohum ekti.', '🌰', 'Önce: tohum ekti'],
      ['Sonra her gün tohumu suladı.', '💧', 'Sonra: suladı'],
      ['Daha sonra tohum filizlendi.', '🌱', 'Daha sonra: filizlendi'],
      ['En sonunda küçük bir çiçek açtı.', '🌼', 'En sonunda: çiçek açtı']
    ], ['Önce, sonra, daha sonra, en sonunda: bu sözler olayların sırasını gösterir.', 'Önce → sonra → daha sonra → en sonunda']),
    sKart(2, 'Sonra ne olacak?', [
      ['İyi okurlar okurken durur ve tahmin eder: Bundan sonra ne olacak?', 'Okurken dur ve tahmin et.'],
      ['Örneğin: Gökyüzü karardı, yağmur başladı. Can çantasını açtı. Sence ne çıkaracak?', '"Yağmur başladı. Can çantasını açtı."'],
      ['Büyük olasılıkla şemsiyesini çıkaracak. Çünkü metindeki ipuçları bunu gösteriyor.', 'Tahmin: şemsiyesini çıkaracak.'],
      ['Tahminimizi metindeki ipuçlarına dayandırırız, sonra okuyarak kontrol ederiz.', 'İpuçlarına bak, sonra kontrol et.']
    ], ['Tahminler metindeki ipuçlarına dayanır.', 'İpucu → tahmin → kontrol']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Hikâyenin unsurları: kişiler, yer, zaman ve olay.', 'Unsurlar: kişi, yer, zaman, olay', 'Hikâyenin unsurları: kişiler, yer, zaman ve olay.'],
      ['Kim, nerede, ne zaman, ne oldu sorularıyla unsurları buluruz.', 'Kim? Nerede? Ne zaman? Ne oldu?'],
      ['Olaylar belli bir sırayla anlatılır.', 'Olaylar sırayla anlatılır.'],
      ['Okurken ipuçlarına bakarak olayların devamını tahmin ederiz.', 'İpuçlarıyla tahmin ederiz.']
    ])
  ],
  dene: DeneSirala(function (r) {
    return r.shuffle(HK_MINI).slice(0, 4).map(function (h, i) { return { yonerge: i === 0 ? 'Olayları oluş sırasına göre diz: önce olan olaya önce dokun.' : 'Bu hikâyenin olaylarını da sırala.', ogeler: h, tebrik: 'Harika! Olayları doğru sıraladın.', ipucu: 'Önce hangisinin olması gerektiğini düşün; her olay bir öncekine bağlıdır.' }; });
  }),
  turler: ['hkKisi', 'hkYerZaman', 'hkUnsur', 'hkSira', 'hkMini', 'hkTahmin', 'hkBilgi'],
  bolumTur: [['hkUnsur', 'hkKisi', 'hkYerZaman'], ['hkMini', 'hkSira'], ['hkTahmin', 'hkBilgi']]
});

/* ---------- t3-1-4 Büyük harflerin kullanımı ---------- */
const BH_HAYVAN = ['Pamuk', 'Boncuk', 'Karabaş', 'Minnoş', 'Fındık', 'Duman', 'Zeytin', 'Limon'];
function trKucuk(s) { return s.toLocaleLowerCase('tr'); }
function trIlkKucuk(s) { return s.charAt(0).toLocaleLowerCase('tr') + s.slice(1); }
/* cümle kalıpları: parçalar [yazı, tür] ; tür: 'bas' cümle başındaki sıradan sözcük, 'kisi', 'sehir', 'hayvan', 'soyad', '' sıradan sözcük */
function bhCumle(r) {
  const n = r.pick(TR_ADLAR), c = r.pick(TR_SEHIRLER), h = r.pick(BH_HAYVAN), s = r.pick(TR_SOYADLAR), n2 = r.pick(TR_ADLAR.filter(function (x) { return x !== n; }));
  return r.pick([
    [[n, 'kisi'], ['yaz tatilinde', ''], [c + '\'' + trEk(c, 'e'), 'sehir'], ['gitti.', '']],
    [['Dün', 'bas'], [n, 'kisi'], ['ile parkta oynadık.', '']],
    [['Teyzem', 'bas'], [c + '\'' + trEk(c, 'de'), 'sehir'], ['yaşıyor.', '']],
    [['Kedimiz', 'bas'], [h, 'hayvan'], ['bahçede uyuyor.', '']],
    [['Sınıf başkanımız', 'bas'], [n, 'kisi'], [s, 'soyad'], ['çok çalışkandır.', '']],
    [['Yarın', 'bas'], [n + '\'' + trEk(n, 'in'), 'kisi'], ['doğum günü var.', '']],
    [['Köpeğimiz', 'bas'], [h, 'hayvan'], ['her sabah', ''], [n + '\'' + trEk(n, 'i'), 'kisi'], ['uyandırır.', '']],
    [[n, 'kisi'], ['ile', ''], [n2, 'kisi'], ['bu yaz', ''], [c + '\'' + trEk(c, 'e'), 'sehir'], ['gidecek.', '']],
    [['Dedem', 'bas'], [c + '\'' + trEk(c, 'den'), 'sehir'], ['bize hediye getirdi.', '']],
    [['Bu kitabı', 'bas'], [n, 'kisi'], [s, 'soyad'], ['yazmış.', '']]
  ]);
}
function bhYaz(p, hata) { return p.map(function (x, i) { return hata && hata(x, i) ? trIlkKucuk(x[0]) : x[0]; }).join(' '); }
const BH_TUR_AD = { kisi: 'Kişi adları', sehir: 'Şehir adları', hayvan: 'Hayvanlara verilen özel adlar', soyad: 'Soyadları' };
turEkle('bhCumle', 'T.Y.3.3', function (r) {
  const p = bhCumle(r), dogru = bhYaz(p), ozel = p.map(function (x, i) { return i; }).filter(function (i) { return i > 0 && p[i][1]; }), yanlis = [];
  yanlis.push(bhYaz(p, function (x, i) { return i === 0; }));                                                    // cümle başı küçük
  ozel.forEach(function (k) { yanlis.push(bhYaz(p, function (x, i) { return i === k; })); });                     // özel ad küçük
  const sira = p.map(function (x, i) { return i; }).filter(function (i) { return i > 0 && !p[i][1]; });
  if (sira.length) { const k = r.pick(sira); yanlis.push(p.map(function (x, i) { return i === k ? trBuyuk(x[0]) : x[0]; }).join(' ')); }   // sıradan sözcük gereksiz büyük
  yanlis.push(bhYaz(p, function (x, i) { return i === 0 || ozel.indexOf(i) >= 0; }));
  const s = secenekKur(r, dogru, yanlis.filter(function (y) { return y !== dogru; }));
  return { q: 'Aşağıdaki cümlelerden hangisinde büyük harfler doğru kullanılmıştır?', gk: dogru, opts: s.opts, ans: s.ans, uzun: true, why: 'Cümleler büyük harfle başlar. Kişi, şehir ve hayvan adları gibi özel adlar da büyük harfle başlar. Öteki sözcükler cümle içinde küçük harfle yazılır. Doğrusu: ' + dogru };
});
turEkle('bhHangi', 'T.Y.3.3', function (r) {
  let p, ozel; do { p = bhCumle(r); ozel = p.map(function (x, i) { return i; }).filter(function (i) { return i > 0 && p[i][1]; }); } while (!ozel.length);
  const k = r.pick(ozel), yazilan = bhYaz(p, function (x, i) { return i === k; }), hedef = trIlkKucuk(p[k][0]);
  const diger = []; p.forEach(function (x, i) { if (i !== k) x[0].replace(/[.,]/g, '').split(' ').forEach(function (w) { if (w.length > 2 && diger.indexOf(w) < 0 && w.charAt(0) === trKucuk(w.charAt(0))) diger.push(w); }); });
  const s = secenekKur(r, hedef, diger.concat(['Hiçbiri; cümle doğru yazılmıştır.']));
  return okumaEkle({ q: 'Bu cümlede hangi sözcüğün ilk harfi büyük yazılmalıdır?', gk: yazilan, opts: s.opts, ans: s.ans, why: BH_TUR_AD[p[k][1]] + ' büyük harfle başlar. Doğrusu: ' + bhYaz(p) }, yazilan);
});
turEkle('bhNeden', 'T.Y.3.3', function (r) {
  const p = bhCumle(r), aday = p.map(function (x, i) { return i; }).filter(function (i) { return p[i][1]; }), k = r.pick(aday), tur = k === 0 && p[0][1] === 'bas' ? 'bas' : p[k][1], soz = p[k][0].replace(/'.*$/, '');
  const NEDEN = { bas: 'Cümlenin ilk sözcüğü olduğu için', kisi: 'Kişi adı olduğu için', sehir: 'Şehir adı olduğu için', hayvan: 'Bir hayvana verilen özel ad olduğu için', soyad: 'Soyadı olduğu için' };
  const s = secenekKur(r, NEDEN[tur], Object.keys(NEDEN).filter(function (x) { return x !== tur && !(tur === 'kisi' && k === 0 && x === 'bas'); }).map(function (x) { return NEDEN[x]; }).concat(['Uzun bir sözcük olduğu için']));
  return okumaEkle({ q: 'Bu cümlede "' + soz + '" sözcüğü neden büyük harfle başlamıştır?', gk: bhYaz(p) + k, opts: s.opts, ans: s.ans, uzun: true, why: '"' + soz + '": ' + NEDEN[tur].toLocaleLowerCase('tr') + ' büyük harfle başlar.' }, bhYaz(p));
});
turEkle('bhTarih', 'T.Y.3.3', function (r) {
  const ay = r.pick(TR_AYLAR), gun = r.pick(TR_GUNLER), g = r.int(2, 27), yil = r.int(2015, 2024), Ay = trBuyuk(ay), Gun = trBuyuk(gun), ay2 = r.pick(TR_AYLAR.filter(function (x) { return x !== ay; })), Ay2 = trBuyuk(ay2);
  const dogru = r.pick(['Kardeşim ' + g + ' ' + Ay + ' ' + yil + ' tarihinde doğdu.', 'Her yıl ' + ay + ' ayında pikniğe gideriz.', 'Toplantı ' + g + ' ' + Ay + ' ' + Gun + ' günü yapılacak.', 'Resim dersimiz ' + gun + ' günleri yapılır.']);
  const yanlis = ['Kardeşim ' + g + ' ' + ay2 + ' ' + yil + ' tarihinde doğdu.', 'Her yıl ' + Ay2 + ' ayında pikniğe gideriz.', 'Toplantı ' + g + ' ' + ay2 + ' ' + gun + ' günü yapılacak.', 'Resim dersimiz ' + Gun + ' günleri yapılır.'];
  const s = secenekKur(r, dogru, yanlis);
  return { q: 'Aşağıdaki cümlelerin hangisinde ay ve gün adlarının yazımı doğrudur?', gk: dogru, opts: s.opts, ans: s.ans, uzun: true, why: 'Belirli bir tarihi bildiren ay ve gün adları büyük harfle başlar (5 Mayıs 2020, 12 Ekim Salı). Belirli bir tarih bildirmeyenler küçük harfle yazılır (mayıs ayında, salı günleri).' };
});
soruTr('bhOzel', 'T.Y.3.3', [
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', '29 Ekim Cumhuriyet Bayramı', ['29 ekim cumhuriyet bayramı', '29 Ekim cumhuriyet bayramı', '29 ekim Cumhuriyet Bayramı'], 'Bayram adlarının her sözcüğü büyük harfle başlar; belirli tarih bildiren ay adı da büyük yazılır.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı', ['23 nisan Ulusal Egemenlik Ve Çocuk Bayramı', '23 Nisan ulusal egemenlik ve çocuk bayramı', '23 Nisan Ulusal Egemenlik Ve Çocuk bayramı'], 'Bayram adlarında sözcükler büyük harfle başlar; aradaki "ve" küçük yazılır.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', '30 Ağustos Zafer Bayramı', ['30 ağustos zafer bayramı', '30 Ağustos zafer Bayramı', '30 ağustos Zafer bayramı'], 'Bayram adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Anneler Günü', ['anneler günü', 'Anneler günü', 'anneler Günü'], 'Belirli gün adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Öğretmenler Günü', ['öğretmenler günü', 'Öğretmenler günü', 'öğretmenler Günü'], 'Belirli gün adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Ramazan Bayramı', ['ramazan bayramı', 'Ramazan bayramı', 'ramazan Bayramı'], 'Bayram adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Atatürk İlkokulu', ['atatürk ilkokulu', 'Atatürk ilkokulu', 'atatürk İlkokulu'], 'Okul adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Türk Dil Kurumu', ['türk dil kurumu', 'Türk dil kurumu', 'Türk Dil kurumu'], 'Kurum adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Türkiye Büyük Millet Meclisi', ['Türkiye büyük millet meclisi', 'türkiye Büyük Millet Meclisi', 'Türkiye Büyük millet Meclisi'], 'Kurum adlarının her sözcüğü büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Ayşe Hanım', ['ayşe hanım', 'Ayşe hanım', 'ayşe Hanım'], 'Kişi adlarıyla birlikte kullanılan "Hanım, Bey" gibi saygı sözleri büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Ali Bey', ['ali bey', 'Ali bey', 'ali Bey'], 'Kişi adlarıyla birlikte kullanılan "Hanım, Bey" gibi saygı sözleri büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Zeynep teyze', ['zeynep teyze', 'Zeynep Teyze', 'zeynep Teyze'], 'Kişi adından sonra gelen "teyze, amca, dayı, abla" gibi akrabalık sözleri küçük harfle yazılır.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Hasan amca', ['hasan amca', 'Hasan Amca', 'hasan Amca'], 'Kişi adından sonra gelen akrabalık sözleri küçük harfle yazılır.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Türkiye', ['türkiye', 'TÜrkiye', 'türKiye'], 'Ülke adları büyük harfle başlar; yalnız ilk harf büyük yazılır.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Kızılırmak', ['kızılırmak', 'Kızıl ırmak', 'kızıl Irmak'], 'Irmak, dağ, göl gibi yer adları özel addır ve büyük harfle başlar.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Ağrı Dağı', ['ağrı dağı', 'Ağrı dağı', 'ağrı Dağı'], 'Yer adlarında ikinci sözcük de büyük harfle başlar: Ağrı Dağı, Van Gölü.'],
  ['Aşağıdakilerden hangisinin yazımı doğrudur?', 'Van Gölü', ['van gölü', 'Van gölü', 'van Gölü'], 'Yer adlarında ikinci sözcük de büyük harfle başlar: Van Gölü, Ağrı Dağı.'],
  ['Şiirlerde dizeler (satırlar) nasıl başlar?', 'Büyük harfle', ['Küçük harfle', 'Rakamla', 'Noktalama işaretiyle'], 'Şiirlerde her dize büyük harfle başlar.']
]);
turEkle('bhSay', 'T.Y.3.3', function (r) {
  const p = bhCumle(r), say = p.filter(function (x, i) { return i === 0 || x[1]; }).length, kucuk = trKucuk(bhYaz(p)), l = ['1', '2', '3', '4'];
  return okumaEkle({ q: 'Bu cümle bütünüyle küçük harflerle yazılmıştır. Kaç sözcüğün ilk harfi büyük olmalıdır?', gk: kucuk, opts: l, ans: say - 1, why: 'Cümlenin ilk sözcüğü ve özel adlar büyük harfle başlar. Doğrusu: ' + bhYaz(p) + ' Büyük harfle başlayan sözcük sayısı: ' + say + '.' }, kucuk);
});
konu({ id: 't3-1-4', sinif: 3, ders: 'tur', birim: 0, ad: 'Büyük harflerin kullanımı', cikti: 'T.Y.3.3',
  bolumler: ['Cümle başı ve kişi adları', 'Yer adları ve özel adlar', 'Tarihler ve belirli günler'],
  sahneler: [
    sOrnek(0, 'Cümleler büyük harfle başlar', [
      ['Merhaba! Bugün büyük harfleri nerede kullandığımızı öğreniyoruz. İlk kuralımız: Her cümle büyük harfle başlar.', '*B*ugün hava çok güzel.', 'Cümlenin ilk harfi büyük yazılır.', 'Merhaba! Her cümle büyük harfle başlar.'],
      ['Kişi adları ve soyadları büyük harfle başlar.', 'Sınıf başkanımız *E*lif *Y*ılmaz\'dır.', 'Kişi adı ve soyadı büyük harfle başlar.'],
      ['Hayvanlara verdiğimiz özel adlar da büyük harfle başlar.', 'Kedimiz *P*amuk bahçede uyuyor.', 'Hayvanlara verilen özel adlar büyük harfle başlar.'],
      ['Ama dikkat: kedi, köpek, masa gibi tür adları cümle içinde küçük yazılır.', 'Bahçede bir *k*edi ve iki *k*öpek var.', 'Tür adları cümle içinde küçük harfle yazılır.']
    ], ['Cümle başı ve kişi adları büyük harfle başlar.', 'Cümle başı + kişi adları: büyük harf']),
    sOrnek(1, 'Yer adları ve kurum adları', [
      ['Ülke, şehir, ilçe, köy adları büyük harfle başlar.', 'Dedem *T*okat\'ta, halam *İ*zmir\'de yaşıyor.', 'Yer adları büyük harfle başlar.'],
      ['Dağ, göl, ırmak adlarında iki sözcük de büyük harfle başlar.', '*A*ğrı *D*ağı, *V*an *G*ölü', 'Dağ, göl, deniz adlarında her sözcük büyük başlar.'],
      ['Okul ve kurum adlarının her sözcüğü büyük harfle başlar.', '*A*tatürk *İ*lkokulu, *T*ürk *D*il *K*urumu', 'Okul ve kurum adları büyük harfle başlar.'],
      ['Kişi adından sonra gelen Hanım ve Bey sözleri büyük, teyze ve amca gibi akrabalık sözleri küçük yazılır.', 'Ayşe *H*anım, Ali *B*ey; Zeynep *t*eyze', 'Hanım, Bey büyük; teyze, amca küçük yazılır.']
    ], ['Özel adlar büyük harfle başlar.', 'Özel adlar: büyük harf']),
    sOrnek(2, 'Tarihler ve belirli günler', [
      ['Bayram ve belirli gün adlarının her sözcüğü büyük harfle başlar.', '29 Ekim *C*umhuriyet *B*ayramı, *A*nneler *G*ünü', 'Bayram ve belirli gün adları büyük harfle başlar.'],
      ['Belirli bir tarihi gösteren ay ve gün adları büyük harfle başlar.', 'Kardeşim 5 *M*ayıs 2020\'de doğdu.', 'Belirli tarih: ay adı büyük harfle başlar.'],
      ['Belirli bir tarih göstermeyen ay ve gün adları ise küçük harfle yazılır.', 'Her yıl *m*ayıs ayında pikniğe gideriz.', 'Belirli tarih yoksa ay ve gün adları küçük yazılır.'],
      ['Şiirlerde her dize de büyük harfle başlar.', '*B*ayrağım göklerde dalgalanır,', 'Şiirde her dize büyük harfle başlar.']
    ], ['Belirli tarihlerde ay ve gün adları büyük harfle başlar.', '5 Mayıs 2020 · mayıs ayında']),
    sKart(2, 'Aklında kalsın', [
      ['Bugün öğrendiklerimizi toparlayalım. Cümleler büyük harfle başlar.', 'Cümle başı: büyük harf', 'Cümleler büyük harfle başlar.'],
      ['Kişi, hayvan, yer, okul ve kurum adları büyük harfle başlar.', 'Özel adlar: büyük harf'],
      ['Bayram adları ve belirli tarihlerdeki ay ve gün adları büyük harfle başlar.', 'Bayramlar ve belirli tarihler: büyük harf'],
      ['Tür adları ve belirli tarih göstermeyen ay ve gün adları küçük yazılır.', 'Tür adları, "mayıs ayında": küçük harf']
    ])
  ],
  dene: DeneSinifla(function (r) {
    const ozel = [], tur = ['masa', 'kedi', 'çiçek', 'okul', 'kalem', 'şehir', 'köpek', 'deniz', 'öğretmen', 'bayram', 'dağ', 'kitap', 'teyze', 'amca', 'ırmak', 'ülke'];
    TR_ADLAR.forEach(function (x) { ozel.push([trKucuk(x), 'Kişi adları büyük harfle başlar.']); }); TR_SEHIRLER.forEach(function (x) { ozel.push([trKucuk(x), 'Şehir adları büyük harfle başlar.']); }); BH_HAYVAN.slice(0, 4).forEach(function (x) { ozel.push([trKucuk(x) + ' (kedimizin adı)', 'Hayvanlara verilen özel adlar büyük harfle başlar.']); }); ozel.push(['türkiye', 'Ülke adları büyük harfle başlar.']);
    const l = []; for (let t = 0; t < 4; t++) { const o = r.shuffle(ozel).slice(0, 3).map(function (x) { return { ad: x[0], grup: 0, neden: x[1] }; }).concat(r.shuffle(tur).slice(0, 3).map(function (x) { return { ad: x, grup: 1, neden: 'Bu bir tür adıdır; cümle içinde küçük harfle yazılır.' }; })); l.push({ yonerge: t === 0 ? 'Bu sözcükler cümle içinde geçiyor. Hangileri büyük harfle başlamalı?' : 'Devam: büyük harfle mi, küçük harfle mi başlar?', gruplar: ['Büyük harfle', 'Küçük harfle'], ogeler: r.shuffle(o), tebrik: 'Harika! Özel adları tür adlarından ayırdın.' }); }
    return l;
  }),
  turler: ['bhCumle', 'bhHangi', 'bhNeden', 'bhTarih', 'bhOzel', 'bhSay'],
  bolumTur: [['bhCumle', 'bhHangi', 'bhNeden'], ['bhOzel', 'bhSay'], ['bhTarih', 'bhOzel']]
});
