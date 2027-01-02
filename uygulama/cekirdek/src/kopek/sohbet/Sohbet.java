package kopek.sohbet;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import kopek.bellek.Bellek;
import kopek.komut.Cozucu;
import kopek.komut.Ogrenme;
import kopek.ses.Cumleler;

/**
 * Hazır komutlarla anlaşılamayan cümleleri karşılar. Önce bellekle ilgili açık istekleri kendisi halleder
 * ("benim adım Ahmet", "bunu hatırla …", "burası mutfak", "ben kimim"); gerisini, konuşulan kişinin
 * bilgileri ve önceki sohbet özetleriyle birlikte yapay zekâ modeline sorar.
 */
public final class Sohbet {
  public interface AdSaglayici {
    String robotAdi();
  }

  /** Kameradan o anki kareyi (JPEG baytları) veren kaynak; uygulama bunu robotun göz kartına bağlar. Görüntü yoksa null ya da hata. */
  public interface KareSaglayici {
    byte[] kare() throws IOException;
  }

  /** Model cevabını yazarken tamamlanan her cümle sırayla buna verilir: robot cevabın bitmesini beklemeden konuşmaya başlar. */
  public interface CumleDinleyici {
    void cumle(String c);
  }

  public static final class Cevap {
    /** Robotun söyleyeceği söz. */
    public final String soz;
    /** Yürütülecek komutlar (modelin önerdikleri; hazır komut tablosuyla doğrulanmıştır). */
    public final List<Cozucu.Komut> komutlar;
    /** Kendini tanıtan kişi: uygulama bu ad için ses tanıtmasını başlatır. Yoksa null. */
    public final String tanitilan;
    /** Öğretilen mekân: uygulama o anki görüntünün izini bu ada kaydeder. Yoksa null. */
    public final String mekanOgret;
    /** Cevap yapay zekâ modelinden mi geldi. */
    public final boolean modelden;
    /** Sözün henüz cümle dinleyicisine verilmemiş bölümü; akış yoksa sözün tamamı, hepsi verildiyse boş. */
    public final String kalan;

    Cevap(String soz, List<Cozucu.Komut> komutlar, String tanitilan, String mekanOgret, boolean modelden) {
      this(soz, komutlar, tanitilan, mekanOgret, modelden, soz);
    }

    private Cevap(String soz, List<Cozucu.Komut> komutlar, String tanitilan, String mekanOgret, boolean modelden, String kalan) {
      this.soz = soz;
      this.komutlar = komutlar;
      this.tanitilan = tanitilan;
      this.mekanOgret = mekanOgret;
      this.modelden = modelden;
      this.kalan = kalan;
    }

    Cevap kalanla(String yeniKalan) {
      return new Cevap(soz, komutlar, tanitilan, mekanOgret, modelden, yeniKalan);
    }

    /** Söz, gerçekten söylenmiş olanla değiştirilir; söylenecek bir şey kalmamıştır. */
    Cevap soylenenle(String soylenen) {
      return new Cevap(soylenen, komutlar, tanitilan, mekanOgret, modelden, "");
    }
  }

  /**
   * Model yazarken "CEVAP:" satırının tamamlanan cümlelerini sırayla dinleyiciye verir. Yalnız kesinleşen cümleler
   * verilir (ardından yeni söz başlamış olanlar); son cümle satır bitince ya da üretim bitince kesinleşir.
   * Etiketsiz yazılan cevap akışta söylenmez, üretim bitince tamamı söylenir.
   */
  static final class AkisAyirici implements Model.Akis {
    private final CumleDinleyici d;
    private final boolean etiketli;
    final List<String> verilen = new ArrayList<>();

    AkisAyirici(CumleDinleyici d) {
      this(d, true);
    }

    /** etiketli false: modelin yazdığının tamamı sözdür (görüntülü sorularda satır etiketi istenmez). */
    AkisAyirici(CumleDinleyici d, boolean etiketli) {
      this.d = d;
      this.etiketli = etiketli;
    }

    private void ver(List<String> c, int n) {
      while (verilen.size() < n) {
        String cumle = c.get(verilen.size());
        verilen.add(cumle);
        d.cumle(cumle);
      }
    }

