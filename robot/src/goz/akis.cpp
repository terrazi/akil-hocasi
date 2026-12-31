#include "akis.h"

#include <Arduino.h>
#include <esp_camera.h>
#include <esp_http_server.h>

using namespace kopek;

static httpd_handle_t akisSunucu = nullptr;

static esp_err_t akisIsleyici(httpd_req_t* istek) {
  static const char SINIR[] = "\r\n--kare\r\n";
  char baslik[80];
  httpd_resp_set_type(istek, "multipart/x-mixed-replace;boundary=kare");
  httpd_resp_set_hdr(istek, "Cache-Control", "no-store");
  goz.izleyiciDegisti(1);
  esp_err_t r = ESP_OK;
  uint32_t son = 0;
  int ardArda = 0;
  while (r == ESP_OK) {
    uint32_t aralik = (uint32_t)goz.kareAraligiMs(), gecen = millis() - son;
    if (gecen < aralik) vTaskDelay(pdMS_TO_TICKS(aralik - gecen));
    son = millis();
    camera_fb_t* kare = kameraVar ? esp_camera_fb_get() : nullptr;
    if (!kare) {
      kameraHata = kameraHata + 1;
      if (++ardArda > 20) break;
      vTaskDelay(pdMS_TO_TICKS(100));
      continue;
    }
    ardArda = 0;
    kameraHata = 0;
    int n = snprintf(baslik, sizeof baslik, "Content-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n", (unsigned)kare->len);
    r = httpd_resp_send_chunk(istek, SINIR, sizeof SINIR - 1);
    if (r == ESP_OK) r = httpd_resp_send_chunk(istek, baslik, n);
    if (r == ESP_OK) r = httpd_resp_send_chunk(istek, (const char*)kare->buf, kare->len);
    if (r == ESP_OK) goz.kareGonderildi((int)kare->len);
    esp_camera_fb_return(kare);
  }
  goz.izleyiciDegisti(-1);
  return r;
}

void akisBasla() {
  httpd_config_t c = HTTPD_DEFAULT_CONFIG();
  c.server_port = KAPI_GOZ_AKIS;
  c.ctrl_port = 32769;
  c.max_open_sockets = 3;
  c.lru_purge_enable = true;
  c.send_wait_timeout = 4;  // takılan izleyici 4 saniyede düşer
  if (httpd_start(&akisSunucu, &c) != ESP_OK) return;
  httpd_uri_t u = {};
  u.uri = "/stream";
  u.method = HTTP_GET;
  u.handler = akisIsleyici;
  httpd_register_uri_handler(akisSunucu, &u);
}

