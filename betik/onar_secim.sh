#!/bin/bash
# Gelen onarım adaylarını dört okuyucuda eskisiyle karşılaştırır (iki süreç); günlük /tmp/kar/secim.txt. Sonra python3 betik/onar_koy.py
cd /home/claude/dil; for ad in heart bella michael emma; do for i in 0 1; do OMP_NUM_THREADS=1 python3 ders_ses/onar_sec.py $ad $i >> /tmp/kar/secim.txt 2>/tmp/kar/secim_h$i.txt & done; wait; done; echo BİTTİ >> /tmp/kar/secim.txt
