package kopek.sinama;

import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import kopek.komut.Cozucu;

/** Java çözücünün çıktısını, tabloyu üreten Python ön çalışmasının çıktısıyla satır satır karşılaştırır. */
public final class KomutKarsilastirma {
  public static void main(String[] a) throws Exception {
    Cozucu c = new Cozucu(new InputStreamReader(new FileInputStream(a[0] + "/komutlar.tsv"), StandardCharsets.UTF_8));
    BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(a[0] + "/karsilastirma.tsv"), StandardCharsets.UTF_8));
    int adet = 0, hata = 0;
    long bas = System.nanoTime();
    for (String s; (s = r.readLine()) != null; ) {
      String[] p = s.split("\t", -1);
      Cozucu.Sonuc x = c.coz(p[0], p[1].equals("1"));
      List<String> k = new ArrayList<>();
      for (Cozucu.Komut q : x.komutlar) k.add(q.toString());
      String kom = String.join(";", k);
      adet++;
      if (!x.karar.equals(p[2]) || !kom.equals(p[3]) || !x.not.equals(p[4])) {
        if (hata++ < 12) System.out.println("  FARK: [" + p[0] + "] beklenen " + p[2] + " | " + p[3] + " | " + p[4] + "\n        çıkan    " + x.karar + " | " + kom + " | " + x.not);
      }
    }
    System.out.printf("%d cümleden %d fark; cümle başına %.2f ms%n", adet, hata, (System.nanoTime() - bas) / 1e6 / adet);
    System.exit(hata == 0 ? 0 : 1);
  }
}
