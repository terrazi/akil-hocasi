# Oku ve dinle. python3 sina_okuma.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; tas={}; g.on('pageerror',lambda e:er.append(str(e)[:300])); T=lambda s: g.click(f'[data-is="{s}"]')
            async def bak(i):
                await g.wait_for_timeout(200); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/k_{ad}_{i}.png')
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil')
            for l,s1,s2 in(('ka','yatak','ვაშლს'),('en','telefon','rings')):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); await T('oku'); await g.wait_for_selector('.sahneler'); await bak(l+'1'); say=await g.locator('.sahnek').count(); await T('tür-f'); assert await g.locator('.sahnek').count()==40; await T('düzey-a1'); assert await g.locator('.sahnek').count()==10; await bak(l+'2')
                await T('oku-f_'+s1); await g.wait_for_selector('.metin5'); await bak(l+'3'); n=await g.locator('.cum5').count()
                await g.locator('.w5').nth(3).click(); await g.wait_for_selector('.alt5:not([hidden])'); await g.wait_for_timeout(500); await bak(l+'4'); y=await g.locator('[data-is=yildiz]').count()
                if y: await T('yildiz'); assert await g.evaluate(f"Object.keys(Depo.al('sozcuklerim_{l}')).length")==1
                await g.locator('.cum5 .ses5').nth(1).click(); await g.wait_for_timeout(200); assert await g.locator('.acik5').count()==1; await T('turkce'); await bak(l+'5')
                r=await g.evaluate('''async()=>{const E=Ses.cal,B=OY.bekle,o=[];Ses.cal=async(k,s)=>{o.push(!!s);return !!s};OY.bekle=()=>new Promise(r=>setTimeout(r,1));await UYG.acik.hepsi(0);Ses.cal=E;OY.bekle=B;return o}'''); assert len(r)==n,(r,n)
                for i in range(await g.locator('.soru5').count()): await g.locator('.soru5').nth(i).locator('[data-d="1"]').click()
                await g.wait_for_timeout(100); assert await g.evaluate(f"Depo.al('oku_{l}')['f_{s1}'].join()")=='2,2'; await g.locator('.son5').scroll_into_view_if_needed(); await bak(l+'6'); await T('sonraki'); await g.wait_for_selector('.metin5'); await T('geri'); await g.wait_for_selector('.sahneler'); assert await g.locator('.sahnek.ok').count()==1
                await T('tür-o'); await T('oku-d_a1_01_6'); await g.wait_for_selector('.metin5'); await bak(l+'7')
                if K=='klasor' and ad=='telefon':   # bütün metinler açılır, sözcüklerin anlamı var mı
                    q=await g.evaluate('''async l=>{const B=await Kaynak.veri('oku_'+l),o=[],yok={};let n=0;for(const x of B){UYG.git([l,'oku',x[0]]);for(let i=0;i<200&&!(UYG.acik&&UYG.acik.C&&UYG.acik.T.ad===x[3]);i++)await new Promise(r=>setTimeout(r,5));const A=UYG.acik;if(!A||A.T.ad!==x[3]){o.push('açılmadı '+x[0]);continue}n++;if(!A.T.q.length)o.push('soru yok '+x[0]);if(document.documentElement.scrollWidth>innerWidth)o.push('taşma '+x[0]);A.C.forEach(c=>c.W.forEach(b=>{const w=b.dataset.w,S=UYG.V.sozluk;if(!(S[w]||S[w.toLowerCase()]||S[w[0].toUpperCase()+w.slice(1)]))yok[w]=x[0]}))}return [n,o.slice(0,12),Object.keys(yok).length,Object.entries(yok).slice(0,40)]}''',l); print(l,'metin',say,q)
                    await g.evaluate(f"UYG.git(['{l}','oku'])"); await g.wait_for_selector('.sahneler')
                else: await T('geri'); await g.wait_for_selector('.sahneler')
                await T('geri'); await g.wait_for_selector('.bolumler'); await T('geri'); await g.wait_for_selector('.dil')
            print(ad,'taşma',tas,'hata',er[:6],flush=True); await c.close()
        await b.close()
asyncio.run(m())
