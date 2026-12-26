#!/bin/bash
# Dört paketin ortak içeriği: kabuk/yapi/program (index.html, veri, resim, ses/ha, ses.pak, ses.dzn). Önce: python3 betik/paketle.py klasor && python3 kabuk/ses/pak.py cevir
set -e; cd "$(dirname "$0")"; C=../program/cikti; Y=yapi/program; rm -rf $Y; mkdir -p $Y/ses; cp -l $C/index.html $Y/; cp -rl $C/veri $C/resim $Y/; cp -rl $C/ses/ha $Y/ses/; python3 ses/pak.py paket $Y; du -sh $Y | cut -f1; find $Y -type f | wc -l
