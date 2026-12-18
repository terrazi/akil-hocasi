# Çocuk figürü sayfasını (6+6 duruş, açık mavi geçişli zemin, yumuşak gölge) ayırır ve hizalı bir şerit üretir.
# Kullanım: python3 -I tools_cocuk.py <emin|emine>
#   art/kaynak/cocuk_erkek.jpg (Emin) / cocuk_kiz.jpg (Emine) → art/<id>_serit.webp (14 kare) + art/<id>.webp + shots/cocuk_<id>.png, shots/cocuk_<id>_yuz.png
# Sayfadaki duruşlar (soldan sağa, üst sıra sonra alt sıra): 1 normal, 2 konuşma, 3 el sallama, 4 kitabı gösterme, 5 okuma, 6 zıplama,
#   7 düşünme, 8 dua, 9 yürüme, 10 rahlede okuma, 11 kitaba sarılma, 12 gülme
# Şerit kareleri (benzer duruşlar yan yana): 0 normal, 1 göz kapalı (montaj), 2 ağız açık (montaj), 3 konuşma, 4 el sallama, 5 kitabı gösterme,
#   6 okuma, 7 düşünme, 8 gülerek okuma, 9 kitaba sarılma, 10 rahlede okuma, 11 dua, 12 yürüme, 13 zıplama
# Montaj kareleri normal duruşla aynıdır; yalnız ağız (el sallayan duruştan) ya da gözler (kitaba sarılan duruştan) yüze yerleştirilir.
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
kim = sys.argv[1]; K = '/home/claude/ders/'
im = np.asarray(Image.open(K + 'art/kaynak/cocuk_%s.jpg' % {'emin': 'erkek', 'emine': 'kiz'}[kim]).convert('RGB')).astype(np.float32); H, W = im.shape[:2]
R, G, B = im[..., 0], im[..., 1], im[..., 2]; rb, gb = R / np.maximum(B, 1), G / np.maximum(B, 1)
# 1) kaba zemin: mavimsi pikseller; bunlardan yerel zemin rengi (geniş bulanıklaştırma)
kaba = (rb > 0.58) & (rb < 0.955) & (gb > 0.84) & (gb < 0.99) & (B > 150) & (G > R + 5)
def yerel(kanal):
    a = ndi.gaussian_filter(np.where(kaba, kanal, 0), 40); b = ndi.gaussian_filter(kaba.astype(np.float32), 40); return a / np.maximum(b, 1e-3)
zr, zg, zb = yerel(R), yerel(G), yerel(B); zrb, zgb = zr / np.maximum(zb, 1), zg / np.maximum(zb, 1)
# 2) zemin benzeri: renk tonu yerel zemine yakın, parlaklığı zeminle aynı ya da (gölgede) daha koyu
fark = np.abs(rb - zrb) + np.abs(gb - zgb); oran = B / np.maximum(zb, 1)
benzer = (fark < 0.075) & (oran > 0.42) & (oran < 1.07) & (G > R + 3)
# gölge: zeminden koyu ve daha doygun mavi (B, G'den belirgin büyük). Yelek gibi camgöbeği giysilerde B ile G birbirine yakındır; onlar seçilmez.
golge = (B - G >= 15) & (G - R >= 22) & (B >= 115) & (rb >= 0.52) & (gb >= 0.78) & (gb <= 0.935) & (oran < 1.02)
benzer |= golge
S3 = np.ones((3, 3), bool)
kalin = ndi.binary_opening(benzer, structure=S3, iterations=2)                  # giysi sınırlarındaki 1-2 piksellik mavimsi çizgiler zemin sayılmasın
lab, n = ndi.label(kalin); kenar = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); kenar = kenar[kenar > 0]
zemin = np.isin(lab, kenar)
alan = ndi.sum(kalin, lab, np.arange(1, n + 1)); ic = np.setdiff1d(np.where(alan >= 220)[0] + 1, kenar)                  # kol-gövde arası gibi kapalı boşluklar
ort = ndi.mean(fark, lab, ic) if len(ic) else []; ic = [b for b, f in zip(ic, ort) if f < 0.06]
zemin |= np.isin(lab, ic)
zemin = ndi.binary_dilation(zemin, structure=S3, iterations=3, mask=benzer)     # figür kenarına kadar geri yayıl
# bacak arası gibi küçük kapalı boşluklar: en az 3 piksel kalınlığında, gölge ya da zemin renginde
kalan = ndi.binary_opening(benzer & ~zemin, structure=S3, iterations=1); l4, n4 = ndi.label(kalan)
if n4:
    ix = np.arange(1, n4 + 1); a4 = ndi.sum(kalan, l4, ix); g4 = ndi.mean(golge.astype(np.float32), l4, ix); f4 = ndi.mean(fark, l4, ix)
    sec4 = ix[(a4 >= 50) & ((g4 > 0.55) | (f4 < 0.05))]; zemin |= ndi.binary_dilation(np.isin(l4, sec4), structure=S3, iterations=2, mask=benzer)
