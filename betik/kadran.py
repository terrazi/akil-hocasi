# Kullanıcının duvar saati resimlerinden (1f55c ve 1f552) akrep ve yelkovanı silip boş kadran üretir → foto/saat-kadran.webp
import numpy as np, cv2
from PIL import Image
D='/home/claude/dil/gorsel/kaynak/art/foto/'
def al(a):
    i=Image.open(D+a+'.webp').convert('RGBA'); m=i.split()[3].point(lambda v:255 if v>128 else 0); return np.array(i.crop(m.getbbox()).resize((384,384),Image.LANCZOS)).astype(np.uint8)
A=al('1f55c'); B=al('1f552'); M=np.zeros((384,384),np.uint8); c=(192,192)
cv2.line(M,(192,192),(192,345),255,22); cv2.line(M,(192,192),(272,112),255,22); M=cv2.GaussianBlur(M,(0,0),1.6)[...,None]/255.
R=A*(1-M)+B*M; R=R.astype(np.uint8)
O=np.zeros((384,384),np.uint8); cv2.circle(O,c,40,255,-1); Z=cv2.inpaint(R[...,:3].copy(),O,5,cv2.INPAINT_TELEA); Z=np.where(cv2.dilate(O,None)[...,None]>0,cv2.GaussianBlur(Z,(0,0),5),Z); R[...,:3]=Z
Image.fromarray(R).save(D+'saat-kadran.webp',quality=92)
i=Image.new('RGB',(800,400),'white'); q=Image.fromarray(R); i.paste(q,(8,8),q); i.save('/tmp/kar/kadran.png')
