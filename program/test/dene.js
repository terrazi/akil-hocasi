const fs=require('fs');function Rast(t){let s=t>>>0;const f=()=>{s=(s+0x6D2B79F5)>>>0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};const o={int:(a,b)=>a+Math.floor(f()*(b-a+1)),shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=o.int(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}};return o}
const D=__dirname+'/../src/';eval(fs.readFileSync(D+'bulmaca_dil.js','utf8').replace(/^(const|let) /gm,'var ')+fs.readFileSync(D+'kelimeavi.js','utf8'));
const p=s=>s.split(',').map(x=>{const[a,t]=x.trim().split('=');return{s:a,t}});
const K={ka:p('კატა=kedi,ძაღლი=köpek,ცხენი=at,ძროხა=inek,თევზი=balık,ჩიტი=kuş,დათვი=ayı,ლომი=aslan,სპილო=fil,მგელი=kurt,მელა=tilki,კურდღელი=tavşan,ცხვარი=koyun,ფუტკარი=arı,პეპელა=kelebek,მაიმუნი=maymun,ირემი=geyik,გველი=yılan,ბაყაყი=kurbağa,პური=ekmek,წყალი=su,რძე=süt,ყველი=peynir,კვერცხი=yumurta,ვაშლი=elma,მსხალი=armut,ყურძენი=üzüm,საზამთრო=karpuz,ბანანი=muz,თაფლი=bal,შაქარი=şeker,მარილი=tuz,კარტოფილი=patates,პომიდორი=domates,ხახვი=soğan,ბრინჯი=pirinç,ყავა=kahve,ლიმონი=limon'),
en:p('cat=kedi,dog=köpek,horse=at,cow=inek,fish=balık,bird=kuş,bear=ayı,lion=aslan,elephant=fil,wolf=kurt,fox=tilki,rabbit=tavşan,sheep=koyun,bee=arı,butterfly=kelebek,monkey=maymun,deer=geyik,snake=yılan,frog=kurbağa,bread=ekmek,water=su,milk=süt,cheese=peynir,egg=yumurta,apple=elma,pear=armut,grape=üzüm,watermelon=karpuz,banana=muz,honey=bal,sugar=şeker,salt=tuz,potato=patates,tomato=domates,onion=soğan,rice=pirinç,coffee=kahve,lemon=limon')};
console.log('harf',DIL_HARF.ka.length,DIL_HARF.en.length);
for(const d of ['ka','en']){let ok=0,yok=0,hata=0,top=0,av=0,avH=0;const S=new Set(K[d].map(x=>{BM_DIL=d;return bmHarf(x.s)}));
 for(let t=1;t<=500;t++){BM_DIL=d;const b=bmUret(K[d],t*131+17,12);if(!b){yok++;continue}ok++;top+=b.kelimeler.length;
  const sat=b.g.map(r=>r.map(x=>x||' ').join('')),sut=b.g[0].map((_,x)=>b.g.map(r=>r[x]||' ').join(''));const w=[...sat,...sut].flatMap(s=>s.split(/ +/)).filter(s=>s.length>1);
  if(w.length!==b.kelimeler.length||w.some(x=>!S.has(x))||b.soldan.length+b.yukaridan.length!==b.kelimeler.length)hata++;
  const a=kaUret(d,K[d],t,12);av+=a.yer.length;if(a.yer.some(y=>y.s.split('').some((h,i)=>a.g[y.r+y.y[0]*i][y.c+y.y[1]*i]!==h)))avH++}
 console.log(d,'bulmaca',ok,'üretilemeyen',yok,'hatalı',hata,'ort. sözcük',(top/ok).toFixed(1),'| kelime avı ort.',(av/500).toFixed(1),'hatalı',avH);
 BM_DIL=d;const b=bmUret(K[d],148,12);console.log(b.g.map(r=>r.map(x=>x||'·').join(' ')).join('\n'))}
