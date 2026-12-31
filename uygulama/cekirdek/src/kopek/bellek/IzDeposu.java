package kopek.bellek;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import kopek.Depo;

/**
 * Tanıma izleri: bir sesin, yüzün ya da mekân görüntüsünün sayısal özeti (vektör) ve kime/neye ait olduğu.
 * Üç iş de aynı yolla yapılır: öğretirken birkaç örnek saklanır, tanırken yeni iz bunlarla karşılaştırılır.
 * Benzerlik eşiğin altındaysa "tanımadım", arada kalırsa "emin değilim" denir.
 */
public final class IzDeposu {
  public static final class Eslesme {
    public final String etiket;
    public final double benzerlik;
    /** false: benziyor ama emin değil (sorarak doğrulanmalı). */
    public final boolean emin;

    Eslesme(String etiket, double benzerlik, boolean emin) {
      this.etiket = etiket;
      this.benzerlik = benzerlik;
      this.emin = emin;
    }
  }

  private static final int ORNEK_SINIRI = 8;
  private final Depo depo;
  private double eminEsik, olasiEsik, enAzFark;
  private final int enCok;
  private final Map<String, List<float[]>> izler = new LinkedHashMap<>();
  private int boyut = 0;

  /** eminEsik üstü "tanıdım", olasiEsik ile arası "emin değilim", altı "tanımadım". enCok: en fazla kaç ayrı etiket. */
  public IzDeposu(Depo depo, double eminEsik, double olasiEsik, int enCok) {
    this(depo, eminEsik, olasiEsik, 0.15, enCok);
  }

  /** enAzFark: emin sayılmak için en iyi adayın ikinciden en az bu kadar daha benzer olması gerekir (benzer sesli kişilerde yanılmamak için). */
  public IzDeposu(Depo depo, double eminEsik, double olasiEsik, double enAzFark, int enCok) {
    this.depo = depo;
    this.eminEsik = eminEsik;
    this.olasiEsik = olasiEsik;
    this.enAzFark = enAzFark;
    this.enCok = enCok;
    yukle();
  }

  /** Eşikleri sonradan değiştirir (ayarlardaki "titizlik" için). */
  public synchronized void esikAta(double eminEsik, double olasiEsik, double enAzFark) {
    this.eminEsik = eminEsik;
    this.olasiEsik = olasiEsik;
    this.enAzFark = enAzFark;
  }

  /** İki izin birbirine benzerliği (-1..1); biri geçersizse ya da boyutları farklıysa -1. */
  public static double benzerlik(float[] a, float[] b) {
    float[] x = duzle(a), y = duzle(b);
    return x == null || y == null || x.length != y.length ? -1 : ic(x, y);
  }

  /** Vektörü birim uzunluğa getirir; geçersizse (boş, sıfır, sayı olmayan değer) null döner. */
  static float[] duzle(float[] v) {
    if (v == null || v.length < 8 || v.length > 4096) return null;
    double t = 0;
    for (float x : v) {
      if (Float.isNaN(x) || Float.isInfinite(x)) return null;
      t += (double) x * x;
    }
    if (t < 1e-12) return null;
    float[] c = new float[v.length];
    double k = 1 / Math.sqrt(t);
    for (int i = 0; i < v.length; i++) c[i] = (float) (v[i] * k);
    return c;
  }

  private static double ic(float[] a, float[] b) {
    double t = 0;
    for (int i = 0; i < a.length; i++) t += (double) a[i] * b[i];
    return t;
  }

  /** Bir örneği etikete ekler. Yer kalmadıysa, vektör geçersizse ya da boyutu öncekilerle uyuşmuyorsa false. */
  public synchronized boolean ogret(String etiket, float[] iz) {
    float[] v = duzle(iz);
    etiket = etiket == null ? "" : etiket.replace('\t', ' ').replace('\n', ' ').trim();
    if (v == null || etiket.isEmpty() || (boyut != 0 && v.length != boyut)) return false;
    List<float[]> l = izler.get(etiket);
    if (l == null) {
      if (izler.size() >= enCok) return false;
      izler.put(etiket, l = new ArrayList<>());
    }
    if (l.size() >= ORNEK_SINIRI) l.remove(0);  // en eski örnek çıkar: ses zamanla değişirse uyum sağlar
    l.add(v);
    boyut = v.length;
    kaydet();
    return true;
  }

  private double benzerlik(List<float[]> ornekler, float[] v) {
    // örneklerin ortalamasına ve en yakın tek örneğe bakılır; ikisinin ortalaması alınır
    float[] orta = new float[v.length];
    double enIyi = -1;
    for (float[] o : ornekler) {
      for (int i = 0; i < o.length; i++) orta[i] += o[i];
      enIyi = Math.max(enIyi, ic(o, v));
    }
    float[] d = duzle(orta);
    return d == null ? enIyi : (ic(d, v) + enIyi) / 2;
  }

  /** En çok benzeyen etiket; hiçbirine yeterince benzemiyorsa null. */
  public synchronized Eslesme tani(float[] iz) {
    float[] v = duzle(iz);
    if (v == null || v.length != boyut) return null;
    String en = null;
    double b1 = -2, b2 = -2;
    for (Map.Entry<String, List<float[]>> e : izler.entrySet()) {
      double b = benzerlik(e.getValue(), v);
      if (b > b1) {
        b2 = b1;
        b1 = b;
        en = e.getKey();
      } else if (b > b2) {
        b2 = b;
      }
    }
    if (en == null || b1 < olasiEsik) return null;
    // emin sayılması için hem eşiği geçmeli hem ikinci adaydan belirgin biçimde iyi olmalı
    return new Eslesme(en, b1, b1 >= eminEsik && b1 - b2 >= enAzFark);
  }

  public synchronized boolean unut(String etiket) {
    if (izler.remove(etiket) == null) return false;
    if (izler.isEmpty()) boyut = 0;
    kaydet();
    return true;
  }

  public synchronized List<String> etiketler() {
    return new ArrayList<>(izler.keySet());
  }

  public synchronized int ornekSayisi(String etiket) {
    List<float[]> l = izler.get(etiket);
    return l == null ? 0 : l.size();
  }

  private void kaydet() {
    StringBuilder b = new StringBuilder();
    for (Map.Entry<String, List<float[]>> e : izler.entrySet())
      for (float[] v : e.getValue()) {
        ByteBuffer bb = ByteBuffer.allocate(v.length * 4).order(ByteOrder.LITTLE_ENDIAN);
        for (float x : v) bb.putFloat(x);
        b.append(e.getKey()).append('\t').append(Base64.getEncoder().encodeToString(bb.array())).append('\n');
      }
    depo.yaz(b.toString());
  }

  private void yukle() {
    String m = depo.oku();
    if (m == null) return;
    for (String satir : m.split("\n")) {
      int s = satir.indexOf('\t');
      if (s <= 0) continue;
      try {
        byte[] ham = Base64.getDecoder().decode(satir.substring(s + 1).trim());
        if (ham.length % 4 != 0) continue;
        float[] v = new float[ham.length / 4];
        ByteBuffer.wrap(ham).order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer().get(v);
        float[] d = duzle(v);
        String etiket = satir.substring(0, s);
        if (d == null || (boyut != 0 && d.length != boyut)) continue;
        List<float[]> l = izler.get(etiket);
        if (l == null) {
          if (izler.size() >= enCok) continue;
          izler.put(etiket, l = new ArrayList<>());
        }
        if (l.size() < ORNEK_SINIRI) l.add(d);
        boyut = d.length;
      } catch (RuntimeException e) {
        // bozuk satır atlanır
      }
    }
  }
}
