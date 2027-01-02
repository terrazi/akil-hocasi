// Köpek robot — gövde kartı (ESP-32D DevKit) donanım katmanı.
// Karar veren kod cekirdek/ klasöründedir; bu dosya yalnızca pinleri, ağı ve sesi sürer.
#include <Arduino.h>
#include <ESPmDNS.h>
#include <HTTPUpdateServer.h>
#include <Preferences.h>
#include <Ticker.h>
#include <Update.h>
#include <WebServer.h>
#include <WiFi.h>
#include <Wire.h>
#include <esp_system.h>
#include <lwip/sockets.h>

#include <VL53L0X.h>

#include "cekirdek.h"
#include "driver/i2s_std.h"
#include "hal/dac_ll.h"
#include "sayfa.h"

using namespace kopek;

// ------------------------------------------------------------------ pinler (montaj kılavuzundaki bağlantılar)
static const int P_SDA = 21, P_SCL = 22;
static const int P_IN[4] = {16, 17, 18, 19};  // L298N IN1..IN4 (IN1-IN2 sol, IN3-IN4 sağ)
static const int P_DAC = 25;                  // PAM8403 girişi
static const int P_MIK_VDD[2] = {23, 13}, P_MIK_SCK[2] = {32, 27}, P_MIK_WS[2] = {33, 14}, P_MIK_SD[2] = {34, 35};
static const int P_KART_LED = 2;
static const uint8_t PCA_ADRES = 0x40;
static const int PCA_ISIK[ISIK_SAYISI] = {5, 4, 6};  // PCA9685 4: sarı, 5: kırmızı, 6: yeşil lamba
// İsteğe bağlı ölçerler (montaj kılavuzu, Bölüm 11). Takılı olmayanlar robotu etkilemez.
static const uint8_t TOF_ADRES = 0x29;       // ön lazer mesafe ölçer (VL53L0X): servo kartıyla aynı SDA/SCL hattında
static const int P_KOSE[2] = {26, 4};        // ön köşe kızılötesi engel ölçerleri: sol, sağ (modülün OUT ucu)
static const int P_PIL[2] = {36, 39};        // gerilim ölçerlerin S ucu: elektronik pili (E), motor pili (M); yalnız giriş pinleri

static WebServer sunucu(KAPI_HTTP);
static HTTPUpdateServer guncelleyici;
static Preferences kayit;
static Ticker bekciSaati;

// ------------------------------------------------------------------ PCA9685 (servolar ve lambalar)
static bool pcaVar = false;
static int pcaHata = 0;

static bool pcaYaz(uint8_t yazmac, const uint8_t* veri, int n) {
  Wire.beginTransmission(PCA_ADRES);
  Wire.write(yazmac);
  Wire.write(veri, n);
  bool tamam = Wire.endTransmission() == 0;
  if (tamam) pcaHata = 0;
  else if (++pcaHata >= 5) pcaVar = false;  // kablo çıkmış olabilir: yeniden aranır
  return tamam;
}
static bool pcaYaz8(uint8_t yazmac, uint8_t v) { return pcaYaz(yazmac, &v, 1); }

static bool pcaBasla() {
  Wire.beginTransmission(PCA_ADRES);
  if (Wire.endTransmission() != 0) return false;
  pcaHata = 0;
  pcaYaz8(0x00, 0x10);  // uyku: bölücü ancak uykuda değişir
  pcaYaz8(0xFE, 121);   // 50 Hz
  pcaYaz8(0x00, 0x20);  // uyan, yazmaç adresi kendiliğinden artsın
  delay(2);
  pcaYaz8(0x00, 0xA0);
  return pcaYaz8(0x01, 0x04);  // çıkışlar itme-çekme
}

static void pcaTik(int kanal, int tik) {  // 0..4095
  uint8_t v[4] = {0, 0, 0, 0};
  if (tik <= 0) v[3] = 0x10;              // tam kapalı
  else if (tik >= 4095) v[1] = 0x10;      // tam açık
  else { v[2] = tik & 0xFF; v[3] = tik >> 8; }
  pcaYaz(0x06 + 4 * kanal, v, 4);
}

// ------------------------------------------------------------------ hoparlör (DAC, 16 kHz)
static const uint32_t H_BOY = 32768;  // 2 saniye
static const uint32_t H_ONBELLEK = 1280;  // çalmaya başlamadan önce 80 ms biriktir
static uint8_t* hTampon = nullptr;
static volatile uint32_t hYaz = 0, hOku = 0, hSonYazma = 0;
static volatile bool hCaliyor = false, hTemizle = false;
static volatile uint8_t hSon = 128, hTepe = 0;
static volatile int hSes = 80;
static SemaphoreHandle_t hKilit;
static hw_timer_t* hSaat = nullptr;

