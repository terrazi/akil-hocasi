# Açık lisanslı arşivlerden seçilen fotoğrafları programa alır → gorsel/kaynak/art/foto/g-<ad>.webp + kaynak kaydı gorsel/kaynak/acik_kaynak.json
import json,os,re,sys
from PIL import Image,ImageOps
T='/home/claude/oi/tux/usr/share/tuxpaint/stamps/'; A='/home/claude/gcompris/gcompris-words/words/'; F='/home/claude/arjunkshah12345-hash/flash-montage-library/'
D='/home/claude/dil/'; L=[json.loads(s) for s in open(F+'assets/library/manifest.jsonl')]
S='''kiraz|T Cherry_Stella|en:cherry ka:ბალი
zencefil|T ginger|en:ginger ka:ჯანჯაფილი
tarlakusu|T lark|en:lark
karatavuk|T blackbird|en:blackbird
nergis|T daffodil|en:daffodil
viyolonsel|T cello|en:cello
tekerlek|T wheel_tractor|en:wheel ka:ბორბალი
guve|T xanthia|en:moth
yabanarisi|T hornet|en:wasp
sumuklubocek|T Brown_slug|en:slug
yabantavsani|A animals/hare.jpg|en:hare
akrep|A animals/scorpian.jpg|en:scorpion ka:მორიელი
calikusu|A birds/bird4.jpg|en:wren
isitici|A householdGoods/heater2.jpg|en:heater
erik|A fruits/plum.jpg|en:plum
kabak|A vegetables/zucchini.jpg|en:zucchini ka:ყაბაყი
vadi|A nature/nature1.jpg|en:valley ka:ხეობა
fosil|F ammonite fossil|en:fossil
kustuyu|F Whooping Crane feather|en:feather
devedikeni|F Thistle Flower|en:thistle
duman|F Smoke black background|en:smoke ka:კვამლი
motor|F Wright XR-2120|en:engine en:motor ka:ძრავა
buzul|F Western Tributary|ka:მყინვარი
kumtepesi|F Elk on Great Sand|ka:დიუნა
krater|F Kilauea Lava Lake|ka:კრატერი
zirh|F Field Armor|en:armour ka:აბჯარი
billur|F Large quartz crystal|ka:ბროლი
sarmal|F nautilus shell slice|en:spiral
ufuk|F Ocean Wave|en:horizon ka:ჰორიზონტი
mermer|F Marble Texture|en:marble ka:მარმარილო
amfora|F Black-Figure Neck-Amphora|en:urn
jupiter|T 5_jupiter|en:Jupiter ka:იუპიტერი'''
import glob
TT=[y for y in glob.glob(T+'**/*.png',recursive=True)]
def bul(a):
    t,ad=a.split(' ',1)
    if t=='A': return A+ad,dict(kaynak='Art4Apps (GCompris)',lisans='CC BY-SA 3.0',eser=ad)
    if t=='T': y=max([y for y in TT if y.endswith('/'+ad+'.png')],key=os.path.getsize); return y,dict(kaynak='Tux Paint Stamps',lisans='GPL-2+/kamu malı',eser=y[len(T):])
    x=[x for x in L if ad.lower() in x['title'].lower() and x['category'] not in('procedural','drawings-archive')][0]; return F+x['file'],dict(kaynak=x['page'],lisans=x['license'],eser=re.sub('<[^>]+>','',x['title']),kisi=x['creator'])
K={};B=[]
for s in S.split('\n'):
    ad,k,w=s.split('|'); y,b=bul(k); im=ImageOps.exif_transpose(Image.open(y))
    im=im.convert('RGBA' if im.mode in('RGBA','LA','P') and k[0]=='T' else 'RGB')
    if im.mode=='RGBA': im=im.crop(im.getbbox())
    else:
        n=min(im.size); x=(im.width-n)//2; u=0 if ad=='zirh' else (im.height-n)//2
        if max(im.size)/n<1.7: im=im.crop((x,u,x+n,u+n)) if ad not in('akrep','tarlakusu') else im
        else: im=im.crop((x,u,x+n,u+n))
    b['en']=im.size; im.thumbnail((620,620),Image.LANCZOS); im.save(D+f'gorsel/kaynak/art/foto/g-{ad}.webp',quality=90) if '-y' in sys.argv else im.save(f'/tmp/kar/secim/{ad}.webp',quality=90); K['g-'+ad]=b; B+=[f'{q}=foto/g-{ad}' for q in w.split()]
json.dump(K,open(D+'gorsel/kaynak/acik_kaynak.json','w'),ensure_ascii=False,indent=0); open('/tmp/kar/bag.txt','w').write('\n'.join(B)); print(len(K),{a:b['en'] for a,b in K.items()})
