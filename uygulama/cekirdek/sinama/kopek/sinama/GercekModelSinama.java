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
      public String uret(String sistem, String kullanici, int n) throws IOException {
        long t = System.currentTimeMillis();
        String ham = m.uret(sistem, kullanici, n);
        islenen[0] = m.sonIslenenParca();
        System.out.println("    [" + (System.currentTimeMillis() - t) + " ms, " + islenen[0] + " istem parçası işlendi] ham çıktı: " + ham.replace("\n", " ⏎ "));
        hamlar.add(ham);
        return ham;
      }
    };
    Cozucu cozucu;
    try (InputStreamReader r = new InputStreamReader(Files.newInputStream(Paths.get(arg[1], "komutlar.tsv")), StandardCharsets.UTF_8)) {
      cozucu = new Cozucu(r);
    }
    Bellek bellek = new Bellek(new Kayit(), 15);
    Sohbet s = new Sohbet(izleyen, bellek, cozucu, () -> "Pamuk");
    long simdi = System.currentTimeMillis();
    System.out.println("  " + s.sor("benim adım Ayşe", null, null, simdi).soz);
    System.out.println("  " + s.sor("bunu hatırla ben kedileri çok severim", "Ayşe", null, simdi).soz);
    String[] sorular = {"Bugün nasılsın Pamuk?", "Sence yağmur yağarsa evde ne yapalım?", "Hadi yanıma gel de seni seveyim.", "Ben en çok hangi hayvanı severim?",
        "Türkiye'nin başkenti neresi?", "Bana iki cümlelik bir masal anlat.", "Çok yoruldum bugün, işte her şey ters gitti."};
    m.sicaklik = 0.5f;  // uygulamadaki varsayılan çeşitlilik
    List<Integer> islenenler = new ArrayList<>();
    int modelden = 0, bos = 0, komutlu = 0;
    for (String q : sorular) {
      System.out.println("  Kişi: " + q);
      Sohbet.Cevap c = s.sor(q, "Ayşe", null, System.currentTimeMillis());
      islenenler.add(islenen[0]);
      if (c.modelden) modelden++;
      if (c.soz == null || c.soz.trim().isEmpty()) bos++;
      if (!c.komutlar.isEmpty()) komutlu++;
      StringBuilder k = new StringBuilder();
      for (Cozucu.Komut x : c.komutlar) k.append(" [komut: ").append(x.ad).append("]");
      System.out.println("  Pamuk: " + c.soz + k);
    }
    int etiketli = 0, dusunmeli = 0;
    for (String x : hamlar) {
      if (x.trim().regionMatches(true, 0, "CEVAP:", 0, 6)) etiketli++;
      if (x.contains("<think") || x.contains("</think")) dusunmeli++;
    }
    bekle(modelden == sorular.length && bos == 0, "yedi sorunun hepsine model cevap verdi, boş cevap yok");
    bekle(dusunmeli == 0, "çıktılarda düşünme bloğu yok");
    bekle(etiketli >= sorular.length - 1, "çıktılar istenen biçimde (CEVAP: ile başlayan: " + etiketli + "/" + hamlar.size() + ")");
    System.out.println("  komut önerilen cevap: " + komutlu + " · işlenen istem parçaları sırayla: " + islenenler);
    int sonrakiEnCok = 0;
    for (int i = 2; i < islenenler.size(); i++) sonrakiEnCok = Math.max(sonrakiEnCok, islenenler.get(i));
    bekle(sonrakiEnCok < islenenler.get(0) / 2, "üçüncü sorudan sonra istemin değişmeyen başı yeniden işlenmiyor (ilk soruda " + islenenler.get(0) + ", sonrakilerde en çok " + sonrakiEnCok + " parça)");
    // --- bilgi soruları: aynı kişilik istemiyle, iki ayrı çeşitlilik (sıcaklık) ayarında kaç doğru ---
    // ikinci sütun: doğru cevapta geçmesi gereken söz(ler), noktalı virgülle ayrılmış seçenekler (düzenli ifade olabilir)
    String[][] bilgi = {{"Türkiye'nin başkenti neresi?", "ankara"}, {"Bir haftada kaç gün var?", "7;yedi"}, {"İki kere üç kaç eder?", "6;altı"},
        {"Güneş hangi yönden doğar?", "doğu"}, {"Su kaç derecede kaynar?", "100;yüz"}, {"Bir yılda kaç ay var?", "12;on iki"},
        {"Dünya'nın uydusunun adı ne?", "ay($|[^\\p{L}]|dır)"}, {"Fransa'nın başkenti neresi?", "paris"}, {"Bir saatte kaç dakika var?", "60;altmış"},
        {"Dünyanın en büyük okyanusu hangisi?", "pasifik;büyük okyanus"}, {"İstanbul hangi ülkede?", "türkiye"}, {"Gökkuşağında kaç renk var?", "7;yedi"}};
    for (float sicaklik : new float[] {0.7f, 0.3f}) {
      m.sicaklik = sicaklik;
      int dogru = 0;
      long sure = 0;
      StringBuilder yanlislar = new StringBuilder();
      for (int i = 0; i < bilgi.length; i++) {
        m.tohum = 100 + i;
        Sohbet tek = new Sohbet(m, bellek, cozucu, () -> "Pamuk");  // her soru yeni sohbet: geçmiş etkilemesin
        long b0 = System.currentTimeMillis();
        String c = tek.sor(bilgi[i][0], "Ayşe", null, b0).soz;
        sure += System.currentTimeMillis() - b0;
        String kucuk = c.replace("İ", "i").replace("I", "ı").toLowerCase();
        boolean ok = false;
        for (String anahtar : bilgi[i][1].split(";")) if (java.util.regex.Pattern.compile("(^|[^\\p{L}\\p{N}])" + anahtar).matcher(kucuk).find()) ok = true;
        if (ok) dogru++;
        else yanlislar.append("\n      ").append(bilgi[i][0]).append(" → ").append(c);
      }
      System.out.println("  bilgi soruları (çeşitlilik " + sicaklik + "): " + dogru + "/" + bilgi.length + " doğru, soru başına ortalama " + sure / bilgi.length + " ms" + yanlislar);
    }
    m.sicaklik = 0.5f;
    m.tohum = -1;
    long t = System.currentTimeMillis();
    s.kapat("Ayşe", t);
    Bellek.Kisi ayse = bellek.kisi("Ayşe");
    System.out.println("  sohbet özeti (" + (System.currentTimeMillis() - t) + " ms): " + (ayse == null || ayse.sohbetler.isEmpty() ? "(yok)" : ayse.sohbetler.get(ayse.sohbetler.size() - 1)));
    System.out.println("  kişi bilgileri: " + (ayse == null ? "(yok)" : ayse.bilgiler));
    m.bosalt();
    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }
}