    @Override
    public void metin(String simdiyeKadar) {
      if (!etiketli) {
        String soz = duzMetin(simdiyeKadar);
        List<String> c = Cumleler.bol(kirp(soz), false);
        ver(c, soz.length() > SOZ_SINIRI ? c.size() : c.size() - 1);  // son cümle üretim bitince kesinleşir
        return;
      }
      String[] satirlar = (simdiyeKadar == null ? "" : simdiyeKadar).split("\n", -1);
      for (int i = 0; i < satirlar.length; i++) {
        String v = etiket(soyul(satirlar[i]), "CEVAP:");
        if (v == null || v.isEmpty()) continue;
        String soz = v.replace("\"", "").trim();
        boolean kesin = i + 1 < satirlar.length || soz.length() > SOZ_SINIRI;  // satır bitti ya da söz zaten sınırdan kesilecek
        List<String> c = Cumleler.bol(kirp(soz), false);  // kısa kuyruk birleştirilmez: yeni cümle başlar başlamaz önceki verilir
        ver(c, kesin ? c.size() : c.size() - 1);
        return;  // yalnız ilk CEVAP satırı söylenir (ayıklayıcı da öyle yapar)
      }
    }

    /**
     * Üretim bitince: son sözün henüz verilmemiş bölümünü kalan olarak işaretler. Önden verilenler son sözün başı
     * değilse (çok uzun söz kesilirken olabilir) söylenmiş olan geçerli sayılır: robotun dediği ile aklında kalan aynı olsun.
     */
    Cevap uzlastir(Cevap c) {
      if (verilen.isEmpty()) return c;
      String soylenen = String.join(" ", verilen);
      int i = 0, j = 0;
      while (j < soylenen.length()) {  // boşluk farklarını sayma: cümleler bölünürken boşluklar kırpılır
        if (Character.isWhitespace(soylenen.charAt(j))) {
          j++;
        } else if (i < c.soz.length() && Character.isWhitespace(c.soz.charAt(i))) {
          i++;
        } else if (i < c.soz.length() && c.soz.charAt(i) == soylenen.charAt(j)) {
          i++;
          j++;
        } else {
          return c.soylenenle(soylenen);
        }
      }
      return c.kalanla(c.soz.substring(i).trim());
    }
  }

  private static final int SOZ_SINIRI = 300;

  /** Etiket istenmeyen cevaplarda (görüntülü sorular) modelin yazdığını tek söze çevirir; araya sızan etiket satırlarını atar. */
  static String duzMetin(String ham) {
    StringBuilder b = new StringBuilder();
    for (String satir : (ham == null ? "" : ham).split("\n")) {
      String s = soyul(satir);
      String v = etiket(s, "CEVAP:");
      if (v != null) s = v;
      if (s.isEmpty() || etiket(s, "KOMUT:") != null || etiket(s, "HATIRLA:") != null) continue;
      b.append(b.length() > 0 ? " " : "").append(s);
    }
    return b.toString().replace("\"", "").trim();
  }

  /** Satır başındaki madde imlerini atar. */
  private static String soyul(String satir) {
    String s = satir.trim();
    while (!s.isEmpty() && "-*•# ".indexOf(s.charAt(0)) >= 0) s = s.substring(1);
    return s;
  }

  /** Çok uzun sözü cümle sonunda keser. Yalnız ilk harflere bakar: yarım metinde de tam metinde de aynı yerden keser. */
  static String kirp(String soz) {
    if (soz.length() <= SOZ_SINIRI) return soz;
    int kes = Math.max(soz.lastIndexOf('.', SOZ_SINIRI), Math.max(soz.lastIndexOf('!', SOZ_SINIRI), soz.lastIndexOf('?', SOZ_SINIRI)));
    return kes > 40 ? soz.substring(0, kes + 1) : soz.substring(0, SOZ_SINIRI);
  }

  private static final List<Cozucu.Komut> YOK = Collections.emptyList();
  private static final Pattern TANIS = Pattern.compile("^(?:benim adım|benim ismim|adım|ismim) (\\S+(?: \\S+)?)$");
  private static final Pattern BEN = Pattern.compile("^ben (\\S+)$");
  private static final Pattern HATIRLA = Pattern.compile("^(?:bunu hatırla|şunu hatırla|bunu unutma|şunu unutma|unutma|aklında tut|aklında olsun|not al|not et)(?: ki)? (.+)$");
  private static final Pattern BURASI = Pattern.compile("^(?:burası|bu odanın adı|buranın adı|bu oda) (\\S+(?: \\S+)?)$");
  private static final Pattern MEKAN_UNUT = Pattern.compile("^(.+?) (?:mekanını|odasını|yerini) unut$");
  private static final Pattern HAKKINDA = Pattern.compile("^(.+?) hakkında ne biliyorsun$");
  private static final String NITELIK = " çok güzel neresi nasıl ne soğuk sıcak karanlık aydınlık dağınık temiz kirli kalabalık sessiz gürültülü büyük küçük dar geniş ";
  private static final String KOMUT_LISTESI = "İleri git, Geri git, Sağa dön, Sola dön, Gel, Dur, Selam ver, Tokalaş, Dans et, Havla, Ulu, Sevin, Üzül, Silkelen, "
      + "Etrafa bak, Sağa bak, Sola bak, Yukarı bak, Aşağı bak, Fotoğraf çek, Işığı aç, Işığı kapat, Uyu";
  private static final int GECMIS_SINIRI = 6;

