package kopek.sohbet;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Telefonun içinde çalışan yapay zekâ modeli (GGUF dosyası; llama.cpp üstünde). İnternet ve başka hiçbir hizmet
 * gerekmez. Yerel kitaplık (libkopekllama.so) yoksa ya da model dosyası seçilmemişse {@link #hazir()} false döner
 * ve sohbet katmanı model yokmuş gibi çalışır. Model dosyası değiştirilebilir: boşalt, başka dosyayı yükle.
 */
public final class YerelModel implements Model {
  private static Boolean kitaplik;
  private static String kitaplikHatasi = "", kitaplikAdi = "";

  /** Üretim ayarları (Qwen3.5 için önerilen değerler). sicaklik 0: her zaman en olası söz (sınamalar için). */
  public volatile float sicaklik = 0.7f, topP = 0.8f, tekrarCezasi = 1.1f;
  public volatile int topK = 20, tohum = -1;

  private final Object uretimKilidi = new Object();   // aynı anda tek üretim; yükleme ve boşaltma da bunu bekler
  private final Object tutamakKilidi = new Object();  // durdur() ile boşaltmanın çakışmaması için
  private long tutamak = 0;
  private volatile String bilgi = "";
  private volatile boolean gorselYuklu = false;

  private static native long nYukle(byte[] yol, int baglam, int isParcacigi);

  private static native byte[] nSonHata();

  private static native byte[] nBilgi(long h);

  private static native byte[] nIstem(long h, byte[] sistem, byte[] kullanici);

  /** dinleyici: null ya da "void parca(byte[])" yöntemi olan nesne; üretilen her parça (UTF-8, yarım harf olabilir) ona verilir. */
  private static native byte[] nUret(long h, byte[] sistem, byte[] kullanici, int enCokParca, float sicaklik, float topP, int topK, float tekrarCezasi, int tohum, Object dinleyici);

  private static native int nSonIslenen(long h);

  private static native boolean nGorselYukle(long h, byte[] yol, int isParcacigi, int enCokParca);

  private static native boolean nGorselVar(long h);

  private static native void nGorselBosalt(long h);

  private static native int nSonGorselParca(long h);

  private static native byte[] nUretGorsel(long h, byte[] sistem, byte[] soru, byte[] goruntu, int enCokParca, float sicaklik, float topP, int topK, float tekrarCezasi, int tohum, Object dinleyici);

  private static native void nDurdur(long h);

  private static native void nBosalt(long h);

  /**
   * İşlemcinin özelliklerine göre yüklenecek kitaplıklar, en hızlısı önce. Telefon için iki derleme vardır:
   * yeni işlemcilere özel olan (kopekllama86: 8 bitlik matris çarpımı komutları, "i8mm") ve her telefonda çalışan (kopekllama).
   */
  static String[] kitaplikAdlari(String islemciBilgisi) {
    boolean yeni = false;
    for (String satir : (islemciBilgisi == null ? "" : islemciBilgisi).split("\n")) {
      if (!satir.startsWith("Features")) continue;
      String o = " " + satir.substring(satir.indexOf(':') + 1).trim() + " ";
      yeni = o.contains(" i8mm ") && o.contains(" asimddp ") && o.contains(" asimdhp ");
      if (!yeni) break;  // çekirdeklerden biri bile desteklemiyorsa genel derleme
    }
    return yeni ? new String[] {"kopekllama86", "kopekllama"} : new String[] {"kopekllama"};
  }

  /** Yerel kitaplık bu aygıtta var mı (ilk çağrıda yüklenir). */
  public static synchronized boolean kitaplikVar() {
    if (kitaplik == null) {
      String bilgi = "";
      try {
        bilgi = new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get("/proc/cpuinfo")), StandardCharsets.UTF_8);
      } catch (Throwable e) {
        // okunamıyorsa genel derleme kullanılır
      }
      kitaplik = false;
      for (String ad : kitaplikAdlari(bilgi)) {
        try {
          System.loadLibrary(ad);
          kitaplik = true;
          kitaplikAdi = ad;
          break;
        } catch (Throwable e) {
          kitaplikHatasi = String.valueOf(e.getMessage());
        }
      }
    }
    return kitaplik;
  }

  /** Yüklenen yerel kitaplığın adı (hangi derlemenin seçildiğini görmek için); yüklenmediyse boş. */
  public static synchronized String kitaplikAdi() {
    return kitaplikAdi;
  }

  private static byte[] b(String s) {
    return (s == null ? "" : s).getBytes(StandardCharsets.UTF_8);
  }

  private static String m(byte[] x) {
    return x == null ? "" : new String(x, StandardCharsets.UTF_8);
  }

  /** Model dosyasını yükler (önceki varsa boşaltılır). Başarılıysa null, değilse nedenini anlatan söz döner. */
  public String yukle(String yol, int baglam, int isParcacigi) {
    if (!kitaplikVar()) return "Yapay zekâ kitaplığı bu telefonda açılamadı: " + kitaplikHatasi;
    bosalt();
    synchronized (uretimKilidi) {
      long h;
      try {
        h = nYukle(b(yol), baglam, isParcacigi);
      } catch (Throwable e) {
        return "Model yüklenemedi: " + e;
      }
      if (h == 0) {
        String neden = m(nSonHata()).trim();
        return "Model yüklenemedi" + (neden.isEmpty() ? " (dosya bozuk, eksik ya da bu sürümle uyumsuz olabilir)." : ": " + kisalt(neden, 300));
      }
      String yeni = m(nBilgi(h));
      synchronized (tutamakKilidi) {
        tutamak = h;
      }
      bilgi = yeni;
      return null;
    }
  }

  /**
   * Modelin görsel bölümünü (ayrı dosya: "mmproj") yükler; bundan sonra model kamera görüntüsüne bakabilir. Önce metin
   * modeli yüklenmiş olmalıdır. enCokParca: bir görüntünün modelde kaplayacağı en çok parça (0: dosyadaki değer; az parça
   * çabuk cevap, az ayrıntı). Başarılıysa null, değilse nedenini anlatan söz döner.
   */
  public String gorselYukle(String yol, int isParcacigi, int enCokParca) {
    synchronized (uretimKilidi) {
      long h;
      synchronized (tutamakKilidi) {
        h = tutamak;
      }
      if (h == 0) return "Önce yapay zekâ modeli yüklenmeli.";
      gorselYuklu = false;
      boolean oldu;
      try {
        oldu = nGorselYukle(h, b(yol), isParcacigi, enCokParca);
      } catch (Throwable e) {
        return "Görme dosyası yüklenemedi: " + e;
      }
      if (!oldu) {
        String neden = m(nSonHata()).trim();
        return "Görme dosyası yüklenemedi" + (neden.isEmpty() ? " (dosya bozuk, eksik ya da bu modelle uyumsuz olabilir)." : ": " + kisalt(neden, 300));
      }
      gorselYuklu = true;
      return null;
    }
  }

  /** Görsel bölümü bellekten çıkarır (metin modeli kalır). */
  public void gorselBosalt() {
    synchronized (uretimKilidi) {
      gorselYuklu = false;
      long h;
      synchronized (tutamakKilidi) {
        h = tutamak;
      }
      if (h != 0) nGorselBosalt(h);
    }
  }

  @Override
  public boolean gorur() {
    return gorselYuklu && hazir();
  }

  /** Son görüntünün modelde kapladığı parça sayısı (hız ayarı için). */
  public int sonGorselParca() {
    synchronized (uretimKilidi) {
      synchronized (tutamakKilidi) {
        return tutamak == 0 ? 0 : nSonGorselParca(tutamak);
      }
    }
  }

  @Override
  public String uretGorsel(String sistem, String soru, byte[] goruntu, int enCokSozcuk, Akis akis) throws IOException {
    if (goruntu == null || goruntu.length == 0) throw new IOException("görüntü yok");
    synchronized (uretimKilidi) {
      long h = tutamakAl();
      if (!gorselYuklu) throw new IOException("görsel model yüklü değil");
      int parca = Math.max(8, Math.min(1024, enCokSozcuk * 4 + 24));
      byte[] c;
      try {
        c = nUretGorsel(h, b(sistem), b(tek(soru)), goruntu, parca, sicaklik, topP, topK, tekrarCezasi, tohum, akis == null ? null : new Toplayici(akis));
      } catch (Throwable e) {
        throw new IOException("model çalışırken hata: " + e);
      }
      if (c == null) throw new IOException(m(nSonHata()));
      return temizle(m(c));
    }
  }

  @Override
  public boolean hazir() {
    synchronized (tutamakKilidi) {
      return tutamak != 0;
    }
  }

  /** Yüklü modelin kısa tanımı (adı, boyutu, bağlamı); yüklü değilse boş. */
  public String bilgi() {
    return hazir() ? bilgi : "";
  }

  /**
   * Son istekte modelin gerçekten işlediği istem parçası sayısı. Kişilik ve bellek metni değişmediyse bu sayı küçük
   * kalır (o bölüm modelin belleğinde durur ya da kayıtlı duruma dönülür); cevabın gecikmesini bu belirler.
   */
  public int sonIslenenParca() {
    synchronized (uretimKilidi) {
      synchronized (tutamakKilidi) {
        return tutamak == 0 ? 0 : nSonIslenen(tutamak);
      }
    }
  }

  /** Modele gidecek istemin tam metni (sınama ve hata ayıklama için). */
  public String istem(String sistem, String kullanici) throws IOException {
    return istem(sistem, null, kullanici);
  }

  public String istem(String sistem, java.util.List<String> gecmis, String kullanici) throws IOException {
    synchronized (uretimKilidi) {
      long h = tutamakAl();
      return m(nIstem(h, b(sistem), b(konusma(gecmis, kullanici))));
    }
  }

  /** Sözleri yerel katmanın beklediği biçimde dizer (0x1E ile ayrılmış; robotun eski cevapları istenen biçimde "CEVAP:" ile). */
  static String konusma(java.util.List<String> gecmis, String kullanici) {
    StringBuilder x = new StringBuilder();
    if (gecmis != null) {
      for (int i = 0; i + 1 < gecmis.size(); i += 2) {
        x.append(tek(gecmis.get(i))).append('\u001e').append("CEVAP: ").append(tek(gecmis.get(i + 1))).append('\u001e');
      }
    }
    return x.append(tek(kullanici)).toString();
  }

  private static String tek(String s) {
    return (s == null ? "" : s).replace('\u001e', ' ');
  }

  private long tutamakAl() throws IOException {
    synchronized (tutamakKilidi) {
      if (tutamak == 0) throw new IOException("model yüklü değil");
      return tutamak;
    }
  }

  /** Yerel katmandan gelen parçaları biriktirir; tamamlanmış harflere kadar olan metni akış dinleyicisine verir. */
  static final class Toplayici {
    private final java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
    private final Akis akis;

    Toplayici(Akis akis) {
      this.akis = akis;
    }

    /** Yerel katman çağırır (adı ve imzası kopek_llama.cpp'de geçer). Dinleyicinin hatası üretimi bozmaz. */
    void parca(byte[] p) {
      try {
        if (p == null || p.length == 0) return;
        b.write(p, 0, p.length);
        byte[] hepsi = b.toByteArray();
        akis.metin(temizle(new String(hepsi, 0, tamHarfSonu(hepsi), StandardCharsets.UTF_8)));
      } catch (Throwable e) {
        // akışı izleyen taraf hata verirse cevap yine de üretilir; sonunda tamamı döner
      }
    }
  }

  /** UTF-8 dizisinde yarım kalmış son harften önceki uzunluk (parça sınırı harfin ortasına denk gelebilir). */
  public static int tamHarfSonu(byte[] x) {
    int n = x.length;
    for (int geri = 1; geri <= 4 && geri <= n; geri++) {
      int bayt = x[n - geri] & 0xFF;
      if ((bayt & 0xC0) == 0x80) continue;  // devam baytı: harfin başını ara
      int gereken = bayt >= 0xF0 ? 4 : bayt >= 0xE0 ? 3 : bayt >= 0xC0 ? 2 : 1;
      return gereken > geri ? n - geri : n;
    }
    return n;
  }

  @Override
  public String uret(String sistem, java.util.List<String> gecmis, String kullanici, int enCokSozcuk, Akis akis) throws IOException {
    synchronized (uretimKilidi) {
      long h = tutamakAl();
      // Türkçede bir sözcük ortalama üç dört parçaya bölünür; satır etiketleri için de pay bırakılır.
      int parca = Math.max(8, Math.min(1024, enCokSozcuk * 4 + 24));
      byte[] c;
      try {
        c = nUret(h, b(sistem), b(konusma(gecmis, kullanici)), parca, sicaklik, topP, topK, tekrarCezasi, tohum, akis == null ? null : new Toplayici(akis));
      } catch (Throwable e) {
        throw new IOException("model çalışırken hata: " + e);
      }
      if (c == null) throw new IOException(m(nSonHata()));
      return temizle(m(c));
    }
  }

  /** Yarım kalmış son harfi, düşünme bloklarını ve baştaki sondaki boşlukları atar. */
  static String temizle(String s) {
    int son = s.length();
    while (son > 0 && s.charAt(son - 1) == '\uFFFD') son--;  // parça sınırında yarım kalmış UTF-8
    s = s.substring(0, son);
    for (int a; (a = s.indexOf("<think>")) >= 0; ) {
      int k = s.indexOf("</think>", a);
      s = k < 0 ? s.substring(0, a) : s.substring(0, a) + s.substring(k + 8);
    }
    int k = s.indexOf("</think>");  // açılışı istemde kalmış blok
    if (k >= 0) s = s.substring(k + 8);
    return s.trim();
  }

  private static String kisalt(String s, int n) {
    return s.length() > n ? s.substring(0, n) + "…" : s;
  }

  /** Süren üretimi keser (başka iş parçacığından çağrılır); o üretim IOException("durduruldu") ile biter. */
  public void durdur() {
    synchronized (tutamakKilidi) {
      if (tutamak != 0) nDurdur(tutamak);
    }
  }

  /** Modeli bellekten çıkarır. Süren üretim varsa önce kesilir. */
  public void bosalt() {
    durdur();
    synchronized (uretimKilidi) {
      long h;
      synchronized (tutamakKilidi) {
        h = tutamak;
        tutamak = 0;
      }
      bilgi = "";
      gorselYuklu = false;
      if (h != 0) nBosalt(h);
    }
  }
}
