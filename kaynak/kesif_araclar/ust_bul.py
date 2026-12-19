import asyncio, json, sys
from playwright.async_api import async_playwright
HEDEF = {'ev-balkon':['pot'],'ev-teras':['pot','tea','glass'],'ev-oyunodasi':['toy'],'is-marangoz':['box'],'ok-muzik':['note'],'x-kisbahcesi':['pot'],'x-misafir':['drawer'],'x-patio':['pot'],'ok-bahce':['basketball']}
JS = """
(w) => { const sv=document.querySelector('svg.kat'); const m=sv.getScreenCTM(); const cnt={};
  sv.querySelectorAll('path[data-w="'+w+'"]').forEach(p=>{ const b=p.getBBox();
    for(let a=0;a<40;a++)for(let c=0;c<40;c++){ const pt=new DOMPoint(b.x+(a+.5)/40*b.width,b.y+(c+.5)/40*b.height); if(!p.isPointInFill(pt))continue;
      const sp=pt.matrixTransform(m); const el=document.elementFromPoint(sp.x,sp.y); const k=el&&el.dataset&&el.dataset.w?el.dataset.w:(el?el.tagName:'-'); cnt[k]=(cnt[k]||0)+1; }});
  return cnt; }
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1300,'height':1000})
        await pg.goto('file:///home/claude/mekan_test/kesif_ornek.html'); await pg.wait_for_timeout(600)
        ids = await pg.evaluate("ODA.map(o=>o.id)")
        for oda, ws in HEDEF.items():
            i = ids.index(oda)
            await pg.evaluate('(i)=>{window.__i=i; ac(i);}', i)
            await pg.wait_for_function("(()=>{const im=document.querySelector('#sahne img');return im && im.complete && im.naturalWidth>0})()"); await pg.wait_for_timeout(150)
            for w in ws:
                print(oda, w, await pg.evaluate(JS, w))
        await b.close()
asyncio.run(main())
