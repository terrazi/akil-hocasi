# Bütün derslerin sorularında (dinle, doğru yanıt, eşleştirme), tablo gözlerinde ve dokunulan tek sözcüklerde ses var mı; programın kendi ses arama işlevi kullanılır. python3 sina_seslik2.py [ka|en] [a1 …]
import asyncio,sys,os,glob,json
from playwright.async_api import async_playwright
C='/home/claude/dil/program/cikti/'; DL=[sys.argv[1]] if len(sys.argv)>1 else ['ka','en']; DZ=sys.argv[2:] or ['a1','a2','b1','b2','c1','c2']
JS='''async([dil,dz,ads])=>{await UYG.sesler(dil,dz);const V=UYG.V,ka=dil=='ka',o={};const T=k=>o[k]||(o[k]={n:0,y:{}});const duz=t=>t.replace(/[{}]/g,'').trim();
 const harf=t=>ka&&t.split(/\\s+/).every(w=>w.length==1);const S=t=>harf(t)||V.ses(t)||t.split(/\\s*[→+]\\s*|\\s+\\/\\s+/).length>1&&t.split(/\\s*[→+]\\s*|\\s+\\/\\s+/).some(q=>q&&V.ses(q));
 const bak=(k,t,ad)=>{t=duz(t);if(!t)return;const x=T(k);x.n++;if(!S(t))x.y[t]=x.y[t]||ad};
 const soz=(t,ad)=>{for(const w of t.split(/\\s+/)){if(!(ka?/[ა-ჰ]/:/[A-Za-z]/).test(w))continue;let q=w.replace(/^[^A-Za-zÀ-ɏა-ჰ]+|[^A-Za-zÀ-ɏა-ჰ]+$/g,'');if(!q)continue;const a=SozAnlam(V.sozluk,dil,q);if(!ka&&!(a&&a[0]==='özel ad'))q=q.toLowerCase();const x=T('sözcük');x.n++;if(!S(q))x.y[q]=x.y[q]||ad}};
 const soru=(q,ad)=>{if(q.t=='dinle')bak('dinle',q.s,ad);else if(q.d&&(q.t=='sirala'||q.t=='yaz'||q.t=='sec'&&q.d[0]=='{'))bak('yanıt',q.d,ad);for(const e of q.c||q.e||[])if(Array.isArray(e))for(const z of e)if(z[0]=='{')bak('eşle',z,ad)};
 for(const n of ads){const U=await Kaynak.veri(n);for(const x of U.dersler){const ad=n+'/'+x.no;for(const s of x.izle){if(s.r&&Array.isArray(s.r))for(const r of s.r.slice(1))for(const c of r){const m=c.match(/\\{([^}]*)\\}/);if(m)bak('tablo',m[1],ad)}
   if(/^(orn|kon|oku)$/.test(s.t))soz(duz(s.s),ad);for(const m of (s.m||'').matchAll(/\\{([^}]*)\\}/g))soz(m[1],ad)}
  for(const q of [...x.dene||[],...x.test||[]])soru(q,ad)}for(const q of U.sinav||[])soru(q,n+'/sınav')}
 for(const k in o)o[k]=[o[k].n,Object.entries(o[k].y)];return o}'''
async def m():
    TUM={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); g=await b.new_page(viewport=dict(width=1000,height=800)); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto('file://'+C+'index.html')
        await g.click('[data-is="yeni"]'); await g.fill('#pad','Nehir'); await g.click('[data-is="kaydet"]')
        for d in DL:
            await g.wait_for_selector('.dil'); await g.click(f'[data-is="dil-{d}"]'); await g.wait_for_selector('.bolumler,.sessat')
            for z in DZ:
                A=sorted(os.path.basename(f)[:-3] for f in glob.glob(C+f'veri/{d}_{z}_*.js')); r=await g.evaluate(JS,[d,z,A])
                for k,(n,Y) in r.items(): TUM.setdefault((d,k),{}).update(dict(Y)); print(d,z,k,n,'sessiz',len(Y),[y[0] for y in Y[:8]],flush=True)
            await g.click('[data-is="geri"]')
        print('hata',er[:5]); await b.close()
    json.dump({f'{d}|{k}':v for (d,k),v in TUM.items()},open('/tmp/kar/seslik2.json','w'),ensure_ascii=False,indent=0); print({k:len(v) for k,v in TUM.items()})
asyncio.run(m())
