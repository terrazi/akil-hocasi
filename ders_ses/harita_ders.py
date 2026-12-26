# Bütün derslerin metin → ses haritaları (sesle_ders.py'deki kuralla aynı); GitHub'da üretilen parçaların haritası orada yazılmaz, sesler alındıktan sonra bu çalıştırılır.
import json,hashlib,glob,os,re,sys
sys.path[:0]=['/home/claude/dil/ders_ses']; from topla import topla; from ton import ton
D='/home/claude/dil/'; Y=D+'ders_ses/'; TN={d:ton(d) for d in('ka','en')}; var=lambda h: os.path.exists(Y+f'ses/{h}.mp3') or os.path.exists(D+f'diyalog/ses/{h}.mp3')
S=[l.split() for l in open(D+'betik/ses_sira.txt',encoding='utf8') if l.strip() and l[0]!='#']; T=[(d,k) for d in('ka','en') for k in('a1','a2','b1','b2','c1','c2')]
for t,_,k in S:
    d={'ka':'ka','enkis':'en','encum':'en','ensoz':'en'}.get(t)
    if d and re.fullmatch(r'[abc][12]ek\d\d',k) and (d,k) not in T: T.append((d,k))
yok=[]; n=top=0
for d,k in T:
    H={}
    for t,kim,_ in topla(d,k)[0]:
        u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; q=TN[d].get(kim) if kim else None; q=None if d=='ka' and q in('1.0','1',None) else q
        h=hashlib.md5((d+u+str(q)).encode()).hexdigest(); H[t+('|'+kim if kim else '')]=h
    f=Y+f'harita_{d}_{k}.json'; e=json.load(open(f)) if os.path.exists(f) else None; n+=e!=H; top+=len(H); json.dump(H,open(f,'w'),ensure_ascii=False)
    yok+=[(d,k,t) for t,h in H.items() if not var(h)]
print('dosya',len(T),'yenilenen',n,'parça',top,'sesi olmayan',len(yok),yok[:12])
