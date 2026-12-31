package kopek.ag;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UnsupportedEncodingException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Gövde ve göz kartlarının ortak HTTP arayüzü: istek gönderme, durum ve ayarlar. */
public class Kart {
  /** Kartın bildirdiği bir ayar; uygulamanın ayar ekranı bu listeden üretilir. */
  public static final class Ayar {
    public final String anahtar, grup, baslik;
    public final int enAz, enCok, varsayilan;
    public int deger;

    Ayar(String anahtar, String grup, String baslik, int enAz, int enCok, int varsayilan, int deger) {
      this.anahtar = anahtar;
      this.grup = grup;
      this.baslik = baslik;
      this.enAz = enAz;
      this.enCok = enCok;
      this.varsayilan = varsayilan;
      this.deger = deger;
    }

    public boolean acKapa() {
      return enAz == 0 && enCok == 1;
    }
  }

  public final String sunucu;
  public final int kapi;
  protected final AgBaglayici ag;
  private volatile int baglanmaSuresiMs = 1500, okumaSuresiMs = 3000;

  /** adres: "192.168.1.50" ya da "192.168.1.50:8080". */
  public Kart(String adres, AgBaglayici ag) {
    int k = adres.lastIndexOf(':');
    this.sunucu = k > 0 ? adres.substring(0, k) : adres;
    this.kapi = k > 0 ? Integer.parseInt(adres.substring(k + 1)) : 80;
    this.ag = ag != null ? ag : new AgBaglayici();
  }

  public String adres() {
    return kapi == 80 ? sunucu : sunucu + ":" + kapi;
  }

  public void sureler(int baglanmaMs, int okumaMs) {
    baglanmaSuresiMs = baglanmaMs;
    okumaSuresiMs = okumaMs;
  }

  public static String kodla(String s) {
    try {
      return URLEncoder.encode(s, "UTF-8");
    } catch (UnsupportedEncodingException e) {
      throw new IllegalStateException(e);
    }
  }

  /** Ham HTTP GET. Hata kodlarında RobotHatasi fırlatır. */
  public byte[] alHam(String yol) throws IOException {
    HttpURLConnection c = ag.ac(new URL("http://" + sunucu + ":" + kapi + yol));
    try {
      c.setConnectTimeout(baglanmaSuresiMs);
      c.setReadTimeout(okumaSuresiMs);
      c.setUseCaches(false);
      c.setRequestProperty("Connection", "close");
      int kod = c.getResponseCode();
      InputStream in = kod >= 400 ? c.getErrorStream() : c.getInputStream();
      byte[] veri = in == null ? new byte[0] : hepsiniOku(in);
      if (kod >= 400) {
        String mesaj = "HTTP " + kod;
        try {
          mesaj = Json.metin(Json.nesne(new String(veri, StandardCharsets.UTF_8)), "hata", mesaj);
        } catch (RuntimeException ignore) {
          // JSON olmayan hata gövdesi: kod yeterli
        }
        throw new RobotHatasi(kod, mesaj);
      }
      return veri;
    } finally {
      c.disconnect();
    }
  }

  static byte[] hepsiniOku(InputStream in) throws IOException {
    ByteArrayOutputStream b = new ByteArrayOutputStream();
    byte[] t = new byte[8192];
    for (int n; (n = in.read(t)) > 0; ) {
      b.write(t, 0, n);
      if (b.size() > 8 * 1024 * 1024) throw new IOException("cevap çok büyük");
    }
    in.close();
    return b.toByteArray();
  }

  /** İstek gönderir, JSON cevabı döndürür. */
  public Map<String, Object> al(String yol) throws IOException {
    String metin = new String(alHam(yol), StandardCharsets.UTF_8);
    Map<String, Object> m;
    try {
      m = Json.nesne(metin);
    } catch (RuntimeException e) {
      throw new IOException("robotun cevabı anlaşılamadı: " + e.getMessage());
    }
    if (!Json.dogru(m, "tamam")) throw new RobotHatasi(200, Json.metin(m, "hata", "bilinmeyen hata"));
    return m;
  }

  public Map<String, Object> durum() throws IOException {
    return al("/api/durum");
  }

  public List<Ayar> ayarlar() throws IOException {
    List<Ayar> l = new ArrayList<>();
    for (Object o : Json.dizi(al("/api/ayar?liste=1"), "ayarlar"))
      l.add(new Ayar(Json.metin(o, "a", ""), Json.metin(o, "g", ""), Json.metin(o, "b", ""), Json.tam(o, "mn", 0), Json.tam(o, "mx", 0),
          Json.tam(o, "v", 0), Json.tam(o, "d", 0)));
    return l;
  }

  /** kalici false ise değer denenir ama karta yazılmaz (sürgü kaydırılırken). */
  public void ayarYaz(String anahtar, String deger, boolean kalici) throws IOException {
    al("/api/ayar?" + kodla(anahtar) + "=" + kodla(deger) + (kalici ? "" : "&kaydet=0"));
  }

  public void ayarYaz(String anahtar, int deger, boolean kalici) throws IOException {
    ayarYaz(anahtar, String.valueOf(deger), kalici);
  }

  public void ayarlariSifirla() throws IOException {
    al("/api/ayar?sifirla=1");
  }

  public void yenidenBaslat() throws IOException {
    al("/api/yeniden");
  }
}
