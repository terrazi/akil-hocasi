// Köpek robot — göz kartı (ESP32-CAM, AI-Thinker) donanım katmanı.
// Görüntüyü telefona yayınlar; ağ bilgisini gövde kartından kendisi öğrenir.
#include <Arduino.h>
#include <ESPmDNS.h>
#include <HTTPClient.h>
#include <HTTPUpdateServer.h>
#include <Preferences.h>
#include <Ticker.h>
#include <Update.h>
#include <WebServer.h>
#include <WiFi.h>
#include <esp_camera.h>
#include <esp_system.h>
#include <lwip/sockets.h>

#include "akis.h"
#include "gozcekirdek.h"
#include "sayfa.h"

using namespace kopek;

// ------------------------------------------------------------------ pinler (AI-Thinker ESP32-CAM)
static const int P_FLAS = 4, P_DURUM_LED = 33;  // durum lambası ters çalışır (LOW = yanık)
static const int FLAS_KANAL = 7;                 // kameranın saat üretecinden uzak bir PWM kanalı

static WebServer sunucu(KAPI_GOZ_HTTP);
static HTTPUpdateServer guncelleyici;
static Preferences kayit;
static Ticker bekciSaati;

bool kameraVar = false;       // akis.cpp de kullanır
volatile int kameraHata = 0;
static volatile uint32_t sonDongu = 0;
static int cokmeSayisi = 0;
static const char* sifirlamaNedeni = "bilinmiyor";
static uint32_t yenidenZamani = 0;

// ------------------------------------------------------------------ kamera
static const framesize_t BOYUT[KARE_BOYUT_SAYISI] = {FRAMESIZE_QQVGA, FRAMESIZE_QVGA, FRAMESIZE_CIF, FRAMESIZE_VGA,
                                                     FRAMESIZE_SVGA,  FRAMESIZE_XGA,  FRAMESIZE_UXGA};

static bool kameraBasla() {
  bool psram = psramFound();
  camera_config_t c = {};
  c.ledc_channel = LEDC_CHANNEL_0;
  c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 5;
  c.pin_d1 = 18;
  c.pin_d2 = 19;
  c.pin_d3 = 21;
  c.pin_d4 = 36;
  c.pin_d5 = 39;
  c.pin_d6 = 34;
  c.pin_d7 = 35;
  c.pin_xclk = 0;
  c.pin_pclk = 22;
  c.pin_vsync = 25;
  c.pin_href = 23;
  c.pin_sccb_sda = 26;
  c.pin_sccb_scl = 27;
  c.pin_pwdn = 32;
  c.pin_reset = -1;
  c.xclk_freq_hz = 20000000;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = psram ? FRAMESIZE_UXGA : FRAMESIZE_SVGA;  // en büyük boyuta göre yer ayrılır
  c.jpeg_quality = 10;
  c.fb_count = psram ? 2 : 1;
  c.fb_location = psram ? CAMERA_FB_IN_PSRAM : CAMERA_FB_IN_DRAM;
  c.grab_mode = psram ? CAMERA_GRAB_LATEST : CAMERA_GRAB_WHEN_EMPTY;
  return esp_camera_init(&c) == ESP_OK;
}

