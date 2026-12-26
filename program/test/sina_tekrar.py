# Aralıklı tekrar: sahte tarihle aralıklar, yanlışta geri dönüş, tarih geri alınması, profil ayrımı, ekran düzeni. python3 sina_tekrar.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
ONCE="(()=>{const E=Date.now.bind(Date);window.KAY=0;Date.now=()=>E()+window.KAY*864e5})()"
OYNA='''async(yanlis)=>{const O=UYG.acik,Q=s=>document.querySelector(s),L=[];if(!Q('[data-is=basla]'))return {L,bos:Q('h1').textContent+' | '+Q('.tkr p').textContent};O.basla();let n=0;
 while(O.durum()&&n++<200){const T=O.durum(),c=T.c;if(c.tur=='tanis'){Q('[data-is=devam]').click();continue}
  if(!c.yine)L.push([c.a,T.tip,O.defter.kart(c.a)?O.defter.kart(c.a)[0]:0]);const ok=c.yine||!(yanlis||[]).includes(c.a);
  if(T.tip=='yaz'){if(ok)for(const q of T.HR)T.yaz(q);else Q('[data-is=bilmem]').click()}else{const d=T.O.findIndex(y=>y.s==c.x.s);if(d<0||T.O.length<4)return {hata:'şık '+c.a+' '+T.tip+' '+T.O.map(y=>y.s+'='+y.t)};if(new Set(T.O.map(y=>y.t)).size<4)return {hata:'aynı anlam '+T.O.map(y=>y.s+'='+y.t)};O.sec(ok?d:(d+1)%4)}
  if(!T.yan)return {hata:'bitmedi '+c.a+' '+T.tip};Q('[data-is=devam]').click()}
 return {L,son:Q('h1').textContent+' '+Q('.buyukpuan').textContent+' '+Q('.tkr p').textContent}}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        async def ac(w,h):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); await g.add_init_script(ONCE); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.goto(U); await g.click('[data-is=yeni]'); await g.fill('#pad','Nehir'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil'); await g.evaluate("Ses.cal=()=>Promise.resolve(true)"); return g,er
        g,er=await ac(360,740)
        for l in('ka','en'):
            git=lambda y: g.evaluate(f"UYG.git({y})")
            await git(f"['{l}']"); await g.wait_for_selector('.bolumler'); await g.wait_for_timeout(200); assert await g.locator('.tkkart').count()==0
            await git(f"['{l}','tekrar']"); await g.wait_for_selector('.tkr h1'); assert await g.locator('[data-is=basla]').count()==0
            await g.evaluate(f"Depo.yaz('ders_{l}',{{a1_06_1:5,a1_06_2:6,a1_06_3:6}})"); await git(f"['{l}']"); await g.wait_for_selector('.tkkart'); print(l,await g.inner_text('.tkkart'))
            await g.evaluate("KAY=0"); G={}; ilk=None
            for gun in range(0,75):
                await g.evaluate(f"KAY={gun}"); await git(f"['{l}','tekrar']"); await g.wait_for_selector('.tkr h1'); r=await g.evaluate(OYNA,[]); assert 'hata' not in r,r
                for a,t,k in r['L']: G.setdefault(a,[]).append((gun,k,t))
                if gun in(0,1,3): print('  gün',gun,len(r['L']),r.get('son') or r.get('bos'))
            ar={tuple(y[0]-x[0] for x,y in zip(v,v[1:]))[:5] for v in G.values()}; print('  sözcük',len(G),'aralıklar',ar); assert all(a==(1,3,7,16,35)[:len(a)] for a in ar); tur={}
            for v in G.values():
                for _,k,t in v: tur.setdefault(k,set()).add(t)
            print('  kutuya göre soru türü',{k:sorted(v) for k,v in sorted(tur.items())})
            # yanlışta geri dönüş: kutusu yüksek ve bugün gelen ilk sözcük bilinmiyor
            for gun in range(75,140):
                await g.evaluate(f"KAY={gun}"); await git(f"['{l}','tekrar']"); await g.wait_for_selector('.tkr h1'); x=await g.evaluate("UYG.acik.defter.gelen()[0]||null")
                if x: break
            k0=await g.evaluate("w=>UYG.acik.defter.kart(w)[0]",x); await g.evaluate(OYNA,[x]); k=await g.evaluate("w=>[...UYG.acik.defter.kart(w),UYG.acik.defter.bugun()]",x); print('  bilinmedi:',x,'kutu',k0,'→',k[0],'gün farkı',k[1]-k[4]); assert k[0]==1 and k[1]-k[4]==1 and k[3]==1
            # tarih 60 gün geri alınırsa hiçbir sözcük aralığından uzağa düşmez
            await g.evaluate(f"KAY={gun-60}"); await git(f"['{l}','tekrar']"); await g.wait_for_selector('.tkr h1'); f=await g.evaluate("(()=>{const D=UYG.acik.defter,b=D.bugun();return Math.max(...Object.values(D.R.k).filter(c=>c[0]>0).map(c=>c[1]-b-D.ARA[c[0]]))})()"); print('  tarih geri: en büyük fazla',f); assert f<=0
        await g.evaluate("KAY=0"); await g.evaluate("UYG.git(['yeni'])"); await g.fill('#pad','Ali'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil'); assert await g.evaluate("Depo.al('tekrar_ka')") is None; print('profil ayrımı tamam, hata',er)
        # ekranlar
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            g,er=await ac(w,h); tas={}
            async def bak(i):
                await g.wait_for_timeout(120); t=await g.evaluate(TAS); dy=await g.evaluate("document.documentElement.scrollHeight-innerHeight")
                if t: tas[i]=t[:4]
                if dy>(120 if ad=='telefon' else 60) and 'son' not in i: tas[i+'_boy']=dy
                await g.screenshot(path=f'/tmp/kar/t_{ad}_{i}.png')
            for l in('ka','en'):
                await g.evaluate(f"Depo.yaz('ders_{l}',{{a1_06_1:5,a1_06_2:6,a1_08_1:6,a1_09_3:6,a1_13_1:5}})"); await g.evaluate(f"UYG.git(['{l}'])"); await g.wait_for_selector('.tkkart'); await bak(l+'_ana'); await g.evaluate(f"UYG.git(['{l}','tekrar'])"); await g.wait_for_selector('.tkr h1'); await bak(l+'_giris'); gor=set()
                for gun in(0,1,4,11,27,62):
                    await g.evaluate(f"KAY={gun}"); await g.evaluate(f"UYG.git(['{l}','tekrar'])"); await g.wait_for_selector('.tkr h1')
                    if not await g.locator('[data-is=basla]').count(): continue
                    await g.evaluate("UYG.acik.basla()")
                    for _ in range(70):
                        if not await g.evaluate("!!UYG.acik.durum()"): break
                        t=await g.evaluate("(()=>{const T=UYG.acik.durum();return T.c.tur=='tanis'?'tanis':T.tip})()")
                        if t not in gor: gor.add(t); await bak(f'{l}_{t}'); yeni=True
                        else: yeni=False
                        if t!='tanis':
                            await g.evaluate("""y=>{const O=UYG.acik,T=O.durum();if(T.tip=='yaz'){for(const q of T.HR)T.yaz(q)}else{const d=T.O.findIndex(z=>z.s==T.c.x.s);O.sec(y&&T.tip=='anlam'&&!T.c.yine?(d+1)%4:d)}}""",yeni)
                            if yeni: await bak(f'{l}_{t}2')
                        await g.click('[data-is=devam]')
                    if gun==0: await bak(l+'_son')
                print('  ',ad,l,'türler',sorted(gor))
            print(ad,'taşma',tas,'hata',er[:4],flush=True)
        await b.close()
asyncio.run(m())
