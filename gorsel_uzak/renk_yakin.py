# T22 (renk sayfası 1024 px) kareleri: toplar öbür renk topları gibi yakın kesilir, 420 px'e büyütülür. foto_kes2.py T22 çalışınca yeniden çalıştırılır.
import cv2
D='/home/claude/dil/gorsel/kaynak/art/foto/g-t-'
for a,o in(('mor',.56),('pembe',.56),('gri',.56),('altin-rengi',.56),('acik-mavi',.56),('cember',.86),('renkli',1),('kare',1),('cizgi',1)):
    im=cv2.imread(D+a+'.webp'); h,w=im.shape[:2]
    if w>=420: continue
    k=int(min(h,w)*o); x0,y0=(w-k)//2,(h-k)//2; cv2.imwrite(D+a+'.webp',cv2.resize(im[y0:y0+k,x0:x0+k],(420,420),interpolation=cv2.INTER_LANCZOS4),[cv2.IMWRITE_WEBP_QUALITY,90])
