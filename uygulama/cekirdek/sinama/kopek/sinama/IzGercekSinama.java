package kopek.sinama;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import kopek.Depo;
import kopek.bellek.IzDeposu;

/**
 * Kişi tanımanın gerçek modelden çıkmış ses izleriyle ölçümü (izleri veri/ses_sinama/kisi_izleri.py üretir).
 * Kullanım: IzGercekSinama izler.tsv [enAzSn] [emin olasi fark [kulaklik|robot|ikisi]]   (eşik verilmezse bir ızgara dener)
 */
public final class IzGercekSinama {
  static final class Bos implements Depo {
    public String oku() {
      return "";
    }

    public void yaz(String m) {}
  }

  static final class Satir {
    String tur, etiket, kosul;
    double sure;
    float[] v;
  }

  static List<Satir> oku(String yol) throws Exception {
    List<Satir> l = new ArrayList<>();
    for (String s : Files.readAllLines(Paths.get(yol), StandardCharsets.UTF_8)) {
      String[] p = s.split("\t");
      if (p.length < 5) continue;
      Satir x = new Satir();
      x.tur = p[0];
      x.etiket = p[1];
      x.kosul = p[2];
      x.sure = Double.parseDouble(p[3]);
      String[] d = p[4].split(" ");
      x.v = new float[d.length];
      for (int i = 0; i < d.length; i++) x.v[i] = Float.parseFloat(d[i]);
      l.add(x);
    }
    return l;
  }

  /** [doğru emin, doğru ama emin değil, tanımadı, yanlış emin, yanlış emin değil, kısa olduğu için bakılmadı] ve yabancı için [reddetti, emin değil, yanlışlıkla tanıdı, bakılmadı] */
  /** Tanıtma cümleleri hangi mikrofondan: null ikisi de, "kulaklik" ya da "robot". */
  static String ogretKosul = "kulaklik";

  static int[][] olc(List<Satir> l, double enAz, double emin, double olasi, double fark, String kosulSuzgec) {
    IzDeposu d = new IzDeposu(new Bos(), emin, olasi, fark, 15);
    for (Satir x : l) if (x.tur.equals("ogret") && x.sure >= enAz && (ogretKosul == null || x.kosul.equals(ogretKosul))) d.ogret(x.etiket, x.v);
    int[] a = new int[6], y = new int[4];
    for (Satir x : l) {
      if (x.tur.equals("ogret") || (kosulSuzgec != null && !x.kosul.contains(kosulSuzgec))) continue;
      boolean aile = x.tur.equals("aile");
      if (x.sure < enAz) {
        if (aile) a[5]++;
        else y[3]++;
        continue;
      }
      IzDeposu.Eslesme e = d.tani(x.v);
      if (aile) {
        if (e == null) a[2]++;
        else if (e.etiket.equals(x.etiket)) a[e.emin ? 0 : 1]++;
        else a[e.emin ? 3 : 4]++;
      } else {
        if (e == null) y[0]++;
        else y[e.emin ? 2 : 1]++;
      }
    }
    return new int[][] {a, y};
  }

  static String yaz(int[][] r) {
    int[] a = r[0], y = r[1];
    return String.format("aile: doğru %3d, emin değil %3d, tanımadı %3d, YANLIŞ %d (+%d emin değil), bakılmadı %3d | yabancı: reddetti %3d, emin değil %3d, TANIDI %d, bakılmadı %3d",
        a[0], a[1], a[2], a[3], a[4], a[5], y[0], y[1], y[2], y[3]);
  }

  public static void main(String[] arg) throws Exception {
    List<Satir> l = oku(arg[0]);
    if (arg.length > 5) ogretKosul = arg[5].equals("ikisi") ? null : arg[5];
    System.out.println("tanıtma: " + (ogretKosul == null ? "kulaklık + robot mikrofonu" : ogretKosul));
    double enAz = arg.length > 1 ? Double.parseDouble(arg[1]) : 1.5;
    if (arg.length > 4) {
      double e = Double.parseDouble(arg[2]), o = Double.parseDouble(arg[3]), f = Double.parseDouble(arg[4]);
      System.out.printf("eşikler %.2f / %.2f / %.2f, en az %.1f sn%n", e, o, f, enAz);
      for (String k : new String[] {null, "kulaklik", "robot", "kisa", "orta", "uzun"})
        System.out.printf("  %-9s %s%n", k == null ? "hepsi" : k, yaz(olc(l, enAz, e, o, f, k)));
    } else {
      System.out.println("emin olası fark → (en az " + enAz + " sn)");
      for (double e = 0.40; e < 0.76; e += 0.05)
        for (double o : new double[] {e - 0.15, e - 0.10})
          for (double f : new double[] {0.05, 0.10, 0.15})
            System.out.printf("%.2f %.2f %.2f  %s%n", e, o, f, yaz(olc(l, enAz, e, o, f, null)));
    }
  }
}