static void IRAM_ATTR hoparlorKesme() {
  if (hTemizle) {
    hOku = hYaz;
    hTemizle = false;
    hCaliyor = false;
  }
  uint32_t dolu = hYaz - hOku;
  if (!hCaliyor) {
    if (dolu >= H_ONBELLEK) {
      hCaliyor = true;
    } else {  // sessizken orta düzeye yavaşça dön: tıkırtı olmasın
      if (hSon > 128) hSon = hSon - 1;
      else if (hSon < 128) hSon = hSon + 1;
      dac_ll_pad_set_output_code(DAC_CHAN_0, hSon);
      return;
    }
  }
  if (dolu == 0) {
    hCaliyor = false;
    return;
  }
  uint8_t v = hTampon[hOku & (H_BOY - 1)];
  hOku = hOku + 1;
  hSon = v;
  dac_ll_pad_set_output_code(DAC_CHAN_0, v);
  uint8_t g = v > 128 ? v - 128 : 128 - v;
  if (g > hTepe) hTepe = g;
}

static void hoparlorEkle(const int16_t* ornek, int adet) {
  if (!hTampon) return;
  xSemaphoreTake(hKilit, portMAX_DELAY);
  int ses = hSes;
  for (int i = 0; i < adet; i++) {
    if (hYaz - hOku >= H_BOY - 1) break;  // dolu: fazlası atılır
    int v = 128 + (((int)ornek[i] * ses / 100) >> 8);
    hTampon[hYaz & (H_BOY - 1)] = (uint8_t)(v < 0 ? 0 : (v > 255 ? 255 : v));
    hYaz = hYaz + 1;
  }
  hSonYazma = millis();
  xSemaphoreGive(hKilit);
}

// ------------------------------------------------------------------ mikrofonlar (2 x INMP441)
static i2s_chan_handle_t mikKanal[2] = {nullptr, nullptr};
static bool mikKuruldu = false;
static volatile bool mikIstek = false;
static volatile int mikKazancDeg = 4, mikTepe[2] = {0, 0}, mikOkumaHatasi = 0;
static struct sockaddr_in mikHedef;
static portMUX_TYPE mikKapi = portMUX_INITIALIZER_UNLOCKED;
static int mikSoket = -1;
static volatile bool motorAktif = false;

static bool mikKur() {
  for (int i = 0; i < 2; i++) {
    pinMode(P_MIK_VDD[i], OUTPUT);
    digitalWrite(P_MIK_VDD[i], LOW);
    i2s_chan_config_t kc = I2S_CHANNEL_DEFAULT_CONFIG(i == 0 ? I2S_NUM_0 : I2S_NUM_1, I2S_ROLE_MASTER);
    kc.dma_desc_num = 6;
    kc.dma_frame_num = PAKET_ORNEK;
    if (i2s_new_channel(&kc, nullptr, &mikKanal[i]) != ESP_OK) return false;
    i2s_std_clk_config_t saat = I2S_STD_CLK_DEFAULT_CONFIG(ORNEK_HIZI);
    i2s_std_slot_config_t dilim = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO);
    dilim.slot_mask = I2S_STD_SLOT_LEFT;
    i2s_std_config_t sc = {};
    sc.clk_cfg = saat;
    sc.slot_cfg = dilim;
    sc.gpio_cfg.mclk = I2S_GPIO_UNUSED;
    sc.gpio_cfg.bclk = (gpio_num_t)P_MIK_SCK[i];
    sc.gpio_cfg.ws = (gpio_num_t)P_MIK_WS[i];
    sc.gpio_cfg.dout = I2S_GPIO_UNUSED;
    sc.gpio_cfg.din = (gpio_num_t)P_MIK_SD[i];
    if (i2s_channel_init_std_mode(mikKanal[i], &sc) != ESP_OK) return false;
  }
  return true;
}