  private final Model model;
  /** Modelin bir cevapta yazabileceği en çok sözcük (ayarlardan). */
  public volatile int enCokSozcuk = 60;
  /** Model çalışmaya başlamadan hemen önce çağrılır (robot "düşünüyorum" hareketi yapsın diye). Boş olabilir. */
  public volatile Runnable dusunmeBasladi;
  private final Bellek bellek;
  private final Cozucu cozucu;
  private final AdSaglayici ad;
  private final List<String> gecmis = new ArrayList<>();  // sırayla kişinin sözü, robotun cevabı, kişinin sözü, …
  /** Robotun kamerası (uygulama bağlar). Boşsa görme soruları "görüntü alamıyorum" diye cevaplanır. */
  public volatile KareSaglayici kamera;
  private String sonMekan;  // en son görerek tanınan ya da öğretilen yer
  private long sonMekanMs;

  // Görme soruları: robot kameradan bir kare alır ve modele gösterir. Kalıplar temizlenmiş (küçük harf, noktalamasız) cümleye uygulanır.
  private static final Pattern GORME = Pattern.compile("(^| )("
      + "(ne|neler|kimi|kimleri) görüyorsun(uz)?|görüyor mu ?sun(uz)?|görebiliyor mu ?sun(uz)?|(ne )?(gördüğünü|gördüklerini) (anlat|söyle)"
      + "|(önünde|karşında|etrafında|çevrende|orada|şurada|burada|masada|yerde|elimde|kamerada|kameranda|resimde|görüntüde) (ne|neler|kim|kimler) (var|duruyor|görünüyor)"
      + "|(ne|neler|kim|kimler) (var|duruyor|görünüyor) (önünde|karşında|etrafında|çevrende|orada|şurada|burada|masada|yerde|elimde|kamerada|kameranda|resimde|görüntüde)"
      + "|(elimdeki|önündeki|karşındaki|şuradaki|oradaki|buradaki|masadaki|yerdeki)( şey)? (ne|nedir|kim|kimdir)"
      + "|(şuna|buna|şuraya|buraya|elime|elimdekine|önüne|karşına) (bir )?bak"
      + "|ne yazıyor|(şunu|bunu|yazıyı|şu yazıyı|bu yazıyı|burada yazanı|şurada yazanı|yazanı) oku"
      + "|(bu|şu|o) (hangi|ne) renk|(bunun|şunun|onun) rengi (ne|nedir)|(hangi|ne) renk (bu|şu|o)"
      + "|(bunu|şunu) (tanıdın mı|tanıyor musun|biliyor musun)"
      + "|(etrafı|etrafını|odayı|gördüğün yeri|resmi|görüntüyü) (anlat|tarif et)"
      + "|kaç (parmak|kişi|tane)( \\S+)? (var|gösteriyorum|görüyorsun)"
      + ")( |$)");
  private static final Pattern BU_NE = Pattern.compile("^(bu|şu|o)( şey| elimdeki)? (ne|nedir|neymiş|kim|kimdir)( acaba| sence| böyle| ki| ya)?$|^(bunun|şunun) adı (ne|nedir)$|^(bu|şu) ne işe yarar$");
  private static final String YER_SISTEMI = "Sen bir robotun gözüsün. Sana robotun kamerasından bir görüntü gösteriliyor. Türkçe yaz; yalnızca gördüklerini yaz, yorum ekleme.";

  /** Cümle bir görme sorusu mu (robot cevap için kameraya bakmalı mı). */
  public static boolean gormeSorusu(String temizCumle) {
    return GORME.matcher(temizCumle).find() || BU_NE.matcher(temizCumle).matches();
  }

  /** model null olabilir: o zaman yalnızca bellek istekleri karşılanır. */
  public Sohbet(Model model, Bellek bellek, Cozucu cozucu, AdSaglayici ad) {
    this.model = model;
    this.bellek = bellek;
    this.cozucu = cozucu;
    this.ad = ad;
  }

  private static Cevap soz(String s) {
    return new Cevap(s, YOK, null, null, false);
  }

