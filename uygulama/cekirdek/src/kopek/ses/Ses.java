package kopek.ses;

/** Ses yardımcıları: WAV dosyasını çözme, örnekleme hızını değiştirme, ses düzeyi. */
public final class Ses {
  private Ses() {}

  public static final class Kayit {
    public final short[] ornek;  // tek kanal
    public final int hiz;

    public Kayit(short[] ornek, int hiz) {
      this.ornek = ornek;
      this.hiz = hiz;
    }

    public int sureMs() {
      return hiz <= 0 ? 0 : (int) (ornek.length * 1000L / hiz);
    }
  }

  private static int u16(byte[] b, int i) {
    return (b[i] & 0xFF) | ((b[i + 1] & 0xFF) << 8);
  }

  private static int u32(byte[] b, int i) {
    return u16(b, i) | (u16(b, i + 2) << 16);
  }

  /** 8 ya da 16 bit PCM WAV'ı tek kanala indirerek çözer. Tanınmayan dosyada IllegalArgumentException fırlatır. */
  public static Kayit wavCoz(byte[] b) {
    if (b == null || b.length < 44 || b[0] != 'R' || b[1] != 'I' || b[2] != 'F' || b[3] != 'F' || b[8] != 'W' || b[9] != 'A' || b[10] != 'V' || b[11] != 'E')
      throw new IllegalArgumentException("WAV dosyası değil");
    int kanal = 0, hiz = 0, bit = 0, bicim = 0, i = 12;
    while (i + 8 <= b.length) {
      int boy = u32(b, i + 4);
      String ad = new String(b, i, 4, java.nio.charset.StandardCharsets.US_ASCII);
      int veri = i + 8;
      if (boy < 0 || boy > b.length - veri) boy = b.length - veri;  // bazı üreticiler boyu yanlış yazar
      if (ad.equals("fmt ") && boy >= 16) {
        bicim = u16(b, veri);
        kanal = u16(b, veri + 2);
        hiz = u32(b, veri + 4);
        bit = u16(b, veri + 14);
      } else if (ad.equals("data")) {
        if (bicim != 1 || kanal < 1 || kanal > 8 || hiz < 4000 || hiz > 192000 || (bit != 8 && bit != 16))
          throw new IllegalArgumentException("desteklenmeyen WAV biçimi");
        int bayt = bit / 8, cerceve = boy / (bayt * kanal);
        short[] o = new short[cerceve];
        for (int k = 0; k < cerceve; k++) {
          int toplam = 0;
          for (int c = 0; c < kanal; c++) {
            int p = veri + (k * kanal + c) * bayt;
            toplam += bit == 16 ? (short) u16(b, p) : ((b[p] & 0xFF) - 128) << 8;
          }
          o[k] = (short) (toplam / kanal);
        }
        return new Kayit(o, hiz);
      }
      i = veri + boy + (boy & 1);
    }
    throw new IllegalArgumentException("WAV içinde ses verisi yok");
  }

  /** Örnekleme hızını değiştirir (doğrusal ara değer; hız düşerken önce basit ortalama ile yumuşatır). */
  public static short[] ornekle(short[] giris, int eskiHiz, int yeniHiz) {
    if (eskiHiz == yeniHiz || giris.length == 0) return giris.clone();
    double oran = (double) eskiHiz / yeniHiz;
    short[] kaynak = giris;
    if (oran > 1.2) {  // inceltmeden önce yüksek frekansları kıs: cızırtı olmasın
      int pencere = (int) Math.round(oran);
      kaynak = new short[giris.length];
      long toplam = 0;
      for (int i = 0; i < giris.length; i++) {
        toplam += giris[i];
        if (i >= pencere) toplam -= giris[i - pencere];
        kaynak[i] = (short) (toplam / Math.min(i + 1, pencere));
      }
    }
    int n = (int) Math.floor((kaynak.length - 1) / oran) + 1;
    short[] c = new short[Math.max(n, 1)];
    for (int i = 0; i < c.length; i++) {
      double x = i * oran;
      int a = (int) x;
      double f = x - a;
      int v1 = kaynak[Math.min(a, kaynak.length - 1)], v2 = kaynak[Math.min(a + 1, kaynak.length - 1)];
      c[i] = (short) Math.round(v1 + (v2 - v1) * f);
    }
    return c;
  }

  /** En yüksek mutlak değer (0..32768). */
  public static int tepe(short[] o, int adet) {
    int t = 0;
    for (int i = 0; i < adet && i < o.length; i++) t = Math.max(t, Math.abs((int) o[i]));
    return t;
  }

  /** İki kulağın ortalaması (konuşma tanıma için tek kanal). */
  public static void karistir(short[] sol, short[] sag, short[] cikis) {
    for (int i = 0; i < cikis.length; i++) cikis[i] = (short) ((sol[i] + sag[i]) / 2);
  }
}
