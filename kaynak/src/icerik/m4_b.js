/* ===== 4. sınıf Matematik · tamamlayıcı konular ===== */

turEkle('m4TekCift', 'MAT.4.1.6', function (r) {
  const n = r.int(10, 9999), c = n % 2 === 0 ? 'Çift' : 'Tek';
  const s = secenekKur(r, c, ['Tek', 'Çift'].filter(function (x) { return x !== c; }).concat(['Ne tek ne çift', 'Hem tek hem çift']));
  return { q: n + ' sayısı tek midir, çift midir?', gk: 'tc|' + n, opts: s.opts, ans: s.ans,
    why: n + ' sayısının birler basamağı ' + (n % 10) + ' olduğu için sayı ' + trDir(c.toLocaleLowerCase('tr')) + '.' };
});
turEkle('m4TekCiftBul', 'MAT.4.1.6', function (r) {
  const cift = r() < 0.5;
  const dogru = cift ? r.int(5, 499) * 2 : r.int(5, 499) * 2 + 1;
  const yanlis = [];
  while (yanlis.length < 3) { const c = cift ? r.int(5, 499) * 2 + 1 : r.int(5, 499) * 2; if (yanlis.indexOf(c) < 0) yanlis.push(c); }
  const s = secenekKur(r, String(dogru), yanlis.map(String));
  return { q: 'Aşağıdakilerden hangisi ' + (cift ? 'çift' : 'tek') + ' sayıdır?', gk: 'tcb|' + dogru, opts: s.opts, ans: s.ans,
    why: dogru + ' sayısının birler basamağı ' + (dogru % 10) + ' olduğundan ' + (cift ? 'çifttir' : 'tektir') + '.' };
});

kKonu('m4-1-15', 4, 'mat', 0, 'Tek ve çift sayılar', 'MAT.4.1.6', ['m4TekCift', 'm4TekCiftBul'], [
  ['Tek mi, çift mi?', [
    ['İkişer ikişer eşit gruplara ayrılabilen sayılar çifttir.', 'Çift'],
    ['Ayrılamayıp bir tane artanlar tektir.', 'Tek'],
    ['Birler basamağı 0, 2, 4, 6, 8 ise sayı çifttir.', 'Çift ölçütü'],
    ['Birler basamağı 1, 3, 5, 7, 9 ise sayı tektir.', 'Tek ölçütü'],
    ['Diğer basamaklara bakmaya gerek yoktur.', 'Yalnız birler'],
  ], ['Birler basamağı tek mi çift mi olduğunu söyler.', 'Ölçüt']],
  ['Örnekler', [
    ['248 sayısının birler basamağı 8\u2019dir, çifttir.', '248'],
    ['1357 sayısının birler basamağı 7\u2019dir, tektir.', '1357'],
    ['9000 çifttir.', '9000'],
    ['6421 tektir.', '6421'],
    ['Sıfır çift sayı kabul edilir.', 'Sıfır'],
  ], ['Büyük sayılarda da kural aynıdır.', 'Örnek']],
  ['Nerede işimize yarar?', [
    ['Sıra numaraları tek çift diye ayrılabilir.', 'Sıra'],
    ['Bina numaraları caddenin iki yanında tek ve çifttir.', 'Bina'],
    ['Eşit paylaşımda çift sayı kolaylık sağlar.', 'Paylaşım'],
    ['Takım kurarken çift sayı tercih edilir.', 'Takım'],
    ['Örüntülerde tek çift sırası sık görülür.', 'Örüntü'],
  ], ['Tek çift ayrımı günlük hayatta kullanılır.', 'Kullanım']],
]);

turEkle('m4Carpan', 'MAT.4.3.6', function (r) {
  const n = r.pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 45, 48, 50, 60]);
  const bolenler = []; for (let i = 1; i <= n; i++) if (n % i === 0) bolenler.push(i);
  const dogru = r.pick(bolenler);
  const yanlis = []; let g = 0;
  while (yanlis.length < 3 && g++ < 200) { const c = r.int(2, n); if (n % c !== 0 && yanlis.indexOf(c) < 0) yanlis.push(c); }
  const s = secenekKur(r, String(dogru), yanlis.map(String));
  return { q: 'Aşağıdakilerden hangisi ' + n + ' sayısının bir çarpanıdır?', gk: 'cp|' + n + '|' + dogru, opts: s.opts, ans: s.ans,
    why: n + ' sayısı ' + ekli(dogru, ekYonelme) + ' tam bölünür: ' + n + ' : ' + dogru + ' = ' + (n / dogru) + '. Bu yüzden ' + dogru + ', ' + n + ' sayısının çarpanıdır.' };
});
turEkle('m4Kat', 'MAT.4.3.6', function (r) {
  const n = r.int(3, 12), k = r.int(2, 9), dogru = n * k;
  const yanlis = []; let g = 0;
  while (yanlis.length < 3 && g++ < 200) { const c = dogru + r.int(1, n - 1) * (r() < 0.5 ? 1 : -1); if (c > 0 && c % n !== 0 && yanlis.indexOf(c) < 0) yanlis.push(c); }
  const s = secenekKur(r, String(dogru), yanlis.map(String));
  return { q: 'Aşağıdakilerden hangisi ' + n + ' sayısının katıdır?', gk: 'kt|' + n + '|' + dogru, opts: s.opts, ans: s.ans,
    why: n + ' × ' + k + ' = ' + dogru + ' olduğu için ' + dogru + ', ' + n + ' sayısının katıdır.' };
});

