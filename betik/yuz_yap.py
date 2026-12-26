# Kullanıcının profil yüzü sayfaları (gorsel/yeni/V01…): tam daire, 360 px → gorsel/kaynak/art/foto/yuz-NN.webp
import cv2,numpy as np,os,json
D='/home/claude/dil/'; n=0
for s in next(b for b in json.load(open(D+'gorsel/tarif/ek_sayfalar.json')) if b['kod']=='V')['s']:
    for i,(ad,_) in enumerate(s['w'],1):
        p=D+f'gorsel/yeni/{s["k"]}/{i}.webp'
        if not os.path.exists(p) or ad[0]=='-': continue
        q=cv2.imread(p,cv2.IMREAD_UNCHANGED); h,w=q.shape[:2]; print('daire değil',s['k'],i,w,h) if abs(h/w-1)>.03 else None
        m=max(h,w); z=np.zeros((m,m,4),np.uint8); z[(m-h)//2:(m-h)//2+h,(m-w)//2:(m-w)//2+w]=q
        f=z.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(360,360),interpolation=cv2.INTER_AREA); a=f[...,3:]; f[...,:3]=np.where(a>0,f[...,:3]*255/np.maximum(a,1),0)
        cv2.imwrite(D+f'gorsel/kaynak/art/foto/{ad}.webp',np.clip(f,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); n+=1
print(n,'yüz')
