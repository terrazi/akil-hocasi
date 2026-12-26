# Üçüncü oyun grubunun ekran düzeni: her oyunun girişi ve iki derecesi üç boyutta. python3 sina_oyun3.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
O='dikte tekerleme konusma yanlis zit fark ben sayi saat hizli dinleanla atasozu fiil sepet sirala zincir parca gizli'.split(); SEC=dict(fark='sr',ben='sr',sayi='so',saat='kd',zincir='sy')
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            g=await (await b.new_context(viewport=dict(width=w,height=h))).new_page(); er=[]; tas={}; n=0; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.on('console',lambda m:er.append(m.text[:160]) if m.type=='error' else None)
            await g.goto(U); await g.click('[data-is=yeni]'); await g.fill('#pad','Nehir'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil'); await g.evaluate("Ses.cal=()=>Promise.resolve(true)")
            for l in('ka','en'):
                await g.evaluate(f"UYG.git(['{l}','oyun'])"); await g.wait_for_selector('.oyunlar'); await g.screenshot(path=f'/tmp/kar/u_{ad}_{l}_liste.png',full_page=True)
                for o in O:
                    await g.evaluate(f"UYG.git(['{l}','oyun','{o}'])"); await g.wait_for_selector('.oy-'+o+' .duzey')
                    for s in(SEC.get(o) or '_'):
                        for d in(0,4) if ad!='telefon' else (0,2,4):
                            await g.evaluate("UYG.acik.geri()"); 
                            if s!='_': await g.evaluate(f"document.querySelector('[data-sec={s}]').click()")
                            await g.evaluate(f'UYG.acik.basla({d})'); await g.wait_for_timeout(130); n+=1; t=await g.evaluate(TAS)
                            if t: tas[f'{l}_{o}{s}{d}']=t[:4]
                            dy=await g.evaluate("document.documentElement.scrollHeight-innerHeight")
                            if dy>(260 if ad=='telefon' else 200): tas[f'{l}_{o}{s}{d}_boy']=dy
                            await g.screenshot(path=f'/tmp/kar/u_{ad}_{l}_{o}{s}{d}.png')
                    await g.evaluate(f"UYG.git(['{l}','oyun'])"); await g.wait_for_selector('.oyunlar')
            print(ad,'ekran',n,'taşma',tas,'hata',er[:6],flush=True)
        await b.close()
asyncio.run(m())
