# -*- coding: utf-8 -*-
import base64, json, os, sys, re
sys.path.insert(0, '/home/claude/ders')
# kelime bilgisi (tr + okunus) uygulamanin verisinden
import subprocess
import glob
_M = json.loads(subprocess.run(['node','-e','const fs=require("fs");const mv=fs.readFileSync("/home/claude/ders/src/ingmekan_veri.js","utf8");console.log(mv.match(/const IMK_MEKAN = (\\[[\\s\\S]*?\\]);/)[1])'],capture_output=True,text=True).stdout)
_ad = {m['id']:(m['tr'],m['en']) for m in _M}
_grup = {m['id']:m['g'] for m in _M}
_gsira = ['Ev','Okul','Şehir','Ulaşım','Doğa','Deniz','Hayvanlar','Spor','Sanat','Meslek','Kutlama','Mevsim','Uzay','Yiyecek','Giyim','Müzik','Masal','Sağlık']
_msira = {m['id']:i for i,m in enumerate(_M)}
_ad.update({'x-kisbahcesi':('Kış Bahçesi','Conservatory'),'x-temizlik':('Temizlik Odası','Utility Room'),'x-bebek':('Bebek Odası','Nursery'),'x-misafir':('Misafir Odası','Guest Room'),'x-utu':('Ütü Odası','Ironing Room'),'x-giris2':('Giriş (2)','Entrance'),'x-patio':('Taş Teras','Patio'),'x-veranda':('Veranda','Veranda')})
SIRA = ['ev-salon', 'ev-yatak', 'ev-mutfak', 'ev-banyo', 'ev-cocuk', 'ev-yemek', 'ev-calisma', 'ev-bahce', 'ev-balkon', 'ev-garaj', 'ev-giris', 'ev-camasir', 'ev-kiler', 'ev-catikat', 'ev-bodrum', 'ev-teras', 'ev-oyunodasi', 'ok-kutuphane', 'is-marangoz', 'ok-spor', 'ok-muzik', 'ok-resim', 'ev-sera', 'x-kisbahcesi', 'x-temizlik', 'x-bebek', 'x-misafir', 'x-utu', 'x-giris2', 'x-patio', 'x-veranda', 'ok-sinif', 'ok-kantin', 'ok-bahce', 'ok-lab', 'ok-bilgisayar', 'ok-revir', 'se-manav', 'se-market', 'se-park', 'se-sokak', 'ok-satranc', 'ok-sahne', 'ok-mudur', 'ok-anaokulu', 'ok-servis', 'ok-koridor', 'se-lokanta', 'se-kafe', 'se-firin', 'se-kasap', 'se-eczane', 'se-hastane', 'se-postane', 'se-banka', 'se-berber', 'se-kitapci', 'se-pazar', 'se-veteriner', 'se-kuafor', 'se-cicekci', 'se-kirtasiye', 'se-benzin', 'se-polis', 'se-itfaiye', 'se-avm', 'se-oyuncakci', 'ul-tren', 'ul-metro', 'ul-otobus', 'se-kutuphanesehir', 'se-stadyum', 'se-cami', 'se-meydan', 'se-koprubasi', 'se-garaj2', 'se-camasirhane', 'ul-havalimani', 'ul-ucak', 'ul-liman', 'ul-gemi', 'ul-vapur', 'ul-taksi', 'ul-araba', 'ul-bisiklet', 'ul-helikopter', 'se-tren', 'ul-ambulans', 'do-nehir', 'do-kutup', 'do-col', 'do-selale', 'do-gol', 'do-dag', 'do-orman', 'ul-kamyon', 'ul-balon', 'do-tarla', 'do-bostan', 'do-zeytinlik', 'do-yayla', 'do-cayir', 'do-piknik', 'do-kamp', 'do-bag', 'do-ciftlik', 'do-magara', 'dz-deniz-feneri', 'dz-kayalik', 'dz-mercan', 'dz-balikci', 'dz-ada', 'dz-denizalti', 'dz-plaj', 'do-bataklik', 'do-volkan', 'do-magara2', 'hv-akvaryum', 'hv-hayvanat', 'hv-at', 'hv-kedi', 'hv-kopekparki', 'hv-ari', 'hv-kus', 'hv-safari', 'hv-ahir', 'hv-kumes', 'hv-kelebek', 'hv-kuslar', 'sp-futbol', 'sp-basketbol', 'sp-havuz', 'sp-tenis', 'sp-buzpateni', 'sp-kayak', 'sp-atletizm', 'sp-bisikletyaris', 'sp-masa-tenisi', 'sp-voleybol', 'sp-jimnastik', 'sp-okculuk', 'sp-kayikhane', 'sa-muze', 'sa-tiyatro', 'sa-sinema', 'sa-konser', 'sa-galeri', 'sa-sirk', 'sa-lunapark', 'sa-kukla', 'sa-planetaryum', 'sa-heykel', 'is-insaat', 'is-fabrika', 'is-tamirci', 'is-terzi', 'ku-yilbasi', 'ku-bayram', 'ku-mezuniyet', 'ku-piknikgunu', 'ku-karne', 'mv-ilkbahar', 'mv-yaz', 'mv-sonbahar', 'mv-kis', 'mv-yagmur', 'do-ailepiknik', 'do-mangal', 'do-meyvebahcesi', 'is-asci', 'is-bahcivan', 'is-balikci', 'is-ciftci', 'is-cilingir', 'is-firinci', 'is-ofis', 'is-pilot', 'is-postaci', 'ku-dogumgunu', 'ma-define', 'ma-peri', 'ma-sihirli', 'ma-uzayussu', 'mv-ruzgar', 'mv-sisli', 'se-ailelokanta', 'se-bayrakmeydan', 'se-kasapdukkan', 'se-manavtezgah', 'se-supermarket', 'se-yemekhane', 'ul-otobusdurak', 'ul-peron', 'uz-ay', 'uz-rasathane', 'uz-uzay', 'vu-dis', 'vu-eczanetezgah', 'vu-hastanekoridor', 'vu-ilkyardim', 'vu-kanbagisi', 'vu-muayenehane', 'vu-optik', 'yi-baharatci', 'yi-baliktezgahi', 'yi-cay', 'yi-dondurma', 'yi-kahvalti', 'yi-kuruyemis', 'yi-pasta', 'yi-pizza', 'yi-sekerci']
for _x in ('x-kisbahcesi','x-temizlik','x-bebek','x-misafir','x-utu','x-giris2','x-patio','x-veranda'): _grup[_x]='Ev'; _msira[_x]=1000+SIRA.index(_x)
_yeni = json.load(open('/home/claude/mekan_test/araclar/yeni_mekan.json',encoding='utf-8'))
for _i,(_k,_v) in enumerate(_yeni.items()):
    _ad[_k]=(_v['tr'],_v['en']); _grup[_k]=_v['g']; _msira[_k]=3000+_i
