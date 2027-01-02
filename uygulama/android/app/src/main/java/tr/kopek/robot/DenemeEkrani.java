package tr.kopek.robot;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;
import kopek.ag.Govde;
import kopek.komut.DonanimDenemesi;
import kopek.komut.DonanimDenemesi.Durum;

/**
 * Donanım denemesi ekranı: robotun parçalarını sırayla çalıştırır. Kendi ölçebildiğini kendisi değerlendirir; gözle ya da
 * kulakla anlaşılacak adımlarda "Evet / Hayır" diye sorar. Kalan adımda montaj kılavuzunda bakılacak kabloları gösterir.
 */
public final class DenemeEkrani extends Activity {
  private final Handler ana = new Handler(Looper.getMainLooper());
  private final List<DonanimDenemesi.Adim> adimlar = DonanimDenemesi.adimlar();
  private final List<Durum> sonuclar = new ArrayList<>();
  private final List<String> aciklamalar = new ArrayList<>();
  private final List<TextView> satirlar = new ArrayList<>();
  private DonanimDenemesi deneme;
  private int sira = 0;
  private boolean calisiyor = false, kapandi = false;
  private TextView ozet, baslik, once, sonuc, yardim;
  private Button baslat, evet, hayir, atla, sonraki;

  private int dp(int v) {
    return Math.round(v * getResources().getDisplayMetrics().density);
  }

  private TextView yazi(String m, int boyut, boolean kalin) {
    TextView t = new TextView(this);
    t.setText(m);
    t.setTextSize(boyut);
    if (kalin) t.setTypeface(null, Typeface.BOLD);
    t.setPadding(0, dp(4), 0, dp(4));
    return t;
  }

  private Button dugme(String m, View.OnClickListener t) {
    Button b = new Button(this);
    b.setText(m);
    b.setAllCaps(false);
    b.setOnClickListener(t);
    return b;
  }

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    setTitle("Donanım denemesi");
    LinearLayout kok = new LinearLayout(this);
    kok.setOrientation(LinearLayout.VERTICAL);
    int p = dp(14);
    kok.setPadding(p, p, p, p);
    ScrollView kaydir = new ScrollView(this);
    kaydir.addView(kok);
    setContentView(kaydir);

    final RobotHizmeti h = RobotHizmeti.ornek;
    final Govde g = h == null ? null : h.govde;
    if (g == null) {
      kok.addView(yazi("Robot bağlı değil. Önce ana ekranda robotun bağlandığını görün, sonra bu ekranı yeniden açın.", 16, false));
      return;
    }
    deneme = new DonanimDenemesi(g, () -> h.goz);
    for (int i = 0; i < adimlar.size(); i++) {
      sonuclar.add(null);
      aciklamalar.add("");
    }

    kok.addView(yazi("Robotun parçaları sırayla denenir. Tekerlek adımlarından önce robotu tekerlekleri boşta kalacak biçimde kaldırın. "
        + "Her adımda Başlat'a basın; sorulursa gördüğünüzü işaretleyin.", 15, false));
    ozet = yazi("", 15, true);
    kok.addView(ozet);

    LinearLayout kart = new LinearLayout(this);
    kart.setOrientation(LinearLayout.VERTICAL);
    kart.setBackgroundColor(Color.rgb(238, 242, 247));
    kart.setPadding(p, p, p, p);
    baslik = yazi("", 19, true);
    once = yazi("", 15, false);
    sonuc = yazi("", 16, true);
    yardim = yazi("", 15, false);
    kart.addView(baslik);
    kart.addView(once);
    kart.addView(sonuc);
    kart.addView(yardim);
    LinearLayout d1 = new LinearLayout(this);
    baslat = dugme("Başlat", v -> calistir());
    atla = dugme("Atla", v -> isaretle(Durum.ATLANDI, "Atlandı."));
    d1.addView(baslat);
    d1.addView(atla);
    LinearLayout d2 = new LinearLayout(this);
    evet = dugme("Evet", v -> isaretle(Durum.GECTI, "Geçti."));
    hayir = dugme("Hayır", v -> isaretle(Durum.KALDI, "Kaldı."));
    sonraki = dugme("Sonraki adım", v -> git(sira + 1));
    d2.addView(evet);
    d2.addView(hayir);
    d2.addView(sonraki);
    kart.addView(d1);
    kart.addView(d2);
    kok.addView(kart);

