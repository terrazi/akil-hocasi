package kopek.ag;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Robotun cevaplarını çözen küçük JSON okuyucu (dış kitaplık gerektirmez). */
public final class Json {
  private final String s;
  private int i;

  private Json(String s) {
    this.s = s;
  }

  /** Nesne → Map, dizi → List, metin → String, sayı → Double, true/false → Boolean, null → null. */
  public static Object coz(String metin) {
    Json j = new Json(metin);
    Object v = j.deger(0);
    j.bosluk();
    if (j.i != j.s.length()) throw new IllegalArgumentException("JSON sonunda fazlalık var");
    return v;
  }

  @SuppressWarnings("unchecked")
  public static Map<String, Object> nesne(String metin) {
    Object v = coz(metin);
    if (!(v instanceof Map)) throw new IllegalArgumentException("JSON nesnesi bekleniyordu");
    return (Map<String, Object>) v;
  }

  /** "motor.sol" gibi noktalı yolla iç içe değeri getirir; yoksa null. */
  public static Object yol(Object kok, String yol) {
    Object v = kok;
    for (String p : yol.split("\\.")) {
      if (!(v instanceof Map)) return null;
      v = ((Map<?, ?>) v).get(p);
    }
    return v;
  }

  public static double sayi(Object kok, String yol, double yoksa) {
    Object v = yol(kok, yol);
    return v instanceof Double ? (Double) v : yoksa;
  }

  public static int tam(Object kok, String yol, int yoksa) {
    return (int) Math.round(sayi(kok, yol, yoksa));
  }

  public static String metin(Object kok, String yol, String yoksa) {
    Object v = yol(kok, yol);
    return v instanceof String ? (String) v : yoksa;
  }

  public static boolean dogru(Object kok, String yol) {
    return Boolean.TRUE.equals(yol(kok, yol));
  }

  @SuppressWarnings("unchecked")
  public static List<Object> dizi(Object kok, String yol) {
    Object v = yol(kok, yol);
    return v instanceof List ? (List<Object>) v : new ArrayList<>();
  }

  private void bosluk() {
    while (i < s.length() && s.charAt(i) <= ' ') i++;
  }

  private Object deger(int derinlik) {
    if (derinlik > 32) throw new IllegalArgumentException("JSON çok derin");
    bosluk();
    if (i >= s.length()) throw new IllegalArgumentException("JSON yarım");
    char c = s.charAt(i);
    if (c == '{') {
      Map<String, Object> m = new LinkedHashMap<>();
      i++;
      bosluk();
      if (bak('}')) return m;
      while (true) {
        bosluk();
        String k = metinOku();
        bosluk();
        bekle(':');
        m.put(k, deger(derinlik + 1));
        bosluk();
        if (bak('}')) return m;
        bekle(',');
      }
    }
    if (c == '[') {
      List<Object> l = new ArrayList<>();
      i++;
      bosluk();
      if (bak(']')) return l;
      while (true) {
        l.add(deger(derinlik + 1));
        bosluk();
        if (bak(']')) return l;
        bekle(',');
      }
    }
    if (c == '"') return metinOku();
    if (s.startsWith("true", i)) { i += 4; return Boolean.TRUE; }
    if (s.startsWith("false", i)) { i += 5; return Boolean.FALSE; }
    if (s.startsWith("null", i)) { i += 4; return null; }
    int bas = i;
    while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
    if (bas == i) throw new IllegalArgumentException("JSON: beklenmeyen karakter");
    try {
      return Double.valueOf(s.substring(bas, i));
    } catch (NumberFormatException e) {
      throw new IllegalArgumentException("JSON: bozuk sayı");
    }
  }

  private boolean bak(char c) {
    if (i < s.length() && s.charAt(i) == c) {
      i++;
      return true;
    }
    return false;
  }

  private void bekle(char c) {
    if (!bak(c)) throw new IllegalArgumentException("JSON: '" + c + "' bekleniyordu");
  }

  private String metinOku() {
    bekle('"');
    StringBuilder b = new StringBuilder();
    while (i < s.length()) {
      char c = s.charAt(i++);
      if (c == '"') return b.toString();
      if (c == '\\' && i < s.length()) {
        char e = s.charAt(i++);
        switch (e) {
          case 'n': b.append('\n'); break;
          case 't': b.append('\t'); break;
          case 'r': b.append('\r'); break;
          case 'b': b.append('\b'); break;
          case 'f': b.append('\f'); break;
          case 'u':
            if (i + 4 > s.length()) throw new IllegalArgumentException("JSON: yarım \\u");
            try {
              b.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
            } catch (NumberFormatException x) {
              throw new IllegalArgumentException("JSON: bozuk \\u");
            }
            i += 4;
            break;
          default: b.append(e);
        }
      } else {
        b.append(c);
      }
    }
    throw new IllegalArgumentException("JSON: kapanmamış metin");
  }
}
