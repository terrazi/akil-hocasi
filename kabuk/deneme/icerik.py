# Gerçek sistem sınamasının küçük içeriği: sınama betiğinin istediği dosyaları tarayıcıda izler, yalnız onları alır → deneme/icerik.zip
#   Depo herkese açık: Gürcüce ses örneği (kişisel kullanım lisansı) ve imza anahtarı KONMAZ; ses olarak yalnız İngilizce ve Türkçe örnekler girer.
import asyncio,json,os,struct,sys,shutil,re,zipfile
from urllib.parse import urlparse,unquote
sys.path.insert(0,'/home/claude/dil/kabuk'); Y='/home/claude/dil/kabuk/yapi/program/'; H='/home/claude/dil/kabuk/yapi/deneme/'; BU='/home/claude/dil/kabuk/deneme/'
D=open(Y+'ses.dzn','rb').read(); N=struct.unpack('>I',D[8:12])[0]; F=open(Y+'ses.pak','rb'); KY={D[12+i*24:12+i*24+17]:i for i in range(N)}; ADL=['','bella','michael','emma','tr']
TUR={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg'}
def karma(y):
    p=y.split('/'); return bytes.fromhex(p[-1][:32])+bytes([ADL.index(p[1] if len(p)==4 else '')]) if p[0]=='ses' and len(p[-1])==36 else None
def ses(k): i=KY[k]; o=12+i*24; F.seek(int.from_bytes(D[o+20:o+24],'big')); return F.read(int.from_bytes(D[o+17:o+20],'big'))
def oku_js(ad): s=open(Y+'veri/'+ad+'.js',encoding='utf8').read(); return json.loads(s[s.index(',')+1:s.rindex(')')])
EN={v for ad in os.listdir(Y+'veri') if re.match(r'ses_en',ad) for v in (lambda o:[x for x in o.values() if isinstance(x,str)])(oku_js(ad[:-3]))}
def temiz(k): return k[16]==4 or k[:16].hex() in EN      # Türkçe ya da İngilizce
yol=lambda k:'ses/'+(ADL[k[16]]+'/' if k[16] else '')+k[:16].hex()[:2]+'/'+k[:16].hex()+'.mp3'
async def m():
    from playwright.async_api import async_playwright
    IST=set(); SES=set(); W=[k for k in KY if temiz(k)]; en=[k for k in W if k[16]==0][:18]+[k for a in(1,2,3) for k in W if k[16]==a][:12]; tr=[k for k in W if k[16]==4][:10]
    global L; L=[yol(k) for k in en[:2]+tr[:2]+en[2:]+tr[2:]]
    kod=open(BU+'dene.js',encoding='utf8').read()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for bo in((393,851),(1280,800),(820,1180)):
            c=await b.new_context(viewport=dict(width=bo[0],height=bo[1])); g=await c.new_page()
            async def yolla(r):
                u=urlparse(r.request.url); y=unquote(u.path).lstrip('/')
                if u.hostname!='dil.yerel': await r.abort(); return
                k=karma(y)
                if k is not None:
                    if k in KY and temiz(k): SES.add(k); await r.fulfill(status=200,body=ses(k),headers={'Content-Type':'audio/webm'})
                    else: await r.fulfill(status=404,body='')
                elif os.path.isfile(Y+y): IST.add(y); await r.fulfill(status=200,body=open(Y+y,'rb').read(),headers={'Content-Type':TUR.get(os.path.splitext(y)[1],'')})
                else: await r.fulfill(status=404,body='')
            await c.route('**/*',yolla); await g.add_init_script("window.DilAndroid={oku:()=>sessionStorage.k||'',kaydet:m=>{sessionStorage.k=m},dosya:()=>{},arkaPlan:()=>{}}")
            await g.goto('https://dil.yerel/index.html')
            for a in(1,2,3):
                if a==3: await g.evaluate('localStorage.clear()')
                if a>1: await g.reload()
                r=json.loads(await g.evaluate('(async()=>{const ASAMA=%d,BEKLENEN="android",SESLER=%s;\n%s})()'%(a,json.dumps(L),kod))); print(bo,a,len(r['tamam']),'tamam',r['hata'],flush=True)
                if a==1 and bo[0]==393: print(json.dumps(r,ensure_ascii=False)[:2500])
            await c.close()
        await b.close()
    shutil.rmtree(H,ignore_errors=True); os.makedirs(H+'program/ses/ha')
    for x in os.listdir(Y+'resim/kucuk'): IST.add('resim/kucuk/'+x)
    for y in sorted(IST|{'index.html'}): 
        if y.startswith('ses/'): print('ATLANDI',y); continue
        os.makedirs(os.path.dirname(H+'program/'+y),exist_ok=True); shutil.copy(Y+y,H+'program/'+y)
    for y in L: SES.add(karma(y))
    R=[]; o=0
    with open(H+'program/ses.pak','wb') as f:
        for k in sorted(SES): x=ses(k); f.write(x); R.append(k+len(x).to_bytes(3,'big')+o.to_bytes(4,'big')); o+=len(x)
    open(H+'program/ses.dzn','wb').write(b'DSES1\0\0\0'+struct.pack('>I',len(R))+b''.join(R))
    t=sorted(x for x in os.listdir('/home/claude/dil/ders_ses/ses_tr') if x.endswith('.mp3'))[0]; shutil.copy('/home/claude/dil/ders_ses/ses_tr/'+t,H+'program/ses/ha/deneme.mp3')
    json.dump(L+['ses/ha/deneme.mp3'],open(H+'sesler.json','w')); shutil.copytree('/home/claude/dil/kabuk/windows/kitaplik',H+'kitaplik')
    z=zipfile.ZipFile(H+'../icerik.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9)
    for k,_,D_ in os.walk(H):
        for x in D_: z.write(os.path.join(k,x),os.path.relpath(os.path.join(k,x),H))
    z.close(); print('dosya',len(IST),'ses',len(R),'zip MB',round(os.path.getsize(H+'../icerik.zip')/1e6,1))
asyncio.run(m())
