package kopek.komut;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import kopek.Depo;

/**
 * Sözle öğretme: "zıpla dediğimde dans et" (yeni söz ya da çok adımlı görev), "adın Karabaş olsun" (hitap),
 * "zıpla komutunu unut", "yanlış anladın" (son öğrenileni geri al). Öğrenilenler ayrı bir kayıtta durur;
 * hazır komut tablosuna dokunulmaz. Dur, Evet ve Hayır'ın anlamı öğretmeyle değiştirilemez.
 */
public final class Ogrenme {
  public static final class Yanit {
    /** "Komut" (olağan cümle; sonuc dolu) ya da öğretme sonucu: Öğrenildi, Reddedildi, Sorar, Unutuldu, Bulunamadı, Geri alındı, Öğrenilemedi. */
    public final String tur;
    public final String mesaj;
    public final Cozucu.Sonuc sonuc;
    /** Robotun adı değiştiyse yeni ad (karta da yazılmalı); değişmediyse null. */
    public final String ad;

    Yanit(String tur, String mesaj, Cozucu.Sonuc sonuc) {
      this(tur, mesaj, sonuc, null);
    }

    Yanit(String tur, String mesaj, Cozucu.Sonuc sonuc, String ad) {
      this.tur = tur;
      this.mesaj = mesaj;
      this.sonuc = sonuc;
      this.ad = ad;
    }
  }

  private static final Set<String> KORUMALI = new HashSet<>(Arrays.asList("Dur", "Evet", "Hayır"));
  private static final Set<String> GERI = new HashSet<>(Arrays.asList("öyle değil", "yanlış anladın", "onu kastetmedim", "yanlış öğrendin"));
  private static final Pattern OGRET = Pattern.compile("^(.+?) (dediğimde|dediğim zaman|deyince|dersem|diyince) (.+)$");
  private static final Pattern AD1 = Pattern.compile("^(?:senin )?(?:ad|ism)(?:ın|ınız|in|iniz) (.+) olsun$");
  private static final Pattern AD2 = Pattern.compile("^(?:sana|size) (.+) (?:diyeceğim|diyorum|diyelim|diyeyim)$");
  private static final Pattern UNUT = Pattern.compile("^(.+?) (komutunu|sözünü|görevini|adını) unut$");
  private static final String GOREV = "▶ ";

  private final Cozucu cozucu;
  private final Depo depo;
  private static final String AD_IZI = "\u0001ad";
  private String robotAdi = "", oncekiAd = "";
  private final List<String> adSoylenisleri = new ArrayList<>();  // adın konuşma tanımada duyulan başka biçimleri
  private final Map<String, String> sozler = new LinkedHashMap<>();
  private final Map<String, List<Cozucu.Komut>> gorevler = new LinkedHashMap<>();
  private final List<String> gecmis = new ArrayList<>();
  private final Map<String, List<String>> aday = new LinkedHashMap<>();

  public Ogrenme(Cozucu cozucu, Depo depo) {
    this.cozucu = cozucu;
    this.depo = depo;
    yukle();
  }

  public static String temiz(String s) {
    return String.join(" ", Cozucu.sozcukler(s));
  }

  /** Önce öğretme kalıplarına bakar, sonra olağan çözümlemeye gider. */
  public synchronized Yanit dinle(String cumle, boolean soruBekliyor) {
    String t = temiz(cumle);
    if (GERI.contains(t)) return geriAl();
    Matcher m = UNUT.matcher(t);
    if (m.matches()) return unut(m.group(1));
    m = OGRET.matcher(t);
    if (m.matches()) {
      Cozucu.Sonuc r = cozucu.coz(m.group(3));
      if (!r.otomatik() || r.komutlar.isEmpty()) return new Yanit("Öğrenilemedi", "Bunu öğrenemedim; ikinci kısmı bildiğim komutlarla söyler misin?", null);
      return sozOgren(m.group(1), ac(r.komutlar));
    }
    m = AD1.matcher(t);
    if (!m.matches()) m = AD2.matcher(t);
    if (m.matches()) return adAta(m.group(1));
    Cozucu.Sonuc r = cozucu.coz(cumle, soruBekliyor);
    return new Yanit("Komut", "", new Cozucu.Sonuc(r.karar, ac(r.komutlar), r.not));
  }