_var = [m for m in SIRA if os.path.exists('/home/claude/mekan_test/%s_hat.json'%m)]
_var.sort(key=lambda m: (_gsira.index(_grup[m]), _msira[m]))   # grup sirasi, sonra uygulamadaki mekan sirasi
ODA = [(m,)+_ad[m] for m in _var]
kel = json.loads(subprocess.run(['node','-e','''
const fs=require("fs"); process.chdir("/home/claude/ders");
let kk=""; ["kelime_kart.js","kelime_kart2.js","kelime_kart3.js"].forEach(f=>{try{kk+=fs.readFileSync("src/"+f,"utf8")+"\\n"}catch(e){}});
eval(kk);
const ok={}; const s=fs.readFileSync("src/ingoyun.js","utf8"); const m=s.match(/const IO_KELIME = \\[([\\s\\S]*?)\\n\\];/);
if(m) [...m[1].matchAll(/\\[\x27([^\x27]+)\x27, \x27[^\x27]+\x27, \x27([^\x27]+)\x27, \x27([^\x27]+)\x27\\]/g)].forEach(x=>ok[x[1]]=[x[2],x[3]]);
fs.readdirSync("src/icerik").filter(f=>/^i[34]_/.test(f)).forEach(f=>{const t=fs.readFileSync("src/icerik/"+f,"utf8");
  [...t.matchAll(/\\[\x27([a-z][a-z \x27\\-]{1,24})\x27,\\s*\x27([^\x27]{1,28})\x27,\\s*\x27([^\x27]{1,28})\x27\\]/g)].forEach(x=>{ if(!ok[x[1]]) ok[x[1]]=[x[2],x[3]]; });});
const out={}; Object.keys(ok).forEach(w=>out[w]={tr:ok[w][0],ok:ok[w][1]});
const mv=fs.readFileSync("src/ingmekan_veri.js","utf8");
const MM=JSON.parse(mv.match(/const IMK_MEKAN = (\[[\s\S]*?\]);/)[1]);
MM.forEach(m=>m.n.forEach(w=>{ if(!out[w]) out[w]={tr:kkTr(w)||"",ok:""}; else if(!out[w].tr) out[w].tr=kkTr(w)||""; }));
console.log(JSON.stringify(out));
'''], capture_output=True, text=True).stdout)
EK = {'sofa':('kanepe','soufa'), 'radio':('radyo','reydio'), 'blanket':('battaniye','blenkıt'),
      'slipper':('terlik','slipır'), 'wardrobe':('gardırop','vordroub'), 'window':('pencere','vindou'), 'chair':('sandalye','çer'),
      'kettle':('su ısıtıcısı','ketıl'), 'pan':('tava','pen'), 'bowl':('kâse','boul'), 'microwave':('mikrodalga fırın','maykrıveyv'),
      'sink':('evye','sink'), 'pot':('tencere','pot'), 'bread':('ekmek','bred'), 'knife':('bıçak','nayf'),
      'fridge':('buzdolabı','fric'), 'oven':('fırın','avın'),
      'bin':('çöp kutusu','bin'), 'broom':('süpürge','brum'), 'cabinet':('dolap','kebinıt'), 'column':('direk','kolım'),
      'dustpan':('faraş','dastpen'), 'fence':('korkuluk','fens'), 'hanger':('askı','henger'), 'hanging':('asılı saksı','henging'),
      'jug':('sürahi','cag'), 'lantern':('fener','lentırn'), 'mobile':('döner oyuncak','moubayl'), 'mop':('yer bezi','mop'),
      'rack':('kurutma askısı','rek'), 'railing':('korkuluk','reyling'), 'sponge':('sünger','sponc'), 'spray':('sprey şişe','spreyy'),
      'vacuum':('elektrikli süpürge','vekyum'), 'machine':('çamaşır makinesi','mışin'), 'note':('nota','nout'), 'mat':('paspas','met'),
      'block':('blok','blok'), 'gate':('kapı','geyt'),
      'scale':('terazi','skeyl'), 'paint':('boya','peynt'), 'keyboard':('klavye','kibord'), 'screen':('ekran','skrin'),
      'headphones':('kulaklık','hedfonz'), 'cable':('kablo','keybıl'), 'mouse':('fare','maus'), 'whistle':('düdük','visıl'),
      'apron':('önlük','eypırn'), 'bandage':('sargı bezi','bendic'), 'bell':('zil','bel'), 'color':('renk','kalır')}
