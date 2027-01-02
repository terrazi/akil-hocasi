// Köpek robot benzetimi: gövde ve göz kartlarının çekirdek kodunu bilgisayarda, gerçek ağ kapılarıyla çalıştırır.
// Telefon uygulaması gerçek robot yerine buna bağlanarak sınanır.
//   ./benzetim [--govde 8080] [--goz 8081] [--akis 8082] [--kareler klasör] [--ayar klasör]
// Ses ve komut kapıları kartlardakiyle aynıdır: 5000 duyuru, 5001 komut, 5005 mikrofon, 5006 hoparlör.
#include <arpa/inet.h>
#include <fcntl.h>
#include <netinet/in.h>
#include <poll.h>
#include <signal.h>
#include <sys/socket.h>
#include <unistd.h>

#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>

#include "../src/govde/cekirdek.h"
#include "../src/goz/gozcekirdek.h"

using namespace kopek;

static uint32_t simdi() {
  static auto bas = std::chrono::steady_clock::now();
  return (uint32_t)std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - bas).count() + 1000;
}
static std::string dosyaOku(const std::string& yol) {
  std::ifstream f(yol, std::ios::binary);
  std::stringstream s;
  s << f.rdbuf();
  return s.str();
}

static int kapiGovde = 8080, kapiGoz = 8081, kapiAkis = 8082;
// Robotun odadaki yeri (yalnız benzetimde; gerçek robot yerini bilmez): tekerlek gücünden hesaplanır, sınamalar buradan bakar.
// x sağa, y ileriye (santim); yön derece, 0 ileri, artı sağa. Hızlar telefonun varsayılan ayarlarıyla aynı kabul edilir:
// yüzde 60 güçte saniyede 25 cm (yüzde 100'de 41,7 cm), yerinde tam tur yüzde 70 güçte 1,8 saniye (yüzde 100'de saniyede 285,7 derece).
static double konumX = 0, konumY = 0, konumYon = 0;
static const double HIZ_CM_SN_100 = 25.0 / 0.60, DONUS_DERECE_SN_100 = 360.0 / 1.8 / 0.70;
static int motorAlt = 90;  // tekerleği döndüren en düşük güç (kartın ayarı)
static double gucYuzdesi(int duty) {
  int m = duty < 0 ? -duty : duty;
  if (m <= motorAlt) return 0;
  double y = (m - motorAlt) * 100.0 / (255 - motorAlt);
  return duty < 0 ? -y : y;
}
// Benzetim odası ve ölçerler (sınamalar açar): dikdörtgen bir oda; ön mesafe ölçer robotun 12 cm önünde, köşe ölçerleri
// ön köşelerde 45 derece dışa bakar ve 12 santimden yakındaki duvarı görür. Varsayılan: ölçer yok, oda sınırsız.
static bool benzTof = false, benzKose = false;
static int benzPil[2] = {-1, -1}, benzMik[2] = {62, 31};  // mikrofon seviyeleri (akış açıkken)
static double odaX1 = -1e9, odaY1 = -1e9, odaX2 = 1e9, odaY2 = 1e9;
static double duvaraUzaklik(double x, double y, double yonDerece) {
  const double r = yonDerece * M_PI / 180, dx = sin(r), dy = cos(r);
  double tx = dx > 1e-9 ? (odaX2 - x) / dx : dx < -1e-9 ? (odaX1 - x) / dx : 1e18;
  double ty = dy > 1e-9 ? (odaY2 - y) / dy : dy < -1e-9 ? (odaY1 - y) / dy : 1e18;
  double t = tx < ty ? tx : ty;
  return t < 0 ? 0 : t;
}
static double onUzaklikCm() {
  const double r = konumYon * M_PI / 180;
  return duvaraUzaklik(konumX + 12 * sin(r), konumY + 12 * cos(r), konumYon);
}
static bool koseDolu(int taraf) {  // 0 sol, 1 sağ
  const double r = konumYon * M_PI / 180, yan = taraf == 0 ? -8 : 8;
  const double x = konumX + 10 * sin(r) + yan * cos(r), y = konumY + 10 * cos(r) - yan * sin(r);
  return duvaraUzaklik(x, y, konumYon + (taraf == 0 ? -45 : 45)) < 12;
}
static void konumIlerlet(int sol, int sag, double sn) {
  const double s = gucYuzdesi(sol), g = gucYuzdesi(sag);
  const double hiz = (s + g) / 2 * HIZ_CM_SN_100 / 100, donus = (s - g) / 2 * DONUS_DERECE_SN_100 / 100;
  konumYon += donus * sn;
  const double r = konumYon * M_PI / 180;
  konumX += hiz * sn * sin(r);
  konumY += hiz * sn * cos(r);
}
static std::string kareKlasor = "test_pc/kareler", ayarKlasor = "/tmp";

