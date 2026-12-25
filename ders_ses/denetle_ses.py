# python3 denetle_ses.py a1 : eşlemedeki her parçanın dosyası var mı, süresi makul mü; kusurlu listesi
import json,os,sys,glob,subprocess
Y='/home/claude/dil/ders_ses/'; DK='/home/claude/dil/diyalog/ses/'
for d in('ka','en'):
    H=json.load(open(f'{Y}harita_{d}_{sys.argv[1]}.json')); yok=[];sup=[];top=0;ort=0
    for t,h in H.items():
        f=next((p+h+'.mp3' for p in(Y+'ses/',DK) if os.path.exists(p+h+'.mp3')),None)
        if not f: yok.append(t); continue
        ort+=f.startswith(DK); sn=os.path.getsize(f)*8/48000; top+=sn; n=len(t.split('|')[0])
        if sn<.35 or sn>1.5+n*.17 or sn<n*.035: sup.append((t,round(sn,1)))
    print(d,'parça',len(H),'dosyasız',len(yok),yok[:5],'diyalogdan',ort,'toplam dk',round(top/60),'şüpheli süre',len(sup),sup[:15])
R={}
for f in glob.glob(Y+'rapor_ka*.json'): R.update(json.load(open(f)))
K=sorted(((e/max(1,m),e,m,t) for t,(e,m) in R.items() if e),reverse=True); a=[q for q in K if q[0]>=.2]
print('ka ölçülen',len(R),'kusursuz',sum(e==0 for e,m in R.values()),'hata %',round(100*sum(e for e,m in R.values())/sum(m for e,m in R.values()),2),'belirgin (>=%20)',len(a))
open(Y+'kusurlu_ka.txt','w').write('\n'.join(f'{e}/{m} {t}' for _,e,m,t in K)); print([t for *_,t in a][:60])
