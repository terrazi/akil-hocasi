#!/bin/bash
# Teslim paketleri: imzalı APK'nın içindeki programdan Windows ve iPhone paketini kurar. bash paketle.sh <dil.apk> <çıktı klasörü> [kitaplik klasörü]
set -eo pipefail; A=$(realpath "$1"); C=$(realpath -m "$2"); K=$(cd "$(dirname "$0")/../../kabuk" && pwd); mkdir -p "$C"; T=$(mktemp -d); trap 'rm -rf $T' EXIT
unzip -q "$A" 'assets/program/*' -d $T; P=$T/assets/program; [ -n "$3" ] && { mkdir -p $K/windows/kitaplik; cp -r "$3"/. $K/windows/kitaplik/; }
bash $K/windows/derle.sh $P "$C/Dil-Programi-Kurulum.exe"; python3 $K/ios/doldur.py $K/ios/Dil-kabuk.ipa $P "$C/Dil-Programi.ipa" sesli; mv "$A" "$C/Dil-Programi.apk" 2>/dev/null || cp "$A" "$C/Dil-Programi.apk"; rm -rf "$C/windows"; (cd "$C"; ls -l; sha256sum *)
