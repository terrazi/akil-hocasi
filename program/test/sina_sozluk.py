# Dört sözlük: arama, harf, madde, geri, Sözcüklerim. python3 sina_sozluk.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0].replace("!e.closest('.konular')&&!e.closest('.sekme')","!e.closest('.konular')&&!e.closest('.sekme')&&!e.closest('.serit4')")
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; tas={}; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); T=lambda s: g.click(f'[data-is="{s}"]')
            async def bak(i):
                await g.wait_for_timeout(200); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/s_{ad}_{i}.png')
            async def ara(q): await g.fill('[data-is=ara]',q); await g.wait_for_timeout(220); return await g.evaluate("[...document.querySelectorAll('.lis4 .st4 b')].slice(0,6).map(e=>e.textContent)")
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil')
            for l,D in(('ka',dict(dt=[('ავტობუსით','ავტობუსი'),('avtobus','ავტობუსი'),('gamarjoba','გამარჯობა'),('გამარჯობა','გამარჯობა'),('deda','დედა')],td=[('otobüs','otobüs'),('otobus','otobüs'),('İYİ','iyi'),('anne','anne'),('ışık','ışık')])),('en',dict(dt=[('apples','apple'),('Water','water'),('went','go'),('look for','look for')],td=[('su','su'),('SU','su'),('köpek','köpek'),('gitmek','gitmek')]))):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); await T('sozluk'); await g.wait_for_selector('.sozsec'); await bak(l+'0')
                for y in('dt','td'):
                    await T('soz-'+y); await g.wait_for_selector('.lis4 .st4'); await bak(l+y+'1')
                    if l+y=='kadt': await T('klavye'); await g.click('.klavye4 [data-t="დ"]'); await g.click('.klavye4 [data-t="ე"]'); assert await g.input_value('[data-is=ara]')=='დე'; await bak(l+y+'2kl'); await T('klavye')
                    for q,s in D[y]:
                        r=await ara(q); print(ad,l,y,q,r) if ad=='telefon' else None
                        if not r or r[0]!=s: er.append(f'arama {l}{y} {q} {r[:3]}')
                    q=D[y][0][0]; await ara(q); await g.locator('.lis4 .st4').first.click(); await bak(l+y+'3madde'); assert await g.locator('.mad4 [data-is=yildiz]').count()>=1; await g.evaluate("(b=>b.ariaPressed=='false'&&b.click())(document.querySelector('.mad4 [data-is=yildiz]'))"); assert 'Sözcüklerimde' in await g.inner_text('.mad4'); await T('geri')
                    if w>=900: await g.wait_for_selector('.sozsec'); await T('soz-'+y)
                    await g.wait_for_selector('.lis4 .st4'); assert await g.input_value('[data-is=ara]')==q; await T('arasil'); await T('benim'); await g.wait_for_timeout(80); assert await g.locator('.lis4 .st4').count()>=1; await bak(l+y+'4benim'); await T('hepsi')
                    n=await g.evaluate("async()=>{const o=[];for(const b of document.querySelectorAll('.serit4 button')){b.click();o.push(parseInt(document.querySelector('.sz4 .ack').textContent))}return [o.length,o.reduce((a,b)=>a+b),Math.min(...o),o.indexOf(Math.max(...o))]}"); print(ad,l,y,'harf',n) if ad=='telefon' else None
                    await g.evaluate("document.querySelectorAll('.serit4 button')[%d].click()"%n[3]); await g.evaluate("(()=>{const e=document.querySelector('.lis4');e.scrollTop=1e6;scrollTo(0,1e6)})()"); await g.wait_for_timeout(300); assert await g.locator('.lis4 .st4').count()>80
                    a=await ara('qqqqzz'); assert not a; await bak(l+y+'5yok'); await T('arasil'); await ara(D[y][0][0]); await g.locator('.lis4 .st4').first.click(); await g.go_back(); await g.wait_for_selector('.lis4 .st4'); assert await g.evaluate('UYG.yol.length')==3; await T('geri'); await g.wait_for_selector('.sozsec')
                await T('geri'); await g.wait_for_selector('.bolumler'); await T('geri'); await g.wait_for_selector('.dil')
            # bütün maddeler hatasız çizilir
            if ad!='tablet':
                for l in('ka','en'):
                    for y in('dt','td'):
                        await g.evaluate(f"UYG.git(['{l}','sozluk','{y}'])"); await g.wait_for_selector('.lis4 .st4'); r=await g.evaluate('''async()=>{const E=Ses.cal;Ses.cal=()=>1;const A=UYG.acik;let n=0,g=0;for(let i=0;i<A.L.length;i+=7){A.ac(A.L[i].i);n++;const m=document.querySelector('.mad4');if(m.scrollWidth>m.clientWidth+1||document.documentElement.scrollWidth>innerWidth)g++;}Ses.cal=E;return [n,g]}'''); print(ad,l,y,'madde',r)
            print(ad,'taşma',tas,'hata',er[:8],flush=True); await c.close()
        await b.close()
asyncio.run(m())
