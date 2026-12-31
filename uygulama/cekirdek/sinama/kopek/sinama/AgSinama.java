package kopek.sinama;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import kopek.ag.Govde;
import kopek.ag.Goz;
import kopek.ag.HoparlorGonderici;
import kopek.ag.Json;
import kopek.ag.Kart;
import kopek.ag.Kesif;
import kopek.ag.MikAlici;
import kopek.ag.MjpegOkuyucu;
import kopek.ag.RobotHatasi;

/** Telefon çekirdeğinin ağ katmanını bilgisayardaki robot benzetimine karşı sınar. */
public final class AgSinama {
  static int adet, hata;
  static final int G = 28080, Z = 28081, A = 28082;
  static Process benzetim;
  static String yol, kareler;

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

  static double frekans(List<Short> x) {
    int g = 0;
    for (int i = 1; i < x.size(); i++) if (x.get(i - 1) < 0 && x.get(i) >= 0) g++;
    return g * 16000.0 / x.size();
  }

  public static void main(String[] a) throws Exception {
    yol = a[0];
    kareler = a[1];
    new java.io.File("/tmp/benzetim-govde-ayar.txt").delete();
    new java.io.File("/tmp/benzetim-goz-ayar.txt").delete();

    System.out.println("0. JSON okuyucu");
    Map<String, Object> j = Json.nesne("{\"a\":{\"b\":[1,2.5,-3e2,\"x\\\"y\\u00e7\"],\"c\":true,\"d\":null},\"e\":\"Karabaş\"}");
    bekle(Json.tam(j, "a.b", 7) == 7 && Json.dizi(j, "a.b").size() == 4 && Json.dizi(j, "a.b").get(3).equals("x\"yç"), "iç içe değerler");
    bekle(Json.dogru(j, "a.c") && Json.yol(j, "a.d") == null && Json.metin(j, "e", "").equals("Karabaş") && Json.tam(j, "yok.yol", -1) == -1, "yol okuma");
    Random r = new Random(5);
    String[] parca = {"{", "}", "[", "]", "\"", "\\", ":", ",", "1", "-", "e", "true", "null", "\"a\"", " ", "\\u12", "9.9.9"};
    boolean temiz = true;
    for (int i = 0; i < 50000; i++) {
      StringBuilder b = new StringBuilder();
      for (int k = r.nextInt(12); k > 0; k--) b.append(parca[r.nextInt(parca.length)]);
      try {
        Json.coz(b.toString());
      } catch (IllegalArgumentException e) {
        // bozuk girdide beklenen tek hata türü
      } catch (RuntimeException e) {
        temiz = false;
        System.out.println("  beklenmeyen: " + e + " girdi: " + b);
        break;
      }
    }
    bekle(temiz, "bozuk JSON yalnızca IllegalArgumentException verir");

    baslat();
    try {
      System.out.println("1. Keşif");
      Map<String, Kesif.Bulunan> bulunan = Kesif.ara(6000, null);
      bekle(bulunan.containsKey("govde") && bulunan.get("govde").adres.equals("127.0.0.1:" + G), "gövde bulundu");
      bekle(bulunan.containsKey("goz") && bulunan.get("goz").adres.equals("127.0.0.1:" + Z), "göz bulundu");
      bekle(Kesif.coz("KOPEK1 govde 10.0.0.2 1.0.0 Kara Baş").ad.equals("Kara Baş") && Kesif.coz("baska bir sey") == null, "duyuru çözme");

      Govde govde = new Govde(bulunan.get("govde").adres, null);
      Kart ham = new Kart("127.0.0.1:" + G, null);
      System.out.println("2. Durum, sürüş, hata bildirimi");
      Map<String, Object> d = govde.durum();
      bekle(Json.metin(d, "surum", "").equals("1.0.0") && govde.gozAdresi().equals("127.0.0.1:" + Z), "durum ve göz adresi");
      uyu(2600);
      govde.sur(60, 60, 800);
      uyu(350);
      bekle(Json.tam(Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8")), "frekans", 0) == 1000, "ham durum okunuyor");
      List<Object> motor = Json.dizi(Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8")), "motor");
      bekle((Double) motor.get(0) > 150 && (Double) motor.get(1) > 150, "sürüş başladı");
      uyu(900);
      bekle(Json.tam(govde.durum(), "motor.sol", 9) == 0, "süre dolunca durdu");
      for (int i = 0; i < 6; i++) {
        govde.sur(50, -50, 500);
        uyu(250);
      }
      bekle(Json.tam(govde.durum(), "motor.sol", 0) == 50 && Json.tam(govde.durum(), "motor.sag", 0) == -50, "yinelenen komutla kesintisiz dönüş");
      govde.dur(true);
      uyu(100);
      bekle(Json.tam(govde.durum(), "motor.sol", 9) == 0, "dur");
      bekle(govde.don(90) == 450, "derece ile dönüş süresi");
      uyu(600);
      govde.servo(30, Double.NaN, Double.NaN, 45, 300);
      uyu(500);
      d = govde.durum();
      bekle(Math.abs(Json.sayi(d, "servo.pan", 0) - 30) < 0.2 && Math.abs(Json.sayi(d, "servo.sagKol", 0) - 45) < 0.2 && Json.sayi(d, "servo.tilt", 9) == 0, "servo");
      govde.hareket("evet");
      bekle(Json.metin(govde.durum(), "hareket", "").equals("evet"), "hazır hareket");
      try {
        govde.hareket("olmayan");
        bekle(false, "olmayan hareket hata vermeli");
      } catch (RobotHatasi e) {
        bekle(e.kod == 404 && e.getMessage().contains("hareket"), "hata iletisi: " + e.getMessage());
      }
      govde.isik("dinle", 800);
      uyu(200);
      List<Object> isik = Json.dizi(govde.durum(), "isik");
      bekle((Double) isik.get(0) == 255 && (Double) isik.get(1) == 255 && (Double) isik.get(2) == 255, "kırmızı açık, sarı dinliyor, yeşil bağlı");

      System.out.println("3. Ayarlar");
      List<Kart.Ayar> ay = govde.ayarlar();
      bekle(ay.size() == 49 && ay.get(0).anahtar.equals("motor.solTers") && ay.get(0).acKapa() && !ay.get(2).acKapa() && ay.get(2).enCok == 220, "gövde ayar listesi");
      govde.ayarYaz("ad", "Karabaş", true);
      govde.ayarYaz("ses.duzey", 100, false);
      bekle(Json.metin(govde.durum(), "ad", "").equals("Karabaş") && Json.tam(govde.durum(), "ses.duzey", 0) == 100, "ayar yazma ve Türkçe ad");
      try {
        govde.ayarYaz("motor.min", 9999, true);
        bekle(false, "aralık dışı ayar hata vermeli");
      } catch (RobotHatasi e) {
        bekle(e.kod == 400 && e.getMessage().contains("aral"), "aralık hatası: " + e.getMessage());
      }

      System.out.println("4. Robot mikrofonları");
      final List<Short> sol = new ArrayList<>(), sag = new ArrayList<>();
      MikAlici mik = new MikAlici(govde, null, (s, g, hop, mot) -> {
        synchronized (sol) {
          for (short v : s) sol.add(v);
          for (short v : g) sag.add(v);
        }
      });
      uyu(2200);
      long alinan = mik.alinanPaket();
      bekle(alinan >= 95 && alinan <= 112 && mik.kayipPaket() == 0, "2,2 saniyede " + alinan + " paket, kayıp " + mik.kayipPaket());
      synchronized (sol) {
        bekle(Math.abs(frekans(sol) - 440) < 6 && Math.abs(frekans(sag) - 660) < 6, "kulak sesleri " + frekans(sol) + " / " + frekans(sag));
      }

      System.out.println("5. Telefon sesi robot hoparlöründen");
      ham.alHam("/benzetim/hoparlor?sil=1");
      final AtomicLong biten = new AtomicLong();
      HoparlorGonderici hop = new HoparlorGonderici(govde, null, biten::set);
      short[] ses = new short[32000 + 123];  // paket sınırına denk gelmeyen uzunluk
      for (int i = 0; i < ses.length; i++) ses[i] = (short) (12000 * Math.sin(2 * Math.PI * 800 * i / 16000.0) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * i / 16000.0)));
      long t0 = System.currentTimeMillis();
      long kimlik = hop.soyle(ses, false);
      uyu(1000);
      bekle(hop.konusuyor() && Json.tam(govde.durum(), "ses.bekleyenMs", 0) > 0, "konuşurken robotta ses bekliyor");
      while (biten.get() != kimlik && System.currentTimeMillis() - t0 < 5000) uyu(20);
      long sure = System.currentTimeMillis() - t0;
      bekle(biten.get() == kimlik && sure > 1950 && sure < 2400, "söz " + sure + " ms sürdü");
      uyu(300);
      byte[] wav = ham.alHam("/benzetim/hoparlor");
      boolean ayni = wav.length - 44 == ses.length;
      for (int i = 0; ayni && i < ses.length; i++) ayni = (wav[44 + i] & 0xFF) == Math.max(0, Math.min(255, 128 + (ses[i] >> 8)));
      bekle(ayni, "çalınan ses gönderilenle birebir aynı (" + (wav.length - 44) + " / " + ses.length + " örnek)");
      bekle(Json.tam(Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8")), "hoparlorTasan", -1) == 0, "tampon taşmadı");
      // söz kesme: uzun söz çalarken yenisi gelirse eskisi atılır
      ham.alHam("/benzetim/hoparlor?sil=1");
      short[] kisa = new short[4800];
      for (int i = 0; i < kisa.length; i++) kisa[i] = (short) (9000 * Math.sin(2 * Math.PI * 300 * i / 16000.0));
      hop.soyle(new short[48000], false);
      uyu(600);
      long k2 = hop.soyle(kisa, true);
      t0 = System.currentTimeMillis();
      while (biten.get() != k2 && System.currentTimeMillis() - t0 < 3000) uyu(20);
      uyu(300);
      wav = ham.alHam("/benzetim/hoparlor");
      int calinan = wav.length - 44;
      boolean sonuKisa = calinan >= kisa.length;
      for (int i = 0; sonuKisa && i < kisa.length; i++) sonuKisa = (wav[wav.length - kisa.length + i] & 0xFF) == 128 + (kisa[i] >> 8);
      bekle(biten.get() == k2 && calinan < 16000 * 1.3 && sonuKisa, "yeni söz eskisini kesti (" + calinan + " örnek çalındı)");
      hop.soyle(new short[32000], false);
      uyu(300);
      hop.sus();
      uyu(250);
      bekle(!hop.konusuyor() && Json.tam(govde.durum(), "ses.bekleyenMs", 9) == 0, "sus hemen susturur");

      System.out.println("6. Kamera");
      Goz goz = new Goz(govde.gozAdresi(), null);
      bekle(goz.yayinAdresi().equals("127.0.0.1:" + A) && goz.ayarlar().size() == 23, "göz adresi ve ayarları");
      byte[] foto = goz.foto(false);
      bekle((foto[0] & 0xFF) == 0xFF && (foto[1] & 0xFF) == 0xD8 && (foto[foto.length - 1] & 0xFF) == 0xD9, "fotoğraf");
      goz.ayarYaz("kamera.fps", 10, false);
      final AtomicInteger kare = new AtomicInteger(), bozuk = new AtomicInteger(), kopma = new AtomicInteger();
      MjpegOkuyucu yayin = new MjpegOkuyucu(goz.yayinAdresi(), null, new MjpegOkuyucu.Dinleyici() {
        public void kare(byte[] jpg) {
          kare.incrementAndGet();
          if ((jpg[0] & 0xFF) != 0xFF || (jpg[1] & 0xFF) != 0xD8 || (jpg[jpg.length - 1] & 0xFF) != 0xD9) bozuk.incrementAndGet();
        }

        public void durum(boolean bagli) {
          if (!bagli) kopma.incrementAndGet();
        }
      });
      uyu(2100);
      bekle(kare.get() >= 17 && kare.get() <= 23 && bozuk.get() == 0, "2 saniyede " + kare.get() + " kare");
      goz.flas(100, 300);
      bekle(Json.tam(goz.durum(), "flas", 0) == 100, "flaş");

      System.out.println("7. Robot kapanıp açılınca toparlanma");
      benzetim.destroyForcibly().waitFor();
      t0 = System.currentTimeMillis();
      try {
        govde.durum();
        bekle(false, "kapalı robot hata vermeli");
      } catch (IOException e) {
        bekle(!(e instanceof RobotHatasi) && System.currentTimeMillis() - t0 < 2500, "kapalı robotta çabuk hata");
      }
      govde.sur(50, 50, 300);  // UDP: robot yokken de takılmaz
      uyu(1500);
      long mikOnce = mik.alinanPaket();
      int kareOnce = kare.get();
      bekle(kopma.get() >= 1, "yayının koptuğu bildirildi");
      baslat();
      t0 = System.currentTimeMillis();
      while ((mik.alinanPaket() < mikOnce + 20 || kare.get() < kareOnce + 5) && System.currentTimeMillis() - t0 < 12000) uyu(100);
      bekle(mik.alinanPaket() >= mikOnce + 20, "mikrofon akışı kendiliğinden geri geldi");
      bekle(kare.get() >= kareOnce + 5, "kamera yayını kendiliğinden geri geldi (" + (System.currentTimeMillis() - t0) + " ms)");
      bekle(Json.dogru(govde.durum(), "tamam"), "komutlar yeniden çalışıyor");
      mik.close();
      yayin.close();
      hop.close();
      uyu(300);
      bekle(!Json.dogru(govde.durum(), "mik.acik"), "kapatınca mikrofon akışı durdu");
      govde.close();
    } finally {
      benzetim.destroyForcibly();
    }
    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }
}