  /** Görev adlarını adımlarına açar. */
  public synchronized List<Cozucu.Komut> ac(List<Cozucu.Komut> komutlar) {
    List<Cozucu.Komut> c = new ArrayList<>();
    for (Cozucu.Komut k : komutlar) {
      List<Cozucu.Komut> adimlar = k.ad.startsWith(GOREV) ? gorevler.get(k.ad.substring(GOREV.length())) : null;
      if (adimlar != null) c.addAll(adimlar);
      else c.add(k);
    }
    return c;
  }

  /** x: yeni söyleyiş; komutlar: karşılığı. Tek yalın komutsa eş anlamlı söz, değilse görev olur. */
  public synchronized Yanit sozOgren(String x, List<Cozucu.Komut> komutlar) {
    x = temiz(x);
    List<String> k = cozucu.kalip(x);
    if (k.isEmpty() || komutlar.isEmpty()) return new Yanit("Öğrenilemedi", "Bunu öğrenemedim.", null);
    if (k.contains("dur")) return new Yanit("Reddedildi", "İçinde dur geçen bir söz öğretilemez; dur her zaman dur demektir.", null);
    Cozucu.Sonuc var = cozucu.coz(x);
    if (var.otomatik() && !var.komutlar.isEmpty()) {
      String eski = var.komutlar.get(0).ad;
      if (KORUMALI.contains(eski)) return new Yanit("Reddedildi", "Bu sözün anlamı değiştirilemez.", null);
      return new Yanit("Sorar", "Bu sözü zaten biliyorum. Değiştirmek için önce " + x + " komutunu unut de.", null);
    }
    Cozucu.Komut ilk = komutlar.get(0);
    if (komutlar.size() == 1 && ilk.parametreler.isEmpty() && ilk.metin.isEmpty() && !ilk.ad.startsWith(GOREV)) {
      cozucu.sozEkle(k, ilk.ad);
      sozler.put(x, ilk.ad);
    } else {
      gorevler.put(x, new ArrayList<>(komutlar));
      cozucu.sozEkle(k, GOREV + x);
    }
    gecmis.add(x);
    kaydet();
    return new Yanit("Öğrenildi", "Tamam, öğrendim: " + x + ".", null);
  }

  /** Türkçe büyük harfle başlatır: "inci" → "İnci", "ışık" → "Işık". */
  public static String buyukHarf(String s) {
    StringBuilder b = new StringBuilder();
    for (String w : s.split(" ")) {
      if (w.isEmpty()) continue;
      char c = w.charAt(0);
      String ilk = c == 'i' ? "İ" : c == 'ı' ? "I" : String.valueOf(c).toUpperCase(java.util.Locale.ROOT);
      if (b.length() > 0) b.append(' ');
      b.append(ilk).append(w.substring(1));
    }
    return b.toString();
  }

  private void adIzleriniSil() {
    if (!robotAdi.isEmpty()) cozucu.hitapSil(cozucu.kalip(robotAdi));
    for (String d : adSoylenisleri) cozucu.hitapSil(cozucu.kalip(d));
    adSoylenisleri.clear();
  }

  private boolean adOlabilir(String x) {
    List<String> k = cozucu.kalip(x);
    if (k.isEmpty() || k.size() > 3 || x.length() > 30 || k.contains("dur")) return false;
    String tur = cozucu.kalipTuru(k);
    if (tur != null && !tur.equals("YOK")) return false;  // komut ya da bağlaç ad olamaz
    Cozucu.Sonuc r = cozucu.coz(x);
    return !(r.otomatik() && !r.komutlar.isEmpty()) && !r.karar.equals("Sorar");
  }