static void mikGorevi(void*) {
  static int32_t ham[2][PAKET_ORNEK];
  static uint8_t paket[8 + PAKET_ORNEK * 4];
  float dcX[2] = {0, 0}, dcY[2] = {0, 0};
  bool acik = false;
  uint16_t sira = 0;
  int atla = 0;
  for (;;) {
    if (!mikIstek || !mikKuruldu) {
      if (acik) {
        i2s_channel_disable(mikKanal[0]);
        i2s_channel_disable(mikKanal[1]);
        digitalWrite(P_MIK_VDD[0], LOW);
        digitalWrite(P_MIK_VDD[1], LOW);
        acik = false;
        mikTepe[0] = 0;
        mikTepe[1] = 0;
      }
      vTaskDelay(pdMS_TO_TICKS(50));
      continue;
    }
    if (!acik) {
      digitalWrite(P_MIK_VDD[0], HIGH);
      digitalWrite(P_MIK_VDD[1], HIGH);
      vTaskDelay(pdMS_TO_TICKS(40));
      i2s_channel_enable(mikKanal[0]);
      i2s_channel_enable(mikKanal[1]);
      acik = true;
      atla = 10;  // mikrofonun ilk 200 ms'si oturma gürültüsüdür
    }
    size_t n0 = 0, n1 = 0;
    esp_err_t e0 = i2s_channel_read(mikKanal[0], ham[0], sizeof ham[0], &n0, pdMS_TO_TICKS(200));
    esp_err_t e1 = i2s_channel_read(mikKanal[1], ham[1], sizeof ham[1], &n1, pdMS_TO_TICKS(200));
    if (e0 != ESP_OK || e1 != ESP_OK || n0 != sizeof ham[0] || n1 != sizeof ham[1]) {
      mikOkumaHatasi = mikOkumaHatasi + 1;
      vTaskDelay(pdMS_TO_TICKS(20));
      continue;
    }
    int kaydir = 8 - mikKazancDeg;
    if (kaydir < 0) kaydir = 0;
    int tepe[2] = {0, 0};
    int16_t* cikis = (int16_t*)(paket + 8);
    for (int i = 0; i < PAKET_ORNEK; i++) {
      for (int k = 0; k < 2; k++) {
        float x = (float)((ham[k][i] >> 8) >> kaydir);
        float y = x - dcX[k] + 0.995f * dcY[k];  // doğru akım bileşenini süz
        dcX[k] = x;
        dcY[k] = y;
        int v = (int)y;
        if (v > 32767) v = 32767;
        if (v < -32768) v = -32768;
        cikis[2 * i + k] = (int16_t)v;
        int g = v < 0 ? -v : v;
        if (g > tepe[k]) tepe[k] = g;
      }
    }
    mikTepe[0] = tepe[0] >> 7;
    mikTepe[1] = tepe[1] >> 7;
    if (atla > 0) {
      atla--;
      continue;
    }
    paket[0] = 'K';
    paket[1] = 'M';
    paket[2] = (hCaliyor ? 1 : 0) | (motorAktif ? 2 : 0);
    paket[3] = 2;
    paket[4] = sira & 0xFF;
    paket[5] = sira >> 8;
    paket[6] = PAKET_ORNEK & 0xFF;
    paket[7] = PAKET_ORNEK >> 8;
    sira++;
    struct sockaddr_in hedef;
    portENTER_CRITICAL(&mikKapi);
    hedef = mikHedef;
    portEXIT_CRITICAL(&mikKapi);
    if (mikSoket >= 0 && hedef.sin_port != 0) sendto(mikSoket, paket, sizeof paket, 0, (struct sockaddr*)&hedef, sizeof hedef);
  }
}

// Telefondan gelen hoparlör sesi: 'K','H', bayrak, 0, sıra(2), örnek sayısı(2), 16 bit tek kanal
static void hoparlorGorevi(void*) {
  static uint8_t gelen[8 + 2 * 800];
  int s = socket(AF_INET, SOCK_DGRAM, 0);
  struct sockaddr_in a = {};
  a.sin_family = AF_INET;
  a.sin_port = htons(KAPI_HOPARLOR);
  a.sin_addr.s_addr = htonl(INADDR_ANY);
  bind(s, (struct sockaddr*)&a, sizeof a);
  struct timeval zaman = {0, 500000};
  setsockopt(s, SOL_SOCKET, SO_RCVTIMEO, &zaman, sizeof zaman);
  for (;;) {
    int n = recvfrom(s, gelen, sizeof gelen, 0, nullptr, nullptr);
    if (n < 8) {
      if (n < 0 && errno != EAGAIN && errno != EWOULDBLOCK) vTaskDelay(pdMS_TO_TICKS(100));
      continue;
    }
    if (gelen[0] != 'K' || gelen[1] != 'H') continue;
    int adet = gelen[6] | (gelen[7] << 8);
    if (adet > (n - 8) / 2) adet = (n - 8) / 2;
    if (gelen[2] & 1) hTemizle = true;  // yeni söz: bekleyeni at
    if (adet > 0) hoparlorEkle((const int16_t*)(gelen + 8), adet);
  }
}

// ------------------------------------------------------------------ çekirdeğin donanım işlevleri
static volatile uint32_t sonDongu = 0;
static volatile bool motorKesildi = false;
static String agDurumMetni();

static void tarafYaz(int i, int v) {
  int a = P_IN[2 * i], b = P_IN[2 * i + 1];
  if (v >= 0) { ledcWrite(b, 0); ledcWrite(a, v); }
  else { ledcWrite(a, 0); ledcWrite(b, -v); }
}

// ------------------------------------------------------------------ ölçerler
static VL53L0X tof;
static bool tofVar = false;
static int tofMm = -1, pilCikisMv[2] = {-1, -1};
static uint32_t tofSonOlcum = 0, tofSonDeneme = 0;

