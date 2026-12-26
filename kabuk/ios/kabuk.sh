#!/bin/bash
# macOS'ta (GitHub Actions) çalışır: imzasız, içeriksiz kabuk → Dil-kabuk.ipa. İçerik sonradan doldur.py ile eklenir, imzayı Sideloadly atar.
set -e; cd "$(dirname "$0")"; rm -rf Payload; mkdir -p Payload/Dil.app
xcrun -sdk iphoneos swiftc -O -parse-as-library -target arm64-apple-ios15.4 -Xlinker -dead_strip_dylibs Dil.swift -o Payload/Dil.app/Dil
bash kitaplik.sh Payload/Dil.app/Dil
cp Info.plist Payload/Dil.app/; plutil -convert binary1 Payload/Dil.app/Info.plist; printf 'APPL????' > Payload/Dil.app/PkgInfo
for x in "60x60@2x 120" "60x60@3x 180" "76x76@2x~ipad 152" "83.5x83.5@2x~ipad 167"; do set -- $x; sips -z $2 $2 simge.png --out "Payload/Dil.app/Simge$1.png" >/dev/null; done
rm -f Dil-kabuk.ipa; zip -qry Dil-kabuk.ipa Payload; ls -l Dil-kabuk.ipa
