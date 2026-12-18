# "Bunu Biliyor muydunuz?" bölümünün sunucusu (Adile Teyze, çizim sayfası): 5+5 duruşluk beyaz zeminli sayfayı ayırır.
# Kullanım: python3 -I tools_teyze2.py     art/kaynak/teyze_bilgi.jpg → art/teyzeb_serit.webp + shots/teyzeb*.png
import json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
K = '/home/claude/ders/'
im = np.asarray(Image.open(K + 'art/kaynak/teyze_bilgi.jpg').convert('RGB')).astype(np.float32); H, W = im.shape[:2]
mn, mx = im.min(2), im.max(2)
beyaz = (mn > 232) & (mx - mn < 14)                                  # beyaz zemin ve açık gri gölge
S3 = np.ones((3, 3), bool)
lab, n = ndi.label(ndi.binary_opening(beyaz, structure=S3, iterations=1))
kenar = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); kenar = kenar[kenar > 0]
zemin = np.isin(lab, kenar)                                          # kenardan bağlantılı beyaz (tabak gibi iç beyazlar kalır)
zemin = ndi.binary_dilation(zemin, structure=S3, iterations=2, mask=((mn > 205) & (mx - mn < 22)))   # gölgenin açık kısmı
on = ndi.binary_closing(~zemin, structure=S3, iterations=2)
on = ndi.binary_fill_holes(on)
lab3, n3 = ndi.label(on); alan3 = ndi.sum(on, lab3, np.arange(1, n3 + 1)); buyuk = np.argsort(alan3)[::-1][:10] + 1
bm = np.isin(lab3, buyuk); d, idx = ndi.distance_transform_edt(~bm, return_indices=True)
for b in np.where((alan3 >= 60) & (alan3 < 15000))[0] + 1:
    if b in buyuk: continue
    m = lab3 == b
    if d[m].min() <= 18:
        yy, xx = np.where(m); k = np.argmin(d[m]); lab3[m] = lab3[idx[0][yy[k], xx[k]], idx[1][yy[k], xx[k]]]; print('  parça bağlandı: alan %d' % alan3[b - 1])
alan3 = ndi.sum(lab3 > 0, lab3, np.arange(1, n3 + 1))
if alan3[buyuk[-1] - 1] < 12000: print('UYARI: 10 figür bulunamadı', sorted(alan3)[-12:])
kut = ndi.find_objects(lab3)
fig = sorted([(b, kut[b - 1]) for b in buyuk], key=lambda t: (0 if (t[1][0].start + t[1][0].stop) / 2 < H / 2 else 1, t[1][1].start))
def kes(b, s):
    y0, y1, x0, x1 = max(0, s[0].start - 5), min(H, s[0].stop + 5), max(0, s[1].start - 5), min(W, s[1].stop + 5)
    m = lab3[y0:y1, x0:x1] == b; rgb = im[y0:y1, x0:x1].copy(); h = m.shape[0]
    g = (im[y0:y1, x0:x1].min(2) > 198) & ((im[y0:y1, x0:x1].max(2) - im[y0:y1, x0:x1].min(2)) < 20)   # ayak hizasındaki açık gri gölge artığı
    alt = np.zeros_like(m); alt[int(h * 0.90):] = True; m &= ~(g & alt)
    m = ndi.binary_opening(m, structure=S3, iterations=1)
    l, nn = ndi.label(m); sz = ndi.sum(m, l, np.arange(1, nn + 1)); m = np.isin(l, np.where(sz >= max(100, sz.max() * 0.004))[0] + 1)
    ic2 = ndi.binary_erosion(m, iterations=3); dd, ii = ndi.distance_transform_edt(~ic2, return_indices=True)
    bant = ndi.binary_dilation(m, iterations=2) & ~ic2; rgb[bant] = rgb[ii[0][bant], ii[1][bant]]
    alfa = np.clip(ndi.gaussian_filter(ndi.binary_erosion(m, iterations=1).astype(np.float32), 0.9) * 1.3 - 0.05, 0, 1)
    return Image.fromarray(np.dstack([rgb, alfa * 255]).astype(np.uint8), 'RGBA'), (x0, y0, x1, y1)
parca = [kes(b, s) for b, s in fig]
for i, (p, k) in enumerate(parca): print('duruş %2d  kutu %s  boyut %s' % (i + 1, k, p.size))
taban = [np.median([parca[i][1][3] for i in range(5)]), np.median([parca[i][1][3] for i in range(5, 10)])]
HW, HH, OLCEK = 250, 400, 1.0
SIRA = [4, 0, 5, 1, 2, 3, 6, 7, 8, 9]       # 0 sakin (zil aşağıda), 1 zil yukarıda, 2 yürüyüş, 3 gülme, 4 zil sallama, 5 zil yukarı gülme, 6-9 yürüyüş
cw, ch = int(round(HW * OLCEK)), int(round(HH * OLCEK)); serit = Image.new('RGBA', (cw * len(SIRA), ch), (0, 0, 0, 0))
for k, i in enumerate(SIRA):
    p, (x0, y0, x1, y1) = parca[i]
    a = np.asarray(p)[..., 3] > 128; h = a.shape[0]
    alt = a[int(h * 0.86):]; xs = np.where(alt.any(0))[0]; mx_ = (xs.min() + xs.max()) / 2 if len(xs) else a.shape[1] / 2
    s = min(OLCEK, (ch - 8) / p.size[1], (cw - 6) / p.size[0])
    yuk = taban[0 if i < 5 else 1] - y1
    q = p.resize((max(1, int(round(p.size[0] * s))), max(1, int(round(p.size[1] * s)))), Image.LANCZOS)
    px = int(round(k * cw + cw / 2 - mx_ * s)); py = int(round(ch - 4 - max(0, yuk) * s - q.size[1]))
    px = min(max(px, k * cw), (k + 1) * cw - q.size[0]); py = max(0, py)
    serit.alpha_composite(q, (px, py))
serit.save(K + 'art/teyzeb_serit.webp', quality=90, method=6)
meta = json.load(open(K + 'art/serit.json')); meta['teyzeb'] = dict(w=cw, h=ch, n=len(SIRA), sunucu=1); json.dump(meta, open(K + 'art/serit.json', 'w'), indent=1, sort_keys=True)
dn = Image.new('RGB', (serit.size[0], ch * 2), (40, 46, 70)); dn.paste(Image.new('RGB', (serit.size[0], ch), (255, 250, 240)), (0, ch))
dn.paste(serit, (0, 0), serit); dn.paste(serit, (0, ch), serit); dn.save(K + 'shots/teyzeb.png')
print('şerit', serit.size, 'hücre', (cw, ch))
