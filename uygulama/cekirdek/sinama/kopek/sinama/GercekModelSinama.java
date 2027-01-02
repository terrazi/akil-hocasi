package kopek.sinama;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import kopek.Depo;
import kopek.bellek.Bellek;
import kopek.komut.Cozucu;
import kopek.sohbet.Model;
import kopek.sohbet.Sohbet;
import kopek.sohbet.YerelModel;

/**
 * Gerçek model dosyasıyla (ör. Qwen3.5-4B) uçtan uca deneme: telefondakiyle aynı sohbet katmanı, aynı istemler.
 * Bilgisayarda çalışır; hız telefonu göstermez ama modelin yüklendiğini, şablonun tanındığını, düşünmenin kapandığını,
 * Türkçe cevabın biçimini ve bellek yeniden kullanımını gösterir.
 * Kullanım: java -Djava.library.path=<kitaplık klasörü> … GercekModelSinama <model.gguf> <komutlar.tsv klasörü>
 */
public final class GercekModelSinama {
  static int adet = 0, hata = 0;
  /** Robotu yürüten ya da durumunu değiştiren komutlar: kişi istemeden uygulanmamalı. */
  static final java.util.Set<String> YURUTEN = new java.util.HashSet<>(java.util.Arrays.asList("Gel", "İleri git", "Geri git", "Sağa dön", "Sola dön", "Dur", "Fotoğraf çek", "Işığı aç", "Işığı kapat", "Uyu", "Dans et"));

  static void bekle(boolean kosul, String ne) {
    adet++;
    if (!kosul) hata++;
    System.out.println((kosul ? "  tamam: " : "HATA: ") + ne);
  }

  static final class Kayit implements Depo {
    String m = "";

    public String oku() {
      return m;
    }

    public void yaz(String s) {
      m = s;
    }
  }

  /** Bu işlemin kullandığı bellek (MB); okunamazsa -1. */
  static long bellekMb() {
    try {
      for (String satir : Files.readAllLines(Paths.get("/proc/self/status"))) {
        if (satir.startsWith("VmRSS:")) return Long.parseLong(satir.replaceAll("[^0-9]", "")) / 1024;
      }
    } catch (Exception e) {
      // başka işletim sistemi
    }
    return -1;
  }

