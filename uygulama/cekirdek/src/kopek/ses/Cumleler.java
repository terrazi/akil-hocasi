package kopek.ses;

import java.util.ArrayList;
import java.util.List;

/** Uzun bir sözü cümlelere böler: robot ilk cümleyi seslendirirken sonrakiler hazırlanır, bekleme kısalır. */
public final class Cumleler {
  private Cumleler() {}

  /** Cümle sonu: nokta, ünlem, soru işareti ya da üç nokta ve ardından boşluk. Çok kısa parçalar sonrakiyle birleşir. */
  public static List<String> bol(String metin) {
    List<String> c = new ArrayList<>();
    String m = metin == null ? "" : metin.replace('\n', ' ').trim();
    StringBuilder b = new StringBuilder();
    for (int i = 0; i < m.length(); i++) {
      char h = m.charAt(i);
      b.append(h);
      boolean son = (h == '.' || h == '!' || h == '?' || h == '…') && (i + 1 == m.length() || m.charAt(i + 1) == ' ');
      boolean uzun = b.length() >= 180 && (h == ',' || h == ';' || h == ':') && i + 1 < m.length() && m.charAt(i + 1) == ' ';  // çok uzun cümle virgülde bölünür
      if ((son && b.toString().trim().length() >= 12) || uzun) {
        c.add(b.toString().trim());
        b.setLength(0);
      }
    }
    String kalan = b.toString().trim();
    if (!kalan.isEmpty()) {
      if (kalan.length() < 12 && !c.isEmpty()) c.set(c.size() - 1, c.get(c.size() - 1) + " " + kalan);  // kısa kuyruk öncekine eklenir
      else c.add(kalan);
    }
    return c;
  }
}
