# -*- coding: utf-8 -*-
# Kullanım: ekle.py <oda> <ek.py>   ek.py: W,H=1500,1000; HAT={nesne: çokgen|[çokgenler]}; KEL={nesne:(tr,okunus)}
# Var olan <oda>_hat.json'a yeni nesneleri ekler (aynı ad varsa değiştirir), .json ve kontrol çizimini yeniler, KEL'i ek_kelime.json'a işler.
import sys, json, importlib.util, colorsys
from PIL import Image, ImageDraw, ImageFont
base = '/home/claude/mekan_test/'
oda, ek = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location('t', ek); t = importlib.util.module_from_spec(spec); spec.loader.exec_module(t)
W, H = t.W, t.H
def yuzde(pl): return [[round(x * 100.0 / W, 2), round(y * 100.0 / H, 2)] for x, y in pl]
out = json.load(open(base + oda + '_hat.json'))
yeni = 0
for w, pls in t.HAT.items():
    if pls and not isinstance(pls[0][0], (list, tuple)): pls = [pls]
    ps = [yuzde(p) for p in pls]
    xs = [q[0] for p in ps for q in p]; ys = [q[1] for p in ps for q in p]
    if w not in out: yeni += 1
    out[w] = {'k': [min(xs), min(ys), max(xs), max(ys)], 'p': ps[0] if len(ps) == 1 else ps}
json.dump(out, open(base + oda + '_hat.json', 'w'))
json.dump({w: o['k'] for w, o in out.items()}, open(base + oda + '.json', 'w'))
kp = base + 'ek_kelime.json'
try: kel = json.load(open(kp))
except Exception: kel = {}
for w, v in getattr(t, 'KEL', {}).items(): kel[w] = list(v)
json.dump(kel, open(kp, 'w'), ensure_ascii=False, indent=0)
im = Image.open(base + oda + '.webp').convert('RGB').resize((W, H))
d = ImageDraw.Draw(im, 'RGBA'); f = ImageFont.load_default()
for i, (w, o) in enumerate(out.items()):
    c = tuple(int(v * 255) for v in colorsys.hls_to_rgb(((i * 137.508) % 360) / 360, .4, .8))
    pls = o['p'] if isinstance(o['p'][0][0], list) else [o['p']]
    for p in pls:
        pts = [(x * W / 100, y * H / 100) for x, y in p]
        d.polygon(pts, fill=c + (50,)); d.line(pts + [pts[0]], fill=c + (255,), width=2)
        d.text((max(x for x, y in pts) - 6, min(y for x, y in pts) - 4), str(i + 1), fill=(255, 255, 255, 255), font=f)
im.resize((int(W * .75), int(H * .75)), Image.LANCZOS).save(base + 'hat_' + oda + '.png')
noktalar = [w for w in out if w not in kel]
print(oda, 'toplam', len(out), 'yeni', yeni)
