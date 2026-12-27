#!/bin/bash
# Paketleri teslime gönderir (kullanıcı kararı 27.12 07:03: eski depo, dil-programi dalı; program bitince silinecek). İmzalı APK üç bölüm hâlinde teslim_parca/ altına: bas.* + ses.pak (pak.*) + son.*
#   bash teslim_gonder.sh ses     ses.pak'ın tamamı (pak.*, eskiler silinir); ses değişmedikçe bir kez
#   bash teslim_gonder.sh paket   bas.* + son.* ve en son HAZIR → "Dil programı teslim paketleri" işi başlar
set -e; Y=/home/claude/dil/kabuk/yapi; A=$Y/dil.apk; cd /home/claude/akil-hocasi; [ "$(git branch --show-current)" = dil-programi ]; T=teslim_parca
gonder() { git add -A "$@"; git diff --cached --quiet && { echo "değişmedi: $*"; return; }; git commit -qm "teslim paketi: $(basename "$1")…"; for d in 1 2 3 4; do git push -q origin dil-programi 2>&1 | tail -2; [ "$(git ls-remote --heads origin dil-programi | cut -f1)" = "$(git rev-parse HEAD)" ] && { echo "$(TZ=Europe/Istanbul date +%H:%M:%S) gönderildi: $*"; return; }; sleep $((d*8)); done; echo "GÖNDERİLEMEDİ $*"; exit 1; }
sira() { L=(); for f in "$@"; do L+=("$f"); [ ${#L[@]} -ge 3 ] && { gonder "${L[@]}"; L=(); }; done; [ ${#L[@]} -gt 0 ] && gonder "${L[@]}"; true; }
cat > /tmp/teslim_bol.py <<'P'
import sys,zipfile,struct
kip,A,PAK,T=sys.argv[1:]; N=90<<20
if kip=='ses': f=open(PAK,'rb'); o=0; f.seek(0,2); son=f.tell()
else:
    f=open(A,'rb'); i=zipfile.ZipFile(A).getinfo('assets/program/ses.pak'); assert i.compress_type==0
    f.seek(i.header_offset); h=f.read(30); o=i.header_offset+30+sum(struct.unpack('<HH',h[26:30])); son=o+i.file_size; f.seek(0,2); boy=f.tell()
def bol(ad,a,b):
    f.seek(a); n=0
    while a<b: d=f.read(min(N,b-a)); open(f'{T}/{ad}.{n:02d}','wb').write(d); a+=len(d); n+=1
    return n
print('pak',bol('pak',o,son)) if kip=='ses' else print('bas',bol('bas',0,o),'son',bol('son',son,boy))
P
if [ "$1" = ses ]; then rm -f $T/pak.* $T/apk.*; python3 /tmp/teslim_bol.py ses "$A" $Y/program/ses.pak $T; sira $T/pak.*; gonder $T
elif [ "$1" = paket ]; then rm -f $T/bas.* $T/son.* $T/HAZIR; python3 /tmp/teslim_bol.py paket "$A" - $T; sha256sum "$A" | cut -c1-64 > /tmp/HAZIR
  mv /tmp/HAZIR $T/HAZIR; bash /home/claude/dil/betik/uzak/birlestir.sh $T $Y/birlesik.apk; rm $Y/birlesik.apk; mv $T/HAZIR /tmp/HAZIR
  sira $T/bas.* $T/son.*; mv /tmp/HAZIR $T/HAZIR; gonder $T/HAZIR; git log -1 --format=%H
fi
