#!/usr/bin/env python3
"""Görsel arama, üçüncü kaynak: Pexels ve/veya Pixabay (ücretsiz API anahtarı; kullanıcı anahtarı GitHub deposunun gizli alanına kendisi koyar: PEXELS_KEY, PIXABAY_KEY). GitHub işinde çalışır.
  foto_px.py BAŞ SON → cikti/px_aday_BAŞ.json + cikti/tablop_NNN.jpg (konu.txt sırası, sözcük başına 10 aday)
Ölçüt: gerçek fotoğraf, kısa kenar en az 600 piksel, en-boy en çok 1,9; yapay üretim, çizim, yazılı/afiş, alkol, domuz, kumar yok."""
import os,re,sys,json,io,time,urllib.request,urllib.parse,urllib.error,concurrent.futures as cf
from PIL import Image,ImageOps,ImageDraw,ImageFont
B=os.path.dirname(os.path.abspath(__file__))+'/'; O='cikti/'; os.makedirs(O,exist_ok=True); PX=os.environ.get('PEXELS_KEY','').strip(); PB=os.environ.get('PIXABAY_KEY','').strip(); UA='DilProgramiGorsel/1.0 (https://github.com/terrazi/akil-hocasi)'
KOTU=re.compile(r'ai[ -]?generated|\bai art|midjourney|watermark|\btext\b|quote|poster|banner|signage|illustration|drawing|painting|cartoon|clip ?art|vector|\brender|3d|mockup|collage|\bwine|\bbeer|alcohol|liquor|whisk[e]?y|vodka|champagne|cocktail|cigar|smoking|nude|naked|topless|bikini|lingerie|underwear|sexy|sensual|\bpigs?\b|pork|bacon|\bham\b|casino|gambl|poker|\bgun\b|blood|dead\b',re.I)
def al(u,bas=None):
    for d in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA,**(bas or {})}),timeout=60)
        except urllib.error.HTTPError as e:
            if e.code in(401,403): print('anahtar kabul edilmedi',e.code,u.split('?')[0],flush=True); sys.exit(3)
            if e.code==400: return None
            s=e.headers.get('X-Ratelimit-Reset') or e.headers.get('X-RateLimit-Reset') or '30'; s=int(float(s)); s=s-int(time.time()) if s>1e9 else s; time.sleep(min(3700,max(10,s+2)))
        except Exception: time.sleep(5)
    return None
def pexels(q):
    r=al('https://api.pexels.com/v1/search?'+urllib.parse.urlencode(dict(query=q,per_page=24,size='medium')),{'Authorization':PX}); L=[]
    if not r: return L
    kal=int(r.headers.get('X-Ratelimit-Remaining') or 99); J=json.loads(r.read())
    for p in J.get('photos',[]): L.append(dict(ad=p.get('alt') or p['url'].rstrip('/').rsplit('/',1)[-1],lisans='Pexels License',lisans_url='https://www.pexels.com/license/',kisi=p['photographer'],sayfa=p['url'],url=p['src']['original']+'?auto=compress&cs=tinysrgb&w=1000',kucuk=p['src']['medium'],w=p['width'],h=p['height'],k='Pexels'))
    if kal<2: time.sleep(20)
    return L
def pixabay(q):
    r=al('https://pixabay.com/api/?'+urllib.parse.urlencode(dict(key=PB,q=q[:100],image_type='photo',safesearch='true',per_page=30,min_width=800,min_height=600))); L=[]
    for p in (json.loads(r.read()).get('hits',[]) if r else []):
        if p.get('isAiGenerated'): continue
        L.append(dict(ad=p['tags'],lisans='Pixabay Content License',lisans_url='https://pixabay.com/service/license-summary/',kisi=p['user'],sayfa=p['pageURL'],url=p['largeImageURL'],kucuk=p['webformatURL'],w=p['imageWidth'],h=p['imageHeight'],k='Pixabay'))
    time.sleep(.7); return L
def kucuk(a):
    try: im=ImageOps.exif_transpose(Image.open(io.BytesIO(al(a['kucuk']).read()))).convert('RGB'); im.thumbnail((138,138)); return im
    except Exception: return None
def main(b,s):
    if not(PX or PB): print('Anahtar yok: PEXELS_KEY ya da PIXABAY_KEY gizli alanı boş.'); sys.exit(3)
    K=[(x[0],x[2]) for x in (l.rstrip('\n').split('|') for l in open(B+'konu.txt',encoding='utf8')) if len(x)>2]; V=[]; R={}
    with cf.ThreadPoolExecutor(4) as P:
        for i,(tr,q) in list(enumerate(K))[b:s]:
            H=[h for h in ([pexels(q)] if PX else [])+([pixabay(q)] if PB else [])]; H=[[a for a in h if not KOTU.search(a['ad']) and min(a['w'],a['h'])>=600 and max(a['w'],a['h'])/min(a['w'],a['h'])<=1.9] for h in H]; S=[]; G=set()
            while len(S)<10 and any(H):
                for h in H:
                    if h and len(S)<10:
                        a=h.pop(0)
                        if a['sayfa'] not in G: G.add(a['sayfa']); a['n']=len(S); S.append(a)
            for a,im in zip(S,P.map(kucuk,S)):
                if im: R[(i,a['n'])]=im
            for a in S: a.pop('kucuk')
            V.append(dict(i=i,tr=tr,q=q,L=S)); print(i,tr,len(S),flush=True)
    json.dump(V,open(O+f'px_aday_{b:03d}.json','w'),ensure_ascii=False)
    try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    except Exception: f=ImageFont.load_default()
    for t in range(0,len(V),12):
        I=Image.new('RGB',(1520,12*141),'white'); d=ImageDraw.Draw(I)
        for j,v in enumerate(V[t:t+12]):
            d.text((3,j*141+6),f"{v['i']}\n"+'\n'.join(re.findall(r'.{1,14}(?:\s|$)',v['tr'])),fill='black',font=f)
            for a in v['L']:
                im=R.get((v['i'],a['n'])); x=118+a['n']*140
                if im: I.paste(im,(x,j*141))
                d.rectangle((x,j*141,x+14,j*141+15),fill='white'); d.text((x+3,j*141),str(a['n']),fill='red',font=f)
        I.save(O+f"tablop_{V[t]['i']:03d}.jpg",quality=80)
    print('BİTTİ',b,s,flush=True)
if __name__=='__main__': main(int(sys.argv[1]),int(sys.argv[2]))