// ------------------------------------------------------------------ sahte gövde donanımı
struct BenzGovde : Donanim {
  int motor[2] = {0, 0}, frekans = 0, us[SERVO_SAYISI] = {0, 0, 0, 0}, isik[ISIK_SAYISI] = {0, 0, 0};
  // hoparlör: karttaki gibi 8 bit, 2 saniyelik tampon, 80 ms ön bellek
  std::vector<uint8_t> tampon, calinan;
  bool caliyor = false;
  uint32_t sonYazma = 0, sonTuketim = 0;
  long tasan = 0;
  int ses = 80, tepe = 0;
  bool mik = false;
  sockaddr_in mikHedef{};
  int mikKazanc = 4;
  long mikPaket = 0;
  bool yeniden = false;

  uint32_t simdiMs() override { return simdi(); }
  void motorYaz(int s, int g) override { motor[0] = s; motor[1] = g; }
  void motorFrekans(int hz) override { frekans = hz; }
  void servoYaz(int k, int u) override { us[k] = u; }
  void isikYaz(int n, int p) override { isik[n] = p; }
  bool ayarOku(std::string& m) override { m = dosyaOku(ayarKlasor + "/benzetim-govde-ayar.txt"); return !m.empty(); }
  void ayarYaz(const std::string& m) override { std::ofstream(ayarKlasor + "/benzetim-govde-ayar.txt", std::ios::binary) << m; }
  int hoparlorBosYer() override { return 32767 - (int)tampon.size(); }
  void hoparlorYaz(const int16_t* o, int n) override {
    for (int i = 0; i < n; i++) {
      if (tampon.size() >= 32767) { tasan += n - i; break; }
      int v = 128 + (((int)o[i] * ses / 100) >> 8);
      tampon.push_back((uint8_t)(v < 0 ? 0 : (v > 255 ? 255 : v)));
    }
    sonYazma = simdi();
  }
  void hoparlorTemizle() override { tampon.clear(); caliyor = false; }
  int hoparlorBekleyenMs() override { return (int)tampon.size() * 1000 / ORNEK_HIZI; }
  int hoparlorSeviye() override { int v = tepe * 2; tepe = 0; return v > 255 ? 255 : v; }
  void hoparlorSes(int y) override { ses = y; }
  bool mikAkisi(bool ac, const std::string& ip, int kapi, int kazanc) override {
    if (!ac) { mik = false; return true; }
    if (kapi > 0) {
      mikHedef = {};
      mikHedef.sin_family = AF_INET;
      mikHedef.sin_port = htons(kapi);
      if (inet_pton(AF_INET, ip.c_str(), &mikHedef.sin_addr) != 1) return false;
    }
    mikKazanc = kazanc;
    mik = true;
    return true;
  }
  void mikSeviye(int& s, int& g) override { s = mik ? benzMik[0] : 0; g = mik ? benzMik[1] : 0; }
  bool agBagli() override { return true; }
  std::string ekDurum() override {
    return "\"ag\":{\"durum\":\"bagli\",\"ssid\":\"Benzetim\",\"ip\":\"127.0.0.1\",\"rssi\":-40,\"apAcik\":false,\"apAd\":\"Kopek-0000\",\"apIp\":\"\",\"apIstemci\":0},"
           "\"sistem\":{\"bellek\":200000,\"enAzBellek\":180000,\"sifirlama\":\"acilis\",\"cokme\":0,\"servoKarti\":true,\"mikrofon\":true,\"mikHata\":0,\"benzetim\":true}";
  }
  void yenidenBaslat() override { yeniden = true; }
  int onMesafeMm() override {
    if (!benzTof) return -1;
    double cm = onUzaklikCm();
    return cm > 200 ? 8190 : (int)(cm * 10);  // gerçek ölçer gibi: iki metreden uzağı "menzil dışı" verir
  }
  bool koseHam(int taraf) override { return !(benzKose && koseDolu(taraf)); }  // modül engelde düşük seviye verir
  int pilOlcerMv(int hat) override { return benzPil[hat]; }

