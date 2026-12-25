# Uygulama kabuğu: her ekranı üç boyutta açar, taşma ve hata arar. python3 sina_uygulama.py [klasor|onizle]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS='''()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('sayfa '+document.documentElement.scrollWidth);document.querySelectorAll('button,h1,h2,b,small,span').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.sekme')&&!e.closest('#harfler'))o.push(e.tagName+' '+e.textContent.slice(0,30))});document.querySelectorAll('img').forEach(i=>{if(i.complete&&!i.naturalWidth)o.push('resim yok '+i.src.slice(-40))});return o.slice(0,5)}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h),device_scale_factor=1); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); tas={}
            async def bak(isim,foto=True):
                await g.wait_for_timeout(250); t=await g.evaluate(TAS); 
                if t: tas[isim]=t
                if foto: await g.screenshot(path=f'/tmp/kar/u_{ad}_{isim}.png')
            T=lambda s: g.click(f'[data-is="{s}"]')
            async def cumle(l):
                for d in range(5):
                    r=await g.evaluate('''async d=>{const O=UYG.acik,B=ms=>new Promise(r=>setTimeout(r,ms)),K=document,o=[];O.basla(d);let puan=0;for(let i=0;i<5;i++){const T=O.durum();const W=T.W;if(new Set(W.map(w=>w)).size&&K.querySelectorAll('.cd .tas').length!=W.length+(d==4?2:0))o.push('taş sayısı '+W.join(' '));
                      const al=w=>[...K.querySelectorAll('.cd .tasl .tas')].find(b=>b.dataset.w.toLowerCase()==w.toLowerCase());if(i==1){const R=[...W];[R[1],R[2]]=[R[2],R[1]];if(R[1].toLowerCase()!=R[2].toLowerCase()){for(const w of R)al(w).click();K.querySelector('[data-is=denetle]').click();if(T.kilit!=1)o.push('kilit '+T.kilit);while(K.querySelector('.cd .yanlis'))await B(60);for(const w of W.slice(1))al(w).click()}}else for(const w of W)al(w).click();
                      K.querySelector('[data-is=denetle]').click();if(!T.bitti)o.push('bitmedi '+W.join(' '));if(i<4)K.querySelector('[data-is=sonraki]').click()}K.querySelector('[data-is=sonraki]').click();o.push(K.querySelector('.buyukpuan').textContent);return o}''',d)
                    assert r==['47 puan'],(l,d,r)
                    if d==4: await bak(l+'19cdson')
                    await g.evaluate(f'UYG.acik.basla({d})'); await bak(l+f'18cd{d}')
                await g.evaluate('UYG.acik.basla(3)'); q=g.locator('.cd .tasl .tas').first; z=g.locator('.cd .satirda'); a=await q.bounding_box(); c_=await z.bounding_box(); w=await q.inner_text(); await g.mouse.move(a['x']+10,a['y']+10); await g.mouse.down(); await g.mouse.move(c_['x']+60,c_['y']+50,steps=6); await g.mouse.up(); assert await g.inner_text('.cd .satirda .tas')==w
                q=g.locator('.cd .tasl .tas').first; a=await q.bounding_box(); w=await q.inner_text(); c_=await g.locator('.cd .satirda .tas').first.bounding_box(); await g.mouse.move(a['x']+10,a['y']+10); await g.mouse.down(); await g.mouse.move(c_['x']+3,c_['y']+20,steps=6); await bak(l+'20surukle'); await g.mouse.up(); assert await g.locator('.cd .satirda .tas').first.inner_text()==w
            await g.goto(U); await bak('0hos'); await T('yeni'); await g.fill('#pad','Nehir'); await bak('1yeni'); await T('kaydet'); await g.wait_for_selector('.dil'); await bak('2diller')
            for l in('ka','en'):
                await T('dil-'+l); await g.wait_for_selector('.bolumler'); await bak(l+'3ana'); await T('dersler'); await g.wait_for_selector('.uniteler'); await bak(l+'4dersler')
                if K=='klasor':
                    for z in('a2','b1','b2','c1','c2'): await T('dz-'+z); await g.wait_for_selector('.uniteler'); await bak(l+'4'+z,z in('b1','c2'))
                    await T('dz-a1'); await g.wait_for_selector('.uniteler')
                await T('unite-01'); await g.wait_for_selector('.liste'); await bak(l+'5unite'); await T('ders-1'); await g.wait_for_selector('.drs .alt'); await bak(l+'6ders')
                # dersi çöz
                await g.evaluate('''async()=>{const D=UYG.acik.ders;for(let i=0;i<D.adim.length;i++){if(D.sira!=i)D.git(i);const q=D.adim[i].q;if(!q)continue;const d=t=>t.replace(/[{}]/g,''),K=document;
                  if('sec dinle resim'.includes(q.t))[...K.querySelectorAll('.sik button')].find(z=>z.dataset.o==q.d).click();
                  else if(q.t=='sirala'){for(const w of d(q.d).replace(/[.!?…]+$/,'').split(' '))[...K.querySelectorAll('.tasl button')].find(z=>z.textContent==w).click();K.querySelector('[data-is=denetle]').click()}
                  else if(q.t=='yaz'){D.soru.yaz(d(q.d));K.querySelector('[data-is=denetle]').click()}
                  else for(const c of D.soru.C){K.querySelector('.es [data-y="0"]:not(:disabled)[data-o="'+CSS.escape(c[0])+'"]').click();K.querySelector('.es [data-y="1"]:not(:disabled)[data-o="'+CSS.escape(c[1])+'"]').click()}
                  if(i==D.adim.length-1)K.querySelector('[data-is=devam]').click()}}''')
                await bak(l+'7bitti'); await T('sonraki'); await g.wait_for_selector('.drs .alt'); y=await g.evaluate('UYG.yol.join("/")'); assert y==l+'/dersler/a1/01/2',y
                await T('cik'); await g.wait_for_selector('.liste'); assert await g.locator('.liste .ok').count()==1; await T('test'); await g.wait_for_selector('.drs .sik,.drs .es,.drs .dizi,.drs .yazi'); await bak(l+'8test'); await T('cik'); await g.wait_for_selector('.liste'); await T('geri'); await g.wait_for_selector('.uniteler'); await T('geri'); await g.wait_for_selector('.bolumler')
                await T('sinav'); await g.wait_for_selector('.liste'); await bak(l+'9sinav'); await T('geri'); await g.wait_for_selector('.bolumler'); await T('oyun'); await g.wait_for_selector('.oyunlar'); await bak(l+'10oyun'); await T('oyun-cumlediz'); await g.wait_for_selector('.cd .duzey'); await bak(l+'17cd'); await cumle(l); await T('geri'); await g.wait_for_selector('.oyunlar'); await T('oyun-duydiz'); await g.wait_for_selector('.dd'); await bak(l+'11duydiz'); await T('geri'); await g.wait_for_selector('.oyunlar'); await T('geri'); await g.wait_for_selector('.bolumler')
                await T('diyalog'); await g.wait_for_selector('.sahneler'); assert await g.locator('.sahnek').count()==200; await bak(l+'21diy'); await T('sev-B1'); await bak(l+'22diyB1'); await g.select_option('[data-is=yer]','se'); await T('sev-'); await T('diy-se-pazar'); await g.wait_for_selector('.dy .rep'); await bak(l+'23diyalog')
                await g.click('.rep[data-i="1"] .kz[data-n="0"]'); await g.click('.rep[data-i="1"] .kz[data-n="1"]'); await bak(l+'24anlam'); assert await g.locator('.dy .sz').count()>=2; await T('anlamkapat'); await T('turkce'); await g.select_option('[data-is=rol]','1'); await bak(l+'25rol')
                r=await g.evaluate('''async()=>{const E=Ses.cal,o=[];Ses.cal=async(k,s)=>{o.push(!!s);return true};const st=window.setTimeout;window.setTimeout=(f,t)=>st(f,Math.min(t,3));await UYG.acik.hepsi();Ses.cal=E;window.setTimeout=st;const p=UYG.acik.L.length,b=document.querySelectorAll('.rep.benim').length;return [p,b,o.length,o.every(x=>x),JSON.stringify(Depo.al('diy_'+UYG.yol[0]))]}'''); assert r[0]==r[1]+r[2] and r[1]>0 and r[3] and 'se-pazar' in r[4],r
                await T('turkce'); await T('geri'); await g.wait_for_selector('.sahneler'); await g.select_option('[data-is=yer]',''); await T('geri'); await g.wait_for_selector('.bolumler')
                if l=='ka': await T('alfabe'); await g.wait_for_selector('.alf'); await bak(l+'12alfabe'); await g.click('.alf [data-is=alfabe]'); await g.wait_for_selector('.hy'); await bak(l+'13harf'); await g.go_back(); await g.wait_for_selector('.bolumler')
                await T('geri'); await g.wait_for_selector('.dil')
            await bak('14diller'); await T('profil'); await g.wait_for_selector('.kisiler'); await bak('15kisiler'); await T('duzenle'); await g.wait_for_selector('.form'); await g.click('.anahtar'); await T('kaydet'); await g.wait_for_selector('.dil'); await T('dil-ka'); await g.wait_for_selector('.bolumler'); await bak('16buyuk'); await T('dersler'); await g.wait_for_selector('.uniteler'); await bak('17buyukders'); await T('unite-01'); await T('ders-2'); await g.wait_for_selector('.drs .alt'); await bak('18buyukders')
            await g.reload(); await g.wait_for_selector('.drs .alt'); 
            # ikinci profil ayrı ilerleme
            await g.evaluate("UYG.git(['yeni'])"); await g.fill('#pad','Ali'); await T('kaydet'); await g.wait_for_selector('.dil'); assert 'Yeni başlıyorsun' in await g.inner_text('.dil.ka')
            print(ad,'taşma',tas,'hata',er[:6],flush=True); await c.close()
        await b.close()
asyncio.run(m())
