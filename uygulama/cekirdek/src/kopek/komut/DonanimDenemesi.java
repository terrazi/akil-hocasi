package kopek.komut;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import kopek.ag.Goz;
import kopek.ag.Govde;
import kopek.ag.Json;
import kopek.ag.Kart;

/**
 * Donanım denemesi: robotun parçalarını tek tek çalıştırır. Kendi ölçebildiğini kendisi değerlendirir (kartlar, kamera,
 * mikrofon seviyesi, ölçerler); gözle ya da kulakla anlaşılacak olanı yapar ve kullanıcıya sorar (tekerlek döndü mü,
 * lamba yandı mı). Her adımın "kalırsa" metni, montaj kılavuzunda bakılacak kablo numaralarını söyler.
 */
public final class DonanimDenemesi {
  public enum Durum { GECTI, KALDI, SOR, ATLANDI }

  public static final class Adim {
    public final String kod, baslik;
    /** Başlatmadan önce kullanıcıya söylenecek (boş olabilir). */
    public final String once;
    /** Adım kalırsa bakılacak yerler. */
    public final String kalirsa;

    Adim(String kod, String baslik, String once, String kalirsa) {
      this.kod = kod;
      this.baslik = baslik;
      this.once = once;
      this.kalirsa = kalirsa;
    }
  }

  public static final class Sonuc {
    public final Durum durum;
    /** GECTI/KALDI/ATLANDI için açıklama; SOR için kullanıcıya sorulacak soru. */
    public final String aciklama;

    Sonuc(Durum durum, String aciklama) {
      this.durum = durum;
      this.aciklama = aciklama;
    }
  }

  /** Kamera kartı sonradan bulunabildiği için her seferinde sorulur; yoksa null. */
  public interface GozKaynagi {
    Goz goz();
  }

  private static final String KALDIR = "Robotu tekerlekleri boşta kalacak biçimde kaldırın ya da bir kutunun üstüne oturtun.";
  private static final List<Adim> ADIMLAR;

