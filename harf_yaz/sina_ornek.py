import asyncio,time
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=400,height=860)); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        await g.goto('file:///home/claude/dil/harf_yaz/Harf yazılışı deneme.html')
        await g.evaluate("window.K=[];const e0=Ses.cal;Ses.cal=async(a,b,c)=>{K.push(a);const r=await e0(a,b,c);if(!r)K.push('SESSİZ '+a);return r}")
        soz=lambda:g.evaluate("document.querySelector('#soz').textContent"); ac=lambda:g.evaluate("document.querySelector('#defter').classList.contains('ornek')")
        await g.click('[data-h="ღ"]'); await g.wait_for_timeout(500); await g.evaluate('K.length=0'); t=time.time(); await g.click('#ornekler'); await g.wait_for_timeout(3200); await g.screenshot(path='o1.png'); print(await soz(),await ac())
        await g.wait_for_function("!document.querySelector('#defter').classList.contains('ornek')",timeout=40000); print('döndü',round(time.time()-t),'sn',await g.evaluate('h+kip'),'|',await soz(),await g.evaluate('K'))
        await g.click('#hepsi'); await g.wait_for_function("h=='ბ'",timeout=30000); await g.wait_for_timeout(800); await g.click('#ornekler'); await g.wait_for_function("h=='ბ'&&kip=='izle'&&hepsi",timeout=40000); print('sıradayken örnek → sürüyor',await g.evaluate('h'),await soz()); await g.click('#hepsi')
        await g.click('#ornekler'); await g.wait_for_timeout(600); await g.click('#ornek button:nth-child(4)'); await g.wait_for_timeout(700); print('dokunulan',await soz()); await g.click('#ornekler'); print('elle dönüş',await ac(),await soz())
        await g.click('#ornekler'); await g.click('#yaz'); await g.wait_for_timeout(3000); print('sen yaz',await ac(),await g.evaluate('kip'))
        # bütün harfler: taşma ve resim
        print('taşan/boş', await g.evaluate('''async()=>{const o=[];for(const x of L){kacis++;secili(x);ornekAc(null);kacis++;await new Promise(r=>setTimeout(r,60));const B=[...document.querySelectorAll('#ornek button')];if(B.length!=5)o.push(x);for(const b of B){const i=b.querySelector('img');await i.decode().catch(()=>o.push(x+' resim'));if(b.scrollWidth>b.clientWidth+1||b.lastChild.offsetHeight>b.clientHeight)o.push(b.innerText+b.lastChild.offsetHeight+'/'+b.clientHeight)}}return o}'''))
        await g.set_viewport_size(dict(width=1100,height=820)); await g.click('#izle'); await g.click('[data-h="ჟ"]'); await g.click('#ornekler'); await g.wait_for_timeout(1500); await g.screenshot(path='o2.png'); print('hata',er); await b.close()
asyncio.run(m())
