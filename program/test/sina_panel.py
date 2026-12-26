# Veli paneli: kilit, sahte veriyle sayılar, süre sayacı, yedek al–sil–geri yükle, bozuk dosyalar, yer kalmayınca geri alma, ekran düzeni. python3 sina_panel.py [klasor|onizle]
import asyncio,sys,json,os
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'klasor'; U='file:///home/claude/dil/program/'+('cikti/index.html' if K=='klasor' else 'onizleme/Program deneme.html')
TAS=open('/home/claude/dil/program/test/sina_uygulama.py',encoding='utf8').read().split("TAS='''")[1].split("'''")[0]
ONCE="(()=>{const E=Date.now.bind(Date);window.KAY=0;Date.now=()=>E()+window.KAY*864e5})()"
VERI='''async()=>{const b=Sure.bugun(),P={ders_ka:{},ders_en:{a1_01_1:5,a1_01_2:6}};for(const u of ['01','02','03','04','05']){for(let i=1;i<=9;i++)P.ders_ka['a1_'+u+'_'+i]=5;P.ders_ka['a1_'+u]=9}P.ders_ka.a1_ara1=17;
 P.sure_ka={};for(let i=0;i<20;i++)if(i%3!=1)P.sure_ka[b-i]=200+i*97;P.sure_en={[b-1]:640,[b-9]:1200};
 const X=await Kaynak.veri('tekrar_ka'),k={};X.W.slice(0,60).forEach((w,i)=>k[w[0].toLowerCase()]=[1+i%5,b+2,5+i%4,i<14?14-i:0]);P.tekrar_ka={k,s:{},y:10};P.oyun_balon_ka={toplam:340,p:{}};P.cumlediz_ka={toplam:120};P.duydiz_ka={0:12,1:9,ipucu:1};P.oyun_hafiza_en={toplam:55};P.diy_ka={a:1,b:1};P.oku_ka={x:[3,4]};P.ses_en='emma';
 for(const a in P)Depo.yaz(a,P[a]);return Depo.hepsi(Depo.profil().id)}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        async def ac(w,h):
            c=await b.new_context(viewport=dict(width=w,height=h),accept_downloads=True); g=await c.new_page(); await g.add_init_script(ONCE); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); await g.goto(U); return g,er
        async def yeni(g,ad): await g.evaluate("UYG.git(['yeni'])"); await g.fill('#pad',ad); await g.click('[data-is=kaydet]'); await g.wait_for_selector('.dil')
        async def kilit(g): 
            await g.wait_for_selector('.pkilit'); await g.fill('#pkl',await g.evaluate("document.querySelector('.pkilit').dataset.c")); await g.click('[data-is=ac]'); await g.wait_for_selector('.pyedek')
        g,er=await ac(360,740); await yeni(g,'Nehir'); V=await g.evaluate(VERI); await yeni(g,'Ali'); await g.evaluate("Depo.yaz('ders_en',{a1_01_1:4})")
        # kilit
        await g.evaluate("UYG.git(['profiller'])"); await g.click('[data-is=panel]'); await g.wait_for_selector('.pkilit'); await g.fill('#pkl','7'); await g.click('[data-is=ac]'); assert 'Olmadı' in await g.inner_text('.phata'); await kilit(g)
        await g.click('[data-is=kisi-1]'); await g.wait_for_selector('.pk[data-dil=en] .pds'); await g.wait_for_selector('.pzor li'); await g.wait_for_timeout(300); t=await g.inner_text('.pnl'); print(t[:600]); assert await g.evaluate("Depo.profil().ad")=='Ali'
        i=t.index('Geçtiği'); print('SINAV:',t[i:i+60].replace(chr(10),' ')); print('sütun',await g.locator('.pst button').count(),'zor',await g.locator('.pzor li').count(),'ses',await g.locator('.pzor .psb').count()); assert await g.locator('.pst button').count()==28 and await g.locator('.pzor li').count()==10
        if await g.locator('.pzor .psb').count(): await g.locator('.pzor .psb').first.click()
        await g.locator('.pst button').nth(13).click(); print('gün:',await g.locator('.pok').first.inner_text()); print('taşma:',await g.evaluate(TAS)); await g.screenshot(path='/tmp/kar/pn_360.png',full_page=True)
        # yedek al
        async with g.expect_download() as d: await g.click('[data-is=yedekal]')
        d=await d.value; Y='/tmp/kar/'+d.suggested_filename; await d.save_as(Y); print('dosya',d.suggested_filename,os.path.getsize(Y)); m0=open(Y,encoding='utf8').read(); J=json.loads(m0); assert [x['ad'] for x in J['kisiler']]==['Nehir','Ali'] and J['kisiler'][0]['veri']==V
        HEP="JSON.stringify(Depo.profiller().map(p=>[p,Depo.hepsi(p.id)]))+Depo.profil().id"
        # bozuk dosyalar: hiçbir kayıt değişmez
        e0=await g.evaluate(HEP); kot={'yarim':m0[:len(m0)//2],'baska':'{"a":1}','bos':'','dizi':'[]','yeni surum':json.dumps({**J,'surum':9}),'kisi yok':json.dumps({**J,'kisiler':[]}),'anahtar':json.dumps({**J,'kisiler':[{'ad':'X','veri':{'../k':1}}]}),'ders':json.dumps({**J,'kisiler':[{'ad':'X','veri':{'ders_ka':{'a':'x'}}}]}),'tekrar':json.dumps({**J,'kisiler':[{'ad':'X','veri':{'tekrar_ka':{'k':{'a':[1,2]}}}}]}),'null':json.dumps({**J,'kisiler':[{'ad':'X','veri':{'oyun_balon_ka':None}}]})}
        for a,x in kot.items():
            open('/tmp/kar/boz.json','w',encoding='utf8').write(x); await g.set_input_files('#pdosya','/tmp/kar/boz.json'); await g.wait_for_function("document.querySelector('.pbil').className.includes('kotu')"); print('  bozuk',a,'→',await g.inner_text('.pbil')); assert await g.locator('.psec').count()==0 and await g.evaluate(HEP)==e0; await g.evaluate("document.querySelector('.pbil').className='pbil'")
        # Nehir'i sil, dosyadan yeniden ekle
        await g.evaluate("Depo.sil(1)"); await g.reload(); await g.evaluate("UYG.git(['panel'])"); await kilit(g); await g.set_input_files('#pdosya',Y); await g.wait_for_selector('.psec'); print(await g.inner_text('.psec')); await g.locator('.psec').screenshot(path='/tmp/kar/pn_sec.png')
        await g.select_option('#ps1','atla'); await g.click('[data-is=yukletamam]'); await g.wait_for_function("document.querySelector('.pbil').textContent"); print(await g.inner_text('.pbil')); L=await g.evaluate("Depo.profiller()"); y=[x for x in L if x['ad']=='Nehir']; assert len(L)==2 and len(y)==1 and await g.evaluate("i=>Depo.hepsi(i)",y[0]['id'])==V and await g.evaluate("Depo.profil().ad")=='Ali'
        # üzerine yazma: önce ikinci onay
        await g.evaluate("Depo.yaz('ders_en',{a1_01_1:4,a1_01_2:5,a1_01_3:6});Depo.yaz('oyun_balon_en',{toplam:9})"); e1=await g.evaluate(HEP); await g.set_input_files('#pdosya',Y); await g.wait_for_selector('.psec'); await g.select_option('#ps0','atla'); await g.select_option('#ps1','yaz'); await g.click('[data-is=yukletamam]'); print('onay:',await g.inner_text('[data-is=yukletamam]')); assert await g.evaluate(HEP)==e1; await g.locator('.pyedek').screenshot(path='/tmp/kar/pn_onay.png')
        await g.click('[data-is=vazgec]'); assert await g.evaluate(HEP)==e1; await g.set_input_files('#pdosya',Y); await g.wait_for_selector('.psec'); await g.select_option('#ps0','atla'); await g.select_option('#ps1','yaz'); await g.click('[data-is=yukletamam]'); await g.click('[data-is=yukletamam]'); assert await g.evaluate("Depo.hepsi(Depo.profil().id)")=={'ders_en':{'a1_01_1':4}},await g.evaluate("Depo.hepsi(Depo.profil().id)")
        await g.reload(); assert await g.evaluate("Depo.hepsi(Depo.profil().id)")=={'ders_en':{'a1_01_1':4}} and len(await g.evaluate("Depo.profiller()"))==2
        # yer kalmayınca hepsi geri alınır
        e2=await g.evaluate(HEP); await g.evaluate("UYG.git(['panel'])"); await kilit(g); await g.evaluate("window._s=Storage.prototype.setItem;window._n=0;Storage.prototype.setItem=function(k,v){if(/_oyun_balon_ka$/.test(k)&&!window._n++)throw new DOMException('dolu','QuotaExceededError');return _s.call(this,k,v)};0")
        await g.set_input_files('#pdosya',Y); await g.wait_for_selector('.psec'); await g.select_option('#ps0','yaz'); await g.click('[data-is=yukletamam]'); await g.click('[data-is=yukletamam]'); await g.wait_for_function("document.querySelector('.pbil').textContent"); print('dolu:',await g.inner_text('.pbil')); assert await g.evaluate(HEP)==e2; await g.reload(); assert json.loads((await g.evaluate(HEP))[:-1])==json.loads(e2[:-1])
        # hiç kişi yokken yükleme
        g2,er2=await ac(360,740); await g2.evaluate("UYG.git(['profiller'])"); await g2.wait_for_timeout(300); print('ilk açılış düğmeleri:',await g2.evaluate("[...document.querySelectorAll('[data-is]')].map(b=>b.dataset.is)")); await g2.evaluate("UYG.git(['panel'])"); await kilit(g2); await g2.set_input_files('#pdosya',Y); await g2.wait_for_selector('.psec'); await g2.click('[data-is=yukletamam]'); await g2.wait_for_function("document.querySelector('.pbil').textContent"); assert await g2.evaluate("Depo.hepsi(1)")==V; print('boş cihaza yüklendi, seçili:',await g2.evaluate("Depo.profil()"))
        # süre sayacı
        await g.evaluate("UYG.git(['ka'])"); await g.wait_for_selector('.bolumler'); await g.evaluate("Sure.dokun();for(let i=0;i<6;i++)Sure.tik()"); await g.evaluate("Sure.yaz()"); s=await g.evaluate("Depo.al('sure_ka')[Sure.bugun()]"); print('süre',s); assert s>=30
        await g.evaluate("KAY=0.001;for(let i=0;i<6;i++)Sure.tik();Sure.yaz()"); assert await g.evaluate("Depo.al('sure_ka')[Sure.bugun()]")-s<=5,'etkileşimsiz sayıyor'; await g.evaluate("KAY=0;UYG.git(['profiller'])"); s=await g.evaluate("Depo.al('sure_ka')[Sure.bugun()]"); await g.evaluate("Sure.dokun();for(let i=0;i<6;i++)Sure.tik();Sure.yaz()"); assert await g.evaluate("Depo.al('sure_ka')[Sure.bugun()]")==s,'dil dışı sayıyor'
        assert await g.evaluate("(UYG.git(['ka']),Panel.acik)")==False
        for w,h in((800,1280),(1366,768)):
            g3,er3=await ac(w,h); await yeni(g3,'Nehir'); await g3.evaluate(VERI); await g3.evaluate("UYG.git(['panel'])"); await kilit(g3); await g3.wait_for_selector('.pzor li'); await g3.wait_for_selector('.pk[data-dil=en] .pds'); await g3.wait_for_timeout(300); print(w,'taşma:',await g3.evaluate(TAS)); await g3.screenshot(path=f'/tmp/kar/pn_{w}.png',full_page=True); er+=er3
        await g3.evaluate("Panel.acik=false;UYG.git(['ka']);UYG.git(['panel'])"); await g3.wait_for_selector('.pkilit'); await g3.screenshot(path='/tmp/kar/pn_kilit.png')
        print('HATA',er+er2)
asyncio.run(m())