  /** "Ahmet" → "Ahmet'sin", "Ayşe" → "Ayşe'sin", "Onur" → "Onur'sun". */
  static String sinEki(String adi) {
    for (int i = adi.length() - 1; i >= 0; i--) {
      char c = Character.toLowerCase(adi.charAt(i));
      if ("aıAI".indexOf(c) >= 0) return adi + "'sın";
      if ("eiEİ".indexOf(c) >= 0) return adi + "'sin";
      if ("ouOU".indexOf(c) >= 0) return adi + "'sun";
      if ("öüÖÜ".indexOf(c) >= 0) return adi + "'sün";
    }
    return adi + "'sin";
  }

  /** kisi: sesinden (ya da yüzünden) tanınan kişinin adı, tanınmadıysa null. mekan: tanınan yer ya da null. */
  public Cevap sor(String cumle, String kisi, String mekan, long simdiMs) {
    return sor(cumle, kisi, mekan, simdiMs, null);
  }

  /** dinleyici: model cevabını yazarken tamamlanan cümleleri alır (null olabilir); verilmeyen bölüm {@link Cevap#kalan} içindedir. */
  public synchronized Cevap sor(String cumle, String kisi, String mekan, long simdiMs, CumleDinleyici dinleyici) {
    String t = Ogrenme.temiz(cumle == null ? "" : cumle);
    if (t.isEmpty()) return soz("Efendim?");
    Bellek.Kisi k = bellek.kisi(kisi);
    if (k != null) bellek.goruldu(k.ad, simdiMs);

    boolean soru = soruMu(t);  // "benim adım neydi", "burası neresi acaba" tanıtma değil sorudur: ad ya da yer diye kaydedilmez
    Matcher m = TANIS.matcher(t);
    if (m.matches() && !soru) {
      String yeni = Ogrenme.buyukHarf(m.group(1));
      if (bellek.kisiEkle(yeni) == null) return soz("Daha fazla kişi tanıyamıyorum; önce birini unutmam gerek.");
      bellek.goruldu(yeni, simdiMs);
      return new Cevap("Memnun oldum " + yeni + "! Sesini öğrenmem için biraz konuşur musun?", YOK, yeni, null, false);
    }
    m = BEN.matcher(t);
    if (!soru && m.matches() && bellek.kisi(m.group(1)) != null) {  // tanınan biri sesi tanınmayınca kendini söylüyor
      String bilinen = bellek.kisi(m.group(1)).ad;
      bellek.goruldu(bilinen, simdiMs);
      return new Cevap("Hoş geldin " + bilinen + "!", YOK, bilinen, null, false);
    }
    m = HATIRLA.matcher(t);
    if (m.matches()) {
      boolean oldu = k != null ? bellek.bilgiEkle(k.ad, m.group(1)) : bellek.notEkle(m.group(1));
      return soz(oldu ? "Tamam, aklımda." : "Bunu zaten biliyorum.");
    }
    if (t.equals("beni unut") || t.equals("beni hafızandan sil") || t.equals("beni tanıma")) {
      // Kişi sesle silinmez (yanlış anlaşılan bir söz ya da şaka bütün belleği götürmesin); silme yalnız uygulamanın ayarlarındadır.
      if (k == null) return soz("Seni zaten tanımıyorum.");
      return soz("Seni kendi kendime unutamam " + k.ad + ". Silinmek istersen uygulamanın ayarlarındaki kişiler bölümünden silebilirsin.");
    }
    m = MEKAN_UNUT.matcher(t);
    if (m.matches()) return soz(bellek.mekanUnut(m.group(1)) ? "Tamam, orayı unuttum." : "Öyle bir yer bilmiyorum.");
    m = BURASI.matcher(t);
    if (m.matches() && !soru) {
      boolean nitelik = false;
      for (String w : m.group(1).split(" ")) if (NITELIK.contains(" " + w + " ")) nitelik = true;
      if (!nitelik) {
        String yer = Ogrenme.buyukHarf(m.group(1));
        if (!bellek.mekanEkle(yer)) return soz("Daha fazla yer öğrenemiyorum; önce birini unutmam gerek.");
        sonMekan = yer;
        sonMekanMs = simdiMs;
        return yeriGorerekOgren(yer, dinleyici);
      }
    }
    if (t.equals("burası neresi") || t.equals("neredeyiz") || t.equals("hangi odadayız") || t.equals("neredeyim") || t.equals("burayı tanıdın mı") || t.equals("burayı tanıyor musun")
        || t.equals("neredesin şimdi") || t.equals("hangi odadasın") || t.equals("burası hangi oda") || t.equals("bulunduğun yer neresi")) {
      if (mekan != null) return soz("Burası " + mekan + ".");
      String gorulen = yeriGorerekTani(simdiMs, dinleyici);
      return soz(gorulen != null ? "Burası " + gorulen + " gibi görünüyor." : "Burayı tanıyamadım. Öğretmek için burası mutfak gibi söyleyebilirsin.");
    }
    if (t.equals("ben kimim") || t.equals("beni tanıdın mı") || t.equals("beni tanıyor musun") || t.equals("kim olduğumu biliyor musun"))
      return soz(k != null ? "Sen " + sinEki(k.ad) + "." : "Seni sesinden tanıyamadım. Tanışmak için benim adım diye başlayıp adını söyle.");
    if (t.equals("kimleri tanıyorsun") || t.equals("kimleri biliyorsun") || t.equals("tanıdığın kişiler kim")) {
      List<String> adlar = new ArrayList<>();
      for (Bellek.Kisi x : bellek.kisiler()) adlar.add(x.ad);
      return soz(adlar.isEmpty() ? "Henüz kimseyle tanışmadım." : "Tanıdıklarım: " + String.join(", ", adlar) + ".");
    }
    m = HAKKINDA.matcher(t);
    if (m.matches() || t.equals("benim hakkımda ne biliyorsun")) {
      Bellek.Kisi h = t.startsWith("benim hakkımda") ? k : bellek.kisi(m.group(1));
      if (h == null) return soz(t.startsWith("benim hakkımda") ? "Seni henüz tanımıyorum." : "Onu tanımıyorum.");
      return soz(h.bilgiler.isEmpty() ? h.ad + " hakkında henüz bir şey bilmiyorum." : h.ad + " hakkında bildiklerim: " + String.join("; ", h.bilgiler) + ".");
    }

    if (model == null || !model.hazir()) return soz("Bunu henüz anlayamıyorum.");
    if (gormeSorusu(t)) return goreCevapla(cumle.trim(), k, dinleyici);
    dusunuyor();
    String sistem = sistemIstemi(k == null ? null : k.ad, mekan != null ? mekan : (sonMekan != null && simdiMs - sonMekanMs < 600000 ? sonMekan : null));
    String ham;
    AkisAyirici akis = dinleyici == null ? null : new AkisAyirici(dinleyici);
    try {
      ham = model.uret(sistem, new ArrayList<>(gecmis), cumle.trim(), enCokSozcuk, akis);
    } catch (IOException | RuntimeException e) {
      // Cevabın başı söylendiyse üstüne özür eklenmez: yarım kalan söz öylece biter.
      return akis != null && !akis.verilen.isEmpty() ? soz("").kalanla("") : soz("Şu an düşünemiyorum; biraz sonra yeniden sorar mısın?");
    }
    Cevap c = ayikla(ham, k == null ? null : k.ad, cumle);
    if (akis != null) c = akis.uzlastir(c);
    gecmiseEkle(cumle, c.soz);
    return c;
  }

