# Sahne görüntülerinden toplu bakış sayfası: python3 tools_sayfa.py <çıktı> <kimlik> [kimlik...]  (önce tools_tum.py <önek> --goruntu)
import sys, glob, re
from PIL import Image, ImageDraw
o = '/home/claude/ders/shots/'; cikti = sys.argv[1]; kimlikler = sys.argv[2:]; W, H, SUT = 400, 225, 4; kareler = []
for k in kimlikler:
    l = sorted(glob.glob(o + f's_{k}_[0-9]*.png'), key=lambda p: int(re.search(r'_(\d+)\.png$', p).group(1)))
    for p in l: kareler.append((k + ' · ' + re.search(r'_(\d+)\.png$', p).group(1), p))
    if glob.glob(o + f's_{k}_dene.png'): kareler.append((k + ' · etkinlik', o + f's_{k}_dene.png'))
sat = (len(kareler) + SUT - 1) // SUT; s = Image.new('RGB', (SUT * (W + 6), sat * (H + 6)), (60, 70, 100)); d = ImageDraw.Draw(s)
for i, (ad, p) in enumerate(kareler):
    im = Image.open(p).convert('RGB'); im.thumbnail((W, H), Image.LANCZOS); x, y = (i % SUT) * (W + 6), (i // SUT) * (H + 6); s.paste(im, (x, y)); d.rectangle([x, y, x + 8 * len(ad) + 6, y + 14], fill=(0, 0, 0)); d.text((x + 3, y + 1), ad, fill=(255, 255, 255))
s.save(o + cikti); print(cikti, s.size, len(kareler))
