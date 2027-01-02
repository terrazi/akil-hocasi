package kopek.sinama;

import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.io.IOException;
import java.util.Map;
import java.util.Random;
import kopek.Depo;
import kopek.ag.Govde;
import kopek.ag.Json;
import kopek.ag.Kart;
import kopek.davranis.Davranis;
import kopek.davranis.SesYonetici;
import kopek.davranis.Tercihler;
import kopek.komut.Cozucu;
import kopek.komut.Eylemci;
import kopek.komut.Ogrenme;

/** Uçtan uca: Türkçe cümle → komut çözücü → eylem katmanı → benzetimdeki robotun gerçekten yaptığı. */
public final class EylemSinama {
  /** Karttaki "Lambalar açık" ayarının değeri; bulunamazsa -1. */
  static int lambaAyari(kopek.ag.Govde g) throws java.io.IOException {
    for (kopek.ag.Kart.Ayar x : g.ayarlar()) if (x.anahtar.equals("isik.acik")) return Integer.parseInt(String.valueOf(x.deger).trim());
    return -1;
  }

  static int adet, hata;
  static final int G = 38080, Z = 38081, A = 38082;
  static Process benzetim;
  static String yol, kareler, kaynak;

  static void bekle(boolean kosul, String ne) {
    adet++;
    if (!kosul) {
      hata++;
      System.out.println("  HATA: " + ne);
    }
  }

  static void baslat() throws Exception {
    benzetim = new ProcessBuilder(yol, "--govde", "" + G, "--goz", "" + Z, "--akis", "" + A, "--kareler", kareler).redirectErrorStream(true).start();
    new BufferedReader(new InputStreamReader(benzetim.getInputStream())).readLine();
  }

  static void uyu(int ms) throws InterruptedException {
    Thread.sleep(ms);
  }

  static final class Bellek implements Depo {
    String m = "";

    public String oku() {
      return m;
    }

    public void yaz(String metin) {
      m = metin;
    }
  }

  static final class SahteTelefon implements Eylemci.Telefon {
    final List<String> sozler = Collections.synchronizedList(new ArrayList<String>());
    final List<String> model = Collections.synchronizedList(new ArrayList<String>());
    volatile byte[] foto;
    volatile int sus, kamera = -1, sesli = -1, nobet = -1;

    public void soyle(String m) {
      sozler.add(m);
    }

    public void sus() {
      sus++;
    }

    public void fotoKaydet(byte[] j) {
      foto = j;
    }

    public void kamera(boolean ac) {
      kamera = ac ? 1 : 0;
    }

    public void sesliMod(boolean h) {
      sesli = h ? 1 : 0;
    }

    public void nobet(boolean ac) {
      nobet = ac ? 1 : 0;
    }

    public void baglantiyiKes() {}

    public void modeleSor(String c) {
      model.add(c);
    }

    String son() {
      return sozler.isEmpty() ? "" : sozler.get(sozler.size() - 1);
    }
  }

  static Kart ham;
  static Govde govde;

  /** Benzetimdeki robotun odadaki yeri ve yönü: {x, y, yön} (santim, derece). */
  static double[] konum() throws Exception {
    Map<String, Object> b = Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8"));
    return new double[] {Json.sayi(b, "x", 0), Json.sayi(b, "y", 0), Json.sayi(b, "yon", 0)};
  }

  static void konumSifirla() throws Exception {
    ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
  }

  static double aciFarki(double a) {
    a = a % 360;
    return a > 180 ? a - 360 : a < -180 ? a + 360 : a;
  }

  /**
   * Odada duran bir kişi (sahte yüz bulucu): benzetimdeki robotun yerine, yönüne ve başının açılarına göre yüzün
   * kamera görüntüsünde nereye ve ne büyüklükte düşeceğini hesaplar; görüş alanının dışındaysa yüz yoktur.
   */
  static final class SahteKisi implements kopek.komut.YuzBulucu {
    volatile double x, y, yuzBoyu = 80;  // kişinin yeri ve yüzünün kameradan yüksekliği (santim)
    volatile boolean var = true, kareHatasi = false;
    volatile int bakis = 0, gorulen = 0;
    final double gorus;

    SahteKisi(double gorusAcisi) {
      gorus = gorusAcisi;
    }

    double mesafe() throws Exception {
      double[] k = konum();
      return Math.hypot(x - k[0], y - k[1]);
    }

    /** Kişinin, robotun gövdesinin baktığı yöne göre açısı. */
    double yon() throws Exception {
      double[] k = konum();
      return aciFarki(Math.toDegrees(Math.atan2(x - k[0], y - k[1])) - k[2]);
    }

    @Override
    public Yuz bul(byte[] jpeg) throws IOException {
      bakis++;
      if (kareHatasi || jpeg == null || jpeg.length < 100) throw new IOException("kare yok");
      try {
        double[] k = konum();
        Map<String, Object> d = govde.durum();
        double dx = x - k[0], dy = y - k[1], uzak = Math.hypot(dx, dy);
        double yatay = aciFarki(Math.toDegrees(Math.atan2(dx, dy)) - k[2] - Json.sayi(d, "servo.pan", 0));
        double dikey = Math.toDegrees(Math.atan2(yuzBoyu, uzak)) - Json.sayi(d, "servo.tilt", 0);
        double dikeyGorus = gorus * 0.75, en = 15 / (2 * Math.tan(Math.toRadians(gorus / 2)) * uzak);
        if (!var || Math.abs(yatay) > gorus / 2 - 2 || Math.abs(dikey) > dikeyGorus / 2 - 2 || en < 0.035) return null;
        gorulen++;
        return new Yuz(0.5 + yatay / gorus, 0.5 - dikey / dikeyGorus, en);
      } catch (IOException x2) {
        throw x2;
      } catch (Exception x2) {
        throw new IOException(x2);
      }
    }
  }

