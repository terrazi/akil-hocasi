#!/usr/bin/env python3
"""Wikimedia Commons'tan serbest kullanımlı fotoğraf adayları (GitHub işinde çalışır; kullanıcı onayı 26.12 22:38).
  foto.py ara BAŞ SON  → cikti/aday_BAŞ.json + cikti/tablo_NNN.jpg (satır = sözcük, 10 aday)
  foto.py al           → secim.txt (ad|küçük resim adresi) → cikti/buyuk/<ad>.jpg (960 piksel)
Wikimedia kuralları: tanıtıcı User-Agent, sorguda tek bağlantı, resimde tek bağlantı, ölçünlü boylar, Retry-After'a uyma."""
import sys,os,json,re,time,html,io,threading,queue,urllib.request,urllib.parse,urllib.error
from PIL import Image,ImageOps,ImageDraw,ImageFont
B=os.path.dirname(os.path.abspath(__file__))+'/'; O='cikti/'; os.makedirs(O+'buyuk',exist_ok=True)
UA='DilProgramiGorsel/1.0 (https://github.com/terrazi/akil-hocasi) Python-urllib/3'; A='https://commons.wikimedia.org/w/api.php?'; SAY=dict(sorgu=0,resim=0,bekle=0)
def al(u,dene=8):
    for d in range(dene):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=45).read()
        except urllib.error.HTTPError as e:
            if e.code not in(429,500,502,503): return b''
            SAY['bekle']+=1; time.sleep(max(5,int(e.headers.get('Retry-After') or 5)))
        except Exception: time.sleep(4)
    return b''
def api(dene=5,**p):
    for d in range(dene):
        t=time.time(); SAY['sorgu']+=1; v=al(A+urllib.parse.urlencode(dict(action='query',format='json',maxlag=5,**p))); time.sleep(max(.25,min(1,(time.time()-t)*.5)))
        try: r=json.loads(v)
        except Exception: r={}
        if r and 'error' not in r: return r
        time.sleep(3*(d+1))
    return {}
