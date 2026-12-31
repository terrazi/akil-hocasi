package kopek.komut;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.Reader;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Kural katmanı: söylenen cümlenin içinden hazır komutları seçer (yapay zekâ modeli gerekmez).
 * Hitap ve dolgu sözlerini atar, eylem çekimlerini köke indirir ("gelir misin" → "gel"),
 * sayıları ve birimleri parametre olarak ayırır, "sonra" ile bağlanan komutları sıraya koyar.
 * Kararlar: Otomatik (komut uygulanır), Sorar (belirsiz), Hazır yanıt (yalnızca hitap), Model (yapay zekâya gider).
 */
public final class Cozucu {

  public static final class Komut {
    public final String ad;
    public final List<String> parametreler;
    public final String metin;

    public Komut(String ad, List<String> parametreler, String metin) {
      this.ad = ad;
      this.parametreler = parametreler;
      this.metin = metin;
    }

    @Override
    public String toString() {
      return ad + "[" + String.join(",", parametreler) + "]{" + metin + "}";
    }
  }

  public static final class Sonuc {
    public final String karar;
    public final List<Komut> komutlar;
    public final String not;

    Sonuc(String karar, List<Komut> komutlar, String not) {
      this.karar = karar;
      this.komutlar = komutlar;
      this.not = not;
    }

    public boolean otomatik() {
      return "Otomatik".equals(karar);
    }
  }

  /** Tablodaki bir komutun tanımı. */
  public static final class Tanim {
    public final String grup, ad, kod;
    public final List<String> soyleyisler;

    Tanim(String grup, String ad, String kod, List<String> soyleyisler) {
      this.grup = grup;
      this.ad = ad;
      this.kod = kod;
      this.soyleyisler = soyleyisler;
    }
  }

  private static final class Giris {
    final String tur;  // KOMUT, BAG, YOK, SOR
    final String deger;

    Giris(String tur, String deger) {
      this.tur = tur;
      this.deger = deger;
    }
  }

  private static final class Parca {
    final String tur;
    final String deger;
    final List<String> sozcukler;

    Parca(String tur, String deger, List<String> sozcukler) {
      this.tur = tur;
      this.deger = deger;
      this.sozcukler = sozcukler;
    }
  }

  private static final String UNLU = "aeıioöuü", KALIN = "aıou";
  private static final Map<String, Integer> SAYI = new HashMap<>();
  private static final Set<String> BIRIM = new HashSet<>(Arrays.asList("metre", "santim", "santimetre", "adım", "saniye",
      "dakika", "saat", "derece", "tur", "kez", "kere", "defa"));
  private static final Set<String> ZAMAN = new HashSet<>(Arrays.asList("saniye", "dakika", "saat"));
  private static final Set<String> GENIS_IR = new HashSet<>(Arrays.asList("gel", "dur", "kal", "ver", "ol", "al", "bil", "bul",
      "gör", "öl", "var", "vur", "san"));
  private static final Map<String, String> GENIS_OZEL = new HashMap<>(), YUMUSAK = new HashMap<>();

  static {
    String[] ad = {"sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on", "yirmi", "otuz", "kırk",
        "elli", "altmış", "yetmiş", "seksen", "doksan", "yüz"};
    int[] deger = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    for (int i = 0; i < ad.length; i++) SAYI.put(ad[i], deger[i]);
    GENIS_OZEL.put("git", "gider");
    GENIS_OZEL.put("et", "eder");
    GENIS_OZEL.put("kaydet", "kaydeder");
    GENIS_OZEL.put("reddet", "reddeder");
    GENIS_OZEL.put("vazgeç", "vazgeçer");
    GENIS_OZEL.put("de", "der");
    YUMUSAK.put("git", "gid");
    YUMUSAK.put("et", "ed");
    YUMUSAK.put("kaydet", "kayded");
    YUMUSAK.put("reddet", "redded");
  }

