// Göz çekirdeğinin bilgisayarda çalışan sınamaları.
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

#include "../src/goz/gozcekirdek.h"

using namespace kopek;

struct Sahte : GozDonanim {
  uint32_t t = 500;
  int kamera[G_SAYI];
  int uygulama = 0, flas = -1;
  bool reddet = false, kayitVar = false, yeniden = false;
  std::string kayit;
  Sahte() { for (int& k : kamera) k = -999; }
  uint32_t simdiMs() override { return t; }
  bool kameraUygula(int no, int v) override { if (reddet) return false; kamera[no] = v; uygulama++; return true; }
  void flasYaz(int d) override { flas = d; }
  bool ayarOku(std::string& m) override { m = kayit; return kayitVar; }
  void ayarYaz(const std::string& m) override { kayit = m; kayitVar = true; }
  std::string ekDurum() override { return "\"ag\":{\"ip\":\"5.6.7.8\"}"; }
  void yenidenBaslat() override { yeniden = true; }
};

static int hata = 0, adet = 0;
#define BEKLE(k) do { adet++; if (!(k)) { hata++; printf("  HATA satır %d: %s\n", __LINE__, #k); } } while (0)
static std::string ist(Goz& g, const std::string& u, int* kod = nullptr) { std::string c; int k = g.istekUrl(u, "10.0.0.5", c); if (kod) *kod = k; return c; }
static bool icerir(const std::string& s, const char* a) { return s.find(a) != std::string::npos; }

