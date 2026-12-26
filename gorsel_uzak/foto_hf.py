#!/usr/bin/env python3
"""Görsel arama, anahtarsız büyük açık depolar (kullanıcı 26.12 23:31: "apı istemeyen"): Spawning/megalith-cc0 (2,4 milyon CC0 Flickr fotoğrafı) ve Spawning/PD12M (12 milyon kamu malı/CC0), ikisi de açıklama metinli, resimler herkese açık S3'te.
  hf.txt: türkçe|arama1;arama2 (her aramanın bütün sözcükleri açıklamada geçmeli) → cikti/hf_aday.json + cikti/tabloh_NNN.jpg (10 aday)"""
import os,re,json,io,sys,heapq,time,urllib.request,concurrent.futures as cf,multiprocessing as mp
import pyarrow.parquet as pq
from PIL import Image,ImageOps,ImageDraw,ImageFont
B=os.path.dirname(os.path.abspath(__file__))+'/'; O='cikti/'; os.makedirs(O,exist_ok=True); UA={'User-Agent':'DilProgramiGorsel/1.0 (https://github.com/terrazi/akil-hocasi)'}
KOTU=re.compile(r'watermark|\btext\b|caption|written|\bletter(s|ing)\b|\blogo|poster|banner|sketch|drawing|painting|paint(ed|ing)|cartoon|animat|graphic|illustrat|engrav|etching|lithograph|woodcut|manuscript|\bprint(ed)?\b|\bmaps?\b|diagram|chart|collage|screenshot|black[- ]and[- ]white|monochrome|sepia|grayscale|vintage|antique|historic|old[- ]fashioned|\b1[5-9]\d\ds?\b|century|archiv|sculpture|statue|figurine|artifact|museum|tapestr|\bwine|\bbeer|alcohol|liquor|whisk|cocktail|cigar|smok(ing|es) a|nude|naked|topless|bikini|lingerie|underwear|\bpigs?\b|\bpork|bacon|\bgun\b|rifle|weapon|military|soldier|casino|gambl|poker|\bdead\b|blood|corpse|religio|cross\b',re.I)
OZEL={'melek':'sculpture|statue','asker':'military|soldier','tek boynuzlu at':'sculpture|statue|figurine','şövalye':'historic|century','viking':'historic|century','anıt':'sculpture|statue|historic|museum','iskelet':'museum|artifact'}
def kok(w):
    w=w.lower()
    for e in('ing','ies','es','ed','s'):
        if w.endswith(e) and len(w)-len(e)>=3: w=w[:-len(e)]; break
    if len(w)>3 and w[-1]==w[-2]: w=w[:-1]
    return w[:-1] if len(w)>3 and w[-1] in 'ey' else w
W=[]
for l in open(B+'hf.txt',encoding='utf8'):
    x=l.rstrip('\n').split('|')
    if len(x)>1: W.append((x[0],[[kok(s) for s in re.findall('[a-z]+',q.lower())] for q in x[1].split(';')]))
IZ={}   # çapa: aramanın ilk sözcüğü
for i,(a,Q) in enumerate(W):
    for j,q in enumerate(Q): IZ.setdefault(q[0],[]).append((i,j,q))
def tara(yol):
    H={}; n=0
    for g in pq.ParquetFile(yol).iter_batches(batch_size=20000,columns=['id','url','caption','width','height','license']+(['source'] if 'source' in pq.ParquetFile(yol).schema.names else [])):
        D=g.to_pydict()
        for k,c in enumerate(D['caption']):
            n+=1
            if not c: continue
            w,h=D['width'][k] or 0,D['height'][k] or 0
            if min(w,h)<500 or max(w,h)/max(1,min(w,h))>1.8 or max(w,h)>7000: continue
            T=[kok(s) for s in re.findall('[A-Za-z]+',c[:420])]; yer={}
            for p,s in enumerate(T): yer.setdefault(s,p)
            ad=None
            for s in yer:
                for i,j,q in IZ.get(s,()):
                    if all(z in yer for z in q):
                        if ad is None: m=KOTU.search(c); ad=m.group(0).lower() if m else ''
                        if ad and not(W[i][0] in OZEL and re.search(OZEL[W[i][0]],ad)): continue
                        P=[yer[z] for z in q]; puan=max(P)/12+(max(P)-min(P))/10+len(T)/60+j*.9; L=H.setdefault(i,[])
                        t=(-puan,D['id'][k],D['url'][k],c[:240],w,h,D['license'][k],D.get('source',['']*len(D['id']))[k])
                        heapq.heappush(L,t) if len(L)<22 else heapq.heappushpop(L,t)
    return n,H