on = ~zemin
on = ndi.binary_closing(on, structure=S3, iterations=1) | on
lab3, n3 = ndi.label(on); alan3 = ndi.sum(on, lab3, np.arange(1, n3 + 1)); buyuk = np.argsort(alan3)[::-1][:12] + 1
# kopuk kalan parçalar (el, kitap köşesi) 14 piksel yakınındaki figüre bağlanır; uzakta kalan küçük lekeler atılır
bm = np.isin(lab3, buyuk); d, idx = ndi.distance_transform_edt(~bm, return_indices=True)
for b in np.where((alan3 >= 120) & (alan3 < 20000))[0] + 1:
    if b in buyuk: continue
    m = lab3 == b; dm = d[m].min()
    if dm <= 14: yy, xx = np.where(m); k = np.argmin(d[m]); hedef = lab3[idx[0][yy[k], xx[k]], idx[1][yy[k], xx[k]]]; lab3[m] = hedef; print('  parça bağlandı: alan %d → figür %d' % (alan3[b - 1], hedef))
alan3 = ndi.sum(lab3 > 0, lab3, np.arange(1, n3 + 1))
if len(buyuk) < 12 or alan3[buyuk[-1] - 1] < 20000: print('UYARI: 12 figür bulunamadı', sorted(alan3)[-14:])
kut = ndi.find_objects(lab3)
fig = sorted([(b, kut[b - 1]) for b in buyuk], key=lambda t: (0 if (t[1][0].start + t[1][0].stop) / 2 < H / 2 else 1, t[1][1].start))
# 3) her figür: maske + kenar matlaması (zemin rengi sızmasın diye kenar pikselleri en yakın iç renkle değiştirilir)
def kes(b, s):
    y0, y1, x0, x1 = max(0, s[0].start - 6), min(H, s[0].stop + 6), max(0, s[1].start - 6), min(W, s[1].stop + 6)
    m = lab3[y0:y1, x0:x1] == b; rgb = im[y0:y1, x0:x1].copy(); h = m.shape[0]
    # ayak hizasında kalan mavimsi gölge artıkları (ayakkabı, halı, minder ve rahlede mavi yoktur)
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]; mavi = (b_ > r_ + 10) & (g_ > r_ + 3) & (b_ > 105); alt = np.zeros_like(m); alt[int(h * 0.86):] = True
    m &= ~(mavi & alt); m = ndi.binary_opening(m, structure=np.ones((3, 3), bool), iterations=1)
    l, n = ndi.label(m); sz = ndi.sum(m, l, np.arange(1, n + 1)); m = np.isin(l, np.where(sz >= max(150, sz.max() * 0.004))[0] + 1)
    ic2 = ndi.binary_erosion(m, iterations=4); d, idx = ndi.distance_transform_edt(~ic2, return_indices=True)       # kenar bandı: en yakın iç renk
    bant = ndi.binary_dilation(m, iterations=2) & ~ic2; rgb[bant] = rgb[idx[0][bant], idx[1][bant]]
    alfa = np.clip(ndi.gaussian_filter(ndi.binary_erosion(m, iterations=2).astype(np.float32), 1.0) * 1.3 - 0.05, 0, 1)
    return Image.fromarray(np.dstack([rgb, alfa * 255]).astype(np.uint8), 'RGBA'), (x0, y0, x1, y1)
parca = [kes(b, s) for b, s in fig]
for i, (p, k) in enumerate(parca): print('duruş %2d  kutu %s  boyut %s' % (i + 1, k, p.size))
# 4) yüz montajı: verici duruşun yüzü, normal duruşun yüzüne ölçek + dönme + kaydırma ile oturtulur; yalnız farklı olan bölge (ağız ya da gözler) aktarılır
from skimage.feature import match_template
from skimage.transform import rotate, rescale
from skimage.morphology import convex_hull_image
def yuz(p):
    a = np.asarray(p).astype(np.float32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]; h = a.shape[0]
    ten = (al > 128) & (r > 175) & (g - b > 10) & (r - g > 14) & (r - g < 80); ten[int(h * 0.5):] = False
    l, n = ndi.label(ten); s = ndi.sum(ten, l, np.arange(1, n + 1)); m = convex_hull_image(l == (np.argmax(s) + 1)) & (al > 128)      # dışbükey örtü: gözler ve ağız da yüzün içinde kalır
    ys, xs = np.where(m); return m, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
