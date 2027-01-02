package kopek.bellek;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import kopek.Depo;

/**
 * Robotun kişi ve mekân belleği: tanıdığı kişiler hakkında kısa bilgiler, onlarla yaptığı sohbetlerin
 * özetleri, öğrendiği mekânlar ve aileyle ilgili genel notlar. Hepsi telefonda durur.
 */
public final class Bellek {
  public static final class Kisi {
    public final String ad;
    public final List<String> bilgiler = new ArrayList<>();
    public final List<String> sohbetler = new ArrayList<>();  // "31.12.2026: ..." biçiminde özetler
    public long sonGorulme;

    Kisi(String ad) {
      this.ad = ad;
    }
  }

  private static final int BILGI_SINIRI = 30, SOHBET_SINIRI = 20, NOT_SINIRI = 40, MEKAN_SINIRI = 20;
  private final Depo depo;
  private final int enCokKisi;
  private final Map<String, Kisi> kisiler = new LinkedHashMap<>();
  private final Map<String, List<String>> mekanlar = new LinkedHashMap<>();
  private final List<String> notlar = new ArrayList<>();
  /** Yerlerin görünüşü: robot o yere bakarken modelin yazdığı kısa tarif (yeri sonradan görerek tanımak için). */
  private final Map<String, String> gorunusler = new LinkedHashMap<>();

  public Bellek(Depo depo, int enCokKisi) {
    this.depo = depo;
    this.enCokKisi = enCokKisi;
    yukle();
  }

  private static String temiz(String s, int enCok) {
    if (s == null) return "";
    String t = s.replace('\t', ' ').replace('\n', ' ').replace('\r', ' ').trim();
    return t.length() > enCok ? t.substring(0, enCok).trim() : t;
  }

  private static String anahtar(String ad) {
    return temiz(ad, 40).replace("I", "ı").replace("İ", "i").toLowerCase(Locale.ROOT);
  }

  public synchronized Kisi kisi(String ad) {
    return ad == null ? null : kisiler.get(anahtar(ad));
  }

  public synchronized List<Kisi> kisiler() {
    return new ArrayList<>(kisiler.values());
  }

  /** Kişiyi (yoksa) ekler. Yer kalmadıysa null döner. */
  public synchronized Kisi kisiEkle(String ad) {
    String a = temiz(ad, 40);
    if (a.isEmpty()) return null;
    Kisi k = kisiler.get(anahtar(a));
    if (k != null) return k;
    if (kisiler.size() >= enCokKisi) return null;
    k = new Kisi(a);
    kisiler.put(anahtar(a), k);
    kaydet();
    return k;
  }

  public synchronized boolean kisiUnut(String ad) {
    if (ad == null || kisiler.remove(anahtar(ad)) == null) return false;
    kaydet();
    return true;
  }

  public synchronized void goruldu(String ad, long simdiMs) {
    Kisi k = kisi(ad);
    if (k == null) return;
    k.sonGorulme = simdiMs;
    kaydet();
  }

  private static boolean ekle(List<String> l, String s, int sinir) {
    if (s.isEmpty()) return false;
    for (String x : l) if (x.equalsIgnoreCase(s)) return false;
    if (l.size() >= sinir) l.remove(0);  // en eskisi çıkar
    l.add(s);
    return true;
  }

  /** Kişi hakkında kısa kalıcı bilgi ("çayı şekersiz içer"). Kişi tanınmıyorsa false. */
  public synchronized boolean bilgiEkle(String ad, String bilgi) {
    Kisi k = kisi(ad);
    if (k == null || !ekle(k.bilgiler, temiz(bilgi, 160), BILGI_SINIRI)) return false;
    kaydet();
    return true;
  }

  public synchronized boolean sohbetEkle(String ad, long tarihMs, String ozet) {
    Kisi k = kisi(ad);
    String o = temiz(ozet, 240);
    if (k == null || o.isEmpty()) return false;
    String satir = new SimpleDateFormat("dd.MM.yyyy", Locale.ROOT).format(new Date(tarihMs)) + ": " + o;
    if (k.sohbetler.size() >= SOHBET_SINIRI) k.sohbetler.remove(0);
    k.sohbetler.add(satir);
    kaydet();
    return true;
  }

