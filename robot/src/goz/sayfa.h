// Göz kartının tarayıcıdan açılan deneme sayfası (http://kopek-goz.local ya da kartın IP adresi)
#pragma once
#include <pgmspace.h>

static const char GOZ_SAYFA[] PROGMEM = R"HTML(<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Köpek robot — göz</title>
<style>
body{font-family:system-ui,sans-serif;margin:0;padding:12px;background:#f4f1ea;color:#222;max-width:720px;margin:auto}
h1{font-size:20px;margin:4px 0}h2{font-size:16px;margin:18px 0 6px;border-bottom:1px solid #ccc}
button{font-size:15px;padding:9px 12px;margin:3px;border:1px solid #888;border-radius:8px;background:#fff}
img{width:100%;background:#000;border-radius:8px;min-height:120px}
input[type=range]{width:100%}input[type=number],input[type=text],input[type=password],select{font-size:15px;padding:5px;width:150px}
#durum{background:#fff;border-radius:8px;padding:8px;font-size:14px;line-height:1.5}
table{border-collapse:collapse;width:100%}td{padding:3px 4px;border-bottom:1px solid #ddd;font-size:14px}
.uyari{color:#b00}.kucuk{font-size:13px;color:#555}
</style></head><body>
<h1>Köpek robot — göz</h1>
<div id="durum">Bağlanıyor…</div>
<p><img id="goruntu" alt="Canlı görüntü"></p>
<p><button onclick="yayin(true)">Canlı görüntüyü aç</button><button onclick="yayin(false)">Kapat</button>
<a href="/foto" target="_blank"><button>Fotoğraf çek</button></a><a href="/foto?flas=1" target="_blank"><button>Flaşlı fotoğraf</button></a></p>
<p class="kucuk">Canlı görüntüyü aynı anda tek bir cihaz izleyebilir; telefon uygulaması izlerken burada açılmaz.</p>
<label>Flaş <input type="range" min="0" max="100" value="0" onchange="ist('/api/flas?duzey='+value)"></label>

<h2>Wi-Fi</h2>
<p class="kucuk">Göz kartı ağ bilgisini gövde kartından kendisi öğrenir; buraya elle yazmanız gerekmez.</p>
<div id="wifi" class="kucuk"></div>
<p><select id="sira"><option value="0">1. ağ</option><option value="1">2. ağ</option><option value="2">3. ağ</option></select>
<input id="ssid" type="text" placeholder="Ağ adı"> <input id="sifre" type="password" placeholder="Şifre">
<button onclick="agKaydet()">Kaydet ve bağlan</button><button onclick="ist('/api/wifi?sil=1&sira='+sira.value).then(wifi)">Bu ağı sil</button></p>

<h2>Kamera ayarları</h2>
<p class="kucuk">Değer değişince hemen uygulanır ve kaydedilir.</p>
<table id="ayarlar"></table>
<p><button onclick="if(confirm('Kamera ayarları ilk haline dönsün mü?'))ist('/api/ayar?sifirla=1').then(ayarlar)">Ayarları sıfırla</button>
<button onclick="if(confirm('Yeniden başlatılsın mı?'))ist('/api/yeniden')">Yeniden başlat</button>
<a href="/guncelle"><button>Yazılım yükle</button></a></p>

<script>
const $=id=>document.getElementById(id);
async function ist(u){try{const r=await fetch(u);return await r.json()}catch(e){return{tamam:false,hata:'bağlantı yok'}}}
function yayin(ac){$('goruntu').src=ac?'http://'+location.hostname+':81/stream':''}
async function durum(){
 const d=await ist('/api/durum');
 if(!d.tamam){$('durum').innerHTML='<span class="uyari">Göz kartına ulaşılamıyor</span>';return}
 const s=d.sistem||{},a=d.ag||{},k=d.kamera;
 let m='Sürüm '+d.surum+' · '+Math.round(d.calisma/1000)+' sn açık · ağ: '+a.durum+(a.ip?' ('+a.ssid+', '+a.ip+', '+a.rssi+' dBm)':'')+
  '<br>Görüntü '+k.en+'×'+k.boy+' · saniyede '+k.fps+' kare · son kare '+Math.round(k.kareBayt/1024)+' KB · izleyen '+k.izleyici+
  '<br>Gövde kartı: '+((d.govde||{}).ip||'bulunamadı')+' · boş bellek '+Math.round((s.bellek||0)/1024)+' KB · son açılış: '+s.sifirlama;
 if(s.kamera===false)m+='<br><span class="uyari">Kamera bulunamadı: şerit kabloyu çıkarıp yeniden takın.</span>';
 if(s.cokme>0)m+='<br><span class="uyari">Beklenmeyen yeniden başlama sayısı: '+s.cokme+'</span>';
 $('durum').innerHTML=m;
}
async function ayarlar(){
 const d=await ist('/api/ayar?liste=1');if(!d.tamam)return;
 const g={goruntu:'Görüntü',renk:'Renk',isik:'Işık ve pozlama',duzeltme:'Düzeltmeler',flas:'Flaş ve lamba'};let son='',h='';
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
async function agKaydet(){
 const d=await ist('/api/wifi?sira='+sira.value+'&ssid='+encodeURIComponent(ssid.value)+'&sifre='+encodeURIComponent(sifre.value));
 alert(d.tamam?'Kaydedildi. Kart birkaç saniye içinde bu ağa bağlanmayı deneyecek.':d.hata);wifi();
}
ayarlar();wifi();durum();setInterval(durum,2000);
</script></body></html>
)HTML";
