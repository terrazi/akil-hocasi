import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/mekan_test/kesif_ornek.html'); await pg.wait_for_timeout(600)
        n = await pg.evaluate("ODA.length")
        idx = await pg.evaluate("ODA.findIndex(o=>o.id==='vu-muayenehane')")
        await pg.evaluate('(i)=>ac(i)', idx)
        await pg.wait_for_function("(()=>{const im=document.querySelector('#sahne img');return im && im.complete && im.naturalWidth>0})()")
        await pg.wait_for_timeout(300)
        tot = await pg.evaluate("document.querySelectorAll('svg.kat g[data-w]').length")
        print('nesne grubu', tot, 'buton:', await pg.inner_text('#hepsi'))
        await pg.click('#hepsi'); await pg.wait_for_timeout(300)
        r = await pg.evaluate("""() => ({bul: document.querySelectorAll('svg.kat g[data-w].bulundu').length,
           rozet: document.querySelectorAll('#rozet span').length, tam: document.getElementById('rozet').classList.contains('tam'),
           btn: document.getElementById('hepsi').textContent, ilk: document.querySelector('#rozet span') && document.querySelector('#rozet span').innerText})""")
        print('acik:', r)
        await pg.screenshot(path='hepsi_acik.png')
        # nesneye dokun: isaret kalkmamali
        box = await pg.evaluate("""() => { const p=document.querySelector('svg.kat path[data-w]'); const b=p.getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2]; }""")
        el = await pg.evaluate("""() => { const sv=document.querySelector('svg.kat'); const m=sv.getScreenCTM(); const ps=[...sv.querySelectorAll('path[data-w]')]; for(const p of ps){const b=p.getBBox(); for(let a=0;a<20;a++)for(let c=0;c<20;c++){const x=b.x+(a+.5)/20*b.width,y=b.y+(c+.5)/20*b.height; const pt=new DOMPoint(x,y); if(!p.isPointInFill(pt))continue; const sp=pt.matrixTransform(m); const e=document.elementFromPoint(sp.x,sp.y); if(e&&e.dataset&&e.dataset.w===p.dataset.w) return [sp.x,sp.y,p.dataset.w];}} return null; }""")
        print('tik noktası', el)
        await pg.mouse.click(el[0], el[1]); await pg.wait_for_timeout(300)
        r2 = await pg.evaluate("({bul: document.querySelectorAll('svg.kat g[data-w].bulundu').length, kart: document.getElementById('kart') ? document.getElementById('kart').innerText : ''})")
        print('dokununca:', r2)
        await pg.click('#hepsi'); await pg.wait_for_timeout(200)
        r3 = await pg.evaluate("({bul: document.querySelectorAll('svg.kat g[data-w].bulundu').length, rozet: document.querySelectorAll('#rozet span').length, tam: document.getElementById('rozet').classList.contains('tam'), btn: document.getElementById('hepsi').textContent})")
        print('kapalı:', r3)
        await pg.click('#hepsi'); await pg.wait_for_timeout(200)
        await pg.click('#temizle'); await pg.wait_for_timeout(200)
        r4 = await pg.evaluate("({bul: document.querySelectorAll('svg.kat g[data-w].bulundu').length, rozet: document.querySelectorAll('#rozet span').length, btn: document.getElementById('hepsi').textContent})")
        print('temizle sonrası:', r4)
        print('hatalar', errs); await b.close()
asyncio.run(main())