  void tuket() {  // gerçek zamanlı çalma
    uint32_t t = simdi();
    size_t adet = (size_t)(t - sonTuketim) * ORNEK_HIZI / 1000;
    if (adet == 0) return;
    sonTuketim += (uint32_t)(adet * 1000 / ORNEK_HIZI);
    if (!caliyor) {
      if (tampon.size() >= 1280 || (!tampon.empty() && t - sonYazma > 120)) caliyor = true;
      else return;
    }
    if (adet >= tampon.size()) { adet = tampon.size(); caliyor = false; }
    for (size_t i = 0; i < adet; i++) {
      int g = abs((int)tampon[i] - 128);
      if (g > tepe) tepe = g;
    }
    if (calinan.size() < 16000 * 120) calinan.insert(calinan.end(), tampon.begin(), tampon.begin() + adet);
    tampon.erase(tampon.begin(), tampon.begin() + adet);
  }
};

// ------------------------------------------------------------------ sahte göz donanımı
struct BenzGoz : GozDonanim {
  int kamera[G_SAYI] = {0}, flas = 0;
  uint32_t simdiMs() override { return simdi(); }
  bool kameraUygula(int no, int v) override { kamera[no] = v; return true; }
  void flasYaz(int d) override { flas = d; }
  bool ayarOku(std::string& m) override { m = dosyaOku(ayarKlasor + "/benzetim-goz-ayar.txt"); return !m.empty(); }
  void ayarYaz(const std::string& m) override { std::ofstream(ayarKlasor + "/benzetim-goz-ayar.txt", std::ios::binary) << m; }
  std::string ekDurum() override {
    char b[300];
    snprintf(b, sizeof b,
             "\"ag\":{\"durum\":\"bagli\",\"ssid\":\"Benzetim\",\"ip\":\"127.0.0.1\",\"rssi\":-45},\"govde\":{\"ip\":\"127.0.0.1:%d\"},"
             "\"sistem\":{\"bellek\":150000,\"enAzBellek\":120000,\"psram\":3000000,\"sifirlama\":\"acilis\",\"cokme\":0,\"kamera\":true,\"kameraHata\":0,\"benzetim\":true}",
             kapiGovde);
    return b;
  }
  void yenidenBaslat() override {}
};

static BenzGovde gd;
static Robot robot(gd);
static BenzGoz zd;
static Goz goz(zd);
static std::string kayitliAg[3];

static std::string kare(int n) {
  static std::string bellek[KARE_BOYUT_SAYISI][4];
  int b = goz.ayar(G_BOYUT);
  if (bellek[b][n % 4].empty()) bellek[b][n % 4] = dosyaOku(kareKlasor + "/kare_" + std::to_string(b) + "_" + std::to_string(n % 4) + ".jpg");
  return bellek[b][n % 4];
}

