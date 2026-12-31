#!/bin/sh
# yerelmodel sınaması için: KOPEK_YM_KITAPLIK (libkopekllama.so klasörü), KOPEK_YM_MODEL (küçük rastgele model), isteğe bağlı KOPEK_YM_YINELEMELI ve KOPEK_YM_GERCEK.
# Telefon çekirdeğinin bütün sınamaları: derler, komut çözücüyü ön çalışmayla karşılaştırır, ağ katmanını benzetime karşı dener.
set -e
K=$(cd "$(dirname "$0")" && pwd); R=$K/../../robot; C=/tmp/kopekjava
[ -x /tmp/benzetim ] || g++ -std=c++17 -O1 -o /tmp/benzetim $R/test_pc/benzetim.cpp $R/src/govde/cekirdek.cpp $R/src/goz/gozcekirdek.cpp $R/src/ortak/yardimci.cpp
rm -rf $C && mkdir -p $C
javac --release 8 -nowarn -encoding UTF-8 -d $C $(find $K/src $K/sinama -name "*.java") 2>&1 | grep -v "Picked up\|bootstrap class path\|source value 8\|target value 8\|To suppress\|warnings$" || true
cp $K/kaynak/komutlar.tsv $C/
for s in "$@"; do
  case $s in
    komut) java -Dfile.encoding=UTF-8 -cp $C kopek.sinama.KomutKarsilastirma $K/kaynak 2>&1 | grep -v "Picked up" ;;
    ag) java -Dfile.encoding=UTF-8 -cp $C kopek.sinama.AgSinama /tmp/benzetim $R/test_pc/kareler 2>&1 | grep -v "Picked up" ;;
    gercekmodel) java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Djava.library.path="$KOPEK_YM_KITAPLIK" -cp $C kopek.sinama.GercekModelSinama "$KOPEK_GERCEK_MODEL" $K/kaynak 2>&1 | grep -v "Picked up" ;;
    yerelmodel) java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Djava.library.path="$KOPEK_YM_KITAPLIK" -cp $C kopek.sinama.YerelModelSinama "$KOPEK_YM_MODEL" "${KOPEK_YM_YINELEMELI:--}" $KOPEK_YM_GERCEK 2>&1 | grep -v "Picked up" ;;
    *) java -Dfile.encoding=UTF-8 -cp $C kopek.sinama.$s /tmp/benzetim $R/test_pc/kareler $K/kaynak 2>&1 | grep -v "Picked up" ;;
  esac
done
