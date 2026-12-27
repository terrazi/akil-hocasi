#!/bin/bash
# GitHub makinesinde: bash denet.sh <parça 0–19> <süre dk>. Önce okunuşu kökten yanlış olanları üretir (zorla_*), sonra bütün seslerin payına düşenini denetler; çıktı açık anahtarla şifrelenir.
set -eo pipefail; NO=$1; DK=${2:-320}; D=/home/claude/dil; BAS=$SECONDS; CPU=$(nproc); cd $D; mkdir -p indir /tmp/kar ders_ses/kusku_denet cikti
{ cat teslim_parca/apk.0[0-5] | tail -c +55658853; cat teslim_parca/pak.*; } > /tmp/ses.pak; sha256sum /tmp/ses.pak | cut -c1-64 | diff - ders_ses/uzak/denet/pak.sha; rm -rf teslim_parca .git
G=https://github.com/k2-fsa/sherpa-onnx/releases/download; al() { [ -d indir/$2 ] || curl -fsSL --retry 5 $G/$1/$2.tar.bz2 | tar xj -C indir; }
al asr-models sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12 & al asr-models sherpa-onnx-omnilingual-asr-1600-languages-1B-ctc-int8-2025-11-12 & al asr-models sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 & al asr-models sherpa-onnx-whisper-small.en & al tts-models kokoro-multi-lang-v1_0 & wait; ls indir; free -g | sed -n 2p
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 PAY=80 DILIM=80
for ad in heart bella michael emma; do q=(); for i in $(seq 0 $((CPU-1))); do TUR=karma python3 ders_ses/en_onar2.py $ad $D/ders_ses/uzak/denet/zorla_$ad.json $((NO*4+i)) $((DK-(SECONDS-BAS)/60)) > /tmp/kar/z$i.txt 2>&1 </dev/null & q+=($!); done; h=0; for p in "${q[@]}"; do wait $p || h=$((h+1)); done; echo "$((SECONDS-BAS)) sn zorla $ad hata=$h"; [ $h -gt 0 ] && tail -n 3 /tmp/kar/z?.txt | cut -c1-300; done
q=(); for i in $(seq 0 $((CPU-1))); do python3 ders_ses/denet.py $((NO*4+i)) $((DK-(SECONDS-BAS)/60)) /tmp/ses.pak > /tmp/kar/d$i.txt 2>&1 </dev/null & q+=($!); done; h=0; for p in "${q[@]}"; do wait $p || h=$((h+1)); done
echo "$((SECONDS-BAS)) sn denet hata=$h"; tail -qn 1 /tmp/kar/d?.txt | cut -c1-300
find ders_ses/kusku2_* ders_ses/kusku_denet \( -name '*.mp3' -o -name 'onar_*.json' \) -size +0 > /tmp/yeni.txt; wc -l < /tmp/yeni.txt
openssl rand -hex 32 > /tmp/anahtar; tar cf - -T /tmp/yeni.txt | openssl enc -aes-256-cbc -pbkdf2 -pass file:/tmp/anahtar -out cikti/ses_$NO.bin; openssl pkeyutl -encrypt -pubin -inkey betik/uzak/acik.pem -pkeyopt rsa_padding_mode:oaep -in /tmp/anahtar -out cikti/ses_$NO.key; ls -l cikti
