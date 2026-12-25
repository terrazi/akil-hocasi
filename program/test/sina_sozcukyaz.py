import asyncio
from playwright.async_api import async_playwright
F='file:///home/claude/dil/program/onizleme/Sözcük Yaz oyunu deneme.html'
YAZ='''window.yazStroke=(kay=0,oran=1)=>{const T=OYUN.durum(),s=T.svg;s.setPointerCapture=()=>{};const v=T.P[T.li].v[T.n].slice(T.i);const ol=(t,p)=>{const q=new DOMPoint(p[0],p[1]).matrixTransform(s.getScreenCTM());s.dispatchEvent(new PointerEvent(t,{clientX:q.x,clientY:q.y,pointerId:1,bubbles:true}))};
 const m=v.slice(0,Math.max(2,Math.ceil(v.length*oran)));ol('pointerdown',m[0]);for(const p of m)ol('pointermove',[p[0]+kay,p[1]-kay]);return ol};'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=400,height=860),has_touch=True); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda c:c.type=='error' and er.append(c.text))
        await g.goto(F); await g.screenshot(path='onizleme/g0.png'); await g.evaluate(YAZ+"window.K=[];const e0=Ses.cal;Ses.cal=async(a,b,c)=>{K.push(a);if(!b)K.push('SES YOK '+a);return true};1")
        il=lambda:g.evaluate("document.querySelector('.ileti').textContent")
        # sözcük listesini oyunun kendi verisinden: her düzeyde çok kez oynayıp her sözcüğü yaz
        R=await g.evaluate('''async()=>{const B=ms=>new Promise(r=>setTimeout(r,ms)),gor={},kotu=[];let tas=[];
          for(const d of ['kolay','orta','zor'])for(let k=0;k<60;k++){OYUN.basla(d);for(let j=0;j<5;j++){const T=OYUN.durum();if(!T)break;const w=T.x.s;if(!gor[w]){gor[w]=d;const z=document.querySelector('.sy .soz');if(z.scrollWidth>z.parentNode.clientWidth+1||z.getBoundingClientRect().right>400)tas.push(w+Math.round(z.getBoundingClientRect().right));
              let e=0;while(!T.bitti&&e++<60){T.vx=1e9;const p=T.P[T.li];T.svg.setAttribute('viewBox',(p.x-20)+' -176 '+T.vw+' 292');yazStroke(3)}
              if(!T.bitti||T.hata)kotu.push([w,T.li,T.hata]);document.querySelector('[data-is=sonraki]').click()}else document.querySelector('[data-is=gec]').click()}}
          return {say:Object.keys(gor).length,kotu,tas,sesyok:K.filter(x=>x.startsWith('SES'))}}'''); print(R)
        await g.evaluate("OYUN.basla('orta')"); await g.wait_for_timeout(1300); await g.screenshot(path='onizleme/g1.png')
        await g.evaluate("void yazStroke()"); await g.wait_for_timeout(900); await g.evaluate("void yazStroke(0,.5)"); await g.wait_for_timeout(250); await g.screenshot(path='onizleme/g2.png')
        print('süre işliyor',await g.evaluate("[OYUN.durum().toplam,Math.round(OYUN.durum().kalan)]"))
        print('çizgiden çıkma', await g.evaluate('''()=>{const T=OYUN.durum();const ol=yazStroke(0,.05);const v=T.P[T.li].v[T.n];const q=v[Math.min(T.i,v.length-1)];ol('pointermove',[q[0]+90,q[1]+90]);return [T.hata,T.basili]}'''),await il())
        await g.click('[data-is=goster]'); await g.wait_for_timeout(700); print('göster',await il(),await g.evaluate('OYUN.durum().goster')); await g.wait_for_function('!OYUN.durum().goster',timeout=9000); print(await il())
        await g.evaluate("OYUN.durum().basladi=true;OYUN.durum().kalan=300"); await g.wait_for_timeout(700); print('süre bitti',await il()); await g.evaluate("(async()=>{const T=OYUN.durum();let e=0;while(!T.bitti&&e++<60)yazStroke()})()"); await g.wait_for_timeout(400); print('geç bitiren',await g.evaluate("document.querySelector('.yildiz').getAttribute('aria-label')"))
        for i in range(4):
            await g.click('[data-is=sonraki]'); await g.evaluate("(async()=>{const T=OYUN.durum();let e=0;while(!T.bitti&&e++<60)yazStroke(2)})()"); await g.wait_for_timeout(200)
            if i==0: await g.wait_for_timeout(700); await g.screenshot(path='onizleme/g3.png')
        await g.click('[data-is=sonraki]'); await g.screenshot(path='onizleme/g4.png'); print('sonuç',await g.evaluate("document.querySelector('.sy p').textContent"))
        await g.click('[data-is=duzey]'); await g.click('[data-is=sure]'); await g.click('[data-d=zor]'); await g.set_viewport_size(dict(width=1100,height=800)); await g.wait_for_timeout(1500); await g.screenshot(path='onizleme/g5.png'); print('hata',er); await b.close()
asyncio.run(m())
