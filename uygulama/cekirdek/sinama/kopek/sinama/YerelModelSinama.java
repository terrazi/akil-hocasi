package kopek.sinama;

import java.io.IOException;
import java.util.Random;
import java.util.concurrent.atomic.AtomicInteger;
import kopek.sohbet.YerelModel;

/**
 * Yerel yapay zekâ modeli katmanının gerçek kitaplıkla sınaması (telefondakiyle aynı Java ve C++ kodu, bilgisayar için derlenmiş).
 * Kullanım: java -Djava.library.path=<libkopekllama.so klasörü> … YerelModelSinama <rastgele küçük model.gguf> [yinelemeli küçük model.gguf | -] [gerçek küçük model.gguf]
 * Küçük model anlamlı metin yazmaz; burada sınanan yükleme, istem kurma, üretim, bellek yönetimi, durdurma ve boşaltmadır.
 */
public final class YerelModelSinama {
  static int adet = 0, hata = 0;

  static void bekle(boolean kosul, String ne) {
    adet++;
    if (!kosul) {
      hata++;
      System.out.println("HATA: " + ne);
    } else {
      System.out.println("  tamam: " + ne);
    }
  }

  static String kisa(String x) {
    String y = String.valueOf(x).replace('\n', ' ');
    return y.length() > 70 ? y.substring(0, 70) + "…" : y;
  }

  /** Görüntülü soru; hata olursa "!" ile başlayan neden döner. */
  static String gor(YerelModel m, String sistem, String soru, byte[] goruntu, int sozcuk, kopek.sohbet.Model.Akis akis) {
    try {
      return m.uretGorsel(sistem, soru, goruntu, sozcuk, akis);
    } catch (IOException e) {
      return "!" + e.getMessage();
    }
  }

  /** Düz renkli zemin üstünde ortada dolu daire: görüntünün modele gerçekten ulaştığını görmek için (JPEG baytları). */
  public static byte[] daireResmi(int genislik, int yukseklik, int zemin, int daire) throws IOException {
    java.awt.image.BufferedImage r = new java.awt.image.BufferedImage(genislik, yukseklik, java.awt.image.BufferedImage.TYPE_INT_RGB);
    double cx = genislik / 2.0, cy = yukseklik / 2.0, yari = Math.min(genislik, yukseklik) * 0.33;
    for (int y = 0; y < yukseklik; y++) {
      for (int x = 0; x < genislik; x++) r.setRGB(x, y, Math.hypot(x - cx, y - cy) <= yari ? daire : zemin);
    }
    java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
    if (!javax.imageio.ImageIO.write(r, "jpg", b)) throw new IOException("JPEG yazılamadı");
    return b.toByteArray();
  }