  private final List<Tanim> tanimlar = new ArrayList<>();
  private final Map<String, String> yuvali = new HashMap<>();
  private final Set<String> serbestMetin = new HashSet<>(), onay = new HashSet<>();
  private final LinkedHashMap<List<String>, Giris> sozluk = new LinkedHashMap<>();
  private final List<Map.Entry<List<String>, String>> komutKaliplari = new ArrayList<>();
  private final Set<String> dolgu = new HashSet<>(), olumsuz = new HashSet<>(), aktarma = new HashSet<>();
  private final Map<String, String> tek = new HashMap<>(), ulacTablo = new HashMap<>();
  private final Map<List<String>, String> cift = new HashMap<>();
  private int enUzun = 1;

  /** Komut tablosunu (komutlar.tsv) okur. */
  public Cozucu(Reader kaynak) throws IOException {
    List<String[]> yardimci = new ArrayList<>();
    List<String> eylemler = new ArrayList<>();
    BufferedReader r = new BufferedReader(kaynak);
    for (String satir; (satir = r.readLine()) != null; ) {
      String[] a = satir.split("\t", -1);
      if (a.length < 2) continue;
      switch (a[0]) {
        case "K":
          tanimlar.add(new Tanim(a[1], a[2], a[3], Arrays.asList(a[4].split("\\|"))));
          break;
        case "Y":
          yuvali.put(a[1], a[2]);
          break;
        case "S":
          serbestMetin.add(a[1]);
          break;
        case "O":
          onay.add(a[1]);
          break;
        case "H":
          yardimci.add(new String[] {a[1], a[2], a[3]});
          break;
        case "E":
          eylemler.add(a[1]);
          break;
        default:
          break;
      }
    }
    for (Tanim t : tanimlar) {
      if (t.ad.equals("… sonra …")) {
        ekle(kalip("sonra"), "BAG", null);
        for (String s : t.soyleyisler) ekle(kalip(s), "BAG", null);
        continue;
      }
      ekle(kalip(t.ad), "KOMUT", t.ad);
      for (String s : t.soyleyisler) ekle(kalip(s), "KOMUT", t.ad);
    }
    for (String[] y : yardimci) {
      List<String> k = kalip(y[1]);
      if (k.isEmpty()) continue;
      String tur = y[0];
      if (tur.equals("Hitap") || tur.equals("Kibarlık") || tur.equals("Dolgu")) {
        if (k.size() == 1) dolgu.add(k.get(0));
        if (!sozluk.containsKey(k)) ekle(k, "YOK", null);  // komut ya da bağlaç önceliklidir
      } else if (tur.equals("Belirsiz")) {
        ekle(k, "SOR", y[2]);
      } else if (tur.equals("Olumsuz")) {
        olumsuz.add(k.get(0));
      } else if (tur.equals("Aktarma")) {
        aktarma.add(k.get(0));
      }
    }
    // tek sözcüklük onay sözleri, başka komut varken dolgu sayılır
    for (Map.Entry<List<String>, Giris> e : sozluk.entrySet())
      if (e.getValue().tur.equals("KOMUT") && onay.contains(e.getValue().deger) && e.getKey().size() == 1) dolgu.add(e.getKey().get(0));
    for (Map.Entry<List<String>, Giris> e : sozluk.entrySet())
      if (e.getValue().tur.equals("KOMUT")) komutKaliplari.add(new java.util.AbstractMap.SimpleEntry<>(e.getKey(), e.getValue().deger));
    Set<String> korunan = new HashSet<>(dolgu);
    korunan.addAll(olumsuz);
    korunan.addAll(aktarma);
    for (Map.Entry<List<String>, Giris> e : sozluk.entrySet())
      if (e.getKey().size() == 1 && !e.getValue().tur.equals("KOMUT")) korunan.add(e.getKey().get(0));
    // eylem çekimlerini köke indiren tablolar
    for (String v : eylemler) {
      for (String bicim : new String[] {sene(v), istek(v)})
        if (!korunan.contains(bicim)) tek.put(bicim, v);
      if (!korunan.contains(ulac(v))) ulacTablo.put(ulac(v), v);
      for (String g : new String[] {genis(v), yeterlik(v)})
        for (String ek : soruEki(g)) cift.put(Arrays.asList(g, ek), v);
    }
  }

