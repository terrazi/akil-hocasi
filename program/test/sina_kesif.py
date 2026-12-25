# Keşfet. python3 sina_kesif.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; tas={}; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); T=lambda s: g.click(f'[data-is="{s}"]')
            async def bak(i):
                await g.wait_for_timeout(250); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/f_{ad}_{i}.png')
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil')
            for l in('ka','en'):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); await T('kesfet'); await g.wait_for_selector('.yerler6'); assert await g.locator('.yer6').count()==199; await bak(l+'1'); await g.select_option('[data-is=konu]','Ev'); assert await g.locator('.yer6').count()==21
                await T('kes-ev-mutfak'); await g.wait_for_selector('.sahne6 path'); await bak(l+'2')
                r=await g.evaluate('''()=>{const o=[],S=document.querySelector('.sahne6').getBoundingClientRect(),A=UYG.acik;let tik=0;for(const x of A.N){/* çokgenin içinden bir noktaya gerçekten dokunulabiliyor mu */let ok=0;const X=x.P.map(q=>q[0]),Y=x.P.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);for(let i=1;i<20&&!ok;i++)for(let j=1;j<20&&!ok;j++){const e=document.elementFromPoint(S.left+(x0+(x1-x0)*i/20)/100*S.width,S.top+(y0+(y1-y0)*j/20)/100*S.height);if(e===x.e)ok=1}if(ok)tik++;else o.push(x.s)}return [A.N.length,tik,o]}'''); print(ad,l,'dokunulabilen',r) if ad=='telefon' else None
                await g.locator('.sahne6 path').last.dispatch_event('click'); await bak(l+'3'); assert not await g.evaluate("document.querySelector('.etiket6').hidden"); await g.locator('.liste6 button').nth(3).click(); await g.wait_for_timeout(500); await g.evaluate("scrollTo(0,1e6)"); await bak(l+'4')
                await g.evaluate("scrollTo(0,0)"); await T('kip-bul'); await bak(l+'5'); r=await g.evaluate('''async()=>{const A=UYG.acik,st=window.setTimeout;let y=0;for(let i=0;i<40;i++){const O=A.durum();if(!O)break;if(O.kilit){await new Promise(r=>st(r,100));continue}const q=O.Q[O.i];if(O.i==1&&!O.yan){A.dokun(A.N.find(x=>x.s!=q.s));continue}A.dokun(q);await new Promise(r=>st(r,60));while(A.durum()&&A.durum().kilit)await new Promise(r=>st(r,60))}return document.querySelector('.son6').textContent}'''); assert r.startswith('15 / 16'),r; await bak(l+'6'); assert await g.evaluate(f"Depo.al('kesif_{l}')['ev-mutfak']")==15
                if K=='klasor' and ad=='telefon':
                    q=await g.evaluate('''async l=>{const B=await Kaynak.veri('kesif_'+l),o=[],yok={};let n=0,ses=0,top=0;for(const x of B){UYG.git([l,'kesfet',x[0]]);for(let i=0;i<300&&!(UYG.acik&&UYG.acik.N&&UYG.acik.T.id===x[0]);i++)await new Promise(r=>setTimeout(r,5));const A=UYG.acik;if(!A||!A.N||A.T.id!==x[0]){o.push('açılmadı '+x[0]);continue}n++;top+=A.N.length;ses+=A.N.filter(y=>y.h).length;if(document.documentElement.scrollWidth>innerWidth)o.push('taşma '+x[0]);document.querySelectorAll('.w5').forEach(b=>{const w=b.dataset.w,S=UYG.V.sozluk;if(!(S[w]||S[w.toLowerCase()]||S[w[0].toUpperCase()+w.slice(1)]))yok[w]=x[0]})}return [n,top,ses,o.slice(0,9),Object.keys(yok)]}''',l); print(l,q)
                    await g.evaluate(f"UYG.git(['{l}','kesfet'])"); await g.wait_for_selector('.yerler6')
                else: await T('sonraki') if K=='klasor' else None; await g.wait_for_selector('.sahne6 path'); await T('geri'); await g.wait_for_selector('.yerler6')
                await T('geri'); await g.wait_for_selector('.bolumler'); await T('geri'); await g.wait_for_selector('.dil')
            print(ad,'taşma',tas,'hata',er[:6],flush=True); await c.close()
        await b.close()
asyncio.run(m())
