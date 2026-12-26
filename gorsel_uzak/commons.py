#!/usr/bin/env python3
"""Wikimedia Commons'tan serbest kullanımlı fotoğraf adayları.
  python3 gorsel/commons.py ara [türkçe…]   → /home/claude/oi/commons/<sıra>/aday.json (sözcük başına en çok 8 aday); sonra: indir → <n>.jpg
  python3 gorsel/commons.py tablo           → /home/claude/oi/commons/tablo_NN.jpg (satır = sözcük; seçim numarası üstte)
  python3 gorsel/commons.py al              → gorsel/commons_secim.txt (türkçe|numara[|kırpma: s=sol o=orta r=sağ u=üst a=alt t=tam]) → foto/c-<ad>.webp + resim_bag satırları + kaynak kaydı
Yalnız CC0 / kamu malı / CC BY / CC BY-SA. Alan adları (commons.wikimedia.org, upload.wikimedia.org) kullanıcı tarafından açılmadan ÇALIŞTIRMA."""
import json,os,re,sys,time,html,io,urllib.request,urllib.parse
from PIL import Image,ImageOps,ImageDraw,ImageFont
D='/home/claude/dil/'; C='/home/claude/oi/commons/'; UA='DilProgramiGorsel/1.0 (https://github.com/terrazi/akil-hocasi) Python-urllib/3'
Q=[s.strip().split('|') for s in open(D+'gorsel/commons_sorgu.txt',encoding='utf8') if '|' in s]
IZIN=re.compile(r'^(cc0|cc[ -]zero|public domain|pd\b|cc[ -]by([ -]sa)?[ -]\d)',re.I); RET=re.compile(r'\b(nc|nd|fair use)\b',re.I)
temiz=lambda t: re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',t or ''))).strip()
def getir(u,ikili=False):
    for k in range(25):
        try:
            v=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read(); return v if ikili else json.loads(v)
        except urllib.error.HTTPError as e:
            if e.code not in(429,500,502,503): raise
            time.sleep(max(8,int(e.headers.get('Retry-After') or 8)))   # sunucunun bekleme süresine uyulur
    return None
def uygun(ad,ii):
    m=ii.get('extmetadata',{}); g=lambda k: temiz(m.get(k,{}).get('value','')); l=g('LicenseShortName')
    if ii.get('mime') not in('image/jpeg','image/png') or not IZIN.search(l) or RET.search(l): return None
    if min(ii.get('width',0),ii.get('height',0))<450 or max(ii['width'],ii['height'])/min(ii['width'],ii['height'])>2.2: return None
    if re.search(r'\b(map|logo|flag|diagram|chart|coat of arms|drawing|painting|engraving|poster|scan|book page|svg|icon)\b',ad,re.I): return None
    return dict(ad=ad,lisans=l,lisans_url=g('LicenseUrl'),kisi=g('Artist')[:120],sayfa=ii['descriptionurl'],url=ii.get('thumburl') or ii['url'],w=ii['width'],h=ii['height'],bilgi=g('ImageDescription')[:160])
