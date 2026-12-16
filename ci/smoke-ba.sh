#!/usr/bin/env bash
# Emülatörde kurulum ve açılış denemesi (yayımlanacak paketin kendisiyle).
# Zorunlu denetimler: kurulum, giriş ekranının açılması, seslendirme köprüsü, kayıtların kalıcılığı,
# uygulamanın açık kalması. Klavyeyle yapılan adımlar (yönetici şifresi belirleme ve giriş) emülatör
# girdisine bağlı olduğundan uyarı düzeyindedir.
#
# Yeni açılmış emülatörde Google Play Hizmetleri arka planda yeniden başlar; o sırada sistem, hizmetin
# içerik sağlayıcısına bağlı uygulamaları da kapatır ("depends on provider ... in dying proc").
# Bu uygulamanın hatası değildir: deneme önce sistemin durulmasını bekler, böyle bir kapanma olursa
# turu baştan alır. Geçmek için bir turun baştan sona kesintisiz tamamlanması gerekir.
set -u
PKG=com.bilgiatolyesi.app
OUT=smoke-out
mkdir -p "$OUT"

uyar() { echo "UYARI: $1" | tee -a "$OUT/uyarilar.txt"; }
ozet() { grep -oE "BA_[A-Z]+ [^\"]*" "$1" | awk '!seen[$0]++'; }
sayac() { grep -oE "acilis=[0-9]+" "$1" | tail -n 1 | cut -d= -f2; }
calisiyor() { for _ in 1 2 3; do adb shell pidof "$PKG" > /dev/null 2>&1 && return 0; sleep 2; done; return 1; }
sistem_kapatti() { adb logcat -d -b system 2>/dev/null | grep -q "Killing [0-9]*:$PKG.*depends on provider"; }
# Teşhis: süreç durumu, öndeki ekran ve günlükteki çökme / sonlanma izleri (derleme günlüğüne yazılır)
tani() {
  echo "--- tani: $1"
  echo "surec: $(adb shell pidof "$PKG" 2>&1 | tr -d '\r' || true)"
  adb shell dumpsys activity activities 2>/dev/null | grep -E "topResumedActivity" | head -1
  adb logcat -d -b main,system,crash 2>/dev/null | grep -E "Fatal signal|FATAL EXCEPTION|has died|Killing [0-9]+:com\.bilgiatolyesi|ANR in|icerik sureci|finishDrawing of relaunch|chromium.*(ERROR|FATAL)" | grep -v "BA_" | tail -n 25 | cut -c1-240
}
# Tur içinde hata: sistem kapattıysa 2 (yeniden dene), değilse 1
fail() { echo "BASARISIZ: $1" | tee "$OUT/SONUC.txt"; tani "$1"; adb logcat -d 2>/dev/null | tail -n 3000 > "$OUT/logcat-son.txt"; grep -A 40 "FATAL EXCEPTION" "$OUT/logcat-son.txt" | head -80; if sistem_kapatti; then exit 2; fi; exit 1; }
kayit() { adb logcat -d | grep -E "chromium|BA_|AndroidRuntime|FATAL|bilgiatolyesi|BilgiAtolyesi|WebViewFactory|TextToSpeech" > "$OUT/$1.txt"; adb exec-out screencap -p > "$OUT/$1.png"; echo "--- $1"; ozet "$OUT/$1.txt" | tee "$OUT/$1-ozet.txt"; }
ac() { adb shell am start -W -n "$PKG/.MainActivity" || fail "acilis komutu ($1)"; sleep "$2"; kayit "$1"; calisiyor || fail "uygulama calismiyor ($1)"; }
yaz() { adb shell input text "$1"; sleep 1; }
tus() { adb shell input keyevent "$1"; sleep 1; }

# Google Play Hizmetleri'nin kalıcı süreci 60 sn boyunca aynı kalana kadar bekle (en çok 5 dk)
gms_bekle() {
  local son="" ayni=0 p
  for _ in $(seq 1 30); do
    p=$(adb shell pidof com.google.android.gms.persistent 2>/dev/null | tr -d '\r')
    if [ -n "$p" ] && [ "$p" = "$son" ]; then ayni=$((ayni + 1)); else ayni=0; fi
    son="$p"
    [ "$ayni" -ge 6 ] && break
    sleep 10
  done
  echo "Google Play Hizmetleri sureci: ${son:-yok} (ust uste ayni: $ayni)"
}

