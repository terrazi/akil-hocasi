/* Gürcü harflerinin yazılışı: izle, yavaş, ses, tekrar, örnekler, sırayla izle, izli ve ezberden yazma.
   HarfYaz(kok, { harf: harf_yaz/harfler.json, harfler: ['ა',…] (verilmezse 33'ü), harfSes: h=>, ornek: {h:[[sözcük, Türkçe, resim]…]}, resim: r=>, sozSes: s=>, basla: 'izle'|'yaz', yazildi: (harf, kip, yanlış)=> }) */
function HarfYaz(kok,V){
kok.classList.add('hy');kok.innerHTML=`<div id="harfler" role="group" aria-label="Harf seç"></div>
<div id="defter"><svg id="sahne" viewBox="-30 -185 260 305" role="img" aria-label="Harf çizim alanı"></svg><div id="ornek" role="group" aria-label="Örnek sözcükler"></div></div>
<div id="soz" aria-live="polite"></div>
<div class="satir"><button id="hepsi" class="ana"></button></div>
<div class="satir"><button id="izle" class="ana">${simge("oynat")} İzle</button><button id="yavas" aria-pressed="false">Yavaş</button><button id="ses">${simge("ses")} Sesi dinle</button><button id="ornekler" aria-pressed="false">${simge("resim")} Örnekler</button><button id="tekrar" aria-pressed="false">${simge("tekrar")} Sesi tekrarla: kapalı</button></div>
<div class="satir"><button id="yaz">Sen yaz (izli)</button><button id="ezber">Ezberden yaz</button></div>
<div id="sesuyari" hidden>Ses çalınamadı. Cihazın sesini açıp yeniden dokun.</div><div id="bilgi"></div>`;
const H=V.harf,TUM=Object.keys(H),L=V.harfler||TUM,OR=V.ornek||{},$=q=>kok.querySelector(q),NS='http://www.w3.org/2000/svg';
const AD=Object.fromEntries('ანი ბანი განი დონი ენი ვინი ზენი თანი ინი კანი ლასი მანი ნარი ონი პარი ჟანი რაე სანი ტარი უნი ფარი ქანი ღანი ყარი შინი ჩინი ცანი ძილი წილი ჭარი ხანი ჯანი ჰაე'.split(' ').map((a,i)=>[TUM[i],a]));
const UST='ბზმნპრსშჩძწხჰ',ALT='გდევკლჟტუფღყც',IKI='ქჭჯ';
const yer=h=>IKI.includes(h)?'üst + orta + alt':UST.includes(h)?'üst + orta':ALT.includes(h)?'orta + alt':'yalnız orta';
let h=L[0],kip='izle',yavas=false,raf=0,kacis=0,D=null;
const el=(t,o,p)=>{const e=document.createElementNS(NS,t);for(const k in o)e.setAttribute(k,o[k]);p&&p.append(e);return e};
const yol=v=>'M'+v.map(p=>p.join(' ')).join('L');
async function cal(){const x=h,ok=await Ses.cal('h:'+x,V.harfSes(x));const u=$('#sesuyari');if(!u)return;if(!ok&&x==h)u.hidden=false;else if(ok)u.hidden=true}
// harf: eşit kalınlıkta, uçları düz kesik (Arial tarzı)
const KAL=13;function harf(q,renk,p){const g=el('g',{fill:'none',stroke:renk,'stroke-width':KAL,'stroke-linejoin':'round'},p);q.v.forEach(v=>el('path',{d:yol(v)},g))}
function soz(t,c=''){$('#soz').textContent=t;$('#soz').className=c}
function kur(silik=true){
  ornekKapat();  cancelAnimationFrame(raf);const s=$('#sahne');s.textContent='';const q=H[h],G=Math.max(230,q.w+90),x0=(G-q.w)/2;s.setAttribute('viewBox',`0 -182 ${G} 300`);
  const i=yer(h),bant=(a,b)=>el('rect',{x:0,y:a,width:G,height:b-a,fill:'#eaf1fe'},s);
  if(i.includes('üst'))bant(-161,-68);bant(-68,0);if(i.includes('alt'))bant(0,100);
  [-161,-68,0,100].forEach((y,n)=>el('line',{x1:0,x2:G,y1:y,y2:y,stroke:n==2?'#c0392b':'#93b0ea','stroke-width':n==2?1.4:1,'stroke-dasharray':n==1?'5 4':'none'},s));
  const g=el('g',{transform:`translate(${x0} 0)`},s);
  if(silik)harf(q,'#d5d2ca',g);
  const cz=el('g',{fill:'none',stroke:'#22313f','stroke-width':KAL,'stroke-linejoin':'round'},g),ust=el('g',{},g);
  D={g,cz,ust,silik,q};return D}
function isaret(n){ // başlangıç noktası, numara, yön oku
  D.ust.textContent='';const v=D.q.v[n],k=Math.min(v.length-1,9),a=v[0],o=v[Math.min(4,v.length-1)],b=v[k],dx=b[0]-o[0],dy=b[1]-o[1],u=Math.hypot(dx,dy)||1,ac=Math.atan2(dy,dx)*180/Math.PI;
  el('path',{d:yol(v.slice(0,k+1)),fill:'none',stroke:'#c0392b','stroke-width':3},D.ust);
  el('path',{d:'M-7 -6L6 0L-7 6Z',fill:'#c0392b',transform:`translate(${b[0]} ${b[1]}) rotate(${ac})`},D.ust);
  el('circle',{cx:a[0],cy:a[1],r:9,fill:'#c0392b'},D.ust);const t=el('text',{x:a[0],y:a[1]+4.5,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'#fff'},D.ust);t.textContent=n+1}
// yazarken harfi art arda okur: ses biter, kısa ara, yeniden; harf bitince, harf değişince ya da sayfa gizlenince durur
let tekrar=false,dongu=0;
function dur(){dongu++}
async function basla(){const no=++dongu;while(tekrar&&no==dongu){await cal();if(no!=dongu)return;await bekle(700)}}
function sesVer(){if(tekrar){basla();return Promise.resolve()}return cal()}
function sonSes(){dur();if(tekrar&&!hepsi)return;return cal()}
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
async function izle(){
  const no=++kacis,on=hepsi?(L.indexOf(h)+1)+' / '+L.length+' · ':'';dur();kip='izle';kur();D.surer=true;dugme();soz(on+'Kalemi izle.');isaret(0);await Promise.all([sesVer(),bekle(900)]);
  for(let n=0;n<D.q.v.length;n++){if(no!=kacis)return;isaret(n);if(n){soz(on+'Kalemi kaldır, '+(n+1)+'. çizgi.');await bekle(700)}if(no!=kacis)return;D.ust.textContent='';
    const p=el('path',{d:yol(D.q.v[n])},D.cz),u=p.getTotalLength(),kal=el('circle',{r:7,fill:'#c0392b',stroke:'#fff','stroke-width':2},D.ust);p.style.strokeDasharray=u+' '+(u+60);
    await new Promise(r=>{let t0=0;const hiz=yavas?.06:.15;(function f(t){if(no!=kacis)return r();t0=t0||t;const m=Math.min(u,(t-t0)*hiz);p.style.strokeDashoffset=u-m;const c=p.getPointAtLength(m);kal.setAttribute('cx',c.x);kal.setAttribute('cy',c.y);m<u?raf=requestAnimationFrame(f):r()})(performance.now())})}
  if(no!=kacis)return;D.surer=false;D.ust.textContent='';soz(hepsi?on+'Harfi dinle.':'Bitti. Şimdi sen dene.','iyi');await Promise.all([sonSes(),bekle(hepsi?900:0)]);return no==kacis}
// bütün harfler: sırayla yazılır ve okunur; durdurulunca kaldığı harfte bekler, harfe dokununca oradan sürer
let hepsi=false,yarim=false,uyanik=null;const HEPSI=L.length==TUM.length?'Bütün harfleri sırayla izle':'Bu harfleri sırayla izle';
function hepsiYaz(){const b=$('#hepsi');simgeli(b,hepsi?'durdur':'hepsi',hepsi?'Durdur':yarim?'Kaldığın yerden sürdür':HEPSI);b.setAttribute('aria-pressed',hepsi)}
function hepsiDur(){if(!hepsi)return;hepsi=false;yarim=true;uyanik&&uyanik.release().catch(()=>{});uyanik=null;hepsiYaz()}
async function hepsiIzle(bas){hepsi=true;yarim=false;hepsiYaz();try{uyanik=uyanik||await navigator.wakeLock.request('screen')}catch(e){}
  for(let i=bas;i<L.length;i++){if(!hepsi)return;secili(L[i]);if(!await izle())return;await bekle(yavas?900:500);if(!hepsi||h!=L[i])return}
  hepsi=false;yarim=false;uyanik&&uyanik.release().catch(()=>{});uyanik=null;hepsiYaz();soz((L.length==TUM.length?'33 harfin hepsi bitti.':'Bu dersin harfleri bitti.')+' İstediğin harfi seçip kendin yaz.','iyi')}
// örnekler: harfin geçtiği beş sözcük, resmiyle birlikte harfin yanında sırayla okunur; bitince harf ekranına dönülür
function ornekKapat(){if(!$('#defter').classList.contains('ornek'))return;$('#defter').classList.remove('ornek');simgeli($('#ornekler'),'resim','Örnekler');$('#ornekler').setAttribute('aria-pressed',false)}
function ornekAc(sur){hepsiDur();kacis++;dur();Ses.dur();kip='ornek';kur(false);D.surer=false;dugme();harf(D.q,'#22313f',D.g);$('#defter').classList.add('ornek');simgeli($('#ornekler'),'geri','Harflere dön');$('#ornekler').setAttribute('aria-pressed',true);
  const k=$('#ornek');k.textContent='';OR[h].forEach(([w,t,r],i)=>{const b=document.createElement('button'),re=document.createElement('span'),im=document.createElement('img'),y=document.createElement('span'),a=document.createElement('b'),s=document.createElement('small');re.className='re';im.src=V.resim(r);im.alt='';re.append(im);a.lang='ka';for(const c of w){if(c==h){const e=document.createElement('i');e.textContent=c;a.append(e)}else a.append(c)}s.textContent=t;y.className='ya';y.append(a,s);b.append(re,y);b.onclick=()=>ornekOku(i,sur);k.append(b);a.style.cssText='display:inline-block;font-size:26px';const o=Math.min(1,y.clientWidth/a.offsetWidth);a.style.cssText='--o:'+o.toFixed(3)});ornekOku(0,sur)}
async function ornekOku(bas,sur){const no=++kacis,B=$('#ornek').children;Ses.dur();
  for(let i=bas;i<OR[h].length;i++){[...B].forEach((b,j)=>b.classList.toggle('simdi',i==j));const w=OR[h][i][0];soz((i+1)+' / '+OR[h].length+' · '+OR[h][i][1]);await bekle(350);
    for(let k=0;k<(tekrar?2:1);k++){if(no!=kacis)return;await Ses.cal('k:'+w,V.sozSes(w));if(no!=kacis)return;await bekle(k||!tekrar?1100:600)}}
  if(no!=kacis)return;if(sur!=null&&sur<L.length){hepsiIzle(sur);return}kip='izle';kur();isaret(0);soz('Örnekler bitti. Şimdi harfi izle ya da kendin yaz.','iyi')}
function yazmaya(k){hepsiDur();yarim=false;hepsiYaz();kacis++;dur();kip=k;kur(k=='yaz');D.surer=true;dugme();D.n=0;D.i=0;D.basili=false;D.hata=0;if(k=='yaz'){isaret(0);soz('1 numaralı noktadan başla, oku izle.')}else soz('Harfi ezberden yaz. Doğru yerden ve doğru yöne başla.');sesVer()}
function nokta(e){const m=D.g.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]}
const uz=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function ciz(){const v=D.q.v[D.n];if(!D.yol)D.yol=el('path',{},D.cz);D.yol.setAttribute('d',yol(v.slice(0,D.i+1)))}
$('#sahne').addEventListener('pointerdown',e=>{if(kip!='yaz'&&kip!='ezber')return;e.preventDefault();const v=D.q.v[D.n],p=nokta(e),t=kip=='yaz'?26:34;
  if(uz(p,v[D.i])<=t){D.basili=true;$('#sahne').setPointerCapture(e.pointerId);if(kip=='yaz')D.ust.textContent='';soz(D.i?'Devam et.':'Güzel, sürdür.')}
  else{D.hata++;const son=uz(p,v[v.length-1])<=t&&!D.i;soz(son?'Bu, çizginin sonu. Öbür uçtan başla.':D.i?'Kaldığın yerden devam et.':'Başlangıç noktası burası değil.','uyari');if(D.hata>1){D.i?gosterKal():isaret(D.n)}}});