  static {
    List<Adim> a = new ArrayList<>();
    a.add(new Adim("baglanti", "Gövde kartı bağlantısı", "",
        "Robot açık mı (önce E pil yuvası), telefonla aynı Wi-Fi ağında mı? Ana ekrandaki bağlantı satırına bakın."));
    a.add(new Adim("servoKarti", "Servo kartı (PCA9685)", "",
        "S1–S4 kablolarına bakın (3V3, GND, 21, 22). Ölçerler takılıysa bu bağlantılar breadboard'dan geçer: Ö1–Ö6."));
    a.add(new Adim("solTeker", "Sol tekerlekler", KALDIR,
        "Hiç dönmediyse: M pil yuvası açık mı; G1, G2, G12 ve S5, S6 kablolarına bakın. Geri döndüyse: Ayarlar'da \"Sol tekerlekler ters dönüyorsa aç\". "
            + "Sağdakiler döndüyse: S5–S6 ile S7–S8 yer değiştirmiş."));
    a.add(new Adim("sagTeker", "Sağ tekerlekler", KALDIR,
        "Hiç dönmediyse: S7, S8 kablolarına ve L298N'in OUT3, OUT4 vidalarına bakın. Geri döndüyse: Ayarlar'da \"Sağ tekerlekler ters dönüyorsa aç\"."));
    a.add(new Adim("geri", "Geri gidiş", KALDIR,
        "Yalnız bir yan döndüyse o yanın kablolarına bakın (sol S5–S6, sağ S7–S8)."));
    a.add(new Adim("boyunYatay", "Baş sağa-sola (servo 0)", "",
        "Servonun fişi servo kartının 0 numaralı çıkışında mı; kahverengi kablo kartın kenarındaki sırada mı? Hiçbir servo oynamıyorsa G4, G5 (UBEC) ve E pili."));
    a.add(new Adim("boyunDikey", "Baş yukarı-aşağı (servo 1)", "",
        "Servonun fişi 1 numaralı çıkışta mı; kahverengi kablo kartın kenarındaki sırada mı?"));
    a.add(new Adim("solKol", "Sol kol (servo 2)", "",
        "Servonun fişi 2 numaralı çıkışta mı? Sağ kol oynadıysa 2 ve 3 numaralı fişler yer değiştirmiş."));
    a.add(new Adim("sagKol", "Sağ kol (servo 3)", "",
        "Servonun fişi 3 numaralı çıkışta mı?"));
    a.add(new Adim("kirmizi", "Kırmızı lamba", "",
        "S25, S26 kablolarına bakın (5 numaralı çıkış). LED ters takılmış olabilir: bacaklarını yer değiştirin."));
    a.add(new Adim("sari", "Sarı lamba", "",
        "S23, S24 kablolarına bakın (4 numaralı çıkış). LED ters takılmış olabilir: bacaklarını yer değiştirin."));
    a.add(new Adim("yesil", "Yeşil lamba", "",
        "S27, S28 kablolarına bakın (6 numaralı çıkış). LED ters takılmış olabilir: bacaklarını yer değiştirin."));
    a.add(new Adim("hoparlor", "Hoparlör", "",
        "Amplifikatörün ses düğmesi açık mı? S9, S10 (ses girişi) ve G10, G11 (amplifikatörün beslemesi) kablolarına bakın."));
    a.add(new Adim("solMik", "Sol mikrofon", "Başlat'a bastıktan sonra dört saniye boyunca robotun sol kulağının yanında konuşun ya da el çırpın.",
        "S11–S16 kablolarına bakın (23, 32, 33, 34 ve iki GND)."));
    a.add(new Adim("sagMik", "Sağ mikrofon", "Başlat'a bastıktan sonra dört saniye boyunca robotun sağ kulağının yanında konuşun ya da el çırpın.",
        "S17–S22 kablolarına bakın (13, 27, 14, 35 ve iki GND)."));
    a.add(new Adim("kamera", "Kamera (göz kartı)", "",
        "Kamera kartının lambası yanıyor mu (G8, G9)? Kart Wi-Fi ağına bağlanmış mı? Kamera şeridi yuvasına tam oturmuş mu?"));
    a.add(new Adim("onMesafe", "Ön mesafe ölçer", "Elinizi robotun önünde, yaklaşık 20 santim uzakta tutun ve Başlat'a basın.",
        "Ö9–Ö12 kablolarına bakın. Ölçerin küçük penceresinin önü kapalı olmasın."));
    a.add(new Adim("solKose", "Sol ön köşe ölçeri", "Başlat'a bastıktan sonra elinizi sol ön köşenin 5–10 santim önüne tutun.",
        "Ö13–Ö15 kablolarına bakın. Modülün üzerindeki vidayla uzaklığı ayarlayın. Modülün ışığı yandığı halde görülmüyorsa Ayarlar'da \"Köşe ölçerleri engel görünce 1 veriyorsa aç\"."));
    a.add(new Adim("sagKose", "Sağ ön köşe ölçeri", "Başlat'a bastıktan sonra elinizi sağ ön köşenin 5–10 santim önüne tutun.",
        "Ö16–Ö18 kablolarına bakın. Modülün üzerindeki vidayla uzaklığı ayarlayın."));
    a.add(new Adim("pilE", "Elektronik pili ölçeri (E)", "",
        "Ö19–Ö21 kablolarına ve Ayarlar'daki \"Gerilim ölçerin bölme oranı\" ile \"Bir pil yuvasındaki pil sayısı\" ayarlarına bakın."));
    a.add(new Adim("pilM", "Motor pili ölçeri (M)", "",
        "Ö22–Ö24 kablolarına bakın; M pil yuvası açık mı?"));
    ADIMLAR = Collections.unmodifiableList(a);
  }

  private final Govde govde;
  private final GozKaynagi goz;

