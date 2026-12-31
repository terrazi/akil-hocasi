// Canlı görüntü yayını (kapı 81, /stream). Ayrı dosyada durur: iki web sunucusu kitaplığının adları çakışmasın.
#pragma once
#include "gozcekirdek.h"

extern kopek::Goz goz;
extern bool kameraVar;
extern volatile int kameraHata;

void akisBasla();
