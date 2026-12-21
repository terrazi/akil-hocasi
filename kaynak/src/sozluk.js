/* ===== SÖZLÜKLER =====
   Dört bölüm tek ekranı paylaşır: Türkçe Sözlük, İmla Kılavuzu, İngilizce-Türkçe, Türkçe-İngilizce.
   Her bölümün anlatıcısını yönetici kendi panelinden ayrı ayrı seçer (Ayar.kar('szt') gibi).
   Veriler derleme sırasında metin olarak gömülür; ilk açılışta çözülür (açılış hızını düşürmesin diye).
   Kaynaklar: KeNet Türkçe WordNet (ISC), Vikisözlük türevi İngilizce-Türkçe veri (CC BY-SA 4.0),
   Türkçe kelime listeleri (MIT). Ayrıntı "Hakkında" bölümündedir. */

const SZ_BOLUM = [
  { k: 'szt', ad: 'Türkçe Sözlük', kisa: 'Türkçe', simge: '📖', kar: 'citir', r1: '#FFE7C2', r2: '#9A5B00',
    soz: 'Merak ettiğin kelimeyi yaz, anlamını birlikte okuyalım.', yer: 'Kelime ara (örnek: kitap)' },
  { k: 'szi', ad: 'İmla Kılavuzu', kisa: 'İmla', simge: '📝', kar: 'tonton', r1: '#D6EBFF', r2: '#14538F',
    soz: 'Doğru yazılışı merak ettiğin kelimeyi yaz, birlikte bakalım.', yer: 'Yazılışını ara (örnek: yalnız)' },
  { k: 'szet', ad: 'İngilizce - Türkçe', kisa: 'İng-Tür', simge: '🔤', kar: 'hoplak', r1: '#E4E0FF', r2: '#4733B8',
    soz: 'İngilizce kelimeyi yaz, Türkçesini söyleyeyim.', yer: 'İngilizce kelime ara (örnek: book)' },
  { k: 'szte', ad: 'Türkçe - İngilizce', kisa: 'Tür-İng', simge: '🔁', kar: 'taklaci', r1: '#D7F4E3', r2: '#0B6C45',
    soz: 'Türkçe kelimeyi yaz, İngilizcesini öğrenelim.', yer: 'Türkçe kelime ara (örnek: kitap)' },
  { k: 'szd', ad: 'Deyimler Sözlüğü', kisa: 'Deyimler', simge: '🎭', kar: 'kipir', r1: '#FFE0EC', r2: '#A81D58',
    soz: 'Deyimler sözün tuzu biberidir. Hangisine bakalım?', yer: 'Deyim ara (örnek: göz atmak)' },
  { k: 'sza', ad: 'Atasözleri Sözlüğü', kisa: 'Atasözleri', simge: '🌿', kar: 'karabas', r1: '#E8F0CF', r2: '#4A6B10',
    soz: 'Atalarımız boşuna söylememiş. Hangi atasözüne bakalım?', yer: 'Atasözü ara (örnek: damlaya)' }
];
const SZ_VERI_AD = { szt: 'tr', szi: 'imla', szet: 'en', szte: 'te', szd: 'deyim', sza: 'ata' };
const SZ_ALFABE = 'abcçdefgğhıijklmnoöprsştuüvyz';
const SZ_UNLU = 'aeıioöuü';

/* yönetici ayarı: hangi sözlük bölümleri açık (varsayılan hepsi açık) */
Ayar.sozluk = function () { return this.al().sozluk || {}; };
Ayar.sozlukYaz = function (k, v) { const o = this.al(); o.sozluk = o.sozluk || {}; o.sozluk[k] = v; this.yaz(o); };

/* ---- veriler: ilk kullanımda çözülür ---- */
const SzVeri = {
  c: {},
  al: function (ad) {
    if (!this.c[ad]) {
      let h = '';
      try { h = (typeof SZ_HAM !== 'undefined' && SZ_HAM[ad]) || ''; } catch (e) { h = ''; }
      let v = { k: '', t: [], y: [] };
      if (h) { try { v = JSON.parse(h); } catch (e) { v = { k: '', t: [], y: [] }; } }
      v.dizi = v.k ? v.k.split('|') : [];
      v.t = v.t || []; v.y = v.y || [];
      if (v.y.length) { v.yh = {}; for (let i = 0; i < v.y.length; i++) v.yh[v.y[i][0]] = v.y[i][1]; }
      if (ad === 'imla' && typeof SZ_KARISIK !== 'undefined') {
        v.yh = v.yh || {};
        for (let i = 0; i < SZ_KARISIK.length; i++) {
          const y = szSade(SZ_KARISIK[i][0]), d = szSade(SZ_KARISIK[i][1]);
          if (y && d && y !== d && /^[a-zçğıöşü ]+$/.test(d)) v.yh[y] = SZ_KARISIK[i][1];
        }
      }
      if (ad === 'ata' && typeof ATASOZU !== 'undefined') szKat(v, ATASOZU, 'atasözü');
      if (ad === 'deyim' && typeof DEYIM !== 'undefined') szKat(v, DEYIM, 'deyim');
      this.c[ad] = v;
    }
    return this.c[ad];
  },
  bolum: function (k) { return this.al(SZ_VERI_AD[k]); },
  sayi: function (k) { return this.bolum(k).dizi.length; }
};

/* derslerdeki atasözü / deyim listelerini sözlüğe kat (aynı madde iki kez girmez) */
function szKat(v, liste, tur) {
  const yer = {};
  for (let i = 0; i < v.dizi.length; i++) yer[szSade(v.dizi[i])] = i;
  for (let i = 0; i < liste.length; i++) {
    const soz = String(liste[i][0]).replace(/\s*\.\s*$/, ''), anlam = String(liste[i][1] || ''), a = szSade(soz);
    if (!a || !anlam) continue;
    if (yer[a] !== undefined) {
      const t = v.t[yer[a]];
      let var_ = false;
      for (let j = 0; j < t.length; j++) if (szSade(t[j][1]) === szSade(anlam)) var_ = true;
      if (!var_ && t.length < 5) t.push([tur, anlam, '', '']);
    } else {
      yer[a] = v.dizi.length; v.dizi.push(szKucuk(soz)); v.t.push([[tur, anlam, '', '']]);
    }
  }
  const sira = v.dizi.map(function (w, i) { return [w, v.t[i]]; });
  sira.sort(function (a, b) { return szKarsilastir(a[0], b[0]); });
  v.dizi = sira.map(function (x) { return x[0]; });
  v.t = sira.map(function (x) { return x[1]; });
}