kKonu('m4-3-7', 4, 'mat', 2, 'Çarpanlar ve katlar', 'MAT.4.3.6', ['m4Carpan', 'm4Kat'], [
  ['Çarpan nedir?', [
    ['Bir sayıyı tam bölen sayılara o sayının çarpanı denir.', 'Çarpan'],
    ['12 sayısı 1, 2, 3, 4, 6 ve 12\u2019ye tam bölünür.', '12'],
    ['Bu sayılar 12\u2019nin çarpanlarıdır.', 'Liste'],
    ['Her sayının en küçük çarpanı 1\u2019dir.', '1'],
    ['Her sayının en büyük çarpanı kendisidir.', 'Kendisi'],
  ], ['Çarpan, sayıyı tam bölen sayıdır.', 'Çarpan']],
  ['Kat nedir?', [
    ['Bir sayının katları, o sayıyla çarpılarak bulunur.', 'Kat'],
    ['4\u2019ün katları: 4, 8, 12, 16, 20 \u2026', '4\u2019ün katları'],
    ['Katlar sonsuza kadar devam eder.', 'Sonsuz'],
    ['Ritmik sayma katları verir.', 'Ritmik'],
    ['12 hem 3\u2019ün hem 4\u2019ün katıdır.', 'Ortak kat'],
  ], ['Kat, çarpma ile elde edilen sayıdır.', 'Kat']],
  ['Birlikte kullanalım', [
    ['6, 24\u2019ün çarpanıdır; 24 de 6\u2019nın katıdır.', 'İlişki'],
    ['Çarpan bölmeyle, kat çarpmayla bulunur.', 'İşlem'],
    ['Eşit gruplara ayırmada çarpanlar işe yarar.', 'Gruplama'],
    ['Düzenli dizilişlerde katlar kullanılır.', 'Diziliş'],
    ['Sıra ve sütun sayıları çarpan olur.', 'Sıra · sütun'],
  ], ['Çarpan ve kat birbirinin tersidir.', 'İlişki']],
]);

turEkle('m4Bolunme', 'MAT.4.3.7', function (r) {
  const b = r.pick([2, 5, 10]);
  const dogru = r.int(3, 99) * b;
  const yanlis = []; let g = 0;
  while (yanlis.length < 3 && g++ < 300) { const c = r.int(11, 999); if (c % b !== 0 && yanlis.indexOf(c) < 0) yanlis.push(c); }
  const s = secenekKur(r, String(dogru), yanlis.map(String));
  const kural = b === 2 ? 'birler basamağı çift olan sayılar 2\u2019ye tam bölünür'
    : b === 5 ? 'birler basamağı 0 ya da 5 olan sayılar 5\u2019e tam bölünür'
    : 'birler basamağı 0 olan sayılar 10\u2019a tam bölünür';
  return { q: 'Aşağıdaki sayılardan hangisi ' + b + '\u2019' + (b === 2 ? 'ye' : b === 5 ? 'e' : 'a') + ' tam bölünür?',
    gk: 'bl|' + b + '|' + dogru, opts: s.opts, ans: s.ans,
    why: dogru + ' : ' + b + ' = ' + (dogru / b) + '. Çünkü ' + kural + '.' };
});

kKonu('m4-3-8', 4, 'mat', 2, '2, 5 ve 10 ile bölünebilme', 'MAT.4.3.7', ['m4Bolunme', 'm4Carpan'], [
  ['2 ile bölünme', [
    ['Birler basamağı çift olan sayılar 2\u2019ye tam bölünür.', 'Kural'],
    ['0, 2, 4, 6, 8 ile biten sayılar çifttir.', 'Rakamlar'],
    ['348 sayısı 8 ile bittiği için 2\u2019ye bölünür.', 'Örnek'],
    ['527 sayısı 7 ile bittiği için bölünmez.', 'Karşı örnek'],
    ['Kalan 0 ise tam bölünme vardır.', 'Kalan'],
  ], ['Çift sayılar 2\u2019ye tam bölünür.', '2']],
  ['5 ile bölünme', [
    ['Birler basamağı 0 ya da 5 olan sayılar 5\u2019e bölünür.', 'Kural'],
    ['145 sayısı 5 ile biter, bölünür.', 'Örnek'],
    ['630 sayısı 0 ile biter, bölünür.', 'Örnek'],
    ['372 sayısı bölünmez.', 'Karşı örnek'],
    ['Beşer ritmik sayarken bu sayılar çıkar.', 'Ritmik'],
  ], ['0 ya da 5 ile bitenler 5\u2019e bölünür.', '5']],
  ['10 ile bölünme', [
    ['Birler basamağı 0 olan sayılar 10\u2019a bölünür.', 'Kural'],
    ['720 sayısı 10\u2019a tam bölünür.', 'Örnek'],
    ['10\u2019a bölünen her sayı 2\u2019ye ve 5\u2019e de bölünür.', 'Birlikte'],
    ['405 sayısı 5\u2019e bölünür ama 10\u2019a bölünmez.', 'Fark'],
    ['Bu kurallar işlemi hızlandırır.', 'Hız'],
  ], ['0 ile bitenler 10\u2019a bölünür.', '10']],
]);