  private void gecmiseEkle(String cumle, String cevap) {
    gecmis.add(kisalt(cumle.trim(), 200));
    gecmis.add(kisalt(cevap, 200));
    // Sınır aşılınca eski yarısı birden atılır: arada geçmiş yalnız sona eklenerek büyür, böylece model istemin
    // değişmeyen başını her cevapta yeniden işlemek zorunda kalmaz (cevap gecikmesini bu belirler).
    if (gecmis.size() > GECMIS_SINIRI * 2) gecmis.subList(0, GECMIS_SINIRI).clear();
  }

  /** Kameradan kare alır; alınamazsa null. */
  private byte[] kareAl() {
    KareSaglayici kam = kamera;
    if (kam == null) return null;
    try {
      byte[] kare = kam.kare();
      return kare == null || kare.length == 0 ? null : kare;
    } catch (IOException | RuntimeException e) {
      return null;
    }
  }

  private void dusunuyor() {
    Runnable haber = dusunmeBasladi;
    if (haber != null) haber.run();
  }

  /** Görme sorusu: kameradan bir kare alınır, soruyla birlikte modele gösterilir. */
  private Cevap goreCevapla(String cumle, Bellek.Kisi k, CumleDinleyici dinleyici) {
    if (!model.gorur()) return soz("Gözüm var ama gördüğümü anlayamıyorum: görme dosyam yüklü değil. Uygulamanın ayarlarından yüklenebilir.");
    byte[] kare = kareAl();
    if (kare == null) return soz("Şu an kameramdan görüntü alamıyorum.");
    dusunuyor();
    if (dinleyici != null) dinleyici.cumle("Bir bakayım.");  // bakıp anlamak zaman alır: kişi beklediğini bilsin
    AkisAyirici akis = dinleyici == null ? null : new AkisAyirici(dinleyici, false);
    String ham;
    try {
      ham = model.uretGorsel(gormeIstemi(k == null ? null : k.ad), cumle, kare, enCokSozcuk, akis);
    } catch (IOException | RuntimeException e) {
      return akis != null && !akis.verilen.isEmpty() ? soz("").kalanla("") : soz("Baktım ama ne gördüğümü çıkaramadım; bir daha sorar mısın?");
    }
    String s = kirp(duzMetin(ham));
    Cevap c = new Cevap(s.isEmpty() ? "Baktım ama bir şey seçemedim." : s, YOK, null, null, true);
    if (akis != null) c = akis.uzlastir(c);
    gecmiseEkle(cumle, c.soz);
    return c;
  }

