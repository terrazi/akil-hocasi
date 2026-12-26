#!/usr/bin/env python3
"""GitHub'da çalışır: buyuk.txt (ad|adres) → cikti/buyuk/<ad>.jpg; uzun kenar en çok 1280 piksel, sRGB. Yalnız açık veri depoları (Megalith, PD12M, Open Images)."""
import os,io,urllib.request,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps,ImageCms
Image.MAX_IMAGE_PIXELS=300_000_000; B=os.path.dirname(os.path.abspath(__file__))+'/'; O='cikti/buyuk/'; os.makedirs(O,exist_ok=True)
def is_(l):
    ad,u=l.strip().split('|')
    for d in range(4):
        try:
            v=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'DilProgrami/1.0 (kisisel egitim programi)'}),timeout=60).read()
            im=Image.open(io.BytesIO(v)); p=im.info.get('icc_profile'); im=ImageOps.exif_transpose(im)
            if p and im.mode in('RGB','CMYK','L'):
                try: im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(p)),ImageCms.createProfile('sRGB'),outputMode='RGB')
                except Exception: pass
            im=im.convert('RGB'); im.thumbnail((1280,1280),Image.LANCZOS); im.save(O+ad+'.jpg',quality=90); return 1
        except Exception as e: h=e; time.sleep(2*d+1)
    print('alınamadı',ad,str(h)[:90],flush=True); return 0
with ThreadPoolExecutor(8) as H: print('BİTTİ',sum(H.map(is_,[l for l in open(B+'buyuk.txt',encoding='utf8') if '|' in l])))
