// Gövde çekirdeğinin bilgisayarda çalışan sınamaları (kart gerekmez).
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

#include "../src/govde/cekirdek.h"

using namespace kopek;

struct Sahte : Donanim {
  uint32_t t = 1000;
  int mSol = 0, mSag = 0, frekans = 0, motorYazma = 0;
  int us[SERVO_SAYISI] = {-1, -1, -1, -1};
  int isik[ISIK_SAYISI] = {0, 0, 0};
  int isikDegisim = 0;
  std::string kayit;
  bool kayitVar = false;
  std::vector<int16_t> ses;
  long sesToplam = 0;
  int sesTepe = 0, sesDuzey = -1;
  bool mik = false;
  std::string mikIp;
  int mikKapi = 0, mikKazanc = -1;
  bool ag = true;
  bool yeniden = false;
  // ölçerler: -1 / yüksek seviye = takılı değil
  int onMm = -1, pilCikis[2] = {-1, -1}, onOkuma = 0;
  bool kose[2] = {true, true};
  int onMesafeMm() override { onOkuma++; return onMm; }
  bool koseHam(int taraf) override { return kose[taraf]; }
  int pilOlcerMv(int hat) override { return pilCikis[hat]; }

  uint32_t simdiMs() override { return t; }
  void motorYaz(int s, int g) override { mSol = s; mSag = g; motorYazma++; }
  void motorFrekans(int hz) override { frekans = hz; }
  void servoYaz(int k, int u) override { us[k] = u; }
  void isikYaz(int n, int p) override { isik[n] = p; isikDegisim++; }
  bool ayarOku(std::string& m) override { m = kayit; return kayitVar; }
  void ayarYaz(const std::string& m) override { kayit = m; kayitVar = true; }
  int hoparlorBosYer() override { return 32000 - (int)ses.size(); }
  void hoparlorYaz(const int16_t* o, int n) override {
    for (int i = 0; i < n; i++) {
      ses.push_back(o[i]);
      int a = abs(o[i]);
      if (a > sesTepe) sesTepe = a;
    }
    sesToplam += n;
  }
  void hoparlorTemizle() override { ses.clear(); }
  int hoparlorBekleyenMs() override { return (int)ses.size() * 1000 / ORNEK_HIZI; }
  int hoparlorSeviye() override { return ses.empty() ? 0 : 150; }
  void hoparlorSes(int y) override { sesDuzey = y; }
  bool mikAkisi(bool ac, const std::string& ip, int kapi, int kazanc) override {
    mik = ac;
    if (ac) { if (kapi) { mikIp = ip; mikKapi = kapi; } mikKazanc = kazanc; }
    return true;
  }
  void mikSeviye(int& s, int& g) override { s = 12; g = 34; }
  bool agBagli() override { return ag; }
  std::string ekDurum() override { return "\"ag\":{\"ip\":\"1.2.3.4\"}"; }
  void yenidenBaslat() override { yeniden = true; }

  // Sanal saat: hoparlör gerçek hızında boşalır
  void ilerle(Robot& r, int ms) {
    for (int i = 0; i < ms; i += 5) {
      t += 5;
      size_t cal = (size_t)(ORNEK_HIZI * 5 / 1000);
      if (ses.size() <= cal) ses.clear(); else ses.erase(ses.begin(), ses.begin() + cal);
      r.guncelle();
    }
  }
};