  public List<Tanim> tanimlar() {
    return Collections.unmodifiableList(tanimlar);
  }

  // ------------------------------------------------------------------ Türkçe ek yardımcıları

  private static char sonUnlu(String w) {
    for (int i = w.length() - 1; i >= 0; i--)
      if (UNLU.indexOf(w.charAt(i)) >= 0) return w.charAt(i);
    return 'e';
  }

  private static char d2(char v) {
    return KALIN.indexOf(v) >= 0 ? 'a' : 'e';
  }

  private static char d4(char v) {
    switch (v) {
      case 'a':
      case 'ı':
        return 'ı';
      case 'e':
      case 'i':
        return 'i';
      case 'o':
      case 'u':
        return 'u';
      default:
        return 'ü';
    }
  }

  private static int hece(String w) {
    int n = 0;
    for (int i = 0; i < w.length(); i++)
      if (UNLU.indexOf(w.charAt(i)) >= 0) n++;
    return n;
  }

  private static boolean unluyleBiter(String w) {
    return UNLU.indexOf(w.charAt(w.length() - 1)) >= 0;
  }

  private static String genis(String v) {  // gel -> gelir, git -> gider
    if (GENIS_OZEL.containsKey(v)) return GENIS_OZEL.get(v);
    char lv = sonUnlu(v);
    if (unluyleBiter(v)) return v + "r";
    if (hece(v) == 1 && !GENIS_IR.contains(v)) return v + d2(lv) + "r";
    return v + d4(lv) + "r";
  }

  private static String[] soruEki(String w) {  // gelir -> misin, misiniz
    char h = d4(sonUnlu(w));
    return new String[] {"m" + h + "s" + h + "n", "m" + h + "s" + h + "n" + h + "z"};
  }

  private static String govde(String v) {
    String st = YUMUSAK.containsKey(v) ? YUMUSAK.get(v) : v;
    return st + (unluyleBiter(st) ? "y" : "");
  }

  private static String yeterlik(String v) {  // gel -> gelebilir
    if (v.equals("de")) return "diyebilir";
    return govde(v) + d2(sonUnlu(v)) + "bilir";
  }

  private static String sene(String v) {  // gel -> gelsene
    return v + (KALIN.indexOf(sonUnlu(v)) >= 0 ? "sana" : "sene");
  }

  private static String istek(String v) {  // git -> gidelim
    if (v.equals("de")) return "diyelim";
    return govde(v) + d2(sonUnlu(v)) + "l" + (KALIN.indexOf(sonUnlu(v)) >= 0 ? "ı" : "i") + "m";
  }

  private static String ulac(String v) {  // kalk -> kalkıp
    return govde(v) + d4(sonUnlu(v)) + "p";
  }

  // ------------------------------------------------------------------ sözcüklere ayırma ve sayılar

  public static String kucuk(String s) {
    return s.replace("I", "ı").replace("İ", "i").toLowerCase(Locale.ROOT);
  }

  /** Noktalama atılır; harf, rakam ve alt çizgi dizileri sözcük sayılır. */
  public static List<String> sozcukler(String s) {
    String k = kucuk(s);
    List<String> c = new ArrayList<>();
    StringBuilder b = new StringBuilder();
    for (int i = 0; i < k.length(); ) {
      int cp = k.codePointAt(i);
      i += Character.charCount(cp);
      if (Character.isLetterOrDigit(cp) || cp == '_') {
        b.appendCodePoint(cp);
      } else if (b.length() > 0) {
        c.add(b.toString());
        b.setLength(0);
      }
    }
    if (b.length() > 0) c.add(b.toString());
    return c;
  }