class GozKarti : public GozDonanim {
 public:
  uint32_t simdiMs() override { return millis(); }
  bool kameraUygula(int no, int v) override {
    if (!kameraVar) return true;  // kamera yokken ayar yine de saklanır
    sensor_t* s = esp_camera_sensor_get();
    if (!s) return false;
    switch (no) {
      case G_BOYUT:
        if (!psramFound() && v > 4) return false;
        return s->set_framesize(s, BOYUT[v]) == 0;
      case G_KALITE: return s->set_quality(s, v) == 0;
      case G_AYNA: return s->set_hmirror(s, v) == 0;
      case G_CEVIR: return s->set_vflip(s, v) == 0;
      case G_PARLAK: return s->set_brightness(s, v) == 0;
      case G_KONTRAST: return s->set_contrast(s, v) == 0;
      case G_DOYGUN: return s->set_saturation(s, v) == 0;
      case G_EFEKT: return s->set_special_effect(s, v) == 0;
      case G_BD: return s->set_whitebal(s, v) == 0 && s->set_awb_gain(s, v) == 0;
      case G_BDKIP: return s->set_wb_mode(s, v) == 0;
      case G_OTOPOZ: return s->set_exposure_ctrl(s, v) == 0;
      case G_POZ: return s->set_aec_value(s, v) == 0;
      case G_POZDUZEY: return s->set_ae_level(s, v) == 0;
      case G_GECE: return s->set_aec2(s, v) == 0;
      case G_OTOKAZANC: return s->set_gain_ctrl(s, v) == 0;
      case G_KAZANC: return s->set_agc_gain(s, v) == 0;
      case G_KAZANCTAVAN: return s->set_gainceiling(s, (gainceiling_t)v) == 0;
      case G_MERCEK: return s->set_lenc(s, v) == 0;
      case G_PIKSEL: return s->set_bpc(s, v) == 0 && s->set_wpc(s, v) == 0;
      default: return true;
    }
  }
  void flasYaz(int duzey) override { ledcWrite(P_FLAS, duzey); }
  bool ayarOku(std::string& m) override {
    String s = kayit.getString("ayar", "");
    m = s.c_str();
    return s.length() > 0;
  }
  void ayarYaz(const std::string& m) override { kayit.putString("ayar", m.c_str()); }
  std::string ekDurum() override;
  void yenidenBaslat() override { yenidenZamani = millis() + 500; }
};

static GozKarti donanim;
Goz goz(donanim);

// ------------------------------------------------------------------ ağ
struct AgKaydi { String ssid, sifre; };
static AgKaydi aglar[3];
static SemaphoreHandle_t agKilit;
static volatile bool govdeAginda = false, agYenile = false;
static String govdeIp;  // agKilit ile korunur
static char agDurumu[64] = "basliyor";  // başka görevden okunur: sabit boyutlu tutulur
static void agDurumAta(const String& m) {
  strncpy(agDurumu, m.c_str(), sizeof agDurumu - 1);
  agDurumu[sizeof agDurumu - 1] = 0;
}

static void aglariOku() {
  Preferences p;
  p.begin("ag", true);
  for (int i = 0; i < 3; i++) {
    aglar[i].ssid = p.getString((String("s") + i).c_str(), "");
    aglar[i].sifre = p.getString((String("p") + i).c_str(), "");
  }
  p.end();
}
static void aglariYaz() {
  Preferences p;
  p.begin("ag", false);
  for (int i = 0; i < 3; i++) {
    p.putString((String("s") + i).c_str(), aglar[i].ssid);
    p.putString((String("p") + i).c_str(), aglar[i].sifre);
  }
  p.end();
}

static bool baglan(const String& ssid, const String& sifre, uint32_t sureMs) {
  agDurumAta("deniyor: " + ssid);
  WiFi.disconnect();
  WiFi.begin(ssid.c_str(), sifre.c_str());
  uint32_t bas = millis();
  while (millis() - bas < sureMs) {
    if (WiFi.status() == WL_CONNECTED) return true;
    digitalWrite(P_DURUM_LED, (millis() / 250) % 2 ? LOW : HIGH);
    vTaskDelay(pdMS_TO_TICKS(100));
  }
  return false;
}

static String adresAl(const String& adres) {
  HTTPClient h;
  h.setConnectTimeout(2500);
  h.setTimeout(2500);
  String c;
  if (h.begin(adres)) {
    if (h.GET() == 200) c = h.getString();
    h.end();
  }
  return c;
}

// Gövdeden ağ listesini alır; liste değiştiyse saklar ve true döner.
static bool agBilgisiAl() {
  String c = adresAl("http://192.168.4.1/api/agbilgi");
  std::vector<std::pair<std::string, std::string>> yeni;
  std::string apSifre;
  if (!c.length() || !agBilgisiCoz(c.c_str(), yeni, apSifre)) return false;
  if (!apSifre.empty()) goz.apSifreAta(apSifre);
  bool degisti = false;
  xSemaphoreTake(agKilit, portMAX_DELAY);
  for (int i = 0; i < 3; i++) {
    String s = i < (int)yeni.size() ? yeni[i].first.c_str() : "", p = i < (int)yeni.size() ? yeni[i].second.c_str() : "";
    if (i < (int)yeni.size() && (aglar[i].ssid != s || aglar[i].sifre != p)) {
      aglar[i].ssid = s;
      aglar[i].sifre = p;
      degisti = true;
    }
  }
  if (degisti) aglariYaz();
  xSemaphoreGive(agKilit);
  return degisti;
}

