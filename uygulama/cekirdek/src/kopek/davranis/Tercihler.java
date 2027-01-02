package kopek.davranis;

import java.util.ArrayList;
import java.util.List;
import kopek.Depo;

/** Telefondaki uygulamanın kendi ayarları (robotun kartlarındaki ayarlardan ayrı). Ayar ekranı bu listeden üretilir. */
public final class Tercihler {
  public static final class Tanim {
    public final String anahtar, grup, baslik;
    public final int enAz, enCok, varsayilan;

    Tanim(String anahtar, String grup, String baslik, int enAz, int enCok, int varsayilan) {
      this.anahtar = anahtar;
      this.grup = grup;
      this.baslik = baslik;
      this.enAz = enAz;
      this.enCok = enCok;
      this.varsayilan = varsayilan;
    }

    public boolean acKapa() {
      return enAz == 0 && enCok == 1;
    }
  }

  public static final int KULAKLIK = 0, ROBOT = 1, IKISI = 2;

  private static final Tanim[] TANIM = {
      new Tanim("ses.cikis", "ses", "Robotun cevabı nereden duyulsun (0 kulaklık, 1 robotun hoparlörü, 2 ikisi)", 0, 2, 0),
      new Tanim("ses.giris", "ses", "Komutlar nereden dinlensin (0 kulaklık mikrofonu, 1 robotun mikrofonları, 2 ikisi)", 0, 2, 0),
      new Tanim("ses.kulaklik", "ses", "Kulaklıktaki konuşma sesi (%)", 0, 100, 80),
      new Tanim("ses.motor", "ses", "Köpek sesiyle konuşsun (kapalıysa telefonun kendi Türkçe sesi)", 0, 1, 1),
      new Tanim("ses.perde", "ses", "Konuşma sesinin inceliği (100 olağan, 140 ince yavru köpek, 170 çok ince)", 50, 200, 140),
      new Tanim("ses.hiz", "ses", "Konuşma hızı (100 olağan)", 50, 200, 105),
      new Tanim("kopek.aradaHav", "kopek", "Arada kendiliğinden hav hav desin", 0, 1, 1),
      new Tanim("kopek.aradaUluma", "kopek", "Arada kendiliğinden ulusun", 0, 1, 0),
      new Tanim("kopek.cevapHav", "kopek", "Komutu anlayınca kısa bir hav desin", 0, 1, 0),
      new Tanim("davranis.canlilik", "davranis", "Boştayken bakınma ve ses sıklığı (0 kapalı, 1 seyrek, 2 sık)", 0, 2, 1),
      new Tanim("davranis.uykuDk", "davranis", "Kaç dakika ilgilenilmezse uyusun (0 hiç)", 0, 120, 15),
      new Tanim("davranis.selamlama", "davranis", "Telefon bağlanınca sevinsin", 0, 1, 1),
      new Tanim("kisi.tanima", "kisi", "Konuşanı sesinden tanısın", 0, 1, 1),
      new Tanim("kisi.titizlik", "kisi", "Ses tanımada titizlik (0 kolay tanır ama karıştırabilir, 1 dengeli, 2 iyice emin olmadan tanımaz)", 0, 2, 1),
      new Tanim("model.acik", "model", "Serbest sohbette yapay zekâ modeli kullanılsın", 0, 1, 1),
      new Tanim("model.sozcuk", "model", "Bir cevapta en çok kaç sözcük (az: çabuk cevap)", 20, 200, 60),
      new Tanim("model.sicaklik", "model", "Cevapların çeşitliliği (0 hep aynı, 30 önerilen, 100 daha serbest ama daha çok hata)", 0, 150, 30),
      new Tanim("model.akis", "model", "Cevabı yazılırken cümle cümle söyle (kapalı: cevap bitince söyler)", 0, 1, 1),
      new Tanim("gorme.acik", "model", "Görme: kamerada gördüğünü anlasın (ayrı görme dosyası gerekir)", 0, 1, 1),
      new Tanim("gorme.parca", "model", "Görüntü ayrıntısı (az: çabuk cevap, çok: ince ayrıntı; 128 önerilen)", 64, 512, 128),
      new Tanim("model.baglam", "model", "Modelin bir kerede aklında tutabildiği metin (parça; büyük: daha çok bellek)", 1024, 8192, 4096),
      new Tanim("model.isParcacigi", "model", "Modelin kullandığı işlemci çekirdeği", 1, 8, 4),
      new Tanim("hareket.hiz", "hareket", "Yürüme hızı (%)", 25, 100, 60),
      new Tanim("hareket.hizCmSn", "hareket", "Bu hızda saniyede kaç santim gidiyor (ölçüp yazın)", 5, 100, 25),
      new Tanim("hareket.adimCm", "hareket", "Bir adım kaç santim", 10, 80, 30),
      new Tanim("hareket.surekliSn", "hareket", "Süre söylenmeyen \"ileri git\" en çok kaç saniye sürsün", 2, 60, 8),
      new Tanim("hareket.bakAci", "hareket", "\"Sağa bak\" denince baş kaç derece dönsün", 10, 80, 45),
      new Tanim("takip.yakinlik", "hareket", "\"Gel\" ve takipte ne kadar yaklaşsın (yüz görüntünün yüzde kaçını kaplayınca dursun; 22 yaklaşık 60 cm)", 10, 40, 22),
      new Tanim("takip.sureDk", "hareket", "\"Beni takip et\" en çok kaç dakika sürsün", 1, 15, 3),
      new Tanim("kamera.gorusAcisi", "hareket", "Kameranın yatay görüş açısı (derece; kişiye dönerken kullanılır)", 40, 120, 60),
  };

  private final Depo depo;
  private final int[] deger = new int[TANIM.length];

  public Tercihler(Depo depo) {
    this.depo = depo;
    for (int i = 0; i < TANIM.length; i++) deger[i] = TANIM[i].varsayilan;
    String m = depo.oku();
    if (m == null) return;
    for (String satir : m.split("\n")) {
      int e = satir.indexOf('=');
      if (e <= 0) continue;
      try {
        yazIc(satir.substring(0, e), Integer.parseInt(satir.substring(e + 1).trim()));
      } catch (NumberFormatException x) {
        // bozuk satır atlanır
      }
    }
  }

  public static List<Tanim> tanimlar() {
    List<Tanim> l = new ArrayList<>();
    for (Tanim t : TANIM) l.add(t);
    return l;
  }

  private static int sira(String anahtar) {
    for (int i = 0; i < TANIM.length; i++) if (TANIM[i].anahtar.equals(anahtar)) return i;
    return -1;
  }

  public synchronized int al(String anahtar) {
    int i = sira(anahtar);
    if (i < 0) throw new IllegalArgumentException("böyle bir tercih yok: " + anahtar);
    return deger[i];
  }

  public boolean acik(String anahtar) {
    return al(anahtar) != 0;
  }

  private boolean yazIc(String anahtar, int v) {
    int i = sira(anahtar);
    if (i < 0 || v < TANIM[i].enAz || v > TANIM[i].enCok) return false;
    deger[i] = v;
    return true;
  }

  /** Aralık dışındaysa ya da anahtar yoksa false döner, bir şey değişmez. */
  public synchronized boolean yaz(String anahtar, int v) {
    if (!yazIc(anahtar, v)) return false;
    StringBuilder b = new StringBuilder();
    for (int i = 0; i < TANIM.length; i++)
      if (deger[i] != TANIM[i].varsayilan) b.append(TANIM[i].anahtar).append('=').append(deger[i]).append('\n');
    depo.yaz(b.toString());
    return true;
  }
}