  private static boolean rakam(String t) {
    if (t.isEmpty()) return false;
    for (int i = 0; i < t.length(); i++)
      if (!Character.isDigit(t.charAt(i))) return false;
    return true;
  }

  /** Sayı sözcüklerini #n yapar. Tek başına "bir", birimden önce değilse dolgu kalır. */
  static List<String> sayilariBirlestir(List<String> toks) {
    List<String> out = new ArrayList<>();
    int i = 0;
    while (i < toks.size()) {
      String t = toks.get(i);
      if (rakam(t)) {
        out.add("#" + t);
        i++;
        continue;
      }
      if (SAYI.containsKey(t)) {
        int j = i;
        double toplam = 0;
        while (j < toks.size() && SAYI.containsKey(toks.get(j))) {
          int n = SAYI.get(toks.get(j));
          toplam = n == 100 ? (toplam != 0 ? toplam : 1) * 100 : toplam + n;
          j++;
        }
        if (j < toks.size() && toks.get(j).equals("buçuk")) {
          toplam += 0.5;
          j++;
        }
        if (j - i == 1 && t.equals("bir") && !(j < toks.size() && BIRIM.contains(toks.get(j)))) {
          out.add("bir");
          i++;
          continue;
        }
        out.add("#" + (toplam == Math.floor(toplam) ? String.valueOf((long) toplam) : String.valueOf(toplam)));
        i = j;
        continue;
      }
      out.add(t);
      i++;
    }
    return out;
  }

  /** Tablodaki bir söyleyişi iç kalıba çevirir (sayı yuvaları dahil). */
  public List<String> kalip(String s) {
    String y = yuvali.containsKey(s) ? yuvali.get(s) : s;
    List<String> c = new ArrayList<>();
    for (String t : sayilariBirlestir(sozcukler(y.replace("<n>", " yuva ")))) c.add(t.equals("yuva") ? "#" : t);
    return c;
  }

  private void ekle(List<String> k, String tur, String deger) {
    if (k.isEmpty()) return;
    sozluk.put(k, new Giris(tur, deger));
    if (k.size() > enUzun) enUzun = k.size();
  }

  private List<String> eylemleriIndir(List<String> toks) {
    List<String> out = new ArrayList<>();
    int i = 0;
    while (i < toks.size()) {
      if (i + 1 < toks.size()) {
        String v = cift.get(Arrays.asList(toks.get(i), toks.get(i + 1)));
        if (v != null) {
          out.add(v);
          i += 2;
          continue;
        }
      }
      String u = ulacTablo.get(toks.get(i));
      if (u != null) {  // kalkıp gel -> kalk sonra gel
        out.add(u);
        out.add("sonra");
        i++;
        continue;
      }
      String t = tek.get(toks.get(i));
      out.add(t != null ? t : toks.get(i));
      i++;
    }
    return out;
  }

  private List<String> hazirla(String s) {
    return eylemleriIndir(sayilariBirlestir(sozcukler(s)));
  }

  private static boolean es(String kalipSozcugu, String sozcuk) {
    return kalipSozcugu.equals(sozcuk) || (kalipSozcugu.equals("#") && sozcuk.startsWith("#"));
  }

  private static boolean sayiMi(String t) {
    return t.startsWith("#");
  }