# genel sozluk: Keşif turunda eklenen kelimeler (araclar/ekle.py yazar)
try:
    for _w,_v in json.load(open('/home/claude/mekan_test/ek_kelime.json', encoding='utf-8')).items():
        kel[_w] = {'tr': _v[0], 'ok': _v[1]}
except FileNotFoundError: pass
# okunusu eksik kalan eski kelimeler (Turkce okunus, A1)
OKU = {'shower':'şauır','soap':'soup','comb':'koum','bear':'ber','pillow':'pilou','box':'boks','paper':'peypır','printer':'printır',
       'bee':'bi','bucket':'bakıt','hose':'houz','tire':'tayır','wheel':'wiil','shoe':'şu','iron':'ayırn','oil':'oyl',
       'newspaper':'nuzpeypır','magazine':'megızin','saw':'so','flute':'flut','violin':'vayolin','trumpet':'trampıt',
       'basket':'baskıt','radiator':'reydieytır','ceiling':'siling','tap':'tep'}
ROOM_EK = {('ok-spor','net'):('file','net'), ('x-kisbahcesi','watering can'):('sulama kabı','votırıng ken'), ('x-patio','watering can'):('sulama kabı','votırıng ken'), ('ev-garaj','opener'):('garaj kapısı açıcısı','ouvınır'), ('x-patio','fence'):('korkuluk','reyling')}
# oda bazli yeni Turkce karsiliklar (araclar/ek/<oda>.py icindeki KEL)
ROOM_KEL = {}
for _f in glob.glob('/home/claude/mekan_test/araclar/ek/*.py'):
    _ns = {}
    try: exec(open(_f, encoding='utf-8').read(), _ns)
    except Exception as e: print('ek hata', _f, e); continue
    ROOM_KEL[os.path.basename(_f)[:-3]] = _ns.get('KEL', {})
json.dump({k:{w:list(v) for w,v in d.items()} for k,d in ROOM_KEL.items()}, open('/home/claude/mekan_test/ek_kelime_oda.json','w'), ensure_ascii=False, indent=0)
odalar = []
for mid, tr, en in ODA:
    alan = json.load(open(f'/home/claude/mekan_test/{mid}.json'))
    try: hatlar = json.load(open(f'/home/claude/mekan_test/{mid}_hat.json'))
    except FileNotFoundError: hatlar = {}
    img = base64.b64encode(open(f'/home/claude/mekan_test/{mid}.webp','rb').read()).decode()
    nes = {}
    for w in alan:
        t = kel.get(w, {}); a, b = t.get('tr',''), t.get('ok','')
        if w in EK:
            a = EK[w][0]
            if not b: b = EK[w][1]
        if not b: b = OKU.get(w,'')
        if w in ROOM_KEL.get(mid,{}):
            a, b = ROOM_KEL[mid][w]
        if (mid,w) in ROOM_EK: a, b = ROOM_EK[(mid,w)]
        nes[w] = {'a': alan[w], 'tr': a or w, 'ok': b}
        pl = (hatlar.get(w) or {}).get('p')
        if pl: nes[w]['p'] = pl
    odalar.append({'id': mid, 'tr': tr, 'en': en, 'g': _grup[mid], 'img': img, 'n': nes})

json.dump([{k:v for k,v in o.items() if k!='img'} for o in odalar], open('/home/claude/mekan_test/uygulama_oda.json','w',encoding='utf-8'), ensure_ascii=False)
html = open('/home/claude/mekan_test/kesif_sablon.html', encoding='utf-8').read()
open('/home/claude/mekan_test/kesif_ornek.html','w',encoding='utf-8').write(html.replace('__VERI__', json.dumps(odalar, ensure_ascii=False)))
print('yazıldı: %.0f KB' % (os.path.getsize('/home/claude/mekan_test/kesif_ornek.html')/1024))
