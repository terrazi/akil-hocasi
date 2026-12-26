# Duy ve Diz oyununun tek dosyalık önizlemeleri (İngilizce ve Gürcüce ayrı dosya)
import json,base64,io,hashlib,os,re,glob
from PIL import Image
D='/home/claude/dil/'; b=lambda x:base64.b64encode(x).decode(); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')); R=lambda f:open(D+f,encoding='utf8').read()
def ses(h): return next((p for p in(D+'ders_ses/ses/'+h+'.mp3',D+'diyalog/ses/'+h+'.mp3') if os.path.exists(p)),None)
def resim(a):
    p=next(p for p in(D+'gorsel/kaynak/art/'+a+'.webp',D+'gorsel/android/app/src/main/assets/'+a+'.webp') if os.path.exists(p)); i=Image.open(p).convert('RGBA'); i.thumbnail((220,220)); f=io.BytesIO(); i.save(f,'WEBP',quality=80); return 'data:image/webp;base64,'+b(f.getvalue())
def ka():
    W={}
    for q in json.loads(R('program/veri/ornek_ka.json')).values():
        for w,t,a in q: W.setdefault(w,(t,a,ses(hashlib.md5(('ka'+w+'.None').encode()).hexdigest())))
    return W
def en():
    H={};W={}
    for k in('a1','a2'): H.update(json.loads(R(f'ders_ses/harita_en_{k}.json')))
    # resmi sözcüğü tam göstermeyenler
    at='hello king painter draw link delete skate flat numbers recycle colour'.split()
    for f in sorted(glob.glob(D+'dersler/en/a[12]_*.txt')):
        for l in open(f,encoding='utf8'):
            m=re.match(r'soz: ([a-z]{3,11}) = ([^|(]+?)\|((?:foto|nesne)/\S+)$',l.rstrip('\n'))
            if m and m[1] in H and m[1] not in at and ses(H[m[1]]): W.setdefault(m[1],(m[2].strip(),m[3],ses(H[m[1]])))
    return W
def liste(d):
    M={}; [M.update({a:x for a,x in json.loads(R(f'ders_ses/harita_en_{k}.json')).items() if a not in M}) for k in('a1','a2')]; W={}
    for w,v in json.loads(R(f'program/veri/duydiz_{d}.json')).items():
        s=ses(hashlib.md5(('ka'+w+'.None').encode()).hexdigest() if d=='ka' else M.get(w,'')) or ses(v[2] if len(v)>2 else '')
        if s: W[w]=(v[0],v[1],s)
    return W
HS={h:b(open(D+f'ders_ses/harf/{h}_ses.mp3','rb').read()) for h in json.loads(R('harf_yaz/harfler.json'))}
for d,W,ad in(('en',en(),'Duy ve Diz İngilizce deneme'),('ka',ka(),'Duy ve Diz Gürcüce deneme')):
    W=liste(d)   # sözcük listesi artık betik/duydiz_liste.py'den gelir; bu betik onu yalnız okur
    OS={w:b(open(s,'rb').read()) for w,(_,_,s) in W.items()}; S=[dict(s=w,t=t,r=resim(a)) for w,(t,a,_) in W.items()]
    s='<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Duy ve Diz</title><style>body{margin:0;background:#f6f3ec}'+R('program/src/sozcukyaz.css')+R('program/src/duydiz.css')+'</style></head><body><main id="oyun"></main><script>\n'+R('program/src/kabuk.js')+R('program/src/depo.js')+R('program/src/ses.js')+R('program/src/simge_ses.js')+R('program/src/simge.js')+R('program/src/duydiz.js')+f'\nconst HS={J(HS) if d=="ka" else "{}"},OS={J(OS)};window.OYUN=DuyDiz(document.getElementById("oyun"),{{dil:"{d}",sozcuk:{J(S)},harfSes:h=>HS[h],sozSes:s=>OS[s]}});\n</script></body></html>'
    open(D+f'program/onizleme/{ad}.html','w',encoding='utf8').write(s); u=[len(w) for w in W]; print(ad,round(len(s)/1e6,1),'MB',len(W),'sözcük; 2-3:',sum(n<=3 for n in u),'2-4:',sum(n<=4 for n in u),'4:',u.count(4),'3-5:',sum(3<=n<=5 for n in u),'5-6:',sum(5<=n<=6 for n in u),'7+:',sum(n>=7 for n in u))
