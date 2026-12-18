# Adam Asmaca şeridi: kullanıcının verdiği 2 x 5 görselden 10 kareyi keser, arka planı şeffaflaştırır
# (mavi gökyüzü atılır, mavi direk korunur) ve art/asmaca_serit.webp olarak tek şerit hâline getirir.
from PIL import Image
import numpy as np, json, os
K = '/home/claude/ders/art/kaynak/asmaca.jpg'
im = Image.open(K).convert('RGB')
W, H = im.size; sut, sat = 5, 2
gw, gh = W // sut, H // sat
kare = []
for r in range(sat):
    for c in range(sut):
        kare.append(im.crop((c * gw, r * gh, (c + 1) * gw, (r + 1) * gh)))
print('kare', len(kare), 'ölçü', kare[0].size)
kare[0].save('/tmp/asmaca_k0.png'); kare[9].save('/tmp/asmaca_k9.png')
# renk incelemesi: köşelerdeki arka plan rengi
a = np.asarray(kare[0]).astype(int)
print('sol üst', a[5, 5], '| orta üst', a[5, gw // 2], '| alt orta', a[gh - 6, gw // 2], '| direk', a[gh // 2, int(gw * .13)])

# şerit: 10 kare yan yana, yüksekliği 340 px'e ölçeklenir
YUK = 340
o = YUK / gh
kw, kh = int(round(gw * o)), YUK
serit = Image.new('RGB', (kw * 10, kh), (255, 255, 255))
for i, k in enumerate(kare):
    serit.paste(k.resize((kw, kh), Image.LANCZOS), (i * kw, 0))
serit.save('/home/claude/ders/art/asmaca_serit.webp', 'WEBP', quality=86, method=6)
print('şerit', serit.size, os.path.getsize('/home/claude/ders/art/asmaca_serit.webp') // 1024, 'KB', '| kare', kw, 'x', kh)
serit.resize((kw * 10 // 2, kh // 2)).save('/tmp/asmaca_serit_bak.png')