static bool tofBasla() {
  Wire.beginTransmission(TOF_ADRES);
  if (Wire.endTransmission() != 0) return false;  // takılı değil
  tof.setBus(&Wire);
  tof.setTimeout(80);
  if (!tof.init()) return false;
  tof.startContinuous(50);  // 50 ms'de bir ölçüm
  tofSonOlcum = millis();
  return true;
}

// Beklemeden okur: yeni ölçüm hazırsa alır. Yarım saniye ölçüm gelmezse ölçer kopmuş sayılır; beş saniyede bir yeniden aranır.
static void olcerDongu(uint32_t t) {
  static uint32_t sonTof = 0, sonPil = 0;
  if (t - sonTof >= 10) {
    sonTof = t;
    if (!tofVar) {
      if (t - tofSonDeneme >= 5000 || tofSonDeneme == 0) {
        tofSonDeneme = t ? t : 1;
        tofVar = tofBasla();
      }
    } else {
      uint8_t hazir = tof.readReg(VL53L0X::RESULT_INTERRUPT_STATUS);
      if (tof.last_status == 0 && (hazir & 0x07) != 0) {
        uint16_t mm = tof.readReg16Bit(VL53L0X::RESULT_RANGE_STATUS + 10);
        bool okundu = tof.last_status == 0;
        tof.writeReg(VL53L0X::SYSTEM_INTERRUPT_CLEAR, 0x01);
        if (okundu) {
          tofMm = mm;
          tofSonOlcum = t;
        }
      }
      if (t - tofSonOlcum > 500) {
        tofVar = false;
        tofMm = -1;
        tofSonDeneme = t ? t : 1;
      }
    }
  }
  if (t - sonPil >= 250) {  // pil gerilimleri: sekiz okumanın ortalaması
    sonPil = t;
    for (int h = 0; h < 2; h++) {
      uint32_t toplam = 0;
      for (int i = 0; i < 8; i++) toplam += analogReadMilliVolts(P_PIL[h]);
      pilCikisMv[h] = (int)(toplam / 8);
    }
  }
}

class KartDonanimi : public Donanim {
 public:
  int frekans = 1000;
  uint32_t simdiMs() override { return millis(); }
  void motorYaz(int sol, int sag) override {
    tarafYaz(0, sol);
    tarafYaz(1, sag);
    motorAktif = sol != 0 || sag != 0;
  }
  void motorFrekans(int hz) override {
    if (hz == frekans) return;
    frekans = hz;
    for (int i = 0; i < 4; i++) ledcChangeFrequency(P_IN[i], hz, 8);
  }
  void servoYaz(int kanal, int us) override {
    if (pcaVar) pcaTik(kanal, us <= 0 ? 0 : (int)((long)us * 4096 / 19988));
  }
  void isikYaz(int no, int p) override {
    isik_[no] = p;
    digitalWrite(P_KART_LED, isik_[2] ? HIGH : LOW);          // kart üstündeki lamba: telefon bağlı
    if (pcaVar) pcaTik(PCA_ISIK[no], p * p * 4095 / 65025);  // göze doğrusal görünsün
  }
  bool ayarOku(std::string& m) override {
    String s = kayit.getString("ayar", "");
    m = s.c_str();
    return s.length() > 0;
  }
  void ayarYaz(const std::string& m) override { kayit.putString("ayar", m.c_str()); }
  int hoparlorBosYer() override { return (int)(H_BOY - 1 - (hYaz - hOku)); }
  void hoparlorYaz(const int16_t* o, int n) override { hoparlorEkle(o, n); }
  void hoparlorTemizle() override { hTemizle = true; }
  int hoparlorBekleyenMs() override { return hTemizle ? 0 : (int)((hYaz - hOku) * 1000 / ORNEK_HIZI); }
  int hoparlorSeviye() override {
    int v = hTepe * 2;
    hTepe = 0;
    return v > 255 ? 255 : v;
  }
  void hoparlorSes(int yuzde) override { hSes = yuzde; }
  bool mikAkisi(bool ac, const std::string& ip, int kapi, int kazanc) override {
    if (!ac) {
      mikIstek = false;
      return true;
    }
    if (!mikKuruldu) return false;
    if (kapi > 0) {
      struct sockaddr_in h = {};
      h.sin_family = AF_INET;
      h.sin_port = htons(kapi);
      h.sin_addr.s_addr = inet_addr(ip.c_str());
      if (h.sin_addr.s_addr == IPADDR_NONE) return false;
      portENTER_CRITICAL(&mikKapi);
      mikHedef = h;
      portEXIT_CRITICAL(&mikKapi);
    }
    mikKazancDeg = kazanc;
    mikIstek = true;
    return true;
  }
  void mikSeviye(int& sol, int& sag) override {
    sol = mikTepe[0] > 255 ? 255 : mikTepe[0];
    sag = mikTepe[1] > 255 ? 255 : mikTepe[1];
  }
  bool agBagli() override { return WiFi.status() == WL_CONNECTED || WiFi.softAPgetStationNum() > 0; }
  std::string ekDurum() override;
  void yenidenBaslat() override { yenidenZamani = millis() + 500; }
  uint32_t yenidenZamani = 0;
  int onMesafeMm() override { return tofVar ? tofMm : -1; }
  bool koseHam(int taraf) override { return digitalRead(P_KOSE[taraf]) == HIGH; }
  int pilOlcerMv(int hat) override { return pilCikisMv[hat]; }

