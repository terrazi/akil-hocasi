package kopek.sinama;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import kopek.Depo;
import kopek.bellek.Bellek;
import kopek.bellek.IzDeposu;
import kopek.komut.Cozucu;
import kopek.sohbet.Model;
import kopek.sohbet.Sohbet;

/** Kişi ve mekân tanıma izleri, kişi belleği ve sohbet katmanının sınamaları (robot ve telefon gerekmez). */
public final class BellekSinama {
  static int adet, hata;

  static void bekle(boolean kosul, String ne) {
    adet++;
    if (!kosul) {
      hata++;
      System.out.println("  HATA: " + ne);
    }
  }

  static final class Kayit implements Depo {
    String m = "";

    public String oku() {
      return m;
    }

    public void yaz(String metin) {
      m = metin;
    }
  }

  static float[] rastgele(Random r, int n) {
    float[] v = new float[n];
    for (int i = 0; i < n; i++) v[i] = (float) r.nextGaussian();
    return v;
  }

  /** Aynı kişinin başka bir konuşması: asıl iz + gürültü. */
  static float[] ornek(Random r, float[] asil, double gurultu) {
    float[] v = new float[asil.length];
    for (int i = 0; i < v.length; i++) v[i] = (float) (asil[i] + gurultu * r.nextGaussian());
    return v;
  }

  static final class SahteModel implements Model {
    String cevap = "CEVAP: Hav!";
    String sonSistem = "", sonKullanici = "";
    boolean hataVer = false, hazir = true;
    int cagri = 0, sonEnCok = 0;
    /** Akış benzetimi: 0 ise cevap bir kerede döner; değilse bu kadar harflik parçalarla akar (rastgele için eksi değer). */
    int akisParca = 0;
    /** Akışta bu kadar harf yazıldıktan sonra hata verir (yarıda kesilen üretim); -1: vermez. */
    int akistaHata = -1;
    final Random zar = new Random(7);

    @Override
    public boolean hazir() {
      return hazir;
    }

    /** Görme benzetimi: gorselCevap null değilse model "görür" ve görüntülü soruya bunu yazar. */
    String gorselCevap = null, sonGorselSoru = "", sonGorselSistem = "";
    byte[] sonGoruntu = null;
    int gorselCagri = 0;

    @Override
    public boolean gorur() {
      return gorselCevap != null;
    }

    @Override
    public String uretGorsel(String sistem, String soru, byte[] goruntu, int n, Akis akis) throws IOException {
      if (gorselCevap == null) throw new IOException("bu model göremiyor");
      gorselCagri++;
      sonGorselSistem = sistem;
      sonGorselSoru = soru;
      sonGoruntu = goruntu;
      sonEnCok = n;
      if (hataVer) throw new IOException("model yok");
      if (akis != null && akisParca != 0) {
        for (int i = 0; i < gorselCevap.length(); ) {
          i = Math.min(gorselCevap.length(), i + (akisParca > 0 ? akisParca : 1 + zar.nextInt(-akisParca)));
          akis.metin(gorselCevap.substring(0, i).trim());
        }
      }
      return gorselCevap;
    }

    @Override
    public String uret(String sistem, List<String> gecmis, String kullanici, int n, Akis akis) throws IOException {
      cagri++;
      sonEnCok = n;
      sonSistem = sistem;
      sonKullanici = Model.duz(gecmis, kullanici);
      if (hataVer) throw new IOException("model yok");
      if (akis != null && akisParca != 0) {
        for (int i = 0; i < cevap.length(); ) {
          i = Math.min(cevap.length(), i + (akisParca > 0 ? akisParca : 1 + zar.nextInt(-akisParca)));
          if (akistaHata >= 0 && i > akistaHata) throw new IOException("durduruldu");
          akis.metin(cevap.substring(0, i).trim());
        }
      }
      return cevap;
    }
  }

