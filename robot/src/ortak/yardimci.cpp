#include "yardimci.h"

#include <cstdlib>

namespace kopek {

std::string jsonKacis(const std::string& s) {
  std::string c;
  c.reserve(s.size() + 4);
  for (unsigned char k : s) {
    if (k == '"' || k == '\\') {
      c += '\\';
      c += (char)k;
    } else if (k < 0x20) {
      c += ' ';
    } else {
      c += (char)k;
    }
  }
  return c;
}

bool sayiCoz(const std::string& s, double& v) {
  if (s.empty() || s.size() > 24) return false;
  char* son = nullptr;
  double x = strtod(s.c_str(), &son);
  if (son == s.c_str() || *son != 0) return false;
  if (!(x == x) || x > 1e9 || x < -1e9) return false;
  v = x;
  return true;
}

static int onaltilik(char c) {
  if (c >= '0' && c <= '9') return c - '0';
  if (c >= 'a' && c <= 'f') return c - 'a' + 10;
  if (c >= 'A' && c <= 'F') return c - 'A' + 10;
  return -1;
}

static std::string urlCoz(const std::string& s) {
  std::string c;
  for (size_t i = 0; i < s.size(); i++) {
    if (s[i] == '+') {
      c += ' ';
    } else if (s[i] == '%' && i + 2 < s.size() + 0 && onaltilik(s[i + 1]) >= 0 && onaltilik(s[i + 2]) >= 0) {
      c += (char)(onaltilik(s[i + 1]) * 16 + onaltilik(s[i + 2]));
      i += 2;
    } else {
      c += s[i];
    }
  }
  return c;
}

bool urlAyir(const std::string& url, std::string& yol, Param& p) {
  if (url.empty() || url[0] != '/' || url.size() > 600) return false;
  size_t s = url.find('?');
  yol = url.substr(0, s);
  while (!yol.empty() && (yol.back() == '\n' || yol.back() == '\r' || yol.back() == ' ')) yol.pop_back();
  if (s == std::string::npos) return true;
  size_t i = s + 1;
  while (i < url.size()) {
    size_t e = url.find('&', i);
    if (e == std::string::npos) e = url.size();
    std::string parca = url.substr(i, e - i);
    while (!parca.empty() && (parca.back() == '\n' || parca.back() == '\r')) parca.pop_back();
    size_t es = parca.find('=');
    if (!parca.empty()) {
      if (es == std::string::npos) p[urlCoz(parca)] = "";
      else p[urlCoz(parca.substr(0, es))] = urlCoz(parca.substr(es + 1));
    }
    i = e + 1;
  }
  return true;
}

}  // namespace kopek
