#!/bin/bash
# APK: bash derle.sh <program klasörü (index.html, veri, resim, ses/ha, ses.pak, ses.dzn)> <çıktı.apk> [sürüm no]
set -e; P=$(realpath "$1"); O=$(realpath -m "$2"); cd "$(dirname "$0")"; N=${3:-1}; J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); trap 'rm -rf $T' EXIT; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
DD=; [ -n "$DENEME" ] && DD=--debug-mode   # DENEME=1: sınama paketi (dışarıdan denetlenebilir), kendi geçici anahtarıyla
IMZA=imza/dil.p12; if [ ! -f $IMZA ]; then mkdir -p imza; head -c 24 /dev/urandom | base64 | tr -d '/+=' > imza/sifre.txt; keytool -genkeypair -storetype PKCS12 -keystore $IMZA -storepass "$(cat imza/sifre.txt)" -alias dil -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Dil Programi" 2>/dev/null; fi
mkdir -p $T/gen $T/cls $T/stub $T/kok/assets; aapt package $DD -f -m -J $T/gen -M AndroidManifest.xml -S res -I $J --min-sdk-version 24 --target-sdk-version 34 --version-code $N --version-name 1.0.$N -F $T/a.apk
python3 - $T/a.apk <<'P'
import sys,zipfile,shutil   # configChanges: 0x40002fff → 0x5000ffff
f=sys.argv[1]; a=zipfile.ZipFile(f); b=zipfile.ZipFile(f+'2','w')
for i in a.infolist():
    d=a.read(i)
    if i.filename=='AndroidManifest.xml': assert d.count(b'\xff\x2f\x00\x40')==1; d=d.replace(b'\xff\x2f\x00\x40',b'\xff\xff\x00\x50')
    b.writestr(i,d,i.compress_type)
b.close(); shutil.move(f+'2',f)
P
javac -nowarn --release 8 -cp $J -d $T/stub stub/android/webkit/*.java 2>$T/n || { cat $T/n; exit 1; }
javac -nowarn --release 8 -cp $J:$T/stub -d $T/cls $T/gen/com/dilprogrami/app/R.java java/com/dilprogrami/app/*.java 2>$T/n || { cat $T/n; exit 1; }
dalvik-exchange --dex --min-sdk-version=24 --output=$T/kok/classes.dex $T/cls; ln -s "$P" $T/kok/assets/program
(cd $T/kok; zip -q -X $T/a.apk classes.dex; zip -q -r -X -n .pak:.webp:.mp3 $T/a.apk assets)
zipalign -f -p 4 $T/a.apk $T/b.apk; apksigner sign --ks $IMZA --ks-pass file:imza/sifre.txt --ks-key-alias dil --min-sdk-version 24 --v1-signing-enabled false --out "$O" $T/b.apk; rm -f "$O.idsig"
apksigner verify --min-sdk-version 24 --verbose "$O" | grep -i "verified using v[23]"; aapt dump badging "$O" | grep "^package\|^sdk\|^target\|label\|uses-perm" | head -8; ls -l "$O" | awk '{printf "%.1f MB\n",$5/1e6}'