  /** Bitişik eşleme, en uzun kalıp önce. */
  private List<Parca> bol(List<String> toks) {
    List<Parca> out = new ArrayList<>();
    int i = 0;
    while (i < toks.size()) {
      Parca bulundu = null;
      for (int n = Math.min(enUzun, toks.size() - i); n >= 1 && bulundu == null; n--) {
        List<String> parca = toks.subList(i, i + n);
        for (Map.Entry<List<String>, Giris> e : sozluk.entrySet()) {
          List<String> k = e.getKey();
          if (k.size() != n) continue;
          boolean uyar = true;
          for (int a = 0; a < n && uyar; a++) uyar = es(k.get(a), parca.get(a));
          if (uyar) {
            bulundu = new Parca(e.getValue().tur, e.getValue().deger, new ArrayList<>(parca));
            break;
          }
        }
      }
      if (bulundu != null) {
        out.add(bulundu);
        i += bulundu.sozcukler.size();
      } else {
        String t = toks.get(i);
        String tur = sayiMi(t) ? "SAYI" : (BIRIM.contains(t) || t.equals("yüzde") ? "BIRIM" : "DIGER");
        out.add(new Parca(tur, null, new ArrayList<>(Collections.singletonList(t))));
        i++;
      }
    }
    return out;
  }

  /** Sırayla gelen sayı ve birimleri eşler. */
  private static List<String> parametreler(List<String> toks) {
    List<String> duz = new ArrayList<>();
    for (String t : toks)
      if (sayiMi(t) || BIRIM.contains(t) || t.equals("yüzde")) duz.add(t);
    List<String> ps = new ArrayList<>();
    int i = 0;
    while (i < duz.size()) {
      String t = duz.get(i);
      if (sayiMi(t)) {
        if (i + 1 < duz.size() && BIRIM.contains(duz.get(i + 1))) {
          ps.add(t.substring(1) + " " + duz.get(i + 1));
          i += 2;
        } else {
          ps.add(t.substring(1));
          i++;
        }
      } else if (t.equals("yüzde") && i + 1 < duz.size() && sayiMi(duz.get(i + 1))) {
        ps.add("yüzde " + duz.get(i + 1).substring(1));
        i += 2;
      } else {
        ps.add("1 " + t);
        i++;
      }
    }
    return ps;
  }

  /**
   * Sıra serbest eşleme: bölümdeki sözcükler bir söyleyişi içeriyor ve geri kalanı yalnızca dolgu,
   * sayı ve birim mi? En uzun söyleyiş kazanır; eşitlik varsa sonuç yoktur.
   */
  private String ortu(List<String> toks) {
    Set<String> enIyi = new LinkedHashSet<>();
    int enN = 0;
    for (Map.Entry<List<String>, String> e : komutKaliplari) {
      List<String> k = e.getKey();
      if (k.size() < enN || k.size() > toks.size()) continue;
      List<String> kalan = new ArrayList<>(toks);
      boolean tamam = true;
      for (String kt : k) {
        int idx = -1;
        for (int a = 0; a < kalan.size(); a++)
          if (es(kt, kalan.get(a))) {
            idx = a;
            break;
          }
        if (idx < 0) {
          tamam = false;
          break;
        }
        kalan.remove(idx);
      }
      if (!tamam) continue;
      boolean temiz = true;
      for (String t : kalan)
        if (!(dolgu.contains(t) || sayiMi(t) || BIRIM.contains(t) || t.equals("yüzde"))) {
          temiz = false;
          break;
        }
      if (!temiz) continue;
      if (k.size() > enN) {
        enIyi.clear();
        enIyi.add(e.getValue());
        enN = k.size();
      } else {
        enIyi.add(e.getValue());
      }
    }
    return enIyi.size() == 1 ? enIyi.iterator().next() : null;
  }

  private static final List<String> BOS = Collections.emptyList();

  public Sonuc coz(String cumle) {
    return coz(cumle, false);
  }