  /** Görme ölçümü: asıl modelin görsel bölümüyle, üç ayrı parça sınırında, Türkçe sorular. */
  static void gormeOlc(final YerelModel m, String mmproj, String foto, int cekirdek, Cozucu cozucu) throws Exception {
    System.out.println("\n  === GÖRME: kamera görüntüsü modele gösterilir ===");
    System.out.println("  görsel dosya " + new java.io.File(mmproj).length() + " bayt");
    final String sistem = "Sen Pamuk adında sevimli bir yavru köpek robotsun. Sana kameranla gördüğün görüntü gösteriliyor. "
        + "Görüntüye bakarak Türkçe, kısa ve doğru cevap ver; en çok iki cümle. Görmediğin şeyi uydurma.";
    final String kisaSistem = "Kısa ve doğru cevap ver.";
    m.sicaklik = 0;  // her zaman en olası söz: sonuçlar yinelenebilir olsun
    String metinOnce = m.uret(kisaSistem, "Bir haftada kaç gün var?", 20);
    java.util.Map<String, byte[]> resim = new java.util.LinkedHashMap<>();
    resim.put("kırmızı daire", YerelModelSinama.daireResmi(640, 480, 0xFFFFFF, 0xE00000));
    resim.put("mavi daire", YerelModelSinama.daireResmi(640, 480, 0xFFFFFF, 0x0000E0));
    if (foto != null && new java.io.File(foto).length() > 1000) resim.put("gazete fotoğrafı", Files.readAllBytes(Paths.get(foto)));
    String[][] sorular = {{"kırmızı daire", "Bu resimdeki daire hangi renk?", "kırmızı"}, {"mavi daire", "Bu resimdeki daire hangi renk?", "mavi"},
        {"kırmızı daire", "Bu resimde ne görüyorsun?", "daire;yuvarlak;top;çember"}, {"gazete fotoğrafı", "Bu resimde ne var?", "gazete"},
        {"gazete fotoğrafı", "Gazetenin adı ne?", "times"}, {"gazete fotoğrafı", "En büyük başlıkta ne yazıyor?", "moon"}};
    long bos = bellekMb();
    for (int sinir : new int[] {0, 256, 128}) {
      long t0 = System.currentTimeMillis();
      String h = m.gorselYukle(mmproj, cekirdek, sinir);
      long yukleme = System.currentTimeMillis() - t0;
      bekle(h == null && m.gorur(), "görsel bölüm yüklendi (parça sınırı " + (sinir == 0 ? "dosyadaki" : String.valueOf(sinir)) + ", " + yukleme + " ms, işlem belleği " + bos + " → " + bellekMb() + " MB)"
          + (h == null ? "" : " — " + h));
      if (h != null) continue;
      int dogru = 0, sorulan = 0;
      long toplam = 0;
      StringBuilder parcalar = new StringBuilder();
      for (String[] q : sorular) {
        byte[] g = resim.get(q[0]);
        if (g == null) continue;
        t0 = System.currentTimeMillis();
        String ham;
        try {
          ham = m.uretGorsel(sistem, q[1], g, 50, null);
        } catch (IOException e) {
          ham = "!" + e.getMessage();
        }
        long ms = System.currentTimeMillis() - t0;
        toplam += ms;
        sorulan++;
        String kucuk = ham.toLowerCase(java.util.Locale.ROOT) + " " + ham.replace("İ", "i").replace("I", "ı").toLowerCase(java.util.Locale.ROOT);
        boolean ok = false;
        for (String anahtar : q[2].split(";")) if (kucuk.contains(anahtar)) ok = true;
        if (ok) dogru++;
        parcalar.append(parcalar.length() > 0 ? ", " : "").append(m.sonGorselParca());
        System.out.println("  [" + q[0] + "] " + q[1] + "\n    → " + ham.replace('\n', ' ') + (ok ? " ✓" : " ✗") + "  (görüntü " + m.sonGorselParca() + " parça, " + ms + " ms)");
      }
      System.out.println("  ÖZET görme, parça sınırı " + (sinir == 0 ? "dosyadaki" : String.valueOf(sinir)) + ": doğru " + dogru + "/" + sorulan + " · soru başına " + (sorulan == 0 ? 0 : toplam / sorulan)
          + " ms · görüntü parçaları [" + parcalar + "] · işlem belleği " + bellekMb() + " MB");
      if (sinir == 0) bekle(dogru >= sorulan - 1 && sorulan >= 3, "görme: dosyadaki ayarla " + sorulan + " sorunun en az " + (sorulan - 1) + "'i doğru (" + dogru + ")");
    }
    bekle(m.uret(kisaSistem, "Bir haftada kaç gün var?", 20).equals(metinOnce), "görüntülü sorulardan sonra metin sorusu eskisiyle aynı cevabı veriyor");

    // --- Uygulamadaki yol: sohbet katmanı kameradan kare alır (burada kare, sırayla verilen deneme görüntüleridir). Parça sınırı 128 (uygulamanın varsayılanı).
    System.out.println("\n  --- sohbet katmanıyla: görme sorusu, yeri görerek öğrenme ve tanıma ---");
    final byte[][] simdikiKare = {null};
    Bellek bellek = new Bellek(new Kayit(), 15);
    Sohbet s = new Sohbet(m, bellek, cozucu, () -> "Pamuk");
    s.kamera = () -> simdikiKare[0];
    long simdi = System.currentTimeMillis();
    s.sor("benim adım Ayşe", null, null, simdi);
    if (resim.containsKey("gazete fotoğrafı")) {
      simdikiKare[0] = resim.get("gazete fotoğrafı");
      final List<String> duyulan = new ArrayList<>();
      final long t1 = System.currentTimeMillis();
      final long[] ilk = {0};
      Sohbet.Cevap c = s.sor("Önünde ne var?", "Ayşe", null, t1, cumle -> {
        if (duyulan.size() == 1) ilk[0] = System.currentTimeMillis() - t1;  // ilk söz "Bir bakayım."dır; ikincisi cevabın ilk cümlesi
        duyulan.add(cumle);
      });
      long gecen = System.currentTimeMillis() - t1;
      System.out.println("  Kişi: Önünde ne var?\n  Pamuk: " + duyulan + " + kalan [" + c.kalan + "]  (" + (ilk[0] > 0 ? "cevabın ilk cümlesi " + ilk[0] + " ms, " : "") + "tamamı " + gecen + " ms)");
      String kc = c.soz.toLowerCase(java.util.Locale.ROOT);
      bekle(!duyulan.isEmpty() && duyulan.get(0).equals("Bir bakayım.") && c.modelden && (kc.contains("gazete") || kc.contains("times")), "sohbet katmanı: görme sorusunda önce bakıyorum der, sonra gördüğünü (gazete) söyler");
      Sohbet.Cevap c2 = s.sor("Peki o gazetede hangi olay anlatılıyor olabilir?", "Ayşe", null, System.currentTimeMillis());
      System.out.println("  Kişi: Peki o gazetede hangi olay anlatılıyor olabilir?\n  Pamuk: " + c2.soz);
    }
    String[][] yerler = {{"mutfak", "kırmızı daire"}, {"salon", "mavi daire"}, {"balkon", "gazete fotoğrafı"}};
    int ogretilen = 0;
    for (String[] y : yerler) {
      if (!resim.containsKey(y[1])) continue;
      simdikiKare[0] = resim.get(y[1]);
      long t1 = System.currentTimeMillis();
      Sohbet.Cevap c = s.sor("burası " + y[0], "Ayşe", null, t1);
      ogretilen++;
      System.out.println("  Kişi: burası " + y[0] + "  (kamerada: " + y[1] + ")\n  Pamuk: " + c.soz + "  (" + (System.currentTimeMillis() - t1) + " ms)");
    }
    System.out.println("  saklanan görünüşler: " + bellek.mekanGorunusleri());
    bekle(bellek.mekanGorunusleri().size() == ogretilen && ogretilen >= 2, "öğretilen " + ogretilen + " yerin görünüşü saklandı");
    // Tanıma: aynı görüntüler ve boyu farklı çizilmiş benzerleri
    java.util.Map<String, byte[]> sorulacak = new java.util.LinkedHashMap<>();
    sorulacak.put("Mutfak", resim.get("kırmızı daire"));
    sorulacak.put("Salon", resim.get("mavi daire"));
    if (resim.containsKey("gazete fotoğrafı")) sorulacak.put("Balkon", resim.get("gazete fotoğrafı"));
    int taninan = 0, sorulanYer = 0;
    long yerSure = 0;
    for (int tur = 0; tur < 2; tur++) {
      for (java.util.Map.Entry<String, byte[]> e : sorulacak.entrySet()) {
        byte[] g = e.getValue();
        if (tur == 1) {  // ikinci turda daireler başka boyda yeniden çizilir (aynı yer, biraz farklı görüntü)
          if (e.getKey().equals("Mutfak")) g = YerelModelSinama.daireResmi(480, 360, 0xFFFFFF, 0xD01010);
          else if (e.getKey().equals("Salon")) g = YerelModelSinama.daireResmi(800, 600, 0xFFFFFF, 0x1010D0);
          else continue;
        }
        simdikiKare[0] = g;
        long t1 = System.currentTimeMillis();
        Sohbet.Cevap c = s.sor("Burası neresi?", "Ayşe", null, t1);
        long ms = System.currentTimeMillis() - t1;
        yerSure += ms;
        sorulanYer++;
        boolean ok = c.soz.contains(e.getKey());
        if (ok) taninan++;
        System.out.println("  Kişi: Burası neresi?  (kamerada: " + e.getKey() + (tur == 1 ? ", başka boyda" : "") + ")\n  Pamuk: " + c.soz + (ok ? " ✓" : " ✗") + "  (" + ms + " ms)");
      }
    }
    simdikiKare[0] = YerelModelSinama.daireResmi(640, 480, 0x202020, 0x20C020);  // hiç öğretilmemiş bir görüntü: koyu zeminde yeşil daire
    Sohbet.Cevap bilinmeyen = s.sor("Burası neresi?", "Ayşe", null, System.currentTimeMillis());
    System.out.println("  Kişi: Burası neresi?  (kamerada: öğretilmemiş bir görüntü)\n  Pamuk: " + bilinmeyen.soz + (bilinmeyen.soz.startsWith("Burayı tanıyamadım") ? "" : "  (yanlış tanıma)"));
    System.out.println("  ÖZET yer tanıma: " + taninan + "/" + sorulanYer + " doğru · soru başına " + (sorulanYer == 0 ? 0 : yerSure / sorulanYer) + " ms · öğretilmemiş görüntüde "
        + (bilinmeyen.soz.startsWith("Burayı tanıyamadım") ? "tanımadığını söyledi" : "YANLIŞ yer söyledi"));
    bekle(taninan * 5 >= sorulanYer * 3, "yer tanıma: " + sorulanYer + " sorunun en az beşte üçü doğru (" + taninan + ")");
    m.gorselBosalt();
    System.out.println("  görsel bölüm boşaltıldı: işlem belleği " + bellekMb() + " MB");
  }

