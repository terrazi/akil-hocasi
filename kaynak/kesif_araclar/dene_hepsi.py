import asyncio, json, os, sys
from playwright.async_api import async_playwright
JS = """
() => { const i = window.__i;
  const sv = document.querySelector('svg.kat'); const m = sv.getScreenCTM(); const out = {};
  sv.querySelectorAll('path[data-w]').forEach(p => { const w = p.dataset.w; const b = p.getBBox(); let ins = 0, hit = 0;
    for (let a = 0; a < 60; a++) for (let c = 0; c < 60; c++) {
      const x = b.x + (a + .5) / 60 * b.width, y = b.y + (c + .5) / 60 * b.height;
      const pt = new DOMPoint(x, y); if (!p.isPointInFill(pt)) continue; ins++;
      const sp = pt.matrixTransform(m); const el = document.elementFromPoint(sp.x, sp.y);
      if (el && el.dataset && el.dataset.w === w) hit++; }
    const o = out[w] || {ins: 0, hit: 0}; o.ins += ins; o.hit += hit; out[w] = o; });
  return {id: ODA[i].id, n: Object.keys(ODA[i].n).length, out}; }
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/mekan_test/kesif_ornek.html'); await pg.wait_for_timeout(600)
        n = await pg.evaluate("ODA.length")
        for i in range(int(os.environ.get('START',0)), min(n,int(os.environ.get('END',9999)))):
            await pg.evaluate('(i)=>{window.__i=i; ac(i);}', i); await pg.wait_for_function("(()=>{const im=document.querySelector('#sahne img');return im && im.complete && im.naturalWidth>0})()"); await pg.wait_for_timeout(150); r = await pg.evaluate(JS)
            bad = {w:v for w,v in r['out'].items() if v['ins']==0 or v['hit']/max(v['ins'],1) < 0.12}
            print(r['id'], r['n'], 'nesne;', 'sorunlu:', {w:'%d/%d'%(v['hit'],v['ins']) for w,v in bad.items()} or 'yok')
        print('hatalar', errs); await b.close()
asyncio.run(main())
