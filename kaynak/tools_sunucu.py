# "Teneffüs Arası" sunucusu (Bilmeceler, Tekerlemeler, Fıkralar bölümleri): 6+6 duruşluk sayfayı ayırır ve hizalı şerit üretir.
# Kullanım: python3 -I tools_sunucu.py        art/kaynak/sunucu.jpg → art/sunucu_serit.webp + art/sunucu.webp + shots/sunucu*.png
# Sayfadaki duruşlar (soldan sağa, üst sıra sonra alt): 1 normal, 2 konuşma, 3 el sallama, 4 tablet gösterme, 5 telefona dokunma, 6 düşünme,
#   7 telefonla konuşma, 8 yürüme, 9 sunum (açık el), 10 başparmak yukarı, 11 kravat düzeltme, 12 gülme
import json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
K = '/home/claude/ders/'
im = np.asarray(Image.open(K + 'art/kaynak/sunucu.jpg').convert('RGB')).astype(np.float32); H, W = im.shape[:2]
R, G, B = im[..., 0], im[..., 1], im[..., 2]
zem = np.median(np.concatenate([im[:8].reshape(-1, 3), im[-8:].reshape(-1, 3)]), 0); print('zemin rengi', zem)
fark = np.abs(im - zem).max(2)
zemin = fark < 26
S3 = np.ones((3, 3), bool)
zemin = ndi.binary_opening(zemin, structure=S3, iterations=2)
lab, n = ndi.label(zemin); kenar = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); kenar = kenar[kenar > 0]
zemin = np.isin(lab, kenar)
alan = ndi.sum(zemin, lab, np.arange(1, n + 1)); ic = np.setdiff1d(np.where(alan >= 150)[0] + 1, kenar)      # kol-gövde arası boşluklar
zemin |= np.isin(lab, ic)
zemin = ndi.binary_dilation(zemin, structure=S3, iterations=3, mask=(fark < 42))                              # figür kenarına kadar geri yayıl
on = ndi.binary_closing(~zemin, structure=S3, iterations=2)
lab3, n3 = ndi.label(on); alan3 = ndi.sum(on, lab3, np.arange(1, n3 + 1)); buyuk = np.argsort(alan3)[::-1][:12] + 1
bm = np.isin(lab3, buyuk); d, idx = ndi.distance_transform_edt(~bm, return_indices=True)                      # kopuk parçalar (el, telefon) figüre bağlanır
for b in np.where((alan3 >= 90) & (alan3 < 20000))[0] + 1:
    if b in buyuk: continue
    m = lab3 == b
    if d[m].min() <= 16:
        yy, xx = np.where(m); k = np.argmin(d[m]); lab3[m] = lab3[idx[0][yy[k], xx[k]], idx[1][yy[k], xx[k]]]; print('  parça bağlandı: alan %d' % alan3[b - 1])
alan3 = ndi.sum(lab3 > 0, lab3, np.arange(1, n3 + 1))
if alan3[buyuk[-1] - 1] < 20000: print('UYARI: 12 figür bulunamadı', sorted(alan3)[-14:])
kut = ndi.find_objects(lab3)
fig = sorted([(b, kut[b - 1]) for b in buyuk], key=lambda t: (0 if (t[1][0].start + t[1][0].stop) / 2 < H / 2 else 1, t[1][1].start))
def kes(b, s):
    y0, y1, x0, x1 = max(0, s[0].start - 6), min(H, s[0].stop + 6), max(0, s[1].start - 6), min(W, s[1].stop + 6)
    m = lab3[y0:y1, x0:x1] == b; rgb = im[y0:y1, x0:x1].copy()
    l, n_ = ndi.label(m); sz = ndi.sum(m, l, np.arange(1, n_ + 1)); m = np.isin(l, np.where(sz >= max(120, sz.max() * 0.003))[0] + 1)
    ic2 = ndi.binary_erosion(m, iterations=4); dd, ii = ndi.distance_transform_edt(~ic2, return_indices=True)   # kenar bandı: en yakın iç renk (zemin sızmasın)
    bant = ndi.binary_dilation(m, iterations=2) & ~ic2; rgb[bant] = rgb[ii[0][bant], ii[1][bant]]
    alfa = np.clip(ndi.gaussian_filter(ndi.binary_erosion(m, iterations=2).astype(np.float32), 1.0) * 1.3 - 0.05, 0, 1)
    return Image.fromarray(np.dstack([rgb, alfa * 255]).astype(np.uint8), 'RGBA'), (x0, y0, x1, y1)
