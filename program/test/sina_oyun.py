# Oyunların birinci grubu: her derece kendi kendine oynanır, puan ve taşma denetlenir. python3 sina_oyun.py [klasor|onizle] [tekrar]
import asyncio,sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; TK=int(sys.argv[2]) if len(sys.argv)>2 else 1; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
ORT='''const Q=s=>document.querySelector(s),B=ms=>new Promise(r=>setTimeout(r,ms)),O=UYG.acik,son=async()=>{for(let i=0;i<200&&!Q('.buyukpuan');i++)await B(30);const m=Q('.oy p').textContent.match(/en çok (\\d+)/);return Q('.buyukpuan')?[parseInt(Q('.buyukpuan').textContent),+m[1],document.querySelectorAll('.oy li').length]:'SON YOK'};'''
OYNA=dict(
 balon='''async()=>{%s const S=[];for(let i=0;i<5;i++){const T=O.durum();S.push(T.x.s+'='+T.x.t);for(const c of new Set(T.H))O.dene(c);if(!T.bitti)return 'bitmedi '+T.x.s;Q('[data-is=sonraki]').click()}return [await son(),S]}''',
 kelimeavi='''async()=>{%s const T=O.durum(),S=T.Y.map(w=>w.x.s+'='+w.x.t),P=(t,c)=>{const r=T.H[c].getBoundingClientRect();return new PointerEvent(t,{clientX:r.left+r.width/2,clientY:r.top+r.height/2,bubbles:true,pointerId:1})};let i=0;for(const w of T.Y){const a=w.C[0],b=w.C[w.C.length-1];if(i++%%2){T.t.dispatchEvent(P('pointerdown',a));T.t.dispatchEvent(P('pointermove',b));T.t.dispatchEvent(P('pointerup',b))}else{for(const c of [b,a]){T.t.dispatchEvent(P('pointerdown',c));T.t.dispatchEvent(P('pointerup',c))}}if(!w.bul)return 'bulmadı '+w.x.s}return [await son(),S]}''',
 bulmaca='''async()=>{%s const T=O.durum(),S=T.Y.map(w=>w.x.s+'='+w.x.t);for(const w of T.Y){if(w.ok)continue;O.sec(w);let n=0;while(!w.ok&&n++<40)O.gir(w.H[w.K.indexOf(w.K[T.i])]);if(!w.ok)return 'olmadı '+w.x.s}for(const a of T.Y)for(const b of T.Y)if(a!==b&&a.y===b.y&&a.K.some(k=>b.K.includes(k)))return 'çakışma';return [await son(),S]}''',
 eslestir='''async()=>{%s const S=[];for(let i=0;i<3;i++){const T=O.durum();S.push(T.C.map(c=>c.x.s+'='+c.x.t).join(' '));for(const c of T.C){c.a.click();c.b.click();if(!c.ok)return 'eş olmadı '+c.x.s}Q('[data-is=sonraki]').click()}return [await son(),S]}''',
 hafiza='''async()=>{%s const T=O.durum(),S=T.R.map(r=>r.x.s+'='+r.x.t),W=window.setTimeout;for(let i=0;i<T.R.length;i++){const c=T.C.filter(z=>z.i===i);O.cevir(c[0]);O.cevir(c[1]);if(!c[0].ok)return 'eş olmadı'}return [await son(),S]}''',
 yagmur='''async()=>{%s const S=[];for(let i=0;i<12;i++){for(let k=0;k<150&&!(O.durum().i===i&&O.durum().x===O.durum().L[i]&&!O.durum().bitti&&O.durum().e&&O.durum().e.isConnected);k++)await B(20);const T=O.durum();S.push(T.x.s+'='+T.x.t);Q('.siklar [data-d="1"]').click()}return [await son(),S]}''',
 karma='''async()=>{%s const S=[],n=O.durum().L.length;for(let i=0;i<n;i++){const T=O.durum();S.push(T.x.s+'='+T.x.t);for(const c of T.H)O.koy(T.B.find(b=>!b.disabled&&b.dataset.c===c));if(!T.bitti)return 'bitmedi '+T.x.s;Q('[data-is=sonraki]').click()}return [await son(),S]}''',
 bosluk='''async()=>{%s const S=[],n=O.durum().Q.length;for(let i=0;i<n;i++){const T=O.durum(),q=T.q;S.push(q.x.s+' ['+q.S.map(z=>z.y).join('/')+']'+(q.x.t?'='+q.x.t:''));if(new Set(q.S.map(z=>z.y)).size!==q.S.length)return 'aynı şık '+S.pop();O.sec(q.d);if(Q('[data-is=sonraki]')&&!Q('.buyukpuan'))Q('[data-is=sonraki]').click()}return [await son(),S]}''',
 sesavcisi='''async()=>{%s const S=[],n=O.durum().Q.length;for(let i=0;i<n;i++){const T=O.durum(),q=T.q;S.push(q.x.s+' ['+q.S.map(z=>z.y).join('/')+']'+(q.x.t?'='+q.x.t:''));if(new Set(q.S.map(z=>z.y)).size!==q.S.length)return 'aynı şık '+S.pop();O.sec(q.d);if(Q('[data-is=sonraki]')&&!Q('.buyukpuan'))Q('[data-is=sonraki]').click()}return [await son(),S]}''',
 dogruyanlis='''async()=>{%s const S=[],n=O.durum().Q.length;for(let i=0;i<n;i++){const T=O.durum(),q=T.q;S.push(q.x.s+' ['+q.S.map(z=>z.y).join('/')+']'+(q.x.t?'='+q.x.t:''));if(new Set(q.S.map(z=>z.y)).size!==q.S.length)return 'aynı şık '+S.pop();O.sec(q.d);if(Q('[data-is=sonraki]')&&!Q('.buyukpuan'))Q('[data-is=sonraki]').click()}return [await son(),S]}''')