function gosterKal(){D.ust.textContent='';const a=D.q.v[D.n][D.i];el('circle',{cx:a[0],cy:a[1],r:9,fill:'#c0392b'},D.ust)}
$('#sahne').addEventListener('pointermove',e=>{if(!D||!D.basili)return;const v=D.q.v[D.n],t=kip=='yaz'?19:28;
  for(const z of((e.getCoalescedEvents&&e.getCoalescedEvents())||[e]).concat(e)){const p=nokta(z);let en=-1,eu=1e9;for(let j=D.i;j<=Math.min(v.length-1,D.i+7);j++){const u=uz(p,v[j]);if(u<=eu){eu=u;en=j}}
    if(eu<=t){if(en>D.i){D.i=en;ciz()}}else if(eu>t*2){D.basili=false;D.hata++;soz('Çizgiden çıktın. Kırmızı noktadan devam et.','uyari');gosterKal();return}
    if(D.i>=v.length-2){D.i=v.length-1;ciz();D.basili=false;D.yol=null;D.n++;D.i=0;
      if(D.n<D.q.v.length){soz((D.n+1)+'. çizgiye geç.');if(kip=='yaz')isaret(D.n)}
      else{const k0=kip;D.ust.textContent='';kip='bitti';D.surer=false;soz(D.hata?'Oldu! Bir kez daha dene, daha da güzel olur.':'Çok güzel, tam doğru yazdın!','iyi');harf(D.q,'#2e7d4f',D.g);sonSes();V.yazildi&&V.yazildi(h,k0,D.hata)}return}}});
