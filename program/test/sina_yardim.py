# Nasıl kullanılır sayfası + sözcük anlam kuralı. python3 sina_yardim.py
import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/dil/program/cikti/index.html'
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            g=await (await b.new_context(viewport=dict(width=w,height=h))).new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); T=lambda s: g.click(f'[data-is="{s}"]'); tas={}
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil'); await g.wait_for_timeout(300); await g.screenshot(path=f'/tmp/kar/y_{ad}_0.png',full_page=True)
            await T('yardim'); n=await g.locator('.yrd details').count(); assert n==8
            for i in range(n):
                if i: await g.locator('.yrd summary').nth(i).click()
                await g.wait_for_timeout(150); assert await g.locator('.yrd details[open]').count()==1; t=await g.evaluate(TAS)
                if t: tas[i]=t
                if i in(1,7): await g.screenshot(path=f'/tmp/kar/y_{ad}_{i}.png')
            assert await g.evaluate("[...document.querySelectorAll('.yrd img')].every(x=>x.naturalWidth>0)"); await g.click('.yuv'); await g.wait_for_selector('.dil')
            if ad=='telefon':
                r=await g.evaluate('''async()=>{const K=await Kaynak.veri('sozluk_ka'),E=await Kaynak.veri('sozluk_en'),k=w=>SozAnlam(K,'ka',w),e=w=>SozAnlam(E,'en',w);return [k('მშია-თქო'),k('ხაჭაპურია-მეთქი'),k('პე-პე-ლა'),k('ს'),k('ჭექა-ქუხილი'),k('ზზზყქ'),e("Emma's"),e('Brontë'),e('great-grandmother'),e('London'),e('constructor'),e('zzqq'),e('S'),e('tea-house'),e("I'm"),e('Türkiye')]}'''); [print('  ',x) for x in r]
            print(ad,'taşma',tas,'hata',er)
        await b.close()
asyncio.run(m())
