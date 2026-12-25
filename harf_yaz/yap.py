import json,base64,io,hashlib,os
from PIL import Image
D='/home/claude/dil/'; b=lambda x:base64.b64encode(x).decode(); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
H=json.load(open('harfler.json')); S={h:b(open(f'../ders_ses/harf/{h}_ses.mp3','rb').read()) for h in H}
O=json.load(open(D+'program/veri/ornek_ka.json')); RE={}; OS={}
def ses(w):
    h=hashlib.md5(('ka'+w+'.None').encode()).hexdigest()
    return next(p for p in(D+'ders_ses/ses/'+h+'.mp3',D+'diyalog/ses/'+h+'.mp3') if os.path.exists(p))
def resim(a):
    p=next(p for p in(D+'gorsel/kaynak/art/'+a+'.webp',D+'gorsel/android/app/src/main/assets/'+a+'.webp') if os.path.exists(p)); i=Image.open(p).convert('RGBA'); i.thumbnail((260,260)); f=io.BytesIO(); i.save(f,'WEBP',quality=80); return 'data:image/webp;base64,'+b(f.getvalue())
for q in O.values():
    for w,t,a in q: RE.setdefault(a,None) or RE.__setitem__(a,RE[a] or resim(a)); OS[w]=OS.get(w) or b(open(ses(w),'rb').read())
s=open('sablon.html',encoding='utf8').read()
for k,v in dict(CSS=open('../program/src/harfyaz.css',encoding='utf8').read(),HYJS=open('../program/src/harfyaz.js',encoding='utf8').read(),SESJS=open('../program/src/ses.js',encoding='utf8').read()+open('../program/src/simge_ses.js',encoding='utf8').read()+open('../program/src/simge.js',encoding='utf8').read(),HARF=J(H),SES=J(S),ORNEK=J(O),RESIM=J(RE),ORNEKSES=J(OS)).items(): assert s.count('__'+k+'__')==1,k; s=s.replace('__'+k+'__',v)
open('Harf yazılışı deneme.html','w',encoding='utf8').write(s); print('dosya',round(len(s)/1e6,1),'MB','resim',len(RE),'sözcük sesi',len(OS))