  /** Görüntülü sorularda modele verilen kişilik metni. */
  String gormeIstemi(String kisi) {
    String adi = ad == null ? "" : ad.robotAdi();
    return "Sen " + (adi.isEmpty() ? "sevimli bir yavru köpek robotsun" : adi + " adında sevimli bir yavru köpek robotsun")
        + ". Sana kameranla şu an gördüğün görüntü gösteriliyor. Görüntüye bakarak Türkçe, kısa ve doğru cevap ver; en çok iki cümle. "
        + "Görmediğin şeyi uydurma; emin değilsen öyle söyle. İnsanların kim olduğunu yüzünden bilemezsin, yalnızca gördüğünü anlat. "
        + "Selam verme, kendini tanıtma." + (kisi == null ? "" : " Konuştuğun kişi: " + kisi + ".");
  }

  /** "Burası mutfak": yerin adı öğrenilmiştir; robot görebiliyorsa o anki görünüşünü de tarif ettirip saklar. */
  private Cevap yeriGorerekOgren(String yer, CumleDinleyici dinleyici) {
    String yalin = "Burayı " + yer + " olarak öğrendim.";
    if (model == null || !model.hazir() || !model.gorur()) return new Cevap(yalin, YOK, null, yer, false);
    byte[] kare = kareAl();
    if (kare == null) return new Cevap(yalin, YOK, null, yer, false);
    String once = "Burayı " + yer + " olarak öğreniyorum, etrafıma bakıyorum.";
    dusunuyor();
    if (dinleyici != null) dinleyici.cumle(once);
    String sonra;
    try {
      String tarif = kirp(duzMetin(model.uretGorsel(YER_SISTEMI, "Bu yeri sonra tanıyabilmek için tek cümleyle tarif et: göze çarpan eşyalar, renkler, zemin ve duvarlar.", kare, 40, null)));
      sonra = bellek.mekanGorunusu(yer, tarif) ? "Tamam, burayı görünce tanıyacağım." : "Ama iyi göremedim; yalnızca adını öğrendim.";
    } catch (IOException | RuntimeException e) {
      sonra = "Ama iyi göremedim; yalnızca adını öğrendim.";
    }
    return dinleyici != null ? new Cevap(once + " " + sonra, YOK, null, yer, false).kalanla(sonra) : new Cevap(yalin + " " + sonra, YOK, null, yer, false);
  }

  /** "Burası neresi": kameradaki görüntü, görünüşü bilinen yerlerin tarifleriyle birlikte modele sorulur. Tanınan yerin adı ya da null. */
  private String yeriGorerekTani(long simdiMs, CumleDinleyici dinleyici) {
    java.util.Map<String, String> bilinen = bellek.mekanGorunusleri();
    if (bilinen.isEmpty() || model == null || !model.hazir() || !model.gorur()) return null;
    byte[] kare = kareAl();
    if (kare == null) return null;
    dusunuyor();
    if (dinleyici != null) dinleyici.cumle("Bir bakayım.");
    StringBuilder soru = new StringBuilder("Bildiğin yerler:\n");
    int n = 1;
    for (java.util.Map.Entry<String, String> e : bilinen.entrySet()) soru.append(n++).append(". ").append(e.getKey()).append(": ").append(e.getValue()).append('\n');
    soru.append("Görüntüdeki yer bunlardan hangisi? Yalnızca yerin adını yaz. Hiçbirine benzemiyorsa yalnızca bilmiyorum yaz.");
    String ham;
    try {
      ham = kucuk(model.uretGorsel(YER_SISTEMI, soru.toString(), kare, 12, null));
    } catch (IOException | RuntimeException e) {
      return null;
    }
    if (ham.contains("bilmiyorum")) return null;
    String bulunan = null;
    for (String adi : bilinen.keySet()) if (ham.contains(kucuk(adi)) && (bulunan == null || adi.length() > bulunan.length())) bulunan = adi;  // "Oda" ile "Yatak odası": uzun olan
    if (bulunan != null) {
      sonMekan = bulunan;
      sonMekanMs = simdiMs;
    }
    return bulunan;
  }

