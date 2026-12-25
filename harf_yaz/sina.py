import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=400,height=860),has_touch=True); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda c:c.type=='error' and er.append(c.text))
        await g.goto('file:///home/claude/dil/harf_yaz/Harf yazılışı deneme.html'); await g.click('[data-h="რ"]'); await g.wait_for_timeout(2300); await g.screenshot(path='s1.png')
        await g.wait_for_function("document.querySelector('#soz').textContent.startsWith('Bitti')",timeout=30000)
        R=await g.evaluate('''async()=>{const o=[];const s=document.querySelector('#sahne');s.setPointerCapture=()=>{};
          const ol=(t,p)=>{const q=new DOMPoint(p[0],p[1]).matrixTransform(D.g.getScreenCTM());s.dispatchEvent(new PointerEvent(t,{clientX:q.x,clientY:q.y,pointerId:1,bubbles:true}))};
          for(const k of ['yaz','ezber'])for(const x of L){h=x;yazmaya(k);for(const v of H[x].v){ol('pointerdown',v[0]);for(const p of v)ol('pointermove',[p[0]+3,p[1]-3]);}
            if(kip!='bitti'||D.hata)o.push(k+x+kip+D.n+','+D.i+' hata'+D.hata)}
          const ters=[];for(const x of L){h=x;yazmaya('yaz');const v=H[x].v[0].slice().reverse();ol('pointerdown',v[0]);for(const p of v)ol('pointermove',p);if(kip=='bitti')ters.push(x)}
          return [o,ters]}'''); print('yazma sorunu',R[0],'| ters yönde kabul edilen',R[1])
        K=await g.evaluate('''async()=>{let n=0;const e=cal;cal=()=>{n++;return new Promise(r=>setTimeout(r,60))};const w=t=>new Promise(r=>setTimeout(r,t));
          kacis++;dur();sec('ბ',false);document.querySelector('#tekrar').click();yazmaya('yaz');await w(2600);const a=n;const s=document.querySelector('#sahne');s.setPointerCapture=()=>{};const ol=(t,p)=>{const q=new DOMPoint(p[0],p[1]).matrixTransform(D.g.getScreenCTM());s.dispatchEvent(new PointerEvent(t,{clientX:q.x,clientY:q.y,pointerId:1,bubbles:true}))};
          const v=H['ბ'].v[0];ol('pointerdown',v[0]);for(const p of v)ol('pointermove',p);await w(200);const b=n;await w(1800);const c=n;yazmaya('yaz');await w(1000);document.querySelector('#tekrar').click();const d=n;await w(1800);const f=n;cal=e;return {yazarken:a,bitince:b,bitince2sn:c,kapatinca:d,kapatinca2sn:f}}'''); print('tekrar',K)
        await g.evaluate("sec('ქ',false);yazmaya('yaz')"); await g.screenshot(path='s2.png'); await g.set_viewport_size(dict(width=1100,height=800)); await g.evaluate("sec('ლ',true)"); await g.wait_for_timeout(3600); await g.screenshot(path='s3.png'); print('hata',er); await b.close()
asyncio.run(m())