  /** soruBekliyor: robot az önce soru sorduysa tek başına "evet/hayır" cevap sayılır. */
  public Sonuc coz(String cumle, boolean soruBekliyor) {
    List<String> toks = new ArrayList<>(hazirla(cumle));
    // "on dakika sonra" bir gecikmedir, bağlaç değil
    List<String> gecikme = new ArrayList<>();
    int i = 0;
    while (i < toks.size()) {
      if (toks.get(i).equals("sonra") && i >= 1 && ZAMAN.contains(toks.get(i - 1))) {
        int j = i - 1, bas;
        String sayi;
        if (j >= 1 && sayiMi(toks.get(j - 1))) {
          sayi = toks.get(j - 1).substring(1);
          bas = j - 1;
        } else {
          sayi = "1";
          bas = j;
        }
        gecikme.add(sayi + " " + toks.get(j) + " sonra");
        List<String> yeni = new ArrayList<>(toks.subList(0, bas));
        yeni.addAll(toks.subList(i + 1, toks.size()));
        toks = yeni;
        i = bas;
      } else {
        i++;
      }
    }
    // bağlaçlardan böl; çok sözcüklü dolguları at
    List<List<String>> bolumler = new ArrayList<>();
    List<String> cur = new ArrayList<>();
    for (Parca p : bol(toks)) {
      if (p.tur.equals("BAG")) {
        if (!cur.isEmpty()) bolumler.add(cur);
        cur = new ArrayList<>();
      } else if (p.tur.equals("YOK") && p.sozcukler.size() > 1) {
        continue;
      } else {
        cur.addAll(p.sozcukler);
      }
    }
    if (!cur.isEmpty()) bolumler.add(cur);

    List<Komut> komutlar = new ArrayList<>();
    List<String> artan = new ArrayList<>(), sorular = new ArrayList<>();
    boolean olumsuzVar = false, aktarmaVar = false, dolguVar = false;
    for (List<String> b : bolumler) {
      List<String> ps = parametreler(b);
      boolean akt = false, olm = false;
      for (String t : b) {
        if (aktarma.contains(t)) akt = true;
        if (olumsuz.contains(t)) olm = true;
      }
      if (akt) {
        aktarmaVar = true;
        if (b.contains("dur")) komutlar.add(new Komut("Dur", BOS, ""));
        continue;
      }
      if (olm) {
        olumsuzVar = true;
        continue;
      }
      String tekKomut = ortu(b);
      if (tekKomut == null && b.contains("bakalım")) {  // "yukarı bakalım": bakalım burada eylemdir
        List<String> b2 = new ArrayList<>();
        for (String t : b) b2.add(t.equals("bakalım") ? "bak" : t);
        tekKomut = ortu(b2);
      }
      if (tekKomut != null) {
        komutlar.add(new Komut(tekKomut, tekKomut.equals("Dur") ? BOS : ps, ""));
        continue;
      }
      // birden çok komut ya da listede olmayan sözcük: bitişik eşleme
      List<String> duz = new ArrayList<>();
      for (Parca p : bol(b))
        if (!p.tur.equals("YOK")) duz.addAll(p.sozcukler);
      List<Parca> p2 = new ArrayList<>();
      for (Parca p : bol(duz))
        if (!p.tur.equals("YOK")) p2.add(p);
      List<Parca> baska = new ArrayList<>();
      for (Parca p : p2)
        if (!(p.tur.equals("KOMUT") && onay.contains(p.deger))) baska.add(p);
      if (!baska.isEmpty() && !(soruBekliyor && p2.size() == 1)) p2 = baska;
      List<Parca> kmt = new ArrayList<>(), sor = new ArrayList<>();
      List<String> diger = new ArrayList<>();
      for (Parca p : p2) {
        if (p.tur.equals("KOMUT")) kmt.add(p);
        else if (p.tur.equals("SOR")) sor.add(p);
        else if (p.tur.equals("DIGER")) diger.addAll(p.sozcukler);
      }
      if (p2.isEmpty()) {
        dolguVar = true;
        continue;
      }
      if (!sor.isEmpty() && kmt.isEmpty() && diger.isEmpty()) {
        sorular.add(sor.get(0).deger);
        continue;
      }
      if (!kmt.isEmpty() || !diger.isEmpty())
        for (Parca p : sor) diger.addAll(p.sozcukler);
      for (int n = 0; n < kmt.size(); n++) {
        Parca p = kmt.get(n);
        String metin = "";
        if (!diger.isEmpty() && serbestMetin.contains(p.deger)) {
          metin = String.join(" ", diger);
          diger = new ArrayList<>();
        }
        komutlar.add(new Komut(p.deger, n == 0 ? ps : BOS, metin));
      }
      artan.addAll(diger);
    }

    List<Komut> tekil = new ArrayList<>();  // aynı komut art arda gelmişse bir kez
    for (Komut k : komutlar)
      if (tekil.isEmpty() || !tekil.get(tekil.size() - 1).ad.equals(k.ad)) tekil.add(k);
    komutlar = tekil;
    if (!gecikme.isEmpty() && !komutlar.isEmpty()) {
      Komut k = komutlar.get(0);
      List<String> ps = new ArrayList<>(gecikme);
      ps.addAll(k.parametreler);
      komutlar.set(0, new Komut(k.ad, ps, k.metin));
    }
    boolean durVar = false;
    for (Komut k : komutlar)
      if (k.ad.equals("Dur")) durVar = true;
    List<Komut> dur = Collections.singletonList(new Komut("Dur", BOS, ""));
    List<Komut> yok = Collections.emptyList();
    if (aktarmaVar)
      return new Sonuc("Model", durVar ? dur : yok, "Aktarılan söz; komut uygulanmaz" + (durVar ? ", yalnızca dur uygulanır" : ""));
    if (olumsuzVar) return new Sonuc("Otomatik", dur, "Olumsuz emir; hareket varsa durur");
    if (!artan.isEmpty())
      return new Sonuc("Model", durVar ? dur : yok, "Listede olmayan sözcük: " + String.join(", ", artan) + (durVar ? "; önce durur" : ""));
    if (!sorular.isEmpty() && komutlar.isEmpty()) return new Sonuc("Sorar", yok, sorular.get(0).replace("Sorulur: ", ""));
    if (komutlar.isEmpty()) {
      if (dolguVar) return new Sonuc("Hazır yanıt", yok, "Yalnızca hitap ya da kibarlık sözü");
      return new Sonuc("Model", yok, "Komut bulunamadı");
    }
    return new Sonuc("Otomatik", komutlar, "");
  }

