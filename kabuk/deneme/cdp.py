# Chromium tabanlı pencerede (WebView2, Android WebView) sayfaya bağlanır: betik çalıştırır, görüntü alır
import json,time,re,base64,urllib.request,websocket
class Sayfa:
    def __init__(s,port,sn=90):
        t=time.time(); h=None
        while time.time()-t<sn:
            try:
                L=[x for x in json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json',timeout=5)) if x.get('type')=='page' and re.search(r'dil\.yerel|dil\.localhost|0\.0\.0\.1|chrome-error',x.get('url',''))]
                if L: s.w=websocket.create_connection(L[0]['webSocketDebuggerUrl'],timeout=240,suppress_origin=True); s.n=0; s.hazir(); return
            except Exception as e: h=e
            time.sleep(1)
        raise RuntimeError(f'sayfaya bağlanılamadı: {h}')
    def cagir(s,m,**p):
        s.n+=1; s.w.send(json.dumps(dict(id=s.n,method=m,params=p)))
        while True:
            y=json.loads(s.w.recv())
            if y.get('id')==s.n:
                if 'error' in y: raise RuntimeError(y['error'])
                return y['result']
    def hazir(s,sn=45):   # sayfa kurulana dek bekler (yükleme sürerken çalıştırılan betik yarıda kesilir)
        t=time.time()
        while time.time()-t<sn:
            try: v=s.cagir('Runtime.evaluate',expression='location.protocol+(typeof window.UYG)',returnByValue=True)['result'].get('value','')
            except RuntimeError: v=''
            if v.endswith('object') or v.startswith('chrome-error'): time.sleep(.5); return
            time.sleep(.5)
    def calistir(s,js):
        r=s.cagir('Runtime.evaluate',expression='(async()=>{'+js+'})()',awaitPromise=True,returnByValue=True); return r['result'].get('value') or json.dumps(dict(hata=[str(r.get('exceptionDetails',r))[:600]],tamam=[]))
    def goruntu(s,d): open(d,'wb').write(base64.b64decode(s.cagir('Page.captureScreenshot',format='png')['data']))
def betik(asama,ad,yer):
    import os; return f'const ASAMA={asama},BEKLENEN={json.dumps(ad)},SESLER={open(os.path.join(yer,"sesler.json")).read()};\n'+open(os.path.join(yer,'dene.js'),encoding='utf8').read()
def yaz(sistem,r):   # sonuç: günlükte ve denetim notlarında
    r=json.loads(r) if isinstance(r,str) else r; k=lambda t:t.replace('%','%25').replace('\r',' ').replace('\n','%0A')
    m=f"{sistem} aşama {r.get('asama')}: {len(r['tamam'])} tamam, {len(r['hata'])} hata"; print(m); print(json.dumps(r,ensure_ascii=False,indent=1))
    print(f"::{'error' if r['hata'] else 'notice'} title={m}::"+k(json.dumps(r,ensure_ascii=False))[:3900],flush=True); return len(r['hata'])
def gunluk(yol,ad,en=640):   # görüntü iş günlüğüne küçük JPEG olarak yazılır (dosya sunucusu her yerden açılmıyor): betik/deneme_resim.py toplar
    import subprocess,os; k=yol+'.jpg'
    try:
        try:
            from PIL import Image; i=Image.open(yol).convert('RGB'); i.thumbnail((en,1400)); i.save(k,quality=62)
        except ImportError: subprocess.run(['sips','-s','format','jpeg','-s','formatOptions','55','--resampleWidth',str(en),yol,'--out',k],capture_output=True)
        dok(k,ad+'.jpg')
    except Exception as e: print('görüntü yazılamadı',ad,e)
def dok(yol,ad):
    b=base64.b64encode(open(yol,'rb').read()).decode()
    for i in range(0,len(b),6000): print(f'@@DOSYA {ad} {i//6000} {b[i:i+6000]}')
    print('@@SON',ad,flush=True)
