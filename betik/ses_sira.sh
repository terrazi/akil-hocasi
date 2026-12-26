#!/bin/bash
# Seslendirme sırası: betik/ses_sira.txt'deki ilk bitmemiş işi iki süreçle 9 dakikalık turlarla yapar; liste her turda yeniden okunur.
# Başlat: setsid nohup bash betik/ses_sira.sh >/dev/null 2>&1 &     Biten işler: ders_ses/ses_biten.txt     Günlük: ders_ses/ses_tur.txt
cd /home/claude/dil/ders_ses; exec 9>/tmp/ses_sira.kilit; flock -n 9 || exit 0; touch ses_biten.txt; son=""; sonk=-1
while true; do
  is=$(grep -v '^#' ../betik/ses_sira.txt | grep . | grep -vxF -f ses_biten.txt | head -1); [ -z "$is" ] && break
  read -r tur ses duz <<< "$is"; q=()
  for i in 0 1; do
    if [ $tur = ka ]; then python3 sesle_ders.py ka $duz 9 $i > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!)
    elif [ $tur = tr ]; then python3 tr_uret.py $ses 9 $i /home/claude/dil/ders_ses/tr_liste_$duz.json > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!)
    elif [ $tur = enonar ]; then CIK=/home/claude/dil/ders_ses/kusku/ ILK=1 SES=$ses python3 en_sozcuk.py /home/claude/dil/ders_ses/$duz 9 $i > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!)
    elif [ $tur = enkis ]; then python3 sesle_ders.py en $duz 9 $i > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!)
    elif [ $tur = encum ]; then TUR=cumle SES=$ses python3 en_sozcuk.py $duz 9 $i > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!)
    else SES=$ses python3 en_sozcuk.py $duz 9 $i > /tmp/kar/ks$i.txt 2>&1 9>&- & q+=($!); fi
  done
  wait "${q[@]}"; k=$(for i in 0 1; do grep -oh 'kalan [0-9]*' /tmp/kar/ks$i.txt | tail -1; done | awk '{s+=$2;n++}END{print n==2?s:-1}')
  echo "$(TZ=Europe/Istanbul date '+%d.%m %H:%M') $is kalan $k" >> ses_tur.txt
  if [ "$k" -eq 0 ] || { [ "$is" = "$son" ] && [ "$k" -eq "$sonk" ]; }; then echo "$is" >> ses_biten.txt; fi
  son="$is"; sonk=$k; [ "$k" -eq -1 ] && sleep 20
done
