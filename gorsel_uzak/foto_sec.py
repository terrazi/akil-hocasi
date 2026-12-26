#!/usr/bin/env python3
"""GitHub'da toplanan adaylardan seçim. python3 gorsel/foto_sec.py cek|liste|al
  cek   : dil-foto-gecici dalını /home/claude/oi/foto/d'ye alır
  liste : gorsel/foto_secim.txt → gorsel/uzak/secim.txt (ad|960 piksel adresi) ve seçilmeyenler
  al    : cikti/buyuk/*.jpg → foto/c-<ad>.webp + acik_kaynak.json + /tmp/foto_bag.txt"""
import sys,os,re,json,glob,subprocess
from PIL import Image,ImageOps
D='/home/claude/dil/'; F='/home/claude/oi/foto/'; tr=str.maketrans('çğıöşüâîû','cgiosuaiu'); kisa=lambda a: re.sub('[^a-z0-9]','',a.lower().translate(tr))
def bul(A,t,n):
    """n: '3' Commons, 'o3' Open Images, 'h3' Megalith/PD12M, 'y3' ikinci tur Commons, 'p3' Pexels/Pixabay"""
    if n[0] in 'oph':
        for y in glob.glob(F+({'o':'d/cikti/oi_aday.json','h':'d/cikti/hf_aday.json','p':'d/cikti/px_aday_*.json'}[n[0]])):
            for v in json.load(open(y)):
                if v['tr']==t: return [a for a in v['L'] if a['n']==int(n[1:])][0]
    if n[0]=='y': return [a for a in aday(638,9999)[t]['L'] if a['n']==int(n[1:])][0]   # y3: ikinci tur Commons araması (konu.txt 638 ve sonrası)
    return [a for a in A[t]['L'] if a['n']==int(n)][0]
def aday(b=0,s=638): return {v['tr']:v for y in sorted(glob.glob(F+'d/cikti/aday_*.json')) for v in json.load(open(y)) if b<=v['i']<s}
BAG={}   # 4. sütun: yalnız bu sözcüklere bağla (Türkçesi aynı, kendisi başka nesne olanlar için)
def secim():
    S=[]
    for l in open(D+'gorsel/foto_secim.txt',encoding='utf8'):
        l=l.split('#')[0].strip()
        if l: x=l.split('|'); S.append((x[0],x[1],x[2] if len(x)>2 else 'o')); BAG.update({x[0]:x[3].split(',')} if len(x)>3 else {})
    return S
def cek():
    if not os.path.isdir(F+'d'): os.makedirs(F,exist_ok=True); subprocess.run(f'git init -q {F}d; git -C {F}d remote add origin https://github.com/terrazi/akil-hocasi',shell=True,check=True)
    subprocess.run(f'git -C {F}d fetch -q --depth 1 origin dil-foto-gecici && git -C {F}d checkout -q -f FETCH_HEAD',shell=True,check=True); A=aday(); print(len(A),'sözcük adayı', sorted(os.path.basename(y) for y in glob.glob(F+'d/cikti/tablo_*'))[-4:])
def liste():
    A=aday(); L=[]; Z=[]
    for t,n,k in secim():
        a=bul(A,t,n); u=a['url']; L.append(f"c-{kisa(t)}|{u.replace('/330px-','/960px-') if a['w']>960 else u}")
        if a['w']<=960: Z.append((t,a['w'],a['h']))
    open(D+'gorsel/uzak/secim.txt','w').write('\n'.join(L)+'\n'); S={t for t,_,_ in secim()}; print(len(L),'seçim; küçük',Z,'; seçilmeyen',[t for t in A if t not in S])
def al():
    A=aday(); E=json.load(open(D+'sozluk/eksik.json')); KP=D+'gorsel/kaynak/acik_kaynak.json'; K=json.load(open(KP)); B=[]; yok=[]
    for t,n,kr in secim():
        ad='c-'+kisa(t); y=next((p for p in((F+f'd/cikti/buyuk/{ad}.jpg',) if n[0] in 'oh' else (f'/home/claude/oi/buyuk/cikti/buyuk/{ad}.jpg',)) if os.path.exists(p)),'')
        if not y: yok.append(t); continue
        a=bul(A,t,n); im=ImageOps.exif_transpose(Image.open(y)).convert('RGB'); m=min(im.size); fx,fy=im.width-m,im.height-m
        if ',' in kr: x,q,m=[round(float(v)*im.width) for v in kr.split(',')]; im=im.crop((x,q,x+m,q+m))   # 'sol,üst,kenar' (genişliğin oranı)
        elif kr!='t': x={'s':0,'r':fx}.get(kr,fx//2); q={'u':0,'a':fy}.get(kr,fy//2); im=im.crop((x,q,x+m,q+m))
        im.thumbnail((620,620),Image.LANCZOS); im.save(D+f'gorsel/kaynak/art/foto/{ad}.webp',quality=88); K[ad]=dict(kaynak=a['sayfa'],lisans=a['lisans'],lisans_url=a['lisans_url'],eser=a['ad'],kisi=a['kisi']); B+=[f'{w}=foto/{ad}' for w in (BAG.get(t) or [f'{l}:{w}' for l in('en','ka') for w in E.get(t,{}).get(l,[])])]
    json.dump(K,open(KP,'w'),ensure_ascii=False,indent=0); open('/tmp/foto_bag.txt','w').write('\n'.join(B)+'\n'); print(len(B),'bağ; inmeyen',yok)
{'cek':cek,'liste':liste,'al':al}[sys.argv[1]]()
