# kusku2_ka / kusku2_tr adaylarını denetimdeki eski değerle karşılaştırır: python3 ka_sec2.py [yaz]
import sys,json,glob,os,shutil; Y='/home/claude/dil/ders_ses/'; E={}
for f in glob.glob(Y+'kusku_denet/onar_*.json'): E.update(json.load(open(f)))
YAZ=len(sys.argv)>1; YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a') if YAZ else None
for d,no in(('ka',0),('tr',4)):
    R={}; [R.update(json.load(open(f))) for f in glob.glob(Y+f'kusku2_{d}/onar_*.json')]; k=0; kal=[]
    for h,v in R.items():
        e=E.get(f'{h} {no}',[9])[0]; f=Y+f'kusku2_{d}/{h}.mp3'
        if v[0]<e-.06 and os.path.exists(f):
            k+=1
            if YAZ:
                y=Y+f'ses_tr/{h}.mp3' if d=='tr' else next(q for q in(Y+f'ses/{h}.mp3',f'/home/claude/dil/diyalog/ses/{h}.mp3') if os.path.exists(q))
                if not os.path.exists(Y+f'kusku_eski/{h}.mp3'): shutil.copy(y,Y+f'kusku_eski/{h}.mp3')
                shutil.copy(f,y); YN.write(f'{h} {no}\n')
        if min(e,v[0])>.3: kal.append([h,min(e,v[0]),v[1]])
    print(d,len(R),'daha iyi',k,'hâlâ >.3',len(kal),'ortalama eski',round(sum(E.get(f'{h} {no}',[9])[0] for h in R)/max(1,len(R)),3),'yeni',round(sum(min(v[0],E.get(f'{h} {no}',[9])[0]) for h,v in R.items())/max(1,len(R)),3)); json.dump(kal,open(Y+f'kalan_{d}.json','w'),ensure_ascii=False)