int main() {
  int kod;
  printf("1. Açılış ve kamera ayarları\n");
  {
    Sahte d; Goz g(d); g.basla();
    BEKLE(d.flas == 0 && d.kamera[G_BOYUT] == 3 && d.kamera[G_KALITE] == 12 && d.kamera[G_PIKSEL] == 1);
    BEKLE(d.kamera[G_FPS] == -999 && d.kamera[G_FLAS_AZAMI] == -999);   // kamerayla ilgisiz ayarlar sensöre gitmez
    BEKLE(g.kareAraligiMs() == 100);
    std::string c = ist(g, "/api/ayar?liste=1");
    BEKLE(icerir(c, "\"a\":\"kamera.boyut\"") && icerir(c, "\"a\":\"flas.azami\"") && icerir(c, "\"mx\":1200"));
    d.uygulama = 0;
    ist(g, "/api/ayar?kamera.boyut=1&kamera.fps=20&kamera.cevir=1&kamera.parlaklik=-2", &kod);
    BEKLE(kod == 200 && d.kamera[G_BOYUT] == 1 && d.kamera[G_CEVIR] == 1 && d.kamera[G_PARLAK] == -2 && d.uygulama == 3);
    BEKLE(g.kareAraligiMs() == 50 && icerir(d.kayit, "kamera.boyut=1") && !icerir(d.kayit, "kamera.kalite"));
    ist(g, "/api/ayar?kamera.boyut=9", &kod); BEKLE(kod == 400 && g.ayar(G_BOYUT) == 1);
    ist(g, "/api/ayar?kamera.fps=0", &kod); BEKLE(kod == 400 && g.kareAraligiMs() == 50);   // sıfıra bölme olmaz
    ist(g, "/api/ayar?yok=1", &kod); BEKLE(kod == 400);
    d.reddet = true;
    c = ist(g, "/api/ayar?kamera.kalite=30", &kod); BEKLE(kod == 400 && g.ayar(G_KALITE) == 12 && icerir(c, "kabul etmedi"));
    d.reddet = false;
    c = ist(g, "/api/durum");
    BEKLE(icerir(c, "\"tur\":\"goz\"") && icerir(c, "\"en\":320,\"boy\":240") && icerir(c, "\"ag\":{\"ip\":\"5.6.7.8\"}") && c.back() == '}');
    Sahte d2; d2.kayit = d.kayit; d2.kayitVar = true; Goz g2(d2); g2.basla();   // yeniden açılış
    BEKLE(d2.kamera[G_BOYUT] == 1 && d2.kamera[G_CEVIR] == 1 && g2.kareAraligiMs() == 50);
    ist(g2, "/api/ayar?ap.sifre=yenisifre1"); ist(g2, "/api/ayar?sifirla=1");
    BEKLE(g2.ayar(G_BOYUT) == 3 && d2.kamera[G_BOYUT] == 3 && g2.apSifre() == "yenisifre1");  // ortak şifre korunur
    d2.kayit = "kamera.fps=0\nbozuk\nkamera.kalite=20\n"; Goz g3(d2); g3.basla();
    BEKLE(g3.ayar(G_FPS) == 10 && g3.ayar(G_KALITE) == 20);
  }
  printf("2. Flaş\n");
  {
    Sahte d; Goz g(d); g.basla();
    ist(g, "/api/flas?duzey=100", &kod); BEKLE(kod == 200 && d.flas == 153 && g.flas() == 100);  // azami %60
    d.t += 29000; g.guncelle(); BEKLE(d.flas == 153);
    d.t += 2000; g.guncelle(); BEKLE(d.flas == 0 && g.flas() == 0);                              // 30 sn'de kendiliğinden söner
    ist(g, "/api/flas?duzey=50&ms=500"); BEKLE(d.flas == 76);
    d.t += 600; g.guncelle(); BEKLE(d.flas == 0);
    ist(g, "/api/flas?duzey=900"); BEKLE(d.flas == 153);
    ist(g, "/api/flas?duzey=0"); BEKLE(d.flas == 0);
    ist(g, "/api/flas", &kod); BEKLE(kod == 400);
    ist(g, "/api/flas?duzey=40"); ist(g, "/api/yeniden"); BEKLE(d.flas == 0 && d.yeniden);
  }
  printf("3. Kare hızı ölçümü\n");
  {
    Sahte d; Goz g(d); g.basla();
    g.izleyiciDegisti(1);
    for (int i = 0; i < 40; i++) { d.t += 100; g.kareGonderildi(15000 + i); g.guncelle(); }
    std::string c = ist(g, "/api/durum");
    BEKLE(icerir(c, "\"fps\":10.0") && icerir(c, "\"izleyici\":1") && icerir(c, "\"kareBayt\":15039"));
  }
  printf("4. Gövdenin ağ bilgisini çözme\n");
  {
    std::vector<std::pair<std::string, std::string>> a; std::string s;
    BEKLE(agBilgisiCoz("{\"tamam\":true,\"aglar\":[{\"ssid\":\"Ev Agi\",\"sifre\":\"gizli123\"},{\"ssid\":\"Tel\\\"efon]\",\"sifre\":\"a\\\\b{c}12\"}],\"apSifre\":\"kopek1234\"}", a, s));
    BEKLE(a.size() == 2 && a[0].first == "Ev Agi" && a[0].second == "gizli123" && a[1].first == "Tel\"efon]" && a[1].second == "a\\b{c}12" && s == "kopek1234");
    BEKLE(agBilgisiCoz("{\"tamam\":true,\"aglar\":[]}", a, s) && a.empty() && s.empty());
    BEKLE(!agBilgisiCoz("{\"tamam\":false,\"hata\":\"x\"}", a, s));
    BEKLE(!agBilgisiCoz("", a, s) && !agBilgisiCoz("{\"tamam\":true,\"aglar\":[{\"ssid\":\"yarim", a, s));
    srand(3);
    const char* parca[] = {"{", "}", "[", "]", "\"", "\\", "ssid", "sifre", "\"ssid\":", "\"sifre\":", "\"aglar\":[", "\"tamam\":true", ",", ":", "a", "\"apSifre\":"};
    for (int i = 0; i < 20000; i++) {   // bozuk girdide çökmez
      std::string j; int n = rand() % 14;
      for (int k = 0; k < n; k++) j += parca[rand() % 16];
      agBilgisiCoz(j, a, s);
      BEKLE(a.size() <= 3);
      if (hata) break;
    }
  }
  printf("5. Rastgele istek dayanıklılığı\n");
  {
    Sahte d; Goz g(d); g.basla();
    const char* yol[] = {"/api/ayar", "/api/flas", "/api/durum", "/api/yok"};
    const char* anahtar[] = {"kamera.boyut", "kamera.fps", "kamera.kalite", "kamera.pozlama", "duzey", "ms", "liste", "sifirla", "ap.sifre", "kaydet", "%zz", "flas.sure", "flas.azami"};
    const char* deger[] = {"0", "1", "-1", "6", "25", "1e9", "-1e9", "nan", "", "abc", "100", "12345678", "600", "0.4"};
    bool iyi = true;
    for (int i = 0; i < 30000; i++) {
      std::string u = yol[rand() % 4]; int n = rand() % 4;
      for (int k = 0; k < n; k++) { u += (k ? "&" : "?"); u += anahtar[rand() % 13]; if (rand() % 6) { u += "="; u += deger[rand() % 14]; } }
      std::string c = ist(g, u, &kod); d.t += 200; g.guncelle();
      if (c.empty() || c[0] != '{' || c.back() != '}' || (kod != 200 && kod != 400 && kod != 404)) iyi = false;
      if (g.kareAraligiMs() < 40 || g.kareAraligiMs() > 1000 || d.flas < 0 || d.flas > 255) iyi = false;
      if (g.ayar(G_BOYUT) < 0 || g.ayar(G_BOYUT) > 6) iyi = false;
    }
    BEKLE(iyi);
  }
  printf("\n%d denetimden %d hata\n", adet, hata);
  return hata ? 1 : 0;
}