  /** Görebilen küçük gerçek bir modelle görme yolunun uçtan uca denetimi (model ve görsel dosyası verilirse). */
  static void gormeSina(String modelYolu, String gorselYolu, String goruntuYolu) throws Exception {
    final YerelModel v = new YerelModel();
    int cekirdek = Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors()));
    String h = v.yukle(modelYolu, 4096, cekirdek);
    bekle(h == null, "görebilen küçük model yüklendi: " + v.bilgi() + (h == null ? "" : " — " + h));
    if (h != null) return;
    v.sicaklik = 0;
    final String sistem = "You are a helpful assistant.", metinSoru = "Say hello in one short sentence.", renkSoru = "What color is the circle? Answer with one word.";
    String once = dene(v, sistem, metinSoru, 12);
    long t0 = System.currentTimeMillis();
    h = v.gorselYukle(gorselYolu, cekirdek, 0);
    bekle(h == null && v.gorur(), "görsel bölüm yüklendi (" + (System.currentTimeMillis() - t0) + " ms)" + (h == null ? "" : " — " + h));
    if (h != null) {
      v.bosalt();
      return;
    }
    byte[] kirmizi = daireResmi(384, 288, 0xFFFFFF, 0xE00000), mavi = daireResmi(384, 288, 0xFFFFFF, 0x0000E0);
    final java.util.List<String> akan = new java.util.ArrayList<>();
    t0 = System.currentTimeMillis();
    String c1 = gor(v, sistem, renkSoru, kirmizi, 8, akan::add);
    long sure = System.currentTimeMillis() - t0;
    int parca = v.sonGorselParca();
    String c2 = gor(v, sistem, renkSoru, kirmizi, 8, null);
    String c3 = gor(v, sistem, renkSoru, mavi, 8, null);
    System.out.println("  kırmızı daire: [" + c1 + "] · mavi daire: [" + c3 + "] · görüntü " + parca + " parça · " + sure + " ms");
    bekle(!c1.startsWith("!") && !c1.isEmpty() && parca > 0, "görüntülü soruya cevap geldi");
    bekle(c1.equals(c2), "aynı görüntü ve soru: aynı cevap");
    bekle(!c3.startsWith("!"), "başka görüntüye de cevap geldi");
    System.out.println("  başka görüntüye başka cevap: " + (!c1.equals(c3) ? "evet" : "HAYIR (küçük model; bilgi için — asıl denetim gerçek modelle yapılır)"));
    System.out.println("  renkler " + (c1.toLowerCase(java.util.Locale.ROOT).contains("red") && c3.toLowerCase(java.util.Locale.ROOT).contains("blue") ? "doğru" : "YANLIŞ (küçük model; bilgi için)"));
    bekle(!akan.isEmpty() && akan.get(akan.size() - 1).equals(c1), "görüntülü cevap da akışla geliyor (" + akan.size() + " kez)");
    bekle(dene(v, sistem, metinSoru, 12).equals(once), "görüntülü sorulardan sonra metin sorusu eskisiyle aynı cevabı veriyor (bellekler karışmıyor)");
    if (goruntuYolu != null && new java.io.File(goruntuYolu).length() > 1000) {
      byte[] foto = java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(goruntuYolu));
      t0 = System.currentTimeMillis();
      String c4 = gor(v, sistem, "What is the name of the newspaper?", foto, 16, null);
      System.out.println("  gazete fotoğrafı: [" + kisa(c4) + "] · görüntü " + v.sonGorselParca() + " parça · " + (System.currentTimeMillis() - t0) + " ms");
      bekle(!c4.startsWith("!") && !c4.isEmpty(), "gerçek fotoğraf (JPEG dosyası) da işleniyor");
    }
    String bozuk = gor(v, sistem, renkSoru, new byte[300], 8, null);
    bekle(bozuk.startsWith("!") && bozuk.contains("çözülemedi"), "bozuk görüntü: çökmeden hata (" + kisa(bozuk) + ")");
    String bos;
    try {
      v.uretGorsel(sistem, renkSoru, new byte[0], 8, null);
      bos = "hata vermedi";
    } catch (IOException e) {
      bos = e.getMessage();
    }
    bekle(bos.contains("görüntü yok"), "boş görüntü: hata");
    String kesilen = gor(v, sistem, "Describe this image in great detail.", kirmizi, 200, t -> v.durdur());
    System.out.println("  görüntülü üretimi dinleyiciden durdurma: [" + kisa(kesilen) + "]" + (kesilen.equals("!durduruldu") ? "" : " (model hemen bitirdiyse durdurulacak şey kalmaz)"));
    bekle(gor(v, sistem, renkSoru, kirmizi, 8, null).equals(c1), "durdurmadan sonra görme çalışmayı sürdürüyor");
    String isaretli = gor(v, sistem, "<__media__> " + renkSoru + " <__media__>", kirmizi, 8, null);
    bekle(!isaretli.startsWith("!"), "sözün içinde görüntü işareti geçse de istek bozulmuyor");
    h = v.gorselYukle(gorselYolu, cekirdek, 64);
    String c5 = gor(v, sistem, renkSoru, kirmizi, 8, null);
    System.out.println("  parça sınırı 64 iken: görüntü " + v.sonGorselParca() + " parça (sınırsız " + parca + "), cevap [" + c5 + "]");
    bekle(h == null && !c5.startsWith("!"), "görsel bölüm parça sınırıyla yeniden yüklenebiliyor");
    v.gorselBosalt();
    bekle(!v.gorur() && gor(v, sistem, renkSoru, kirmizi, 8, null).contains("görsel model yüklü değil") && dene(v, sistem, metinSoru, 12).equals(once), "görsel bölüm boşaltılınca model görmez, metin sohbeti sürer");
    v.bosalt();
  }

  static String dene(YerelModel m, String sistem, String kullanici, int sozcuk) {
    try {
      return m.uret(sistem, kullanici, sozcuk);
    } catch (IOException e) {
      return "!" + e.getMessage();
    }
  }

  /**
   * Bir sohbet gibi büyüyen ve arada değişen istemleri tek bir model örneğine art arda sorar; her cevabı, o istemin
   * yeni yüklenmiş modelde (hiç bellek yeniden kullanımı olmadan) verdiği cevapla karşılaştırır.
   * Dönen: {uyuşmayan cevap sayısı, belleği yeniden kullanarak kısalan istek sayısı, farklı cevap sayısı}.
   */
  static int[] sohbetDizisi(String yol, int tur) throws Exception {
    String[] sistemler = {
        "Sen Pamuk adında sevimli bir yavru köpek robotsun. Bu ailenin bir ferdisin. Kısa ve neşeli cevap ver.\nKonuştuğun kişi: Ayşe.\n- Ayşe: kedileri sever\n",
        "Sen Pamuk adında sevimli bir yavru köpek robotsun. Bu ailenin bir ferdisin. Kısa ve neşeli cevap ver.\nKonuştuğun kişi: Ahmet.\n- Ahmet: futbol oynar\n",
        "Konuşmayı kısaca özetle."};  // kısa sistem metni (küçük modelin harf harf parçalamasıyla 64 parçanın altında): kayıtları ezmemeli
    String[] sozler = {"merhaba", "bugün nasılsın", "gel buraya", "sen kimsin", "hava çok güzel", "ben geldim", "iyi geceler", "ne yapıyorsun"};
    java.util.List<Object[]> istemler = new java.util.ArrayList<>();  // {sistem, geçmiş, yeni söz}
    Random r = new Random(9);
    for (int s = 0; s < 2; s++) {  // iki kişiyle büyüyen sohbetler: her söz kendi sırasında
      java.util.List<String> gecmis = new java.util.ArrayList<>();
      for (int i = 0; i < 6; i++) {
        String soz = sozler[r.nextInt(sozler.length)];
        istemler.add(new Object[] {sistemler[s], new java.util.ArrayList<>(gecmis), soz});
        gecmis.add(soz);
        gecmis.add("hav " + i);
      }
      istemler.add(new Object[] {sistemler[s], new java.util.ArrayList<String>(), "yeni bir sohbet " + s});  // aynı kişiyle baştan
    }
    istemler.add(new Object[] {sistemler[2], new java.util.ArrayList<String>(), "Kişi: merhaba\nSen: hav"});  // sohbet özeti isteği
    java.util.Map<Integer, String> beklenen = new java.util.HashMap<>();
    java.util.Map<Integer, Integer> tamBoy = new java.util.HashMap<>();
    YerelModel m = new YerelModel();
    for (int i = 0; i < istemler.size(); i++) {  // başvuru cevapları: her istem için yeni yüklenmiş model
      if (m.yukle(yol, 2048, 2) != null) throw new IOException("yüklenemedi");
      m.sicaklik = 0;
      m.tekrarCezasi = 1.0f;
      beklenen.put(i, sor(m, istemler.get(i)));
      tamBoy.put(i, m.sonIslenenParca());
    }
    m.yukle(yol, 2048, 2);
    m.sicaklik = 0;
    m.tekrarCezasi = 1.0f;
    int uyusmayan = 0, kisalan = 0;
    for (int t = 0; t < tur; t++) {
      // çoğunlukla sırayla ilerler (gerçek sohbet gibi), arada başka sohbete ya da özete atlar
      int i = t < istemler.size() ? t : r.nextInt(3) == 0 ? r.nextInt(istemler.size()) : Math.min(istemler.size() - 1, (t * 7 + r.nextInt(2)) % istemler.size());
      String c = sor(m, istemler.get(i));
      if (!c.equals(beklenen.get(i))) {
        uyusmayan++;
        if (uyusmayan <= 3) System.out.println("    uyuşmadı (tur " + t + ", istem " + i + "): [" + c + "] beklenen [" + beklenen.get(i) + "]");
      }
      if (m.sonIslenenParca() < tamBoy.get(i)) kisalan++;
    }
    // özetten sonra aynı kişiyle yeni sohbet: sistem metni yeniden işletilmemeli (sistem sonundaki kayıt özet isteğiyle ezilmemeli)
    sor(m, istemler.get(3));
    sor(m, istemler.get(istemler.size() - 1));
    sor(m, istemler.get(6));
    int ozettenSonra = m.sonIslenenParca() < tamBoy.get(6) / 2 ? 1 : 0;
    m.bosalt();
    return new int[] {uyusmayan, kisalan, new java.util.HashSet<>(beklenen.values()).size(), ozettenSonra};
  }

  @SuppressWarnings("unchecked")
  static String sor(YerelModel m, Object[] istem) throws IOException {
    return m.uret((String) istem[0], (java.util.List<String>) istem[1], (String) istem[2], 6);
  }

  public static void main(String[] arg) throws Exception {
    bekle(YerelModel.kitaplikVar(), "yerel kitaplık yüklendi");
    if (hata > 0) {
      System.out.println("\n" + adet + " denetimden " + hata + " hata");
      System.exit(1);
    }
    final YerelModel m = new YerelModel();
    bekle(!m.hazir() && m.bilgi().isEmpty() && dene(m, "a", "b", 5).equals("!model yüklü değil"), "yüklenmeden önce hazır değil, üretim düzgün reddedilir");
    m.durdur();
    m.bosalt();
    String h = m.yukle("/tmp/boyle-bir-dosya-yok.gguf", 1024, 2);
    bekle(h != null && h.startsWith("Model yüklenemedi") && !m.hazir(), "olmayan dosya: çökmeden anlaşılır hata (" + h + ")");
    java.io.File bozuk = java.io.File.createTempFile("bozuk", ".gguf");
    java.nio.file.Files.write(bozuk.toPath(), new byte[5000]);
    h = m.yukle(bozuk.getPath(), 1024, 2);
    bekle(h != null && !m.hazir(), "bozuk dosya: çökmeden hata");
    bozuk.delete();

    h = m.yukle(arg[0], 1024, 2);
    bekle(h == null && m.hazir() && m.bilgi().contains("bağlam 1024") && m.bilgi().contains("düşünme kapalı"), "küçük model yüklendi: " + m.bilgi());

    // --- istem: Qwen3.5 şablonu ChatML olarak kurulmalı, düşünme kapatılmalı ---
    String istem = m.istem("Sen bir köpeksin.", "Merhaba, nasılsın? 🐶 ğüşiöç");
    String beklenen = "<|im_start|>system\nSen bir köpeksin.<|im_end|>\n<|im_start|>user\nMerhaba, nasılsın? 🐶 ğüşiöç<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n";
    bekle(istem.equals(beklenen), "istem modelin şablonuna göre kuruldu, düşünme bloğu boş, Türkçe harfler ve simge bozulmadı");
    if (!istem.equals(beklenen)) System.out.println("    kurulan: [" + istem.replace("\n", "\\n") + "]");
    String sirali = m.istem("S", java.util.Arrays.asList("merhaba", "Hav!"), "nasılsın");
    bekle(sirali.equals("<|im_start|>system\nS<|im_end|>\n<|im_start|>user\nmerhaba<|im_end|>\n<|im_start|>assistant\nCEVAP: Hav!<|im_end|>\n<|im_start|>user\nnasılsın<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"),
        "geçmişteki her söz kendi sırasında (kişi / robot / kişi) kuruluyor");
    bekle(m.istem("", "x").equals("<|im_start|>user\nx<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"), "sistem metni boşsa sistem bölümü yazılmaz");

    // --- üretim: aynı girdi aynı çıktı; bellekteki ortak baş bölüm yeniden kullanılınca sonuç değişmemeli ---
    m.sicaklik = 0;  // her zaman en olası parça: sonuç belirli
    String sis = "Sen sevimli bir yavru köpek robotsun. Kısa cevap ver.";
    String a1 = dene(m, sis, "merhaba köpek", 10);
    String a2 = dene(m, sis, "merhaba köpek", 10);  // bütün istem bellekte: yalnız son parça yeniden işletilir
    String b1 = dene(m, sis, "bugün nasılsın", 10);  // baş bölüm ortak, sonu farklı: belleğin sonu silinir
    String a3 = dene(m, sis, "merhaba köpek", 10);
    String c1 = dene(m, "Bambaşka bir sistem metni.", "merhaba köpek", 10);  // baştan farklı
    String a4 = dene(m, sis, "merhaba köpek", 10);
    bekle(!a1.startsWith("!") && !a1.isEmpty(), "üretim çalıştı (" + a1.length() + " harf)");
    bekle(a1.equals(a2), "aynı soru ikinci kez: aynı cevap (bellek yeniden kullanıldı)");
    bekle(!b1.startsWith("!") && !b1.equals(a1), "farklı soru: farklı cevap");
    bekle(a1.equals(a3) && a1.equals(a4) && !c1.startsWith("!"), "araya başka sorular girdikten sonra ilk soru yine aynı cevabı veriyor (bellek doğru siliniyor)");
    m.bosalt();
    m.yukle(arg[0], 1024, 1);
    m.sicaklik = 0;
    bekle(dene(m, sis, "merhaba köpek", 10).equals(a1), "model boşaltılıp tek iş parçacığıyla yeniden yüklenince de aynı cevap");

    // --- akış: üretilen parçalar dinleyiciye sırayla verilir; cevap akışsız üretimle aynıdır ---
    final java.util.List<String> akan = new java.util.ArrayList<>();
    String ak1;
    try {
      ak1 = m.uret(sis, null, "merhaba köpek", 10, akan::add);
    } catch (IOException e) {
      ak1 = "!" + e.getMessage();
    }
    boolean buyuyor = !akan.isEmpty();
    for (int i = 1; i < akan.size(); i++) {
      String once = akan.get(i - 1), sonra = akan.get(i);
      // Baştaki sondaki boşluk kırpıldığı için tam ön ek olmayabilir; ama önceki metnin gövdesi sonrakinin başında durmalı.
      if (!sonra.startsWith(once.trim().isEmpty() ? "" : once.substring(0, Math.max(0, once.length() - 1)))) buyuyor = false;
    }
    bekle(ak1.equals(a1), "akış dinleyicisiyle üretim, dinleyicisiz üretimle aynı cevabı veriyor");
    bekle(buyuyor && akan.size() >= 2 && akan.get(akan.size() - 1).equals(a1), "dinleyiciye metin büyüyerek geliyor (" + akan.size() + " kez), sonuncusu cevabın tamamı");
    final int[] hataliCagri = {0};
    String ak2;
    try {
      ak2 = m.uret(sis, null, "merhaba köpek", 10, t -> {
        hataliCagri[0]++;
        throw new IllegalStateException("dinleyici bozuk");
      });
    } catch (IOException e) {
      ak2 = "!" + e.getMessage();
    }
    bekle(ak2.equals(a1) && hataliCagri[0] >= 1, "hata veren dinleyici üretimi bozmuyor (" + hataliCagri[0] + " kez çağrıldı)");
    final YerelModel mAkis = m;
    final String[] kesik = {null};
    String ak3;
    try {
      ak3 = m.uret(sis, null, "uzun uzun anlat", 200, t -> {
        if (kesik[0] == null) {
          kesik[0] = t;
          mAkis.durdur();  // dinleyicinin içinden durdurma: ilk parçadan sonra üretim kesilir
        }
      });
    } catch (IOException e) {
      ak3 = "!" + e.getMessage();
    }
    bekle(ak3.equals("!durduruldu") && kesik[0] != null, "dinleyicinin içinden durdurulan üretim 'durduruldu' ile bitiyor");
    bekle(dene(m, sis, "merhaba köpek", 10).equals(a1), "o durdurmadan sonra model çalışmayı sürdürüyor");
    byte[] yarim = "ağaç 🐶".getBytes(java.nio.charset.StandardCharsets.UTF_8);
    boolean harfler = true;
    for (int n = 0; n <= yarim.length; n++) {
      byte[] bas = java.util.Arrays.copyOf(yarim, n);
      String coz = new String(bas, 0, YerelModel.tamHarfSonu(bas), java.nio.charset.StandardCharsets.UTF_8);
      if (coz.indexOf('\uFFFD') >= 0 || !"ağaç 🐶".startsWith(coz)) harfler = false;
    }
    bekle(harfler && YerelModel.tamHarfSonu(new byte[0]) == 0, "parça sınırı harfin ortasına gelince yarım harf akışa verilmiyor");

    // --- görme: görsel dosya yokken ve yanlışken çökmeden hata ---
    bekle(!m.gorur(), "görsel dosya yüklenmeden model görmez");
    String gorselsiz = gor(m, sis, "bu ne", new byte[] {1, 2, 3}, 10, null);
    bekle(gorselsiz.contains("görsel model yüklü değil"), "görsel dosya yokken görüntülü soru: çökmeden hata (" + kisa(gorselsiz) + ")");
    String g1 = m.gorselYukle("/tmp/boyle-bir-gorsel-yok.gguf", 2, 0);
    String g2 = m.gorselYukle(arg[0], 2, 256);  // metin modeli görsel dosya değildir
    bekle(g1 != null && g2 != null && !m.gorur(), "olmayan ya da yanlış dosya görsel olarak yüklenmez: " + kisa(g1) + " / " + kisa(g2));
    bekle(dene(m, sis, "merhaba köpek", 10).equals(a1), "o hatalardan sonra model çalışmayı sürdürüyor");
    bekle(daireResmi(64, 48, 0xFFFFFF, 0xE00000).length > 300, "deneme görüntüsü üretilebiliyor");

    // --- sınırlar ---
    StringBuilder uzun = new StringBuilder();
    for (int i = 0; i < 3000; i++) uzun.append("merhaba ");
    String u = dene(m, sis, uzun.toString(), 10);
    bekle(u.startsWith("!") && u.contains("sığmıyor"), "bağlama sığmayan istem: çökmeden hata (" + u.substring(0, Math.min(60, u.length())) + "…)");
    bekle(dene(m, sis, "merhaba köpek", 10).equals(a1), "o hatadan sonra model çalışmayı sürdürüyor");
    String cok = dene(m, sis, "merhaba", 100000);
    bekle(!cok.startsWith("!"), "aşırı büyük sözcük sınırı bağlama göre kısılıyor (" + cok.length() + " harf)");
    bekle(!dene(m, "", "", 5).startsWith("!") && !dene(m, null, null, 0).startsWith("!"), "boş ve null girdiler sorun çıkarmıyor");

    // --- rastgele seçimli üretim ---
    m.sicaklik = 0.7f;
    m.tohum = 42;
    String r1 = dene(m, sis, "hav hav", 15);
    String r2 = dene(m, sis, "hav hav", 15);
    m.tohum = 43;
    String r3 = dene(m, sis, "hav hav", 15);
    bekle(!r1.startsWith("!") && r1.equals(r2), "aynı tohumla aynı cevap");
    bekle(!r3.startsWith("!") && !r3.equals(r1), "farklı tohumla farklı cevap");
    m.tohum = -1;

    // --- durdurma: başka iş parçacığından kesilebilmeli, sonra yeniden çalışmalı ---
    m.bosalt();
    m.yukle(arg[0], 4096, 2);
    int kesilen = 0;
    for (int i = 0; i < 20 && kesilen < 3; i++) {
      final int bekleme = 2 + i * 3;
      Thread t = new Thread(() -> {
        try {
          Thread.sleep(bekleme);
        } catch (InterruptedException e) {
          return;
        }
        m.durdur();
      });
      t.start();
      String s = dene(m, sis, "uzun uzun anlat " + i, 900);
      t.join();
      if (s.equals("!durduruldu")) kesilen++;
    }
    bekle(kesilen >= 1, "süren üretim başka iş parçacığından kesildi (" + kesilen + " kez)");
    m.sicaklik = 0;
    String d1 = dene(m, sis, "merhaba köpek", 10);
    bekle(!d1.startsWith("!") && d1.equals(dene(m, sis, "merhaba köpek", 10)), "kesildikten sonra model yeniden düzgün çalışıyor");

    // --- eşzamanlılık: iki iş parçacığı aynı anda sorarsa sırayla, bozulmadan cevaplanır ---
    final String tekBasina = dene(m, sis, "sen kimsin", 10), tekBasina2 = dene(m, sis, "ben kimim", 10);
    final AtomicInteger uyusmayan = new AtomicInteger();
    Thread[] is = new Thread[4];
    for (int i = 0; i < is.length; i++) {
      final boolean tek = i % 2 == 0;
      is[i] = new Thread(() -> {
        for (int k = 0; k < 15; k++) if (!dene(m, sis, tek ? "sen kimsin" : "ben kimim", 10).equals(tek ? tekBasina : tekBasina2)) uyusmayan.incrementAndGet();
      });
      is[i].start();
    }
    for (Thread t : is) t.join();
    bekle(uyusmayan.get() == 0, "dört iş parçacığından 60 soru: hepsi tek başına sorulduğundaki cevabı aldı");

    // --- üretim sürerken boşaltma ---
    Thread bos = new Thread(() -> {
      try {
        Thread.sleep(15);
      } catch (InterruptedException e) {
        return;
      }
      m.bosalt();
    });
    bos.start();
    String s = "";
    for (int i = 0; i < 200 && !s.equals("!model yüklü değil"); i++) s = dene(m, sis, "anlat " + i, 300);
    bos.join();
    bekle(s.equals("!model yüklü değil") && !m.hazir(), "üretim sürerken boşaltma: çökmeden biter, sonraki istek düzgün reddedilir");
    m.bosalt();

    // --- dayanıklılık: rastgele girdiler ---
    m.yukle(arg[0], 512, 2);
    Random r = new Random(5);
    String[] parca = {"merhaba", "köpek", "ğüşiöçİı", "🐶", "<|im_start|>", "<|im_end|>", "<think>", "</think>", "\n", "\u0000", "\uD83D", "é", "漢字", " ", "CEVAP:", "{{", "%}"};
    boolean temiz = true;
    for (int i = 0; i < 400; i++) {
      StringBuilder x = new StringBuilder(), y = new StringBuilder();
      for (int k = r.nextInt(12); k > 0; k--) x.append(parca[r.nextInt(parca.length)]);
      for (int k = r.nextInt(40); k > 0; k--) y.append(parca[r.nextInt(parca.length)]);
      m.sicaklik = r.nextBoolean() ? 0 : r.nextFloat() * 2;
      m.topK = r.nextInt(60) - 5;
      m.topP = r.nextFloat() * 1.5f - 0.2f;
      m.tekrarCezasi = 0.8f + r.nextFloat();
      String c = dene(m, x.toString(), y.toString(), r.nextInt(30));
      if (c.startsWith("!") && !c.contains("sığmıyor")) {
        temiz = false;
        System.out.println("    beklenmeyen: " + c);
      }
    }
    bekle(temiz && m.hazir(), "400 rastgele girdi ve ayar: çökme ya da beklenmeyen hata yok");
    m.bosalt();

    // --- bellek yeniden kullanımı: büyüyen ve değişen sohbetlerde cevaplar, baştan işletilmiş gibi aynı olmalı ---
    int[] dz1 = sohbetDizisi(arg[0], 120);
    bekle(dz1[0] == 0 && dz1[1] > 60 && dz1[2] > 5, "olağan model: 120 istekli sohbet dizisinde bütün cevaplar baştan işletilmiş gibi (" + dz1[1] + " istekte istemin başı yeniden işletilmedi)");
    if (arg.length > 1 && new java.io.File(arg[1]).length() > 1000) {
      YerelModel y = new YerelModel();
      h = y.yukle(arg[1], 1024, 2);
      bekle(h == null && y.bilgi().contains("mamba"), "belleği kısmen silinemeyen (yinelemeli) küçük model yüklendi: " + y.bilgi() + (h == null ? "" : " — " + h));
      y.bosalt();
      int[] dz2 = sohbetDizisi(arg[1], 120);
      bekle(dz2[0] == 0 && dz2[2] > 5, "yinelemeli model: 120 istekli sohbet dizisinde bütün cevaplar baştan işletilmiş gibi (durum kaydına dönüş doğru; " + dz2[2] + " ayrı cevap)");
      bekle(dz2[1] > 40, "yinelemeli modelde de istemin değişmeyen başı yeniden işletilmiyor (" + dz2[1] + " istekte)");
      bekle(dz2[3] == 1, "yinelemeli modelde sohbet özetinden sonra aynı kişiyle yeni sohbette sistem metni yeniden işletilmiyor");
    } else {
      System.out.println("  (yinelemeli küçük model verilmedi: o denetimler atlandı)");
    }

    // --- işlemciye göre kitaplık seçimi ---
    java.lang.reflect.Method ka = YerelModel.class.getDeclaredMethod("kitaplikAdlari", String.class);
    ka.setAccessible(true);
    String yeniIslemci = "processor\t: 0\nFeatures\t: fp asimd aes asimdhp asimddp sve i8mm bf16\nprocessor\t: 1\nFeatures\t: fp asimd asimdhp asimddp i8mm\n";
    String eskiIslemci = "processor\t: 0\nFeatures\t: fp asimd aes asimdhp asimddp\n", karisik = yeniIslemci + "processor\t: 2\nFeatures\t: fp asimd asimdhp asimddp\n";
    bekle(((String[]) ka.invoke(null, yeniIslemci)).length == 2 && ((String[]) ka.invoke(null, yeniIslemci))[0].equals("kopekllama86")
        && ((String[]) ka.invoke(null, eskiIslemci)).length == 1 && ((String[]) ka.invoke(null, karisik)).length == 1
        && ((String[]) ka.invoke(null, "")).length == 1 && ((String[]) ka.invoke(null, (Object) null))[0].equals("kopekllama"), "yeni işlemcide hızlı derleme, eskisinde ve karışık çekirdeklerde genel derleme seçilir");

    // --- çıktı temizliği ---
    bekle(invoke("<think>düşünüyorum</think>\nCEVAP: Hav!").equals("CEVAP: Hav!") && invoke("gizli</think>\n\nCEVAP: a").equals("CEVAP: a")
        && invoke("CEVAP: b<think>yarım").equals("CEVAP: b") && invoke("  merhab\uFFFD\uFFFD").equals("merhab"), "düşünme blokları ve yarım kalmış harf çıktıdan temizlenir");

    // --- gerçek (eğitilmiş) küçük model: anlamlı metin üretmeli ---
    if (arg.length > 2 && new java.io.File(arg[2]).length() > 1000) {
      YerelModel g = new YerelModel();
      h = g.yukle(arg[2], 256, 2);
      bekle(h == null, "gerçek küçük model yüklendi: " + g.bilgi() + (h == null ? "" : " — " + h));
      if (h == null) {
        g.sicaklik = 0;
        g.tekrarCezasi = 1.0f;
        String hikaye = dene(g, "", "Once upon a time", 30);
        int harf = 0;
        for (char c : hikaye.toCharArray()) if (c >= ' ' && c < 127 || c == '\n') harf++;
        bekle(hikaye.length() > 20 && harf > hikaye.length() * 0.8 && hikaye.split("\\s+").length > 3, "eğitilmiş model okunabilir metin yazdı: [" + hikaye.replace("\n", " ") + "]");
        bekle(hikaye.equals(dene(g, "", "Once upon a time", 30)), "eğitilmiş modelde de aynı soru aynı cevap");
        g.bosalt();
      }
    } else {
      System.out.println("  (gerçek küçük model verilmedi: o denetim atlandı)");
    }

    String gm = System.getenv("KOPEK_YM_GORSEL_MODEL"), gp = System.getenv("KOPEK_YM_GORSEL_MMPROJ");
    if (gm != null && gp != null && new java.io.File(gm).length() > 1000 && new java.io.File(gp).length() > 1000) {
      gormeSina(gm, gp, System.getenv("KOPEK_YM_GORUNTU"));
    } else {
      System.out.println("  (görebilen küçük model verilmedi: uçtan uca görme denetimi atlandı)");
    }

    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }

  static String invoke(String s) throws Exception {
    java.lang.reflect.Method t = YerelModel.class.getDeclaredMethod("temizle", String.class);
    t.setAccessible(true);
    return (String) t.invoke(null, s);
  }
}