static int hata = 0, adet = 0;
#define BEKLE(kosul)                                                         \
  do {                                                                       \
    adet++;                                                                  \
    if (!(kosul)) { hata++; printf("  HATA satır %d: %s\n", __LINE__, #kosul); } \
  } while (0)

static std::string ist(Robot& r, const std::string& url, int* kod = nullptr, const char* ip = "10.0.0.5") {
  std::string c;
  int k = r.istekUrl(url, ip, c);
  if (kod) *kod = k;
  return c;
}
static bool icerir(const std::string& s, const char* a) { return s.find(a) != std::string::npos; }

int main() {
  int kod;

  printf("1. Açılış\n");
  {
    Sahte d; Robot r(d); r.basla();
    BEKLE(d.mSol == 0 && d.mSag == 0);
    BEKLE(d.frekans == 1000 && d.sesDuzey == 80);
    d.ilerle(r, 100);
    BEKLE(d.us[PAN] == 1500 && d.us[SAG_KOL] == -1);      // servolar sırayla devreye girer
    d.ilerle(r, 700);
    BEKLE(d.us[TILT] == 1500 && d.us[SOL_KOL] == 1500 && d.us[SAG_KOL] == 1500);
    BEKLE(d.sesToplam > 4000 && d.sesTepe > 5000);         // açılış havlaması üretildi
    BEKLE(d.isikDegisim > 3);                              // açılış ışık gösterisi
    d.ilerle(r, 4000);
    BEKLE(!r.sesUretiliyor());
    BEKLE(d.us[SOL_KOL] == 0 && d.us[SAG_KOL] == 0 && d.us[PAN] == 1500);  // kollar dinlenir, boyun tutar
    BEKLE(d.isik[0] == 255 && d.isik[1] == 0 && d.isik[2] == 0);           // robot açık: yalnız kırmızı
    ist(r, "/api/durum");
    d.ilerle(r, 100);
    BEKLE(d.isik[0] == 255 && d.isik[2] == 255 && d.isik[1] == 0);        // telefon bağlı: yeşil de yanar
    ist(r, "/api/goz?ip=10.0.0.9"); d.ilerle(r, 6000);
    BEKLE(d.isik[0] == 255 && d.isik[2] == 0);                            // telefon susunca yeşil söner (göz kartı sayılmaz)
    ist(r, "/api/isik?kip=dinle&ms=2000"); d.ilerle(r, 1000);
    BEKLE(d.isik[1] == 255); d.isikDegisim = 0; d.ilerle(r, 800);
    BEKLE(d.isik[1] == 255 && d.isikDegisim == 0);                        // dinlerken sarı kesintisiz yanar
    d.ilerle(r, 400); BEKLE(d.isik[1] == 0);                              // süre dolunca söner
    ist(r, "/api/isik?kip=konus&ms=3000"); d.isikDegisim = 0; d.ilerle(r, 2000);
    BEKLE(d.isikDegisim >= 7 && d.isikDegisim <= 9);                      // konuşurken sarı yanıp söner (saniyede 2 kez)
    ist(r, "/api/isik?kip=dinle&ms=5000"); d.isikDegisim = 0; d.ilerle(r, 800);
    BEKLE(d.isikDegisim >= 2);                                            // konuşma dinlemenin önündedir
    ist(r, "/api/isik?kip=otomatik"); d.ilerle(r, 100); BEKLE(d.isik[1] == 0 && d.isik[0] == 255);
    ist(r, "/api/mik?ac=1"); d.ilerle(r, 100); BEKLE(d.isik[1] == 255);   // robot mikrofonu açıkken de dinliyor sayılır
    ist(r, "/api/mik?ac=0"); d.ilerle(r, 100); BEKLE(d.isik[1] == 0);
  }

  printf("2. Sürüş ve güvenlik süresi\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 3000);
    std::string c = ist(r, "/api/sur?sol=50&sag=50&ms=400", &kod);
    BEKLE(kod == 200 && icerir(c, "\"tamam\":true"));
    d.ilerle(r, 20);
    BEKLE(d.mSol == 255 && d.mSag == 255);                // kalkış itmesi
    d.ilerle(r, 250);
    BEKLE(d.mSol == 90 + (255 - 90) / 2 + 0 || abs(d.mSol - 173) <= 1);
    BEKLE(fabsf(r.motorSol() - 50) < 0.01f);
    d.ilerle(r, 400);
    BEKLE(d.mSol == 0 && d.mSag == 0 && r.motorSol() == 0);  // süre dolunca kendiliğinden durur
    ist(r, "/api/sur?sol=100&sag=-100&ms=999999");
    d.ilerle(r, 4900); BEKLE(d.mSol > 0 && d.mSag < 0);
    d.ilerle(r, 400);  BEKLE(d.mSol == 0 && d.mSag == 0);    // azami süre 5 sn
    ist(r, "/api/sur?sol=80&sag=80&ms=3000"); d.ilerle(r, 500);
    ist(r, "/api/dur"); BEKLE(d.mSol == 0 && d.mSag == 0);   // dur anında keser
    d.ilerle(r, 100); BEKLE(d.mSol == 0);
    ist(r, "/api/sur?sol=abc", &kod); BEKLE(kod == 400);
    ist(r, "/api/sur?sol=500&sag=-500&ms=300"); d.ilerle(r, 280);
    BEKLE(fabsf(r.motorSol()) <= 100.01f && d.mSol <= 255 && d.mSag >= -255);
    d.ilerle(r, 600);
    // ters ve çarpan ayarları
    ist(r, "/api/ayar?motor.solTers=1&motor.sagCarpan=50&motor.kalkis=0");
    ist(r, "/api/sur?sol=100&sag=100&ms=1000"); d.ilerle(r, 600);
    BEKLE(d.mSol == -255 && d.mSag == 127);
    ist(r, "/api/dur");
    // derece ile dönüş
    c = ist(r, "/api/don?derece=90", &kod); BEKLE(kod == 200 && icerir(c, "\"ms\":450"));
    d.ilerle(r, 300); BEKLE(r.motorSol() > 0 && r.motorSag() < 0);
    d.ilerle(r, 400); BEKLE(r.motorSol() == 0 && r.motorSag() == 0);
    ist(r, "/api/don?derece=-180"); d.ilerle(r, 300); BEKLE(r.motorSol() < 0 && r.motorSag() > 0);
    ist(r, "/api/dur");
  }

  printf("3. Servolar\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 3000);
    ist(r, "/api/servo?pan=40&hiz=100"); d.ilerle(r, 200);
    BEKLE(r.servoKonum(PAN) > 15 && r.servoKonum(PAN) < 25);  // 100 derece/sn
    d.ilerle(r, 600);
    BEKLE(fabsf(r.servoKonum(PAN) - 40) < 0.01f && d.us[PAN] == 1500 + 412);
    ist(r, "/api/servo?pan=500&tilt=-500"); d.ilerle(r, 3000);
    BEKLE(r.servoKonum(PAN) == 80 && r.servoKonum(TILT) == -30);  // sınırlar
    ist(r, "/api/servo?solkol=90&sagkol=90&hiz=300"); d.ilerle(r, 600);
    BEKLE(d.us[SOL_KOL] == 1500 + 927 && d.us[SAG_KOL] == 1500 - 927);  // sağ kol ters bağlı
    d.ilerle(r, 2500); BEKLE(d.us[SOL_KOL] == 0);                        // durunca dinlenir
    ist(r, "/api/servo", &kod); BEKLE(kod == 400);
    ist(r, "/api/servo?pan=x", &kod); BEKLE(kod == 400);
    BEKLE(r.aciUs(PAN, 1000) == 2500 && r.aciUs(PAN, -1000) == 500);
  }

  printf("4. Hazır hareketler\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 4000);
    std::string c = ist(r, "/api/hareket?liste=1");
    BEKLE(icerir(c, "\"selam\"") && icerir(c, "\"uyu\""));
    const char* hepsi[] = {"hazir", "selam", "pati", "evet", "hayir", "sevin", "uzgun", "merak",
                           "silkelen", "etraf", "havla", "ulu", "dans", "uyan"};
    for (const char* h : hepsi) {
      ist(r, std::string("/api/hareket?ad=") + h, &kod);
      BEKLE(kod == 200 && r.hareketSuruyor());
      int sure = 0;
      while (r.hareketSuruyor() && sure < 20000) { d.ilerle(r, 50); sure += 50; }
      BEKLE(sure < 20000);
      d.ilerle(r, 1500);
      for (int k = 0; k < SERVO_SAYISI; k++) BEKLE(fabsf(r.servoKonum(k)) < 0.5f);  // başa döner
      BEKLE(d.mSol == 0 && d.mSag == 0);
    }
    ist(r, "/api/hareket?ad=yok", &kod); BEKLE(kod == 404);
    ist(r, "/api/hareket?ad=dans"); d.ilerle(r, 600);
    ist(r, "/api/dur?hepsi=1");
    BEKLE(!r.hareketSuruyor() && d.mSol == 0 && d.ses.empty());
    // uyku: bütün servolar dinlenir, mikrofon kapanır; komut gelince uyanır
    ist(r, "/api/mik?ac=1"); BEKLE(d.mik);
    ist(r, "/api/kapan"); d.ilerle(r, 6000);
    BEKLE(r.uykuda() && !d.mik);
    BEKLE(d.isik[0] == 50 && d.isik[1] == 0);              // uykuda kırmızı kısık yanar
    for (int k = 0; k < SERVO_SAYISI; k++) BEKLE(d.us[k] == 0);
    ist(r, "/api/servo?tilt=10"); d.ilerle(r, 500);
    BEKLE(!r.uykuda() && d.us[TILT] > 0);
    // gövde hareketi kapalıyken hareketler tekerlekleri oynatmaz
    ist(r, "/api/ayar?hareket.govde=0"); d.motorYazma = 0;
    ist(r, "/api/hareket?ad=silkelen"); d.ilerle(r, 2500);
    BEKLE(d.motorYazma == 0);
  }

  printf("5. Sesler ve ışıklar\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 4000);
    const char* tur[] = {"hav", "mutlu", "uluma", "inilti", "hirla", "bip"};
    const float sure[] = {0.17f, 0.13f, 1.7f, 0.75f, 0.9f, 0.12f};
    for (int i = 0; i < 6; i++) {
      d.sesToplam = 0; d.sesTepe = 0;
      ist(r, std::string("/api/ses?tur=") + tur[i], &kod); BEKLE(kod == 200);
      d.ilerle(r, 3000);
      BEKLE(!r.sesUretiliyor());
      BEKLE(d.sesToplam >= (long)(sure[i] * ORNEK_HIZI) && d.sesToplam < (long)(sure[i] * ORNEK_HIZI) + 400);
      BEKLE(d.sesTepe > 6000 && d.sesTepe <= 30000);
    }
    d.sesToplam = 0;
    ist(r, "/api/ses?tur=uluma"); d.isikDegisim = 0; d.ilerle(r, 1200);
    BEKLE(d.isikDegisim >= 4 && d.isik[0] == 255);         // ses çıkarken sarı yanıp söner, kırmızı sabit kalır
    d.ilerle(r, 1500); BEKLE(d.isik[1] == 0);              // ses bitince sarı söner
    d.sesToplam = 0;
    ist(r, "/api/ses?tur=hav&adet=3");
    d.ilerle(r, 2200);
    BEKLE(d.sesToplam > 3 * 0.17f * ORNEK_HIZI + 2 * 0.09f * ORNEK_HIZI - 10);
    ist(r, "/api/ayar?ses.kopek=0"); d.sesToplam = 0;
    std::string c = ist(r, "/api/ses?tur=uluma"); d.ilerle(r, 500);
    BEKLE(icerir(c, "kapali") && d.sesToplam == 0);        // köpek sesleri kapalı
    ist(r, "/api/ses?tur=bip"); d.ilerle(r, 500); BEKLE(d.sesToplam > 0);
    ist(r, "/api/ses?tur=miyav", &kod); BEKLE(kod == 400);
    ist(r, "/api/isik?kip=kos&ms=1000"); d.isikDegisim = 0; d.ilerle(r, 900);
    BEKLE(d.isikDegisim >= 8);
    ist(r, "/api/ayar?isik.acik=0"); d.ilerle(r, 200);
    BEKLE(d.isik[0] == 0 && d.isik[1] == 0 && d.isik[2] == 0);
    ist(r, "/api/ayar?isik.acik=1&isik.parlaklik=50");
    ist(r, "/api/isik?kip=sabit&maske=5&ms=2000"); d.ilerle(r, 200);
    BEKLE(d.isik[0] == 127 && d.isik[1] == 0 && d.isik[2] == 127);
    ist(r, "/api/isik?kip=zzz", &kod); BEKLE(kod == 400);
  }

  printf("6. Ayarlar\n");
  {
    Sahte d;
    {
      Robot r(d); r.basla();
      std::string c = ist(r, "/api/ayar?liste=1");
      BEKLE(icerir(c, "\"a\":\"motor.min\"") && icerir(c, "\"a\":\"s3.ters\"") && icerir(c, "\"mx\":220"));
      ist(r, "/api/ayar?motor.min=120&s1.merkez=1480&ad=Karaba%C5%9F&ses.duzey=35", &kod);
      BEKLE(kod == 200 && r.ayar(A_M_MIN) == 120 && d.sesDuzey == 35 && r.ad() == "Karabaş");
      BEKLE(icerir(d.kayit, "motor.min=120") && icerir(d.kayit, "ad=Karabaş") && !icerir(d.kayit, "motor.ivme"));
      ist(r, "/api/ayar?motor.min=999", &kod); BEKLE(kod == 400 && r.ayar(A_M_MIN) == 120);
      ist(r, "/api/ayar?olmayan=1", &kod); BEKLE(kod == 400);
      ist(r, "/api/ayar?ap.sifre=kisa", &kod); BEKLE(kod == 400);
      std::string once = d.kayit;
      ist(r, "/api/ayar?motor.min=130&kaydet=0");
      BEKLE(r.ayar(A_M_MIN) == 130 && d.kayit == once);     // deneme değişikliği kalıcı yazılmaz
    }
    {
      Robot r(d); r.basla();                                // yeniden açılış: ayarlar geri gelir
      BEKLE(r.ayar(A_M_MIN) == 120 && r.ayar(A_S0 + 6) == 1480 && r.ad() == "Karabaş" && d.sesDuzey == 35);
      d.kayit = "motor.min=99999\nbozuk satir\ns0.hiz=abc\nmotor.ivme=800\n";
      Robot r2(d); r2.basla();                              // bozuk kayıt çökertmez
      BEKLE(r2.ayar(A_M_MIN) == 90 && r2.ayar(A_M_IVME) == 800);
      ist(r2, "/api/ayar?sifirla=1");
      BEKLE(r2.ayar(A_M_IVME) == 400 && r2.ad() == "Kopek");
    }
  }

  printf("7. Mikrofon, göz kartı, durum\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 3000);
    ist(r, "/api/mik?ac=1&kapi=6000", &kod, "10.0.0.7");
    BEKLE(kod == 200 && d.mik && d.mikIp == "10.0.0.7" && d.mikKapi == 6000 && d.mikKazanc == 4);
    for (int i = 0; i < 10; i++) { d.ilerle(r, 5000); ist(r, "/api/durum", nullptr, "10.0.0.7"); }
    BEKLE(d.mik);                                          // telefon yokladıkça akış sürer
    for (int i = 0; i < 4; i++) { d.ilerle(r, 5000); ist(r, "/api/durum", nullptr, "10.0.0.99"); }
    BEKLE(!d.mik);                                         // telefon kaybolunca 15 sn'de kesilir
    ist(r, "/api/mik?ac=1", nullptr, "10.0.0.7"); ist(r, "/api/ayar?mik.kazanc=6", nullptr, "10.0.0.7");
    BEKLE(d.mikKazanc == 6 && d.mikKapi == KAPI_MIKROFON && d.mikIp == "10.0.0.7");
    ist(r, "/api/mik?ac=0"); BEKLE(!d.mik);
    ist(r, "/api/mik?kapi=80", &kod); BEKLE(kod == 400);
    ist(r, "/api/goz?ip=10.0.0.9", nullptr, "10.0.0.9");
    std::string c = ist(r, "/api/durum");
    BEKLE(icerir(c, "\"goz\":{\"ip\":\"10.0.0.9\"}") && icerir(c, "\"ag\":{\"ip\":\"1.2.3.4\"}") && c.back() == '}');
    BEKLE(icerir(c, "\"sol\":12,\"sag\":34"));
    d.ilerle(r, 95000); c = ist(r, "/api/durum");
    BEKLE(icerir(c, "\"goz\":{\"ip\":\"\"}"));             // göz kartı susarsa kayıt düşer
    ist(r, "/api/bilinmeyen", &kod); BEKLE(kod == 404);
    ist(r, "bozuk", &kod); BEKLE(kod == 400);
    ist(r, "/api/yeniden"); BEKLE(d.yeniden);
  }

  printf("8. Uzun süre ve rastgele istek dayanıklılığı (sanal 2 saat)\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 1000);
    const char* yol[] = {"/api/sur", "/api/servo", "/api/hareket", "/api/ses", "/api/isik", "/api/ayar",
                         "/api/dur", "/api/don", "/api/mik", "/api/durum", "/api/goz", "/api/kapan"};
    const char* anahtar[] = {"sol", "sag", "ms", "pan", "tilt", "solkol", "sagkol", "hiz", "ad", "tur", "adet",
                             "kip", "maske", "derece", "ac", "kapi", "motor.min", "s2.ust", "hepsi", "ses.duzey",
                             "isik.parlaklik", "motor.frekans", "sifirla", "liste", "ip", "%zz", ""};
    const char* deger[] = {"0", "100", "-100", "50", "1e9", "-1e9", "nan", "inf", "", "abc", "selam", "dans", "uyu",
                           "hav", "uluma", "kos", "konus", "3", "250", "99999999999999999999", "1.5", "-0.0",
                           "%00", "%", "a=b", "7", "360", "5005", "20000"};
    srand(7);
    long istekSayisi = 0;
    bool sinirIci = true;
    size_t enUzun = 0;
    for (int tur = 0; tur < 7200 * 4; tur++) {  // her 250 ms'de bir istek
      std::string u = yol[rand() % 12];
      int n = rand() % 4;
      for (int i = 0; i < n; i++) {
        u += (i ? "&" : "?");
        u += anahtar[rand() % 27];
        if (rand() % 6) { u += "="; u += deger[rand() % 29]; }
      }
      std::string c = ist(r, u, &kod);
      istekSayisi++;
      if (c.size() > enUzun) enUzun = c.size();
      if (c.empty() || c[0] != '{' || c.back() != '}' || (kod != 200 && kod != 400 && kod != 404)) sinirIci = false;
      d.ilerle(r, 250);
      if (abs(d.mSol) > 255 || abs(d.mSag) > 255) sinirIci = false;
      for (int k = 0; k < SERVO_SAYISI; k++) {
        float a = r.servoKonum(k);
        if (!(a >= -120.01f && a <= 180.01f)) sinirIci = false;
        if (d.us[k] != 0 && (d.us[k] < 500 || d.us[k] > 2500)) sinirIci = false;
      }
      for (int i = 0; i < ISIK_SAYISI; i++) if (d.isik[i] < 0 || d.isik[i] > 255) sinirIci = false;
      if (!(r.motorSol() >= -100.01f && r.motorSol() <= 100.01f)) sinirIci = false;
    }
    printf("   %ld istek, en uzun cevap %zu bayt\n", istekSayisi, enUzun);
    BEKLE(sinirIci);
    BEKLE(enUzun < 12000);
    // en sonda hâlâ komut dinliyor mu
    ist(r, "/api/ayar?sifirla=1"); ist(r, "/api/dur?hepsi=1"); d.ilerle(r, 3000);
    ist(r, "/api/sur?sol=60&sag=60&ms=1000"); d.ilerle(r, 500);
    BEKLE(d.mSol > 0 && d.mSag > 0);
    // saat 49,7 günde başa sarar: sarma anında da doğru çalışmalı
    d.t = 0xFFFFFFFFu - 3000; Robot r3(d); r3.basla(); d.ilerle(r3, 2000);
    ist(r3, "/api/sur?sol=40&sag=40&ms=3000"); d.ilerle(r3, 2000);
    BEKLE(d.mSol > 0);                                     // sarma sırasında durmadı
    d.ilerle(r3, 1500); BEKLE(d.mSol == 0);                // süresi dolunca durdu
    ist(r3, "/api/servo?pan=30"); d.ilerle(r3, 1000); BEKLE(fabsf(r3.servoKonum(PAN) - 30) < 0.01f);
  }

  printf("Ölçerler: çarpmadan durma ve pil\n");
  {
    Sahte d; Robot r(d); r.basla(); d.ilerle(r, 5000);
    // hiçbir ölçer takılı değilken: eskisi gibi
    ist(r, "/api/sur?sol=50&sag=50&ms=3000"); d.ilerle(r, 500);
    BEKLE(d.mSol > 0 && d.mSag > 0 && r.onMesafe() == -1 && r.engelNedeni()[0] == 0 && r.engelDurma() == 0);
    BEKLE(icerir(ist(r, "/api/durum"), "\"olcer\":{\"mesafe\":-1,\"sol\":false,\"sag\":false,\"engel\":\"\",\"durma\":0,\"esikCm\":18,\"pilE\":-1,\"pilEYuzde\":-1,\"pilM\":-1,\"pilMYuzde\":-1,\"pilKritik\":false,\"ileriEngel\":\"\"}"));
    ist(r, "/api/dur"); d.ilerle(r, 300);

    // ön mesafe ölçer: önü açıkken gider, duvar yaklaşınca kendiliğinden durur
    d.onMm = 900;
    ist(r, "/api/sur?sol=50&sag=50&ms=4000"); d.ilerle(r, 600);
    BEKLE(d.mSol > 0 && r.onMesafe() == 900);
    d.onMm = 170;  // eşik 18 cm
    d.ilerle(r, 30); BEKLE(d.mSol > 0);                    // tek bir anlık okuma durdurmaz
    d.ilerle(r, 100);
    BEKLE(d.mSol == 0 && d.mSag == 0 && r.motorSol() == 0);  // 60 ms sürünce durur
    BEKLE(std::string(r.engelNedeni()) == "on" && r.engelDurma() == 1);
    BEKLE(icerir(ist(r, "/api/durum"), "\"mesafe\":170") && icerir(ist(r, "/api/durum"), "\"engel\":\"on\",\"durma\":1"));
    BEKLE(icerir(ist(r, "/api/durum"), "\"ileriEngel\":\"on\""));   // telefon "şu an ileri gidilemez"i buradan görür
    // engel dururken yeniden ileri: başlamaz, cevapta bildirilir; geri gitmek ve dönmek serbest
    BEKLE(icerir(ist(r, "/api/sur?sol=50&sag=50&ms=1000"), "\"engel\":\"on\"")); d.ilerle(r, 300);
    BEKLE(d.mSol == 0 && d.mSag == 0 && r.engelDurma() == 1);   // başlamayan komut durma sayısını artırmaz
    BEKLE(icerir(ist(r, "/api/sur?sol=30&sag=60&ms=1000"), "\"engel\":\"on\"")); d.ilerle(r, 200);
    BEKLE(d.mSol == 0);                                    // eğri ileri de gidilmez
    BEKLE(!icerir(ist(r, "/api/sur?sol=-50&sag=-50&ms=800"), "engel")); d.ilerle(r, 400);
    BEKLE(d.mSol < 0 && d.mSag < 0);                       // geri gidebilir
    ist(r, "/api/dur"); d.ilerle(r, 200);
    BEKLE(icerir(ist(r, "/api/don?derece=90"), "\"ms\":") && !icerir(ist(r, "/api/don?derece=90"), "engel")); d.ilerle(r, 200);
    BEKLE(d.mSol > 0 && d.mSag < 0);                       // yerinde dönebilir
    ist(r, "/api/dur"); d.ilerle(r, 200);
    // önü açılınca neden silinir, yeniden gidebilir
    d.onMm = 600; d.ilerle(r, 1700);
    BEKLE(r.engelNedeni()[0] == 0);
    BEKLE(!icerir(ist(r, "/api/sur?sol=50&sag=50&ms=1000"), "engel")); d.ilerle(r, 300);
    BEKLE(d.mSol > 0);
    ist(r, "/api/dur"); d.ilerle(r, 200);
    // menzil dışı (8190) "engel yok" demektir
    d.onMm = 8190; ist(r, "/api/sur?sol=50&sag=50&ms=1000"); d.ilerle(r, 400); BEKLE(d.mSol > 0); ist(r, "/api/dur"); d.ilerle(r, 200);
    // eşik ayarı
    ist(r, "/api/ayar?engel.onCm=40"); d.onMm = 350;
    ist(r, "/api/sur?sol=50&sag=50&ms=1000"); d.ilerle(r, 300); BEKLE(d.mSol == 0 && std::string(r.engelNedeni()) == "on");
    // ayardan kapatılınca ölçer yok sayılır
    ist(r, "/api/ayar?engel.on=0"); d.ilerle(r, 100);
    BEKLE(r.onMesafe() == -1);
    ist(r, "/api/sur?sol=50&sag=50&ms=1000"); d.ilerle(r, 300); BEKLE(d.mSol > 0); ist(r, "/api/dur"); d.ilerle(r, 200);
    ist(r, "/api/ayar?engel.on=1&engel.onCm=18"); d.onMm = 900; d.ilerle(r, 1800);

    // hazır hareket (gövdeyi de oynatan) sırasında engel: hareket kesilir
    ist(r, "/api/hareket?ad=dans"); d.ilerle(r, 200);
    BEKLE(r.hareketSuruyor());
    d.onMm = 60; d.ilerle(r, 3000);
    BEKLE(d.mSol <= 0 && d.mSag <= 0);                     // ileri itiş yok
    d.onMm = 900; ist(r, "/api/dur?hepsi=1"); d.ilerle(r, 2000);

    // köşe ölçerleri: kapalıyken yok sayılır (takılı olmayan pin rastgele okunsa da)
    d.kose[0] = false;
    ist(r, "/api/sur?sol=50&sag=50&ms=1000"); d.ilerle(r, 300); BEKLE(d.mSol > 0 && !r.koseEngel(0)); ist(r, "/api/dur"); d.ilerle(r, 200);
    d.kose[0] = true;
    ist(r, "/api/ayar?engel.kose=1"); d.ilerle(r, 100);
    BEKLE(!r.koseEngel(0) && !r.koseEngel(1));             // modül engel yokken yüksek seviye verir
    ist(r, "/api/sur?sol=50&sag=50&ms=4000"); d.ilerle(r, 500); BEKLE(d.mSol > 0);
    int durmaOnce = r.engelDurma();
    d.kose[1] = false;                                     // sağ ön köşede engel
    d.ilerle(r, 60);
    BEKLE(d.mSol == 0 && d.mSag == 0 && r.koseEngel(1) && std::string(r.engelNedeni()) == "sag" && r.engelDurma() == durmaOnce + 1);
    BEKLE(icerir(ist(r, "/api/durum"), "\"sol\":false,\"sag\":true,\"engel\":\"sag\""));
    BEKLE(icerir(ist(r, "/api/don?derece=90"), "\"ms\":0,\"engel\":\"sag\"")); d.ilerle(r, 200);
    BEKLE(d.mSol == 0 && d.mSag == 0);                     // engelin olduğu tarafa dönmez
    BEKLE(!icerir(ist(r, "/api/don?derece=-90"), "engel")); d.ilerle(r, 200);
    BEKLE(d.mSol < 0 && d.mSag > 0);                       // öbür tarafa döner
    ist(r, "/api/dur"); d.ilerle(r, 200);
    // sağa dönerken köşeye engel girerse durur
    d.kose[1] = true; d.ilerle(r, 1700);
    ist(r, "/api/don?derece=180"); d.ilerle(r, 150); BEKLE(d.mSol > 0 && d.mSag < 0);
    d.kose[1] = false; d.ilerle(r, 60);
    BEKLE(d.mSol == 0 && d.mSag == 0 && std::string(r.engelNedeni()) == "sag");
    d.kose[1] = true; d.ilerle(r, 1700);
    // sol köşe: sola dönüş ve ileri engellenir, sağa dönüş serbest
    d.kose[0] = false; d.ilerle(r, 60);
    BEKLE(icerir(ist(r, "/api/sur?sol=40&sag=40&ms=500"), "\"engel\":\"sol\"") && icerir(ist(r, "/api/don?derece=-45"), "\"engel\":\"sol\"") && !icerir(ist(r, "/api/don?derece=45"), "engel"));
    ist(r, "/api/dur"); d.kose[0] = true; d.ilerle(r, 1700);
    // engelde 1 veren modül için ters ayarı
    ist(r, "/api/ayar?engel.koseTers=1"); d.ilerle(r, 100);
    BEKLE(r.koseEngel(0) && r.koseEngel(1));               // yüksek seviye artık "engel"
    d.kose[0] = d.kose[1] = false; d.ilerle(r, 100);
    BEKLE(!r.koseEngel(0) && !r.koseEngel(1));
    ist(r, "/api/ayar?engel.koseTers=0&engel.kose=0"); d.kose[0] = d.kose[1] = true; d.ilerle(r, 100);

    // pil: ölçer kapalıyken okunmaz; açılınca bölme oranıyla gerilim ve yüzde
    d.pilCikis[0] = 1640; d.pilCikis[1] = 1500; d.ilerle(r, 700);
    BEKLE(r.pilMv(0) == -1 && r.pilYuzde(0) == -1);
    ist(r, "/api/ayar?pil.e=1&pil.m=1"); d.ilerle(r, 6000);
    BEKLE(abs(r.pilMv(0) - 8200) <= 2 && r.pilYuzde(0) == 93 && abs(r.pilMv(1) - 7500) <= 2 && r.pilYuzde(1) == 40 && !r.pilKritik());
    BEKLE(icerir(ist(r, "/api/durum"), "\"pilEYuzde\":93") && icerir(ist(r, "/api/durum"), "\"pilMYuzde\":40,\"pilKritik\":false"));
    BEKLE(Robot::hucreYuzde(4200) == 100 && Robot::hucreYuzde(3300) == 0 && Robot::hucreYuzde(2500) == 0 && Robot::hucreYuzde(3750) == 40 && Robot::hucreYuzde(3700) == 30);
    // motor pili bitmek üzere (hücre başına 3,0 V): üç saniye sürerse yürüme durur, geri de gitmez
    ist(r, "/api/sur?sol=50&sag=50&ms=5000"); d.ilerle(r, 300); BEKLE(d.mSol > 0);
    d.pilCikis[1] = 1200; d.ilerle(r, 2500);
    BEKLE(d.mSol > 0 && !r.pilKritik());                   // anlık düşüş (motor kalkışı) durdurmaz
    ist(r, "/api/dur"); d.ilerle(r, 12000);                // ölçüm yumuşatıldığı için düşüş birkaç saniyede görülür
    BEKLE(r.pilKritik() && r.pilYuzde(1) == 0);
    BEKLE(icerir(ist(r, "/api/sur?sol=50&sag=50&ms=500"), "\"engel\":\"pil\"")); d.ilerle(r, 200);
    BEKLE(d.mSol == 0 && std::string(r.engelNedeni()) == "pil");
    BEKLE(icerir(ist(r, "/api/sur?sol=-40&sag=-40&ms=500"), "\"engel\":\"pil\"") && icerir(ist(r, "/api/durum"), "\"pilKritik\":true"));
    // koruma kapatılınca yürür
    ist(r, "/api/ayar?pil.koruma=0"); d.ilerle(r, 700);
    BEKLE(!r.pilKritik() && !icerir(ist(r, "/api/sur?sol=40&sag=40&ms=500"), "engel")); d.ilerle(r, 200); BEKLE(d.mSol > 0);
    ist(r, "/api/dur"); ist(r, "/api/ayar?pil.koruma=1"); d.pilCikis[1] = 1500; d.ilerle(r, 25000);
    BEKLE(!r.pilKritik() && abs(r.pilMv(1) - 7500) <= 5 && r.pilYuzde(1) >= 39 && r.pilYuzde(1) <= 40);
    // ölçer açık ama kablo takılı değil (0 V civarı): bitmiş pil sayılmaz, yürümeyi engellemez
    d.pilCikis[0] = 20; d.ilerle(r, 8000);
    BEKLE(!r.pilKritik() && r.pilYuzde(0) == 0);
    // başka bölme oranı ve pil sayısı
    ist(r, "/api/ayar?pil.oran=110&pil.hucre=3"); d.pilCikis[0] = 1090; d.ilerle(r, 40000);
    BEKLE(abs(r.pilMv(0) - 11990) <= 6 && r.pilYuzde(0) >= 78 && r.pilYuzde(0) <= 80);
    // ayarlar kalıcı
    BEKLE(icerir(d.kayit, "pil.oran=110") && icerir(d.kayit, "pil.e=1"));
  }

  printf("\n%d denetimden %d hata\n", adet, hata);
  return hata ? 1 : 0;
}
