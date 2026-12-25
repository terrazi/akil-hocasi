# Gürcüce alfabe bölümünün tek dosyalık önizlemesi
import json,base64,io,hashlib,os,re
from PIL import Image
D='/home/claude/dil/'; b=lambda x:base64.b64encode(x).decode(); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')); R=lambda f:open(D+f,encoding='utf8').read()
def dosya(h): return next((p for p in(D+'ders_ses/ses/'+h+'.mp3',D+'diyalog/ses/'+h+'.mp3') if os.path.exists(p)),None)
def resim(a,n=230):
    p=next(p for p in(D+'gorsel/kaynak/art/'+a+'.webp',D+'gorsel/android/app/src/main/assets/'+a+'.webp') if os.path.exists(p)); i=Image.open(p).convert('RGBA'); i.thumbnail((n,n)); f=io.BytesIO(); i.save(f,'WEBP',quality=80); return 'data:image/webp;base64,'+b(f.getvalue())
M=json.loads(R('ders_ses/harita_ka_a1.json')); SZ=json.loads(R('program/veri/sozluk_ka.json')); H=json.loads(R('harf_yaz/harfler.json')); OR=json.loads(R('program/veri/ornek_ka.json'))
DL=[];SES={};RE={};SOZ={};yok=set()
def al(t,kim=None):
    t=re.sub(r'\s+',' ',re.sub(r'[{}]','',t).replace('…','...')).strip()
    for k in([t+'|'+kim] if kim else [])+[t]:
        if k in M and dosya(M[k]): SES[k]=dosya(M[k]); return
    if len(re.sub(r'[^ა-ჰ]','',t))>1 and '___' not in t: yok.add(t)
def soz(t):
    for w in re.findall(r'[ა-ჰ]+(?:-[ა-ჰ]+)*',t):
        if w in SZ: SOZ[w]=SZ[w]
        if len(w)>1: al(w)
for u in range(1,6):
    U=json.loads(R(f'program/veri/ders/ka_a1_{u:02d}.json'))
    for d in U['dersler']:
        if not any(s['t']=='harf' for s in d['izle']): continue
        DL.append(dict(unite=u,ders=d))
        for s in d['izle']:
            if s.get('g'): RE[s['g']]=1
            if s.get('s'): al(s['s'],s.get('k')); soz(s['s'])
            for x in re.findall(r'\{(.*?)\}',s.get('m','')): soz(x); al(x) if len(x.split())<2 and len(x)>1 else None
        for q in d['dene']+d['test']:
            if q['t']=='resim': RE[q['s']]=1
            for x in re.findall(r'\{(.*?)\}','|'.join([q['s'],q['d'],q['a']]+q['y'])): soz(x); al(x)
for q in OR.values():
    for w,t,a in q: RE[a]=1
OS={w:b(open(dosya(hashlib.md5(('ka'+w+'.None').encode()).hexdigest()),'rb').read()) for q in OR.values() for w,_,_ in q}
OY={w:dict(s=w,t=t,r=a) for q in OR.values() for w,t,a in q}
HS={h:b(open(D+f'ders_ses/harf/{h}_ses.mp3','rb').read()) for h in H}; RE={a:resim(a) for a in RE}; SES={k:b(open(p,'rb').read()) for k,p in SES.items()}
F=''.join('@font-face{font-family:"Noto Sans Georgian";font-weight:%d;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:U+10A0-10FF}'%(w,b(open(D+f'program/font/noto-sans-georgian-georgian-{w}-normal.woff2','rb').read())) for w in(400,700))
css=F+'body{margin:0;background:#f6f3ec}'+''.join(R('program/src/'+x) for x in('sozcukyaz.css','duydiz.css','harfyaz.css','ders.css','alfabe.css'))
js=''.join(R('program/src/'+x) for x in('depo.js','ses.js','simge_ses.js','simge.js','harfyaz.js','sozcukyaz.js','duydiz.js','ders.js','alfabe.js'))
s='<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gürcü alfabesi</title><style>'+css+'</style></head><body><main id="b"></main><script>\n'+js+f'''
{{const M={J(SES)},HS={J(HS)},OS={J(OS)},RE={J(RE)},tem=t=>t.replace(/…/g,'...').replace(/\\s+/g,' ').trim();
const V={{dil:'ka',ses:(t,k)=>M[tem(t)+(k?'|'+k:'')]||(k?null:OS[tem(t)]),harfSes:h=>HS[h],harf:{J(H)},ornek:{J(OR)},resim:r=>RE[r],sozSes:s=>OS[s],sozluk:{J(SOZ)}}};
window.B=AlfabeBolumu(document.getElementById('b'),{{dersler:{J(DL)},V,oyunSozcuk:{J(list(OY.values()))}.map(x=>({{...x,r:RE[x.r]}}))}})}}
</script></body></html>'''
open(D+'program/onizleme/Gürcü alfabesi bölümü.html','w',encoding='utf8').write(s); print(round(len(s)/1e6,1),'MB ders',len(DL),'ses',len(SES),'resim',len(RE),'sözlük',len(SOZ),'sesi olmayan',sorted(yok))