    kok.addView(yazi("Adımlar (birine dokunarak o adıma gidebilirsiniz)", 16, true));
    for (int i = 0; i < adimlar.size(); i++) {
      final int no = i;
      TextView t = yazi("", 15, false);
      t.setPadding(0, dp(7), 0, dp(7));
      t.setOnClickListener(v -> git(no));
      satirlar.add(t);
      kok.addView(t);
    }
    git(0);
  }

  @Override
  protected void onDestroy() {
    kapandi = true;
    super.onDestroy();
  }

  private static String im(Durum d) {
    return d == null ? "○" : d == Durum.GECTI ? "✓" : d == Durum.KALDI ? "✗" : "–";
  }

  private void ciz() {
    ozet.setText(DonanimDenemesi.ozet(sonuclar));
    for (int i = 0; i < satirlar.size(); i++) {
      Durum d = sonuclar.get(i);
      TextView t = satirlar.get(i);
      String ek = d == null || d == Durum.GECTI || aciklamalar.get(i).isEmpty() ? "" : "\n      " + aciklamalar.get(i);
      if (d == Durum.KALDI) ek += "\n      Bakılacaklar: " + adimlar.get(i).kalirsa;
      t.setText(im(d) + "  " + (i + 1) + ". " + adimlar.get(i).baslik + ek);
      t.setTextColor(d == Durum.KALDI ? Color.rgb(176, 32, 32) : d == Durum.GECTI ? Color.rgb(24, 110, 60) : Color.DKGRAY);
      t.setTypeface(null, i == sira ? Typeface.BOLD : Typeface.NORMAL);
    }
  }

  /** Adımın kartını gösterir; sonuç önceden varsa onu da yazar. */
  private void git(int no) {
    if (calisiyor) return;
    if (no >= adimlar.size()) {
      baslik.setText("Deneme bitti");
      once.setText(DonanimDenemesi.ozet(sonuclar) + " Kalan adımlar listede kırmızı görünür; altlarında bakılacak kablolar yazar. Bir adıma dokunup yeniden deneyebilirsiniz.");
      sonuc.setText("");
      yardim.setText("");
      for (Button x : new Button[] {baslat, atla, evet, hayir, sonraki}) x.setVisibility(View.GONE);
      sira = adimlar.size();
      ciz();
      return;
    }
    sira = Math.max(0, no);
    DonanimDenemesi.Adim a = adimlar.get(sira);
    baslik.setText("Adım " + (sira + 1) + "/" + adimlar.size() + ": " + a.baslik);
    once.setText(a.once);
    once.setVisibility(a.once.isEmpty() ? View.GONE : View.VISIBLE);
    Durum d = sonuclar.get(sira);
    sonuc.setText(d == null ? "" : im(d) + " " + aciklamalar.get(sira));
    yardim.setText(d == Durum.KALDI ? "Bakılacaklar: " + a.kalirsa : "");
    baslat.setText(d == null ? "Başlat" : "Yeniden dene");
    baslat.setVisibility(View.VISIBLE);
    baslat.setEnabled(true);
    atla.setVisibility(d == null ? View.VISIBLE : View.GONE);
    evet.setVisibility(View.GONE);
    hayir.setVisibility(View.GONE);
    sonraki.setVisibility(d == null ? View.GONE : View.VISIBLE);
    ciz();
  }

  private void calistir() {
    final RobotHizmeti h = RobotHizmeti.ornek;
    if (calisiyor || h == null || deneme == null || sira >= adimlar.size()) return;
    calisiyor = true;
    final int no = sira;
    baslat.setEnabled(false);
    atla.setVisibility(View.GONE);
    sonraki.setVisibility(View.GONE);
    evet.setVisibility(View.GONE);
    hayir.setVisibility(View.GONE);
    yardim.setText("");
    sonuc.setText("Deneniyor…");
    h.denemeEtkinligi();  // deneme sürerken robot kendi kendine kıpırdanmasın
    h.isler.execute(() -> {
      final DonanimDenemesi.Sonuc s = deneme.calistir(no);
      ana.post(() -> {
        calisiyor = false;
        if (kapandi) return;
        if (s.durum == Durum.SOR) {
          sonuc.setText(s.aciklama);
          baslat.setText("Yeniden dene");
          baslat.setEnabled(true);
          evet.setVisibility(View.VISIBLE);
          hayir.setVisibility(View.VISIBLE);
        } else {
          sonuclar.set(no, s.durum);
          aciklamalar.set(no, s.aciklama);
          git(no);
        }
      });
    });
  }

  /** Kullanıcının cevabı (Evet/Hayır) ya da atlama. */
  private void isaretle(Durum d, String m) {
    if (calisiyor || sira >= adimlar.size()) return;
    sonuclar.set(sira, d);
    aciklamalar.set(sira, m);
    if (d == Durum.KALDI) git(sira);  // bakılacakları göstersin; kullanıcı "Sonraki adım"a kendisi basar
    else git(sira + 1);
  }
}