  private static String kisalt(String s, int n) {
    return s.length() > n ? s.substring(0, n).trim() : s;
  }

  /** Modele verilen kişilik ve bellek metni. */
  String sistemIstemi(String kisi, String mekan) {
    String adi = ad == null ? "" : ad.robotAdi();
    return "Sen " + (adi.isEmpty() ? "sevimli bir yavru köpek robotsun" : adi + " adında sevimli bir yavru köpek robotsun")
        + ". Bu ailenin bir ferdisin; onları seversin. Türkçe konuş. Kısa, sıcak ve neşeli cevap ver; en çok iki cümle.\n"
        + "Bir şey sorulduysa önce doğru ve doğrudan cevabını ver. Bilmediğin şeyi uydurma. Her cevapta selam verme, aynı sözleri tekrarlama.\n"
        + bellek.ozet(kisi, mekan, 1500) + "Cevabını şu satırlarla yaz:\n" + "CEVAP: söyleyeceğin söz\n"
        + "KOMUT: yalnızca kişi senden bir hareket istediyse şu listeden biri (istemediyse bu satırı yazma): " + KOMUT_LISTESI + "\n"
        + "HATIRLA: yalnızca kişi kendisi hakkında kalıcı bir bilgi verdiyse, o bilgi (kısa)\n";
  }

  private static String etiket(String satir, String ad) {
    return satir.regionMatches(true, 0, ad, 0, ad.length()) ? satir.substring(ad.length()).trim() : null;
  }

  /** Modelin yazdığından söz, komut ve hatırlanacak bilgiyi ayırır; biçime uymayan çıktıyı da hoş görür. */
  private static final Pattern SORU = Pattern.compile("\\?|(^|\\s)(m[ıiuü]|m[ıiuü]s[ıiuü]n|m[ıiuü]s[ıiuü]n[ıiuü]z|m[ıiuü]y[ıiuü]m|m[ıiuü]y[ıiuü]z"
      + "|ne|neydi|neymiş|nedir|neler|neyi|neye|neden|niye|niçin|nasıl|kaç|kaçta|hangi|hangisi|kim|kimdi|kimdir|kimler|kimin|kime|nere\\S*)(\\s|$)");

  /** Cümle soru mu (konuşma tanıma noktalama koymaz; soru eklerine ve soru sözcüklerine de bakılır). */
  static boolean soruMu(String cumle) {
    return SORU.matcher(kucuk(cumle)).find();
  }

  private static String kucuk(String s) {
    return (s == null ? "" : s).replace("İ", "i").replace("I", "ı").toLowerCase(java.util.Locale.ROOT);
  }

  /**
   * Modelin kendiliğinden önerdiği komutlardan yalnız zararsız olanlar (baş, kol, ses) doğrudan uygulanır. Robotu
   * yürüten ya da durumunu değiştiren komutlar, kişinin cümlesinde o işi isteyen bir söz geçiyorsa uygulanır:
   * model sohbet ederken robotu kendi kafasına göre yürütmesin. (Açık komutlar zaten modele gelmeden yakalanır.)
   */
  private static final String[][] ISTEK_GEREKEN = {{"Gel", "gel", "yaklaş", "yanıma", "buraya"}, {"İleri git", "ileri", "git", "yürü", "ilerle"}, {"Geri git", "geri", "uzaklaş", "çekil"},
      {"Sağa dön", "sağ"}, {"Sola dön", "sol"}, {"Dur", "dur", "bekle"}, {"Fotoğraf çek", "foto", "resim", "çek"}, {"Işığı aç", "ışı", "aydınl", "karanlık"},
      {"Işığı kapat", "ışı", "söndür"}, {"Uyu", "uyu", "yat", "dinlen"}, {"Dans et", "dans", "oyna"}};

  static boolean komutUygun(String komutAdi, String cumle) {
    String c = kucuk(cumle);
    for (String[] k : ISTEK_GEREKEN) {
      if (!k[0].equalsIgnoreCase(komutAdi)) continue;
      for (int i = 1; i < k.length; i++) if (c.contains(k[i])) return true;
      return false;
    }
    return true;  // listede olmayanlar zararsız hareketlerdir
  }