// ------------------------------------------------------------------ ağ yardımcıları
static int dinle(int kapi, bool tcp) {
  int s = socket(AF_INET, tcp ? SOCK_STREAM : SOCK_DGRAM, 0);
  int bir = 1;
  setsockopt(s, SOL_SOCKET, SO_REUSEADDR, &bir, sizeof bir);
  if (!tcp) setsockopt(s, SOL_SOCKET, SO_BROADCAST, &bir, sizeof bir);
  sockaddr_in a{};
  a.sin_family = AF_INET;
  a.sin_port = htons(kapi);
  a.sin_addr.s_addr = htonl(INADDR_ANY);
  if (bind(s, (sockaddr*)&a, sizeof a) != 0) { fprintf(stderr, "kapı %d açılamadı\n", kapi); exit(2); }
  if (tcp) listen(s, 16);
  fcntl(s, F_SETFL, fcntl(s, F_GETFL) | O_NONBLOCK);
  return s;
}
static bool hepsiniYaz(int s, const char* v, size_t n) {
  while (n > 0) {
    ssize_t y = send(s, v, n, MSG_NOSIGNAL);
    if (y <= 0) return false;
    v += y;
    n -= (size_t)y;
  }
  return true;
}
static void cevapla(int s, int kod, const char* tur, const std::string& govde) {
  char b[200];
  int n = snprintf(b, sizeof b, "HTTP/1.1 %d %s\r\nContent-Type: %s\r\nContent-Length: %zu\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
                   kod, kod == 200 ? "OK" : "Hata", tur, govde.size());
  if (hepsiniYaz(s, b, (size_t)n)) hepsiniYaz(s, govde.data(), govde.size());
}
// İstek satırındaki adresi okur ("GET /yol?x=1 HTTP/1.1")
static bool istekOku(int s, std::string& url) {
  timeval z{1, 0};
  setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &z, sizeof z);
  setsockopt(s, SOL_SOCKET, SO_SNDTIMEO, &z, sizeof z);
  std::string b;
  char p[1024];
  while (b.find("\r\n\r\n") == std::string::npos && b.size() < 4096) {
    ssize_t n = recv(s, p, sizeof p, 0);
    if (n <= 0) return false;
    b.append(p, (size_t)n);
  }
  if (b.compare(0, 4, "GET ") != 0) return false;
  size_t e = b.find(' ', 4);
  if (e == std::string::npos) return false;
  url = b.substr(4, e - 4);
  return true;
}

static std::string wavYap(const std::vector<uint8_t>& o) {
  std::string w = "RIFF";
  auto u32 = [&](uint32_t v) { w.append((const char*)&v, 4); };
  auto u16 = [&](uint16_t v) { w.append((const char*)&v, 2); };
  u32(36 + (uint32_t)o.size());
  w += "WAVEfmt ";
  u32(16); u16(1); u16(1); u32(ORNEK_HIZI); u32(ORNEK_HIZI); u16(1); u16(8);
  w += "data";
  u32((uint32_t)o.size());
  w.append((const char*)o.data(), o.size());
  return w;
}

