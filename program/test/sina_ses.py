# Okuyan ses seçimi. python3 sina_ses.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); 
        for ad,w,h in(('telefon',360,740),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); T=lambda s: g.click(f'[data-is="{s}"]')
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil'); await T('dil-en'); await g.wait_for_selector('.sessat'); await g.screenshot(path=f'/tmp/kar/v_{ad}_ana.png'); await T('ses'); await g.wait_for_selector('.sesk')
            y0=await g.evaluate("UYG.V.ses('water')"); r={}
            for a in('bella','michael','emma','heart'):
                await T('sec-'+a); await g.wait_for_timeout(150); y=await g.evaluate("[Kaynak.sesAdi,UYG.V.ses('water'),document.querySelectorAll('[aria-checked=true]').length]"); r[a]=(y[0],(y[1] or '')[:22],y[1]!=y0,y[2]); r[a]+=(await g.evaluate("(async()=>{const E=Ses.cal,o=[];Ses.cal=async(k,s)=>{o.push(!!s);return E(k,s)};document.querySelector('[data-is=dinle-%s]').click();await new Promise(r=>setTimeout(r,4200));Ses.cal=E;return o.join()})()"%a),)
            await T('sec-michael'); await g.wait_for_timeout(150); await g.screenshot(path=f'/tmp/kar/v_{ad}_ses.png'); await T('geri'); await g.wait_for_selector('.sessat'); assert 'Erkek' in await g.inner_text('.sessat'); await g.reload(); await g.wait_for_selector('.sessat'); assert await g.evaluate('Kaynak.sesAdi')=='michael'
            await T('geri'); await g.wait_for_selector('.dil'); await T('dil-ka'); await g.wait_for_selector('.bolumler'); assert not await g.evaluate('Kaynak.sesAdi') and not await g.locator('.sessat').count()
            print(ad,r,'hata',er,await g.evaluate('document.documentElement.scrollWidth<=innerWidth')); await c.close()
        await b.close()
asyncio.run(m())