  /** Sözcüklerin ilk üç harfi (Türkçede ekler sonda olduğu için kaba bir kök); kişinin adı sayılmaz. */
  private static java.util.Set<String> kokler(String metin, String kisi) {
    java.util.Set<String> k = new java.util.HashSet<>();
    String ad = kucuk(kisi);
    for (String w : kucuk(metin).split("[^\\p{L}\\p{N}]+")) if (w.length() >= 3 && !(ad.length() >= 3 && w.startsWith(ad))) k.add(w.substring(0, 3));
    return k;
  }

  /** Aynı bilgi başka sözlerle zaten kayıtlı mı (köklerin çoğu ortaksa). */
  private boolean benzerBilgiVar(String kisi, String bilgi) {
    Bellek.Kisi k = bellek.kisi(kisi);
    java.util.Set<String> yeni = kokler(bilgi, kisi);
    if (k == null || yeni.isEmpty()) return false;
    for (String eski : k.bilgiler) {
      java.util.Set<String> e = kokler(eski, kisi);
      int ortak = 0;
      for (String w : yeni) if (e.contains(w)) ortak++;
      if (ortak * 10 >= yeni.size() * 6) return true;
    }
    return false;
  }

  Cevap ayikla(String ham, String kisi, String cumle) {
    String soz = null;
    List<Cozucu.Komut> komutlar = new ArrayList<>();
    StringBuilder serbest = new StringBuilder();
    int hatirlanan = 0;
    for (String satir : (ham == null ? "" : ham).split("\n")) {
      String s = soyul(satir);
      if (s.isEmpty()) continue;
      String v;
      if ((v = etiket(s, "CEVAP:")) != null) {
        if (soz == null && !v.isEmpty()) soz = v;
      } else if ((v = etiket(s, "KOMUT:")) != null) {
        if (komutlar.size() >= 3 || v.isEmpty() || v.length() > 60) continue;
        Cozucu.Sonuc r = cozucu.coz(v);
        // tabloda olmayan öneri yok sayılır; yürüten komut için kişinin cümlesinde istek aranır
        if (r.otomatik() && !r.komutlar.isEmpty() && komutUygun(r.komutlar.get(0).ad, cumle)) komutlar.add(r.komutlar.get(0));
      } else if ((v = etiket(s, "HATIRLA:")) != null) {
        // Soru soran kişi kendisi hakkında bilgi vermiyordur: model öyle sansa da kaydedilmez. Aynı bilgi iki kez yazılmaz.
        if (kisi != null && hatirlanan < 2 && v.length() >= 3 && !v.equalsIgnoreCase("yok") && !soruMu(cumle) && !benzerBilgiVar(kisi, v) && bellek.bilgiEkle(kisi, v)) hatirlanan++;
      } else if (serbest.length() < 400) {
        serbest.append(serbest.length() > 0 ? " " : "").append(s);
      }
    }
    if (soz == null) soz = serbest.toString();
    soz = kirp(soz.replace("\"", "").trim());  // çok uzun cevap cümle sonunda kesilir
    if (soz.isEmpty()) soz = komutlar.isEmpty() ? "Hav!" : "Tamam.";
    return new Cevap(soz, komutlar, null, null, true);
  }

  /** Sohbet bitti (kişi değişti ya da uzun süre susuldu): özeti kişinin belleğine yazar ve geçmişi temizler. */
  public synchronized void kapat(String kisi, long simdiMs) {
    List<String> konusma = new ArrayList<>();
    for (int i = 0; i < gecmis.size(); i++) konusma.add((i % 2 == 0 ? "Kişi: " : "Sen: ") + gecmis.get(i));
    gecmis.clear();
    Bellek.Kisi k = bellek.kisi(kisi);
    if (k == null || konusma.isEmpty()) return;
    String ozet = null;
    if (model != null && model.hazir()) {
      try {
        String ham = model.uret("Aşağıdaki konuşmayı, sonra hatırlamak için tek kısa Türkçe cümleyle özetle. Yalnızca özeti yaz.", String.join("\n", konusma), 40);
        if (ham != null) ozet = ham.replace('\n', ' ').trim();
      } catch (IOException | RuntimeException e) {
        ozet = null;
      }
    }
    if (ozet == null || ozet.length() < 5) {  // model yoksa: ilk söylenenden kaba bir özet
      String ilk = konusma.get(0).replace("Kişi: ", "");
      ozet = "\"" + kisalt(ilk, 120) + "\" diye başlayan bir sohbet (" + konusma.size() / 2 + " soru)";
    }
    bellek.sohbetEkle(k.ad, simdiMs, ozet);
  }

  public synchronized int gecmisUzunlugu() {
    return gecmis.size();
  }
}