  public static void main(String[] a) throws Exception {
    Random r = new Random(42);
    long simdi = 1798740000000L;  // 31.12.2026

    System.out.println("1. Tanıma izleri: 15 kişi");
    Kayit izKayit = new Kayit();
    IzDeposu iz = new IzDeposu(izKayit, 0.60, 0.45, 15);
    int boyut = 192;
    List<float[]> kisiler = new ArrayList<>();
    for (int k = 0; k < 15; k++) {
      kisiler.add(rastgele(r, boyut));
      for (int i = 0; i < 4; i++) bekle(iz.ogret("Kişi" + k, ornek(r, kisiler.get(k), 0.6)), "tanıtma örneği");
    }
    int dogru = 0, yanlis = 0, emin = 0;
    for (int i = 0; i < 600; i++) {
      int k = r.nextInt(15);
      IzDeposu.Eslesme e = iz.tani(ornek(r, kisiler.get(k), 0.6));
      if (e != null && e.etiket.equals("Kişi" + k)) {
        dogru++;
        if (e.emin) emin++;
      } else if (e != null && e.emin) {
        yanlis++;
      }
    }
    bekle(dogru >= 594 && yanlis == 0 && emin >= 570, "600 denemede " + dogru + " doğru, " + emin + " emin, " + yanlis + " yanlış kişi");
    int yabanci = 0;
    for (int i = 0; i < 600; i++) if (iz.tani(rastgele(r, boyut)) != null) yabanci++;
    bekle(yabanci == 0, "tanıtılmamış 600 sesten " + yabanci + " tanesi birine benzetildi");
    int karisikEmin = 0;
    for (int n = 0; n < 400; n++) {  // iki kişinin sesi üst üste: çoğunlukla "emin değilim" demeli
      int k1 = r.nextInt(15), k2 = (k1 + 1 + r.nextInt(14)) % 15;
      float[] karisik = new float[boyut];
      for (int i = 0; i < boyut; i++) karisik[i] = kisiler.get(k1)[i] + kisiler.get(k2)[i];
      IzDeposu.Eslesme ke = iz.tani(ornek(r, karisik, 0.6));
      if (ke != null && ke.emin) karisikEmin++;
    }
    bekle(karisikEmin <= 20, "iki kişiye eşit benzeyen 400 sesten " + karisikEmin + " tanesinde emin oldu (en çok 20 olmalı)");
    int zor = 0, zorYanlis = 0;
    for (int i = 0; i < 300; i++) {  // gürültülü ortam: emin olamayabilir ama yanlış kişiye "eminim" dememeli
      int k = r.nextInt(15);
      IzDeposu.Eslesme e = iz.tani(ornek(r, kisiler.get(k), 1.4));
      if (e != null && e.emin) {
        zor++;
        if (!e.etiket.equals("Kişi" + k)) zorYanlis++;
      }
    }
    bekle(zorYanlis == 0, "çok gürültülü 300 denemede yanlış kişiye emin olma: " + zorYanlis + " (emin olunan " + zor + ")");
    bekle(!iz.ogret("Fazla", rastgele(r, boyut)) && iz.etiketler().size() == 15, "16. kişi kabul edilmez");
    bekle(!iz.ogret("Kişi0", new float[boyut]) && !iz.ogret("Kişi0", rastgele(r, 64)) && !iz.ogret("", rastgele(r, boyut)) && iz.tani(null) == null, "geçersiz iz reddedilir");
    float[] bozuk = rastgele(r, boyut);
    bozuk[5] = Float.NaN;
    bekle(!iz.ogret("Kişi0", bozuk) && iz.tani(bozuk) == null, "sayı olmayan değer içeren iz reddedilir");
    for (int i = 0; i < 12; i++) iz.ogret("Kişi3", ornek(r, kisiler.get(3), 0.6));
    bekle(iz.ornekSayisi("Kişi3") == 8, "kişi başına en çok 8 örnek tutulur");
    IzDeposu iz2 = new IzDeposu(izKayit, 0.60, 0.45, 15);  // uygulama yeniden açıldı
    IzDeposu.Eslesme e7 = iz2.tani(ornek(r, kisiler.get(7), 0.6));
    bekle(iz2.etiketler().size() == 15 && e7 != null && e7.etiket.equals("Kişi7") && e7.emin, "izler kalıcı");
    bekle(iz2.unut("Kişi7") && iz2.tani(ornek(r, kisiler.get(7), 0.6)) == null && !iz2.unut("Kişi7") && iz2.ogret("Yeni", rastgele(r, boyut)), "unutulan kişi artık tanınmaz, yeri açılır");
    izKayit.m = "bozuk satır\nAli\t!!!\nVeli\tAAAA\n" + izKayit.m;
    bekle(new IzDeposu(izKayit, 0.60, 0.45, 15).etiketler().size() == 15, "bozuk kayıt satırları atlanır");

    System.out.println("2. Kişi ve mekân belleği");
    Kayit bKayit = new Kayit();
    Bellek b = new Bellek(bKayit, 15);
    bekle(b.kisiEkle("Ahmet") != null && b.kisiEkle("İnci") != null && b.kisi("inci") != null && b.kisi("İNCİ") != null && b.kisi("INCI") == null && b.kisi("AHMET") != null, "kişi ekleme ve Türkçe harf duyarsız arama");
    bekle(b.bilgiEkle("Ahmet", "çayı şekersiz içer") && !b.bilgiEkle("Ahmet", "Çayı şekersiz içer") && !b.bilgiEkle("Kimse", "x"), "bilgi ekleme, yineleneni ve tanınmayanı reddetme");
    for (int i = 0; i < 40; i++) b.bilgiEkle("Ahmet", "bilgi " + i);
    bekle(b.kisi("Ahmet").bilgiler.size() == 30 && b.kisi("Ahmet").bilgiler.get(29).equals("bilgi 39"), "kişi başına en çok 30 bilgi, eskiler düşer");
    bekle(b.sohbetEkle("İnci", simdi, "Okuldaki gösteriyi anlattı") && b.kisi("İnci").sohbetler.get(0).equals("31.12.2026: Okuldaki gösteriyi anlattı"), "sohbet özeti tarihiyle saklanır");
    bekle(b.mekanEkle("Mutfak") && b.mekanNotu("mutfak", "mama kabım burada") && b.notEkle("pazar günleri dedemler gelir") && b.mekanAdlari().size() == 1, "mekân ve aile notu");
    String oz = b.ozet("İnci", "Mutfak", 1500);
    bekle(oz.contains("Konuştuğun kişi: İnci") && oz.contains("Okuldaki gösteriyi anlattı") && oz.contains("Bulunduğun yer: Mutfak") && oz.contains("mama kabım") && oz.contains("dedemler")
        && oz.contains("Tanıdığın kişiler: Ahmet, İnci"), "model için bellek özeti");
    bekle(b.ozet(null, null, 1500).contains("tanıyamadın") && b.ozet("Ahmet", null, 200).length() <= 200, "tanınmayan kişi ve uzunluk sınırı");
    for (int i = 0; i < 20; i++) b.kisiEkle("Kişi " + i);
    bekle(b.kisiler().size() == 15 && b.kisiEkle("Bir Kişi Daha") == null, "en çok 15 kişi");
    Bellek b2 = new Bellek(bKayit, 15);
    bekle(b2.kisiler().size() == 15 && b2.kisi("Ahmet").bilgiler.size() == 30 && b2.kisi("İnci").sohbetler.size() == 1 && b2.mekanAdlari().get(0).equals("Mutfak") && b2.notlar().size() == 1, "bellek kalıcı");
    bekle(b2.kisiUnut("Ahmet") && b2.kisi("Ahmet") == null && !new Bellek(bKayit, 15).ozet("İnci", null, 3000).contains("şekersiz"), "unutulan kişinin bilgileri de silinir");
    bKayit.m = "K\nB\tYok\tx\nS\nbozuk\nK\tZeynep\tabc\nK\tDeniz\t5\nB\tDeniz\tresim yapmayı sever\n";
    Bellek b3 = new Bellek(bKayit, 15);
    bekle(b3.kisi("Deniz") != null && b3.kisi("Deniz").bilgiler.size() == 1, "bozuk bellek kaydı çökertmez");

    System.out.println("3. Sohbet: bellekle ilgili açık istekler (model gerekmez)");
    Cozucu cozucu = new Cozucu(new InputStreamReader(new FileInputStream(a[2] + "/komutlar.tsv"), StandardCharsets.UTF_8));
    Bellek bel = new Bellek(new Kayit(), 15);
    Sohbet s0 = new Sohbet(null, bel, cozucu, () -> "Pamuk");
    Sohbet.Cevap c = s0.sor("Benim adım Ahmet", null, null, simdi);
    bekle("Ahmet".equals(c.tanitilan) && bel.kisi("Ahmet") != null && c.soz.contains("Ahmet"), "tanışma: ses tanıtması istenir");
    bekle(s0.sor("ben kimim", "Ahmet", null, simdi).soz.equals("Sen Ahmet'sin.") && s0.sor("beni tanıdın mı", null, null, simdi).soz.contains("tanıyamadım"), "ben kimim");
    bekle(s0.sor("bunu hatırla çayı şekersiz içerim", "Ahmet", null, simdi).soz.equals("Tamam, aklımda.") && bel.kisi("Ahmet").bilgiler.contains("çayı şekersiz içerim"), "bunu hatırla");
    bekle(s0.sor("unutma ki yarın pazar", null, null, simdi).soz.equals("Tamam, aklımda.") && bel.notlar().contains("yarın pazar"), "tanınmayan kişinin notu genel nota gider");
    bekle(s0.sor("benim hakkımda ne biliyorsun", "Ahmet", null, simdi).soz.contains("şekersiz") && s0.sor("ahmet hakkında ne biliyorsun", null, null, simdi).soz.contains("şekersiz"), "kişi hakkında bildikleri");
    c = s0.sor("burası mutfak", "Ahmet", null, simdi);
    bekle("Mutfak".equals(c.mekanOgret) && bel.mekanAdlari().contains("Mutfak"), "mekân öğretme");
    bekle(s0.sor("burası çok güzel", "Ahmet", null, simdi).mekanOgret == null && bel.mekanAdlari().size() == 1, "\"burası çok güzel\" mekân adı sayılmaz");
    bekle(s0.sor("burası neresi", null, "Mutfak", simdi).soz.equals("Burası Mutfak.") && s0.sor("neredeyiz", null, null, simdi).soz.contains("tanıyamadım"), "burası neresi");
    s0.sor("ismim onur", null, null, simdi);
    bekle(s0.sor("kimleri tanıyorsun", null, null, simdi).soz.equals("Tanıdıklarım: Ahmet, Onur.") && s0.sor("ben kimim", "onur", null, simdi).soz.equals("Sen Onur'sun."), "tanıdıkları ve ünlü uyumu");
    c = s0.sor("ben ahmet", null, null, simdi);
    bekle("Ahmet".equals(c.tanitilan) && s0.sor("ben geldim", null, null, simdi).tanitilan == null && bel.kisi("geldim") == null, "\"ben Ahmet\" yalnız tanınan kişide geçer; \"ben geldim\" ad sayılmaz");
    c = s0.sor("beni unut", "Ahmet", null, simdi);
    bekle(c.soz.contains("ayarlar") && bel.kisi("Ahmet") != null && !bel.kisi("Ahmet").bilgiler.isEmpty() && s0.sor("beni hafızandan sil", "Ahmet", null, simdi).soz.contains("ayarlar")
        && bel.kisi("Ahmet") != null && s0.sor("beni unut", null, null, simdi).soz.contains("tanımıyorum"), "sesle 'beni unut' denince kişi silinmez, ayarlara yönlendirilir");
    bekle(s0.sor("mutfak mekanını unut", null, null, simdi).soz.contains("unuttum") && bel.mekanAdlari().isEmpty(), "mekân unutma");
    bekle(s0.sor("bugün hava nasıl", "Onur", null, simdi).soz.equals("Bunu henüz anlayamıyorum."), "model yokken dürüst cevap");

    System.out.println("4. Sohbet: yapay zekâ modeliyle (sahte model)");
    SahteModel sm = new SahteModel();
    Bellek bm = new Bellek(new Kayit(), 15);
    bm.kisiEkle("Ayşe");
    bm.bilgiEkle("Ayşe", "top oynamayı sever");
    bm.sohbetEkle("Ayşe", simdi - 86400000L, "Okuldaki resim yarışmasını anlattı");
    bm.mekanEkle("Salon");
    Sohbet s = new Sohbet(sm, bm, cozucu, () -> "Pamuk");
    sm.cevap = "CEVAP: Hav! Geliyorum Ayşe.\nKOMUT: Gel\nHATIRLA: kedilerden korkar";
    c = s.sor("Yanıma gelsene, kedilerden korkuyorum da", "Ayşe", "Salon", simdi);
    bekle(c.modelden && c.soz.equals("Hav! Geliyorum Ayşe.") && c.komutlar.size() == 1 && c.komutlar.get(0).ad.equals("Gel") && bm.kisi("Ayşe").bilgiler.contains("kedilerden korkar"), "söz, komut ve hatırlanacak bilgi ayrıştırılır");
    bekle(sm.sonSistem.contains("Pamuk adında") && sm.sonSistem.contains("Konuştuğun kişi: Ayşe") && sm.sonSistem.contains("top oynamayı sever") && sm.sonSistem.contains("resim yarışmasını")
        && sm.sonSistem.contains("Bulunduğun yer: Salon") && sm.sonKullanici.endsWith("Kişi: Yanıma gelsene, kedilerden korkuyorum da"), "modele ad, kişi bilgisi, önceki sohbet ve yer verilir");
    sm.cevap = "Tabii, seninle top oynarım!";
    c = s.sor("Benimle oynar mısın", "Ayşe", "Salon", simdi);
    bekle(c.soz.equals("Tabii, seninle top oynarım!") && c.komutlar.isEmpty() && sm.sonKullanici.contains("Sen: Hav! Geliyorum Ayşe."), "etiketsiz cevap da kabul edilir; önceki konuşma modele verilir");
    sm.cevap = "- **CEVAP:** \"Tamam!\"\n* KOMUT: uzaya uç\n* komut: havla\nKOMUT: selam ver\nKOMUT: dans et\nKOMUT: ulu\nHATIRLA: yok";
    c = s.sor("bir şeyler yap", "Ayşe", null, simdi);
    bekle(c.soz.replace("*", "").trim().equals("Tamam!") || c.soz.contains("Tamam!"), "süslü biçim hoş görülür: " + c.soz);
    bekle(c.komutlar.size() == 3 && c.komutlar.get(0).ad.equals("Havla") && c.komutlar.get(1).ad.equals("Selam ver") && !bm.kisi("Ayşe").bilgiler.contains("yok"), "tabloda olmayan komut atılır, en çok 3 komut, \"yok\" hatırlanmaz");
    StringBuilder uzun = new StringBuilder("CEVAP: ");
    for (int i = 0; i < 60; i++) uzun.append("Bu çok uzun bir cümle. ");
    sm.cevap = uzun.toString();
    c = s.sor("anlat", "Ayşe", null, simdi);
    bekle(c.soz.length() <= 300 && c.soz.endsWith("."), "çok uzun cevap cümle sonunda kesilir (" + c.soz.length() + ")");
    sm.cevap = "";
    bekle(s.sor("şşş", "Ayşe", null, simdi).soz.equals("Hav!"), "boş cevapta yedek söz");
    sm.cevap = "CEVAP: Gizli bilgi\nHATIRLA: şifresi 1234";
    int onceki = bm.kisiler().size();
    s.sor("merhaba", null, null, simdi);
    bekle(bm.notlar().isEmpty() && bm.kisiler().size() == onceki, "tanınmayan kişiden bilgi saklanmaz");
    sm.hataVer = true;
    bekle(s.sor("ne düşünüyorsun", "Ayşe", null, simdi).soz.contains("düşünemiyorum"), "model çalışmazsa takılmaz");
    sm.hataVer = false;
    sm.cevap = "Ayşe köpekle top oynamak istedi ve kedilerden korktuğunu söyledi.";
    int g = s.gecmisUzunlugu();
    s.kapat("Ayşe", simdi);
    List<String> so = bm.kisi("Ayşe").sohbetler;
    bekle(g > 0 && s.gecmisUzunlugu() == 0 && so.size() == 2 && so.get(1).equals("31.12.2026: Ayşe köpekle top oynamak istedi ve kedilerden korktuğunu söyledi."), "sohbet bitince özeti kişinin belleğine yazılır");
    sm.cevap = "CEVAP: Dün resim yarışmasını anlatmıştın!";
    s.sor("dün ne konuşmuştuk", "Ayşe", null, simdi + 86400000L);
    bekle(sm.sonSistem.contains("kedilerden korktuğunu söyledi") && !sm.sonKullanici.contains("Sen: "), "ertesi gün önceki sohbetin özeti modele verilir, eski konuşma satırları verilmez");
    Sohbet s2 = new Sohbet(null, bm, cozucu, () -> "");
    s2.kapat("Ayşe", simdi);
    bekle(bm.kisi("Ayşe").sohbetler.size() == 2, "konuşma olmadıysa özet yazılmaz");

    System.out.println("5. Rastgele girdi dayanıklılığı");
    String[] parca = {"ben", "benim adım", "burası", "unut", "bunu hatırla", "hakkında ne biliyorsun", "CEVAP:", "KOMUT:", "HATIRLA:", "\n", "\t", " ", "gel", "dur", "ahmet", "çok", "", "'", "\"", "ışık", "İ", "…"};
    boolean temiz = true;
    for (int i = 0; i < 20000 && temiz; i++) {
      StringBuilder x = new StringBuilder();
      for (int k = r.nextInt(8); k > 0; k--) x.append(parca[r.nextInt(parca.length)]).append(r.nextBoolean() ? " " : "");
      sm.cevap = x.toString();
      try {
        Sohbet.Cevap y = s.sor(x.toString(), r.nextBoolean() ? "Ayşe" : null, r.nextBoolean() ? "Salon" : null, simdi);
        if (y == null || y.soz == null || y.soz.isEmpty() || y.soz.length() > 400 || y.komutlar.size() > 3) temiz = false;
        if (i % 50 == 0) s.kapat("Ayşe", simdi);
      } catch (RuntimeException e) {
        temiz = false;
        System.out.println("  beklenmeyen: " + e + " girdi: [" + x + "]");
      }
    }
    bekle(temiz && bm.kisiler().size() <= 15 && bm.kisi("Ayşe") == null || temiz && bm.kisi("Ayşe").bilgiler.size() <= 30, "20.000 rastgele cümle ve model çıktısı çökertmedi");

    // --- model hazır değilken, düşünme haberi ve sözcük sınırı ---
    SahteModel sh = new SahteModel();
    Sohbet sd = new Sohbet(sh, new Bellek(new Kayit(), 15), cozucu, () -> "Pamuk");
    final int[] haber = {0};
    sd.dusunmeBasladi = () -> haber[0]++;
    sh.hazir = false;
    Sohbet.Cevap yok = sd.sor("bugün hava nasıl olacak sence", null, null, simdi);
    bekle(!yok.modelden && sh.cagri == 0 && haber[0] == 0 && yok.soz.equals("Bunu henüz anlayamıyorum."), "model yüklü değilken sohbet modelsiz gibi davranır, model çağrılmaz");
    sh.hazir = true;
    sd.enCokSozcuk = 35;
    Sohbet.Cevap var = sd.sor("bugün hava nasıl olacak sence", null, null, simdi);
    bekle(var.modelden && sh.cagri == 1 && haber[0] == 1 && sh.sonEnCok == 35 && var.soz.equals("Hav!"), "model hazır olunca çağrılır; önce düşünme haberi verilir, sözcük sınırı ayardan gelir");
    sd.sor("benim adım Ayşe", null, null, simdi);
    bekle(sh.cagri == 1 && haber[0] == 1, "bellek istekleri modele gitmez, düşünme haberi de verilmez");

    // --- soru biçimindeki sözler tanıtma sayılmaz ---
    Bellek bq = new Bellek(new Kayit(), 15);
    SahteModel sq = new SahteModel();
    sq.cevap = "CEVAP: Senin adın Ayşe.";
    Sohbet sqs = new Sohbet(sq, bq, cozucu, () -> "Pamuk");
    sqs.sor("benim adım Ayşe", null, null, simdi);
    Sohbet.Cevap q1 = sqs.sor("Benim adım neydi?", "Ayşe", null, simdi), q2 = sqs.sor("burası neresi acaba", "Ayşe", null, simdi), q3 = sqs.sor("ben kimdim", "Ayşe", null, simdi);
    bekle(q1.tanitilan == null && q1.modelden && q2.mekanOgret == null && q3.tanitilan == null && bq.kisiler().size() == 1 && bq.mekanAdlari().isEmpty(),
        "'benim adım neydi' ve 'burası neresi acaba' soru sayılır: yeni kişi ya da yer kaydedilmez, modele sorulur");
    bekle(sqs.sor("benim adım Mehmet Ali", null, null, simdi).tanitilan != null && bq.kisiler().size() == 2, "gerçek tanıtma çalışmayı sürdürür");

    // --- modelin kendiliğinden önerdiği komutlar ve hatırlama satırları süzülür ---
    Bellek bz = new Bellek(new Kayit(), 15);
    SahteModel sz = new SahteModel();
    Sohbet sy = new Sohbet(sz, bz, cozucu, () -> "Pamuk");
    sy.sor("benim adım Zeynep", null, null, simdi);
    sz.cevap = "CEVAP: Yağmurda evde oynarız!\nKOMUT: Gel\nHATIRLA: Zeynep yağmuru merak ediyor";
    Sohbet.Cevap z1 = sy.sor("sence yağmur yağarsa ne yapalım", "Zeynep", null, simdi);
    bekle(z1.komutlar.isEmpty() && bz.kisi("Zeynep").bilgiler.isEmpty(), "kişi istemeden model 'gel' derse robot yürümez; soru soran kişi için bilgi kaydedilmez");
    sz.cevap = "CEVAP: Geliyorum!\nKOMUT: Gel";
    bekle(sy.sor("biraz yaklaşsana bana üşüdüm", "Zeynep", null, simdi).komutlar.size() == 1, "kişinin cümlesinde istek varsa aynı komut uygulanır");
    sz.cevap = "CEVAP: Çok sevindim!\nKOMUT: Sevin\nHATIRLA: resim yapmayı sever";
    Sohbet.Cevap z2 = sy.sor("bugün okulda güzel bir resim yaptım", "Zeynep", null, simdi);
    bekle(z2.komutlar.size() == 1 && z2.komutlar.get(0).ad.equals("Sevin") && bz.kisi("Zeynep").bilgiler.size() == 1, "zararsız hareket (sevin) doğrudan uygulanır; kişinin kendi verdiği bilgi kaydedilir");
    sz.cevap = "CEVAP: Biliyorum!\nHATIRLA: Zeynep resim yapmayı çok seviyor.";
    sy.sor("resim yapmak çok hoşuma gidiyor", "Zeynep", null, simdi);
    bekle(bz.kisi("Zeynep").bilgiler.size() == 1, "aynı bilgi başka sözlerle ikinci kez kaydedilmez");
    sz.cevap = "CEVAP: Tamam.\nKOMUT: İleri git\nKOMUT: Uyu\nKOMUT: Fotoğraf çek\nKOMUT: Dans et";
    bekle(sy.sor("bugün çok yoruldum", "Zeynep", null, simdi).komutlar.isEmpty(), "yürütme, uyuma, fotoğraf ve dans komutları istek olmadan uygulanmaz");

    // --- eşik değiştirme ve iki izin benzerliği (ayarlardaki titizlik, tanıtmada tutarlılık denetimi) ---
    Random re = new Random(11);
    float[] ali = rastgele(re, 192), veli = rastgele(re, 192);
    IzDeposu ie = new IzDeposu(new Kayit(), 0.65, 0.35, 0.10, 15);
    ie.ogret("Ali", ali);
    ie.ogret("Veli", veli);
    float[] aliBenzeri = ornek(re, ali, 0.9);  // benzerliği 0,7 dolayında
    double bnz = IzDeposu.benzerlik(ali, aliBenzeri);
    bekle(bnz > 0.55 && bnz < 0.9 && Math.abs(IzDeposu.benzerlik(ali, ali) - 1) < 1e-6 && IzDeposu.benzerlik(ali, veli) < 0.3, "iki izin benzerliği (" + String.format("%.2f", bnz) + ")");
    bekle(IzDeposu.benzerlik(ali, new float[10]) == -1 && IzDeposu.benzerlik(null, ali) == -1 && IzDeposu.benzerlik(ali, new float[192]) == -1, "geçersiz izde benzerlik -1");
    IzDeposu.Eslesme e1 = ie.tani(aliBenzeri);
    ie.esikAta(bnz + 0.05, 0.35, 0.10);
    IzDeposu.Eslesme e2 = ie.tani(aliBenzeri);
    ie.esikAta(bnz + 0.05, bnz + 0.02, 0.10);
    bekle(e1 != null && e1.emin && e2 != null && !e2.emin && e2.etiket.equals("Ali") && ie.tani(aliBenzeri) == null, "eşik yükseltilince aynı ses önce emin değil, sonra tanınmaz olur");

    System.out.println("6. Cevabın üretilirken cümle cümle verilmesi (akış)");
    SahteModel sa = new SahteModel();
    Sohbet ak = new Sohbet(sa, new Bellek(new Kayit(), 15), cozucu, () -> "Pamuk");
    final List<String> duyulan = new ArrayList<>();
    final int[] akisSirasindaCagri = {0};
    Sohbet.CumleDinleyici dinle = cumle -> {
      duyulan.add(cumle);
      akisSirasindaCagri[0] = sa.cagri;
    };
    sa.akisParca = 1;
    sa.cevap = "CEVAP: Merhaba Ayşe, nasılsın bugün? Ben çok iyiyim. Hadi oynayalım!\nKOMUT: Sevin";
    Sohbet.Cevap a1 = ak.sor("bugün neler yaptın anlat bakalım", null, null, simdi, dinle);
    bekle(duyulan.equals(java.util.Arrays.asList("Merhaba Ayşe, nasılsın bugün?", "Ben çok iyiyim.", "Hadi oynayalım!")) && a1.kalan.isEmpty()
        && a1.soz.equals("Merhaba Ayşe, nasılsın bugün? Ben çok iyiyim. Hadi oynayalım!") && a1.komutlar.size() == 1, "satır bitince üç cümle de sırayla verilir, geriye söz kalmaz; komut yine ayıklanır");
    duyulan.clear();
    sa.cevap = "CEVAP: Birinci cümle burada biter. İkinci cümle de burada.";
    Sohbet.Cevap a2 = ak.sor("bana iki cümle söyle bakalım", null, null, simdi, dinle);
    bekle(duyulan.equals(java.util.Arrays.asList("Birinci cümle burada biter.")) && a2.kalan.equals("İkinci cümle de burada."), "son cümle üretim bitmeden kesinleşmez: akışta verilmez, kalan olarak döner");
    duyulan.clear();
    sa.cevap = "CEVAP: Pi sayısı 3.14 eder. Yani üçten biraz büyüktür.\nHATIRLA: yok";
    ak.sor("pi sayısı kaçtır söyler misin", null, null, simdi, dinle);
    bekle(duyulan.size() == 2 && duyulan.get(0).equals("Pi sayısı 3.14 eder."), "ondalık sayının noktası cümle sonu sayılmaz (parça tam noktada bitse de)");
    duyulan.clear();
    sa.cevap = "Etiketsiz ama düzgün bir cevap bu. İkinci cümlesi de var.";
    Sohbet.Cevap a3 = ak.sor("etiketsiz cevap ver bakalım", null, null, simdi, dinle);
    bekle(duyulan.isEmpty() && a3.kalan.equals(a3.soz) && a3.soz.startsWith("Etiketsiz"), "etiketsiz cevap akışta söylenmez; üretim bitince tamamı kalan olarak döner");
    sa.cevap = "CEVAP: \"Tırnaklı söz burada biter.\" Sonra \"bir tane\" daha gelir.\n";
    Sohbet.Cevap a4 = ak.sor("tırnaklı bir şey söyle bakalım", null, null, simdi, dinle);
    bekle(duyulan.equals(java.util.Arrays.asList("Tırnaklı söz burada biter.")) && a4.kalan.equals("Sonra bir tane daha gelir.") && !a4.soz.contains("\""), "tırnaklar akışta da son sözde de aynı biçimde atılır");
    duyulan.clear();
    sa.akisParca = 0;
    Sohbet.Cevap a5 = ak.sor("akışsız model nasıl davranır", null, null, simdi, dinle);
    bekle(duyulan.isEmpty() && a5.kalan.equals(a5.soz), "akış vermeyen modelde hiçbir cümle önden verilmez, kalan sözün tamamıdır");
    Sohbet.Cevap a6 = ak.sor("dinleyicisiz soru da çalışır mı", null, null, simdi);
    bekle(a6.kalan.equals(a6.soz), "dinleyici verilmezse kalan sözün tamamıdır");
    sa.akisParca = 3;
    sa.cevap = "CEVAP: İlk cümle sağ salim çıktı. İkincisi yarıda kalacak çünkü üretim kesiliyor.";
    sa.akistaHata = 39;  // ikinci cümlenin ilk harflerinden sonra kesilir: birincisi o ana kadar verilmiş olmalı
    Sohbet.Cevap a7 = ak.sor("yarıda kesilen cevap ne olur", null, null, simdi, dinle);
    bekle(duyulan.equals(java.util.Arrays.asList("İlk cümle sağ salim çıktı.")) && a7.soz.isEmpty() && a7.kalan.isEmpty(), "başı söylenmiş cevap yarıda kesilirse üstüne özür eklenmez");
    duyulan.clear();
    sa.akistaHata = 5;
    Sohbet.Cevap a8 = ak.sor("hiç söylenmeden kesilen cevap ne olur", null, null, simdi, dinle);
    bekle(duyulan.isEmpty() && a8.soz.startsWith("Şu an düşünemiyorum") && a8.kalan.equals(a8.soz), "hiçbir şey söylenmeden kesilirse özür söylenir");
    sa.akistaHata = -1;
    // Rastgele cevaplar, rastgele parça boyları: akışta verilenler + kalan, her zaman son sözün cümlelerine eşit olmalı (eksik ya da çift söz yok).
    String[] soz = {"Merhaba", "bugün", "hava", "çok", "güzel", "3.5", "kilo", "evet", "hayır", "Ayşe", "top", "oynayalım", "mı", "bence", "harika", "bir", "fikir", "olur", "a", "şey"};
    String[] im = {".", "!", "?", "…", ",", ";", "", "", "", ""};
    Random rs = new Random(11);
    int uyusmayan = 0, ondenVerilen = 0;
    for (int deneme = 0; deneme < 400; deneme++) {
      StringBuilder mt = new StringBuilder(rs.nextInt(6) == 0 ? "- cevap: " : "CEVAP: ");
      int uz = 1 + rs.nextInt(deneme % 7 == 0 ? 90 : 25);
      for (int i = 0; i < uz; i++) mt.append(soz[rs.nextInt(soz.length)]).append(im[rs.nextInt(im.length)]).append(rs.nextInt(12) == 0 ? "\"" : "").append(" ");
      if (rs.nextBoolean()) mt.append("\nKOMUT: Havla");
      if (rs.nextInt(5) == 0) mt.append("\nCEVAP: ikinci bir cevap satırı daha.");
      sa.cevap = mt.toString();
      sa.akisParca = rs.nextBoolean() ? -9 : 1 + rs.nextInt(4);
      duyulan.clear();
      Sohbet.Cevap rc = ak.sor("rastgele akış denemesi " + deneme, null, null, simdi, dinle);
      List<String> hepsi = new ArrayList<>(duyulan);
      if (!rc.kalan.isEmpty()) hepsi.add(rc.kalan);
      if (!String.join(" ", hepsi).replaceAll("\\s+", " ").equals(rc.soz.replaceAll("\\s+", " ")) || rc.soz.length() > 300) {
        if (uyusmayan++ == 0) System.out.println("    uyuşmayan: [" + sa.cevap.replace("\n", "\\n") + "] akış=" + duyulan + " kalan=[" + rc.kalan + "] söz=[" + rc.soz + "]");
      }
      ondenVerilen += duyulan.size();
    }
    bekle(uyusmayan == 0 && ondenVerilen > 400, "400 rastgele cevapta akışta verilenler + kalan = son sözün cümleleri (" + ondenVerilen + " cümle önden verildi, " + uyusmayan + " uyuşmazlık)");
    sa.akisParca = 0;
    bekle(sa.sonKullanici.startsWith("Kişi: ") && sa.sonKullanici.contains("\nSen: "), "geçmiş modele sırasıyla iletilir");

    System.out.println("7. Görme: kameradan kare alınıp modele gösterilir");
    String[] gormeSorulari = {"Ne görüyorsun?", "Neler görüyorsun şu an?", "Önünde ne var?", "Karşında kim var?", "Masada ne duruyor?", "Elimde ne var?", "Elimdeki ne?", "Şuna bak!",
        "Buna bir bak bakalım", "Bu ne?", "Şu nedir acaba?", "Bunun adı ne?", "Burada ne yazıyor?", "Şu yazıyı oku", "Bunu oku lütfen", "Bu hangi renk?", "Bunun rengi ne?", "Beni görüyor musun?",
        "Görebiliyor musun?", "Gördüğünü anlat", "Gördüklerini söyle bakalım", "Etrafını anlat", "Odayı tarif et", "Kaç parmak gösteriyorum?", "Kaç kişi var burada?", "Bunu tanıyor musun?",
        "Kameranda ne görünüyor?", "Ne var orada?", "Bu kim?", "Bu ne işe yarar?", "Hey Pamuk, önünde ne var bakalım?"};
    String[] gormeDegil = {"Ne var ne yok?", "Bu ne demek?", "Bu ne biçim iş böyle", "Bugün hava nasıl?", "Bana bir masal anlat", "Saat kaç?", "Beni tanıyor musun?", "Burası neresi?",
        "Ben kimim?", "Seni çok seviyorum", "Bu akşam ne yiyelim sence?", "Türkiye'nin başkenti neresi?", "Ne zaman geleceksin?", "Kitap okumayı sever misin?", "Bu kadar yeter mi?"};
    int gKacan = 0, gYanlis = 0, komutSanilan = 0;
    for (String q : gormeSorulari) {
      if (!Sohbet.gormeSorusu(kopek.komut.Ogrenme.temiz(q))) {
        gKacan++;
        System.out.println("    görme sorusu sayılmadı: " + q);
      }
      Cozucu.Sonuc rq = cozucu.coz(q);
      if (rq.otomatik() && !rq.komutlar.isEmpty()) {
        komutSanilan++;
        System.out.println("    komut sanıldı: " + q + " → " + rq.komutlar.get(0).ad);
      }
    }
    for (String q : gormeDegil) {
      if (Sohbet.gormeSorusu(kopek.komut.Ogrenme.temiz(q))) {
        gYanlis++;
        System.out.println("    yanlışlıkla görme sorusu sayıldı: " + q);
      }
    }
    bekle(gKacan == 0 && gYanlis == 0, gormeSorulari.length + " görme sorusunun hepsi tanınır, " + gormeDegil.length + " başka cümle görme sorusu sayılmaz (" + gKacan + " kaçan, " + gYanlis + " yanlış)");
    bekle(komutSanilan == 0, "görme soruları hazır komut sanılmaz (" + komutSanilan + ")");
    for (String q : new String[] {"Etrafa bak", "Yukarı bak", "Sağa bak", "Fotoğraf çek"}) {
      Cozucu.Sonuc rq = cozucu.coz(q);
      if (!rq.otomatik() || rq.komutlar.isEmpty()) komutSanilan++;
    }
    bekle(komutSanilan == 0, "bakma ve fotoğraf komutları hâlâ hazır komut olarak çalışır");

    SahteModel sg = new SahteModel();
    Kayit gKayit = new Kayit();
    Bellek bg = new Bellek(gKayit, 15);
    bg.kisiEkle("Ayşe");
    Sohbet sv = new Sohbet(sg, bg, cozucu, () -> "Pamuk");
    final int[] gHaber = {0}, kareSayisi = {0};
    sv.dusunmeBasladi = () -> gHaber[0]++;
    final byte[] kare = {(byte) 0xFF, (byte) 0xD8, 1, 2, 3};
    Sohbet.Cevap g0 = sv.sor("Önünde ne var?", "Ayşe", null, simdi);
    bekle(g0.soz.contains("görme dosyam yüklü değil") && sg.cagri == 0 && sg.gorselCagri == 0 && gHaber[0] == 0, "model göremiyorsa görme sorusuna bunu söyler; metin modeline sorup uydurmaz");
    sg.gorselCevap = "Masanın üstünde kırmızı bir top var. Yanında da bir kitap duruyor.";
    Sohbet.Cevap g1 = sv.sor("Önünde ne var?", "Ayşe", null, simdi);
    bekle(g1.soz.contains("görüntü alamıyorum") && sg.gorselCagri == 0, "kamera bağlı değilken: görüntü alamıyorum der, modele gitmez");
    sv.kamera = () -> {
      throw new IOException("göz kartı yok");
    };
    bekle(sv.sor("Bu ne?", "Ayşe", null, simdi).soz.contains("görüntü alamıyorum") && sg.gorselCagri == 0, "kamera hata verirse: görüntü alamıyorum der");
    sv.kamera = () -> {
      kareSayisi[0]++;
      return kare;
    };
    Sohbet.Cevap g2 = sv.sor("Önünde ne var?", "Ayşe", null, simdi);
    bekle(g2.soz.equals(sg.gorselCevap) && g2.modelden && g2.kalan.equals(g2.soz) && sg.gorselCagri == 1 && sg.cagri == 0 && kareSayisi[0] == 1 && gHaber[0] == 1 && sg.sonGoruntu == kare
        && sg.sonGorselSoru.equals("Önünde ne var?"), "görme sorusu: bir kare alınır, soruyla birlikte modele gösterilir, cevabı söylenir");
    bekle(sg.sonGorselSistem.contains("Pamuk adında") && sg.sonGorselSistem.contains("kameranla") && sg.sonGorselSistem.contains("Konuştuğun kişi: Ayşe") && sg.sonGorselSistem.contains("uydurma"),
        "görüntülü soruda modele robotun adı, konuşulan kişi ve uydurmama uyarısı verilir");
    final List<String> gDuyulan = new ArrayList<>();
    sg.akisParca = 2;
    Sohbet.Cevap g3 = sv.sor("Elimde ne var?", "Ayşe", null, simdi, gDuyulan::add);
    bekle(gDuyulan.equals(java.util.Arrays.asList("Bir bakayım.", "Masanın üstünde kırmızı bir top var.")) && g3.kalan.equals("Yanında da bir kitap duruyor.") && g3.soz.equals(sg.gorselCevap),
        "dinleyiciyle: önce bakıyorum der, cevabın ilk cümlesi yazılırken söylenir, sonuncusu kalan olarak döner");
    sg.akisParca = 0;
    sg.cevap = "CEVAP: Top oynamayı çok severim!";
    sv.sor("Peki sen onunla oynar mısın?", "Ayşe", null, simdi);
    bekle(sg.sonKullanici.contains("Kişi: Elimde ne var?") && sg.sonKullanici.contains("Sen: Masanın üstünde kırmızı bir top var."), "görüntülü soru ve cevabı sohbet geçmişine girer (ardından gelen soru bağlamı bilir)");
    sg.gorselCevap = "CEVAP: Bir kedi görüyorum.\nKOMUT: Gel";
    Sohbet.Cevap g4 = sv.sor("Şuna bak!", "Ayşe", null, simdi);
    bekle(g4.soz.equals("Bir kedi görüyorum.") && g4.komutlar.isEmpty(), "görüntülü cevapta etiket yazılsa da söz ayıklanır; komut uygulanmaz");
    sg.hataVer = true;
    gDuyulan.clear();
    Sohbet.Cevap g5 = sv.sor("Bu ne?", "Ayşe", null, simdi, gDuyulan::add);
    bekle(gDuyulan.equals(java.util.Arrays.asList("Bir bakayım.")) && g5.soz.startsWith("Baktım ama") && g5.kalan.equals(g5.soz), "görme sırasında hata olursa: baktım ama çıkaramadım der");
    sg.hataVer = false;

    // --- yerleri görerek öğrenme ve tanıma ---
    sg.gorselCevap = "Beyaz dolaplar, ortada ahşap bir masa ve gri fayans zemin var.";
    int oncekiGorsel = sg.gorselCagri;
    Sohbet.Cevap y1 = sv.sor("burası mutfak", "Ayşe", null, simdi);
    bekle(y1.soz.equals("Burayı Mutfak olarak öğrendim. Tamam, burayı görünce tanıyacağım.") && "Mutfak".equals(y1.mekanOgret) && sg.gorselCagri == oncekiGorsel + 1
        && sg.gorselCevap.equals(bg.mekanGorunusleri().get("Mutfak")), "yer öğretilince robot etrafa bakar ve görünüşünü de saklar");
    sg.gorselCevap = "Mavi bir koltuk, büyük bir televizyon ve yerde desenli halı var.";
    gDuyulan.clear();
    Sohbet.Cevap y2 = sv.sor("burası salon", "Ayşe", null, simdi, gDuyulan::add);
    bekle(gDuyulan.equals(java.util.Arrays.asList("Burayı Salon olarak öğreniyorum, etrafıma bakıyorum.")) && y2.kalan.equals("Tamam, burayı görünce tanıyacağım.") && bg.mekanGorunusleri().size() == 2,
        "dinleyiciyle: bakmadan önce haber verir, bakınca onaylar");
    Bellek bgYeniden = new Bellek(gKayit, 15);
    bekle(bgYeniden.mekanGorunusleri().equals(bg.mekanGorunusleri()) && bgYeniden.mekanGorunusleri().get("Salon").startsWith("Mavi bir koltuk"), "yerlerin görünüşü kalıcıdır (yeniden açılınca durur)");
    sg.gorselCevap = "Mutfak";
    Sohbet.Cevap y3 = sv.sor("Burası neresi?", "Ayşe", null, simdi);
    bekle(y3.soz.equals("Burası Mutfak gibi görünüyor.") && sg.sonGorselSoru.contains("1. Mutfak: Beyaz dolaplar") && sg.sonGorselSoru.contains("2. Salon: Mavi bir koltuk") && sg.sonGoruntu == kare,
        "burası neresi: o anki kare, bilinen yerlerin tarifleriyle modele sorulur");
    sg.cevap = "CEVAP: Burada yemek yenir!";
    sv.sor("Burada ne yapılır sence?", "Ayşe", null, simdi);
    bekle(sg.sonSistem.contains("Bulunduğun yer: Mutfak"), "tanınan yer, sonraki sohbette modele bildirilir");
    sg.gorselCevap = "bilmiyorum";
    bekle(sv.sor("neredeyiz", "Ayşe", null, simdi).soz.startsWith("Burayı tanıyamadım"), "model hiçbirine benzetemezse: tanıyamadım der");
    sg.gorselCevap = "Burası bir banyo olabilir.";
    bekle(sv.sor("neredeyiz", "Ayşe", null, simdi).soz.startsWith("Burayı tanıyamadım"), "model bilinmeyen bir yer adı yazarsa: tanıyamadım der (uydurulan ad söylenmez)");
    sg.gorselCevap = "Dar bir oda, tek kişilik yatak var.";
    sv.sor("burası oda", "Ayşe", null, simdi);
    sg.gorselCevap = "Geniş bir yatak ve büyük bir gardırop var.";
    sv.sor("burası yatak odası", "Ayşe", null, simdi);
    sg.gorselCevap = "Yatak odası.";
    String uzunAd = sv.sor("hangi odadayız", "Ayşe", null, simdi).soz;
    bekle(uzunAd.equals("Burası Yatak Odası gibi görünüyor."), "adı başka bir adın içinde geçen yerlerde uzun olan seçilir (" + uzunAd + " · bilinenler " + bg.mekanAdlari() + ")");
    bekle(bg.mekanGorunusleri().containsKey("Yatak Odası") && sv.sor("yatak odası mekanını unut", "Ayşe", null, simdi).soz.contains("unuttum") && !bg.mekanGorunusleri().containsKey("Yatak Odası") && bg.mekanGorunusleri().size() == 3,
        "unutulan yerin görünüşü de silinir");
    Sohbet svBos = new Sohbet(sg, new Bellek(new Kayit(), 15), cozucu, () -> "Pamuk");
    svBos.kamera = sv.kamera;
    oncekiGorsel = sg.gorselCagri;
    bekle(svBos.sor("burası neresi", null, null, simdi).soz.startsWith("Burayı tanıyamadım") && sg.gorselCagri == oncekiGorsel, "görünüşü bilinen yer yokken kameraya ve modele boşuna gidilmez");
    sg.gorselCevap = null;
    Sohbet.Cevap y4 = sv.sor("burası balkon", "Ayşe", null, simdi);
    bekle(y4.soz.equals("Burayı Balkon olarak öğrendim.") && !bg.mekanGorunusleri().containsKey("Balkon") && bg.mekanAdlari().contains("Balkon"), "model göremiyorsa yerin yalnız adı öğrenilir (eskisi gibi)");

    System.out.println("\n" + adet + " denetimden " + hata + " hata");
    System.exit(hata == 0 ? 0 : 1);
  }
}