  /** Aileyle ilgili, belli bir kişiye bağlı olmayan not. */
  public synchronized boolean notEkle(String not) {
    if (!ekle(notlar, temiz(not, 160), NOT_SINIRI)) return false;
    kaydet();
    return true;
  }

  public synchronized List<String> notlar() {
    return new ArrayList<>(notlar);
  }

  public synchronized boolean mekanEkle(String ad) {
    String a = temiz(ad, 40);
    if (a.isEmpty() || mekanlar.containsKey(anahtar(a))) return !a.isEmpty();
    if (mekanlar.size() >= MEKAN_SINIRI) return false;
    List<String> l = new ArrayList<>();
    l.add(a);  // ilk öğe görünen ad, sonrakiler notlar
    mekanlar.put(anahtar(a), l);
    kaydet();
    return true;
  }

  public synchronized boolean mekanNotu(String ad, String not) {
    List<String> l = ad == null ? null : mekanlar.get(anahtar(ad));
    if (l == null || !ekle(l, temiz(not, 160), 12)) return false;
    kaydet();
    return true;
  }

  public synchronized boolean mekanUnut(String ad) {
    if (ad == null || mekanlar.remove(anahtar(ad)) == null) return false;
    gorunusler.remove(anahtar(ad));
    kaydet();
    return true;
  }

  /** Bilinen bir yerin görünüş tarifini yazar (öncekinin yerine geçer). Yer bilinmiyorsa ya da tarif boşsa false. */
  public synchronized boolean mekanGorunusu(String ad, String tarif) {
    String t = temiz(tarif, 300);
    if (ad == null || t.isEmpty() || !mekanlar.containsKey(anahtar(ad))) return false;
    gorunusler.put(anahtar(ad), t);
    kaydet();
    return true;
  }

  /** Görünüşü bilinen yerler: görünen ad → tarif (öğrenilme sırasıyla). */
  public synchronized Map<String, String> mekanGorunusleri() {
    Map<String, String> g = new LinkedHashMap<>();
    for (Map.Entry<String, List<String>> e : mekanlar.entrySet()) {
      String t = gorunusler.get(e.getKey());
      if (t != null) g.put(e.getValue().get(0), t);
    }
    return g;
  }

  public synchronized List<String> mekanAdlari() {
    List<String> l = new ArrayList<>();
    for (List<String> m : mekanlar.values()) l.add(m.get(0));
    return l;
  }

  /**
   * Yapay zekâ modeline verilecek kısa bellek özeti: konuşulan kişi, onunla ilgili bilgiler ve son sohbetler,
   * bulunulan yer, aile notları. En yeni bilgiler önceliklidir; enCokKarakter aşılmaz.
   */
  public synchronized String ozet(String kisiAdi, String mekanAdi, int enCokKarakter) {
    StringBuilder b = new StringBuilder();
    Kisi k = kisi(kisiAdi);
    if (k != null) {
      b.append("Konuştuğun kişi: ").append(k.ad).append(".\n");
      for (int i = k.bilgiler.size() - 1, n = 0; i >= 0 && n < 8; i--, n++) b.append("- ").append(k.ad).append(" kendisi için şunu söyledi: \"").append(k.bilgiler.get(i)).append("\"\n");
      for (int i = k.sohbetler.size() - 1, n = 0; i >= 0 && n < 3; i--, n++) b.append("- Önceki sohbet (").append(k.sohbetler.get(i)).append(")\n");
    } else {
      b.append("Konuştuğun kişiyi sesinden tanıyamadın.\n");
    }
    List<String> m = mekanAdi == null ? null : mekanlar.get(anahtar(mekanAdi));
    if (m != null) {
      b.append("Bulunduğun yer: ").append(m.get(0)).append(".\n");
      for (int i = 1; i < m.size(); i++) b.append("- ").append(m.get(0)).append(": ").append(m.get(i)).append('\n');
    }
    if (!kisiler.isEmpty()) {
      b.append("Tanıdığın kişiler: ");
      int n = 0;
      for (Kisi x : kisiler.values()) b.append(n++ > 0 ? ", " : "").append(x.ad);
      b.append(".\n");
    }
    for (int i = notlar.size() - 1, n = 0; i >= 0 && n < 5; i--, n++) b.append("- Not: ").append(notlar.get(i)).append('\n');
    return b.length() > enCokKarakter ? b.substring(0, enCokKarakter) : b.toString();
  }