static void govdeIstegi(int s, const std::string& ip) {
  std::string url, yol, c;
  Param p;
  if (!istekOku(s, url) || !urlAyir(url, yol, p)) { cevapla(s, 400, "application/json", hataJson("istek anlaşılamadı")); return; }
  if (yol == "/") { cevapla(s, 200, "text/plain; charset=utf-8", "Köpek robot benzetimi (gövde). Deneme sayfası yalnızca gerçek kartta bulunur.\n"); return; }
  if (yol == "/benzetim/durum") {  // ham donanım durumu: sınamalar buradan bakar
    char b[640];
    snprintf(b, sizeof b,
             "{\"motor\":[%d,%d],\"servo\":[%d,%d,%d,%d],\"isik\":[%d,%d,%d],\"frekans\":%d,\"hoparlorCalinan\":%zu,\"hoparlorBekleyen\":%zu,"
             "\"hoparlorTasan\":%ld,\"hoparlorSes\":%d,\"mikPaket\":%ld,\"mikKazanc\":%d,\"flas\":%d,\"x\":%.1f,\"y\":%.1f,\"yon\":%.1f}",
             gd.motor[0], gd.motor[1], gd.us[0], gd.us[1], gd.us[2], gd.us[3], gd.isik[0], gd.isik[1], gd.isik[2], gd.frekans,
             gd.calinan.size(), gd.tampon.size(), gd.tasan, gd.ses, gd.mikPaket, gd.mikKazanc, zd.flas, konumX, konumY, konumYon);
    cevapla(s, 200, "application/json", b);
    return;
  }
  if (yol == "/benzetim/olcer") {  // ölçerleri ve odanın duvarlarını ayarlar: tof, kose (0/1), pilE, pilM (ölçer çıkışı, mV; -1 yok), x1, y1, x2, y2 (cm)
    if (p.count("tof")) benzTof = atoi(p["tof"].c_str()) != 0;
    if (p.count("kose")) benzKose = atoi(p["kose"].c_str()) != 0;
    if (p.count("pilE")) benzPil[0] = atoi(p["pilE"].c_str());
    if (p.count("pilM")) benzPil[1] = atoi(p["pilM"].c_str());
    if (p.count("mikSol")) benzMik[0] = atoi(p["mikSol"].c_str());
    if (p.count("mikSag")) benzMik[1] = atoi(p["mikSag"].c_str());
    if (p.count("x1")) odaX1 = atof(p["x1"].c_str());
    if (p.count("y1")) odaY1 = atof(p["y1"].c_str());
    if (p.count("x2")) odaX2 = atof(p["x2"].c_str());
    if (p.count("y2")) odaY2 = atof(p["y2"].c_str());
    cevapla(s, 200, "application/json", "{\"tamam\":true}");
    return;
  }
  if (yol == "/benzetim/konum") {  // robotu odada bir yere koyar (sınamalar için): x, y santim, yon derece
    if (p.count("x")) konumX = atof(p["x"].c_str());
    if (p.count("y")) konumY = atof(p["y"].c_str());
    if (p.count("yon")) konumYon = atof(p["yon"].c_str());
    cevapla(s, 200, "application/json", "{\"tamam\":true}");
    return;
  }
  if (yol == "/benzetim/hoparlor") {  // o ana kadar çalınan ses (8 bit WAV); "sil" ile sıfırlanır
    cevapla(s, 200, "audio/wav", wavYap(gd.calinan));
    if (p.count("sil")) { gd.calinan.clear(); gd.tasan = 0; }
    return;
  }
  if (yol == "/api/wifi") {
    if (p.count("tara")) { cevapla(s, 200, "application/json", "{\"tamam\":true,\"aglar\":[{\"ssid\":\"Benzetim\",\"rssi\":-40,\"sifreli\":true},{\"ssid\":\"Komsu\",\"rssi\":-78,\"sifreli\":true}]}"); return; }
    int sira = p.count("sira") ? atoi(p["sira"].c_str()) : 0;
    if (sira < 0 || sira > 2) sira = 0;
    if (p.count("sil")) kayitliAg[sira].clear();
    else if (p.count("ssid")) {
      const std::string& sf = p["sifre"];
      if (p["ssid"].empty() || p["ssid"].size() > 32 || sf.size() > 63 || (!sf.empty() && sf.size() < 8)) {
        cevapla(s, 400, "application/json", hataJson("ağ adı 1-32, şifre 8-63 karakter olmalı"));
        return;
      }
      kayitliAg[sira] = p["ssid"];
    }
    c = "{\"tamam\":true,\"durum\":\"bagli\",\"kayitli\":[";
    for (int i = 0; i < 3; i++) c += std::string(i ? "," : "") + "\"" + jsonKacis(kayitliAg[i]) + "\"";
    cevapla(s, 200, "application/json", c + "]}");
    return;
  }
  int kod = robot.istek(yol, p, ip, c);
  cevapla(s, kod, "application/json; charset=utf-8", c);
}

static void gozIstegi(int s, const std::string& ip) {
  static int sayac = 0;
  std::string url, yol, c;
  Param p;
  if (!istekOku(s, url) || !urlAyir(url, yol, p)) { cevapla(s, 400, "application/json", hataJson("istek anlaşılamadı")); return; }
  if (yol == "/") { cevapla(s, 200, "text/plain; charset=utf-8", "Köpek robot benzetimi (göz).\n"); return; }
  if (yol == "/foto") { cevapla(s, 200, "image/jpeg", kare(sayac++)); return; }
  if (yol == "/api/wifi") { cevapla(s, 200, "application/json", "{\"tamam\":true,\"durum\":\"bagli\",\"kayitli\":[\"Benzetim\",\"\",\"\"]}"); return; }
  int kod = goz.istek(yol, p, ip, c);
  cevapla(s, kod, "application/json; charset=utf-8", c);
}

struct Izleyici {
  int s;
  uint32_t son;
  int n;
};