def ara(sozler):
    """aday listesi: yalnız commons.wikimedia.org"""
    for i,(tr,q) in enumerate(Q):
        k=C+f'{i:03d}/'
        if sozler and tr not in sozler or not sozler and os.path.exists(k+'aday.json'): continue
        L=[]
        for ek in(' filetype:bitmap filemime:jpeg',' filetype:bitmap'):
            p=dict(action='query',format='json',generator='search',gsrsearch=q+ek,gsrnamespace=6,gsrlimit=40,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|ImageDescription')
            for d in range(6):
                r=getir('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)) or {}
                if 'error' not in r: break
                time.sleep(4*(d+1))
            else: print('HATA',tr,str(r)[:80],flush=True); L=None; break
            for x in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda x:x.get('index',99)):
                a=uygun(x['title'][5:],(x.get('imageinfo') or [{}])[0])
                if a and len(L)<8 and a['ad'] not in [y['ad'] for y in L]: a['n']=len(L); L.append(a)
            if len(L)>=5: break
        if L is None: continue
        os.makedirs(k,exist_ok=True); json.dump(dict(tr=tr,q=q,L=L),open(k+'aday.json','w'),ensure_ascii=False); time.sleep(.2)
        if len(L)<3 or i%50==0: print(i,tr,len(L),flush=True)
def indir():
    """küçük boylar (330 piksel): thumb.wikimedia.org; tek bağlantı"""
    ILK=int(os.environ.get('ILK','8')); SOZ=[x for x in sys.argv[2:]]
    for k in sorted(x for x in os.listdir(C) if x.isdigit()):
        if not os.path.exists(C+k+'/aday.json'): continue
        v0=json.load(open(C+k+'/aday.json'))
        if SOZ and v0['tr'] not in SOZ: continue
        for a in v0['L'][:ILK]:
            y=C+f"{k}/{a['n']}.jpg"
            if os.path.exists(y): continue
            try: v=getir(a['url'],True); Image.open(io.BytesIO(v)).verify(); open(y,'wb').write(v)
            except Exception as e: print('alınamadı',k,a['ad'][:50],str(e)[:80],flush=True)
            time.sleep(.12)
def tablo(b=12,n=150):
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); V=[json.load(open(C+x+'/aday.json')) | dict(k=x) for x in sorted(os.listdir(C)) if os.path.exists(C+x+'/0.jpg')]
    for t in range(0,len(V),b):
        T=Image.new('RGB',(130+8*n,b*n),'white'); d=ImageDraw.Draw(T)
        for j,v in enumerate(V[t:t+b]):
            d.text((4,j*n+8),v['k']+'\n'+'\n'.join(re.findall(r'.{1,15}(?:\s|$)',v['tr'])),fill='black',font=f)
            for a in v['L']:
                if not os.path.exists(C+v['k']+f"/{a['n']}.jpg"): continue
                im=ImageOps.exif_transpose(Image.open(C+v['k']+f"/{a['n']}.jpg")).convert('RGB'); im.thumbnail((n-4,n-4)); x=130+a['n']*n; T.paste(im,(x,j*n)); d.rectangle((x,j*n,x+15,j*n+16),fill='white'); d.text((x+3,j*n+1),str(a['n']),fill='red',font=f)
        T.save(C+f'tablo_{t//b:02d}.jpg',quality=82)
    print(-(-len(V)//b),'tablo')
def al():
    E=json.load(open(D+'sozluk/eksik.json')); KP=D+'gorsel/kaynak/acik_kaynak.json'; K=json.load(open(KP)) if os.path.exists(KP) else {}; B=[]; S={q[0]:i for i,q in enumerate(Q)}
    for s in open(D+'gorsel/commons_secim.txt',encoding='utf8'):
        s=s.strip().split('|')
        if len(s)<2 or s[1]=='-': continue
        k=C+f'{S[s[0]]:03d}/'; a=[x for x in json.load(open(k+'aday.json'))['L'] if x['n']==int(s[1])][0]; kr=s[2] if len(s)>2 else 'o'
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(getir(re.sub(r'/330px-','/960px-',a['url']) if a['w']>960 else a['url'],True)))).convert('RGB'); time.sleep(.2); n=min(im.size); fx,fy=im.width-n,im.height-n
        if kr!='t': x={'s':0,'r':fx}.get(kr,fx//2); y={'u':0,'a':fy}.get(kr,fy//2); im=im.crop((x,y,x+n,y+n))
        im.thumbnail((620,620),Image.LANCZOS); ad='c-'+re.sub(r'[^a-z0-9]','',s[0].lower().translate(str.maketrans('çğıöşüâ','cgiosua'))); im.save(D+f'gorsel/kaynak/art/foto/{ad}.webp',quality=90)
        K[ad]=dict(kaynak=a['sayfa'],lisans=a['lisans'],lisans_url=a['lisans_url'],eser=a['ad'],kisi=a['kisi']); B+=[f'{l}:{w}=foto/{ad}' for l in('en','ka') for w in E[s[0]][l]]
    json.dump(K,open(KP,'w'),ensure_ascii=False,indent=0); open('/tmp/commons_bag.txt','w').write('\n'.join(B)); print(len(B),'bağ → /tmp/commons_bag.txt (gözden geçirip resim_bag.txt sonuna ekle; ikinci anlamı farklı sözcükleri çıkar)')
if __name__=='__main__': {'ara':lambda: ara(sys.argv[2:]),'indir':indir,'tablo':tablo,'al':al}[sys.argv[1]]()
