# Yarışma. python3 sina_yarisma.py [klasor|onizle]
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
                await g.wait_for_timeout(250); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/y_{ad}_{i}.png')
            CEV="ok=>{const S=UYG.acik.durum().sik;UYG.acik.cevap(S.findIndex(x=>x.d===ok))}"
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil')
            for l in('ka','en'):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); await T('yarisma'); await g.wait_for_selector('.yr7 [data-is=basla]'); await bak(l+'1'); await T('acik'); await T('basla'); await bak(l+'2'); assert await g.evaluate("UYG.acik.durum().tr")
                # 12 basamak, arada iki yanlış ve jokerler
                for i in range(14):
                    if i==1: await T('yari'); assert await g.locator('.yok7').count()==2
                    if i==2: await T('degis'); assert await g.locator('[data-is=degis]:disabled').count()==1
                    await g.evaluate(CEV,i not in(3,6)); 
                    if i in(0,3): await bak(l+f'3{i}')
                    await T('sonraki')
                await g.wait_for_selector('.buyuk7'); assert await g.inner_text('.buyuk7')=='2080 puan',await g.inner_text('.buyuk7'); assert await g.locator('.ogr7').count()==2; await bak(l+'4'); assert await g.evaluate(f"Depo.al('yaris_{l}').en")==2080
                await T('ayar'); await T('joker'); await T('iki'); await g.fill('#ad27','Ali'); await bak(l+'5'); await T('basla'); assert not await g.evaluate("UYG.acik.durum().tr"); await g.locator('.soru7 .w5').first.click(); await g.wait_for_selector('.alt5:not([hidden])'); await bak(l+'6'); await g.locator('.soru7 .w5.sec5').click(); await T('turkce'); assert await g.locator('[data-is=turkce]:disabled').count()==1
                for i in range(16): await g.evaluate(CEV,i%2==0); await T('sonraki')
                await g.wait_for_selector('.son7'); assert 'Nehir kazandı' in await g.inner_text('.yr7 h1'); await bak(l+'7'); await T('ayar'); await T('tek'); await T('iste'); await T('basla'); await T('turkce'); assert await g.evaluate("UYG.acik.durum().tr"); await T('turkce'); assert not await g.evaluate("UYG.acik.durum().tr")
                for i in range(3): await g.evaluate(CEV,False); await T('sonraki')
                await g.wait_for_selector('.buyuk7'); await T('geri') if False else None
                r=await g.evaluate('''async l=>{const S=await Kaynak.veri('yaris_'+l),o=[];S.forEach(q=>{if(q[3].length!==4||q[2].length!==2||q[3].some(x=>x.length!==2))o.push(q[2][0])});return [S.length,o]}''',l); assert not r[1],r
                await g.evaluate("UYG.git(['%s'])"%l); await g.wait_for_selector('.bolumler'); await T('geri'); await g.wait_for_selector('.dil')
            print(ad,'taşma',tas,'hata',er[:6],flush=True); await c.close()
        await b.close()
asyncio.run(m())
