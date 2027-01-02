package kopek.sinama;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import kopek.ag.Goz;
import kopek.ag.Govde;
import kopek.ag.Json;
import kopek.ag.Kart;
import kopek.komut.DonanimDenemesi;
import kopek.komut.DonanimDenemesi.Durum;
import kopek.komut.DonanimDenemesi.Sonuc;

/** Donanım denemesi adımları, benzetimdeki robota karşı: her adım gerçekten ilgili parçayı çalıştırıyor ve doğru sonucu veriyor mu. */
public final class DenemeSinama {
  static int adet, hata;
  static final int G = 39080, Z = 39081, A = 39082;
  static Process benzetim;
  static Kart ham;
  static Govde govde;
  static DonanimDenemesi d;

  static void bekle(boolean kosul, String ne) {
    adet++;
    if (!kosul) {
      hata++;
      System.out.println("  HATA: " + ne);
    }
  }

  static Map<String, Object> hamDurum() throws Exception {
    return Json.nesne(new String(ham.alHam("/benzetim/durum"), "UTF-8"));
  }

  static int[] dizi(String ad) throws Exception {
    List<Object> l = Json.dizi(hamDurum(), ad);
    int[] x = new int[l.size()];
    for (int i = 0; i < x.length; i++) x[i] = (int) Math.round((Double) l.get(i));
    return x;
  }

  static int no(String kod) {
    List<DonanimDenemesi.Adim> a = DonanimDenemesi.adimlar();
    for (int i = 0; i < a.size(); i++) if (a.get(i).kod.equals(kod)) return i;
    throw new IllegalArgumentException(kod);
  }

  /** Adımı arka planda çalıştırır; bitene kadar verilen aralıkla "gözlem" yapar, gözlemlerin hepsini döndürür. */
  interface Gozlem {
    String bak() throws Exception;
  }

  static Sonuc sonSonuc;

  static List<String> izle(String kod, Gozlem g) throws Exception {
    final int n = no(kod);
    final Sonuc[] s = new Sonuc[1];
    Thread t = new Thread(() -> s[0] = d.calistir(n));
    t.start();
    List<String> gorulen = new ArrayList<>();
    while (t.isAlive()) {
      Thread.sleep(120);
      if (g != null) gorulen.add(g.bak());
    }
    t.join();
    sonSonuc = s[0];
    return gorulen;
  }

  static Sonuc calistir(String kod) throws Exception {
    izle(kod, null);
    return sonSonuc;
  }

