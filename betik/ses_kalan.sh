#!/bin/bash
# Büyük üretimden sonra eksik kalan sesler: ders_ses/kalan/<tür>_<ses>_000.json listelerini yerelde iki süreçle üretir. Günlük: /tmp/ses_kalan.log
cd /home/claude/dil; D=$PWD; exec 9>/tmp/ses_kalan.kilit; flock -n 9 || exit 0; export PAY=2 OLC_T=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for f in ders_ses/kalan/*.json; do ad=kalan/$(basename $f); b=$(basename $f .json); tur=${b%%_*}; ses=${b#*_}; ses=${ses%_*}; q=()
  for i in 0 1; do case $tur in
    ka) python3 ders_ses/sesle_ders.py ka $ad 60 $i;; enkis) python3 ders_ses/sesle_ders.py en $ad 60 $i;; tr) python3 ders_ses/tr_uret.py $ses 60 $i $D/ders_ses/$ad;;
    encum) TUR=cumle SES=$ses python3 ders_ses/en_sozcuk.py $D/ders_ses/$ad 60 $i;; ensoz) SES=$ses python3 ders_ses/en_sozcuk.py $D/ders_ses/$ad 60 $i;; esac > /tmp/kar/kl$i.txt 2>&1 9>&- & q+=($!); done
  wait "${q[@]}"; echo "$(TZ=Europe/Istanbul date +%H:%M) $b $(grep -oh 'kalan [0-9]*' /tmp/kar/kl?.txt | tr '\n' ' ') $(tail -qn1 /tmp/kar/kl?.txt | cut -c1-120 | tr '\n' ' ')" >> /tmp/ses_kalan.log
done; echo BİTTİ >> /tmp/ses_kalan.log
