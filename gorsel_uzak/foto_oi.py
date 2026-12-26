#!/usr/bin/env python3
"""Görsel arama, ikinci arşiv: Open Images (Flickr fotoğrafları, CC BY 2.0) + Localized Narratives altyazıları. GitHub işinde çalışır (kullanıcı yönergesi 26.12 23:19).
  oi.txt: türkçe|altyazıda aranacak İngilizce kalıp → cikti/oi_aday.json + cikti/tabloo_NNN.jpg (10 aday)"""
import os,re,json,csv,io,urllib.request,concurrent.futures as cf
from PIL import Image,ImageOps,ImageDraw,ImageFont
B=os.path.dirname(os.path.abspath(__file__))+'/'; O='cikti/'; os.makedirs(O,exist_ok=True); UA={'User-Agent':'DilProgramiGorsel/1.0 (https://github.com/terrazi/akil-hocasi)'}
G='https://storage.googleapis.com/'; N=G+'localized-narratives/annotations/open_images_%s_captions.jsonl'
BIL=dict(validation=G+'openimages/2018_04/validation/validation-images-with-rotation.csv',test=G+'openimages/2018_04/test/test-images-with-rotation.csv',train=G+'openimages/2018_04/train/train-images-boxable-with-rotation.csv')
KOTU=re.compile(r'watermark|\btext\b|written|\bdates?\b|\blogo|quot|poster|banner|hoarding|sketch|drawing|painting|cartoon|animat|graphic|depict|collage|screenshot|edited|black and white|monochrome|\bwine|\bbeer|alcohol|liquor|whisky|cigar|smoking|naked|nude|bikini|lingerie|underwear|\bbra\b|\bpigs?\b|\bpork|\bgun\b|rifle|casino|gambl|poker|dead\b|blood|blurr?(ed)? image|not clear',re.I)
W=[(a,re.compile(r,re.I)) for a,r in (l.rstrip('\n').split('|',1) for l in open(B+'oi.txt',encoding='utf8') if '|' in l)]; H={a:[] for a,_ in W}; say=0
ac=lambda u,t: urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t)
for bol in('validation','test','train_v6'):
    try: f=ac(N%bol,120)
    except Exception as e: print('yok',bol,e,flush=True); continue
    for l in f:
        x=json.loads(l); c=x['caption']; say+=1; k=len(c.split())
        if k>75 or KOTU.search(c): continue
        for a,r in W:
            m=r.search(c)
            if m: H[a].append((k/30+m.start()/60,x['image_id'],bol.split('_')[0],c[:220]))
print('altyazı',say,'eşleşmesi az',[(a,len(L)) for a,L in H.items() if len(L)<5],flush=True)
S={}; ID={}
for a,L in H.items():
    L.sort(); G2=set(); T=[]
    for s,i,b,c in L:
        ky=' '.join(c.lower().split()[:9])
        if ky in G2 or i in G2: continue
        G2|={ky,i}; T.append(dict(id=i,b=b,c=c))
        if len(T)>=18: break
    S[a]=T
    for t in T: ID.setdefault(t['b'],set()).add(t['id'])
M={}
for b,I in ID.items():
    for r in csv.DictReader(io.TextIOWrapper(ac(BIL[b],300),encoding='utf8',newline='')):
        if r['ImageID'] in I: M[r['ImageID']]=r
print('bilgi',len(M),'/',sum(map(len,ID.values())),flush=True)
def in1(t):
    u=f"https://open-images-dataset.s3.amazonaws.com/{t['b']}/{t['id']}.jpg"
    try: im=ImageOps.exif_transpose(Image.open(io.BytesIO(ac(u,60).read()))).convert('RGB')
    except Exception: return None
    w,h=im.size; k=im.copy(); k.thumbnail((138,138)); s=im.resize((32,32)).convert('HSV').split()[1]; return (u,w,h,k,sum(s.getdata())/1024)
V=[]; R={}
with cf.ThreadPoolExecutor(6) as P:
    for i,(a,T) in enumerate(S.items()):
        T=[t for t in T if t['id'] in M and 'creativecommons.org/licenses/by/' in M[t['id']]['License']]; L=[]
        for t,z in zip(T,P.map(in1,T)):
            if not z or len(L)>=10 or min(z[1],z[2])<500 or max(z[1],z[2])/min(z[1],z[2])>1.9 or z[4]<18: continue
            m=M[t['id']]; n=len(L); R[(i,n)]=z[3]; L.append(dict(n=n,ad=m['Title'],lisans='CC BY 2.0',lisans_url=m['License'],kisi=m['Author'],sayfa=m['OriginalLandingURL'],url=z[0],w=z[1],h=z[2],altyazi=t['c']))
        V.append(dict(i=i,tr=a,L=L)); print(i,a,len(L),flush=True)
json.dump(V,open(O+'oi_aday.json','w'),ensure_ascii=False)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: f=ImageFont.load_default()
for t in range(0,len(V),12):
    I=Image.new('RGB',(1520,12*141),'white'); d=ImageDraw.Draw(I)
    for j,v in enumerate(V[t:t+12]):
        d.text((3,j*141+6),f"{v['i']}\n"+'\n'.join(re.findall(r'.{1,14}(?:\s|$)',v['tr'])),fill='black',font=f)
        for a in v['L']: x=118+a['n']*140; I.paste(R[(v['i'],a['n'])],(x,j*141)); d.rectangle((x,j*141,x+14,j*141+15),fill='white'); d.text((x+3,j*141),str(a['n']),fill='red',font=f)
    I.save(O+f"tabloo_{V[t]['i']:03d}.jpg",quality=80)
print('BİTTİ',len(V))