turEkle('m4KesirDogru', 'MAT.4.4.5', function (r) {
  const payda = r.pick([2, 3, 4, 5, 6, 8, 10]), pay = r.int(1, payda - 1);
  const dogru = pay + '/' + payda;
  const yanlis = []; let g = 0;
  while (yanlis.length < 3 && g++ < 200) {
    const p2 = r.int(1, payda), pd2 = r.pick([2, 3, 4, 5, 6, 8, 10]);
    const c = p2 + '/' + pd2;
    if (c !== dogru && yanlis.indexOf(c) < 0) yanlis.push(c);
  }
  const s = secenekKur(r, dogru, yanlis);
  return { q: 'Bir bütün ' + payda + ' eş parçaya ayrıldı ve bu parçalardan ' + pay + ' tanesi boyandı. Boyalı bölüm hangi kesirle gösterilir?',
    gk: 'kd|' + dogru, opts: s.opts, ans: s.ans,
    why: 'Bütün ' + payda + ' eş parçaya ayrıldığı için payda ' + payda + ', boyalı parça sayısı ' + pay + ' olduğu için pay ' + pay + ' olur: ' + dogru + '.' };
});
turEkle('m4KesirKadar', 'MAT.4.4.6', function (r) {
  const payda = r.pick([2, 3, 4, 5, 6]), pay = r.int(1, payda - 1);
  const birim = r.int(2, 12), bütün = payda * birim, dogru = pay * birim;
  const s = sayiSecenek(r, dogru, [dogru + birim, dogru - birim, bütün - dogru, dogru + 1], 1, 1000);
  return { q: bütün + ' sayısının ' + pay + '/' + payda + '\u2019' + ekIyelik(pay) + ' kaçtır?', gk: 'kk|' + bütün + '|' + pay + '/' + payda,
    opts: s.opts, ans: s.ans,
    why: bütün + ' : ' + payda + ' = ' + birim + ' bulunur. Sonra ' + birim + ' × ' + pay + ' = ' + dogru + ' olur.' };
});

kKonu('m4-4-8', 4, 'mat', 3, 'Bir çokluğun kesri kadarını bulma', 'MAT.4.4.6', ['m4KesirDogru', 'm4KesirKadar'], [
  ['Kesri hatırlayalım', [
    ['Kesir, bütünün eş parçalarını gösterir.', 'Kesir'],
    ['Payda, bütünün kaç eş parçaya ayrıldığını söyler.', 'Payda'],
    ['Pay, kaç parça aldığımızı söyler.', 'Pay'],
    ['3/4 kesrinde payda 4, pay 3\u2019tür.', 'Örnek'],
    ['Kesir çizgisi bölme anlamı taşır.', 'Çizgi'],
  ], ['Pay ve payda kesri oluşturur.', 'Kesir']],
  ['Kesri kadarını bulma', [
    ['Önce çokluğu paydaya böleriz.', 'Adım 1'],
    ['Böylece bir parçanın değerini buluruz.', 'Bir parça'],
    ['Sonra bu değeri payla çarparız.', 'Adım 2'],
    ['20 sayısının 3/4\u2019ü: 20 : 4 = 5, 5 × 3 = 15.', 'Örnek'],
    ['Sonuç 15 olur.', 'Sonuç'],
  ], ['Önce böl, sonra çarp.', 'Yöntem']],
  ['Günlük hayatta', [
    ['24 kişilik sınıfın 1/3\u2019ü 8 kişidir.', 'Sınıf'],
    ['60 liranın 1/4\u2019ü 15 liradır.', 'Para'],
    ['1 saatin 3/4\u2019ü 45 dakikadır.', 'Zaman'],
    ['Tarifte 2/3 su ölçüsü bu yolla bulunur.', 'Tarif'],
    ['İndirim hesaplarında da kullanılır.', 'İndirim'],
  ], ['Kesir hesapları her gün kullanılır.', 'Hayat']],
]);