  public static void main(String[] a) throws Exception {
    new java.io.File("/tmp/benzetim-govde-ayar.txt").delete();
    new java.io.File("/tmp/benzetim-goz-ayar.txt").delete();
    benzetim = new ProcessBuilder(a[0], "--govde", "" + G, "--goz", "" + Z, "--akis", "" + A, "--kareler", a[1]).redirectErrorStream(true).start();
    new BufferedReader(new InputStreamReader(benzetim.getInputStream())).readLine();
    try {
      govde = new Govde("127.0.0.1:" + G, null);
      ham = new Kart("127.0.0.1:" + G, null);
      d = new DonanimDenemesi(govde, () -> new Goz("127.0.0.1:" + Z, null));
      Thread.sleep(2600);

      System.out.println("1. Adım listesi");
      List<DonanimDenemesi.Adim> adimlar = DonanimDenemesi.adimlar();
      Set<String> kodlar = new HashSet<>();
      boolean dolu = true;
      for (DonanimDenemesi.Adim x : adimlar) {
        kodlar.add(x.kod);
        dolu &= !x.baslik.isEmpty() && x.kalirsa.length() > 20;
      }
      bekle(adimlar.size() == 21 && kodlar.size() == 21 && dolu, "21 ayrı adım, her birinin başlığı ve 'kalırsa' açıklaması var");
      bekle(DonanimDenemesi.ozet(Arrays.asList(Durum.GECTI, Durum.GECTI, Durum.KALDI, Durum.ATLANDI, null)).equals("5 adımdan 2 geçti, 1 kaldı, 1 atlandı, 1 denenmedi."),
          "özet: " + DonanimDenemesi.ozet(Arrays.asList(Durum.GECTI, Durum.GECTI, Durum.KALDI, Durum.ATLANDI, null)));

      System.out.println("2. Kartlar");
      Sonuc s = calistir("baglanti");
      bekle(s.durum == Durum.GECTI && s.aciklama.contains("cevap veriyor") && s.aciklama.contains("sürümü"), "bağlantı: " + s.aciklama);
      s = calistir("servoKarti");
      bekle(s.durum == Durum.GECTI, "servo kartı: " + s.aciklama);

      System.out.println("3. Tekerlekler");
      List<String> g = izle("solTeker", () -> Arrays.toString(dizi("motor")));
      boolean yalnizSol = false, sagDondu = false;
      for (String x : g) {
        int[] m = parse(x);
        yalnizSol |= m[0] > 0 && m[1] == 0;
        sagDondu |= m[1] != 0;
      }
      bekle(yalnizSol && !sagDondu && sonSonuc.durum == Durum.SOR && sonSonuc.aciklama.contains("sol iki tekerlek"), "sol tekerlek adımı yalnız solu ileri döndürür ve sorar");
      bekle(Arrays.equals(dizi("motor"), new int[] {0, 0}), "adım bitince tekerlekler durur");
      g = izle("sagTeker", () -> Arrays.toString(dizi("motor")));
      boolean yalnizSag = false, solDondu = false;
      for (String x : g) {
        int[] m = parse(x);
        yalnizSag |= m[1] > 0 && m[0] == 0;
        solDondu |= m[0] != 0;
      }
      bekle(yalnizSag && !solDondu && sonSonuc.durum == Durum.SOR, "sağ tekerlek adımı yalnız sağı ileri döndürür");
      g = izle("geri", () -> Arrays.toString(dizi("motor")));
      boolean ikisiGeri = false;
      for (String x : g) {
        int[] m = parse(x);
        ikisiGeri |= m[0] < 0 && m[1] < 0;
      }
      bekle(ikisiGeri && sonSonuc.durum == Durum.SOR, "geri adımı iki yanı birlikte geri döndürür");

      System.out.println("4. Servolar");
      String[] servoAdim = {"boyunYatay", "boyunDikey", "solKol", "sagKol"};
      for (int i = 0; i < 4; i++) {
        g = izle(servoAdim[i], () -> Arrays.toString(dizi("servo")));
        int[] enAz = {9999, 9999, 9999, 9999}, enCok = {0, 0, 0, 0};
        for (String x : g) {
          int[] u = parse(x);
          for (int k = 0; k < 4; k++) {
            if (u[k] == 0) continue;  // dinlenen servo (darbe yok)
            enAz[k] = Math.min(enAz[k], u[k]);
            enCok[k] = Math.max(enCok[k], u[k]);
          }
        }
        boolean oynadi = false, baskasi = false;
        for (int k = 0; k < 4; k++) {
          boolean kipirdadi = enCok[k] - enAz[k] > 60 && enCok[k] != 0;
          if (k == i) oynadi = kipirdadi;
          else baskasi |= kipirdadi;
        }
        bekle(oynadi && !baskasi && sonSonuc.durum == Durum.SOR, servoAdim[i] + ": yalnız " + i + " numaralı servo oynar (" + oynadi + "/" + baskasi + ")");
      }

      System.out.println("5. Lambalar, hoparlör");
      String[] lambaAdim = {"kirmizi", "sari", "yesil"};
      for (int i = 0; i < 3; i++) {
        final int sira = i;
        g = izle(lambaAdim[i], () -> Arrays.toString(dizi("isik")));
        int yalniz = 0;
        for (String x : g) {
          int[] l = parse(x);
          boolean tek = l[sira] > 200;
          for (int k = 0; k < 3; k++) if (k != sira && l[k] != 0) tek = false;
          if (tek) yalniz++;
        }
        bekle(yalniz >= 15 && sonSonuc.durum == Durum.SOR, lambaAdim[i] + ": yalnız o lamba yaklaşık üç saniye yanar (" + yalniz + " gözlem)");
      }
      Thread.sleep(400);
      int[] sonra = dizi("isik");
      bekle(sonra[0] > 0, "deneme bitince lambalar olağan düzene döner (kırmızı yanık: " + sonra[0] + ")");
      int calinanOnce = Json.tam(hamDurum(), "hoparlorCalinan", 0);
      s = calistir("hoparlor");
      bekle(s.durum == Durum.SOR && Json.tam(hamDurum(), "hoparlorCalinan", 0) > calinanOnce + 2000, "hoparlör adımı gerçekten ses çaldırır");

      System.out.println("6. Mikrofonlar ve kamera");
      s = calistir("solMik");
      bekle(s.durum == Durum.GECTI && s.aciklama.contains("62/255"), "sol mikrofon: " + s.aciklama);
      bekle(!Json.dogru(govde.durum(), "mik.acik"), "mikrofon denemeden sonra kapatılır");
      ham.alHam("/benzetim/olcer?mikSag=4");
      s = calistir("sagMik");
      bekle(s.durum == Durum.KALDI && s.aciklama.contains("4/255"), "sessiz sağ mikrofon kalır: " + s.aciklama);
      ham.alHam("/benzetim/olcer?mikSag=31");
      govde.mikrofon(true, Govde.KAPI_MIKROFON);  // uygulama robot mikrofonunu kullanıyorken deneme onu kapatmamalı
      s = calistir("sagMik");
      bekle(s.durum == Durum.GECTI && Json.dogru(govde.durum(), "mik.acik"), "mikrofon zaten açıksa açık bırakılır");
      govde.mikrofon(false, 0);
      s = calistir("kamera");
      bekle(s.durum == Durum.GECTI && s.aciklama.contains("KB"), "kamera: " + s.aciklama);
      DonanimDenemesi gozsuz = new DonanimDenemesi(govde, () -> new Goz("127.0.0.1:1", null));
      s = gozsuz.calistir(no("kamera"));
      bekle(s.durum == Durum.KALDI && s.aciklama.startsWith("Robota ulaşılamadı"), "kamera kartı cevap vermezse kalır: " + s.aciklama);

      System.out.println("7. Ölçerler");
      s = calistir("onMesafe");
      bekle(s.durum == Durum.ATLANDI, "ön mesafe ölçer yokken atlanır: " + s.aciklama);
      s = calistir("solKose");
      bekle(s.durum == Durum.ATLANDI, "köşe ölçerleri ayarda kapalıyken atlanır");
      s = calistir("pilE");
      bekle(s.durum == Durum.ATLANDI, "pil ölçer yokken atlanır");
      ham.alHam("/benzetim/konum?x=0&y=0&yon=0");
      ham.alHam("/benzetim/olcer?tof=1&kose=1&x1=-300&x2=15&y1=-300&y2=32");   // önde 20 cm, sağ köşe dolu, sol boş
      govde.ayarYaz("engel.kose", 1, false);
      Thread.sleep(400);
      s = calistir("onMesafe");
      bekle(s.durum == Durum.SOR && s.aciklama.contains("20 santim"), "ön mesafe: " + s.aciklama);
      s = calistir("sagKose");
      bekle(s.durum == Durum.GECTI, "sağ köşe ölçeri: " + s.aciklama);
      long t0 = System.currentTimeMillis();
      s = calistir("solKose");
      bekle(s.durum == Durum.KALDI && System.currentTimeMillis() - t0 >= 5500, "bir şey görmeyen sol köşe ölçeri altı saniye sonra kalır");
      ham.alHam("/benzetim/olcer?y2=25");   // önde 13 cm: eşiğin (18 cm) altında
      Thread.sleep(400);
      g = izle("solTeker", () -> Arrays.toString(dizi("motor")));
      boolean dondu = false;
      for (String x : g) dondu |= parse(x)[0] != 0;
      bekle(sonSonuc.durum == Durum.ATLANDI && !dondu && sonSonuc.aciklama.contains("engel"), "önünde engel varken tekerlek adımı çalıştırmaz, nedenini söyler");
      s = calistir("geri");
      bekle(s.durum == Durum.SOR, "engel varken geri adımı çalışır");
      ham.alHam("/benzetim/olcer?tof=0&kose=0&x1=-100000&x2=100000&y1=-100000&y2=100000&pilE=1500&pilM=2000");
      govde.ayarYaz("engel.kose", 0, false);
      govde.ayarYaz("pil.e", 1, false);
      govde.ayarYaz("pil.m", 1, false);
      Thread.sleep(1500);
      s = calistir("pilE");
      bekle(s.durum == Durum.GECTI && s.aciklama.equals("Elektronik pili 7,5 V, yüzde 40."), "E pili: " + s.aciklama);
      s = calistir("pilM");
      bekle(s.durum == Durum.KALDI && s.aciklama.contains("10,0 V") && s.aciklama.contains("Bölme oranı"), "olmayacak kadar yüksek gerilim kalır: " + s.aciklama);
      ham.alHam("/benzetim/olcer?pilM=300");
      for (int i = 0; i < 200 && Json.tam(govde.durum(), "olcer.pilM", 9999) > 2900; i++) Thread.sleep(100);
      s = calistir("pilM");
      bekle(s.durum == Durum.KALDI && s.aciklama.contains("bağlı değil"), "çok düşük gerilim: " + s.aciklama);
      ham.alHam("/benzetim/olcer?pilE=-1&pilM=-1");
      govde.ayarYaz("pil.e", 0, false);
      govde.ayarYaz("pil.m", 0, false);

      System.out.println("8. Robot yokken");
      benzetim.destroyForcibly().waitFor();
      govde.sureler(400, 600);
      s = calistir("baglanti");
      bekle(s.durum == Durum.KALDI && s.aciklama.startsWith("Robota ulaşılamadı"), "robot yokken adım kalır, uygulama düşmez: " + s.aciklama);
      s = calistir("solTeker");
      bekle(s.durum == Durum.KALDI, "robot yokken tekerlek adımı kalır");
      bekle(d.calistir(99).durum == Durum.KALDI, "olmayan adım numarası");
    } finally {
      benzetim.destroyForcibly();
    }
    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }

  static int[] parse(String s) {
    String[] p = s.replace("[", "").replace("]", "").split(",");
    int[] x = new int[p.length];
    for (int i = 0; i < p.length; i++) x[i] = Integer.parseInt(p[i].trim());
    return x;
  }
}