  static int[] motor() throws Exception {
    List<Object> m = Json.dizi(Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8")), "motor");
    return new int[] {(int) Math.round((Double) m.get(0)), (int) Math.round((Double) m.get(1))};
  }

  static int hamTam(String ad) throws Exception {
    return Json.tam(Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8")), ad, -1);
  }

  static void bitsin(Eylemci e, int enCokMs) throws Exception {
    long t0 = System.currentTimeMillis();
    uyu(250);
    while (e.mesgul() && System.currentTimeMillis() - t0 < enCokMs) uyu(50);
  }

  static Cozucu cozucu() throws Exception {
    return new Cozucu(new InputStreamReader(new FileInputStream(kaynak + "/komutlar.tsv"), StandardCharsets.UTF_8));
  }

  public static void main(String[] a) throws Exception {
    yol = a[0];
    kareler = a[1];
    kaynak = a[2];
    new java.io.File("/tmp/benzetim-govde-ayar.txt").delete();
    new java.io.File("/tmp/benzetim-goz-ayar.txt").delete();

    System.out.println("0. Tercihler ve ses kanalları");
    Bellek tDepo = new Bellek();
    Tercihler t = new Tercihler(tDepo);
    bekle(t.al("ses.cikis") == 0 && t.al("ses.perde") == 140 && Tercihler.tanimlar().size() == 30 && t.al("takip.yakinlik") == 22 && t.acik("model.akis") && t.acik("gorme.acik") && t.al("gorme.parca") == 128, "varsayılanlar");
    bekle(!t.yaz("ses.cikis", 7) && !t.yaz("yok", 1) && t.yaz("ses.cikis", 2) && t.yaz("hareket.surekliSn", 2), "aralık denetimi");
    Tercihler t2 = new Tercihler(tDepo);
    bekle(t2.al("ses.cikis") == 2 && t2.al("hareket.surekliSn") == 2 && t2.al("ses.giris") == 0, "tercihler kalıcı");
    tDepo.m = "ses.cikis=99\nbozuk\nses.hiz=abc\nses.giris=1\n";
    bekle(new Tercihler(tDepo).al("ses.cikis") == 0 && new Tercihler(tDepo).al("ses.giris") == 1, "bozuk kayıt çökertmez");
    tDepo.m = "";
    t = new Tercihler(tDepo);
    t.yaz("hareket.surekliSn", 2);
    SesYonetici sy = new SesYonetici(t);
    bekle(sy.cikisKulaklik() && !sy.cikisRobot() && sy.girisKulaklik() && !sy.girisRobot(), "varsayılan: kulaklıktan dinle, kulaklıktan söyle");
    bekle(!sy.robotMikrofonuKabul(false, 1000), "robot mikrofonu kapalıyken kabul edilmez");
    t.yaz("ses.cikis", 2);
    t.yaz("ses.giris", 2);
    bekle(sy.cikisKulaklik() && sy.cikisRobot() && sy.girisKulaklik() && sy.girisRobot(), "ikisi birden");
    bekle(sy.robotMikrofonuKabul(false, 10000), "sessizken robot mikrofonu dinlenir");
    sy.robotKonusuyor(true, 11000);
    bekle(!sy.robotMikrofonuKabul(false, 11500), "robot konuşurken kendi sesini dinlemez");
    sy.robotKonusuyor(false, 12000);
    bekle(!sy.robotMikrofonuKabul(false, 12300) && sy.robotMikrofonuKabul(false, 12500), "konuşma bitince 400 ms sonra yeniden dinler");
    bekle(!sy.robotMikrofonuKabul(true, 13000) && !sy.robotMikrofonuKabul(false, 13200) && sy.robotMikrofonuKabul(false, 13500), "köpek sesi çalarken de dinlemez");
    bekle(sy.cumleKabul(Tercihler.KULAKLIK, "ileri git", 20000) && !sy.cumleKabul(Tercihler.ROBOT, "ileri git", 20800), "aynı cümle iki kanaldan gelirse bir kez işlenir");
    bekle(sy.cumleKabul(Tercihler.ROBOT, "dur", 20900) && sy.cumleKabul(Tercihler.KULAKLIK, "ileri git", 30000), "farklı cümle ve sonraki tekrar kabul");
    t.yaz("ses.cikis", 1);
    t.yaz("ses.giris", 1);
    bekle(!sy.cikisKulaklik() && sy.cikisRobot() && !sy.girisKulaklik() && sy.girisRobot(), "yalnız robot");

    // WAV çözme ve örnekleme hızı değiştirme (telefonun ürettiği konuşma robota 16 kHz gider)
    int hz = 22050, n = hz;  // 1 saniye, 2 kanal, 16 bit, 500 Hz
    java.io.ByteArrayOutputStream w = new java.io.ByteArrayOutputStream();
    java.nio.ByteBuffer bb = java.nio.ByteBuffer.allocate(64 + n * 4).order(java.nio.ByteOrder.LITTLE_ENDIAN);
    bb.put("RIFF".getBytes()).putInt(40 + n * 4).put("WAVE".getBytes()).put("fmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 2).putInt(hz)
        .putInt(hz * 4).putShort((short) 4).putShort((short) 16).put("LIST".getBytes()).putInt(0).put("data".getBytes()).putInt(n * 4);
    for (int i = 0; i < n; i++) {
      short v = (short) (10000 * Math.sin(2 * Math.PI * 500 * i / hz));
      bb.putShort(v).putShort(v);
    }
    w.write(bb.array(), 0, bb.position());
    kopek.ses.Ses.Kayit kay = kopek.ses.Ses.wavCoz(w.toByteArray());
    bekle(kay.hiz == 22050 && kay.ornek.length == n && kay.sureMs() == 1000, "WAV çözüldü (" + kay.ornek.length + " örnek)");
    short[] on6 = kopek.ses.Ses.ornekle(kay.ornek, kay.hiz, 16000);
    int gecis = 0;
    for (int i = 1; i < on6.length; i++) if (on6[i - 1] < 0 && on6[i] >= 0) gecis++;
    bekle(Math.abs(on6.length - 16000) <= 1 && Math.abs(gecis - 500) <= 1 && kopek.ses.Ses.tepe(on6, on6.length) > 8500, "16 kHz'e indirildi, ses aynı (" + gecis + " Hz)");
    boolean wavHata = false;
    try {
      kopek.ses.Ses.wavCoz(new byte[100]);
    } catch (IllegalArgumentException x) {
      wavHata = true;
    }
    java.util.Random rr = new java.util.Random(9);
    for (int i = 0; i < 20000 && wavHata; i++) {  // bozuk dosya çökertmez
      byte[] bz = w.toByteArray();
      int boy = 12 + rr.nextInt(120);
      byte[] kes = java.util.Arrays.copyOf(bz, boy);
      for (int k = 0; k < 6; k++) kes[rr.nextInt(boy)] = (byte) rr.nextInt(256);
      try {
        kopek.ses.Ses.wavCoz(kes);
      } catch (IllegalArgumentException x) {
        // beklenen
      } catch (RuntimeException x) {
        wavHata = false;
        System.out.println("  beklenmeyen: " + x);
      }
    }
    bekle(wavHata, "bozuk WAV yalnızca IllegalArgumentException verir");

    baslat();
    try {
      govde = new Govde("127.0.0.1:" + G, null);
      ham = new Kart("127.0.0.1:" + G, null);
      Bellek oDepo = new Bellek();
      SahteTelefon tel = new SahteTelefon();
      Ogrenme og = new Ogrenme(cozucu(), oDepo);
      Eylemci e = new Eylemci(govde, tel, og, t);
      uyu(2600);

      System.out.println("1. Yürüme ve dönme");
      bekle(e.isle("hey oğlum biraz ileri git").tur.equals("Otomatik"), "karar otomatik");
      uyu(350);
      bekle(motor()[0] > 0 && motor()[1] > 0, "biraz ileri: yürüyor");
      uyu(1100);
      bekle(motor()[0] == 0 && !e.mesgul(), "20 santim sonra durdu");
      e.isle("iki saniye ileri git sonra sağa dön");
      uyu(600);
      bekle(motor()[0] > 0 && motor()[1] > 0, "önce ileri");
      uyu(1750);
      int[] m = motor();
      bekle(m[0] > 0 && m[1] < 0, "sonra sağa dönüyor: " + m[0] + "/" + m[1]);
      bitsin(e, 3000);
      bekle(motor()[0] == 0 && motor()[1] == 0, "iş bitince durdu");
      e.isle("ileri git");
      uyu(1200);
      bekle(motor()[0] > 0, "süresiz ileri sürüyor");
      long t0 = System.currentTimeMillis();
      e.isle("dur");
      uyu(120);
      bekle(motor()[0] == 0 && tel.sus >= 1, "dur anında durdurdu");
      bitsin(e, 1000);
      bekle(!e.mesgul(), "dur sonrası boşta");
      e.isle("geri git");
      uyu(700);
      bekle(motor()[0] < 0 && motor()[1] < 0, "geri gidiyor");
      uyu(1900);
      bekle(motor()[0] == 0, "süresiz yürüyüş 2 saniyede kendiliğinden bitti");
      e.isle("ileri git");
      uyu(600);
      e.isle("sola dön");
      uyu(400);
      m = motor();
      bekle(m[0] < 0 && m[1] > 0, "yeni komut süresiz yürüyüşü bitirdi: " + m[0] + "/" + m[1]);
      bitsin(e, 2000);
      e.isle("beş saniye ileri git");
      uyu(800);
      e.isle("bekle");
      uyu(350);
      bekle(motor()[0] == 0 && e.mesgul(), "duraklat: durdu ama iş bekliyor");
      e.isle("devam et");
      uyu(500);
      bekle(motor()[0] > 0, "devam et: yeniden yürüyor");
      e.isle("sakın ileri gitme");
      uyu(150);
      bekle(motor()[0] == 0, "olumsuz emir durdurur");
      bitsin(e, 1000);

      System.out.println("2. Baş, hareketler, kamera, ses");
      e.isle("sağa bak");
      bitsin(e, 2000);
      bekle(Math.abs(Json.sayi(govde.durum(), "servo.pan", 0) - 45) < 0.5, "sağa bak: baş 45 derece");
      e.isle("yukarı bak sonra yukarı bak");
      bitsin(e, 2000);
      e.isle("yukarı bak");
      bitsin(e, 2000);
      bekle(Math.abs(Json.sayi(govde.durum(), "servo.tilt", 0) - 30) < 0.5, "iki kez yukarı bak: 30 derece");
      e.isle("karşıya bak");
      bitsin(e, 2000);
      Map<String, Object> d = govde.durum();
      bekle(Math.abs(Json.sayi(d, "servo.pan", 9)) < 0.5 && Math.abs(Json.sayi(d, "servo.tilt", 9)) < 0.5, "karşıya bak: baş ortada");
      e.isle("lütfen selam ver");
      uyu(250);
      bekle(Json.metin(govde.durum(), "hareket", "").equals("selam"), "selam hareketi başladı");
      bitsin(e, 6000);
      bekle(!e.mesgul() && Json.metin(govde.durum(), "hareket", "x").isEmpty(), "hareket bitince sıradaki işe geçilir");
      e.isle("fotoğraf çek");
      bitsin(e, 3000);
      bekle(tel.foto != null && (tel.foto[0] & 0xFF) == 0xFF && (tel.foto[1] & 0xFF) == 0xD8 && tel.son().equals("Çektim."), "fotoğraf telefona kaydedildi");
      e.isle("ışığı aç");
      bitsin(e, 2000);
      bekle(hamTam("flas") == 153, "flaş yandı");
      e.isle("ışığı kapat");
      bitsin(e, 2000);
      bekle(hamTam("flas") == 0, "flaş söndü");
      e.isle("saat kaç");
      bitsin(e, 2000);
      bekle(tel.son().matches("Saat \\d{1,2}:\\d\\d\\."), "saat söylendi: " + tel.son());
      e.isle("sesi kıs");
      bitsin(e, 2000);
      bekle(Json.tam(govde.durum(), "ses.duzey", 0) == 65, "ses 80'den 65'e indi");
      e.isle("lambaları söndür");
      bitsin(e, 2000);
      bekle(lambaAyari(govde) == 0, "lambaları söndür: karttaki lamba ayarı kapandı");
      e.isle("hey dostum lambaların yansın artık");
      bitsin(e, 2000);
      bekle(lambaAyari(govde) == 1, "cümle içinden lambaları aç: lamba ayarı yeniden açıldı");
      e.isle("sesli mod");
      bitsin(e, 2000);
      bekle(tel.sesli == 1, "sesli mod telefona bildirildi");
      uyu(600);
      int once = hamTam("hoparlorCalinan");
      e.isle("üç saniye sonra havla");
      bitsin(e, 1000);
      uyu(1200);
      bekle(tel.son().equals("Tamam.") && hamTam("hoparlorCalinan") == once, "gecikmeli komut hemen çalışmadı");
      uyu(3500);
      bekle(hamTam("hoparlorCalinan") > once + 2000, "üç saniye sonra havladı");
      bitsin(e, 4000);

      System.out.println("3. Sözle öğretme");
      bekle(e.isle("zıpla dediğimde dans et").tur.equals("Öğrenildi"), "yeni söz öğrenildi");
      e.isle("zıpla");
      uyu(300);
      bekle(Json.metin(govde.durum(), "hareket", "").equals("dans"), "öğrenilen söz çalışıyor");
      e.isle("dur");
      bekle(e.isle("takla at dediğimde biraz ileri git sonra selam ver").tur.equals("Öğrenildi"), "çok adımlı görev öğrenildi");
      e.isle("takla at");
      uyu(400);
      bekle(motor()[0] > 0, "görevin ilk adımı");
      uyu(1200);
      bekle(Json.metin(govde.durum(), "hareket", "").equals("selam"), "görevin ikinci adımı");
      e.isle("dur");
      bekle(e.isle("dur dediğimde dans et").tur.equals("Reddedildi"), "dur'un anlamı değiştirilemez");
      bekle(e.isle("adın karabaş olsun").tur.equals("Öğrenildi") && e.isle("karabaş gel").tur.equals("Otomatik"), "ad koyma");
      bekle(Json.metin(govde.durum(), "ad", "").equals("Karabaş"), "sözle verilen ad robotun kartına da yazıldı");
      e.isle("dur");
      Ogrenme o2 = new Ogrenme(cozucu(), oDepo);  // uygulama yeniden açıldı
      Cozucu.Sonuc r = o2.dinle("zıpla", false).sonuc;
      bekle(r.otomatik() && r.komutlar.size() == 1 && r.komutlar.get(0).ad.equals("Dans et"), "öğrenilen söz kalıcı");
      r = o2.dinle("karabaş takla at", false).sonuc;
      bekle(r.otomatik() && r.komutlar.size() == 2 && r.komutlar.get(1).ad.equals("Selam ver") && o2.ogrenilenSayisi() == 3, "görev ve ad kalıcı");
      bekle(e.isle("zıpla komutunu unut").tur.equals("Unutuldu") && e.isle("zıpla").tur.equals("Model"), "unutma");
      bekle(e.isle("yanlış anladın").tur.equals("Geri alındı") && !e.isle("karabaş").tur.equals("Hazır yanıt"), "geri alma (son öğrenilen ad)");
      // robotun adı: ayarlardan verme, adla seslenme, soru, geri alma, duyulan biçim, kalıcılık
      e.isle("adın ne");
      bitsin(e, 2000);
      bekle(tel.son().equals("Benim adım Karabaş."), "adı sorulunca karttaki adı söyler: " + tel.son());
      bekle(e.adAta("Pamuk").tur.equals("Öğrenildi") && Json.metin(govde.durum(), "ad", "").equals("Pamuk"), "ayarlardan verilen ad karta yazılır");
      bekle(e.isle("pamuk gel").tur.equals("Otomatik"), "yeni adıyla seslenince tanır");
      e.isle("dur");
      bekle(e.isle("adın ne").tur.equals("Otomatik") && og.robotAdi().equals("Pamuk"), "adın ne sorusu adı değiştirmez");
      bitsin(e, 2000);
      bekle(tel.son().equals("Benim adım Pamuk."), "yeni adını söyler: " + tel.son());
      bekle(e.isle("ismin inci tanesi olsun").tur.equals("Öğrenildi") && Json.metin(govde.durum(), "ad", "").equals("İnci Tanesi"), "iki sözcüklü ad ve Türkçe büyük harf");
      bekle(e.isle("inci tanesi sağa bak").tur.equals("Otomatik") && e.isle("pamuk gel").tur.equals("Model"), "eski ad artık geçmez");
      bitsin(e, 2000);
      bekle(e.adAta("ileri git").tur.equals("Reddedildi") && e.adAta("dur").tur.equals("Reddedildi") && og.robotAdi().equals("İnci Tanesi"), "komut sözü ad olamaz");
      bekle(e.isle("yanlış anladın").tur.equals("Geri alındı") && og.robotAdi().equals("Pamuk") && Json.metin(govde.durum(), "ad", "").equals("Pamuk"), "geri alınca önceki ada döner");
      bekle(og.adSoylenisiEkle("pa muk").tur.equals("Öğrenildi") && e.isle("pa muk gel").tur.equals("Otomatik"), "adın duyulan biçimi de öğrenilir");
      e.isle("dur");
      bekle(og.adSoylenisiEkle("geri git").tur.equals("Reddedildi"), "komut, adın duyulan biçimi olamaz");
      Ogrenme o3 = new Ogrenme(cozucu(), oDepo);
      bekle(o3.robotAdi().equals("Pamuk") && o3.dinle("pamuk gel", false).sonuc.otomatik() && o3.dinle("pa muk gel", false).sonuc.otomatik(), "ad ve duyulan biçimi kalıcı");
      Ogrenme o4 = new Ogrenme(cozucu(), new Bellek());
      Eylemci e4 = new Eylemci(govde, tel, o4, t);
      e4.adEsitle();
      bekle(o4.robotAdi().equals("Pamuk") && o4.dinle("pamuk selam ver", false).sonuc.otomatik(), "yeni telefona karttaki ad öğretilir");
      e4.close();
      oDepo.m = "S\tbozuk\nG\tx\t\nQ\nS\tdur bakalım\tDans et\nS\thopla\tDans et\n";
      r = new Ogrenme(cozucu(), oDepo).dinle("hopla", false).sonuc;
      bekle(r.otomatik() && r.komutlar.get(0).ad.equals("Dans et"), "bozuk kayıt satırları atlanır");

      System.out.println("4. Soru, aktarılan söz, yapay zekâya giden cümle");
      int sozOnce = tel.sozler.size();
      bekle(e.isle("dön").tur.equals("Sorar") && tel.sozler.size() == sozOnce + 1 && tel.son().contains("mı"), "belirsiz komutta sorar: " + tel.son());
      e.isle("sola");
      uyu(300);
      m = motor();
      bekle(m[0] < 0 && m[1] > 0, "cevaba göre sola döndü");
      bitsin(e, 2000);
      e.isle("beş saniye ileri git");
      uyu(500);
      bekle(e.isle("annem dur dedi").tur.equals("Model"), "aktarılan söz komut sayılmaz");
      uyu(150);
      bekle(motor()[0] == 0 && tel.model.contains("annem dur dedi"), "ama içindeki dur güvenlik için uygulanır");
      bekle(e.isle("bugün hava çok güzel").tur.equals("Model") && tel.model.contains("bugün hava çok güzel"), "bilinmeyen cümle modele gider");
      bekle(e.isle("hey oğlum").tur.equals("Hazır yanıt") && tel.son().equals("Efendim?"), "yalnız hitap");

      System.out.println("5. Davranış: lambalar, boşta canlılık, uyku");
      t.yaz("davranis.selamlama", 0);
      long z = 1_000_000;
      Davranis dv = new Davranis(govde, t, new Random(3), z);
      dv.dinlemeBasladi(z);
      boolean hepSari = true;
      for (int i = 0; i < 16; i++) {  // 4 saniye dinleme: robotun 2,5 sn'lik süresi dolmadan yinelenmeli
        uyu(250);
        z += 250;
        dv.tik(z, false);
        if ((Double) Json.dizi(govde.durum(), "isik").get(1) != 255) hepSari = false;
      }
      bekle(hepSari, "dinlerken sarı kesintisiz yanıyor");
      dv.konusmaBasladi(false, z);
      int yanik = 0, sonuk = 0;
      for (int i = 0; i < 20; i++) {
        uyu(110);
        z += 110;
        dv.tik(z, false);
        if ((Double) Json.dizi(govde.durum(), "isik").get(1) > 0) yanik++;
        else sonuk++;
      }
      bekle(yanik >= 5 && sonuk >= 5, "kulaklıktan konuşurken sarı yanıp sönüyor (" + yanik + "/" + sonuk + ")");
      dv.bosta(z);
      uyu(200);
      bekle((Double) Json.dizi(govde.durum(), "isik").get(1) == 0 && dv.durum() == Davranis.Durum.BOSTA, "bitince sarı söner");
      t.yaz("davranis.canlilik", 2);
      t.yaz("davranis.uykuDk", 0);
      t.yaz("kopek.aradaHav", 0);
      dv.etkinlik(z);  // sıklık ayarı değişti: bekleyen zamanlamayı sıfırla
      int hav = 0, ulu = 0, bakinma = 0;
      for (int i = 0; i < 60; i++) {
        dv.tik(z, false);
        z += 61_000;
        dv.tik(z, false);
        String c = dv.sonCanlilik();
        if (c.equals("havla")) hav++;
        else if (c.equals("ulu")) ulu++;
        else if (c.equals("merak") || c.equals("etraf")) bakinma++;
      }
      bekle(bakinma == 60 && hav == 0 && ulu == 0, "hav ve uluma kapalıyken yalnız bakınır");
      t.yaz("kopek.aradaHav", 1);
      t.yaz("kopek.aradaUluma", 1);
      hav = ulu = bakinma = 0;
      for (int i = 0; i < 200; i++) {
        dv.tik(z, false);
        z += 61_000;
        dv.tik(z, false);
        String c = dv.sonCanlilik();
        if (c.equals("havla")) hav++;
        else if (c.equals("ulu")) ulu++;
        else bakinma++;
      }
      bekle(hav > 30 && ulu > 10 && bakinma > 60, "açıkken arada havlar ve ulur (" + hav + " hav, " + ulu + " uluma, " + bakinma + " bakınma)");
      String onceki = dv.sonCanlilik();
      dv.tik(z, false);
      z += 61_000;
      dv.tik(z, true);
      bekle(dv.sonCanlilik() == onceki, "robot meşgulken araya girmez");
      t.yaz("davranis.canlilik", 0);
      t.yaz("davranis.uykuDk", 1);
      e.isle("dur");
      dv.etkinlik(z);
      dv.tik(z + 30_000, false);
      bekle(dv.durum() == Davranis.Durum.BOSTA, "süre dolmadan uyumaz");
      dv.tik(z + 61_000, false);
      z += 61_000;
      bekle(dv.durum() == Davranis.Durum.UYKUDA, "bir dakika ilgilenilmeyince uyur");
      uyu(4500);
      bekle(Json.dogru(govde.durum(), "uyku"), "robot uyku hâlinde");
      dv.dinlemeBasladi(z);
      uyu(300);
      bekle(dv.durum() == Davranis.Durum.DINLIYOR && !Json.dogru(govde.durum(), "uyku"), "seslenince uyanır");
      dv.bosta(z);

      System.out.println("5b. Kişiyi kamerayla bulma: gel, bana bak, beni takip et");
      e.isle("dur");
      uyu(300);
      t.yaz("hareket.hiz", 60);
      e.isle("hız yüzde altmış");
      bitsin(e, 3000);
      SahteKisi kisi = new SahteKisi(t.al("kamera.gorusAcisi"));
      // (a) yüz bulucu yokken
      sozOnce = tel.sozler.size();
      e.isle("beni takip et");
      bitsin(e, 4000);
      bekle(tel.son().contains("kameram hazır değil") && !e.takipte(), "yüz bulucu yokken takip başlamaz, nedenini söyler");
      e.yuzBulucu = kisi;
      // (b) arkada sağda, 1,8 m uzakta oturan biri: robot arar, döner, yaklaşır
      konumSifirla();
      kisi.x = 150;
      kisi.y = -100;
      sozOnce = tel.sozler.size();
      t0 = System.currentTimeMillis();
      e.isle("hey oğlum yanıma gel");
      bitsin(e, 70000);
      List<String> denenler = new ArrayList<>(tel.sozler.subList(sozOnce, tel.sozler.size()));
      System.out.println("    gel (arkada sağda 1,8 m): " + denenler + " · " + (System.currentTimeMillis() - t0) / 1000 + " sn · kalan uzaklık " + Math.round(kisi.mesafe()) + " cm · yön farkı "
          + Math.round(kisi.yon()) + " derece · " + kisi.bakis + " kare");
      bekle(denenler.contains("Geliyorum!") && denenler.contains("Geldim!"), "gel: kişiyi bulunca geliyorum, varınca geldim der");
      bekle(kisi.mesafe() > 35 && kisi.mesafe() < 90 && Math.abs(kisi.yon()) < 15, "gel: arkadaki kişiye döner ve yaklaşık 60 santime kadar yaklaşır (kalan " + Math.round(kisi.mesafe()) + " cm, yön farkı " + Math.round(kisi.yon()) + ")");
      uyu(300);
      bekle(motor()[0] == 0 && motor()[1] == 0 && kisi.gorulen >= 3, "gel: varınca durur; yolda yüze birkaç kez bakarak yönünü düzeltir");
      // (c) ayakta duran yetişkin, karşıda 2,5 m: yaklaşınca yüz başın üstünde kalır, yine de varır
      konumSifirla();
      kisi.x = 0;
      kisi.y = 250;
      kisi.yuzBoyu = 130;
      sozOnce = tel.sozler.size();
      e.isle("gel");
      bitsin(e, 70000);
      denenler = new ArrayList<>(tel.sozler.subList(sozOnce, tel.sozler.size()));
      System.out.println("    gel (ayakta, karşıda 2,5 m): " + denenler + " · kalan uzaklık " + Math.round(kisi.mesafe()) + " cm");
      bekle(denenler.contains("Geldim!") && kisi.mesafe() > 30 && kisi.mesafe() < 115, "gel: ayakta duran kişiye de varır (yüz görüş alanının üstünde kalsa bile)");
      kisi.yuzBoyu = 80;
      // (d) kimse yokken: döner, bakar, bulamadığını söyler, yerinden ayrılmaz
      konumSifirla();
      kisi.var = false;
      sozOnce = tel.sozler.size();
      int bakisOnce = kisi.bakis;
      e.isle("buraya gel");
      bitsin(e, 70000);
      double[] yer = konum();
      bekle(tel.son().startsWith("Seni göremiyorum") && Math.hypot(yer[0], yer[1]) < 12 && kisi.bakis - bakisOnce == 18 && Math.abs(Json.sayi(govde.durum(), "servo.pan", 9)) < 2,
          "gel: kimse yoksa üç yöne dönüp bakar (18 kare), bulamadığını söyler, yürümez (kayma " + Math.round(Math.hypot(yer[0], yer[1])) + " cm, " + (kisi.bakis - bakisOnce) + " kare)");
      bekle(Math.abs(aciFarki(yer[2] - 240)) < 25, "gel: arama sırasında gövde iki kez üçte bir tur döner (yön " + Math.round(yer[2]) + ")");
      kisi.var = true;
      // (e) yaklaşırken dur
      konumSifirla();
      kisi.x = 0;
      kisi.y = 350;
      sozOnce = tel.sozler.size();
      e.isle("gel");
      for (int i = 0; i < 300 && !tel.sozler.subList(sozOnce, tel.sozler.size()).contains("Geliyorum!"); i++) uyu(50);
      uyu(1200);
      boolean yuruyordu = motor()[0] != 0 || Math.hypot(konum()[0], konum()[1]) > 5;
      e.isle("dur");
      uyu(400);
      double[] durdugu = konum();
      uyu(1500);
      bekle(yuruyordu && motor()[0] == 0 && motor()[1] == 0 && Math.hypot(konum()[0] - durdugu[0], konum()[1] - durdugu[1]) < 2 && !tel.sozler.subList(sozOnce, tel.sozler.size()).contains("Geldim!") && !e.mesgul(),
          "gel: yaklaşırken dur denince hemen durur, yeniden yürümez");
      // (f) bana bak: gövde dönmez, baş yüze çevrilir
      konumSifirla();
      kisi.x = -80;
      kisi.y = 120;
      e.isle("bana bak");
      bitsin(e, 30000);
      double basi = Json.sayi(govde.durum(), "servo.pan", 0);
      bekle(tel.son().equals("Seni görüyorum!") && Math.abs(konum()[2]) < 2 && Math.abs(basi - kisi.yon()) < 9, "bana bak: gövde dönmeden baş kişiye çevrilir (baş " + Math.round(basi) + ", kişi " + Math.round(kisi.yon()) + " derecede)");
      // (g) takip: kişi yer değiştirdikçe peşinden gider; takibi bırak denince durur
      konumSifirla();
      kisi.x = 0;
      kisi.y = 200;
      sozOnce = tel.sozler.size();
      e.isle("beni takip et");
      for (int i = 0; i < 400 && !e.takipte(); i++) uyu(50);
      bekle(e.takipte() && tel.sozler.subList(sozOnce, tel.sozler.size()).contains("Tamam, peşindeyim!"), "takip: kişiyi bulunca başlar");
      uyu(9000);
      double u1 = kisi.mesafe();
      kisi.x = 110;
      kisi.y = 260;  // kişi sağ ileriye bir buçuk metre yürüdü
      uyu(14000);
      double u2 = kisi.mesafe(), y2 = kisi.yon();
      kisi.x = 0;
      kisi.y = 90;   // sonra robotun arkasına geçti
      uyu(24000);
      double u3 = kisi.mesafe(), y3 = kisi.yon();
      System.out.println("    takip: ilk yaklaşma " + Math.round(u1) + " cm · kişi sağ ileriye gidince " + Math.round(u2) + " cm, yön farkı " + Math.round(y2) + " · arkaya geçince " + Math.round(u3) + " cm, yön farkı " + Math.round(y3));
      bekle(u1 < 100 && u2 < 110 && u3 < 110 && Math.abs(y2) < 20 && Math.abs(y3) < 20 && e.takipte(), "takip: kişi iki kez yer değiştirir (biri robotun arkasına), robot her seferinde bir metrenin içine gelir ve ona döner");
      e.isle("takibi bırak");
      bitsin(e, 5000);
      double[] biraktigi = konum();
      kisi.x = 300;
      kisi.y = 0;
      uyu(2500);
      bekle(!e.takipte() && tel.son().equals("Tamam, bıraktım.") && motor()[0] == 0 && Math.hypot(konum()[0] - biraktigi[0], konum()[1] - biraktigi[1]) < 2 && Math.abs(aciFarki(konum()[2] - biraktigi[2])) < 2,
          "takibi bırak: durur, kişi uzaklaşsa da kıpırdamaz");
      // (h) takipte kişi görünmez olursa: arar, bulamayınca bırakır
      konumSifirla();
      kisi.x = 0;
      kisi.y = 120;
      e.isle("peşimden gel");
      for (int i = 0; i < 400 && !e.takipte(); i++) uyu(50);
      uyu(1500);
      kisi.var = false;
      for (int i = 0; i < 900 && e.takipte(); i++) uyu(50);
      bitsin(e, 5000);
      bekle(!e.takipte() && tel.son().equals("Seni kaybettim.") && motor()[0] == 0 && motor()[1] == 0, "takip: kişi görünmez olunca arar, bulamayınca kaybettiğini söyleyip durur");
      kisi.var = true;
      // (i) takip sırasında başka komut: takip biter, komut yapılır
      e.isle("beni izle");
      for (int i = 0; i < 400 && !e.takipte(); i++) uyu(50);
      e.isle("selam ver");
      for (int i = 0; i < 100 && e.takipte(); i++) uyu(50);
      uyu(600);
      bekle(!e.takipte() && Json.metin(govde.durum(), "hareket", "").equals("selam"), "takip sırasında başka komut gelince takip biter, komut yapılır");
      bitsin(e, 8000);
      // (j) kare alınamıyorsa
      kisi.kareHatasi = true;
      sozOnce = tel.sozler.size();
      e.isle("gel");
      bitsin(e, 15000);
      bekle(tel.son().equals("Robota ulaşamıyorum.") && motor()[0] == 0 && motor()[1] == 0, "gel: kameradan kare alınamazsa söyler, yürümeye kalkmaz");
      kisi.kareHatasi = false;
      e.yuzBulucu = null;
      e.isle("karşıya bak");
      bitsin(e, 4000);

      System.out.println("5c. Ölçerler: engelde durma, mesafe ve pil");
      e.isle("dur");
      bitsin(e, 2000);
      // (a) ölçer takılı değilken: eskisi gibi çalışır, sorulunca takılı olmadığını söyler
      e.isle("mesafe ne kadar");
      bitsin(e, 3000);
      bekle(tel.son().equals("Mesafe ölçerim takılı değil, bilemiyorum."), "mesafe ölçer yokken: " + tel.son());
      e.isle("pilin ne kadar");
      bitsin(e, 3000);
      bekle(tel.son().equals("Pil ölçerim takılı değil, bilemiyorum."), "pil ölçer yokken: " + tel.son());
      // (b) ön mesafe ölçer takılı, bir metre ileride duvar
      konumSifirla();
      ham.alHam("/benzetim/olcer?tof=1&x1=-300&x2=300&y1=-300&y2=100");
      uyu(300);
      e.isle("mesafe kaç");
      bitsin(e, 3000);
      bekle(tel.son().equals("Önümde 88 santim boşluk var."), "mesafe sorusu: " + tel.son());
      sozOnce = tel.sozler.size();
      t0 = System.currentTimeMillis();
      e.isle("on saniye ileri git");
      bitsin(e, 12000);
      long sureMs = System.currentTimeMillis() - t0;
      double[] k1 = konum();
      System.out.println("    duvara doğru 10 saniyelik yürüyüş: " + sureMs + " ms sonra durdu, duvara kalan " + Math.round(100 - 12 - k1[1]) + " cm · " + tel.sozler.subList(sozOnce, tel.sozler.size()));
      bekle(motor()[0] == 0 && motor()[1] == 0 && sureMs < 8000, "duvara varmadan kendiliğinden durdu");
      bekle(k1[1] > 40 && 100 - 12 - k1[1] > 4 && 100 - 12 - k1[1] <= 19, "duvara çarpmadı: kalan " + (100 - 12 - k1[1]) + " cm");
      bekle(tel.son().equals("Önümde engel var, gidemiyorum."), "neden durduğunu söyledi: " + tel.son());
      e.isle("mesafe kaç");
      bitsin(e, 3000);
      bekle(tel.son().startsWith("Önümde ") && tel.son().endsWith("Daha ileri gitmem."), "engelin önünde mesafe: " + tel.son());
      // engel dururken yeniden ileri: kıpırdamaz, yine söyler
      sozOnce = tel.sozler.size();
      e.isle("biraz ileri");
      bitsin(e, 3000);
      bekle(Math.abs(konum()[1] - k1[1]) < 1 && tel.sozler.size() == sozOnce + 1 && tel.son().equals("Önümde engel var, gidemiyorum."), "engel dururken ileri gitmez");
      // geri gitmek ve dönmek serbest
      e.isle("biraz geri");
      bitsin(e, 4000);
      bekle(konum()[1] < k1[1] - 8, "engelden geri çekilebilir: " + (k1[1] - konum()[1]) + " cm");
      e.isle("arkanı dön");
      bitsin(e, 6000);
      bekle(Math.abs(aciFarki(konum()[2] - 180)) < 25, "engelin önünde dönebilir: yön " + konum()[2]);
      sozOnce = tel.sozler.size();
      e.isle("biraz ileri");
      bitsin(e, 4000);
      bekle(tel.sozler.size() == sozOnce && konum()[1] < k1[1] - 20, "dönünce önü açık: yürür");
      // (c) ön köşe ölçerleri: sağında duvar varken sağa dönmez, sola döner
      govde.ayarYaz("engel.kose", 1, false);
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      ham.alHam("/benzetim/olcer?tof=1&kose=1&x1=-300&x2=15&y1=-300&y2=300");
      uyu(300);
      sozOnce = tel.sozler.size();
      e.isle("sağa dön");
      bitsin(e, 4000);
      bekle(Math.abs(aciFarki(konum()[2])) < 2 && tel.son().equals("Sağımda engel var, o yana dönemiyorum."), "sağında duvar: sağa dönmez (" + tel.son() + ")");
      e.isle("biraz ileri");
      bitsin(e, 3000);
      bekle(Math.abs(konum()[1]) < 1 && tel.son().equals("Sağ önümde engel var, gidemiyorum."), "sağ ön köşe doluyken ileri gitmez (" + tel.son() + ")");
      e.isle("sola dön");
      bitsin(e, 5000);
      bekle(Math.abs(aciFarki(konum()[2] + 90)) < 25 && !tel.son().contains("dönemiyorum"), "sola dönebilir: yön " + konum()[2]);
      // solunda 20 cm ötede duvar: düz dururken köşe boş; sola dönerken köşe duvara yaklaşınca kart dönüşü yarıda keser
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      ham.alHam("/benzetim/olcer?x1=-20&x2=300&y1=-300&y2=300");
      uyu(300);
      bekle(Json.metin(govde.durum(), "olcer.ileriEngel", "?").isEmpty() && !Json.dogru(govde.durum(), "olcer.sol"), "duvarın yanında düz dururken engel yok");
      sozOnce = tel.sozler.size();
      e.isle("sola dön");
      bitsin(e, 5000);
      double yarim = aciFarki(konum()[2]);
      System.out.println("    sola dönüş duvarın yanında: " + Math.round(yarim) + " derecede kesildi · " + tel.sozler.subList(sozOnce, tel.sozler.size()));
      bekle(yarim < -5 && yarim > -45 && motor()[0] == 0 && tel.son().equals("Solumda engel var, o yana dönemiyorum."), "dönerken köşe dolunca dönüş yarıda kesilir ve söylenir");
      govde.ayarYaz("engel.kose", 0, false);
      // (d) "gel": kişiyle arada duvar (cam) varsa zorlamaz
      e.yuzBulucu = kisi;
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      ham.alHam("/benzetim/olcer?tof=1&kose=0&x1=-300&x2=300&y1=-300&y2=100");
      kisi.x = 0;
      kisi.y = 220;
      kisi.yuzBoyu = 80;
      sozOnce = tel.sozler.size();
      e.isle("gel");
      bitsin(e, 60000);
      denenler = new ArrayList<>(tel.sozler.subList(sozOnce, tel.sozler.size()));
      System.out.println("    gel (arada duvar): " + denenler + " · duvara kalan " + Math.round(100 - 12 - konum()[1]) + " cm");
      bekle(denenler.contains("Önümde engel var, gidemiyorum.") && !denenler.contains("Geldim!") && 100 - 12 - konum()[1] > 4 && motor()[0] == 0, "gel: engelde durur, çarpmaz, vardım demez");
      // (e) takip: yol kapalıyken bekler ve bir kez söyler; yol açılınca sürdürür
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      sozOnce = tel.sozler.size();
      e.isle("beni takip et");
      for (int i = 0; i < 400 && !e.takipte(); i++) uyu(50);
      uyu(9000);
      denenler = new ArrayList<>(tel.sozler.subList(sozOnce, tel.sozler.size()));
      int engelSozu = 0;
      for (String d1 : denenler) if (d1.contains("engel")) engelSozu++;
      System.out.println("    takip (arada duvar): " + denenler + " · duvara kalan " + Math.round(100 - 12 - konum()[1]) + " cm");
      bekle(e.takipte() && engelSozu >= 1 && engelSozu <= 2 && 100 - 12 - konum()[1] > 4, "takip: engelde bekler, cümleyi yinelemez (" + engelSozu + " kez), takibi bırakmaz");
      ham.alHam("/benzetim/olcer?y2=1000");
      uyu(9000);
      bekle(e.takipte() && kisi.mesafe() < 110, "takip: yol açılınca yaklaşır (kalan " + Math.round(kisi.mesafe()) + " cm)");
      e.isle("takibi bırak");
      bitsin(e, 5000);
      e.yuzBulucu = null;
      // (f) pil ölçerler
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      ham.alHam("/benzetim/olcer?tof=0&pilE=1500&pilM=1600");   // ölçer çıkışı 1,5 V ve 1,6 V: piller 7,5 V ve 8,0 V
      govde.ayarYaz("pil.e", 1, false);
      govde.ayarYaz("pil.m", 1, false);
      uyu(1500);
      e.isle("pil kaç");
      bitsin(e, 3000);
      bekle(tel.son().equals("Elektronik pilim yüzde 40, motor pilim yüzde 80."), "pil sorusu: " + tel.son());
      bekle(e.pilUyarisi(govde.durum(), 1000) == null, "pil iyiyken uyarı yok");
      ham.alHam("/benzetim/olcer?pilE=1430");                     // 7,15 V: hücre başına 3,575 V, yüzde 15
      for (int i = 0; i < 200 && Json.tam(govde.durum(), "olcer.pilEYuzde", 99) > 15; i++) uyu(100);
      Map<String, Object> dusukPil = govde.durum();
      String u1s = e.pilUyarisi(dusukPil, 60000);
      bekle(u1s != null && u1s.startsWith("Pilim azaldı, yüzde 1") && e.pilUyarisi(dusukPil, 120000) == null, "pil azalınca bir kez uyarır: " + u1s);
      bekle(e.pilUyarisi(dusukPil, 60000 + 16 * 60000L) != null, "on beş dakika sonra yeniden uyarır");
      e.isle("pil durumu");
      bitsin(e, 3000);
      bekle(tel.son().endsWith("Şarj etme zamanı yaklaşıyor."), "pil azken soru: " + tel.son());
      ham.alHam("/benzetim/olcer?pilM=1200");                     // motor pili 6,0 V: hücre başına 3,0 V, bitmek üzere
      for (int i = 0; i < 300 && !Json.dogru(govde.durum(), "olcer.pilKritik"); i++) uyu(100);
      bekle(Json.dogru(govde.durum(), "olcer.pilKritik"), "pil bitmek üzere: kart görür");
      sozOnce = tel.sozler.size();
      e.isle("ileri git");
      bitsin(e, 4000);
      bekle(Math.abs(konum()[1]) < 1 && motor()[0] == 0 && tel.son().equals("Pilim bitmek üzere, yürüyemiyorum. Beni şarj eder misin?"), "pil bitmek üzereyken yürümez: " + tel.son());
      e.isle("geri git");
      bitsin(e, 4000);
      bekle(Math.abs(konum()[1]) < 1 && motor()[0] == 0, "pil bitmek üzereyken geri de gitmez");
      e.isle("selam ver");
      bitsin(e, 8000);
      bekle(!tel.son().contains("Robota ulaşamıyorum"), "pil bitmek üzereyken baş ve kol hareketleri yapılır");
      Map<String, Object> bitik = govde.durum();
      String k1s = e.pilUyarisi(bitik, 40 * 60000L);
      bekle(k1s != null && k1s.startsWith("Pilim bitmek üzere") && e.pilUyarisi(bitik, 42 * 60000L) == null && e.pilUyarisi(bitik, 46 * 60000L) != null, "bitmek üzereyken beş dakikada bir uyarır");
      e.isle("durum nedir");
      bitsin(e, 3000);
      bekle(tel.son().equals("Pilim bitmek üzere; şarj edilmem gerek."), "durum sorusu pili söyler: " + tel.son());
      ham.alHam("/benzetim/olcer?pilE=-1&pilM=-1&tof=0&kose=0&x1=-100000&x2=100000&y1=-100000&y2=100000");
      govde.ayarYaz("pil.e", 0, false);
      govde.ayarYaz("pil.m", 0, false);
      for (int i = 0; i < 100 && Json.dogru(govde.durum(), "olcer.pilKritik"); i++) uyu(100);
      sozOnce = tel.sozler.size();
      e.isle("biraz ileri");
      bitsin(e, 4000);
      bekle(konum()[1] > 8 && tel.sozler.size() == sozOnce, "ölçerler çıkarılınca eskisi gibi yürür");

      System.out.println("6. Robot yokken");
      benzetim.destroyForcibly().waitFor();
      sozOnce = tel.sozler.size();
      t0 = System.currentTimeMillis();
      e.isle("selam ver");
      bitsin(e, 5000);
      bekle(tel.son().equals("Robota ulaşamıyorum.") && System.currentTimeMillis() - t0 < 4000, "ulaşılamayınca söyler, takılmaz");
      e.isle("ileri git");
      e.isle("dur");
      dv.dinlemeBasladi(z);
      dv.tik(z + 1000, false);
      dv.bosta(z + 1000);
      t.yaz("davranis.canlilik", 2);
      t.yaz("davranis.uykuDk", 0);
      dv.etkinlik(z + 1000);
      dv.tik(z + 1000, false);
      dv.tik(z + 62_000, false);  // boşta bakınma isteği: robot yok
      bekle(dv.hataSayisi() > 0 && dv.durum() == Davranis.Durum.BOSTA, "davranış döngüsü hata sayar ama durmaz");
      t.yaz("davranis.canlilik", 0);
      baslat();
      uyu(2600);
      e.isle("selam ver");
      uyu(400);
      bekle(Json.metin(govde.durum(), "hareket", "").equals("selam"), "robot dönünce komutlar yeniden çalışır");
      e.close();
      govde.close();
    } finally {
      benzetim.destroyForcibly();
    }
    // --- sözü cümlelere bölme (cümle cümle seslendirme için) ---
    java.util.List<String> cb = kopek.ses.Cumleler.bol("Merhaba Ayşe! Bugün hava çok güzel. Parka gidelim mi? Olur.");
    bekle(cb.size() == 3 && cb.get(0).equals("Merhaba Ayşe!") && cb.get(1).equals("Bugün hava çok güzel.") && cb.get(2).equals("Parka gidelim mi? Olur."), "söz cümlelere bölünür, kısa kuyruk öncekine eklenir (" + cb + ")");
    bekle(kopek.ses.Cumleler.bol("Hav!").size() == 1 && kopek.ses.Cumleler.bol("").isEmpty() && kopek.ses.Cumleler.bol(null).isEmpty()
        && kopek.ses.Cumleler.bol("Su 99.5 derecede kaynamaz, 100 derecede kaynar.").size() == 1 && kopek.ses.Cumleler.bol("Evet. Hayır. Belki.").size() == 1, "tek cümle, boş söz, ondalık sayı ve çok kısa cümleler");
    StringBuilder uzunSoz = new StringBuilder();
    for (int i = 0; i < 30; i++) uzunSoz.append("elma armut kiraz, ");
    java.util.List<String> ub = kopek.ses.Cumleler.bol(uzunSoz.toString());
    boolean kisaParca = ub.size() >= 2;
    for (String x : ub) if (x.length() > 230) kisaParca = false;
    bekle(kisaParca && String.join(" ", ub).equals(uzunSoz.toString().trim()), "noktasız çok uzun söz virgüllerden bölünür, hiçbir sözcük kaybolmaz");

    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }
}
