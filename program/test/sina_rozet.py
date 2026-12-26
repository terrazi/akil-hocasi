# Rozetler, yeni rekor satırı, düzey başlığı, yeni yüzler: üç boyutta. python3 sina_rozet.py
import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/dil/program/cikti/index.html'
TAS='''()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('sayfa '+document.documentElement.scrollWidth);document.querySelectorAll('button,h1,h2,b,small,span,em').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.konular')&&!e.closest('.sekme'))o.push(e.tagName+' '+e.textContent.slice(0,30))});document.querySelectorAll('img').forEach(i=>{if(i.complete&&!i.naturalWidth)o.push('resim yok '+i.src.slice(-40))});return o.slice(0,5)}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); tas={}
            async def bak(i):
                await g.wait_for_timeout(500); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/r_{ad}_{i}.png')
            T=lambda s: g.click(f'[data-is="{s}"]')
            await g.goto(U); await T('yeni'); await g.fill('#pad','Deniz')
            await g.click('.yuzsek button:nth-child(1)'); n=[await g.locator('.yuzler button').count()]; await bak('1yuz'); assert await g.evaluate("[...document.querySelectorAll('.yuzler button')].slice(0,2).map(b=>b.dataset.r).join()")=='yuz-289,yuz-290'
            for i in range(2,7): await g.click(f'.yuzsek button:nth-child({i})'); n.append(await g.locator('.yuzler button').count()); await g.wait_for_timeout(100)
            assert sum(n)==288+53+18,n
            r=await g.evaluate("(()=>{const o=[];document.querySelectorAll('.yuzsek button').forEach(b=>{b.click();document.querySelectorAll('.yuzler button').forEach(x=>o.push(x.dataset.r))});return [o.length,new Set(o).size,o.includes('yuz-327')]})()"); assert r==[359,359,False],r
            await T('kaydet'); await g.wait_for_selector('.dil')
            for l,N in(('ka',15),('en',14)):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); assert not await g.locator('.rozb').count(); assert 'Çalıştıkça' in await g.inner_text('[data-is=rozet]'); await T('rozet'); await g.wait_for_selector('.rozl'); assert await g.locator('.rozl li').count()==N,await g.locator('.rozl li').count(); assert not await g.locator('.rozl .ok').count(); await bak(l+'2bos')
                # kayıtlardan rozet: 1 ders, kusursuz ünite testi, 7 gün, 100 sözcük, 20 diyalog, 12 metin, 10 oyun, A1 bitirme
                await g.evaluate('''l=>{const G=Sure.bugun(),S={};for(let i=0;i<9;i++)if(i!=1)S[G-i]=300;Depo.yaz('sure_'+l,S);Depo.yaz('ders_'+l,{a1_01_1:8});}''',l); await T('geri'); await g.wait_for_selector('.rozb'); assert '2 yeni rozet' in await g.inner_text('.rozb'),await g.inner_text('.rozb'); await bak(l+'3bildirim')
                await T('rozetgor'); await g.wait_for_selector('.rozl'); assert not await g.locator('.rozb').count(); assert await g.locator('.rozl .ok').count()==2
                await g.evaluate('''l=>{const S={};S[Sure.bugun()]=300;S[Sure.bugun()-1]=30;const k={};for(let i=0;i<100;i++)k['s'+i]=[i<60?1:3,0,1,0];Depo.yaz('tekrar_'+l,{k:k,s:{},y:10});const d={};for(let i=0;i<20;i++)d['x'+i]=1;Depo.yaz('diy_'+l,d);const o={};for(let i=0;i<12;i++)o['o'+i]=[1,1];Depo.yaz('oku_'+l,o);['balon','kelimeavi','bulmaca','eslestir','hafiza','yagmur','bosluk','sesavcisi'].forEach(x=>Depo.yaz('oyun_'+x+'_'+l,{toplam:5}));Depo.yaz('cumlediz_'+l,{toplam:9});Depo.yaz('duydiz_'+l,{0:12});Depo.yaz('ders_'+l,{a1_01_1:8,a1_01:15,a1_bitirme:36})}''',l)
                await T('geri'); await g.wait_for_selector('.rozb'); t=await g.inner_text('.rozb'); assert '5 yeni' in t or '6 yeni' in t,t; await g.wait_for_timeout(300); await T('rozetkapat'); assert not await g.locator('.rozb').count(); await T('rozet'); await g.wait_for_selector('.rozl'); ok=await g.evaluate("[...document.querySelectorAll('.rozl .ok')].map(x=>x.dataset.roz).join()"); assert ok=='duzey-a1,ilkders,yedigun,yuzsozcuk,kusursuz,kulak,oyun',ok; assert '12 / 15' in await g.inner_text('[data-roz=kitap]'); await bak(l+'4rozetler'); await T('geri'); await g.wait_for_selector('.bolumler'); assert not await g.locator('.rozb').count(); assert '7 rozet' in await g.inner_text('[data-is=rozet]'); await bak(l+'5ana')
                await T('dersler'); await g.wait_for_selector('.uniteler'); await bak(l+'6dersler'); await T('dz-c2'); await g.wait_for_selector('.uniteler'); await T('geri'); await g.wait_for_selector('.bolumler'); await T('oyun'); await g.wait_for_selector('.oyunlar'); await g.locator('[data-is=oyun-fiil]').scroll_into_view_if_needed(); await bak(l+'7oyunlar'); await T('geri'); await g.wait_for_selector('.bolumler')
                # bitirme sınavı: rozet görünür
                await g.evaluate(f"UYG.git(['{l}','sinav','b1','bitirme'])"); await g.wait_for_selector('.drs .alt'); await g.evaluate('''async()=>{const D=UYG.acik.ders;for(let i=0;i<D.adim.length;i++){if(D.sira!=i)D.git(i);const q=D.adim[i].q,d=t=>t.replace(/[{}]/g,''),K=document;
                  if('sec dinle resim'.includes(q.t))[...K.querySelectorAll('.sik button')].find(z=>z.dataset.o==q.d).click();
                  else if(q.t=='sirala'){for(const w of d(q.d).replace(/[.!?…]+$/,'').split(' '))[...K.querySelectorAll('.tasl button')].find(z=>z.textContent==w).click();K.querySelector('[data-is=denetle]').click()}
                  else if(q.t=='yaz'){D.soru.yaz(d(q.d));K.querySelector('[data-is=denetle]').click()}
                  else for(const c of D.soru.C){K.querySelector('.es [data-y="0"]:not(:disabled)[data-o="'+CSS.escape(c[0])+'"]').click();K.querySelector('.es [data-y="1"]:not(:disabled)[data-o="'+CSS.escape(c[1])+'"]').click()}
                  if(i==D.adim.length-1)K.querySelector('[data-is=devam]').click()}}'''); await g.wait_for_selector('.brozet'); await bak(l+'8bitirme'); await T('bitir'); await g.wait_for_selector('.rozb'); assert 'B1' in await g.inner_text('.rozb'); await bak(l+'9sinav')
                # yeni rekor
                await g.evaluate(f"Depo.yaz('oyun_balon_{l}',{{toplam:5,p:{{'0':1}}}});UYG.git(['{l}','oyun','balon'])"); await g.wait_for_selector('.duzey'); await g.evaluate("(()=>{const k=UYG.acik.kutu;UYG.acik.basla(0);k.puan(3);k.bitir([])})()"); assert 'Önceki en iyin 1 puan' in await g.inner_text('.rekory'); await bak(l+'10rekor'); await g.evaluate(f"UYG.git(['{l}'])"); await g.wait_for_selector('.bolumler'); await T('geri'); await g.wait_for_selector('.dil')
            await g.evaluate("Panel.acik=true;UYG.git(['panel'])"); await g.wait_for_selector('.proz'); assert await g.locator('.proz').count()==2; await g.locator('.proz').first.scroll_into_view_if_needed(); await bak('11panel')
            # yedek alınıp yüklenince rozet listesi de gelir
            assert await g.evaluate("(()=>{const y=Yedek.coz(JSON.stringify(Yedek.al()),['yuz-289']);return y.kisiler[0].veri.rozet_ka.length})()")==8
            print(ad,'taşma',tas,'hata',er[:6],flush=True); await c.close()
        await b.close()
asyncio.run(m())