  // ------------------------------------------------------------------ öğrenme katmanının kullandığı işlemler

  /** Sözlükte bu kalıp neye karşılık geliyor: "KOMUT", "BAG", "YOK", "SOR" ya da null. */
  public String kalipTuru(List<String> k) {
    Giris g = sozluk.get(k);
    return g == null ? null : g.tur;
  }

  public void sozEkle(List<String> k, String komut) {
    if (k.isEmpty()) return;
    sozSil(k);
    ekle(k, "KOMUT", komut);
    komutKaliplari.add(new java.util.AbstractMap.SimpleEntry<>(k, komut));
  }

  public void sozSil(List<String> k) {
    sozluk.remove(k);
    for (int i = komutKaliplari.size() - 1; i >= 0; i--)
      if (komutKaliplari.get(i).getKey().equals(k)) komutKaliplari.remove(i);
  }

  /** Hitap sözü ekler (robotun adı gibi). Tek sözcükse dolgu sayılır; çok sözcüklüyse cümleden bütün olarak atılır. */
  public void hitapEkle(List<String> k) {
    if (k.isEmpty()) return;
    if (k.size() == 1) dolgu.add(k.get(0));
    ekle(new ArrayList<>(k), "YOK", null);
  }

  public void hitapSil(List<String> k) {
    if (k.size() == 1) dolgu.remove(k.get(0));
    Giris g = sozluk.get(k);
    if (g != null && g.tur.equals("YOK")) sozluk.remove(k);
  }
}