def montaj(hedef, verici, bolge, ad):
    """bolge: 'agiz' (yüzün alt yarısı aktarılır, üst yarıyla hizalanır) ya da 'goz' (üst yarı aktarılır, alt yarıyla hizalanır)"""
    A = np.asarray(hedef).astype(np.float32); Bv = np.asarray(verici).astype(np.float32); mA, (x0, y0, x1, y1) = yuz(hedef); mB, (u0, v0, u1, v1) = yuz(verici)
    fw, fh = x1 - x0, y1 - y0; pay = 26
    ya0, ya1, xa0, xa1 = max(0, y0 - pay), min(A.shape[0], y1 + pay), max(0, x0 - pay), min(A.shape[1], x1 + pay); Ay = A[ya0:ya1, xa0:xa1]
    yb0, yb1, xb0, xb1 = max(0, v0 - 60), min(Bv.shape[0], v1 + 60), max(0, u0 - 60), min(Bv.shape[1], u1 + 60); By = Bv[yb0:yb1, xb0:xb1]
    gri = lambda t: t[..., :3].mean(2) / 255.0
    # şablon: hedef yüzün değişmeyecek yarısı
    if bolge == 'agiz': ty0, ty1 = (y0 - ya0) + int(fh * 0.10), (y0 - ya0) + int(fh * 0.60)
    else: ty0, ty1 = (y0 - ya0) + int(fh * 0.52), (y0 - ya0) + int(fh * 0.96)
    tx0, tx1 = (x0 - xa0) + int(fw * 0.16), (x0 - xa0) + int(fw * 0.84); T = gri(Ay)[ty0:ty1, tx0:tx1]
    en = (-1, None)
    for olc in np.arange(0.88, 1.13, 0.02):
        for aci in (np.arange(-16, 17, 2) if bolge == 'goz' else np.arange(-8, 9, 2)):
            Bt = rescale(rotate(By / 255.0, aci, resize=False, mode='edge'), olc, channel_axis=2, anti_aliasing=True, mode='edge')
            g2 = Bt[..., :3].mean(2)
            if g2.shape[0] <= T.shape[0] or g2.shape[1] <= T.shape[1]: continue
            r_ = match_template(g2, T); k = np.unravel_index(np.argmax(r_), r_.shape)
            if r_[k] > en[0]: en = (r_[k], (olc, aci, k, Bt))
    skor, (olc, aci, (py, px), Bt) = en; print('  %s montajı: benzerlik %.3f, ölçek %.2f, açı %d' % (ad, skor, olc, aci))
    # vericiyi hedef yüz kırpımının koordinatına taşı
    Bh = np.zeros_like(Ay); dy, dx = ty0 - py, tx0 - px
    ys0, xs0 = max(0, dy), max(0, dx); ys1, xs1 = min(Ay.shape[0], dy + Bt.shape[0]), min(Ay.shape[1], dx + Bt.shape[1])
    Bh[ys0:ys1, xs0:xs1] = Bt[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx] * 255.0
    ic = ndi.binary_erosion(mA[ya0:ya1, xa0:xa1], iterations=7) & (Bh[..., 3] > 200)
    yy = np.arange(Ay.shape[0])[:, None] - (y0 - ya0)
    bant = (yy > fh * 0.56) & (yy < fh * 0.97) if bolge == 'agiz' else (yy > fh * 0.12) & (yy < fh * 0.60)
    fark2 = np.abs(Ay[..., :3] - Bh[..., :3]).max(2); deg = (fark2 > 34) & ic & bant
    l, n = ndi.label(ndi.binary_closing(deg, iterations=3))
    if n == 0: print('  UYARI: fark bölgesi bulunamadı'); return hedef, skor
    s = ndi.sum(deg, l, np.arange(1, n + 1)); sec = np.isin(l, np.where(s >= max(40, s.max() * 0.18))[0] + 1)
    mk = ndi.binary_dilation(ndi.binary_fill_holes(sec), iterations=9) & ndi.binary_erosion(mA[ya0:ya1, xa0:xa1], iterations=3) & (Bh[..., 3] > 200)
    alfa = np.clip(ndi.gaussian_filter(mk.astype(np.float32), 3.2) * 1.35 - 0.12, 0, 1)[..., None]
    # ten rengi eşitleme: maskenin kenar halkasında iki yüzün ortalama rengi eşitlenir
    halka = ndi.binary_dilation(mk, iterations=6) & ~mk & ic & (fark2 < 40)
    if halka.sum() > 50: kat = Ay[halka][:, :3].mean(0) / np.maximum(Bh[halka][:, :3].mean(0), 1); Bh[..., :3] = np.clip(Bh[..., :3] * kat, 0, 255)
    hata = np.hstack([Ay[..., :3], Bh[..., :3], np.dstack([deg * 255.0] * 3), np.dstack([mk * 255.0] * 3)]); Image.fromarray(hata.astype(np.uint8)).save(K + 'shots/cocuk_%s_%s_hata.png' % (kim, bolge))
    cik = A.copy(); cik[ya0:ya1, xa0:xa1, :3] = Ay[..., :3] * (1 - alfa) + Bh[..., :3] * alfa
    return Image.fromarray(cik.astype(np.uint8), 'RGBA'), skor
