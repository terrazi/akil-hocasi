# Ders ekranı: önizlemedeki 10 dersi ve bir düzeyin bütün derslerini (iki dil) baştan sona çözer. python3 sina_ders.py a1
import asyncio,json,glob,sys
from playwright.async_api import async_playwright
DZ=sys.argv[1] if len(sys.argv)>1 else 'a1'
COZ='''window.coz=async(kok,ders,V,ops)=>{const o={ders:0,soru:0,kotu:[],tasan:[],sayfa:0};const B=ms=>new Promise(r=>setTimeout(r,ms));
 for(const x of ders){const y=document.createElement('div');document.body.append(y);let son=null;const D=Ders(y,x,V,{sonuc:(g,p)=>{son=[g,p]},gecme:x.gecme||4});o.ders++;const ad=(x.no||'')+' '+x.ad;
  try{for(let i=0;i<D.adim.length;i++){if(D.sira!=i)D.git(i);const a=D.adim[i];if(document.documentElement.scrollWidth>innerWidth+1||[...y.querySelectorAll('.hd,button,.satir')].some(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&!e.closest('#harfler')}))o.tasan.push(ad+' adım '+i+' '+(a.q?a.q.t+' '+a.q.s:''));
   if(a.t=='izle'){o.sayfa++;if(!y.querySelector('.alt .ana'))o.kotu.push(ad+' ileri yok');continue}
   const q=a.q,R=D.soru;o.soru++;const duz=t=>t.replace(/[{}]/g,'');
   if(q.t=='sec'||q.t=='dinle'||q.t=='resim'){const b=[...y.querySelectorAll('.sik button')];if(b.length!=4)o.kotu.push(ad+' şık '+b.length+q.s);if(a.t=='dene'){b.find(z=>z.dataset.o!=q.d).click();if(R.kilit)o.kotu.push(ad+' yanlışta kilit')}b.find(z=>z.dataset.o==q.d).click()}
   else if(q.t=='sirala'){const s=duz(q.d).replace(/[.!?…]+$/,'').split(' ');for(const w of s){const b=[...y.querySelectorAll('.tasl button')].find(z=>z.textContent==w);if(!b){o.kotu.push(ad+' taş yok '+w+' '+q.d);break}b.click()}y.querySelector('[data-is=denetle]').click()}
   else if(q.t=='yaz'){R.yaz(duz(q.d));y.querySelector('[data-is=denetle]').click()}
   else{for(const c of R.C){y.querySelector('.es [data-y="0"]:not(:disabled)[data-o="'+CSS.escape(c[0])+'"]').click();y.querySelector('.es [data-y="1"]:not(:disabled)[data-o="'+CSS.escape(c[1])+'"]').click()}}
   if(!R.kilit||y.querySelector('[data-is=devam]').disabled)o.kotu.push(ad+' çözülmedi '+q.t+' '+q.s+' '+q.d);if(i==D.adim.length-1)y.querySelector('[data-is=devam]').click()}
  if(!son||!son[0]||son[1]!=(x.test||[]).length)o.kotu.push(ad+' sonuç '+son)}catch(e){o.kotu.push(ad+' HATA '+e.message)}D.kapat();y.remove()}return o}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=360,height=740)); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
        await g.goto('file:///home/claude/dil/program/onizleme/Gürcü alfabesi bölümü.html'); await g.evaluate('()=>{'+COZ+";Ses.cal=async()=>{await 0;return true};window.V0={harfSes:()=>'',harf:{},resim:()=>'data:image/gif;base64,R0lGODlhAQABAAAAACw=',ses:()=>'x',sozSes:()=>'x',sozluk:{}}}")
        for d in('ka','en'):
            L=[]
            for f in sorted(glob.glob(f'/home/claude/dil/program/veri/ders/{d}_{DZ}_*.json')):
                U=json.load(open(f))
                for x in U['dersler']: x['no']=f.split('_')[-1][:-5]+'/'+str(x['no']); L.append(x)
                if U.get('sinav'): L.append(dict(no=f.split('_')[-1][:-5],ad='sınav',izle=[],dene=[],test=U['sinav'],harfler='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ' if d=='ka' else ''))
            r=await g.evaluate('''async([d,L])=>{const HF=HarfYaz;window.HARFV=window.HARFV||null;return coz(document.body,L,{...V0,dil:d,harf:HH},{})}''' ,[d,L]) if await g.evaluate("(()=>{window.HH=window.HH||{};for(const c of 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ')HH[c]={w:80,v:[[[10,-60],[20,-40],[30,-20],[40,0]]]};return 1})()") else 0
            print(d,{k:(v if not isinstance(v,list) else (len(v),v[:6])) for k,v in r.items()},flush=True)
        print('hata',er); await b.close()
asyncio.run(m())
