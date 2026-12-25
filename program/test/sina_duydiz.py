import asyncio
from playwright.async_api import async_playwright
async def surukle(g,a,b):
    p=await g.evaluate("([a,b])=>[a,b].map(s=>{const r=(typeof s=='string'?document.querySelector(s):null).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})",[a,b])
    await g.mouse.move(*p[0]); await g.mouse.down(); await g.mouse.move((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,steps=4); await g.mouse.move(p[1][0]+6,p[1][1]+5,steps=4); await g.mouse.up()
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for ad,d in (('Duy ve Diz İngilizce deneme','en'),('Duy ve Diz Gürcüce deneme','ka')):
            g=await b.new_page(viewport=dict(width=360,height=760)); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda c:c.type=='error' and er.append(c.text))
            await g.goto(f'file:///home/claude/dil/program/onizleme/{ad}.html'); await g.screenshot(path=f'onizleme/d_{d}0.png')
            await g.evaluate("window.K=[];Ses.cal=async(a,b)=>{K.push(a);if(!b)K.push('SES YOK '+a);return true};1")
            print(d,await g.evaluate('''async()=>{const o={say:0,kotu:[],tas:[],fazla:[]};for(let i=0;i<5;i++){const U=OYUN.uygun(i);o['derece'+(i+1)]=U.length;for(const x of U){OYUN.basla(i,[x]);const T=OYUN.durum(),n=T.hav.children.length+T.K.filter(k=>k.firstChild).length;o.say++;if(n<2*T.L.length)o.fazla.push(x.s);o.encok=Math.max(o.encok||0,n);o.enuzun=Math.max(o.enuzun||0,document.documentElement.scrollHeight);
               if(document.documentElement.scrollWidth>innerWidth||T.kut.getBoundingClientRect().right>360)o.tas.push(x.s);
               for(let j=0;j<T.L.length;j++){if(T.K[j].firstChild)continue;const b=[...T.hav.children].find(z=>z.dataset.c==T.L[j]);b.click()}
               if(!T.bitti||document.querySelector('.sonuc .yildiz').getAttribute('aria-label')!='3 yıldız')o.kotu.push(x.s);const f=T.K.map(k=>k.firstChild).find(z=>z.scrollWidth>z.clientWidth+1);if(f)o.tas.push(x.s+'!')}}
               o.sesyok=K.filter(x=>x.startsWith('SES'));return o}'''))
            # gerçek sürükleme: yanlış, geri alma, yer değiştirme, ipucu
            await g.evaluate("(()=>{const x=OYUN.uygun(2)[0];OYUN.basla(2,[x,x])})()"); await g.wait_for_timeout(200); await g.evaluate("[...OYUN.durum().hav.children].forEach((e,i)=>e.id='t'+i)"); await surukle(g,'#t0','[data-i="1"]'); print('sürüklendi',await g.evaluate("OYUN.durum().K[1].firstChild.id")); await surukle(g,'#t1','[data-i="1"]'); print('üstüne bırakınca',await g.evaluate("[OYUN.durum().K[1].firstChild.id,document.querySelector('#t0').parentNode.className]")); await surukle(g,'#t1','.havuz'); print('geri',await g.evaluate("document.querySelector('#t1').parentNode.className"))
            await g.screenshot(path=f'onizleme/d_{d}1.png')
            print('yanlış',await g.evaluate('''async()=>{const T=OYUN.durum(),s=T.L.slice();[...T.hav.children].slice(0,s.length).forEach(b=>b.click());const r=[T.bitti,T.hata,T.ileti.textContent];return r}''')); await g.wait_for_timeout(1100)
            print('resim açık',await g.evaluate("[0,1,2,3,4].map(i=>{OYUN.basla(i);return document.querySelector('.dinle div img')!=null})")); await g.evaluate("(()=>{const x=OYUN.uygun(2)[0];OYUN.basla(2,[x,x])})()"); R="[document.querySelector('.dinle div img')!=null,document.querySelector('[data-is=ipucu]').textContent]"; await g.click('[data-is=ipucu]'); print('ipucu kapat',await g.evaluate(R)); await g.click('[data-is=gec]'); print('sonraki sözcükte',await g.evaluate(R)); await g.screenshot(path=f'onizleme/d_{d}5.png'); await g.click('[data-is=ipucu]'); print('aç',await g.evaluate(R))
            s=await g.evaluate("OYUN.durum().L.filter((c,i)=>!OYUN.durum().K[i].firstChild||!OYUN.durum().K[i].firstChild.dataset.kilit)")
            for c in s:
                await g.evaluate("c=>document.dispatchEvent(new KeyboardEvent('keydown',{key:c,bubbles:true}))",c)
            print('klavye',await g.evaluate("[OYUN.durum().bitti,document.querySelector('.sonuc .yildiz').getAttribute('aria-label')]")); await g.wait_for_timeout(200); await g.screenshot(path=f'onizleme/d_{d}2.png')
            await g.evaluate("OYUN.basla(4)"); await g.wait_for_timeout(300); await g.screenshot(path=f'onizleme/d_{d}3.png')
            for i in range(5): await g.evaluate("(()=>{const T=OYUN.durum();T.L.forEach((c,j)=>{[...T.hav.children].find(z=>z.dataset.c==c).click()});document.querySelector('[data-is=sonraki]').click()})()")
            await g.screenshot(path=f'onizleme/d_{d}4.png'); print(await g.evaluate("document.querySelector('.sy p').textContent"),'hata',er)
        await b.close()
asyncio.run(m())