const birak=()=>{if(D&&D.basili){D.basili=false;soz('Kırmızı noktadan devam et.');gosterKal()}};$('#sahne').addEventListener('pointerup',birak);$('#sahne').addEventListener('pointercancel',birak);
function dugme(){$('#yaz').setAttribute('aria-pressed',kip=='yaz');$('#ezber').setAttribute('aria-pressed',kip=='ezber')}
function secili(x){dur();h=x;kok.querySelector(`[data-h="${x}"]`).scrollIntoView({block:"nearest",inline:"center"});kok.querySelectorAll('#harfler button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h==h));$('#bilgi').innerHTML=`<span>Kapladığı satır: <b>${yer(h)}</b></span><span>Çizgi sayısı: <b>${H[h].v.length}</b></span><span>Harfin adı: <b lang="ka">${AD[h]}</b></span>`;}
function sec(x,oto){if(hepsi){kacis++;hepsiIzle(L.indexOf(x));return}yarim=false;hepsiYaz();secili(x);if(oto)izle();else{kacis++;kur();isaret(0);soz('Bir harf seç ya da İzleʼye bas.')}}
for(const x of L){const b=document.createElement('button');b.dataset.h=x;b.setAttribute('aria-label',x);const s=el('svg',{viewBox:`-6 -165 ${H[x].w+12} 270`},b);harf(H[x],'#22313f',s);b.onclick=()=>sec(x,true);$('#harfler').append(b)}
$('#izle').onclick=()=>{hepsiDur();izle()};$('#ornekler').onclick=()=>{if(kip=='ornek'){kacis++;Ses.dur();kip='izle';kur();isaret(0);soz('Bir harf seç ya da İzleʼye bas.')}else{const i=L.indexOf(h);ornekAc(hepsi?(D.surer?i:i+1):null)}};$('#hepsi').onclick=()=>{if(hepsi){hepsiDur();kacis++;dur();Ses.dur();kur();isaret(0);soz('Durdu: '+(L.indexOf(h)+1)+' / '+L.length+'.')}else hepsiIzle(yarim?L.indexOf(h):0)};$('#ses').onclick=()=>{if(tekrar&&kip!='bitti'&&kip!='ornek')basla();else cal()};$('#tekrar').onclick=()=>{tekrar=!tekrar;const b=$('#tekrar');b.setAttribute('aria-pressed',tekrar);simgeli(b,'tekrar','Sesi tekrarla: '+(tekrar?'açık':'kapalı'));if(!tekrar)dur();else if(D&&D.surer)basla()};const gizli=()=>{if(document.hidden){if(hepsi)$('#hepsi').click();if(kip=='ornek')$('#ornekler').click();dur();Ses.dur()}};document.addEventListener('visibilitychange',gizli);$('#yavas').onclick=e=>{yavas=!yavas;e.target.setAttribute('aria-pressed',yavas)};$('#yaz').onclick=()=>yazmaya('yaz');$('#ezber').onclick=()=>yazmaya('ezber');$('#hepsi').parentNode.hidden=L.length<2;$('#harfler').hidden=L.length<2;$('#ornekler').hidden=!V.ornek;hepsiYaz();
if(V.basla=='izle')sec(h,true);else{sec(h,false);if(V.basla=='yaz')yazmaya('yaz')}
const _={get h(){return h},set h(x){h=x},get kip(){return kip},get hepsi(){return hepsi},get D(){return D},get kacis(){return kacis},set kacis(x){kacis=x},get cal(){return cal},set cal(x){cal=x},H,L,sec,secili,yazmaya,kur,izle,dur,ornekAc,ornekKapat};
return{_,sec,kapat(){kacis++;dongu++;hepsiDur();cancelAnimationFrame(raf);Ses.dur();document.removeEventListener('visibilitychange',gizli);kok.textContent='';kok.classList.remove('hy')}}}
