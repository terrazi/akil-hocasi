#!/bin/bash
# Kuşkulu İngilizce tek sözcüklerin onarımı: heart bitince öbür üç ses. Bitenler ders_ses/kusku[_ad]/ içinde; yerine koyma: python3 betik/onar_koy.py
cd /home/claude/dil; exec 8>/tmp/onar.kilit; flock -n 8 || exit 0
while pgrep -f "en_onar.py ders_ses/kusku_liste" >/dev/null; do sleep 10; done
for ad in heart bella michael emma; do
  l=ders_ses/kusku_$ad.json; [ $ad = heart ] && l=ders_ses/kusku_liste.json
  for i in 0 1; do SES=$ad python3 ders_ses/en_onar.py $l 200 $i >> /tmp/kar/onar_$ad$i.txt 2>/tmp/kar/onar_h$i.txt 8>&- & done; wait
  echo "$(TZ=Europe/Istanbul date '+%d.%m %H:%M') $ad bitti" >> /tmp/kar/onar_tur.txt
done