/* ---- Türkçe yardımcılar ---- */
function szKucuk(s) { return String(s == null ? '' : s).toLocaleLowerCase('tr'); }
function szBuyuk(s) { return String(s == null ? '' : s).toLocaleUpperCase('tr'); }
function szSade(s) { return szKucuk(s).replace(/['’`]/g, '').replace(/\s+/g, ' ').trim(); }
/* hecelere ayırma: bir hece tek ünlü taşır, hece en çok bir ünsüzle başlar (TDK kuralı) */
function szHece(s) {
  const w = szKucuk(s).replace(/[^a-zçğıöşü]/g, '');
  if (!w) return [];
  const u = [];
  for (let i = 0; i < w.length; i++) if (SZ_UNLU.indexOf(w[i]) >= 0) u.push(i);
  if (u.length < 2) return [w];
  const kes = [];
  for (let i = 0; i + 1 < u.length; i++) {
    const a = u[i], b = u[i + 1], c = b - a - 1;
    kes.push(c === 0 ? b : b - 1);
  }
  const parca = []; let son = 0;
  for (let i = 0; i < kes.length; i++) { parca.push(w.slice(son, kes[i])); son = kes[i]; }
  parca.push(w.slice(son));
  return parca.filter(function (x) { return x; });
}
/* kelimenin ilk harfi (alfabe şeridi için) */
function szHarf(w) { const h = szKucuk(w)[0] || ''; return SZ_ALFABE.indexOf(h) >= 0 ? h : ''; }
/* Türk alfabesine göre karşılaştırma */
function szKarsilastir(a, b) {
  const x = szSade(a), y = szSade(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const p = SZ_ALFABE.indexOf(x[i] || ''), q = SZ_ALFABE.indexOf(y[i] || '');
    if (p !== q) return (p < 0 ? 90 : p) - (q < 0 ? 90 : q);
  }
  return 0;
}
/* sık ekleri atarak kök dene: "kitapları" -> "kitap" */
const SZ_EK = ['larımızdan', 'lerimizden', 'larımız', 'lerimiz', 'larını', 'lerini', 'ların', 'lerin', 'larda', 'lerde', 'lardan', 'lerden', 'ları', 'leri', 'lar', 'ler',
  'ımız', 'imiz', 'umuz', 'ümüz', 'ınız', 'iniz', 'unuz', 'ünüz', 'dan', 'den', 'tan', 'ten', 'nın', 'nin', 'nun', 'nün',
  'ın', 'in', 'un', 'ün', 'da', 'de', 'ta', 'te', 'ya', 'ye', 'na', 'ne', 'yı', 'yi', 'yu', 'yü', 'sı', 'si', 'su', 'sü',
  'ım', 'im', 'um', 'üm', 'mız', 'miz', 'ı', 'i', 'u', 'ü', 'a', 'e', 'm', 'n'];
function szKokler(q) {
  const l = [q];
  for (let i = 0; i < SZ_EK.length; i++) {
    const e = SZ_EK[i];
    if (q.length > e.length + 2 && q.slice(-e.length) === e) {
      const kok = q.slice(0, -e.length);
      if (l.indexOf(kok) < 0) l.push(kok);
      /* yumuşayan ünsüzü geri al: kitabı -> kitap, ağacı -> ağaç */
      const yum = { b: 'p', c: 'ç', d: 't', ğ: 'k' }, son = kok.slice(-1);
      if (yum[son]) { const s = kok.slice(0, -1) + yum[son]; if (l.indexOf(s) < 0) l.push(s); }
    }
  }
  return l;
}

/* ---- İmla Kılavuzu: yazım kuralları (TDK Yazım Kuralları'na göre, ilkokul düzeyinde) ---- */
const SZ_KURAL = [
  { ad: 'Büyük harfler nerede kullanılır?', simge: '🔠',
    ozet: 'Cümle büyük harfle başlar. Özel adların ilk harfi her zaman büyük yazılır.',
    m: [
      ['Cümle büyük harfle başlar.', ['Bugün hava çok güzel.', 'Kitabımı masaya koydum.']],
      ['Kişi adları ve soyadları büyük harfle başlar.', ['Mustafa Kemal Atatürk', 'Ayşe Yılmaz', 'Mimar Sinan']],
      ['Ülke, şehir, ilçe, köy, dağ, deniz, göl, ırmak adları büyük harfle başlar.', ['Türkiye', 'Ankara', 'Erciyes Dağı', 'Karadeniz', 'Van Gölü', 'Kızılırmak']],
      ['Kurum, kuruluş ve okul adlarının her kelimesi büyük harfle başlar.', ['Türk Dil Kurumu', 'Atatürk İlkokulu', 'Millî Eğitim Bakanlığı']],
      ['Kitap, gazete, dergi ve şiir adlarının her kelimesi büyük harfle başlar.', ['Nutuk', 'Küçük Prens', 'Çalıkuşu']],
      ['Bayram ve özel gün adları büyük harfle başlar.', ['Cumhuriyet Bayramı', '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı', 'Ramazan Bayramı']],
      ['Gezegen ve yıldız adları büyük harfle başlar.', ['Dünya', 'Güneş', 'Ay', 'Mars']],
      ['Ay ve gün adları, belirli bir tarihle birlikte yazılırsa büyük harfle başlar.', ['29 Ekim 1923', '10 Kasım Perşembe', 'Toplantı salıya ertelendi.']],
      ['Hayvanlara verilen özel adlar büyük harfle başlar.', ['Köpeğimizin adı Karabaş.', 'Kedimiz Pamuk uyuyor.']]
    ] },
  { ad: 'Kesme işareti ( \u2019 )', simge: '✂️',
    ozet: 'Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır; yapım ekleri ayrılmaz.',
    m: [
      ['Özel adlara gelen hâl ekleri kesme işaretiyle ayrılır.', ['Ankara\u2019ya gittik.', 'Ahmet\u2019in kalemi', 'Türkiye\u2019de yaşıyoruz.', 'Atatürk\u2019ü saygıyla anıyoruz.']],
      ['Kurum ve kuruluş adlarına gelen ekler kesmeyle AYRILMAZ.', ['Türk Dil Kurumundan', 'Millî Eğitim Bakanlığına', 'Atatürk İlkokuluna']],
      ['Özel ada gelen yapım eki kesmeyle ayrılmaz; sonrasındaki çekim eki de ayrılmaz.', ['Türkçenin', 'Ankaralıyım', 'Avrupalılaşmak']],
      ['Sayılara gelen ekler kesme işaretiyle ayrılır.', ['1923\u2019te', '3\u2019üncü sınıf', 'saat 9\u2019da']],
      ['Kısaltmalara gelen ekler kesme işaretiyle ayrılır.', ['TBMM\u2019nin', 'TDK\u2019den', 'cm\u2019yi']]
    ] },
  { ad: '"de / da" ayrı mı, bitişik mi?', simge: '🔗',
    ozet: '"-de/-da" eki yer bildirir, bitişik yazılır. "de/da" bağlacı "ayrıca, bile" anlamı katar, ayrı yazılır.',
    m: [
      ['Yer, zaman bildiren -de/-da EKTİR, bitişik yazılır. "Nerede?" sorusuna cevap verir.', ['Kitap masada duruyor.', 'Okulda ders var.', 'Sabahta kalktım değil → Sabah kalktım.']],
      ['"ayrıca, bile" anlamı katan de/da BAĞLAÇTIR, ayrı yazılır. Cümleden çıkarılabilir.', ['Ali de geldi.', 'Ben de seni özledim.', 'Kitap da defter de çantamda.']],
      ['Bağlaç olan "de/da" asla "te/ta" biçiminde yazılmaz.', ['Doğru: Ahmet de geldi. · Yanlış: Ahmet te geldi.']],
      ['Kolay yol: "de"yi cümleden çıkar. Cümle bozulmuyorsa AYRI yazılır.', ['"Ali de geldi" → "Ali geldi" (anlam bozulmadı, ayrı yazılır)', '"Masada kitap var" → "Masa kitap var" (bozuldu, bitişik yazılır)']]
    ] },
  { ad: '"ki" ayrı mı, bitişik mi?', simge: '🧩',
    ozet: '"ki" bağlaç olarak ayrı, ek olarak bitişik yazılır.',
    m: [
      ['Bağlaç olan "ki" ayrı yazılır.', ['Duydum ki unutmuşsun.', 'O kadar yoruldum ki uyuyakaldım.']],
      ['İlgi eki "-ki" ve yer-zaman bildiren "-ki" bitişik yazılır.', ['benimki', 'masadaki kitap', 'akşamki ders', 'yarınki maç']],
      ['Bitişik yazılan birkaç kalıp vardır.', ['oysaki', 'mademki', 'halbuki', 'sanki', 'belki', 'çünkü']]
    ] },
  { ad: 'Soru eki "mi / mı / mu / mü"', simge: '❓',
    ozet: 'Soru eki her zaman ayrı yazılır; kendinden sonraki ekler ona bitişiktir.',
    m: [
      ['Soru eki ayrı yazılır.', ['Geldin mi?', 'Kitap okudun mu?', 'Güzel mi güzel bir gün.']],
      ['Ekten sonra gelen kişi ekleri soru ekine bitişik yazılır.', ['Geliyor musun?', 'Okudunuz mu?', 'Hazır mıyız?']],
      ['Ses uyumuna göre dört biçimi vardır: mi, mı, mu, mü.', ['sevdin mi', 'baktın mı', 'buldun mu', 'gördün mü']]
    ] },
  { ad: 'Bitişik ve ayrı yazılan kelimeler', simge: '🪢',
    ozet: 'Kelimeler birleşince anlam değişiyorsa bitişik, değişmiyorsa ayrı yazılır.',
    m: [
      ['Anlam kaymasına uğrayan birleşik kelimeler bitişik yazılır.', ['hanımeli (bitki)', 'aslanağzı (çiçek)', 'kadıngöbeği (tatlı)', 'denizaltı', 'imambayıldı']],
      ['"etmek, olmak, eylemek" yardımcı fiilleri ses düşmesi varsa bitişik yazılır.', ['kaybolmak', 'affetmek', 'sabretmek', 'hissetmek'], ],
      ['Ses düşmesi yoksa ayrı yazılır.', ['yardım etmek', 'teşekkür etmek', 'hasta olmak', 'mutlu olmak']],
      ['Pekiştirmeli sözler bitişik yazılır.', ['bembeyaz', 'simsiyah', 'masmavi', 'yemyeşil', 'upuzun', 'sapasağlam']],
      ['İkilemeler ayrı yazılır, araya noktalama konmaz.', ['yavaş yavaş', 'ev ev', 'güle oynaya', 'er geç']],
      ['"her, hiç, bir" ile kurulan bazı sözler ayrı, bazıları bitişiktir.', ['Bitişik: birkaç, birçok, birtakım, hiçbir, herhangi', 'Ayrı: her gün, her şey, bir şey, hiç kimse']]
    ] },
  { ad: 'Sayıların yazımı', simge: '🔢',
    ozet: 'Metin içinde sayılar yazıyla; tarih, saat ve ölçüler rakamla yazılır.',
    m: [
      ['Sayılar yazıyla yazılırken her kelime ayrı yazılır.', ['yirmi beş', 'üç yüz kırk iki', 'bin dokuz yüz yirmi üç']],
      ['Para, çek ve senetlerde sayılar bitişik yazılır.', ['ikiyüzelli lira']],
      ['Sıra sayıları rakamla yazılırsa noktayla ya da ekle gösterilir.', ['3. sınıf', '3\u2019üncü sınıf', '15. gün']],
      ['Kesirli sayılar yazıyla yazılır.', ['yarım', 'çeyrek', 'üçte iki']],
      ['Saatler ve dakikalar arasına nokta konur.', ['Tören 09.30\u2019da başladı.']]
    ] },
  { ad: 'Noktalama işaretleri', simge: '✒️',
    ozet: 'Her işaretin görevi ayrıdır; kendinden önceki kelimeye bitişik yazılır.',
    m: [
      ['Nokta (.): Tamamlanmış cümlenin sonuna konur.', ['Yağmur yağıyor.', 'Dr. Ayşe Hanım geldi.', '29.10.1923']],
      ['Virgül (,): Sıralı öğeleri ayırır, seslenmelerden sonra konur.', ['Kalem, defter ve silgi aldım.', 'Ali, buraya gel.']],
      ['Soru işareti (?): Soru cümlesinin sonuna konur.', ['Nereye gidiyorsun?', 'Kim geldi?']],
      ['Ünlem (!): Sevinç, korku, şaşkınlık bildiren cümlelerin sonuna konur.', ['Ne güzel bir gün!', 'Aman dikkat et!']],
      ['İki nokta (:): Açıklama ya da örnek sıralamadan önce konur.', ['Çantamda şunlar var: kitap, defter, kalem.']],
      ['Noktalı virgül (;): Virgülle ayrılmış öbekleri birbirinden ayırır.', ['Kırmızı, mavi; büyük, küçük toplar vardı.']],
      ['Tırnak (" "): Başkasının sözü aynen aktarılırken kullanılır.', ['Öğretmen, "Kitaplarınızı açın." dedi.']],
      ['Kısa çizgi (-): Satır sonunda kelimeyi böler, ekleri gösterir.', ['-lar, -ler ekleri', 'ya-zı-yo-rum']],
      ['Üç nokta (...): Söz tamamlanmamışsa konur.', ['Bir varmış, bir yokmuş...']],
      ['Yay ayraç ( ): Ek bilgi verirken kullanılır.', ['Atatürk (1881-1938) Selanik\u2019te doğdu.']]
    ] },
  { ad: 'Düzeltme işareti ( ^ )', simge: '🎩',
    ozet: 'Okunuşu uzatmak ya da anlamı ayırmak için kullanılır.',
    m: [
      ['Anlam karışmasın diye kullanılır.', ['âlem (dünya) - alem (bayrak)', 'hâlâ (henüz) - hala (babanın kız kardeşi)', 'âdet (gelenek) - adet (sayı)']],
      ['k, g, l seslerinin ince okunduğu yerlerde kullanılır.', ['kâğıt', 'rüzgâr', 'dükkân', 'mahkûm', 'lâzım yerine lazım yazılır']],
      ['Günlük yazımda çoğu kelimede kullanılmaz.', ['kitap', 'insan', 'millet']]
    ] },
  { ad: 'Satır sonunda kelime bölme', simge: '📏',
    ozet: 'Kelime hecelerinden bölünür, satır sonuna kısa çizgi konur.',
    m: [
      ['Bölme her zaman hecenin bittiği yerde yapılır.', ['öğ-ret-men', 'ar-ka-daş', 'ki-tap-lık']],
      ['Tek harf satır sonunda ya da başında bırakılmaz.', ['Yanlış: a-raba · Doğru: ara-ba']],
      ['Kesme işareti satır sonuna gelirse çizgi kullanılmaz.', ['Ankara\u2019- yerine satır Ankara\u2019ya biçiminde devam eder.']]
    ] },
  { ad: 'Ünsüz yumuşaması ve sertleşmesi', simge: '🔉',
    ozet: 'p, ç, t, k sesleri ünlüyle başlayan ek alınca b, c, d, ğ olur; sert ünsüzden sonra ek sertleşir.',
    m: [
      ['Yumuşama: p→b, ç→c, t→d, k→ğ', ['kitap → kitabı', 'ağaç → ağacı', 'kanat → kanadı', 'çocuk → çocuğu']],
      ['Tek heceli bazı kelimelerde yumuşama olmaz.', ['top → topu', 'saç → saçı', 'at → atı', 'ek → eki']],
      ['Sertleşme: f, s, t, k, ç, ş, h, p seslerinden sonra ek sert başlar.', ['kitap-ta', 'aş-çı', 'çiçek-ten', 'simit-çi']]
    ] },
  { ad: 'Ünlü düşmesi ve türemesi', simge: '🫧',
    ozet: 'Bazı kelimeler ek alınca içindeki ünlüyü düşürür.',
    m: [
      ['İkinci hecesinde dar ünlü bulunan kelimeler ek alınca ünlüyü düşürür.', ['burun → burnu', 'ağız → ağzı', 'omuz → omzu', 'şehir → şehri']],
      ['Bazı birleşik kelimelerde ünlü düşer.', ['kahve + altı → kahvaltı', 'cuma + ertesi → cumartesi', 'ne + asıl → nasıl']],
      ['"ile, ise, idi" kelimeleri bitişik yazılınca değişir.', ['araba ile → arabayla', 'güzel ise → güzelse', 'hazır idi → hazırdı']]
    ] },
  { ad: 'Kısaltmalar', simge: '🏷️',
    ozet: 'Kısaltmalar nokta ile ya da büyük harflerle yazılır.',
    m: [
      ['Kurum kısaltmaları büyük harfle ve noktasız yazılır.', ['TBMM', 'TDK', 'MEB', 'TRT']],
      ['Ölçü birimleri noktasız yazılır.', ['cm', 'kg', 'm', 'lt', 'km']],
      ['Kelime kısaltmalarında nokta kullanılır.', ['Dr. (doktor)', 'Prof. (profesör)', 'sf. (sayfa)', 'vb. (ve benzeri)']],
      ['Kısaltmaya gelen ek, okunuşa göre seçilir ve kesmeyle ayrılır.', ['TDK\u2019nin', 'MEB\u2019e', 'km\u2019yi']]
    ] }
];

/* ---- sık karıştırılan yazımlar (soldaki yanlış, sağdaki doğru) ---- */
const SZ_KARISIK = [
  ['yanlız', 'yalnız'], ['yalnış', 'yanlış'], ['herkez', 'herkes'], ['hiçbirşey', 'hiçbir şey'], ['birşey', 'bir şey'],
  ['heryer', 'her yer'], ['hergün', 'her gün'], ['biraz önce', 'birazönce yazılmaz, biraz önce doğrudur'],
  ['süpriz', 'sürpriz'], ['orjinal', 'orijinal'], ['şöför', 'şoför'], ['direk', 'direkt (doğrudan anlamında)'],
  ['yada', 'ya da'], ['veyahutta', 'veyahut'], ['acaip', 'acayip'], ['yanlız başına', 'yalnız başına'],
  ['eşofman', 'eşofman (eşortman değil)'], ['kiprik', 'kirpik'], ['makina', 'makine'], ['pantalon', 'pantolon'],
  ['klavuz', 'kılavuz'], ['mahçup', 'mahcup'], ['meyva', 'meyve'], ['kibrit', 'kibrit (kibirit değil)'],
  ['sarmısak', 'sarımsak'], ['kompleks', 'kompleks (komplex değil)'], ['egzoz', 'egzoz (eksoz değil)'],
  ['tabi', 'tabii (elbette anlamında)'], ['herkez biliyor', 'herkes biliyor'], ['bir kaç', 'birkaç'],
  ['bir çok', 'birçok'], ['her hangi', 'herhangi'], ['hiç bir', 'hiçbir'], ['bir az', 'biraz'],
  ['ayrıyeten', 'ayrıca'], ['dinazor', 'dinozor'], ['antreman', 'antrenman'], ['ambülans', 'ambulans'],
  ['laboratuar', 'laboratuvar'], ['mütevazi', 'mütevazı (alçakgönüllü anlamında)'], ['zerzevat', 'zerzevat (sebze)'],
  ['yalnışlık', 'yanlışlık'], ['kahvaltı', 'kahvaltı (kahve altı değil)'], ['traş', 'tıraş'], ['kirpi', 'kirpi'],
  ['inşaallah', 'inşallah'], ['maşallah', 'maşallah'], ['sağol', 'sağ ol'], ['hoşgeldin', 'hoş geldin'],
  ['güle güle', 'güle güle'], ['teşekkür ederim', 'teşekkür ederim (teşekür değil)'], ['rastgele', 'rastgele'],
  ['yüzyıl', 'yüzyıl (çağ anlamında bitişik)'], ['bir gün', 'bir gün'], ['öğleden sonra', 'öğleden sonra'],
  ['aşağı yukarı', 'aşağı yukarı'], ['peşpeşe', 'peş peşe'], ['arasıra', 'ara sıra'], ['herneyse', 'her neyse'],
  ['bugün', 'bugün (bitişik)'], ['bu gün akşam', 'bugün akşam'], ['bu sabah', 'bu sabah (ayrı)'],
  ['zaten', 'zaten (zati değil)'], ['nasip', 'nasip'], ['müsade', 'müsaade'], ['mütiş', 'müthiş'],
  ['yanlız kaldım', 'yalnız kaldım'], ['alakalı', 'alakalı (alakadar)'], ['halbuki', 'hâlbuki / halbuki'],
  ['herşey', 'her şey'], ['bir arada', 'bir arada'], ['kaç tane', 'kaç tane (ayrı)'], ['bu kadar', 'bu kadar'],
  ['o kadar', 'o kadar'], ['ne kadar', 'ne kadar'], ['hiç olmazsa', 'hiç olmazsa'], ['her zaman', 'her zaman'],
  ['bazan', 'bazen'], ['bir denbire', 'birdenbire'], ['bir likte', 'birlikte'], ['ilk önce', 'ilk önce'],
  ['öncelikle', 'öncelikle'], ['şuan', 'şu an'], ['şuanda', 'şu anda'], ['buda', 'bu da'], ['oda geldi', 'o da geldi'],
  ['bende geldim', 'ben de geldim'], ['sende gel', 'sen de gel'], ['ondan sonra', 'ondan sonra'],
  ['kaç yaşındasın', 'kaç yaşındasın'], ['naber', 'ne haber'], ['nolur', 'ne olur'], ['nasılsın', 'nasılsın'],
  ['yapıcam', 'yapacağım'], ['gelicem', 'geleceğim'], ['gidicez', 'gideceğiz'], ['bakıcam', 'bakacağım'],
  ['diycem', 'diyeceğim'], ['gelcek', 'gelecek'], ['olmicak', 'olmayacak'], ['biliyomusun', 'biliyor musun'],
  ['yapmıcam', 'yapmayacağım'], ['napıyorsun', 'ne yapıyorsun'], ['böle', 'böyle'], ['şöle', 'şöyle'],
  ['ögretmen', 'öğretmen'], ['ögrenci', 'öğrenci'], ['agaç', 'ağaç'], ['çigdem', 'çiğdem'],
  ['dahi', 'dahi (bile anlamında ayrı: "o dahi geldi")'], ['ikibin', 'iki bin'], ['onbeş', 'on beş'],
  ['yirmibir', 'yirmi bir'], ['saat üçte', 'saat üçte'], ['türkçe', 'Türkçe (büyük harfle)'],
  ['ankaraya', 'Ankara\u2019ya'], ['ahmetin', 'Ahmet\u2019in'], ['atatürkün', 'Atatürk\u2019ün'],
  ['29 ekim', '29 Ekim'], ['23 nisan', '23 Nisan'], ['pazartesi günü', 'pazartesi günü'],
  ['tv de', 'TV\u2019de'], ['kitapta ki', 'kitaptaki'], ['masada ki', 'masadaki'], ['benim ki', 'benimki'],
  ['gelmedimi', 'gelmedi mi'], ['okudunmu', 'okudun mu'], ['güzelmi', 'güzel mi'], ['varmı', 'var mı']
];

/* ---- arama motoru ---- */
const SzAra = {
  /* dönüş: {tam:[i], bas:[i], ic:[i]} dizin numaraları */
  bul: function (bk, q, sinir) {
    const v = SzVeri.bolum(bk), d = v.dizi, n = sinir || 60, s = szSade(q);
    const tam = [], bas = [], ic = [];
    if (!s) return { tam: tam, bas: bas, ic: ic };
    for (let i = 0; i < d.length; i++) {
      const w = szSade(d[i]);
      if (w === s) tam.push(i);
      else if (w.indexOf(s) === 0) { if (bas.length < n) bas.push(i); }
      else if (w.indexOf(s) > 0) { if (ic.length < n) ic.push(i); }
    }
    if (!tam.length && !bas.length) {
      const kok = szKokler(s);
      for (let j = 1; j < kok.length && !tam.length; j++) {
        for (let i = 0; i < d.length; i++) if (szSade(d[i]) === kok[j]) { tam.push(i); break; }
      }
    }
    return { tam: tam, bas: bas, ic: ic };
  },
  harfle: function (bk, h, sinir) {
    const d = SzVeri.bolum(bk).dizi, out = [];
    for (let i = 0; i < d.length && out.length < (sinir || 400); i++) if (szHarf(d[i]) === h) out.push(i);
    return out;
  },
  rastgele: function (bk) { const n = SzVeri.sayi(bk); return n ? Math.floor(Math.random() * n) : -1; },
  gunun: function (bk) {
    const n = SzVeri.sayi(bk); if (!n) return -1;
    const g = new Date(), t = g.getFullYear() * 1000 + (g.getMonth() + 1) * 50 + g.getDate();
    let h = t * 2654435761 % 4294967296; h = (h ^ (h >>> 13)) >>> 0;
    return h % n;
  }
};

/* ---- kaydedilen kelimeler ---- */
const SzYildiz = {
  hepsi: function (bk) { const k = Kayit.al(); return ((k.sz || {})[bk] || []).slice(); },
  var: function (bk, w) { return this.hepsi(bk).indexOf(w) >= 0; },
  degis: function (bk, w) {
    const k = Kayit.al(); k.sz = k.sz || {}; const l = k.sz[bk] || [];
    const i = l.indexOf(w);
    if (i >= 0) l.splice(i, 1); else { l.push(w); if (l.length > 120) l.shift(); }
    k.sz[bk] = l; Kayit.yaz(k); return i < 0;
  }
};

/* ---- ekran ---- */
const Sz = {
  bk: 'szt', q: '', secili: -1, kartI: -1, gorunum: 'liste', harf: '', kurulu: false, uyari: false,
  bolum: function () { for (let i = 0; i < SZ_BOLUM.length; i++) if (SZ_BOLUM[i].k === this.bk) return SZ_BOLUM[i]; return SZ_BOLUM[0]; },
  acikBolumler: function () { const a = Ayar.sozluk(); return SZ_BOLUM.filter(function (b) { return a[b.k] !== false; }); },
  ac: function (k) {
    const acik = this.acikBolumler();
    if (!acik.length) return;
    this.bk = k && acik.filter(function (b) { return b.k === k; }).length ? k : acik[0].k;
    this.q = ''; this.secili = -1; this.harf = ''; this.gorunum = 'liste';
    this.kur(); goster('sozluk'); this.ciz(); this.selamla();
    Sure.ders = 'sozluk';
  },
  selamla: function () {
    const b = this.bolum(), kar = Ayar.kar(b.k), ad = Oturum.ad();
    Ses.soyle('Merhaba' + (ad ? ' ' + ad : '') + '! Ben ' + krBul(kar).ad + '. ' + b.soz, null, kar);
  },
  kapat: function () { Ses.sus(); Sure.ders = ''; anaCiz(); goster('ana'); },
  kur: function () {
    if (this.kurulu) return; this.kurulu = true; const self = this;
    $('#sz-geri').addEventListener('click', function () { self.kapat(); });
    $('#sz-arama').addEventListener('input', function () { self.q = this.value; self.secili = -1; self.harf = ''; self.gorunum = 'liste'; self.sonucCiz(); });
    $('#sz-arama').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
    $('#v-sozluk').addEventListener('click', function (e) {
      const t = e.target.closest('[data-sz-bolum]'); if (t) { self.bolumDegis(t.dataset.szBolum); return; }
      const w = e.target.closest('[data-sz-kelime]'); if (w) { self.sec(+w.dataset.szKelime); return; }
      const h = e.target.closest('[data-sz-harf]'); if (h) { self.harf = h.dataset.szHarf; self.q = ''; $('#sz-arama').value = ''; self.secili = -1; self.gorunum = 'liste'; self.sonucCiz(); return; }
      const i = e.target.closest('[data-sz-is]'); if (i) { self.is(i.dataset.szIs, i.dataset.szV || ''); return; }
      const k = e.target.closest('[data-sz-kural]'); if (k) { self.kural = self.kural === +k.dataset.szKural ? -1 : +k.dataset.szKural; self.sonucCiz(); return; }
    });
  },
  bolumDegis: function (k) {
    if (k === this.bk) return;
    Ses.sus(); this.bk = k; this.q = ''; this.secili = -1; this.harf = ''; this.gorunum = 'liste'; this.kural = -1;
    $('#sz-arama').value = ''; this.ciz(); this.selamla();
  },
  is: function (a, v) {
    const b = this.bolum();
    if (a === 'rastgele') { this.secili = SzAra.rastgele(this.bk); this.gorunum = 'liste'; this.q = ''; $('#sz-arama').value = ''; this.sonucCiz(); this.oku(); }
    else if (a === 'gunun') { this.secili = SzAra.gunun(this.bk); this.gorunum = 'liste'; this.q = ''; $('#sz-arama').value = ''; this.sonucCiz(); this.oku(); }
    else if (a === 'yildizlar') { this.gorunum = this.gorunum === 'yildiz' ? 'liste' : 'yildiz'; this.secili = -1; this.sonucCiz(); }
    else if (a === 'kurallar') { this.gorunum = this.gorunum === 'kural' ? 'liste' : 'kural'; this.secili = -1; this.kural = -1; this.sonucCiz(); }
    else if (a === 'karisik') { this.gorunum = this.gorunum === 'karisik' ? 'liste' : 'karisik'; this.secili = -1; this.sonucCiz(); }
    else if (a === 'temizle') { this.q = ''; this.harf = ''; this.secili = -1; this.gorunum = 'liste'; $('#sz-arama').value = ''; $('#sz-arama').focus(); this.sonucCiz(); }
    else if (a === 'dinle') this.oku();
    else if (a === 'dinle-en') this.okuEn(v);
    else if (a === 'dinle-tr') { Ses.sus(); Ses.soyle(v, null, Ayar.kar(this.bk)); }
    else if (a === 'yildiz') {
      const w = this.kelime(); if (!w) return;
      const eklendi = SzYildiz.degis(this.bk, w);
      OyunSes.kisa('yildiz', eklendi ? [[660, 0.08, 0.16], [880, 0.1, 0.16]] : [[440, 0.08, 0.12]]);
      this.sonucCiz();
    }
    else if (a === 'ara') { this.q = v; $('#sz-arama').value = v; this.harf = ''; this.gorunum = 'liste'; this.secili = -1; this.sonucCiz(); }
  },
  kelime: function () { const v = SzVeri.bolum(this.bk), i = this.kartI >= 0 ? this.kartI : this.secili; return i >= 0 ? v.dizi[i] : ''; },
  sec: function (i) { this.secili = i; this.gorunum = 'liste'; this.sonucCiz(); this.oku(); const el = $('#sz-sonuc'); if (el) el.scrollIntoView({ block: 'nearest' }); },
  /* seçili maddeyi karakterin sesiyle oku */
  oku: function () {
    const w = this.kelime(); if (!w) return;
    const i = this.kartI >= 0 ? this.kartI : this.secili, v = SzVeri.bolum(this.bk), t = v.t[i] || [], kar = Ayar.kar(this.bk);
    Ses.sus();
    if (this.bk === 'szet') { this.okuEn(w); return; }
    let m = w + '. ';
    for (let i = 0; i < Math.min(3, t.length); i++) {
      const a = t[i];
      if (this.bk === 'szte') m += a[0] + '. ';
      else m += (t.length > 1 ? (i + 1) + '. ' : '') + (a[0] ? a[0] + '. ' : '') + a[1] + '. ';
    }
    Ses.soyle(m, null, kar);
  },
  okuEn: function (w) {
    Ses.sus();
    const self = this;
    if (!Ses.dilVar('en', w)) {
      if (!this.uyari) { this.uyari = true; const n = $('#sz-not'); if (n) { n.hidden = false; n.textContent = 'Bu tablette İngilizce ses yüklü değil. Ayarlar > Diller bölümünden İngilizce sesi yüklersen İngilizce kelimeleri de okuyabilirim.'; } }
      const v = SzVeri.bolum(this.bk), t = (v.t[this.kartI >= 0 ? this.kartI : this.secili] || [])[0];
      if (t) Ses.soyle(this.bk === 'szet' ? t[1] : w, null, Ayar.kar(this.bk));
      return;
    }
    Ses.soyleDil(w, 'en', function () {
      const v = SzVeri.bolum(self.bk), t = v.t[self.kartI >= 0 ? self.kartI : self.secili] || [];
      if (!t.length) return;
      const m = self.bk === 'szet' ? t.slice(0, 3).map(function (a) { return (a[0] ? a[0] + ': ' : '') + a[1]; }).join('. ') : w;
      setTimeout(function () { Ses.soyle(m, null, Ayar.kar(self.bk)); }, 250);
    });
  }
};

/* ---- çizim ---- */
Sz.ciz = function () {
  const b = this.bolum(), kar = Ayar.kar(b.k), acik = this.acikBolumler();
  const v = $('#v-sozluk');
  v.style.setProperty('--sz1', b.r1); v.style.setProperty('--sz2', b.r2);
  $('#sz-baslik').textContent = b.ad;
  $('#sz-simge').textContent = b.simge;
  $('#sz-karakter').innerHTML = krCiz(kar);
  $('#sz-balon').innerHTML = '<small>' + krBul(kar).ad + '</small>' + esc(b.soz);
  $('#sz-sekme').innerHTML = acik.map(function (x) {
    return '<button type="button" data-sz-bolum="' + x.k + '" aria-pressed="' + (x.k === b.k) + '"><span>' + x.simge + '</span>' + x.kisa + '</button>';
  }).join('');
  $('#sz-arama').placeholder = b.yer;
  $('#sz-sayi').textContent = SzVeri.sayi(b.k).toLocaleString('tr') + ' madde';
  const dugme = [['rastgele', '🎲 Rastgele'], ['gunun', '📅 Günün kelimesi'], ['yildizlar', '⭐ Kaydettiklerim']];
  if (b.k === 'szi') { dugme.push(['kurallar', '📐 Yazım kuralları']); dugme.push(['karisik', '⚠️ Sık karıştırılanlar']); }
  $('#sz-hizli').innerHTML = dugme.map(function (d) { return '<button type="button" class="btn kucuk" data-sz-is="' + d[0] + '">' + d[1] + '</button>'; }).join('');
  $('#sz-alfabe').innerHTML = (b.k === 'szet' ? 'abcdefghijklmnopqrstuvwxyz' : SZ_ALFABE).split('').map(function (h) {
    return '<button type="button" data-sz-harf="' + h + '" aria-pressed="' + (h === Sz.harf) + '">' + szBuyuk(h) + '</button>';
  }).join('');
  const n = $('#sz-not'); if (n) { n.hidden = true; n.textContent = ''; }
  this.sonucCiz();
};
/* bir maddenin kartı */
/* sözlük kartındaki görsel: önce Fluent 3D, sonra sade ikon, sonra kelime kartı fotoğrafı */
function szGorsel(kelime, boy) {
  const w = String(kelime || '').toLocaleLowerCase('en');
  if (!w) return '';
  if (typeof kk4Var === 'function' && kk4Var(w)) return '<div class="sz-gorsel">' + kk4Ciz(w, boy || 132) + '</div>';
  if (typeof kk3Var === 'function' && kk3Var(w)) return '<div class="sz-gorsel">' + kk3Ciz(w, boy || 132) + '</div>';
  if (typeof kkSahneVar === 'function' && kkSahneVar(w)) return '<div class="sz-gorsel">' + kkSahne(w, boy || 132) + '</div>';
  if (typeof kkVar === 'function' && kkVar(w)) return '<div class="sz-gorsel">' + kkCiz(w, boy || 132) + '</div>';
  return '';
}
Sz.kartCiz = function (i) {
  const b = this.bolum(), v = SzVeri.bolum(b.k), w = v.dizi[i], t = v.t[i] || [];
  if (!w) return '';
  this.kartI = i;
  const yildiz = SzYildiz.var(b.k, w);
  let h = '<div class="sz-kart"><div class="sz-ust"><h3>' + esc(szBuyuk(w[0]) + w.slice(1)) + '</h3>' +
    '<div class="sz-dugmeler"><button type="button" class="btn kucuk" data-sz-is="dinle">🔊 Dinle</button>' +
    '<button type="button" class="btn kucuk" data-sz-is="yildiz" aria-pressed="' + yildiz + '">' + (yildiz ? '⭐ Kaydedildi' : '☆ Kaydet') + '</button></div></div>';
  if (b.k === 'szt' || b.k === 'szi') {
    const hc = szHece(w);
    if (hc.length > 1) h += '<p class="sz-hece">Heceleri: <b>' + hc.join(' - ') + '</b> (' + hc.length + ' hece)</p>';
  }
  if (b.k === 'szet') {
    h += szGorsel(w);
    h += '<ol class="sz-anlam">' + t.map(function (a) {
      return '<li><span class="sz-tur">' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b>' + (a[2] ? '<span class="sz-ing">' + esc(a[2]) + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  } else if (b.k === 'szte') {
    for (let gi = 0; gi < t.length; gi++) { const g = szGorsel(t[gi][0]); if (g) { h += g; break; } }
    h += '<ol class="sz-anlam">' + t.map(function (a) {
      return '<li><b>' + esc(a[0]) + '</b><span class="sz-tur">' + esc(a[1]) + '</span>' + (a[2] ? '<span class="sz-ing">' + esc(a[2]) + '</span>' : '') +
        '<button type="button" class="btn minik" data-sz-is="dinle-en" data-sz-v="' + esc(a[0]) + '">🔊</button></li>';
    }).join('') + '</ol>';
  } else {
    h += szGorsel(w);
    h += '<ol class="sz-anlam">' + t.map(function (a) {
      return '<li>' + (a[0] ? '<span class="sz-tur">' + esc(a[0]) + '</span>' : '') + esc(a[1]) +
        (a[2] ? '<i class="sz-ornek">' + esc(a[2]) + '</i>' : '') +
        (a[3] ? '<span class="sz-es">Eş anlamlı: ' + a[3].split(',').map(function (x) { return '<button type="button" class="sz-cip" data-sz-is="ara" data-sz-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  return h + '</div>';
};
Sz.listeCiz = function (dizin, baslik) {
  const v = SzVeri.bolum(this.bk);
  if (!dizin.length) return '';
  return '<div class="sz-liste-kutu">' + (baslik ? '<h4>' + esc(baslik) + '</h4>' : '') + '<div class="sz-liste">' +
    dizin.map(function (i) { const w = v.dizi[i]; return '<button type="button" class="sz-oge" data-sz-kelime="' + i + '">' + esc(szBuyuk(w[0]) + w.slice(1)) + '</button>'; }).join('') + '</div></div>';
};
Sz.sonucCiz = function () {
  const b = this.bolum(), v = SzVeri.bolum(b.k), el = $('#sz-sonuc');
  this.kartI = -1;
  let h = '';
  if (this.gorunum === 'kural') {
    h = '<div class="sz-kural-liste">' + SZ_KURAL.map(function (k, i) {
      const acik = Sz.kural === i;
      return '<div class="sz-kural' + (acik ? ' acik' : '') + '"><button type="button" class="sz-kural-bas" data-sz-kural="' + i + '" aria-expanded="' + acik + '"><span>' + k.simge + '</span><b>' + esc(k.ad) + '</b><i>' + esc(k.ozet) + '</i></button>' +
        (acik ? '<div class="sz-kural-ic">' + k.m.map(function (m) {
          return '<div class="sz-madde"><p>' + esc(m[0]) + '<button type="button" class="btn minik" data-sz-is="dinle-tr" data-sz-v="' + esc(m[0]) + '">🔊</button></p><ul>' +
            m[1].map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>';
        }).join('') + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  } else if (this.gorunum === 'karisik') {
    h = '<div class="sz-kart"><h3>Sık karıştırılan yazımlar</h3><p class="small">Soldaki yanlış, sağdaki doğru yazılıştır.</p><div class="sz-karisik">' +
      SZ_KARISIK.map(function (p) { return '<div class="sz-cift"><s>' + esc(p[0]) + '</s><b>' + esc(p[1]) + '</b></div>'; }).join('') + '</div></div>';
  } else if (this.gorunum === 'yildiz') {
    const l = SzYildiz.hepsi(b.k), dz = [];
    for (let i = 0; i < v.dizi.length; i++) if (l.indexOf(v.dizi[i]) >= 0) dz.push(i);
    h = dz.length ? this.listeCiz(dz, 'Kaydettiğin kelimeler (' + dz.length + ')')
      : '<div class="sz-bos"><b>Henüz kelime kaydetmedin.</b><span>Bir kelimeyi açıp "☆ Kaydet" düğmesine basarsan burada toplanır.</span></div>';
  } else if (this.secili >= 0) {
    h = this.kartCiz(this.secili);
  } else if (this.q) {
    const s = szSade(this.q), r = SzAra.bul(b.k, this.q);
    let yanlisBulundu = false;
    if (b.k === 'szi') {
      const dogruMu = v.dizi.indexOf(s) >= 0 || r.tam.length;
      const duzelt = (v.yh || {})[s];
      if (duzelt) { yanlisBulundu = true; h += '<div class="sz-sonuc-kutu yanlis"><b>✗ "' + esc(this.q) + '" yanlış yazılmış.</b><p>Doğrusu: <button type="button" class="sz-cip buyuk" data-sz-is="ara" data-sz-v="' + esc(duzelt) + '">' + esc(duzelt) + '</button></p></div>'; }
      else if (dogruMu) {
        const hc = szHece(s);
        h += '<div class="sz-sonuc-kutu dogru"><b>✓ "' + esc(s) + '" doğru yazılmıştır.</b>' + (hc.length > 1 ? '<p>Heceleri: <b>' + hc.join(' - ') + '</b></p>' : '') +
          '<p><button type="button" class="btn kucuk" data-sz-is="dinle-tr" data-sz-v="' + esc(s) + '">🔊 Dinle</button></p></div>';
      } else h += '<div class="sz-sonuc-kutu bilinmiyor"><b>"' + esc(this.q) + '" kılavuzda bulunamadı.</b><p>Yazımı denetlemek için kelimenin kökünü aramayı dene. Aşağıdaki benzer kelimelere de bakabilirsin.</p></div>';
    }
    if (r.tam.length) h += this.kartCiz(r.tam[0]);
    if (r.bas.length) h += this.listeCiz(r.bas.filter(function (i) { return r.tam.indexOf(i) < 0; }), 'Böyle başlayanlar');
    if (r.ic.length) h += this.listeCiz(r.ic, 'İçinde geçenler');
    if (!r.tam.length && !r.bas.length && !r.ic.length && !yanlisBulundu) h += '<div class="sz-bos"><b>Sonuç bulunamadı.</b><span>Yazımı denetleyip yeniden dene ya da aşağıdaki harflerden birine dokun.</span></div>';
  } else if (this.harf) {
    h = this.listeCiz(SzAra.harfle(b.k, this.harf), szBuyuk(this.harf) + ' harfiyle başlayanlar');
  } else {
    const g = SzAra.gunun(b.k);
    h = '<div class="sz-tanitim"><b>' + b.simge + ' ' + esc(b.ad) + '</b><span>' + SzVeri.sayi(b.k).toLocaleString('tr') + ' madde. Aramak için yukarıya yaz ya da bir harfe dokun.</span></div>';
    if (g >= 0) h += '<h4 class="sz-gunun">📅 Günün kelimesi</h4>' + this.kartCiz(g);
  }
  el.innerHTML = h;
};
/* ana ekrandaki sözlük kartı */
function sozlukKartCiz() {
  const el = $('#a-sozluk'), acik = Sz.acikBolumler();
  if (!acik.length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = '<div class="card sozluk-kose"><h2 style="font-size:22px">' + (ikonCiz('bas_sozluk', 30) || e3d('\u{1F4DA}', 30)) + ' Sözlükler</h2><p class="small">Kelimenin anlamına bak, doğru yazılışını öğren, İngilizcesini dinle.</p><div class="sozluk-izgara">' +
    acik.map(function (b) {
      return '<button class="sozluk-karo" data-sozluk="' + b.k + '" style="--s1:' + b.r1 + ';--s2:' + b.r2 + '"><span class="sz-karo-simge">' + (ikonCiz('sz_' + b.k, 50) || e3d(b.simge, 50)) + '</span><b>' + b.ad + '</b><span>' + SzVeri.sayi(b.k).toLocaleString('tr') + ' madde</span></button>';
    }).join('') + '</div></div>';
}
