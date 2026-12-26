# Gelen ızgara sayfalarını eskilerle karşılaştırır; aynı olanı kullanmaz (kullanıcı 26.12 13:25: "Aynıları gelmişse kullanma").
#   python3 gelen_ayikla.py <dosya>… → her dosya için: AYNI <kod> ya da YENİ
import sys,glob,os,numpy as np
from PIL import Image
D='/home/claude/dil/gorsel/gelen/'
def iz(f): i=Image.open(f).convert('RGBA'); z=Image.new('RGBA',i.size,(255,255,255,255)); z.alpha_composite(i); return np.asarray(z.convert('RGB').resize((96,96),Image.BOX),int)
K={os.path.basename(f)[:-4]:iz(f) for f in sorted(glob.glob(D+'*.png'))}; G={}
for f in sys.argv[1:]:
    x=iz(f); H={**K,**G}; b=min(H,key=lambda k:np.abs(H[k]-x).mean()) if H else None; m=np.abs(H[b]-x).mean() if b else 99
    print(os.path.basename(f),'AYNI '+b if m<1.5 else 'YENİ',f'(en yakın {b}, fark {m:.2f})')
    if m>=1.5: G['gelen:'+os.path.basename(f)]=x