static void agGorevi(void*) {
  int soket = socket(AF_INET, SOCK_DGRAM, 0);
  struct sockaddr_in a = {};
  a.sin_family = AF_INET;
  a.sin_port = htons(KAPI_GOZ_DUYURU);
  a.sin_addr.s_addr = htonl(INADDR_ANY);
  bind(soket, (struct sockaddr*)&a, sizeof a);
  int bir = 1;
  setsockopt(soket, SOL_SOCKET, SO_BROADCAST, &bir, sizeof bir);
  for (;;) {
    agYenile = false;
    bool bagli = false;
    govdeAginda = false;
    AgKaydi kopya[3];
    xSemaphoreTake(agKilit, portMAX_DELAY);
    for (int i = 0; i < 3; i++) kopya[i] = aglar[i];
    xSemaphoreGive(agKilit);
    for (int i = 0; i < 3 && !bagli; i++)
      if (kopya[i].ssid.length()) bagli = baglan(kopya[i].ssid, kopya[i].sifre, 12000);
    if (!bagli) {  // kayıtlı ağ yok ya da ulaşılamıyor: gövdenin kendi ağını ara
      agDurumAta("govde araniyor");
      String ap;
      int n = WiFi.scanNetworks();
      for (int i = 0; i < n; i++)
        if (WiFi.SSID(i).startsWith("Kopek-")) { ap = WiFi.SSID(i); break; }
      WiFi.scanDelete();
      if (ap.length() && baglan(ap, goz.apSifre().c_str(), 15000)) {
        govdeAginda = true;
        bagli = true;
        if (agBilgisiAl()) continue;  // gövde yeni ağ bilgisi verdi: baştan dene
      }
    }
    if (!bagli) {
      agDurumAta("ag yok");
      digitalWrite(P_DURUM_LED, HIGH);
      vTaskDelay(pdMS_TO_TICKS(10000));
      continue;
    }
    agDurumAta(govdeAginda ? "govde aginda" : "bagli");
    if (govdeAginda) {
      xSemaphoreTake(agKilit, portMAX_DELAY);
      govdeIp = "192.168.4.1";
      xSemaphoreGive(agKilit);
    }
    uint32_t kopuk = 0, sonDuyuru = 0, sonBildirim = 0, baglanti = millis();
    bool bildirildi = false;
    while (!agYenile) {
      uint32_t t = millis();
      if (WiFi.status() != WL_CONNECTED) {
        if (!kopuk) kopuk = t;
        else if (t - kopuk > 20000) break;
        vTaskDelay(pdMS_TO_TICKS(250));
        continue;
      }
      kopuk = 0;
      digitalWrite(P_DURUM_LED, goz.ayar(G_DURUMLED) ? LOW : HIGH);
      // Gövdenin duyurusunu dinle: "KOPEK1 govde <ip> ..."
      char m[160];
      struct sockaddr_in kim;
      socklen_t kl = sizeof kim;
      int n = recvfrom(soket, m, sizeof m - 1, MSG_DONTWAIT, (struct sockaddr*)&kim, &kl);
      if (n > 13) {
        m[n] = 0;
        if (!strncmp(m, "KOPEK1 govde ", 13) && !govdeAginda) {
          char* son = strchr(m + 13, ' ');
          if (son) *son = 0;
          xSemaphoreTake(agKilit, portMAX_DELAY);
          if (govdeIp != m + 13) { govdeIp = m + 13; bildirildi = false; }
          xSemaphoreGive(agKilit);
        }
      }
      if (t - sonDuyuru >= 2000) {
        sonDuyuru = t;
        IPAddress ip = WiFi.localIP(), maske = WiFi.subnetMask();
        struct sockaddr_in h = {};
        h.sin_family = AF_INET;
        h.sin_port = htons(KAPI_GOZ_DUYURU);
        h.sin_addr.s_addr = (uint32_t)ip | ~(uint32_t)maske;
        int u = snprintf(m, sizeof m, "KOPEK1 goz %s %s", ip.toString().c_str(), GOZ_SURUM);
        sendto(soket, m, u, 0, (struct sockaddr*)&h, sizeof h);
      }
      xSemaphoreTake(agKilit, portMAX_DELAY);
      String g = govdeIp;
      xSemaphoreGive(agKilit);
      if (g.length() && (!bildirildi || t - sonBildirim >= 30000)) {  // gövdeye "buradayım" de
        sonBildirim = t;
        bildirildi = adresAl("http://" + g + "/api/goz?ip=" + WiFi.localIP().toString()).length() > 0;
        if (govdeAginda && agBilgisiAl()) break;  // gövdeye yeni ağ kaydedilmiş
      }
      // Gövdenin ağında kalındıysa ve kayıtlı ağ varsa, kimse izlemiyorken 5 dakikada bir ev ağını yeniden dene
      if (govdeAginda && (kopya[0].ssid.length() || kopya[1].ssid.length() || kopya[2].ssid.length()) && goz.izleyici() == 0 && t - baglanti > 300000) break;
      vTaskDelay(pdMS_TO_TICKS(200));
    }
    WiFi.disconnect();
    xSemaphoreTake(agKilit, portMAX_DELAY);
    govdeIp = "";
    xSemaphoreGive(agKilit);
  }
}