  private Yanit adKoy(String x, boolean iz) {
    x = temiz(x);
    if (x.equals(robotAdi)) return new Yanit("Öğrenildi", "Adım zaten " + buyukHarf(x) + ".", null, buyukHarf(x));
    if (!adOlabilir(x)) return new Yanit("Reddedildi", "Bu bir komut sözü ya da çok uzun; ad olamaz.", null);
    adIzleriniSil();
    if (iz) {
      oncekiAd = robotAdi;
      gecmis.remove(AD_IZI);
      gecmis.add(AD_IZI);
    }
    robotAdi = x;
    cozucu.hitapEkle(cozucu.kalip(x));
    kaydet();
    return new Yanit("Öğrenildi", "Tamam, bundan sonra adım " + buyukHarf(x) + ".", null, buyukHarf(x));
  }

  /** Robota ad verir (ayarlardan ya da "adın Pamuk olsun" diyerek). Ad, seslenirken hitap sayılır: "Pamuk gel". */
  public synchronized Yanit adAta(String x) {
    return adKoy(x, true);
  }

  /** Adın konuşma tanımada duyulan biçimini de ada bağlar (ör. "Karabaş" yerine "kara baş" duyuluyorsa). */
  public synchronized Yanit adSoylenisiEkle(String duyulan) {
    String x = temiz(duyulan);
    if (robotAdi.isEmpty()) return new Yanit("Reddedildi", "Önce bana bir ad ver.", null);
    if (x.equals(robotAdi) || adSoylenisleri.contains(x)) return new Yanit("Öğrenildi", "Bunu zaten adım olarak biliyorum.", null);
    if (!adOlabilir(x)) return new Yanit("Reddedildi", "Bunu ad olarak öğrenemem; bir komuta benziyor.", null);
    if (adSoylenisleri.size() >= 6) adSoylenisleri.remove(0);
    adSoylenisleri.add(x);
    cozucu.hitapEkle(cozucu.kalip(x));
    kaydet();
    return new Yanit("Öğrenildi", "Tamam, böyle seslenince de bana dediğini anlayacağım.", null);
  }

  /** Robotun adı (büyük harfle başlar); ad verilmemişse boş metin. */
  public synchronized String robotAdi() {
    return buyukHarf(robotAdi);
  }

  public synchronized Yanit unut(String x) {
    x = temiz(x);
    if (!robotAdi.isEmpty() && x.equals(robotAdi)) {
      adIzleriniSil();
      robotAdi = "";
      gecmis.remove(AD_IZI);
      kaydet();
      return new Yanit("Unutuldu", "Adımı unuttum.", null);
    }
    if (sozler.remove(x) == null && gorevler.remove(x) == null) return new Yanit("Bulunamadı", "Bunu ben sonradan öğrenmedim; hazır komutlar silinmez.", null);
    cozucu.sozSil(cozucu.kalip(x));
    gecmis.remove(x);
    kaydet();
    return new Yanit("Unutuldu", "Unuttum: " + x + ".", null);
  }

  public synchronized Yanit geriAl() {
    if (gecmis.isEmpty()) return new Yanit("Bulunamadı", "Geri alınacak bir şey yok.", null);
    String son = gecmis.get(gecmis.size() - 1);
    if (son.equals(AD_IZI)) {  // son öğrenilen addı: öncekine dön
      gecmis.remove(AD_IZI);
      String eski = oncekiAd;
      adIzleriniSil();
      robotAdi = "";
      oncekiAd = "";
      if (!eski.isEmpty()) adKoy(eski, false);
      kaydet();
      return new Yanit("Geri alındı", eski.isEmpty() ? "Geri aldım; artık bir adım yok." : "Geri aldım; adım yine " + buyukHarf(eski) + ".", null,
          eski.isEmpty() ? null : buyukHarf(eski));
    }
    Yanit y = unut(son);
    return new Yanit("Geri alındı", "Geri aldım. " + y.mesaj, null);
  }

