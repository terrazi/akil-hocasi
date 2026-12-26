# Bütün derslerde (temel + ek) her "dinle" düğmesinin ve anlatım düğmesinin sesi var mı: gerçek ders ekranında adım adım basılır, çalınmak istenen ses kaydedilir, dosyası denetlenir. python3 sina_seslik.py [ka|en] [a1 …]
import asyncio,sys,os,json,glob,re
from playwright.async_api import async_playwright
C='/home/claude/dil/program/cikti/'; DL=[sys.argv[1]] if len(sys.argv)>1 else ['ka','en']; DZ=sys.argv[2:] or ['a1','a2','b1','b2','c1','c2']
JS='''async([dil,dz,ads])=>{await UYG.sesler(dil,dz);
 const o={ders:0,dugme:0,anlat:0,cal:{},yok:{}};let ad='';
 const V={...UYG.V,resim:()=>'data:image/gif;base64,R0lGODlhAQABAAAAACw=',harfSes:c=>'harf'};
 let son=0;Ses.cal=async(k,b)=>{son++;if(b){if(b!='harf')o.cal[b]=1}else o.yok[k]=(o.yok[k]||ad)};
 for(const n of ads){const U=await Kaynak.veri(n);for(const x of U.dersler){ad=n+'/'+x.no;const y=document.createElement('div');document.body.append(y);const D=Ders(y,x,V,{sonuc:()=>{},gecme:4});o.ders++;
  for(let i=0;i<D.adim.length;i++){if(D.adim[i].t!='izle')break;if(D.sira!=i)D.git(i);for(const b of y.querySelectorAll('button.dn')){const s=son,an=b.dataset.is=='anlat';b.click();if(an){o.anlat++;for(let z=0;z<400&&b.parentNode&&b.parentNode.classList.contains('okunan');z++)await new Promise(r=>setTimeout(r,0))}else{o.dugme++;await 0;await 0;if(son==s)o.yok['sessiz:'+b.parentNode.textContent.slice(0,60)]=ad}}}
  D.kapat();y.remove()}}
 o.cal=Object.keys(o.cal);return o}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=1000,height=800)); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('file://'+C+'index.html')
        await g.evaluate("()=>{const T=window.setTimeout;window.setTimeout=(f,ms)=>T(f,0)}")
        await g.click('[data-is="yeni"]'); await g.fill('#pad','Nehir'); await g.click('[data-is="kaydet"]')
        for d in DL:
            await g.wait_for_selector('.dil'); await g.click(f'[data-is="dil-{d}"]'); await g.wait_for_selector('.bolumler,.sessat')
            for z in DZ:
                A=sorted(os.path.basename(f)[:-3] for f in glob.glob(C+f'veri/{d}_{z}_*.js')); r=await g.evaluate(JS,[d,z,A]); Y=[x for x in r['cal'] if not os.path.exists(C+x) and x[:5]!='data:']
                print(d,z,'ünite',len(A),'ders',r['ders'],'dinle',r['dugme'],'anlatım',r['anlat'],'ayrı ses',len(r['cal']),'dosyasız',len(Y),Y[:3],'sessiz',len(r['yok']),list(r['yok'].items())[:40],flush=True)
            await g.click('[data-is="geri"]')
        print('hata',er[:5]); await b.close()
asyncio.run(m())
