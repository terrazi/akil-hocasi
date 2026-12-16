#!/usr/bin/env bash
# Emülatörde kurulum ve açılış denemesi (yayımlanacak paketin kendisiyle).
# Zorunlu denetimler: kurulum, giriş ekranının açılması, seslendirme köprüsü, kayıtların kalıcılığı.
# Klavyeyle yapılan adımlar (yönetici şifresi belirleme ve giriş) emülatör girdisine bağlı olduğundan uyarı düzeyindedir.
set -u
PKG=com.zekaatolyesi.bilsem
OUT=smoke-out
mkdir -p "$OUT"
# Teşhis: süreç durumu, öndeki ekran ve günlükteki çökme / sonlanma izleri (derleme günlüğüne yazılır)
tani() {
  echo "--- tani: $1"
  echo "surec: $(adb shell pidof "$PKG" 2>&1 | tr -d '\r' || true)"
  adb shell dumpsys activity activities 2>/dev/null | grep -E "topResumedActivity|mResumedActivity|ResumedActivity:" | head -2
  adb logcat -d -b main,system,crash 2>/dev/null | grep -iE "zekaatolyesi|Fatal signal|FATAL EXCEPTION|has died|Killing [0-9]|ANR in|lowmemorykiller|Render process|icerik sureci|chromium.*(ERROR|FATAL)" | grep -v "ZA_" | tail -n 40 | cut -c1-260
}
calisiyor() { for _ in 1 2 3; do adb shell pidof "$PKG" > /dev/null 2>&1 && return 0; sleep 2; done; return 1; }
fail() { echo "BASARISIZ: $1" | tee "$OUT/SONUC.txt"; tani "$1"; adb logcat -d 2>/dev/null | tail -n 3000 > "$OUT/logcat-son.txt"; grep -A 40 "FATAL EXCEPTION" "$OUT/logcat-son.txt" | head -120; exit 1; }
uyar() { echo "UYARI: $1" | tee -a "$OUT/uyarilar.txt"; }
ozet() { grep -oE "ZA_[A-Z]+ [^\"]*" "$1" | awk '!seen[$0]++'; }
kayit() { adb logcat -d | grep -E "chromium|ZA_|AndroidRuntime|FATAL|zekaatolyesi|WebViewFactory|TextToSpeech" > "$OUT/$1.txt"; adb exec-out screencap -p > "$OUT/$1.png"; echo "--- $1"; ozet "$OUT/$1.txt" | tee "$OUT/$1-ozet.txt"; }
ac() { adb logcat -c; adb shell am start -W -n "$PKG/.MainActivity" || fail "acilis komutu ($1)"; sleep "$2"; kayit "$1"; calisiyor || fail "uygulama calismiyor ($1)"; }
yaz() { adb shell input text "$1"; sleep 1; }
tus() { adb shell input keyevent "$1"; sleep 1; }

adb shell dumpsys webviewupdate 2>/dev/null | grep -i -m 3 "current webview" | tee "$OUT/webview.txt" || true

# Emülatör açılır açılmaz sistem çok yoğundur; denemeye başlamadan önce durulmasını bekle
sleep 45
sayac() { grep -oE "acilis=[0-9]+" "$1" | tail -n 1 | cut -d= -f2; }

adb install -r ZekaAtolyesi.apk || fail "kurulum"
ac 1-ilk-acilis 40
grep -q "ZA_READY view=login" "$OUT/1-ilk-acilis.txt" || fail "giris ekrani acilmadi"
N1=$(sayac "$OUT/1-ilk-acilis.txt")
[ -n "$N1" ] && [ "$N1" -ge 1 ] || fail "depolama ilk acilista calismadi"
if [ "$N1" != 1 ]; then uyar "ilk acilista sayfa $N1 kez yuklendi (etkinlik yeniden kuruldu)"; tani "sayfa yeniden yuklendi"; fi
grep -q "ZA_READY .*tts=true" "$OUT/1-ilk-acilis.txt" || fail "seslendirme koprusu sayfaya baglanmadi"
grep -q "yonetici=kurulmadi" "$OUT/1-ilk-acilis.txt" || fail "ilk acilista yonetici sifresi sorulmuyor"

# Yönetici şifresini klavyeyle belirle: yaz, Tab, yaz, Enter
KURULDU=0
yaz "Deneme_123"; tus 61; yaz "Deneme_123"; tus 66; sleep 2
kayit 2-sifre-belirlendi
if grep -q "ZA_ADMIN kuruldu" "$OUT/2-sifre-belirlendi.txt"; then
  KURULDU=1
  # Yönetici girişi: kullanıcı adı, Tab, şifre, Enter
  yaz "Admin"; tus 61; yaz "Deneme_123"; tus 66; sleep 3
  kayit 3-yonetici-paneli
  grep -q "ZA_VIEW admin" "$OUT/3-yonetici-paneli.txt" || uyar "yonetici girisi klavyeyle yapilamadi"
else
  uyar "yonetici sifresi klavyeyle belirlenemedi"
fi

# Geri tuşu uygulamayı kapatmamalı
tus 4; sleep 2
calisiyor || fail "geri tusu uygulamayi kapatti"

# Kalıcılık: uygulama tamamen durdurulup yeniden açılır
adb shell am force-stop "$PKG"
ac 4-yeniden-acilis 20
N2=$(sayac "$OUT/4-yeniden-acilis.txt")
[ -n "$N2" ] && [ "$N2" -gt "$N1" ] || fail "kayitlar kalici degil"
[ "$N2" = "$((N1 + 1))" ] || uyar "yeniden acilista sayfa birden cok kez yuklendi (sayac $N1 -> $N2)"
if [ "$KURULDU" = 1 ]; then
  grep -q "yonetici=kurulu" "$OUT/4-yeniden-acilis.txt" || fail "yonetici sifresi kalici degil"
fi
# Bir süre açık kaldıktan sonra da çalışıyor olmalı
sleep 25
calisiyor || fail "uygulama acik beklerken kapandi"
tani "son durum"
echo "TAMAM (yonetici sifresi klavyeyle belirlendi: $KURULDU)" | tee "$OUT/SONUC.txt"