std::string GozKarti::ekDurum() {
  bool bagli = WiFi.status() == WL_CONNECTED;
  xSemaphoreTake(agKilit, portMAX_DELAY);
  String g = govdeIp;
  xSemaphoreGive(agKilit);
  char b[400];
  snprintf(b, sizeof b,
           "\"ag\":{\"durum\":\"%s\",\"ssid\":\"%s\",\"ip\":\"%s\",\"rssi\":%d},\"govde\":{\"ip\":\"%s\"},"
           "\"sistem\":{\"bellek\":%u,\"enAzBellek\":%u,\"psram\":%u,\"sifirlama\":\"%s\",\"cokme\":%d,\"kamera\":%s,\"kameraHata\":%d}",
           jsonKacis(agDurumu).c_str(), bagli ? jsonKacis(WiFi.SSID().c_str()).c_str() : "",
           bagli ? WiFi.localIP().toString().c_str() : "", bagli ? (int)WiFi.RSSI() : 0, g.c_str(), (unsigned)ESP.getFreeHeap(),
           (unsigned)ESP.getMinFreeHeap(), (unsigned)ESP.getFreePsram(), sifirlamaNedeni, cokmeSayisi,
           kameraVar ? "true" : "false", (int)kameraHata);
  return b;
}

// ------------------------------------------------------------------ HTTP (kapı 80)
static void jsonGonder(int kod, const std::string& c) {
  sunucu.sendHeader("Cache-Control", "no-store");
  sunucu.send(kod, "application/json; charset=utf-8", c.c_str());
}

static void fotoIstegi() {
  if (!kameraVar) {
    jsonGonder(503, "{\"tamam\":false,\"hata\":\"kamera bulunamadı\"}");
    return;
  }
  bool flas = sunucu.hasArg("flas") && goz.flas() == 0;
  if (flas) {
    donanim.flasYaz(goz.ayar(G_FLAS_AZAMI) * 255 / 100);
    delay(180);
    camera_fb_t* eski = esp_camera_fb_get();  // flaştan önceki kareyi at
    if (eski) esp_camera_fb_return(eski);
  }
  camera_fb_t* kare = esp_camera_fb_get();
  if (flas) donanim.flasYaz(0);
  if (!kare) {
    kameraHata = kameraHata + 1;
    jsonGonder(503, "{\"tamam\":false,\"hata\":\"kare alınamadı\"}");
    return;
  }
  sunucu.sendHeader("Cache-Control", "no-store");
  sunucu.send_P(200, "image/jpeg", (const char*)kare->buf, kare->len);
  esp_camera_fb_return(kare);
}

