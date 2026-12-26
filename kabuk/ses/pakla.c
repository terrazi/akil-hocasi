/* Ses paketi: mp3 → Opus (WebM) dönüştürüp tek dosyada toplar. Yalnız ekler; daha önce konmuş ses yeniden çevrilmez.
   pakla <paket.pak> <liste>   liste satırı: <32 hane karma> <ses no> <mp3 yolu>      çıktı: paket.pak + paket.pak.dz (satır: karma ses_no konum uzunluk ms) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <mpg123.h>
#include <opus/opus.h>
typedef struct { uint8_t *d; size_t n, c; } T;
static void ek(T *t, const void *p, size_t n) { if (t->n + n > t->c) { t->c = (t->n + n) * 2; t->d = realloc(t->d, t->c); } memcpy(t->d + t->n, p, n); t->n += n; }
static void bas(T *t, uint32_t id, size_t n) {   /* EBML kimlik + uzunluk (en kısa) */
  uint8_t b[12]; int k = 0; for (int s = 24; s >= 0; s -= 8) if (id >> s || s == 0) b[k++] = id >> s;
  int u = n < 126 ? 1 : n < 16382 ? 2 : n < 2097150 ? 3 : 4; for (int i = u - 1; i >= 0; i--) b[k++] = (uint8_t)(n >> (8 * i)) | (i == u - 1 ? 0x80 >> (u - 1) : 0); ek(t, b, k); }