parca = [kes(b, s) for b, s in fig]
for i, (p, k) in enumerate(parca): print('duruş %2d  kutu %s  boyut %s' % (i + 1, k, p.size))
# yüz montajı (göz kapalı / ağız açık kareleri): verici duruşun yüzü normal duruşa oturtulur, yalnız değişen bölge aktarılır
from skimage.feature import match_template
from skimage.transform import rotate, rescale
from skimage.morphology import convex_hull_image
def yuz(p):
    a = np.asarray(p).astype(np.float32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; h = a.shape[0]
    ten = (al > 128) & (r > 150) & (r - g > 12) & (r - g < 85) & (g - b > 5); ten[int(h * 0.42):] = False
    l, n_ = ndi.label(ten); s = ndi.sum(ten, l, np.arange(1, n_ + 1)); m = convex_hull_image(l == (np.argmax(s) + 1)) & (al > 128)
    ys, xs = np.where(m); return m, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
def montaj(hedef, verici, bolge, ad):
    A = np.asarray(hedef).astype(np.float32); Bv = np.asarray(verici).astype(np.float32); mA, (x0, y0, x1, y1) = yuz(hedef); mB, (u0, v0, u1, v1) = yuz(verici)
    fw, fh = x1 - x0, y1 - y0; pay = 26
    ya0, ya1, xa0, xa1 = max(0, y0 - pay), min(A.shape[0], y1 + pay), max(0, x0 - pay), min(A.shape[1], x1 + pay); Ay = A[ya0:ya1, xa0:xa1]
    yb0, yb1, xb0, xb1 = max(0, v0 - 60), min(Bv.shape[0], v1 + 60), max(0, u0 - 60), min(Bv.shape[1], u1 + 60); By = Bv[yb0:yb1, xb0:xb1]
    gri = lambda t: t[..., :3].mean(2) / 255.0
    if bolge == 'agiz': ty0, ty1 = (y0 - ya0) + int(fh * 0.08), (y0 - ya0) + int(fh * 0.58)
    else: ty0, ty1 = (y0 - ya0) + int(fh * 0.54), (y0 - ya0) + int(fh * 0.96)
    tx0, tx1 = (x0 - xa0) + int(fw * 0.16), (x0 - xa0) + int(fw * 0.84); T = gri(Ay)[ty0:ty1, tx0:tx1]
    en = (-1, None)
    for olc in np.arange(0.86, 1.15, 0.02):
        for aci in np.arange(-14, 15, 2):
            Bt = rescale(rotate(By / 255.0, aci, resize=False, mode='edge'), olc, channel_axis=2, anti_aliasing=True, mode='edge')
            g2 = Bt[..., :3].mean(2)
            if g2.shape[0] <= T.shape[0] or g2.shape[1] <= T.shape[1]: continue
            r_ = match_template(g2, T); k = np.unravel_index(np.argmax(r_), r_.shape)
            if r_[k] > en[0]: en = (r_[k], (olc, aci, k, Bt))
    skor, (olc, aci, (py, px), Bt) = en; print('  %s montajı: benzerlik %.3f, ölçek %.2f, açı %d' % (ad, skor, olc, aci))
    Bh = np.zeros_like(Ay); dy, dx = ty0 - py, tx0 - px
    ys0, xs0 = max(0, dy), max(0, dx); ys1, xs1 = min(Ay.shape[0], dy + Bt.shape[0]), min(Ay.shape[1], dx + Bt.shape[1])
    Bh[ys0:ys1, xs0:xs1] = Bt[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx] * 255.0
    ic = ndi.binary_erosion(mA[ya0:ya1, xa0:xa1], iterations=6) & (Bh[..., 3] > 200)
    yy = np.arange(Ay.shape[0])[:, None] - (y0 - ya0)
    bant = (yy > fh * 0.54) & (yy < fh * 0.97) if bolge == 'agiz' else (yy > fh * 0.10) & (yy < fh * 0.58)
    fark2 = np.abs(Ay[..., :3] - Bh[..., :3]).max(2); deg = (fark2 > 30) & ic & bant
    l, n_ = ndi.label(ndi.binary_closing(deg, iterations=3))
    if n_ == 0: print('  UYARI: fark bölgesi bulunamadı'); return hedef, skor
    s = ndi.sum(deg, l, np.arange(1, n_ + 1)); sec = np.isin(l, np.where(s >= max(30, s.max() * 0.18))[0] + 1)
    mk = ndi.binary_dilation(ndi.binary_fill_holes(sec), iterations=8) & ndi.binary_erosion(mA[ya0:ya1, xa0:xa1], iterations=3) & (Bh[..., 3] > 200)
    alfa = np.clip(ndi.gaussian_filter(mk.astype(np.float32), 3.0) * 1.35 - 0.12, 0, 1)[..., None]
    halka = ndi.binary_dilation(mk, iterations=6) & ~mk & ic & (fark2 < 36)
    if halka.sum() > 50: kat = Ay[halka][:, :3].mean(0) / np.maximum(Bh[halka][:, :3].mean(0), 1); Bh[..., :3] = np.clip(Bh[..., :3] * kat, 0, 255)
    Image.fromarray(np.hstack([Ay[..., :3], Bh[..., :3], np.dstack([deg * 255.0] * 3), np.dstack([mk * 255.0] * 3)]).astype(np.uint8)).save(K + 'shots/sunucu_%s_hata.png' % bolge)
    cik = A.copy(); cik[ya0:ya1, xa0:xa1, :3] = Ay[..., :3] * (1 - alfa) + Bh[..., :3] * alfa
    return Image.fromarray(cik.astype(np.uint8), 'RGBA'), skor
normal = parca[0][0]
agiz, s1 = montaj(normal, parca[11][0], 'agiz', 'ağız')          # gülen duruş: ağzı açık
goz, s2 = montaj(normal, parca[10][0], 'goz', 'göz')             # kravat düzelten duruş: gözler kısık (ağız normalle benzer, hizalama tutar)
taban = [np.median([parca[i][1][3] for i in (0, 1, 2, 3, 4, 5)]), np.median([parca[i][1][3] for i in (6, 8, 9, 10, 11)])]
HW, HH, OLCEK = 430, 640, 0.62
# şerit karesi → sayfadaki duruş (0'dan) ya da montaj
SIRA = [0, ('goz', goz), ('agiz', agiz), 1, 2, 3, 5, 6, 11, 9, 7, 8, 10, 4]
cw, ch = int(round(HW * OLCEK)), int(round(HH * OLCEK)); serit = Image.new('RGBA', (cw * len(SIRA), ch), (0, 0, 0, 0))
for k, i in enumerate(SIRA):
    ozel = None
    if isinstance(i, tuple): ozel = i[1]; i = 0
    p, (x0, y0, x1, y1) = parca[i]; s = OLCEK
    a = np.asarray(p)[..., 3] > 128; h = a.shape[0]
    alt = a[int(h * 0.82):]; xs = np.where(alt.any(0))[0]; mx = (xs.min() + xs.max()) / 2 if len(xs) else a.shape[1] / 2   # ayakların ortası
    yuk = taban[0 if i < 6 else 1] - y1
    q = (ozel or p).resize((max(1, int(round(p.size[0] * s))), max(1, int(round(p.size[1] * s)))), Image.LANCZOS)
    px = int(round(k * cw + cw / 2 - mx * s)); py = int(round(ch - 6 - max(0, yuk) * s - q.size[1]))
    px = min(max(px, k * cw), (k + 1) * cw - q.size[0]); py = max(0, py)
    serit.alpha_composite(q, (px, py))
serit.save(K + 'art/sunucu_serit.webp', quality=88, method=6); serit.crop((0, 0, cw, ch)).save(K + 'art/sunucu.webp', quality=90, method=6)
meta = json.load(open(K + 'art/serit.json')); meta['sunucu'] = dict(w=cw, h=ch, n=len(SIRA), sunucu=1); json.dump(meta, open(K + 'art/serit.json', 'w'), indent=1, sort_keys=True)
dn = Image.new('RGB', (serit.size[0], ch * 2), (40, 46, 70)); dn.paste(Image.new('RGB', (serit.size[0], ch), (255, 250, 240)), (0, ch))
dn.paste(serit, (0, 0), serit); dn.paste(serit, (0, ch), serit); dn.save(K + 'shots/sunucu.png')
mA, (x0, y0, x1, y1) = yuz(normal); kt = (max(0, x0 - 30), max(0, y0 - 70), min(normal.size[0], x1 + 30), min(normal.size[1], y1 + 40)); bw, bh = (kt[2] - kt[0]) * 2, (kt[3] - kt[1]) * 2
yz = Image.new('RGB', (bw * 3 + 20, bh), (255, 250, 240))
for n_, g_ in enumerate((normal, goz, agiz)):
    c_ = g_.crop(kt).resize((bw, bh), Image.LANCZOS); yz.paste(c_, (n_ * (bw + 10), 0), c_)
yz.save(K + 'shots/sunucu_yuz.png'); print('şerit', serit.size, 'hücre', (cw, ch), 'kare', len(SIRA))