  public DonanimDenemesi(Govde govde, GozKaynagi goz) {
    this.govde = govde;
    this.goz = goz;
  }

  public static List<Adim> adimlar() {
    return ADIMLAR;
  }

  /** Sonuçların bir satırlık özeti. null: henüz denenmedi. */
  public static String ozet(List<Durum> sonuclar) {
    int gecti = 0, kaldi = 0, atlandi = 0, kalan = 0;
    for (Durum d : sonuclar) {
      if (d == Durum.GECTI) gecti++;
      else if (d == Durum.KALDI) kaldi++;
      else if (d == Durum.ATLANDI) atlandi++;
      else kalan++;
    }
    StringBuilder b = new StringBuilder();
    b.append(sonuclar.size()).append(" adımdan ").append(gecti).append(" geçti");
    if (kaldi > 0) b.append(", ").append(kaldi).append(" kaldı");
    if (atlandi > 0) b.append(", ").append(atlandi).append(" atlandı");
    if (kalan > 0) b.append(", ").append(kalan).append(" denenmedi");
    return b.append('.').toString();
  }

  /** Adımı çalıştırır (birkaç saniye sürebilir; arka planda çağrılmalı). Hata fırlatmaz: robota ulaşılamazsa adım kalır. */
  public Sonuc calistir(int no) {
    if (no < 0 || no >= ADIMLAR.size()) return new Sonuc(Durum.KALDI, "Böyle bir adım yok.");
    try {
      return yap(ADIMLAR.get(no).kod);
    } catch (IOException e) {
      return new Sonuc(Durum.KALDI, "Robota ulaşılamadı: " + (e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage()));
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return new Sonuc(Durum.KALDI, "Deneme yarıda kesildi.");
    }
  }

  private static Sonuc gecti(String m) {
    return new Sonuc(Durum.GECTI, m);
  }

  private static Sonuc kaldi(String m) {
    return new Sonuc(Durum.KALDI, m);
  }

  private static Sonuc sor(String m) {
    return new Sonuc(Durum.SOR, m);
  }

  private static Sonuc atlandi(String m) {
    return new Sonuc(Durum.ATLANDI, m);
  }

  private static String volt(int mv) {
    return String.format(Locale.ROOT, "%d,%d V", mv / 1000, (mv % 1000) / 100);
  }