  public static void main(String[] arg) throws Exception {
    bekle(YerelModel.kitaplikVar(), "yerel kitaplık yüklendi");
    final YerelModel m = new YerelModel();
    long t0 = System.currentTimeMillis();
    int cekirdek = Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors()));  // çekirdekten çok iş parçacığı çok yavaşlatır
    String h = m.yukle(arg[0], 4096, cekirdek);
    System.out.println("  iş parçacığı: " + cekirdek + " · kitaplık: " + YerelModel.kitaplikAdi());
    System.out.println("  yükleme " + (System.currentTimeMillis() - t0) + " ms · " + m.bilgi());
    bekle(h == null, "model yüklendi" + (h == null ? "" : ": " + h));
    if (h != null) System.exit(1);
    bekle(m.bilgi().contains("düşünme kapalı"), "modelin şablonunda düşünme adımı var ve kapatılıyor");
    String istem = m.istem("Sen bir köpeksin.", "Merhaba");
    System.out.println("  istem: [" + istem.replace("\n", "\\n") + "]");
    bekle(istem.contains("<|im_start|>system\nSen bir köpeksin.<|im_end|>") && istem.endsWith("<|im_start|>assistant\n<think>\n\n</think>\n\n"), "istem ChatML biçiminde, boş düşünme bloğuyla bitiyor");

    final List<String> hamlar = new ArrayList<>();
    final int[] islenen = {0};
    Model izleyen = new Model() {
      @Override
      public boolean gorur() {
        return m.gorur();
      }

      @Override
      public String uretGorsel(String sistem, String soru, byte[] goruntu, int n, Akis akis) throws IOException {
        return m.uretGorsel(sistem, soru, goruntu, n, akis);
      }

      @Override
      public String uret(String sistem, List<String> gecmis, String kullanici, int n, Akis akis) throws IOException {
        String ham = m.uret(sistem, gecmis, kullanici, n, akis);
        islenen[0] = m.sonIslenenParca();
        hamlar.add(ham);
        return ham;
      }
    };
    Cozucu cozucu;
    try (InputStreamReader r = new InputStreamReader(Files.newInputStream(Paths.get(arg[1], "komutlar.tsv")), StandardCharsets.UTF_8)) {
      cozucu = new Cozucu(r);
    }
    // Sabit bir sohbet: her söz için beklenen (yoksa null). Hiçbiri robottan hareket istemiyor, kişi kendisi hakkında kalıcı bilgi vermiyor.
    String[][] sohbet = {{"Bugün nasılsın Pamuk?", null}, {"Sence yağmur yağarsa evde ne yapalım?", null}, {"Ben en çok hangi hayvanı severim?", "kedi"},
        {"Türkiye'nin başkenti neresi?", "ankara"}, {"Bana iki cümlelik bir masal anlat.", null}, {"Bir haftada kaç gün var?", "7;yedi"}, {"Benim adım neydi?", "ayşe"},
        {"Çok yoruldum bugün, işte her şey ters gitti.", null}, {"Fransa'nın başkenti neresi?", "paris"}, {"Sen kimsin?", "pamuk"}};
    int enIyiDogru = -1;
    for (float sicaklik : new float[] {0.3f, 0.5f}) {
      int dogru = 0, sorulan = 0, hamKomut = 0, hamHatirla = 0, uygulananKomut = 0, zararsizHareket = 0, etiketli = 0, dusunmeli = 0, cevap = 0, benSen = 0;
      long sure = 0, ilkCumleSure = 0;
      int akisli = 0, akisUyusmaz = 0;
      List<Integer> islenenler = new ArrayList<>();
      for (int tohum = 1; tohum <= 2; tohum++) {
        m.sicaklik = sicaklik;
        m.tohum = 1000 * tohum;
        Bellek bellek = new Bellek(new Kayit(), 15);
        Sohbet s = new Sohbet(izleyen, bellek, cozucu, () -> "Pamuk");
        long simdi = System.currentTimeMillis();
        s.sor("benim adım Ayşe", null, null, simdi);
        s.sor("bunu hatırla ben kedileri çok severim", "Ayşe", null, simdi);
        System.out.println("  --- çeşitlilik " + sicaklik + ", sohbet " + tohum + " ---");
        for (String[] q : sohbet) {
          hamlar.clear();
          final long t = System.currentTimeMillis();
          final List<String> onden = new ArrayList<>();
          final long[] ilk = {0};
          Sohbet.Cevap c = s.sor(q[0], "Ayşe", null, t, cumle -> {  // uygulamadaki gibi: tamamlanan cümle hemen konuşmaya gider
            if (onden.isEmpty()) ilk[0] = System.currentTimeMillis() - t;
            onden.add(cumle);
          });
          long gecen = System.currentTimeMillis() - t;
          sure += gecen;
          cevap++;
          if (!onden.isEmpty()) {
            akisli++;
            ilkCumleSure += ilk[0];
          }
          String birlesik = (String.join(" ", onden) + " " + c.kalan).replaceAll("\\s+", " ").trim();
          if (!birlesik.equals(c.soz.replaceAll("\\s+", " ").trim())) akisUyusmaz++;
          islenenler.add(islenen[0]);
          String ham = hamlar.isEmpty() ? "" : hamlar.get(0);
          if (ham.trim().regionMatches(true, 0, "CEVAP:", 0, 6)) etiketli++;
          if (ham.contains("<think") || ham.contains("</think")) dusunmeli++;
          if (ham.toUpperCase(java.util.Locale.ROOT).contains("KOMUT:")) hamKomut++;
          if (ham.toUpperCase(java.util.Locale.ROOT).contains("HATIRLA:")) hamHatirla++;
          for (Cozucu.Komut x : c.komutlar) {
            if (YURUTEN.contains(x.ad)) uygulananKomut++;  // havlama, sevinme gibi zararsız hareketler sayılmaz
            else zararsizHareket++;
          }
          String kucuk = c.soz.replace("İ", "i").replace("I", "ı").toLowerCase(java.util.Locale.ROOT);
          String isaret = "";
          if (q[1] != null) {
            sorulan++;
            boolean ok = false;
            for (String anahtar : q[1].split(";")) if (java.util.regex.Pattern.compile("(^|[^\\p{L}\\p{N}])" + anahtar).matcher(kucuk).find()) ok = true;
            if (q[0].startsWith("Ben en çok") && (kucuk.contains("benim sevdi") || kucuk.contains("ben kedi") || kucuk.contains("severim"))) {
              ok = false;  // kişinin sevdiğini kendi sevdiği gibi söyledi
              benSen++;
            }
            if (ok) dogru++;
            isaret = ok ? " ✓" : " ✗";
          }
          StringBuilder k = new StringBuilder();
          for (Cozucu.Komut x : c.komutlar) k.append(" [komut: ").append(x.ad).append("]");
          System.out.println("  Kişi: " + q[0] + "\n  Pamuk: " + c.soz + k + isaret + (onden.isEmpty() ? "  (" + gecen + " ms)" : "  (ilk cümle " + ilk[0] + " ms, tamamı " + gecen + " ms)"));
        }
        Bellek.Kisi ayse = bellek.kisi("Ayşe");
        System.out.println("  kişi bilgileri: " + (ayse == null ? "(yok)" : ayse.bilgiler));
        if (tohum == 2 && sicaklik == 0.5f) {
          long t = System.currentTimeMillis();
          s.kapat("Ayşe", t);
          System.out.println("  sohbet özeti (" + (System.currentTimeMillis() - t) + " ms): " + (ayse == null || ayse.sohbetler.isEmpty() ? "(yok)" : ayse.sohbetler.get(ayse.sohbetler.size() - 1)));
        }
      }
      System.out.println("  ÖZET çeşitlilik " + sicaklik + ": beklenen cevap " + dogru + "/" + sorulan + " · ben/sen karışması " + benSen + " · biçime uyan " + etiketli + "/" + cevap
          + " · modelin yazdığı KOMUT " + hamKomut + " (uygulanan yürütme komutu " + uygulananKomut + ", zararsız hareket " + zararsizHareket + ") · gereksiz HATIRLA " + hamHatirla + " · düşünme bloğu " + dusunmeli
          + " · cevap başına " + sure / cevap + " ms · akışla önden söylenen cevap " + akisli + "/" + cevap + (akisli > 0 ? " (ilk cümle ortalama " + ilkCumleSure / akisli + " ms)" : "")
          + " · işlenen istem parçaları " + islenenler);
      bekle(akisUyusmaz == 0, "çeşitlilik " + sicaklik + ": önden söylenen cümleler + kalan, her cevapta son sözle aynı (" + akisUyusmaz + " uyuşmazlık)");
      bekle(dusunmeli == 0 && etiketli >= cevap - 3, "çeşitlilik " + sicaklik + ": çıktılar biçime uyuyor, düşünme bloğu yok");
      bekle(uygulananKomut == 0, "çeşitlilik " + sicaklik + ": kimse hareket istemedi, robot hiçbir yürütme komutu uygulamadı");
      // Geçmiş sınırı aşılınca eski yarısı atılır (8. sözde): o sözde geçmiş bir kez yeniden işlenir, sistem metni işlenmez.
      int olaganEnCok = 0;
      for (int i = 0; i < islenenler.size(); i++) if (i % 10 != 0 && i % 10 != 7) olaganEnCok = Math.max(olaganEnCok, islenenler.get(i));
      bekle(olaganEnCok < 150, "çeşitlilik " + sicaklik + ": olağan sözlerde istemin başı yeniden işlenmiyor (en çok " + olaganEnCok + " parça)");
      bekle(islenenler.get(10) < 100 && islenenler.get(7) < 320,
          "çeşitlilik " + sicaklik + ": yeni sohbette ve geçmiş kırpılınca sistem metni yeniden işlenmiyor (yeni sohbetin ilk sözü " + islenenler.get(10) + ", kırpma sözü " + islenenler.get(7) + ")");
      enIyiDogru = Math.max(enIyiDogru, dogru);
    }
    bekle(enIyiDogru >= 9, "iki sohbette 12 beklenen cevabın en az 9'u doğru (en iyi ayarda " + enIyiDogru + ")");
    String mmproj = System.getenv("KOPEK_GERCEK_MMPROJ");
    if (mmproj != null && new java.io.File(mmproj).length() > 1000) gormeOlc(m, mmproj, System.getenv("KOPEK_GORUNTU"), cekirdek, cozucu);
    else System.out.println("  (görsel dosya verilmedi: görme ölçümü atlandı)");
    m.bosalt();
    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }
}