static void wifiIstegi() {
  int sira = sunucu.hasArg("sira") ? sunucu.arg("sira").toInt() : 0;
  if (sira < 0 || sira > 2) sira = 0;
  xSemaphoreTake(agKilit, portMAX_DELAY);
  bool degisti = false, gecersiz = false;
  if (sunucu.hasArg("sil")) {
    aglar[sira].ssid = "";
    aglar[sira].sifre = "";
    degisti = true;
  } else if (sunucu.hasArg("ssid")) {
    String ssid = sunucu.arg("ssid"), sifre = sunucu.arg("sifre");
    if (ssid.length() < 1 || ssid.length() > 32 || sifre.length() > 63 || (sifre.length() > 0 && sifre.length() < 8)) {
      gecersiz = true;
    } else {
      aglar[sira].ssid = ssid;
      aglar[sira].sifre = sifre;
      degisti = true;
    }
  }
  if (degisti) aglariYaz();
  std::string c = "{\"tamam\":true,\"durum\":\"" + jsonKacis(agDurumu) + "\",\"kayitli\":[";
  for (int i = 0; i < 3; i++) c += std::string(i ? "," : "") + "\"" + jsonKacis(aglar[i].ssid.c_str()) + "\"";
  c += "]}";
  xSemaphoreGive(agKilit);
  if (gecersiz) {
    jsonGonder(400, "{\"tamam\":false,\"hata\":\"ağ adı 1-32, şifre 8-63 karakter olmalı\"}");
    return;
  }
  jsonGonder(200, c);
  if (degisti && sunucu.hasArg("ssid")) agYenile = true;  // cevap gittikten sonra yeni ağı dene
}

static void genelIstek() {
  String yol = sunucu.uri();
  if (!yol.startsWith("/api/")) {
    sunucu.send(404, "text/plain; charset=utf-8", "bulunamadi");
    return;
  }
  if (yol == "/api/wifi") return wifiIstegi();
  Param p;
  for (int i = 0; i < sunucu.args() && i < 24; i++) p[sunucu.argName(i).c_str()] = sunucu.arg(i).c_str();
  std::string c;
  int kod = goz.istek(yol.c_str(), p, sunucu.client().remoteIP().toString().c_str(), c);
  jsonGonder(kod, c);
}

// Ana döngü 30 saniye takılırsa kart kendini yeniden başlatır.
static void bekci() {
  if (millis() - sonDongu > 30000 && !Update.isRunning()) esp_restart();
}

// ------------------------------------------------------------------ kurulum ve döngü
void setup() {
  pinMode(P_DURUM_LED, OUTPUT);
  digitalWrite(P_DURUM_LED, HIGH);
  Serial.begin(115200);

  esp_reset_reason_t n = esp_reset_reason();
  switch (n) {
    case ESP_RST_POWERON: sifirlamaNedeni = "acilis"; break;
    case ESP_RST_SW: sifirlamaNedeni = "yazilim"; break;
    case ESP_RST_BROWNOUT: sifirlamaNedeni = "dusuk gerilim"; break;
    case ESP_RST_PANIC: sifirlamaNedeni = "cokme"; break;
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:
    case ESP_RST_WDT: sifirlamaNedeni = "kilitlenme"; break;
    default: break;
  }
  kayit.begin("goz", false);
  cokmeSayisi = kayit.getInt("cokme", 0);
  if (n == ESP_RST_BROWNOUT || n == ESP_RST_PANIC || n == ESP_RST_INT_WDT || n == ESP_RST_TASK_WDT || n == ESP_RST_WDT)
    kayit.putInt("cokme", ++cokmeSayisi);

  kameraVar = kameraBasla();
  ledcAttachChannel(P_FLAS, 5000, 8, FLAS_KANAL);
  ledcWrite(P_FLAS, 0);
  goz.basla();

  agKilit = xSemaphoreCreateMutex();
  aglariOku();
  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  WiFi.setHostname("kopek-goz");
  WiFi.setAutoReconnect(true);
  WiFi.setSleep(false);  // görüntü takılmasın

  sunucu.on("/", []() { sunucu.send_P(200, "text/html; charset=utf-8", GOZ_SAYFA); });
  sunucu.on("/foto", fotoIstegi);
  guncelleyici.setup(&sunucu, "/guncelle");
  sunucu.onNotFound(genelIstek);
  sunucu.begin();
  akisBasla();
  if (MDNS.begin("kopek-goz")) MDNS.addService("http", "tcp", KAPI_GOZ_HTTP);

  xTaskCreatePinnedToCore(agGorevi, "ag", 8192, nullptr, 1, nullptr, 1);
  sonDongu = millis();
  bekciSaati.attach_ms(1000, bekci);
}

void loop() {
  sonDongu = millis();
  sunucu.handleClient();
  goz.guncelle();
  // Kamera art arda kare vermiyorsa kartı yeniden başlat: çoğu zaman gevşek şerit kablo ya da düşük gerilimdir
  if (kameraVar && kameraHata > 60) ESP.restart();
  if (yenidenZamani && (int32_t)(millis() - yenidenZamani) >= 0) ESP.restart();
  delay(2);
}