normal = parca[0][0]
agiz, s1 = montaj(normal, parca[2][0], 'agiz', 'ağız'); goz, s2 = montaj(normal, parca[10][0], 'goz', 'göz')
# 5) hizalama: üst sıra ve alt sıra için zemin çizgisi = ayakta duran figürlerin alt kenarı
taban = [np.median([parca[i][1][3] for i in (0, 1, 2, 3, 4)]), np.median([parca[i][1][3] for i in (6, 8, 10, 11)])]
HW, HH, OLCEK = 450, 620, 0.64                       # kaynak hücre boyutu (px) ve çıktı ölçeği
EK = {7: 0.82, 9: 0.92}                              # geniş duruşlar (dua, rahle) biraz küçültülür
SIRA = [0, ('goz', goz), ('agiz', agiz), 1, 2, 3, 4, 6, 11, 10, 9, 7, 8, 5]     # şerit karesi → sayfadaki duruş (0'dan) ya da montaj
cw, ch = int(round(HW * OLCEK)), int(round(HH * OLCEK)); serit = Image.new('RGBA', (cw * len(SIRA), ch), (0, 0, 0, 0))
for k, i in enumerate(SIRA):
    ozel = None
    if isinstance(i, tuple): ozel = i[1]; i = 0
    p, (x0, y0, x1, y1) = parca[i]; ek = EK.get(i, 1.0); s = OLCEK * ek
    a = np.asarray(p)[..., 3] > 128; h = a.shape[0]
    if i in (7, 9): mx = a.shape[1] / 2                                             # oturan duruşlar: kutu ortası
    else: alt = a[int(h * 0.80):]; xs = np.where(alt.any(0))[0]; mx = (xs.min() + xs.max()) / 2 if len(xs) else a.shape[1] / 2   # ayakların ortası
    if i == 5: xs = np.where(a[int(h * 0.3):int(h * 0.75)].any(0))[0]; mx = (xs.min() + xs.max()) / 2                             # zıplama: gövde ortası
    yuk = (taban[0 if i < 6 else 1] - y1)                                           # zeminden yükseklik (zıplamada > 0)
    q = (ozel or p).resize((max(1, int(round(p.size[0] * s))), max(1, int(round(p.size[1] * s)))), Image.LANCZOS)
    px = int(round(k * cw + cw / 2 - mx * s)); py = int(round(ch - 6 - max(0, yuk) * s - q.size[1])) if i not in (7, 9) else ch - 4 - q.size[1]
    px = min(max(px, k * cw), (k + 1) * cw - q.size[0]); py = max(0, py)
    serit.alpha_composite(q, (px, py))
serit.save(K + 'art/%s_serit.webp' % kim, quality=88, method=6); serit.crop((0, 0, cw, ch)).save(K + 'art/%s.webp' % kim, quality=90, method=6)
meta = json.load(open(K + 'art/serit.json')); meta.pop('erkek', None); meta.pop('kiz', None); meta[kim] = dict(w=cw, h=ch, n=len(SIRA), cocuk=1); json.dump(meta, open(K + 'art/serit.json', 'w'), indent=1, sort_keys=True)
# 6) denetim görüntüleri: koyu ve açık zeminde şerit; yüzlerin yakın görünümü (normal, göz kapalı, ağız açık)
dn = Image.new('RGB', (serit.size[0], ch * 2), (40, 46, 70)); dn.paste(Image.new('RGB', (serit.size[0], ch), (255, 250, 240)), (0, ch)); dn.paste(serit, (0, 0), serit); dn.paste(serit, (0, ch), serit)
dn.save(K + 'shots/cocuk_%s.png' % kim)
mA, (x0, y0, x1, y1) = yuz(normal); kt = (max(0, x0 - 30), max(0, y0 - 70), min(normal.size[0], x1 + 30), min(normal.size[1], y1 + 40)); bw, bh = (kt[2] - kt[0]) * 2, (kt[3] - kt[1]) * 2
yz = Image.new('RGB', (bw * 3 + 20, bh), (255, 250, 240))
for n_, g_ in enumerate((normal, goz, agiz)): c_ = g_.crop(kt).resize((bw, bh), Image.LANCZOS); yz.paste(c_, (n_ * (bw + 10), 0), c_)
yz.save(K + 'shots/cocuk_%s_yuz.png' % kim); print('şerit', serit.size, 'hücre', (cw, ch), 'yüz görüntüsü', yz.size)