temiz=lambda t: re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',t or ''))).strip()
IZIN=re.compile(r'^(cc0|cc[ -]zero|public domain|pd\b|cc[ -]by([ -]sa)?[ -]\d)',re.I); RET=re.compile(r'\b(nc|nd|fair use)\b',re.I)
KOTU=re.compile(r'watermark|\bmeme\b|nude|naked|topless|breast|erotic|sex|bikini|penis|vulva|fetish|lingerie|porn|condom|corpse|\bdead\b|blood|gore\b|autops|\bwine|\bbeer|vodka|whisk[e]?y|alcohol|pork|\bpigs?\b|\bham\b|bacon|casino|poker|cigar|smoking|nazi|hitler|trump|putin|biden|obama|zelensk|\b1[5-8]\d\d\b|\b19[0-6]\d\b|bundesarchiv|LCCN|coat of arms|signature|\bmaps?\b|\blogo|flag of|diagram|\bchart|drawing|painting|engraving|woodcut|illustration|lithograph|\bicon\b|cartoon|comic strip|clipart|screenshot|graffiti|mural|protest|Wellcome|AI[- ]generated|Midjourney|DALL|Stable Diffusion',re.I)
ORT=dict(prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|ImageDescription|Assessments|DateTimeOriginal')
def sec(r,kat,arama):
    L=[]
    for x in r.get('query',{}).get('pages',{}).values():
        i=(x.get('imageinfo') or [{}])[0]; m=i.get('extmetadata',{}); g=lambda k: temiz(str(m.get(k,{}).get('value',''))); l=g('LicenseShortName'); w,h=i.get('width',0),i.get('height',0); ad=x['title'][5:]
        if i.get('mime') not in('image/jpeg','image/png') or not IZIN.search(l) or RET.search(l) or min(w,h)<500 or max(w,h)/min(w,h)>1.9: continue
        if KOTU.search(ad+' '+g('ImageDescription')[:200]) and not re.search('postcard|stamp',kat,re.I): continue
        y=re.search(r'\b(1[89]\d\d)\b',g('DateTimeOriginal'))
        if y and int(y.group(1))<1985: continue
        o=max(w,h)/min(w,h); s=3*bool(re.search('quality|featured|valued|potd',g('Assessments')))+1.2*(o<1.55)+.5*(o<1.35)+min(w*h/1e6,12)/12-1.2*bool(re.match(r'(IMG|DSC|P\d|\d{4,})',ad)); kw=[q[:5].lower() for q in re.findall(r'[A-Za-z]{4,}',kat)]; s+=.8*any(k in ad.lower() for k in kw)
        if arama: s=100-x.get('index',99)+.8*s
        L.append(dict(ad=ad,lisans=l,lisans_url=g('LicenseUrl'),kisi=g('Artist')[:120],sayfa=i.get('descriptionurl',''),url=(i.get('thumburl') or '').split('?')[0],w=w,h=h,kat=('arama: ' if arama else '')+kat,p=round(s,2)))
    return sorted((a for a in L if a['url']),key=lambda a:-a['p'])
def konular(K):
    """var olan konular; yönlendirmeler asıl adına çevrilir"""
    ad=list(dict.fromkeys(k for _,L,_ in K for k in L)); Y={}
    for i in range(0,len(ad),50):
        r=api(titles='|'.join('Category:'+x for x in ad[i:i+50]),prop='categoryinfo|links',plnamespace=14,pllimit='max'); n={x['to']:x['from'] for x in r.get('query',{}).get('normalized',[])}
        for x in r.get('query',{}).get('pages',{}).values():
            z=x.get('categoryinfo',{}); a=n.get(x['title'],x['title'])[9:]; f,s=z.get('files',0),z.get('subcats',0)
            if f or s: Y[a]=(x['title'][9:],f)
            elif 'missing' not in x and x.get('links'): Y[a]=(x['links'][0]['title'][9:],1)
    return Y
def ara(b,s):
    K=[(x[0],x[1].split(';'),x[2]) for x in (l.rstrip('\n').split('|') for l in open(B+'konu.txt',encoding='utf8')) if len(x)>2]; N=len(K); P=list(enumerate(K))[b:s]; Y=konular([k for _,k in P]); Q=queue.Queue(); R={}
    def indir():
        while True:
            x=Q.get()
            if x is None: return
            i,a=x; v=al(a['url']); SAY['resim']+=1
            try: im=ImageOps.exif_transpose(Image.open(io.BytesIO(v))).convert('RGB'); im.thumbnail((138,138)); R[(i,a['n'])]=im
            except Exception: pass
            time.sleep(.08)
    T=threading.Thread(target=indir); T.start(); V=[]
    for i,(tr,L,q) in P:
        H=[sec(api(3,generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=40,**ORT),q,1)]
        for kat in L:
            if kat not in Y: continue
            asil,f=Y[kat]; O2=sec(api(generator='categorymembers',gcmtitle='Category:'+asil,gcmtype='file',gcmlimit=100,**ORT),asil,0) if f else []
            if len(O2)<4:
                alt=[x['title'][9:] for x in api(list='categorymembers',cmtitle='Category:'+asil,cmtype='subcat',cmlimit=40).get('query',{}).get('categorymembers',[])]; alt=[a for a in alt if not KOTU.search(a) and ' by ' not in a and not re.search(r' in (art|heraldry)|museum|videos|audio',a)]
                for a in sorted(alt,key=lambda a:not re.search('quality|featured',a,re.I))[:2]: O2+=sec(api(generator='categorymembers',gcmtitle='Category:'+a,gcmtype='file',gcmlimit=60,**ORT),a,0)
            if O2: H.append(O2)
            if sum(len(h)>=6 for h in H[1:])>=2: break
        S=[];G=set()
        while len(S)<10 and any(H):
            for h in H:
                while h:
                    a=h.pop(0); ky=re.sub(r'[\d\W_]+','',a['ad'].lower())[:16]
                    if a['ad'] in G or ky and ky in G: continue
                    G|={a['ad'],ky}; a['n']=len(S); S.append(a); Q.put((i,a)); break
                if len(S)>=10: break
        V.append(dict(i=i,tr=tr,q=q,L=S)); print(i,tr,len(S),flush=True)
    Q.put(None); T.join(); json.dump(V,open(O+f'aday_{b:03d}.json','w'),ensure_ascii=False)
    try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    except Exception: f=ImageFont.load_default()
    for t in range(0,len(V),12):
        I=Image.new('RGB',(1520,12*141),'white'); d=ImageDraw.Draw(I)
        for j,v in enumerate(V[t:t+12]):
            d.text((3,j*141+6),f"{v['i']}\n"+'\n'.join(re.findall(r'.{1,14}(?:\s|$)',v['tr'])),fill='black',font=f)
            for a in v['L']:
                im=R.get((v['i'],a['n'])); x=118+a['n']*140
                if im: I.paste(im,(x,j*141)); d.rectangle((x,j*141,x+14,j*141+15),fill='white'); d.text((x+3,j*141),str(a['n']),fill='red',font=f)
        I.save(O+f"tablo_{V[t]['i']:03d}.jpg",quality=80)
    print('BİTTİ',b,s,SAY,flush=True); return N
def buyuk():
    for l in open(B+'secim.txt',encoding='utf8'):
        x=l.strip().split('|')
        if len(x)<2: continue
        y=O+f'buyuk/{x[0]}.jpg'
        if os.path.exists(y): continue
        v=al(x[1]); 
        try: Image.open(io.BytesIO(v)).verify(); open(y,'wb').write(v)
        except Exception: print('alınamadı',x[0],x[1][-60:],flush=True)
        time.sleep(.12)
    print('BİTTİ',len(os.listdir(O+'buyuk')),SAY)
if __name__=='__main__': ara(int(sys.argv[2]),int(sys.argv[3])) if sys.argv[1]=='ara' else buyuk()