static void oge(T *t, uint32_t id, const void *p, size_t n) { bas(t, id, n); ek(t, p, n); }
static void say(T *t, uint32_t id, uint64_t v) { uint8_t b[8]; int n = 1; while (n < 8 && v >> (8 * n)) n++; for (int i = 0; i < n; i++) b[i] = v >> (8 * (n - 1 - i)); oge(t, id, b, n); }
static void kes(T *t, uint32_t id, float f) { uint32_t u; memcpy(&u, &f, 4); uint8_t b[4] = { u >> 24, u >> 16, u >> 8, u }; oge(t, id, b, 4); }
int main(int c, char **v) {
  if (c < 3) return 2; mpg123_init(); int e; mpg123_handle *m = mpg123_new(NULL, &e); mpg123_param(m, MPG123_FLAGS, MPG123_FORCE_MONO | MPG123_QUIET | MPG123_GAPLESS, 0); mpg123_format_none(m); mpg123_format(m, 24000, MPG123_MONO, MPG123_ENC_SIGNED_16);
  char dz[600]; snprintf(dz, 600, "%s.dz", v[1]); FILE *P = fopen(v[1], "ab"), *D = fopen(dz, "a"), *L = fopen(v[2], "r"); if (!P || !D || !L) return 3; setvbuf(D, NULL, _IOFBF, 1 << 20); fseek(P, 0, SEEK_END); long yer = ftell(P);   /* önce ses, sonra dizin yazılır: yarıda kesilirse dizin yanlış yeri göstermez */
  char s[800], h[40], y[700]; int no, n = 0, hata = 0; int16_t *pcm = NULL; size_t pc = 0; T b = {0}, k = {0}, g = {0}, tr = {0}, a = {0}; double top = 0;
  while (fgets(s, 800, L)) {
    if (sscanf(s, "%39s %d %699[^\n]", h, &no, y) != 3) continue; long r; int ch, enc; size_t pn = 0, o; if (mpg123_open(m, y) != MPG123_OK) { fprintf(stderr, "acilmadi %s\n", y); hata++; continue; } mpg123_getformat(m, &r, &ch, &enc);
    if (r != 24000 || ch != 1) { fprintf(stderr, "bicim %s\n", y); hata++; mpg123_close(m); continue; }
    for (;;) { if (pc < pn + 65536) { pc = pc * 2 + 131072; pcm = realloc(pcm, pc * 2); } int z = mpg123_read(m, (void *)(pcm + pn), 65536 * 2, &o); pn += o / 2; if (z != MPG123_OK) break; } mpg123_close(m); if (pn < 240) { fprintf(stderr, "bos %s\n", y); hata++; continue; }
    /* kısa sözler telaffuz için biraz daha yüksek hızda */
    double sn = pn / 24000.0; OpusEncoder *q = opus_encoder_create(24000, 1, OPUS_APPLICATION_AUDIO, &e); opus_encoder_ctl(q, OPUS_SET_BITRATE(sn < 2.5 ? KISA : UZUN)); opus_encoder_ctl(q, OPUS_SET_SIGNAL(OPUS_SIGNAL_VOICE)); opus_encoder_ctl(q, OPUS_SET_COMPLEXITY(10)); opus_encoder_ctl(q, OPUS_SET_VBR(1)); int on; opus_encoder_ctl(q, OPUS_GET_LOOKAHEAD(&on)); on *= 2; /* 48 kHz */
    const int F = 960; size_t fn = (pn + on / 2 + F - 1) / F; if (pc < fn * F) { pc = fn * F; pcm = realloc(pcm, pc * 2); } memset(pcm + pn, 0, (fn * F - pn) * 2);
    k.n = g.n = tr.n = a.n = b.n = 0; T *u = &g; int kt = 0;
    for (size_t i = 0; i < fn; i++) { uint8_t p[4004]; int ms = i * 40; if (i == 0 || ms - kt > 32000) { if (i) { oge(&k, 0x1F43B675, u->d, u->n); u->n = 0; } kt = ms; say(u, 0xE7, kt); } int w = opus_encode(q, pcm + i * F, F, p + 4, 4000); if (w < 0) { hata++; break; } p[0] = 0x81; p[1] = (ms - kt) >> 8; p[2] = ms - kt; p[3] = 0x80; oge(u, 0xA3, p, w + 4); }
    oge(&k, 0x1F43B675, u->d, u->n); opus_encoder_destroy(q);
    uint8_t oh[19] = { 'O','p','u','s','H','e','a','d', 1, 1, on & 255, on >> 8, 0xC0, 0x5D, 0, 0, 0, 0, 0 };   /* 24000 = 0x5DC0 */
    T w = {0}; say(&a, 0xD7, 1); say(&a, 0x73C5, 1); say(&a, 0x83, 2); oge(&a, 0x86, "A_OPUS", 6); say(&a, 0x56AA, (uint64_t)on * 1000000000ull / 48000); say(&a, 0x56BB, 80000000); kes(&w, 0xB5, 48000); say(&w, 0x9F, 1); oge(&a, 0xE1, w.d, w.n); oge(&a, 0x63A2, oh, 19); oge(&tr, 0xAE, a.d, a.n);
    w.n = 0; say(&w, 0x2AD7B1, 1000000); kes(&w, 0x4489, sn * 1000 + on / 48.0); oge(&w, 0x4D80, "d", 1); oge(&w, 0x5741, "d", 1); a.n = 0; oge(&a, 0x1549A966, w.d, w.n); oge(&a, 0x1654AE6B, tr.d, tr.n); ek(&a, k.d, k.n);
    w.n = 0; say(&w, 0x4286, 1); say(&w, 0x42F7, 1); say(&w, 0x42F2, 4); say(&w, 0x42F3, 8); oge(&w, 0x4282, "webm", 4); say(&w, 0x4287, 4); say(&w, 0x4285, 2); oge(&b, 0x1A45DFA3, w.d, w.n); free(w.d); oge(&b, 0x18538067, a.d, a.n);
    if (fwrite(b.d, 1, b.n, P) != b.n) { fprintf(stderr, "yazilamadi\n"); return 4; } fprintf(D, "%s %d %ld %zu %d\n", h, no, yer, b.n, (int)(sn * 1000)); yer += b.n; n++; top += sn; if (n % 200 == 0) { fflush(P); fflush(D); }
  }
  fflush(P); fflush(D); fclose(P); fclose(D); fprintf(stderr, "%d ses, %.1f saat, hata %d\n", n, top / 3600, hata); return 0;
}