  /** Listede olmayan cümleyi yapay zekâ bir komuta çevirdi. Aynı sonuç ikinci kez gelince kural olur. */
  public synchronized Yanit modelSonucu(String cumle, String komut) {
    String x = temiz(cumle);
    List<String> l = aday.get(x);
    if (l == null) aday.put(x, l = new ArrayList<>());
    l.add(komut);
    if (Collections.frequency(l, komut) >= 2) {
      aday.remove(x);
      return sozOgren(x, Collections.singletonList(new Cozucu.Komut(komut, Collections.<String>emptyList(), "")));
    }
    if (aday.size() > 200) aday.remove(aday.keySet().iterator().next());
    return new Yanit("Aday", "", null);
  }

  public synchronized List<String> gorevAdlari() {
    return new ArrayList<>(gorevler.keySet());
  }

  public synchronized List<Cozucu.Komut> gorev(String ad) {
    return gorevler.get(temiz(ad));
  }

  public synchronized int ogrenilenSayisi() {
    return (robotAdi.isEmpty() ? 0 : 1) + adSoylenisleri.size() + sozler.size() + gorevler.size();
  }

  // ------------------------------------------------------------------ kalıcı kayıt
  // Satırlar: A<sekme>robotun adı · D<sekme>adın duyulan biçimi · S<sekme>söz<sekme>komut · G<sekme>söz<sekme>adım;adım (adım = ad|p1,p2|metin, ayraçlar görünmez karakter)

  private static final String A1 = "\u001f", A2 = "\u001e", A3 = "\u001d";

  private void kaydet() {
    StringBuilder b = new StringBuilder();
    if (!robotAdi.isEmpty()) b.append("A\t").append(robotAdi).append('\n');
    for (String d : adSoylenisleri) b.append("D\t").append(d).append('\n');
    for (Map.Entry<String, String> e : sozler.entrySet()) b.append("S\t").append(e.getKey()).append('\t').append(e.getValue()).append('\n');
    for (Map.Entry<String, List<Cozucu.Komut>> e : gorevler.entrySet()) {
      List<String> adimlar = new ArrayList<>();
      for (Cozucu.Komut k : e.getValue()) adimlar.add(k.ad + A2 + String.join(A3, k.parametreler) + A2 + k.metin);
      b.append("G\t").append(e.getKey()).append('\t').append(String.join(A1, adimlar)).append('\n');
    }
    depo.yaz(b.toString());
  }

  private void yukle() {
    String m = depo.oku();
    if (m == null) return;
    for (String satir : m.split("\n")) {
      String[] a = satir.split("\t", -1);
      try {
        if (a[0].equals("A") && a.length >= 2 && robotAdi.isEmpty() && adOlabilir(a[1])) {
          robotAdi = temiz(a[1]);
          cozucu.hitapEkle(cozucu.kalip(robotAdi));
        } else if ((a[0].equals("D") || a[0].equals("H")) && a.length >= 2 && adOlabilir(a[1])) {
          adSoylenisleri.add(temiz(a[1]));
          cozucu.hitapEkle(cozucu.kalip(a[1]));
        } else if (a[0].equals("S") && a.length >= 3 && !cozucu.kalip(a[1]).contains("dur")) {
          cozucu.sozEkle(cozucu.kalip(a[1]), a[2]);
          sozler.put(a[1], a[2]);
        } else if (a[0].equals("G") && a.length >= 3 && !cozucu.kalip(a[1]).contains("dur")) {
          List<Cozucu.Komut> adimlar = new ArrayList<>();
          for (String s : a[2].split(A1)) {
            String[] p = s.split(A2, -1);
            if (p.length < 3 || p[0].isEmpty()) continue;
            adimlar.add(new Cozucu.Komut(p[0], p[1].isEmpty() ? Collections.<String>emptyList() : Arrays.asList(p[1].split(A3)), p[2]));
          }
          if (adimlar.isEmpty()) continue;
          gorevler.put(a[1], adimlar);
          cozucu.sozEkle(cozucu.kalip(a[1]), GOREV + a[1]);
        }
      } catch (RuntimeException e) {
        // bozuk satır atlanır; kayıt dosyası uygulamayı çökertmemeli
      }
    }
  }
}
