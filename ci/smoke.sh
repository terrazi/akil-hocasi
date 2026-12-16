#!/usr/bin/env bash
# Emülatörde kurulum ve açılış denemesi.
#  A) Kabuk (deneme sayfasıyla): kuruluyor mu, sayfa açılıyor mu, seslendirme köprüsü, geri tuşu, kalıcı depolama
#  B) Asıl paket (varsa): kuruluyor mu, giriş ekranı açılıyor mu, kayıtlar kalıcı mı
set -u
PKG=com.zekaatolyesi.bilsem
OUT=smoke-out
mkdir -p "$OUT"
fail() { echo "BASARISIZ: $1"; adb logcat -d > "$OUT/logcat-son.txt" 2>/dev/null; grep -A 40 "FATAL EXCEPTION" "$OUT/logcat-son.txt" | head -120; exit 1; }
ozet() { grep -oE "ZA_[A-Z]+ [^\"]*" "$1" | sort -u; }
ac() { adb logcat -c; adb shell am start -W -n "$PKG/.MainActivity" || fail "acilis komutu ($1)"; sleep "$2"; adb logcat -d > "$OUT/$1.txt"; adb exec-out screencap -p > "$OUT/$1.png"; ozet "$OUT/$1.txt" | tee "$OUT/$1-ozet.txt"; adb shell pidof "$PKG" > /dev/null || fail "uygulama calismiyor ($1)"; }
geri() { adb shell input keyevent 4; sleep 3; }

adb shell dumpsys webviewupdate 2>/dev/null | grep -i -m 3 "current webview" | tee "$OUT/webview.txt" || true

echo "=== A) Kabuk ==="
adb install -r ZekaAtolyesi-kabuk.apk || fail "kabuk kurulumu"
ac a1-kabuk 30
grep -q "ZA_READY sayfa=/android_asset/selftest.html" "$OUT/a1-kabuk.txt" || fail "deneme sayfasi acilmadi"
grep -q "ZA_LS n=1" "$OUT/a1-kabuk.txt" || fail "depolama ilk acilista calismadi"
grep -q "ZA_TTS .*kopru=true" "$OUT/a1-kabuk.txt" || fail "seslendirme koprusu yok"
geri
adb logcat -d | grep -q "ZA_BACK 1" || fail "geri tusu sayfaya ulasmadi"
geri
adb shell pidof "$PKG" > /dev/null || fail "geri tusu uygulamayi kapatti"
adb shell am force-stop "$PKG"
ac a2-kabuk-yeniden 15
grep -q "ZA_LS n=2" "$OUT/a2-kabuk-yeniden.txt" || fail "kabuk kayitlari kalici degil"
adb uninstall "$PKG" > /dev/null

if [ -f ZekaAtolyesi.apk ]; then
  echo "=== B) Asil paket ==="
  adb install -r ZekaAtolyesi.apk || fail "asil paket kurulumu"
  ac b1-giris 40
  grep -q "ZA_READY view=login" "$OUT/b1-giris.txt" || fail "giris ekrani acilmadi"
  grep -q "acilis=1 " "$OUT/b1-giris.txt" || fail "depolama ilk acilista calismadi"
  grep -q "ZA_READY .*tts=true" "$OUT/b1-giris.txt" || fail "seslendirme koprusu sayfaya baglanmadi"
  geri
  adb shell pidof "$PKG" > /dev/null || fail "geri tusu uygulamayi kapatti"
  adb shell am force-stop "$PKG"
  ac b2-yeniden 20
  grep -q "acilis=2 " "$OUT/b2-yeniden.txt" || fail "kayitlar kalici degil"
else
  echo "Asil paket yok (ZA_KEY tanimli degil): yalnizca kabuk denendi."
fi
rm -f "$OUT"/*.txt.tmp
echo "TAMAM"
