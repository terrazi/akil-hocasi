// Tarayıcıdan açılan deneme ve kurulum sayfası (http://kopek.local ya da robotun IP adresi)
#pragma once
#include <pgmspace.h>

static const char SAYFA[] PROGMEM = R"HTML(<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Köpek robot</title>
<style>
body{font-family:system-ui,sans-serif;margin:0;padding:12px;background:#f4f1ea;color:#222;max-width:720px;margin:auto}
h1{font-size:20px;margin:4px 0}h2{font-size:16px;margin:18px 0 6px;border-bottom:1px solid #ccc}
button{font-size:15px;padding:9px 12px;margin:3px;border:1px solid #888;border-radius:8px;background:#fff}
button:active{background:#ddd}.yon{display:grid;grid-template-columns:repeat(3,72px);gap:4px}
.yon button{height:60px;font-size:22px;margin:0;touch-action:none}
.dur{background:#c33;color:#fff;border-color:#900}
label{display:block;margin:6px 0}input[type=range]{width:100%}
input[type=number],input[type=text],input[type=password],select{font-size:15px;padding:5px;width:150px}
#durum{background:#fff;border-radius:8px;padding:8px;font-size:14px;line-height:1.5}
table{border-collapse:collapse;width:100%}td{padding:3px 4px;border-bottom:1px solid #ddd;font-size:14px}
.uyari{color:#b00}.kucuk{font-size:13px;color:#555}
</style></head><body>
<h1>Köpek robot <span id="ad"></span></h1>
<div id="durum">Bağlanıyor…</div>

<h2>Sürüş</h2>
<label>Hız: <span id="hizy">60</span>% <input id="hiz" type="range" min="20" max="100" value="60" oninput="hizy.textContent=value"></label>
<div class="yon">
<span></span><button data-s="1,1">▲</button><span></span>
<button data-s="-1,1">◀</button><button class="dur" onclick="ist('/api/dur?hepsi=1')">■</button><button data-s="1,-1">▶</button>
<span></span><button data-s="-1,-1">▼</button><span></span></div>
<p><button onclick="ist('/api/don?derece=-90')">90° sola dön</button><button onclick="ist('/api/don?derece=90')">90° sağa dön</button>
<button onclick="ist('/api/don?derece=360')">Tam tur</button></p>

<h2>Baş ve kollar</h2>
<label>Baş sağ-sol <input type="range" min="-80" max="80" value="0" oninput="ist('/api/servo?pan='+value)"></label>
<label>Baş yukarı-aşağı <input type="range" min="-30" max="45" value="0" oninput="ist('/api/servo?tilt='+value)"></label>
<label>Sol kol <input type="range" min="-60" max="110" value="0" oninput="ist('/api/servo?solkol='+value)"></label>
<label>Sağ kol <input type="range" min="-60" max="110" value="0" oninput="ist('/api/servo?sagkol='+value)"></label>

<h2>Hareketler</h2><div id="hareketler"></div>

<h2>Ses ve ışık</h2>
<div><button onclick="ist('/api/ses?tur=hav&adet=2')">Hav hav</button><button onclick="ist('/api/ses?tur=uluma')">Uluma</button>
<button onclick="ist('/api/ses?tur=mutlu&adet=2')">Sevinç</button><button onclick="ist('/api/ses?tur=inilti')">İnilti</button>
<button onclick="ist('/api/ses?tur=hirla')">Hırlama</button><button onclick="ist('/api/ses?tur=bip')">Bip</button></div>
<div><button onclick="ist('/api/isik?kip=kos&ms=4000')">Lambalar: koşu</button><button onclick="ist('/api/isik?kip=yanson&ms=4000')">Yanıp sön</button>
<button onclick="ist('/api/isik?kip=sabit&ms=4000')">Hepsi yansın</button><button onclick="ist('/api/isik?kip=konus&ms=4000')">Konuşuyor</button>
<button onclick="ist('/api/isik?kip=dinle&ms=4000')">Dinliyor</button><button onclick="ist('/api/isik?kip=otomatik')">Otomatik</button></div>
<p class="kucuk">Kırmızı: robot açık · yeşil: telefon bağlı · sarı: konuşurken yanıp söner, dinlerken sürekli yanar.</p>
<div><button onclick="ist('/api/mik?ac=1')">Mikrofonları aç</button><button onclick="ist('/api/mik?ac=0')">Kapat</button>
<span class="kucuk">Sol kulak <meter id="ms" max="255"></meter> Sağ kulak <meter id="mg" max="255"></meter></span></div>

<h2>Wi-Fi</h2>
<div id="wifi" class="kucuk"></div>
<p><select id="sira"><option value="0">1. ağ (ev)</option><option value="1">2. ağ (telefon erişim noktası)</option><option value="2">3. ağ</option></select>
<button onclick="tara()">Ağları tara</button> <select id="bulunan" onchange="ssid.value=value"></select></p>
<p><input id="ssid" type="text" placeholder="Ağ adı"> <input id="sifre" type="password" placeholder="Şifre">
<button onclick="agKaydet()">Kaydet ve bağlan</button><button onclick="ist('/api/wifi?sil=1&sira='+sira.value).then(wifi)">Bu ağı sil</button></p>

<h2>Ayarlar</h2>
<p class="kucuk">Değer değişince hemen uygulanır ve kaydedilir.</p>
<table id="ayarlar"></table>
<p><button onclick="if(confirm('Bütün ayarlar ilk haline dönsün mü?'))ist('/api/ayar?sifirla=1').then(ayarlar)">Ayarları sıfırla</button>
<button onclick="ist('/api/kapan')">Uyut (kapatmadan önce)</button>
<button onclick="if(confirm('Yeniden başlatılsın mı?'))ist('/api/yeniden')">Yeniden başlat</button>
<a href="/guncelle"><button>Yazılım yükle</button></a></p>

<script>
const $=id=>document.getElementById(id);
async function ist(u){try{const r=await fetch(u);return await r.json()}catch(e){return{tamam:false,hata:'bağlantı yok'}}}
let zaman=null;
document.querySelectorAll('[data-s]').forEach(b=>{
 const s=b.dataset.s.split(',').map(Number);
 const git=()=>ist('/api/sur?sol='+s[0]*hiz.value+'&sag='+s[1]*hiz.value+'&ms=500');
 const bas=e=>{e.preventDefault();git();clearInterval(zaman);zaman=setInterval(git,250)};
 const birak=()=>{clearInterval(zaman);ist('/api/dur')};
 b.addEventListener('pointerdown',bas);b.addEventListener('pointerup',birak);b.addEventListener('pointerleave',()=>{if(zaman){birak();zaman=null}});
});
async function durum(){
 const d=await ist('/api/durum');
 if(!d.tamam){$('durum').innerHTML='<span class="uyari">Robota ulaşılamıyor</span>';return}
 $('ad').textContent='— '+d.ad;$('ms').value=d.mik.sol;$('mg').value=d.mik.sag;
 const s=d.sistem||{},a=d.ag||{};
 let m='Sürüm '+d.surum+' · '+Math.round(d.calisma/1000)+' sn açık · ağ: '+(a.durum=='bagli'?a.ssid+' ('+a.ip+', '+a.rssi+' dBm)':a.durum)+
  (a.apAcik?' · kendi ağı: '+a.apAd:'')+'<br>Tekerlekler '+d.motor.sol+' / '+d.motor.sag+' · baş '+d.servo.pan+'° / '+d.servo.tilt+
  '° · kollar '+d.servo.solKol+'° / '+d.servo.sagKol+'°'+(d.hareket?' · hareket: '+d.hareket:'')+(d.uyku?' · uykuda':'')+
  '<br>Göz kartı: '+(d.goz.ip||'bulunamadı')+' · boş bellek '+Math.round((s.bellek||0)/1024)+' KB · son açılış: '+s.sifirlama;
 const o=d.olcer||{},pil=(v,y)=>v>=0?(v/1000).toFixed(1)+' V (%'+y+')':'ölçer yok';
 m+='<br>Ölçerler: ön mesafe '+(o.mesafe>=0?(o.mesafe>=2000?'açık':Math.round(o.mesafe/10)+' cm'):(s.mesafeOlcer?'kapalı':'ölçer yok'))+
  ' · köşeler '+(o.sol?'SOL dolu':'sol açık')+' / '+(o.sag?'SAĞ dolu':'sağ açık')+' · pil E '+pil(o.pilE,o.pilEYuzde)+' · pil M '+pil(o.pilM,o.pilMYuzde);
 if(o.engel)m+='<br><span class="uyari">'+({on:'Önde engel var',sol:'Sol ön köşede engel var',sag:'Sağ ön köşede engel var',pil:'Pil bitmek üzere'}[o.engel]||o.engel)+': ileri gidilmiyor.</span>';
 if(s.servoKarti===false)m+='<br><span class="uyari">Servo kartı (PCA9685) bulunamadı: SDA 21, SCL 22 ve 3V3 kablolarına bakın.</span>';
 if(s.mikrofon===false)m+='<br><span class="uyari">Mikrofonlar başlatılamadı.</span>';
 if(s.cokme>0)m+='<br><span class="uyari">Beklenmeyen yeniden başlama sayısı: '+s.cokme+'</span>';
 $('durum').innerHTML=m;
}
async function hareketler(){
 const d=await ist('/api/hareket?liste=1');if(!d.tamam)return;
 $('hareketler').innerHTML=d.hareketler.map(h=>'<button onclick="ist(\'/api/hareket?ad='+h.ad+'\')">'+h.baslik+'</button>').join('');
}
async function ayarlar(){
 const d=await ist('/api/ayar?liste=1');if(!d.tamam)return;
 const g={hareket:'Hareket',servo:'Baş ve kollar',ses:'Ses',isik:'Işık',ag:'Ağ',olcer:'Engel, mesafe ve pil ölçerler'};let son='',h='';
 h+='<tr><td>Robotun adı</td><td><input type="text" value="'+d.ad+'" onchange="ayar(\'ad\',value)"></td></tr>';
 h+='<tr><td>Kendi ağının şifresi</td><td><input type="text" value="'+d['ap.sifre']+'" onchange="ayar(\'ap.sifre\',value)"></td></tr>';
 for(const a of d.ayarlar){
  if(a.g!=son){son=a.g;h+='<tr><td colspan="2"><b>'+(g[a.g]||a.g)+'</b></td></tr>'}
  h+='<tr><td>'+a.b+'</td><td>'+(a.mn==0&&a.mx==1?'<input type="checkbox" '+(a.d?'checked':'')+' onchange="ayar(\''+a.a+'\',checked?1:0)">':
   '<input type="number" min="'+a.mn+'" max="'+a.mx+'" value="'+a.d+'" onchange="ayar(\''+a.a+'\',value)"> <span class="kucuk">'+a.mn+'…'+a.mx+'</span>')+'</td></tr>';
 }
 $('ayarlar').innerHTML=h;
}
async function ayar(a,v){const d=await ist('/api/ayar?'+encodeURIComponent(a)+'='+encodeURIComponent(v));if(!d.tamam){alert(d.hata);ayarlar()}}
async function wifi(){
 const d=await ist('/api/wifi');if(!d.tamam)return;
 $('wifi').textContent='Kayıtlı ağlar: '+d.kayitli.map((s,i)=>(i+1)+'. '+(s||'boş')).join(' · ');
}
async function tara(){
 $('bulunan').innerHTML='<option>Taranıyor…</option>';
 const d=await ist('/api/wifi?tara=1');
 $('bulunan').innerHTML='<option value="">Ağ seçin</option>'+(d.aglar||[]).map(a=>'<option value="'+a.ssid.replace(/"/g,'&quot;')+'">'+a.ssid+' ('+a.rssi+' dBm)</option>').join('');
}
async function agKaydet(){
 const d=await ist('/api/wifi?sira='+sira.value+'&ssid='+encodeURIComponent(ssid.value)+'&sifre='+encodeURIComponent(sifre.value));
 alert(d.tamam?'Kaydedildi. Robot birkaç saniye içinde bu ağa bağlanmayı deneyecek; bağlanınca adresi değişir (kopek.local).':d.hata);wifi();
}
hareketler();ayarlar();wifi();durum();setInterval(durum,1000);
</script></body></html>
)HTML";