deneme() {
  local T="t$1" KURULDU=0 N1 N2
  adb shell pm clear "$PKG" > /dev/null
  adb logcat -c
  ac "$T-1-ilk-acilis" 35
  grep -q "BA_READY view=giris" "$OUT/$T-1-ilk-acilis.txt" || fail "giris ekrani acilmadi"
  N1=$(sayac "$OUT/$T-1-ilk-acilis.txt")
  [ -n "$N1" ] && [ "$N1" -ge 1 ] || fail "depolama ilk acilista calismadi"
  if [ "$N1" != 1 ]; then uyar "ilk acilista sayfa $N1 kez yuklendi (etkinlik yeniden kuruldu)"; tani "sayfa yeniden yuklendi"; fi
  grep -q "BA_READY .*tts=true" "$OUT/$T-1-ilk-acilis.txt" || fail "seslendirme koprusu sayfaya baglanmadi"
  grep -q "yonetici=kurulmadi" "$OUT/$T-1-ilk-acilis.txt" || fail "ilk acilista yonetici sifresi sorulmuyor"

  # Yönetici şifresini klavyeyle belirle: yaz, Tab, yaz, Enter
  yaz "Deneme_123"; tus 61; yaz "Deneme_123"; tus 66; sleep 2
  kayit "$T-2-sifre-belirlendi"
  if grep -q "BA_ADMIN kuruldu" "$OUT/$T-2-sifre-belirlendi.txt"; then
    KURULDU=1
    # Yönetici girişi: kullanıcı adı, Tab, şifre, Enter
    yaz "Admin"; tus 61; yaz "Deneme_123"; tus 66; sleep 3
    kayit "$T-3-yonetici-paneli"
    grep -q "BA_VIEW yonetici" "$OUT/$T-3-yonetici-paneli.txt" || uyar "yonetici girisi klavyeyle yapilamadi"
  else
    calisiyor || fail "uygulama sifre belirlenirken kapandi"
    uyar "yonetici sifresi klavyeyle belirlenemedi"
  fi

  # Geri tuşu uygulamayı kapatmamalı
  tus 4; sleep 2
  calisiyor || fail "geri tusu uygulamayi kapatti"

  # Kalıcılık: uygulama tamamen durdurulup yeniden açılır
  adb shell am force-stop "$PKG"
  adb logcat -c
  ac "$T-4-yeniden-acilis" 20
  N2=$(sayac "$OUT/$T-4-yeniden-acilis.txt")
  [ -n "$N2" ] && [ "$N2" -gt "$N1" ] || fail "kayitlar kalici degil"
  [ "$N2" = "$((N1 + 1))" ] || uyar "yeniden acilista sayfa birden cok kez yuklendi (sayac $N1 -> $N2)"
  if [ "$KURULDU" = 1 ]; then
    grep -q "yonetici=kurulu" "$OUT/$T-4-yeniden-acilis.txt" || fail "yonetici sifresi kalici degil"
  fi

  # Bir süre açık kaldıktan sonra da çalışıyor olmalı
  sleep 25
  calisiyor || fail "uygulama acik beklerken kapandi"
  tani "son durum"
  echo "TAMAM (tur $1; yonetici sifresi klavyeyle belirlendi: $KURULDU)" | tee "$OUT/SONUC.txt"
  exit 0
}

adb shell dumpsys webviewupdate 2>/dev/null | grep -i -m 3 "current webview" | tee "$OUT/webview.txt" || true
gms_bekle
adb install -r BilgiAtolyesi.apk || { echo "BASARISIZ: kurulum" | tee "$OUT/SONUC.txt"; exit 1; }

KOD=1
for TUR in 1 2 3 4; do
  echo "=== Tur $TUR ==="
  ( deneme "$TUR" )
  KOD=$?
  [ "$KOD" = 0 ] && break
  if [ "$KOD" = 2 ]; then
    uyar "tur $TUR: Google Play Hizmetleri yeniden baslarken sistem uygulamayi kapatti; tur bastan alinacak"
    sleep 30
    gms_bekle
    continue
  fi
  exit 1
done
if [ "$KOD" != 0 ]; then echo "BASARISIZ: dort turda da sistem uygulamayi kapatti" | tee "$OUT/SONUC.txt"; exit 1; fi
if [ -f "$OUT/uyarilar.txt" ]; then echo "--- uyarilar"; cat "$OUT/uyarilar.txt"; fi
exit 0
