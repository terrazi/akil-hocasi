# Sayfayı üç kabuğun köprüsüyle (taklit) ve gerçek ses paketiyle dener: python3 dene_kabuk.py
import asyncio,json,os,struct,bisect
from urllib.parse import urlparse,unquote
from playwright.async_api import async_playwright
Y='/home/claude/dil/kabuk/yapi/program/'; D=open(Y+'ses.dzn','rb').read(); N=struct.unpack('>I',D[8:12])[0]; F=open(Y+'ses.pak','rb'); K=[D[12+i*24:12+i*24+17] for i in range(N)]
TUR={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg'}
def al(y):
    p=y.split('/')
    if p[0]=='ses' and len(p[-1])==36:
        k=bytes.fromhex(p[-1][:32])+bytes([['','bella','michael','emma','tr'].index(p[1] if len(p)==4 else '')]); i=bisect.bisect_left(K,k)
        if i<N and K[i]==k: o=12+i*24; F.seek(int.from_bytes(D[o+20:o+24],'big')); return F.read(int.from_bytes(D[o+17:o+20],'big')),'audio/webm'
        return None,None
    return (open(Y+y,'rb').read(),TUR.get(os.path.splitext(y)[1],'')) if os.path.isfile(Y+y) else (None,None)
KOPRU={'android':"window.__k=[];window.DilAndroid={oku:()=>window.__oku(),kaydet:m=>{sessionStorage.dosya_kayit=m;__k.push(m)},dosya:(a,m)=>{window.__d=[a,m];setTimeout(()=>dilDosyaBitti(window.__cevap||'tamam'),50)}};window.__oku=()=>sessionStorage.dosya_kayit||''",
 'windows':"window.__k=[];window.DIL_KAYIT=sessionStorage.dosya_kayit||'';window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>{const o=JSON.parse(s);if(o.is=='kaydet'){sessionStorage.dosya_kayit=o.v;__k.push(o.v)}else{window.__d=[o.ad,o.v];setTimeout(()=>dilDosyaBitti(window.__cevap||'tamam'),50)}}}",
 'iphone':"window.__k=[];window.DIL_KAYIT=sessionStorage.dosya_kayit||'';window.webkit={messageHandlers:{dil:{postMessage:o=>{if(o.is=='kaydet'){sessionStorage.dosya_kayit=o.v;__k.push(o.v)}else{window.__d=[o.ad,o.v];setTimeout(()=>dilDosyaBitti(window.__cevap||'tamam'),50)}}}}}"}
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,kod in KOPRU.items():
            c=await b.new_context(viewport=dict(width=390,height=844)); g=await c.new_page(); er=[]; dis=[]; yok=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
            async def yol(r):
                u=urlparse(r.request.url)
                if u.hostname!='dil.yerel': dis.append(r.request.url[:80]); await r.abort(); return
                y=unquote(u.path).lstrip('/'); d,t=al(y)
                if d is None: yok.append(y); await r.fulfill(status=404,body='')
                else: await r.fulfill(status=200,body=d,headers={'Content-Type':t,'Cache-Control':'no-store'})
            await c.route('**/*',yol); await g.add_init_script(kod); await g.goto('https://dil.yerel/index.html'); assert await g.evaluate("Kabuk.ad")==ad,ad
            await g.click('[data-is=yeni]'); await g.fill('#pad','Nehir'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil'); await g.evaluate("Depo.yaz('ders_ka',{a1_01_1:5})"); await g.wait_for_timeout(3400); assert await g.evaluate("__k.length")>=1
            # tarayıcı deposu boşalırsa kopyadan döner; doluysa kopya onu ezmez
            await g.evaluate("localStorage.clear()"); await g.reload(); r=await g.evaluate("[Kabuk.kuruldu,Depo.profil()&&Depo.profil().ad,Depo.al('ders_ka')]"); assert r==[True,'Nehir',{'a1_01_1':5}],r
            await g.evaluate("Depo.yaz('ders_ka',{a1_01_1:6})"); await g.reload(); assert await g.evaluate("[Kabuk.kuruldu,Depo.al('ders_ka').a1_01_1]")==[False,6]
            await g.evaluate("sessionStorage.dosya_kayit='{bozuk';localStorage.clear()"); await g.reload(); assert await g.evaluate("[Kabuk.kuruldu,Depo.profiller().length]")==[False,0]; await g.click('[data-is=yeni]'); await g.fill('#pad','Ali'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil')
            # yedek dosyası üç sonuçla
            await g.evaluate("UYG.git(['panel'])"); await g.fill('#pkl',await g.evaluate("document.querySelector('.pkilit').dataset.c")); await g.click('[data-is=ac]'); S=[]
            for v in('tamam','vazgec','hata'): await g.evaluate(f"window.__cevap='{v}'"); await g.evaluate("document.querySelector('.pbil').textContent=''"); await g.click('[data-is=yedekal]'); await g.wait_for_function("document.querySelector('.pbil').textContent"); S.append(await g.inner_text('.pbil'))
            assert json.loads(await g.evaluate("__d[1]"))['tur']=='dil-programi-yedek'
            # geri düğmesi
            await g.evaluate("UYG.git(['ka','dersler','a1','01'])"); await g.wait_for_selector('.liste'); L=[]
            for _ in range(8):
                x=await g.evaluate("dilGeri()"); L.append((await g.evaluate("UYG.yol")).__len__()); 
                if x=='cik': break
                await g.wait_for_timeout(150)
            # sesler: paketten çözülüp çalınır; yavaş çalma ses öğesiyle; harf sesi mp3
            H=[K[i*(N//60)] for i in range(60)]; V=['','bella/','michael/','emma/','tr/']; H=['ses/'+V[k[16]]+k[:16].hex()[:2]+'/'+k[:16].hex()+'.mp3' for k in H]
            t=await g.evaluate("async H=>{const a=new OfflineAudioContext(1,1,48000);let s=0,k=0;for(const y of H){try{const d=await a.decodeAudioData(await (await fetch(y)).arrayBuffer());s+=d.duration;k++}catch(e){}}return [k,Math.round(s)]}",H)
            cal=await g.evaluate("async H=>[await Ses.cal('x1',H[0]),await Ses.cal('x2',H[1],.7),await Ses.cal('x3','ses/ha/harf00.mp3')]",H); print(ad,'| geri',L,x,'| çözülen',t,'çalan',cal,'| dış istek',dis,'yok',yok[:3],'hata',er,'|',S)
            # Türkçe anlatım sesi: paketteki 'tr' türü, ders sayfası baştan sona
            await g.evaluate("UYG.git(['ka','dersler','a1','01','1'])"); await g.wait_for_selector('.sesli_'); await g.evaluate("window.__c=[];const e_=Ses.cal;Ses.cal=async function(){const r=await e_.apply(Ses,arguments);__c.push([String(arguments[0]).slice(0,2),r]);return r}"); await g.click('[data-is=hepsi]'); await g.wait_for_function("!document.querySelector('[data-is=hepsi]').dataset.on",timeout=60000); C=[x for x in await g.evaluate('__c') if x[0]!='nu']; assert C and all(x[1] is True for x in C) and any(x[0]=='t:' for x in C),C; print('   anlatım çalan',len(C))
            assert await g.locator('.sesyok').count()==0; await g.evaluate("window.DIL_SES=false;UYG.git([])"); await g.wait_for_selector('.sesyok'); await g.screenshot(path='/tmp/kar/sesyok.png'); await g.evaluate("delete window.DIL_SES")
            await g.evaluate("UYG.git(['ka','alfabe'])"); await g.wait_for_timeout(400); n=await g.evaluate("__k.length"); await g.evaluate("Depo.yaz('x',1);dilArkaPlan()"); assert await g.evaluate("__k.length")==n+1
asyncio.run(m())
