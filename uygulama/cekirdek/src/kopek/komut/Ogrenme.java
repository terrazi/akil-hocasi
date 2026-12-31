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

    Yanit(String tur, String mesaj, Cozucu.Sonuc sonuc) {
      this.tur = tur;
      this.mesaj = mesaj;
      this.sonuc = sonuc;
    }
  }

  private static final Set<String> KORUMALI = new HashSet<>(Arrays.asList("Dur", "Evet", "Hayır"));
  private static final Set<String> GERI = new HashSet<>(Arrays.asList("öyle değil", "yanlış anladın", "onu kastetmedim", "yanlış öğrendin"));
  private static final Pattern OGRET = Pattern.compile("^(.+?) (dediğimde|dediğim zaman|deyince|dersem|diyince) (.+)$");
  private static final Pattern AD1 = Pattern.compile("^(?:senin )?ad(?:ın|ınız) (\\S+)(?: olsun)?$");
  private static final Pattern AD2 = Pattern.compile("^(?:sana|size) (\\S+) (?:diyeceğim|diyorum|diyelim|diyeyim)$");
  private static final Pattern UNUT = Pattern.compile("^(.+?) (komutunu|sözünü|görevini|adını) unut$");
  private static final String GOREV = "▶ ";

  private final Cozucu cozucu;
  private final Depo depo;
  private final List<String> hitaplar = new ArrayList<>();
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
    if (m.matches()) return hitapOgren(m.group(1));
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

  public synchronized Yanit hitapOgren(String x) {
    x = temiz(x);
    String tur = cozucu.kalipTuru(Collections.singletonList(x));
    if (x.isEmpty() || x.contains(" ") || (tur != null && !tur.equals("YOK"))) return new Yanit("Reddedildi", "Bu bir komut sözcüğü; ad olamaz.", null);
    cozucu.hitapEkle(x);
    if (!hitaplar.contains(x)) hitaplar.add(x);
    gecmis.add(x);
    kaydet();
    return new Yanit("Öğrenildi", "Tamam, bundan sonra adım " + x + ".", null);
  }

  public synchronized Yanit unut(String x) {
    x = temiz(x);
    boolean vardi = false;
    if (sozler.remove(x) != null || gorevler.remove(x) != null) {
      cozucu.sozSil(cozucu.kalip(x));
      vardi = true;
    } else if (hitaplar.remove(x)) {
      cozucu.hitapSil(x);
      vardi = true;
    }
    if (!vardi) return new Yanit("Bulunamadı", "Bunu ben sonradan öğrenmedim; hazır komutlar silinmez.", null);
    gecmis.remove(x);
    kaydet();
    return new Yanit("Unutuldu", "Unuttum: " + x + ".", null);
  }

  public synchronized Yanit geriAl() {
    if (gecmis.isEmpty()) return new Yanit("Bulunamadı", "Geri alınacak bir şey yok.", null);
    Yanit y = unut(gecmis.get(gecmis.size() - 1));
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
    return hitaplar.size() + sozler.size() + gorevler.size();
  }

  // ------------------------------------------------------------------ kalıcı kayıt
  // Satırlar: H<sekme>hitap · S<sekme>söz<sekme>komut · G<sekme>söz<sekme>adım;adım (adım = ad|p1,p2|metin, ayraçlar görünmez karakter)

  private static final String A1 = "\u001f", A2 = "\u001e", A3 = "\u001d";

  private void kaydet() {
    StringBuilder b = new StringBuilder();
    for (String h : hitaplar) b.append("H\t").append(h).append('\n');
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
        if (a[0].equals("H") && a.length >= 2 && cozucu.kalipTuru(Collections.singletonList(a[1])) == null) {
          cozucu.hitapEkle(a[1]);
          hitaplar.add(a[1]);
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
