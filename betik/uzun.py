# belirgin uzun doğru yanıtlar: python3 uzun.py ka b1 -> ünite:satır|soru|doğru|yanlışlar
import sys,glob
l,k=sys.argv[1:3]
for f in sorted(glob.glob(f'/home/claude/dil/dersler/{l}/{k}_*.txt')):
    for i,s in enumerate(open(f),1):
        p=s.rstrip('\n').split('|')
        if p[0] in('sec','dinle') and len(p)>=4:
            o=[len(x) for x in p[3].split(';')]
            if len(p[2])>=1.25*max(o) and len(p[2])-max(o)>=5: print(f'{f.split("/")[-1][3:-4]}:{i}|{p[1]}|{p[2]}|{p[3]}')
