#!/bin/bash
# GitHub makinesinde: bash tam.sh <parça 0–19> <süre dk>. İngilizce sesleri üretir+denetler (en_tam.py), Opus paketine çevirir; çıktı açık anahtarla şifrelenir.
set -eo pipefail; NO=$1; DK=${2:-330}; D=/home/claude/dil; BAS=$SECONDS; CPU=4; cd $D; mkdir -p indir /tmp/kar cikti kabuk/ses
G=https://github.com/k2-fsa/sherpa-onnx/releases/download; al() { [ -d indir/$2 ] || curl -fsSL --retry 5 $G/$1/$2.tar.bz2 | tar xj -C indir; }
al asr-models sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 & al asr-models sherpa-onnx-whisper-small.en & al tts-models kokoro-multi-lang-v1_0 & wait; ls indir; free -g | sed -n 2p; nproc; lscpu | grep 'Model name'
for k in "pakla 28000 22000" "pakla20 20000 20000"; do set -- $k; gcc -O3 -march=native -DKISA=$2 -DUZUN=$3 -o /tmp/$1 kabuk/ses/pakla.c -lopus -lmpg123 -lm; done
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 DILIM=$((${PARCA:-20}*CPU)); rm -f /tmp/tam.pak*
for s in heart:0:pakla bella:1:pakla20 michael:2:pakla20 emma:3:pakla20; do IFS=: read ad no arac <<< "$s"; q=()
  for i in $(seq 0 $((CPU-1))); do python3 ders_ses/en_tam.py $ad $((NO*CPU+i)) $((DK-(SECONDS-BAS)/60)) > /tmp/kar/t$i.txt 2>&1 </dev/null & q+=($!); done; h=0; for p in "${q[@]}"; do wait $p || h=$((h+1)); done
  echo "$((SECONDS-BAS)) sn $ad hata=$h"; tail -qn 1 /tmp/kar/t?.txt | cut -c1-300
  find ders_ses/tam_$ad -name '*.mp3' | sort | awk -F/ -v n=$no '{h=$NF; sub(/\.mp3$/,"",h); print h, n, $0}' > /tmp/liste_$ad; /tmp/$arac /tmp/tam.pak /tmp/liste_$ad 2>&1 | tail -1
done
ls -l /tmp/tam.pak*; tar cf /tmp/hepsi.tar -C /tmp tam.pak tam.pak.dz -C $D ders_ses/kusku_tam
openssl rand -hex 32 > /tmp/anahtar; openssl enc -aes-256-cbc -pbkdf2 -pass file:/tmp/anahtar -in /tmp/hepsi.tar -out cikti/ses_$NO.bin; openssl pkeyutl -encrypt -pubin -inkey betik/uzak/acik.pem -pkeyopt rsa_padding_mode:oaep -in /tmp/anahtar -out cikti/ses_$NO.key; ls -l cikti