 private:
  int isik_[ISIK_SAYISI] = {0, 0, 0};
};

static KartDonanimi donanim;
static Robot robot(donanim);

// ------------------------------------------------------------------ ağ
// Robot önce kayıtlı ağlara (ev, telefonun erişim noktası) bağlanmayı dener.
// Kendi ağı (Kopek-XXXX) açılışta açıktır; ev ağına bağlandıktan 3 dakika sonra kapanır.
struct AgKaydi { String ssid, sifre; };
static AgKaydi aglar[3];
enum { AG_YOK, AG_DENIYOR, AG_BAGLI, AG_BEKLIYOR };
static int agDurumu = AG_YOK, agSira = 0, agTur = 0;
static uint32_t agZaman = 0, agSonBagli = 0, agYeniZaman = 0, apSonIstemci = 0;
static int agYeniSira = -1;
static bool apAcik = false, mdnsAcik = false;
static String apAdi;
static int cokmeSayisi = 0;
static const char* sifirlamaNedeni = "bilinmiyor";

static int agSayisi() {
  int n = 0;
  for (auto& a : aglar) if (a.ssid.length()) n++;
  return n;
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
static void agYaz(int i) {
  Preferences p;
  p.begin("ag", false);
  p.putString((String("s") + i).c_str(), aglar[i].ssid);
  p.putString((String("p") + i).c_str(), aglar[i].sifre);
  p.end();
}
static void apAc() {
  WiFi.softAP(apAdi.c_str(), robot.apSifre().c_str(), 1, 0, 4);
  apAcik = true;
  apSonIstemci = millis();
}
static bool staDene(int ilk) {
  for (int k = 0; k < 3; k++) {
    int i = (ilk + k) % 3;
    if (!aglar[i].ssid.length()) continue;
    agSira = i;
    WiFi.disconnect();
    WiFi.begin(aglar[i].ssid.c_str(), aglar[i].sifre.c_str());
    agDurumu = AG_DENIYOR;
    agZaman = millis();
    return true;
  }
  agDurumu = AG_YOK;
  return false;
}
static void agBasla() {
  uint8_t mac[6];
  WiFi.persistent(false);
  WiFi.mode(WIFI_AP_STA);
  WiFi.macAddress(mac);
  char ad[20];
  snprintf(ad, sizeof ad, "Kopek-%02X%02X", mac[4], mac[5]);
  apAdi = ad;
  WiFi.setHostname("kopek");
  WiFi.setAutoReconnect(true);
  WiFi.setSleep(false);  // gecikme olmasın
  apAc();
  aglariOku();
  staDene(0);
}
static void agDongu() {  // saniyede bir
  uint32_t t = millis();
  bool bagli = WiFi.status() == WL_CONNECTED;
  int istemci = apAcik ? WiFi.softAPgetStationNum() : 0;
  if (istemci > 0) apSonIstemci = t;
  if (agYeniSira >= 0 && (int32_t)(t - agYeniZaman) >= 0) {  // yeni ağ kaydedildi
    int s = agYeniSira;
    agYeniSira = -1;
    agTur = 0;
    staDene(s);
    return;
  }
  switch (agDurumu) {
    case AG_DENIYOR:
      if (bagli) {
        agDurumu = AG_BAGLI;
        agSonBagli = t;
      } else if (t - agZaman > 12000) {
        // Sıradaki kayıtlı ağa geç. Liste iki kez dolaşıldıysa ya da biri robotun kendi ağına
        // bağlıysa aramayı bırak: arama sürerken robotun kendi ağı takılır.
        int sonraki = -1;
        for (int k = 1; k <= 3 && sonraki < 0; k++) {
          int i = (agSira + k) % 3;
          if (aglar[i].ssid.length()) {
            sonraki = i;
            if (i <= agSira) agTur++;
          }
        }
        if (sonraki < 0 || agTur >= 2 || istemci > 0) {
          WiFi.disconnect();
          agDurumu = AG_BEKLIYOR;
          agZaman = t;
          agTur = 0;
        } else {
          staDene(sonraki);
        }
      }
      break;
    case AG_BAGLI:
      if (bagli) {
        agSonBagli = t;
        if (apAcik && !robot.ayar(A_AP_HEP) && t > 180000 && istemci == 0 && t - apSonIstemci > 60000) {
          WiFi.softAPdisconnect(true);
          apAcik = false;
        }
      } else if (t - agSonBagli > 20000) {  // ev ağı gitti: kendi ağını yeniden aç
        if (!apAcik) apAc();
        agTur = 0;
        staDene(agSira);
      }
      break;
    case AG_BEKLIYOR:
      if (agSayisi() && t - agZaman > 300000 && istemci == 0) {
        agTur = 0;
        staDene(0);
      }
      break;
    default:
      break;
  }
  if (!mdnsAcik && (bagli || apAcik)) {
    if (MDNS.begin("kopek")) {
      MDNS.addService("http", "tcp", KAPI_HTTP);
      mdnsAcik = true;
    }
  }
}

static String agDurumMetni() {
  switch (agDurumu) {
    case AG_DENIYOR: return "deniyor";
    case AG_BAGLI: return WiFi.status() == WL_CONNECTED ? "bagli" : "koptu";
    case AG_BEKLIYOR: return "bekliyor";
    default: return "yok";
  }
}

std::string KartDonanimi::ekDurum() {
  bool bagli = WiFi.status() == WL_CONNECTED;
  char b[460];
  snprintf(b, sizeof b,
           "\"ag\":{\"durum\":\"%s\",\"ssid\":\"%s\",\"ip\":\"%s\",\"rssi\":%d,\"apAcik\":%s,\"apAd\":\"%s\",\"apIp\":\"%s\",\"apIstemci\":%d},"
           "\"sistem\":{\"bellek\":%u,\"enAzBellek\":%u,\"sifirlama\":\"%s\",\"cokme\":%d,\"servoKarti\":%s,\"mikrofon\":%s,\"mikHata\":%d,\"mesafeOlcer\":%s}",
           agDurumMetni().c_str(), bagli ? jsonKacis(WiFi.SSID().c_str()).c_str() : "",
           bagli ? WiFi.localIP().toString().c_str() : "", bagli ? (int)WiFi.RSSI() : 0, apAcik ? "true" : "false",
           apAdi.c_str(), apAcik ? WiFi.softAPIP().toString().c_str() : "", apAcik ? (int)WiFi.softAPgetStationNum() : 0,
           (unsigned)ESP.getFreeHeap(), (unsigned)ESP.getMinFreeHeap(), sifirlamaNedeni, cokmeSayisi,
           pcaVar ? "true" : "false", mikKuruldu ? "true" : "false", (int)mikOkumaHatasi, tofVar ? "true" : "false");
  return b;
}

// ------------------------------------------------------------------ HTTP
static void jsonGonder(int kod, const std::string& c) {
  sunucu.sendHeader("Cache-Control", "no-store");
  sunucu.send(kod, "application/json; charset=utf-8", c.c_str());
}

static void wifiIstegi() {
  std::string c;
  if (sunucu.hasArg("tara")) {
    std::string bos;
    robot.istekUrl("/api/dur", "", bos);  // tarama 2-3 saniye sürer: önce dur
    int n = WiFi.scanNetworks();
    c = "{\"tamam\":true,\"aglar\":[";
    for (int i = 0; i < n && i < 20; i++) {
      char b[40];
      snprintf(b, sizeof b, "\",\"rssi\":%d,\"sifreli\":%s}", (int)WiFi.RSSI(i), WiFi.encryptionType(i) != WIFI_AUTH_OPEN ? "true" : "false");
      c += std::string(i ? "," : "") + "{\"ssid\":\"" + jsonKacis(WiFi.SSID(i).c_str()) + b;
    }
    c += "]}";
    WiFi.scanDelete();
    jsonGonder(200, c);
    return;
  }
  int sira = sunucu.hasArg("sira") ? sunucu.arg("sira").toInt() : 0;
  if (sira < 0 || sira > 2) sira = 0;
  if (sunucu.hasArg("sil")) {
    aglar[sira].ssid = "";
    aglar[sira].sifre = "";
    agYaz(sira);
  } else if (sunucu.hasArg("ssid")) {
    String ssid = sunucu.arg("ssid"), sifre = sunucu.arg("sifre");
    if (ssid.length() < 1 || ssid.length() > 32 || sifre.length() > 63 || (sifre.length() > 0 && sifre.length() < 8)) {
      jsonGonder(400, "{\"tamam\":false,\"hata\":\"ağ adı 1-32, şifre 8-63 karakter olmalı\"}");
      return;
    }
    aglar[sira].ssid = ssid;
    aglar[sira].sifre = sifre;
    agYaz(sira);
    agYeniSira = sira;  // cevap gittikten sonra bağlan
    agYeniZaman = millis() + 600;
  }
  c = "{\"tamam\":true,\"durum\":\"" + std::string(agDurumMetni().c_str()) + "\",\"kayitli\":[";
  for (int i = 0; i < 3; i++) c += std::string(i ? "," : "") + "\"" + jsonKacis(aglar[i].ssid.c_str()) + "\"";
  c += "]}";
  jsonGonder(200, c);
}

// Göz kartı ağ bilgisini buradan öğrenir; yalnızca robotun kendi ağından sorulabilir.
static void agBilgisiIstegi() {
  if (!apAcik || sunucu.client().localIP() != WiFi.softAPIP()) {
    jsonGonder(403, "{\"tamam\":false,\"hata\":\"yalnızca robotun kendi ağından\"}");
    return;
  }
  std::string c = "{\"tamam\":true,\"aglar\":[";
  bool ilk = true;
  for (auto& a : aglar) {
    if (!a.ssid.length()) continue;
    c += std::string(ilk ? "" : ",") + "{\"ssid\":\"" + jsonKacis(a.ssid.c_str()) + "\",\"sifre\":\"" + jsonKacis(a.sifre.c_str()) + "\"}";
    ilk = false;
  }
  c += "],\"apSifre\":\"" + jsonKacis(robot.apSifre()) + "\"}";
  jsonGonder(200, c);
}

static void genelIstek() {
  String yol = sunucu.uri();
  if (!yol.startsWith("/api/")) {
    sunucu.send(404, "text/plain; charset=utf-8", "bulunamadi");
    return;
  }
  if (yol == "/api/wifi") return wifiIstegi();
  if (yol == "/api/agbilgi") return agBilgisiIstegi();
  Param p;
  for (int i = 0; i < sunucu.args() && i < 24; i++) p[sunucu.argName(i).c_str()] = sunucu.arg(i).c_str();
  std::string c;
  bool apSifreDegisti = yol == "/api/ayar" && sunucu.hasArg("ap.sifre");
  int kod = robot.istek(yol.c_str(), p, sunucu.client().remoteIP().toString().c_str(), c);
  jsonGonder(kod, c);
  if (apSifreDegisti && kod == 200 && apAcik) apAc();
}

// ------------------------------------------------------------------ hızlı komut kapısı ve duyuru (UDP)
static int komutSoket = -1;

static void komutKapisi() {
  char b[420];
  for (int i = 0; i < 6; i++) {
    struct sockaddr_in kim;
    socklen_t kl = sizeof kim;
    int n = recvfrom(komutSoket, b, sizeof b - 1, MSG_DONTWAIT, (struct sockaddr*)&kim, &kl);
    if (n <= 0) return;
    b[n] = 0;
    std::string c;
    robot.istekUrl(b, inet_ntoa(kim.sin_addr), c);
    if (strstr(b, "y=1")) sendto(komutSoket, c.data(), c.size(), 0, (struct sockaddr*)&kim, kl);
  }
}

static void duyur() {
  if (komutSoket < 0) return;
  struct sockaddr_in h = {};
  h.sin_family = AF_INET;
  h.sin_port = htons(KAPI_DUYURU);
  char m[120];
  if (WiFi.status() == WL_CONNECTED) {
    IPAddress ip = WiFi.localIP(), maske = WiFi.subnetMask();
    int n = snprintf(m, sizeof m, "KOPEK1 govde %s %s %s", ip.toString().c_str(), SURUM, robot.ad().c_str());
    h.sin_addr.s_addr = (uint32_t)ip | ~(uint32_t)maske;
    sendto(komutSoket, m, n, 0, (struct sockaddr*)&h, sizeof h);
  }
  if (apAcik && WiFi.softAPgetStationNum() > 0) {
    IPAddress ip = WiFi.softAPIP();
    int n = snprintf(m, sizeof m, "KOPEK1 govde %s %s %s", ip.toString().c_str(), SURUM, robot.ad().c_str());
    h.sin_addr.s_addr = (uint32_t)ip | htonl(0x000000FF);
    sendto(komutSoket, m, n, 0, (struct sockaddr*)&h, sizeof h);
  }
}

// ------------------------------------------------------------------ bekçi
// Ana döngü takılırsa (uzun ağ taraması, yazılım yükleme, beklenmeyen kilitlenme) tekerlekler durur.
static void bekci() {
  uint32_t t = millis();
  if (motorAktif && t - sonDongu > 400) {
    for (int i = 0; i < 4; i++) ledcWrite(P_IN[i], 0);
    motorAktif = false;
    motorKesildi = true;
  }
  if (t - sonDongu > 30000 && !Update.isRunning()) esp_restart();
}

// ------------------------------------------------------------------ kurulum ve döngü
void setup() {
  for (int i = 0; i < 4; i++) {  // önce tekerlekler: açılışta kıpırdamasın
    pinMode(P_IN[i], OUTPUT);
    digitalWrite(P_IN[i], LOW);
  }
  pinMode(P_KART_LED, OUTPUT);
  Serial.begin(115200);
  for (int i = 0; i < 4; i++) ledcAttach(P_IN[i], 1000, 8);

  switch (esp_reset_reason()) {
    case ESP_RST_POWERON: sifirlamaNedeni = "acilis"; break;
    case ESP_RST_SW: sifirlamaNedeni = "yazilim"; break;
    case ESP_RST_BROWNOUT: sifirlamaNedeni = "dusuk gerilim"; break;
    case ESP_RST_PANIC: sifirlamaNedeni = "cokme"; break;
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:
    case ESP_RST_WDT: sifirlamaNedeni = "kilitlenme"; break;
    default: break;
  }
  kayit.begin("kopek", false);
  cokmeSayisi = kayit.getInt("cokme", 0);
  esp_reset_reason_t n = esp_reset_reason();
  if (n == ESP_RST_BROWNOUT || n == ESP_RST_PANIC || n == ESP_RST_INT_WDT || n == ESP_RST_TASK_WDT || n == ESP_RST_WDT)
    kayit.putInt("cokme", ++cokmeSayisi);

  Wire.begin(P_SDA, P_SCL, 400000);
  Wire.setTimeOut(20);
  pcaVar = pcaBasla();
  for (int i = 0; i < 2; i++) {
    pinMode(P_KOSE[i], INPUT_PULLUP);  // modül takılı değilse pin yüksekte kalır: "engel yok"
    analogSetPinAttenuation(P_PIL[i], ADC_11db);
  }
  olcerDongu(millis());  // ön mesafe ölçer takılıysa ilk istekten önce hazır olsun

  hKilit = xSemaphoreCreateMutex();
  hTampon = (uint8_t*)malloc(H_BOY);
  dacWrite(P_DAC, 128);  // DAC kanalını açar; sonraki yazmalar kesmeden yapılır
  if (hTampon) {
    hSaat = timerBegin(2000000);
    timerAttachInterrupt(hSaat, hoparlorKesme);
    timerAlarm(hSaat, 2000000 / ORNEK_HIZI, true, 0);
  }

  mikKuruldu = mikKur();
  mikSoket = socket(AF_INET, SOCK_DGRAM, 0);

  robot.basla();
  agBasla();

  komutSoket = socket(AF_INET, SOCK_DGRAM, 0);
  struct sockaddr_in a = {};
  a.sin_family = AF_INET;
  a.sin_port = htons(KAPI_KOMUT);
  a.sin_addr.s_addr = htonl(INADDR_ANY);
  bind(komutSoket, (struct sockaddr*)&a, sizeof a);
  int bir = 1;
  setsockopt(komutSoket, SOL_SOCKET, SO_BROADCAST, &bir, sizeof bir);

  sunucu.on("/", []() { sunucu.send_P(200, "text/html; charset=utf-8", SAYFA); });
  guncelleyici.setup(&sunucu, "/guncelle");
  sunucu.onNotFound(genelIstek);
  sunucu.begin();

  xTaskCreatePinnedToCore(mikGorevi, "mik", 4096, nullptr, 2, nullptr, 1);
  xTaskCreatePinnedToCore(hoparlorGorevi, "hoparlor", 4096, nullptr, 2, nullptr, 1);
  sonDongu = millis();
  bekciSaati.attach_ms(50, bekci);
}

void loop() {
  static uint32_t sonSaniye = 0, sonDuyuru = 0, sonPca = 0;
  uint32_t t = millis();
  sonDongu = t;
  if (motorKesildi) {
    motorKesildi = false;
    robot.yenidenYaz();
  }
  sunucu.handleClient();
  komutKapisi();
  olcerDongu(t);
  robot.guncelle();
  // 80 ms'den kısa sesler ön bellek dolmadan da çalınsın
  if (!hCaliyor && hYaz != hOku && millis() - hSonYazma > 120) hCaliyor = true;
  if (t - sonSaniye >= 1000) {
    sonSaniye = t;
    agDongu();
  }
  if (t - sonDuyuru >= 2000) {
    sonDuyuru = t;
    duyur();
  }
  if (!pcaVar && t - sonPca >= 3000) {  // servo kartı sonradan takıldıysa bul
    sonPca = t;
    if ((pcaVar = pcaBasla())) robot.yenidenYaz();
  }
  if (donanim.yenidenZamani && (int32_t)(t - donanim.yenidenZamani) >= 0) ESP.restart();
  delay(2);
}