  private Sonuc yap(String kod) throws IOException, InterruptedException {
    switch (kod) {
      case "baglanti": {
        Map<String, Object> d = govde.durum();
        int rssi = Json.tam(d, "ag.rssi", 0);
        String m = Json.metin(d, "ad", "Robot") + " cevap veriyor; yazılım sürümü " + Json.metin(d, "surum", "?");
        if (rssi != 0) m += ", Wi-Fi " + rssi + " dBm" + (rssi < -75 ? " (zayıf: robotu modeme yaklaştırın)" : "");
        int cokme = Json.tam(d, "sistem.cokme", 0);
        if (cokme > 0) m += ". Beklenmeyen yeniden başlama sayısı: " + cokme + " (pil zayıfsa ya da servolar beslemeyi düşürüyorsa olur)";
        return gecti(m + ".");
      }
      case "servoKarti":
        return Json.dogru(govde.durum(), "sistem.servoKarti") ? gecti("Servo kartı bulundu.") : kaldi("Servo kartı bulunamadı.");
      case "solTeker":
        return teker(45, 0, "Yalnızca sol iki tekerlek ileri doğru döndü mü?");
      case "sagTeker":
        return teker(0, 45, "Yalnızca sağ iki tekerlek ileri doğru döndü mü?");
      case "geri":
        return teker(-45, -45, "Dört tekerlek birlikte geri doğru döndü mü?");
      case "boyunYatay":
        return servo(0, 40, -40, "Baş önce sağa, sonra sola döndü ve ortaya geldi mi?");
      case "boyunDikey":
        return servo(1, 30, -20, "Baş önce yukarı, sonra aşağı baktı ve ortaya geldi mi?");
      case "solKol":
        return servo(2, 70, 0, "Sol kol kalkıp indi mi?");
      case "sagKol":
        return servo(3, 70, 0, "Sağ kol kalkıp indi mi?");
      case "kirmizi":
        return lamba(1, "Yalnızca kırmızı lamba üç saniye yandı mı?");
      case "sari":
        return lamba(2, "Yalnızca sarı lamba üç saniye yandı mı?");
      case "yesil":
        return lamba(4, "Yalnızca yeşil lamba üç saniye yandı mı?");
      case "hoparlor":
        govde.ses("hav", 2);
        Thread.sleep(1500);
        return sor("İki kez havlama sesi duyuldu mu?");
      case "solMik":
        return mikrofon("sol", "Sol");
      case "sagMik":
        return mikrofon("sag", "Sağ");
      case "kamera":
        return kamera();
      case "onMesafe": {
        Map<String, Object> d = govde.durum();
        if (!Json.dogru(d, "sistem.mesafeOlcer") && Json.tam(d, "olcer.mesafe", -1) < 0)
          return atlandi("Ön mesafe ölçer takılı değil ya da bulunamadı (isteğe bağlı; montaj kılavuzu Bölüm 11).");
        int[] o = new int[5];
        for (int i = 0; i < o.length; i++) {
          o[i] = Json.tam(govde.durum(), "olcer.mesafe", -1);
          Thread.sleep(200);
        }
        java.util.Arrays.sort(o);
        int mm = o[o.length / 2];
        if (mm < 0) return kaldi("Ölçer bulundu ama ölçüm gelmiyor.");
        if (mm >= 2000) return sor("Ölçer önünde iki metreye kadar bir şey görmüyor. Önü gerçekten boş mu?");
        return sor("Ölçülen uzaklık " + Math.max(1, Math.round(mm / 10f)) + " santim. Elinizin uzaklığıyla uyuşuyor mu?");
      }
      case "solKose":
        return kose("sol", "Sol");
      case "sagKose":
        return kose("sag", "Sağ");
      case "pilE":
        return pil("pilE", "Elektronik pili");
      case "pilM":
        return pil("pilM", "Motor pili");
      default:
        return kaldi("Böyle bir adım yok.");
    }
  }

  private Sonuc teker(int sol, int sag, String soru) throws IOException, InterruptedException {
    Map<String, Object> c = govde.al("/api/sur?sol=" + sol + "&sag=" + sag + "&ms=900");
    String engel = Json.metin(c, "engel", "");
    if (engel.equals("pil")) return kaldi("Pil bitmek üzere göründüğü için tekerlekler çalıştırılmadı. Pilleri şarj edin; piller doluysa pil ölçer adımlarına bakın.");
    if (!engel.isEmpty()) return atlandi("Ölçerler önünde engel gördüğü için tekerlekler çalıştırılmadı. Robotun önünü açıp yeniden deneyin.");
    Thread.sleep(1100);
    govde.dur(false);
    return sor(soru);
  }

  private Sonuc servo(int no, double bir, double iki, String soru) throws IOException, InterruptedException {
    if (!Json.dogru(govde.durum(), "sistem.servoKarti")) return kaldi("Servo kartı bulunamadığı için servo oynatılamadı.");
    double[] a = {Double.NaN, Double.NaN, Double.NaN, Double.NaN};
    for (double hedef : new double[] {bir, iki, 0}) {
      a[no] = hedef;
      govde.servo(a[0], a[1], a[2], a[3], 0);
      Thread.sleep(900);
    }
    return sor(soru);
  }

  private Sonuc lamba(int maske, String soru) throws IOException, InterruptedException {
    if (!Json.dogru(govde.durum(), "sistem.servoKarti")) return kaldi("Lambalar servo kartına bağlıdır; servo kartı bulunamadı.");
    govde.isik("sabit", maske, 3000);
    Thread.sleep(3200);
    govde.isik("otomatik", 7, 100);
    return sor(soru);
  }

