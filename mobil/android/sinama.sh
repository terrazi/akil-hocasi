#!/bin/bash
# Öykünücüde derleme sonrası sınama: uygulama kurulur, açılır; kendi içinde sınav tanımlayıp form PDF'i üretir
# ve sonucu SDSINAMA etiketiyle günlüğe yazar.
set -e
adb install -r SinavDegerlendirme.apk
adb logcat -c
adb shell am start -n com.terrazi.sinavdegerlendirme/.MainActivity --ez sdSelfTest true
for i in $(seq 1 100); do
  sleep 5
  if adb logcat -d -s SDSINAMA:I | grep -qE "OK surum|FAIL"; then break; fi
done
adb logcat -d -s SDSINAMA:I | tail -3
adb exec-out screencap -p > ekran-android.png || true
adb shell dumpsys package com.google.android.webview | grep -m1 versionName || true
adb logcat -d -s SDSINAMA:I | grep -q "OK surum"
