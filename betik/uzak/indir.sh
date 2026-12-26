#!/bin/bash
# Geçici daldaki şifreli sesleri alır, birleştirir, özetini denetler: bash betik/uzak/indir.sh → /home/claude/ses_gecici/gelen/ses_N.{bin,key}
set -eo pipefail; K=/home/claude/ses_gecici; mkdir -p $K/gelen; cd $K; [ -d d ] || { git init -q d; git -C d remote add origin https://github.com/terrazi/akil-hocasi; }
git -C d fetch -q --depth 1 origin dil-ses-gecici; git -C d checkout -q -f FETCH_HEAD
for z in d/ses_*.ozet; do n=$(basename $z .ozet); [ -f gelen/$n.tamam ] && continue; cat d/$n.bin.* > gelen/$n.bin; (cd gelen; sha256sum -c ../$z) || exit 1; cp d/$n.key gelen/; touch gelen/$n.tamam; done; ls -la gelen | tail -25
