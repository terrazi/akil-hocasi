#!/bin/bash
# Parçalardan imzalı APK'yı kurar: bash birlestir.sh <teslim_parca klasörü> <çıktı.apk>      APK = bas.* + pak.* (ses.pak) + son.*
set -eo pipefail; P=$1; cat $P/bas.* $P/pak.* $P/son.* > "$2"
sha256sum "$2" | cut -c1-64 | diff - $P/HAZIR && echo "birleştirildi: $(stat -c %s "$2") bayt"