for _o in 'zit fark ben sayi saat hizli dinleanla atasozu fiil tekerleme konusma yanlis'.split(): OYNA[_o]='''async()=>{%s const S=[],n=O.durum().Q.length;for(let i=0;i<n;i++){const T=O.durum(),q=T.q;S.push(q.x.s+' ['+q.S.map(z=>z.y).join('/')+']'+(q.x.t?'='+q.x.t:''));if(new Set(q.S.map(z=>z.y)).size!==q.S.length)return 'aynı şık '+S.pop();if(q.S.length<2||q.d<0)return 'şık eksik '+S.pop();O.sec(q.d);if(Q('[data-is=sonraki]')&&!Q('.buyukpuan'))Q('[data-is=sonraki]').click()}return [await son(),S]}'''
OYNA['sepet']='''async()=>{%s const S=O.durum().S.map(g=>g[1]);for(let i=0;i<O.durum().L.length;i++){for(let k=0;k<200&&(O.durum().i!==i||O.durum().bitti);k++)await B(15);const T=O.durum();S.push(T.z.x.s);O.koy(T.z.i)}return [await son(),S]}'''
OYNA['sirala']='''async()=>{%s const S=[];for(let i=0;i<5;i++){const T=O.durum();S.push(T.q.L.map(x=>x.s).join('<'));for(const x of T.q.L)O.bas(T.B.find(b=>b.x===x));if(!T.bitti)return 'bitmedi';Q('[data-is=sonraki]').click()}return [await son(),S]}'''
OYNA['zincir']='''async()=>{%s const S=[O.durum().Z[0].s];for(let i=0;i<10;i++){for(let k=0;k<300&&(O.durum().i!==i||O.durum().bitti);k++)await B(15);const T=O.durum();if(T.d&&Q('.siklar'))Q('.siklar [data-d="1"]').click();else{const D=O.uygun(T.c,[2,3,3,4,5][O.kutu.d]),x=D.find(O.gider)||D[0];O.yazdir(x.s)}S.push(T.Z[T.Z.length-1].s)}return [await son(),S]}'''
OYNA['parca']='''async()=>{%s const S=[];for(let i=0;i<3;i++){const T=O.durum();for(const z of T.Y){S.push(z.P.join('-'));for(const p of z.P)O.koy(T.B.find(b=>!b.disabled&&b.dataset.p===p));if(!z.ok)return 'olmadı '+z.x.s}Q('[data-is=sonraki]').click()}return [await son(),S]}'''
OYNA['gizli']='''async()=>{%s const S=[];for(let i=0;i<3;i++){const T=O.durum();S.push(T.x.s+'='+T.x.t);for(const c of T.H)O.harf(c);O.dene();if(!T.bitti)return 'bitmedi';Q('[data-is=sonraki]').click()}return [await son(),S]}'''
OYNA['yanlis']=OYNA['yanlis'].replace("if(new Set(q.S.map(z=>z.y)).size!==q.S.length)return 'aynı şık '+S.pop();","if(q.S.length>2&&q.S.filter(z=>z.y===q.S[q.d].y).length>1)return 'aynı şık '+S.pop();")
OYNA['dikte']='''async()=>{%s const S=[],n=O.durum().L.length;for(let i=0;i<n;i++){const T=O.durum();S.push(T.x[0]+'='+T.x[1]);T.B.forEach((k,j)=>{k.e.click();for(const c of k.H)O.yaz(c);if(k.y.join('')!==k.H.join(''))S.push('YAZILAMADI '+k.w)});O.denetle();if(!T.bitti)return 'bitmedi '+T.x[0];Q('[data-is=sonraki]').click()}return [await son(),S]}'''
SEC=dict(eslestir='rts',hafiza='rts',dogruyanlis='tr',fark='sr',ben='sr',sayi='so',saat='kd',zincir='sy')
if len(sys.argv)>3: OYNA={k:v for k,v in OYNA.items() if k in sys.argv[3].split(',')}
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for ad,w,h in(('telefon',360,740),('tablet',800,1180),('bilgisayar',1366,768)):
            c=await b.new_context(viewport=dict(width=w,height=h)); g=await c.new_page(); er=[]; tas={}; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); T=lambda s: g.click(f'[data-is="{s}"]')
            async def bak(i):
                await g.wait_for_timeout(150); t=await g.evaluate(TAS)
                if t: tas[i]=t
                await g.screenshot(path=f'/tmp/kar/o_{ad}_{i}.png')
            await g.goto(U); await T('yeni'); await g.fill('#pad','Nehir'); await T('kaydet'); await g.wait_for_selector('.dil'); await g.evaluate("Ses.cal=()=>Promise.resolve(true)")
            for l in('ka','en'):
                await g.evaluate(f"UYG.git(['{l}','oyun'])"); await g.wait_for_selector('.oyunlar'); await bak(l+'_liste')
                for o in OYNA:
                    await g.evaluate(f"UYG.git(['{l}','oyun','{o}'])"); await g.wait_for_selector('.oy .duzey'); await bak(f'{l}_{o}_giris')
                    for s in(SEC.get(o) or ('',)):
                        for d in range(5):
                            for t in range(TK if ad!='tablet' else 1):
                                if s: await g.evaluate(f"(()=>{{UYG.acik.geri();document.querySelector('[data-sec={s}]').click()}})()")
                                await g.evaluate(f'UYG.acik.basla({d})'); 
                                if t==0: await bak(f'{l}_{o}{s}{d}')
                                r=await g.evaluate(OYNA[o]%ORT)
                                if isinstance(r,str) or r[0]=='SON YOK' or r[0][0]!=r[0][1]: er.append(f'{l} {o}{s}{d} {r}')
                                elif ad=='telefon' and t==0: print(l,o+s,d,r[0],' · '.join(r[1])[:230])
                            if d==0: await bak(f'{l}_{o}{s}_son')
                    await g.evaluate("UYG.git(['%s','oyun'])"%l); await g.wait_for_selector('.oyunlar')
            if len(sys.argv)>3: print(ad,'taşma',tas,'hata',er[:12],flush=True); await c.close(); continue
            # yanlış yollar
            await g.evaluate("UYG.git(['ka','oyun','balon'])"); await g.wait_for_selector('.oy .duzey'); await g.evaluate("UYG.acik.basla(3)"); r=await g.evaluate("()=>{const T=UYG.acik.durum();document.querySelector('[data-is=ipucu]').click();for(const c of OY.ALF.ka)if(!T.H.includes(c)&&T.yan<4)UYG.acik.dene(c);return T.yan}"); assert r==4; await bak('ka_balon_yanlis'); r=await g.evaluate("()=>{const T=UYG.acik.durum();for(const c of OY.ALF.ka)if(!T.H.includes(c))UYG.acik.dene(c);return [T.yan,T.bitti,T.R[0].p]}"); assert r==[8,True,0],r; await bak('ka_balon_kayip')
            await g.evaluate("UYG.git(['en','oyun','bulmaca'])"); await g.wait_for_selector('.oy .duzey'); await g.evaluate("UYG.acik.basla(2)"); await g.keyboard.type('zzzzzzzzz'); await bak('en_bulmaca_yanlis'); await g.keyboard.press('Backspace'); await T('ipucu'); await T('dinle') if await g.locator('[data-is=dinle]:not(:disabled)').count() else None; assert await g.evaluate("UYG.acik.durum().w.ip")>=1
            await g.evaluate("UYG.git(['en','oyun','kelimeavi'])"); await g.wait_for_selector('.oy .duzey'); await g.evaluate("UYG.acik.basla(3)"); await T('ipucu'); await bak('en_kelimeavi_ipucu'); q=await g.locator('.tablo').bounding_box(); await g.mouse.move(q['x']+15,q['y']+15); await g.mouse.down(); await g.mouse.move(q['x']+q['width']-60,q['y']+20,steps=5); await bak('en_kelimeavi_cizgi'); await g.mouse.up()
            await g.evaluate("UYG.git(['ka','oyun','eslestir'])"); await g.wait_for_selector('.oy .duzey'); await g.evaluate("UYG.acik.basla(1)"); r=await g.evaluate("()=>{const T=UYG.acik.durum();T.C[0].a.click();T.C[1].b.click();const h=T.C[0].hata;T.C[0].a.click();T.C[0].b.click();return [h,T.C[0].ok,document.querySelector('[data-is=skor]').textContent]}"); assert r==[1,True,'1 puan'],r
            assert await g.evaluate("UYG.acik.geri()") and not await g.evaluate("UYG.acik.geri()")
            print(ad,'taşma',tas,'hata',er[:8],flush=True); await c.close()
        await b.close()
asyncio.run(m())
