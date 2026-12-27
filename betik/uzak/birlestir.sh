#!/bin/bash
# Parçalardan imzalı APK'yı kurar: bash birlestir.sh <teslim_parca klasörü> <çıktı.apk>
# APK = bas.* + ses.pak + son.*  (ses.pak sürümden sürüme değişmediği sürece bir kez gönderilir: apk.00–05 sürüm 4'ün ilk 6 parçası, ses.pak ATLA baytından sonra başlar; kalanı pak.*)
set -eo pipefail; P=$1; ATLA=55658797
{ cat $P/bas.*; cat $P/apk.0[0-5] | tail -c +$((ATLA+1)); cat $P/pak.*; cat $P/son.*; } > "$2"
sha256sum "$2" | cut -c1-64 | diff - $P/HAZIR && echo "birleştirildi: $(stat -c %s "$2") bayt"
