# Kullanıcının Gemini simge sayfalarından (gorsel/yeni/Sxx) program simgeleri: tam daire, 256 px → gorsel/kaynak/art/simge/<ad>.webp
import cv2,numpy as np,os
D='/home/claude/dil/'; C=D+'gorsel/kaynak/art/simge/'; os.makedirs(C,exist_ok=True)
AD=dict(S01='oynat duraklat sirayla surekli sessiz bastan okuyan duzey anlatim',S02='geri ileri kapat ev dogru yanlis atla sil yeniden',S03='ipucu goster gizle resim yaz izliyaz ezberyaz yari sure',
S04='yildiz yildizbos ara ceviri ayar kisiekle ilerleme yedekal yedekyukle',S05='dersler alfabe oyunlar diyalog oku kesfet sozluk sinav tekrar',S06='duydiz cumlediz balon kelimeavi bulmaca eslestir hafiza yagmur bosluk',
S07='sesavcisi karma dogruyanlis sepet fark zit ben sayi saat',S08='sirala zincir parca gizli hizligoz dinleanla atasozu dikte tekerleme',S09='kilit kilitacik kisidegis kisisil duzenle takvim buyukyazi dokun surukle',
S10='yarisma mikrofon sandik bilgi uyari hakkinda indir gurcuce ingilizce',S11='konusma yanlisbul fiil duzensiz sozcukyaz kolay orta zor rekor')
import json
AD.update({s['k']:' '.join(w[0] for w in s['w']) for s in json.load(open(D+'gorsel/tarif/ek_sayfalar.json'))[0]['s']})
n=0
for k,a in AD.items():
    for i,ad in enumerate(a.split(),1):
        p=D+f'gorsel/yeni/{k}/{i}.webp'
        if not os.path.exists(p) or ad[0]=='-': continue   # '-': domuz, içki, kumar (kullanılmaz)
        q=cv2.imread(p,cv2.IMREAD_UNCHANGED); h,w=q.shape[:2]
        if abs(h/w-1)>.03: print('daire değil',k,i,ad,w,h)
        s=max(h,w); z=np.zeros((s,s,4),np.uint8); z[(s-h)//2:(s-h)//2+h,(s-w)//2:(s-w)//2+w]=q
        f=z.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(252,252),interpolation=cv2.INTER_AREA); al=f[...,3:]; f[...,:3]=np.where(al>0,f[...,:3]*255/np.maximum(al,1),0)
        o=np.zeros((256,256,4),np.uint8); o[2:254,2:254]=np.clip(f,0,255).astype(np.uint8); cv2.imwrite(C+ad+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,92]); n+=1
print(n,'simge')
