#!/bin/bash
# Paketleri teslime gönderir: imzalı APK 90 MB'lık parçalarla dil-programi dalına (teslim_parca/), son gönderimde HAZIR → "Dil programı teslim paketleri" işi başlar. Kullanıcı kararı 27.12 07:03 (eski depo; program bitince silinecek)
set -e; A=/home/claude/dil/kabuk/yapi/dil.apk; cd /home/claude/akil-hocasi; [ "$(git branch --show-current)" = dil-programi ]
rm -rf teslim_parca; mkdir teslim_parca; split -b 90m -d -a 2 "$A" teslim_parca/apk.; n=0; L=()
gonder() { git add "$@"; git commit -qm "teslim paketi: parça $(basename "$1")…"; for d in 1 2 3 4; do git push -q origin dil-programi 2>&1 | tail -2; [ "$(git ls-remote --heads origin dil-programi | cut -f1)" = "$(git rev-parse HEAD)" ] && { echo "$(TZ=Europe/Istanbul date +%H:%M:%S) gönderildi: $*"; return; }; sleep $((d*8)); done; echo "GÖNDERİLEMEDİ $*"; exit 1; }
for f in teslim_parca/apk.*; do L+=("$f"); [ ${#L[@]} -ge 3 ] && { gonder "${L[@]}"; L=(); }; done; [ ${#L[@]} -gt 0 ] && gonder "${L[@]}"
sha256sum "$A" | cut -c1-64 > teslim_parca/HAZIR; gonder teslim_parca/HAZIR
