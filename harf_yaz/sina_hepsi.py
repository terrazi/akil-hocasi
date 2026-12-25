import asyncio,time
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=400,height=860)); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        await g.goto('file:///home/claude/dil/harf_yaz/Harf yazılışı deneme.html')
        await g.evaluate("window.K=[];const e0=Ses.cal;Ses.cal=(a,b,c)=>{K.push(a);return e0(a,b,c)}")
        soz=lambda:g.evaluate("document.querySelector('#soz').textContent"); dg=lambda:g.evaluate("document.querySelector('#hepsi').textContent"); h=lambda:g.evaluate('h')
        await g.click('#hepsi'); await g.wait_for_function("h=='გ'",timeout=60000); await g.wait_for_timeout(700); await g.screenshot(path='s4.png'); print('çalışıyor',await soz(),'|',await dg())
        await g.click('#hepsi'); a=await h(); await g.wait_for_timeout(6000); print('durdu aynı harf',a==await h(),await soz(),'|',await dg())
        await g.click('#hepsi'); await g.wait_for_function("h=='დ'",timeout=30000); print('sürdü',await h())
        await g.click('[data-h="ჯ"]'); await g.wait_for_timeout(300); print('harfe dokununca',await h(),await dg()); await g.wait_for_function("document.querySelector('#soz').textContent.startsWith('33 harfin')",timeout=60000); print('son',await h(),'|',await soz(),'|',await dg())
        await g.evaluate('K.length=0'); t=time.time(); await g.click('#hepsi'); await g.wait_for_function("document.querySelector('#soz').textContent.startsWith('33 harfin')",timeout=400000); s=time.time()-t
        k=await g.evaluate('K'); print('tam tur sn',round(s),'okunan farklı harf',len(set(k)),'sıra doğru',list(dict.fromkeys(k))==await g.evaluate('L'),'her harf kaç kez',{k.count(x) for x in k})
        await g.click('#hepsi'); await g.wait_for_timeout(1500); await g.click('#yaz'); await g.wait_for_timeout(6000); print('sen yaz bastı',await h(),await g.evaluate('kip'),'|',await dg(),'| hata',er); await b.close()
asyncio.run(m())