  private Sonuc mikrofon(String alan, String ad) throws IOException, InterruptedException {
    Map<String, Object> d = govde.durum();
    if (!Json.dogru(d, "sistem.mikrofon")) return kaldi("Mikrofonlar başlatılamadı.");
    boolean acikti = Json.dogru(d, "mik.acik");
    if (!acikti) govde.mikrofon(true, Govde.KAPI_MIKROFON);
    int enCok = 0;
    try {
      for (int i = 0; i < 16; i++) {
        Thread.sleep(250);
        enCok = Math.max(enCok, Json.tam(govde.durum(), "mik." + alan, 0));
      }
    } finally {
      if (!acikti) govde.mikrofon(false, 0);
    }
    if (enCok >= 20) return gecti(ad + " mikrofon sesi duydu (en yüksek seviye " + enCok + "/255).");
    return kaldi(ad + " mikrofondan ses gelmedi (en yüksek seviye " + enCok + "/255).");
  }

  private Sonuc kamera() throws IOException {
    Goz g = goz == null ? null : goz.goz();
    if (g == null) {
      String adres = govde.gozAdresi();
      if (adres.isEmpty()) return kaldi("Kamera kartı bulunamadı: gövde kartı onu ağda hiç görmedi.");
      g = new Goz(adres, null);
    }
    byte[] k = g.foto(false);
    boolean jpeg = k != null && k.length > 1000 && (k[0] & 0xFF) == 0xFF && (k[1] & 0xFF) == 0xD8 && (k[k.length - 2] & 0xFF) == 0xFF
        && (k[k.length - 1] & 0xFF) == 0xD9;
    if (!jpeg) return kaldi("Kamera kartı cevap verdi ama düzgün bir görüntü gelmedi (" + (k == null ? 0 : k.length) + " bayt).");
    return gecti("Kameradan görüntü alındı (" + k.length / 1024 + " KB).");
  }

  private int ayar(String anahtar, int yoksa) throws IOException {
    for (Kart.Ayar a : govde.ayarlar())
      if (a.anahtar.equals(anahtar)) return a.deger;
    return yoksa;
  }

  private Sonuc kose(String alan, String ad) throws IOException, InterruptedException {
    if (ayar("engel.kose", 0) == 0)
      return atlandi("Köşe ölçerleri Ayarlar'da işaretli değil. Takılıysa \"Sağ ve sol ön köşe engel ölçerleri takılı\" seçeneğini işaretleyip yeniden deneyin.");
    for (int i = 0; i < 24; i++) {
      if (Json.dogru(govde.durum(), "olcer." + alan)) return gecti(ad + " köşe ölçeri elinizi gördü.");
      Thread.sleep(250);
    }
    return kaldi(ad + " köşe ölçeri altı saniye boyunca bir şey görmedi.");
  }

  private Sonuc pil(String alan, String ad) throws IOException {
    Map<String, Object> d = govde.durum();
    int mv = Json.tam(d, "olcer." + alan, -1);
    if (mv < 0) return atlandi(ad + " için gerilim ölçer Ayarlar'da işaretli değil (isteğe bağlı; montaj kılavuzu Bölüm 11).");
    int hucre = Math.max(1, ayar("pil.hucre", 2));
    int biri = mv / hucre;
    String okunan = ad + " " + volt(mv);
    if (biri < 1500) return kaldi(okunan + " okunuyor: ölçer bağlı değil ya da pil yuvası kapalı görünüyor.");
    if (biri > 4350) return kaldi(okunan + " okunuyor; " + hucre + " pil için en çok " + volt(hucre * 4200) + " beklenir. Bölme oranı ayarı yanlış olabilir.");
    if (biri < 3100) return kaldi(okunan + " okunuyor: pil bitmek üzere, şarj edin.");
    return gecti(okunan + ", yüzde " + Json.tam(d, "olcer." + alan + "Yuzde", 0) + ".");
  }
}
