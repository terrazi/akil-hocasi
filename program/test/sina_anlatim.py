# Türkçe anlatım okuması: düğmeler, sıra, vurgu, durdurma, kendiliğinden okuma, sesi olmayan satır
import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/dil/program/cikti/index.html'
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for ad,w,hh in(('telefon',360,740),('tablet',800,1200),('bilgisayar',1280,800)):
            c=await b.new_context(viewport=dict(width=w,height=hh)); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); T=lambda s:g.click(f'[data-is="{s}"]'); tas={}
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil')
            await g.evaluate("window.CAL=[];Ses.cal=(k,y)=>{CAL.push([k,y,[...document.querySelectorAll('.sg.sesli')].map(e=>e.textContent).join('|')]);return new Promise(r=>setTimeout(()=>r(!!y),window.SUR||12))}")
            for l in('ka','en'):
                await g.evaluate(f"UYG.git(['{l}','dersler','a1','01','1'])"); await g.wait_for_selector('.drs .anlk'); n=0; say=[0,0]
                while await g.locator('.drs [data-is=hepsi],.drs .anlk,.drs .hy').count():
                    n+=1; t=await g.evaluate(TAS)
                    if t: tas[f'{l}{n}']=t[:5]
                    if n<3: await g.screenshot(path=f'/tmp/kar/an_{ad}_{l}{n}.png',full_page=True)
                    if await g.locator('.sesli_').count():
                        await g.evaluate('CAL.length=0'); await T('hepsi'); await g.wait_for_function("document.querySelector('[data-is=hepsi]')&&!document.querySelector('[data-is=hepsi]').dataset.on",timeout=60000)
                        R=await g.evaluate('CAL'); say[0]+=len(R); say[1]+=sum(not x[1] for x in R); assert await g.locator('.okunan,.sg.sesli').count()==0
                        if ad=='telefon' and n<3: print(l,n,[(x[0][:6],x[2][:40]) for x in R][:14])
                        assert all(x[2] for x in R if x[0][:2]=='t:'),'vurgusuz'
                        assert all(('ses/tr/' in x[1]) for x in R if x[0][:2]=='t:')
                        # yarıda kesme: bir satırın düğmesi, sonra başka satır
                        await g.evaluate('SUR=1500;CAL.length=0'); await T('hepsi'); await g.wait_for_timeout(120); await T('hepsi'); await g.wait_for_timeout(1900); k=await g.evaluate('CAL.length'); assert k==1,('durmadı',k); assert await g.locator('.sg.sesli').count()==0; await g.evaluate('SUR=12')
                    i=g.locator('[data-is=ileri]'); 
                    if (await i.inner_text())!='İleri': break
                    await i.click(); await g.wait_for_timeout(60)
                print(ad,l,'sayfa',n,'çalınan',say[0],'sessiz kalan',say[1])
            await g.evaluate("UYG.git(['en','dersler','a1','01','1'])"); await g.wait_for_selector('.sesli_'); await g.evaluate('CAL.length=0'); await T('oto'); await g.wait_for_timeout(1600); assert await g.evaluate('CAL.length')>2; await g.wait_for_function("!document.querySelector('[data-is=hepsi]').dataset.on"); await g.evaluate('CAL.length=0'); await T('ileri'); await g.wait_for_timeout(900)
            print(ad,'oto sonraki sayfada',await g.evaluate('CAL.length'),await g.evaluate("(document.querySelector('[data-is=oto]')||{}).textContent")); await g.evaluate("UYG.git(['en','dersler','a1','01'])"); await g.wait_for_timeout(500); await g.evaluate('CAL.length=0'); await g.wait_for_timeout(600); assert await g.evaluate('CAL.length')==0,'sayfadan çıkınca sürdü'
            await g.evaluate("UYG.git(['en','dersler','b1','05','1'])"); await g.wait_for_selector('.drs .anlat'); print(ad,'sesi olmayan derste düğme',await g.locator('.sesli_').count(),'taşma',tas,'hata',er); await c.close()
        await b.close()
asyncio.run(m())