int main(int argc, char** argv) {
  for (int i = 1; i + 1 < argc; i += 2) {
    std::string a = argv[i];
    if (a == "--govde") kapiGovde = atoi(argv[i + 1]);
    else if (a == "--goz") kapiGoz = atoi(argv[i + 1]);
    else if (a == "--akis") kapiAkis = atoi(argv[i + 1]);
    else if (a == "--kareler") kareKlasor = argv[i + 1];
    else if (a == "--ayar") ayarKlasor = argv[i + 1];
  }
  signal(SIGPIPE, SIG_IGN);
  int tGovde = dinle(kapiGovde, true), tGoz = dinle(kapiGoz, true), tAkis = dinle(kapiAkis, true);
  int uKomut = dinle(KAPI_KOMUT, false), uHoparlor = dinle(KAPI_HOPARLOR, false);
  int uGiden = socket(AF_INET, SOCK_DGRAM, 0);
  int bir = 1;
  setsockopt(uGiden, SOL_SOCKET, SO_BROADCAST, &bir, sizeof bir);

  gd.sonTuketim = simdi();
  robot.basla();
  goz.akisKapisiAta(kapiAkis);
  goz.basla();
  printf("Benzetim hazır: gövde http %d, göz http %d, yayın %d\n", kapiGovde, kapiGoz, kapiAkis);
  fflush(stdout);

  std::vector<Izleyici> izleyiciler;
  uint32_t sonDuyuru = 0, sonMik = simdi(), sonGoz = 0;
  uint16_t mikSira = 0;
  double fazSol = 0, fazSag = 0;
  char b[2048];
  while (!gd.yeniden) {
    pollfd pf[5] = {{tGovde, POLLIN, 0}, {tGoz, POLLIN, 0}, {tAkis, POLLIN, 0}, {uKomut, POLLIN, 0}, {uHoparlor, POLLIN, 0}};
    poll(pf, 5, 2);
    uint32_t t = simdi();
    {  // tekerlek gücünden robotun yerini ilerlet
      static uint32_t sonKonum = t;
      if (t != sonKonum) {
        konumIlerlet(gd.motor[0], gd.motor[1], (t - sonKonum) / 1000.0);
        sonKonum = t;
      }
    }
    sockaddr_in kim{};
    socklen_t kl = sizeof kim;

    for (int i = 0; i < 2; i++) {  // HTTP: gövde ve göz
      for (;;) {
        kl = sizeof kim;
        int s = accept(i == 0 ? tGovde : tGoz, (sockaddr*)&kim, &kl);
        if (s < 0) break;
        fcntl(s, F_SETFL, fcntl(s, F_GETFL) & ~O_NONBLOCK);
        char ip[32];
        inet_ntop(AF_INET, &kim.sin_addr, ip, sizeof ip);
        if (i == 0) govdeIstegi(s, ip);
        else gozIstegi(s, ip);
        close(s);
      }
    }
    for (;;) {  // canlı yayın izleyicileri
      int s = accept(tAkis, nullptr, nullptr);
      if (s < 0) break;
      fcntl(s, F_SETFL, fcntl(s, F_GETFL) & ~O_NONBLOCK);
      std::string url;
      const char* bas = "HTTP/1.1 200 OK\r\nContent-Type: multipart/x-mixed-replace;boundary=kare\r\nCache-Control: no-store\r\n\r\n";
      if (istekOku(s, url) && url.compare(0, 7, "/stream") == 0 && hepsiniYaz(s, bas, strlen(bas))) {
        izleyiciler.push_back({s, 0, 0});
        goz.izleyiciDegisti(1);
      } else {
        close(s);
      }
    }
    for (size_t i = 0; i < izleyiciler.size();) {
      Izleyici& z = izleyiciler[i];
      if (t - z.son >= (uint32_t)goz.kareAraligiMs()) {
        z.son = t;
        std::string k = kare(z.n++);
        int n = snprintf(b, sizeof b, "\r\n--kare\r\nContent-Type: image/jpeg\r\nContent-Length: %zu\r\n\r\n", k.size());
        if (!hepsiniYaz(z.s, b, (size_t)n) || !hepsiniYaz(z.s, k.data(), k.size())) {
          close(z.s);
          izleyiciler.erase(izleyiciler.begin() + (long)i);
          goz.izleyiciDegisti(-1);
          continue;
        }
        goz.kareGonderildi((int)k.size());
      }
      i++;
    }
    for (int i = 0; i < 20; i++) {  // hızlı komutlar
      kl = sizeof kim;
      ssize_t n = recvfrom(uKomut, b, sizeof b - 1, 0, (sockaddr*)&kim, &kl);
      if (n <= 0) break;
      b[n] = 0;
      char ip[32];
      inet_ntop(AF_INET, &kim.sin_addr, ip, sizeof ip);
      std::string c;
      robot.istekUrl(b, ip, c);
      if (strstr(b, "y=1")) sendto(uKomut, c.data(), c.size(), 0, (sockaddr*)&kim, kl);
    }
    for (int i = 0; i < 50; i++) {  // hoparlör sesi
      ssize_t n = recvfrom(uHoparlor, b, sizeof b, 0, nullptr, nullptr);
      if (n < 8) break;
      if (b[0] != 'K' || b[1] != 'H') continue;
      int adet = (uint8_t)b[6] | ((uint8_t)b[7] << 8);
      if (adet > (n - 8) / 2) adet = (int)(n - 8) / 2;
      if (b[2] & 1) gd.hoparlorTemizle();
      if (adet > 0) gd.hoparlorYaz((const int16_t*)(b + 8), adet);
    }
    gd.tuket();
    while (t - sonMik >= 20) {  // mikrofon: sol kulakta 440 Hz, sağ kulakta 660 Hz deneme sesi
      sonMik += 20;
      if (!gd.mik) continue;
      uint8_t paket[8 + PAKET_ORNEK * 4] = {'K', 'M', (uint8_t)((gd.caliyor ? 1 : 0) | (gd.motor[0] || gd.motor[1] ? 2 : 0)), 2,
                                            (uint8_t)(mikSira & 0xFF), (uint8_t)(mikSira >> 8), PAKET_ORNEK & 0xFF, PAKET_ORNEK >> 8};
      mikSira++;
      int16_t* o = (int16_t*)(paket + 8);
      double kazanc = 500.0 * (1 << gd.mikKazanc);
      for (int i = 0; i < PAKET_ORNEK; i++) {
        fazSol += 2 * M_PI * 440 / ORNEK_HIZI;
        fazSag += 2 * M_PI * 660 / ORNEK_HIZI;
        o[2 * i] = (int16_t)(sin(fazSol) * kazanc);
        o[2 * i + 1] = (int16_t)(sin(fazSag) * kazanc * 0.5);
      }
      sendto(uGiden, paket, sizeof paket, 0, (sockaddr*)&gd.mikHedef, sizeof gd.mikHedef);
      gd.mikPaket++;
    }
    if (t - sonDuyuru >= 2000) {
      sonDuyuru = t;
      sockaddr_in h{};
      h.sin_family = AF_INET;
      h.sin_port = htons(KAPI_DUYURU);
      int n = snprintf(b, sizeof b, "KOPEK1 govde 127.0.0.1:%d %s %s", kapiGovde, SURUM, robot.ad().c_str());
      int m = snprintf(b + 200, sizeof b - 200, "KOPEK1 goz 127.0.0.1:%d %s", kapiGoz, GOZ_SURUM);
      for (const char* adres : {"127.0.0.1", "255.255.255.255"}) {
        inet_pton(AF_INET, adres, &h.sin_addr);
        sendto(uGiden, b, (size_t)n, 0, (sockaddr*)&h, sizeof h);
        sendto(uGiden, b + 200, (size_t)m, 0, (sockaddr*)&h, sizeof h);
      }
    }
    if (t - sonGoz >= 30000 || sonGoz == 0) {  // göz kartı gövdeye kendini bildirir
      sonGoz = t;
      std::string c;
      robot.istekUrl("/api/goz?ip=127.0.0.1:" + std::to_string(kapiGoz), "127.0.0.1", c);
    }
    robot.guncelle();
    goz.guncelle();
  }
  return 0;
}
