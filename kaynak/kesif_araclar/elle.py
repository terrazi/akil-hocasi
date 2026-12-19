# -*- coding: utf-8 -*-
# Elle çizilmiş dış hatlar: 1248x832 görünüm koordinatları -> yüzde. Kullanım: elle.py <oda> <resim> <tanim.py>
import sys, json, math, importlib.util
from PIL import Image, ImageDraw, ImageFont
oda, resim, tanim = sys.argv[1], sys.argv[2], sys.argv[3]
spec = importlib.util.spec_from_file_location('t', tanim); t = importlib.util.module_from_spec(spec); spec.loader.exec_module(t)
W, H = t.W, t.H
def yuzde(pl): return [[round(x * 100.0 / W, 2), round(y * 100.0 / H, 2)] for x, y in pl]
out = {}
for w, pls in t.HAT.items():
    if pls and not isinstance(pls[0][0], (list, tuple)): pls = [pls]
    ps = [yuzde(p) for p in pls]
    xs = [q[0] for p in ps for q in p]; ys = [q[1] for p in ps for q in p]
    out[w] = {'k': [min(xs), min(ys), max(xs), max(ys)], 'p': ps[0] if len(ps) == 1 else ps}
base = '/home/claude/mekan_test/'
json.dump(out, open(base + oda + '_hat.json', 'w'))
json.dump({w: o['k'] for w, o in out.items()}, open(base + oda + '.json', 'w'))
im = Image.open(resim).convert('RGB').resize((W, H))
d = ImageDraw.Draw(im, 'RGBA'); f = ImageFont.load_default()
for i, (w, o) in enumerate(out.items()):
    c = tuple(int(v * 255) for v in __import__('colorsys').hls_to_rgb(((i * 137.508) % 360) / 360, .4, .8))
    pls = o['p'] if isinstance(o['p'][0][0], list) else [o['p']]
    for p in pls:
        pts = [(x * W / 100, y * H / 100) for x, y in p]
        d.polygon(pts, fill=c + (50,)); d.line(pts + [pts[0]], fill=c + (255,), width=3)
        d.text((max(x for x, y in pts) - 6, min(y for x, y in pts) - 4), str(i + 1), fill=(255, 255, 255, 255), font=f)
im.save(base + 'hat_' + oda + '.png'); print('yazıldı', len(out))
