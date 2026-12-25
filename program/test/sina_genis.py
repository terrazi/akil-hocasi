# Genişletilmiş derslerin tablo/yanlış sayfaları: üç boyutta taşma ve ekran görüntüsü. python3 sina_genis.py [klasor|onizle] [son ünite] [düzey] [ilk ünite]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; N=int(sys.argv[2]) if len(sys.argv)>2 else 2; DZ=sys.argv[3] if len(sys.argv)>3 else 'a1'; N0=int(sys.argv[4]) if len(sys.argv)>4 else 1; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
BOL='''(()=>{let c=[];document.querySelectorAll('.tbk td,.tbk th').forEach(td=>{let w=document.createTreeWalker(td,4),n;while(n=w.nextNode()){let r=/[^\\s\\-–\\/]+/g,m;while(m=r.exec(n.data)){let g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);let y=new Set([...g.getClientRects()].filter(q=>q.width>0).map(q=>Math.round(q.top)));if(y.size>1)c.push(m[0])}}});return c})()'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            g=await (await b.new_context(viewport=dict(width=w,height=h))).new_page(); er=[]; tas=[]; bol=[]; kuc={}; n=0; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.on('console',lambda m:er.append(m.text[:160]) if m.type=='error' else None)
            await g.goto(U); await g.click('[data-is=yeni]'); await g.fill('#pad','Nehir'); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil'); await g.evaluate("window.S_=[];Ses.cal=(h)=>{S_.push(h);return Promise.resolve(true)}")
            for l in('ka','en'):
                for u in range(N0,N+1):
                    for d in range(1,9):
                        await g.evaluate(f"UYG.git(['{l}','dersler','{DZ}','{u:02d}','{d}'])"); await g.wait_for_timeout(120); await g.wait_for_function("UYG.acik&&UYG.acik.ders"); S=await g.evaluate("UYG.acik.ders.adim.map((a,i)=>a.t==='izle'&&a.p.some(s=>s.t==='tablo'||s.t==='yanlis')?i:-1).filter(i=>i>=0)")
                        for i in S:
                            await g.evaluate(f'UYG.acik.ders.git({i})'); await g.wait_for_timeout(60); n+=1; t=await g.evaluate(TAS); x=await g.evaluate("[...document.querySelectorAll('.tbk')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.previousSibling.textContent)")
                            if ad=='telefon': y=await g.evaluate(BOL); bol.extend((l,u,d,w_) for w_ in y); f=await g.evaluate("Math.min(99,...[...document.querySelectorAll('.tbk .tablo_')].map(e=>parseFloat(getComputedStyle(e).fontSize)))"); kuc[f]=kuc.get(f,0)+1   # hücrede ortadan bölünen sözcük
                            if t or x: tas.append((l,u,d,i,t,x))
                            if ad!='tablet' and (u,d) in((1,1),(1,3),(2,4),(2,5)): await g.screenshot(path=f'/tmp/kar/g_{ad}_{l}{u}{d}_{i}.png')
                            if ad=='telefon':   # ses karşılığı olmayan tablo hücreleri
                                await g.evaluate("S_.length=0;document.querySelectorAll('.oku_').forEach(e=>e.click())"); await g.wait_for_timeout(30)
            print(ad,'sayfa',n,'taşma',tas[:8],'hata',er[:6],'bölünen',len(bol),bol[:60],'yazı',sorted(kuc.items()),flush=True)
        await b.close()
asyncio.run(m())
