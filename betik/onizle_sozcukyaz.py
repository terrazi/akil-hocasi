# Sözcük Yaz oyununun tek dosyalık önizlemesi (harf_yaz/yap.py ile aynı veriler)
import json,base64,io,hashlib,os
from PIL import Image
D='/home/claude/dil/'; b=lambda x:base64.b64encode(x).decode(); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')); R=lambda f:open(D+f,encoding='utf8').read()
H=json.load(open(D+'harf_yaz/harfler.json')); HS={h:b(open(D+f'ders_ses/harf/{h}_ses.mp3','rb').read()) for h in H}; W={}; OS={}
for q in json.load(open(D+'program/veri/ornek_ka.json')).values():
    for w,t,a in q:
        if w in W: continue
        p=next(p for p in(D+'gorsel/kaynak/art/'+a+'.webp',D+'gorsel/android/app/src/main/assets/'+a+'.webp') if os.path.exists(p)); i=Image.open(p).convert('RGBA'); i.thumbnail((220,220)); f=io.BytesIO(); i.save(f,'WEBP',quality=80)
        W[w]=dict(s=w,t=t,r='data:image/webp;base64,'+b(f.getvalue())); h=hashlib.md5(('ka'+w+'.None').encode()).hexdigest(); OS[w]=b(open(next(p for p in(D+'ders_ses/ses/'+h+'.mp3',D+'diyalog/ses/'+h+'.mp3') if os.path.exists(p)),'rb').read())
s='<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sözcük Yaz</title><style>body{margin:0;background:#f6f3ec}'+R('program/src/sozcukyaz.css')+'</style></head><body><main id="oyun"></main><script>\n'+R('program/src/kabuk.js')+R('program/src/depo.js')+R('program/src/ses.js')+R('program/src/simge_ses.js')+R('program/src/simge.js')+R('program/src/sozcukyaz.js')+f'\nconst HS={J(HS)},OS={J(OS)};window.OYUN=SozcukYaz(document.getElementById("oyun"),{{dil:"ka",harf:{J(H)},sozcuk:{J(list(W.values()))},harfSes:h=>HS[h],sozSes:s=>OS[s]}});\n</script></body></html>'
open(D+'program/onizleme/Sözcük Yaz oyunu deneme.html','w',encoding='utf8').write(s)
u=[len(w) for w in W]; print(round(len(s)/1e6,1),'MB; kolay',sum(n<=4 for n in u),'orta',sum(5<=n<=6 for n in u),'zor',sum(n>=7 for n in u))
