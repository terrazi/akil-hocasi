# İngilizcenin tamamı doğru ses yazımıyla yeniden üretilecek: uzak/tam/liste.json.gz {ses:[yazı…]} + ph.json.gz. Diyalog kişileri (v0_19 sesleri) ayrı: en_kisi.json
import json,gzip,hashlib,os,shutil,runpy
Y='/home/claude/dil/ders_ses/'; q=runpy.run_path('/home/claude/dil/betik/uzak/denet_hazirla.py'); T,K=q['T'],q['K']; md=lambda x:hashlib.md5(x.encode()).hexdigest(); u=lambda t:t if t[-1] in '.!?' else t.rstrip(',:;')+'.'
H=['heart','bella','michael','emma']; L={a:set() for a in H}; D=[]
for h,no,l,y in K:
    if no==4 or h not in T or T[h][0]!='en': continue
    t=T[h][1]
    if h==md('en'+u(t)+'None'): L[H[no]].add(t)
    else: D.append([h,t])
P=json.load(gzip.open(Y+'ph.json.gz','rt',encoding='utf8')); ek=sorted({t for a in L for t in L[a]}-set(P)); print('yazımı olmayan',len(ek),ek[:5])
U=Y+'uzak/tam/'; os.makedirs(U,exist_ok=True); shutil.copy(Y+'ph.json.gz',U); gorulen={}
for a in L:   # aynı karmaya düşen yazılar (sondaki nokta farkı) bir kez
    B={}; [B.setdefault(md('en'+u(t)+'None'),t) for t in sorted(L[a]) if t in P]; L[a]=sorted(B.values(),key=lambda t:(len(t),t)); print(a,len(L[a]))
json.dump(L,gzip.open(U+'liste.json.gz','wt',encoding='utf8'),ensure_ascii=False,separators=(',',':')); json.dump(D,open(Y+'en_kisi.json','w'),ensure_ascii=False); print('diyalog kişisi',len(D),os.listdir(U))
