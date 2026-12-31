// Gövde ve göz kartlarının ortak yardımcıları (kartta ve bilgisayarda aynı kod).
#pragma once

#include <cstdint>
#include <map>
#include <string>

namespace kopek {

using Param = std::map<std::string, std::string>;

// Ayar tanımı: uygulama ayar ekranını bu bilgiden üretir (mn 0, mx 1 ise aç-kapa düğmesi)
struct AyarTanim {
  const char* anahtar;
  const char* grup;
  const char* baslik;
  int mn, mx, vars;
};

std::string jsonKacis(const std::string& s);
bool sayiCoz(const std::string& s, double& v);
bool urlAyir(const std::string& url, std::string& yol, Param& p);

inline float sinirla(float v, float a, float b) { return v < a ? a : (v > b ? b : v); }
inline std::string hataJson(const char* m) { return std::string("{\"tamam\":false,\"hata\":\"") + m + "\"}"; }

}  // namespace kopek