  // Kayıt satırları: K ad sonGörülme · B ad bilgi · S ad özet · M mekân · N mekân not · V mekân görünüş · G genel not (sekmeyle ayrılır)
  private void kaydet() {
    StringBuilder b = new StringBuilder();
    for (Kisi k : kisiler.values()) {
      b.append("K\t").append(k.ad).append('\t').append(k.sonGorulme).append('\n');
      for (String s : k.bilgiler) b.append("B\t").append(k.ad).append('\t').append(s).append('\n');
      for (String s : k.sohbetler) b.append("S\t").append(k.ad).append('\t').append(s).append('\n');
    }
    for (List<String> m : mekanlar.values()) {
      b.append("M\t").append(m.get(0)).append('\n');
      for (int i = 1; i < m.size(); i++) b.append("N\t").append(m.get(0)).append('\t').append(m.get(i)).append('\n');
    }
    for (Map.Entry<String, List<String>> e : mekanlar.entrySet()) {
      String t = gorunusler.get(e.getKey());
      if (t != null) b.append("V\t").append(e.getValue().get(0)).append('\t').append(t).append('\n');
    }
    for (String s : notlar) b.append("G\t").append(s).append('\n');
    depo.yaz(b.toString());
  }

  private void yukle() {
    String metin = depo.oku();
    if (metin == null) return;
    for (String satir : metin.split("\n")) {
      String[] a = satir.split("\t", -1);
      try {
        if (a[0].equals("K") && a.length >= 2 && kisiler.size() < enCokKisi && !temiz(a[1], 40).isEmpty()) {
          Kisi k = new Kisi(temiz(a[1], 40));
          if (a.length >= 3) k.sonGorulme = Long.parseLong(a[2].trim());
          kisiler.put(anahtar(k.ad), k);
        } else if (a[0].equals("B") && a.length >= 3 && kisiler.containsKey(anahtar(a[1]))) {
          ekle(kisiler.get(anahtar(a[1])).bilgiler, temiz(a[2], 160), BILGI_SINIRI);
        } else if (a[0].equals("S") && a.length >= 3 && kisiler.containsKey(anahtar(a[1]))) {
          ekle(kisiler.get(anahtar(a[1])).sohbetler, temiz(a[2], 260), SOHBET_SINIRI);
        } else if (a[0].equals("M") && a.length >= 2 && mekanlar.size() < MEKAN_SINIRI && !temiz(a[1], 40).isEmpty()) {
          List<String> l = new ArrayList<>();
          l.add(temiz(a[1], 40));
          mekanlar.put(anahtar(a[1]), l);
        } else if (a[0].equals("N") && a.length >= 3 && mekanlar.containsKey(anahtar(a[1]))) {
          ekle(mekanlar.get(anahtar(a[1])), temiz(a[2], 160), 13);
        } else if (a[0].equals("V") && a.length >= 3 && mekanlar.containsKey(anahtar(a[1])) && !temiz(a[2], 300).isEmpty()) {
          gorunusler.put(anahtar(a[1]), temiz(a[2], 300));
        } else if (a[0].equals("G") && a.length >= 2) {
          ekle(notlar, temiz(a[1], 160), NOT_SINIRI);
        }
      } catch (RuntimeException e) {
        // bozuk satır atlanır
      }
    }
  }
}