def dosyalar(ds):
    J=json.loads(urllib.request.urlopen(urllib.request.Request(f'https://huggingface.co/api/datasets/{ds}/tree/main?recursive=true&limit=1000',headers=UA),timeout=60).read()); return [x['path'] for x in J if x['path'].endswith('.parquet')]
def al(ds,p):
    y='/tmp/'+re.sub(r'\W','_',ds+p)+'.parquet'
    for d in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(f'https://huggingface.co/datasets/{ds}/resolve/main/{p}',headers=UA),timeout=300) as r, open(y,'wb') as f:
                while (b:=r.read(1<<22)): f.write(b)
            return y
        except Exception as e: print('yeniden',p,str(e)[:80],flush=True); time.sleep(10*(d+1))
def is1(a):
    y=al(*a)
    if not y: return 0,{}
    try: return tara(y)
    except Exception as e: print('okunamadı',a,str(e)[:120],flush=True); return 0,{}
    finally: os.path.exists(y) and os.remove(y)
def in1(t):
    try: im=ImageOps.exif_transpose(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(t[2],headers=UA),timeout=60).read()))); im.draft('RGB',(400,400)); im=im.convert('RGB')
    except Exception: return None
    s=im.resize((32,32)).convert('HSV').split()[1]; k=im.copy(); k.thumbnail((138,138)); return k,sum(s.getdata())/1024
if __name__=='__main__':
    H={}; top=0; F=[]
    for ds in ('Spawning/megalith-cc0','Spawning/PD12M'):
        try: d=dosyalar(ds); print(ds,len(d),'dosya',d[:2],flush=True); F+=[(ds,p) for p in d]
        except Exception as e: print('liste yok',ds,e,flush=True)
    t0=time.time()
    with mp.Pool(4) as P:
        for z,(n,R) in enumerate(P.imap_unordered(is1,F)):
            top+=n
            for i,L in R.items(): H[i]=heapq.nlargest(26,H.get(i,[])+L)
            if z%10==0: print(z+1,'/',len(F),top,round(time.time()-t0),'sn',flush=True)
            if time.time()-t0>9000: print('süre'); break
    print('taranan',top,'az',[(W[i][0],len(H.get(i,[]))) for i in range(len(W)) if len(H.get(i,[]))<4],flush=True); V=[]; Y={}
    with cf.ThreadPoolExecutor(8) as P:
        for i,(a,_) in enumerate(W):
            T=sorted(H.get(i,[]),reverse=True)[:16]; L=[]
            for t,r in zip(T,P.map(in1,T)):
                if r is None or r[1]<16 or len(L)>=10: continue
                n=len(L); Y[(i,n)]=r[0]; L.append(dict(n=n,ad=t[3][:90],lisans='CC0' if 'zero' in (t[6] or '') else 'Kamu malı',lisans_url=t[6] or '',kisi=t[7] or '',sayfa=t[2],url=t[2],w=t[4],h=t[5],altyazi=t[3]))
            V.append(dict(i=i,tr=a,L=L)); 
            if i%40==0: print(i,a,len(L),flush=True)
    json.dump(V,open(O+'hf_aday.json','w'),ensure_ascii=False)
    try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    except Exception: f=ImageFont.load_default()
    for t in range(0,len(V),12):
        I=Image.new('RGB',(1520,12*141),'white'); d=ImageDraw.Draw(I)
        for j,v in enumerate(V[t:t+12]):
            d.text((3,j*141+6),f"{v['i']}\n"+'\n'.join(re.findall(r'.{1,14}(?:\s|$)',v['tr'])),fill='black',font=f)
            for a in v['L']: x=118+a['n']*140; I.paste(Y[(v['i'],a['n'])],(x,j*141)); d.rectangle((x,j*141,x+14,j*141+15),fill='white'); d.text((x+3,j*141),str(a['n']),fill='red',font=f)
        I.save(O+f"tabloh_{V[t]['i']:03d}.jpg",quality=80)
    print('BİTTİ',len(V),flush=True)
