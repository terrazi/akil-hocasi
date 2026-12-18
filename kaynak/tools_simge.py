# Uygulama simgesi: kullanıcının verdiği Adile Teyze çizimi (beyaz zemin) → saydam zeminli tam boy + yuvarlak simge + Android ikonları
# Çalıştırma: python3 -I tools_simge.py   (kaynak: art/kaynak/teyze_simge.jpg)
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw
K = '/home/claude/ders/'
src = cv2.imread(K + 'art/kaynak/teyze_simge.jpg'); H, W = src.shape[:2]
mn = src.min(axis=2).astype(np.int32); mx = src.max(axis=2).astype(np.int32)
beyaz = ((mn >= 236) & (mx - mn <= 14)).astype(np.uint8)
# kenara bağlı beyaz = zemin
n, lab = cv2.connectedComponents(beyaz, connectivity=4)
kenar = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
zemin = np.isin(lab, list(kenar)).astype(np.uint8)
# ayak altındaki gölge ve etek altındaki açık ton: yalnız alt şeritte, zemine bağlı ve renksiz açık alan da zemindir
# (etek gri olduğu için kural eteğin bittiği satırdan aşağıda gevşer; ayakkabı koyu, bilek renkli olduğundan korunur)
yy = np.arange(H)[:, None]
golge = (((yy >= 960) & (mn >= 205) & (mx - mn <= 22)) | ((yy >= 1005) & (mn >= 110) & (mx - mn <= 48))).astype(np.uint8)
n2, lab2 = cv2.connectedComponents(((zemin == 1) | (golge == 1)).astype(np.uint8), connectivity=4)
zemin = (lab2 == lab2[2, 2]).astype(np.uint8)
# figürle çevrili zemin delikleri (askı çubuğu ile elbise arası): elle işaretli noktadan, tam beyaz alan
for sx, sy in ((240, 640),):
    if beyaz[sy, sx]: zemin[lab == lab[sy, sx]] = 1
# küçük kopuk kırıntıları at: zemin olmayan bileşenlerden yalnız en büyüğü (figür) kalır
n3, lab3, ist, _ = cv2.connectedComponentsWithStats((zemin == 0).astype(np.uint8), connectivity=8)
buyuk = 1 + int(np.argmax(ist[1:, cv2.CC_STAT_AREA])); zemin[(lab3 != buyuk)] = 1
# kenar: zemine 3 piksel yakın bantta saydamlık, pikselin beyaza ne kadar karıştığından bulunur.
# Ön renk = en yakın iç (kenardan uzak) pikselin rengi; böylece koyu eşarbın çevresinde açık renkli hale kalmaz.
ic = cv2.erode((zemin == 0).astype(np.uint8), np.ones((7, 7), np.uint8))
dist, etiket = cv2.distanceTransformWithLabels((ic == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
ys0, xs0 = np.where(ic == 1); harita = np.zeros((etiket.max() + 1, 2), np.int32); harita[etiket[ys0, xs0]] = np.stack([ys0, xs0], 1)
band = (cv2.dilate(zemin, np.ones((7, 7), np.uint8)) == 1) & (zemin == 0)
by, bx = np.where(band); yakin = harita[etiket[by, bx]]
C = src[by, bx, ::-1].astype(np.float32); F = src[yakin[:, 0], yakin[:, 1], ::-1].astype(np.float32)
al = np.max((255 - C) / np.maximum(255 - F, 24), axis=1); al = np.clip(al, 0, 1)
al[dist[by, bx] > 6] = 1.0   # iç piksel bulunamayacak kadar ince parçalar (çubuk uçları) olduğu gibi kalır
a = np.where(zemin == 1, 0.0, 1.0); a[by, bx] = al
rgb = src[:, :, ::-1].astype(np.float32)
kar = (al < 0.98)[:, None]; rgb[by, bx] = np.where(kar, F, C)
a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.6)
a[zemin == 1] = np.minimum(a[zemin == 1], 0.0)
rgba = np.dstack([rgb, a * 255]).astype(np.uint8)
tam = Image.fromarray(rgba, 'RGBA')
ys, xs = np.where(a > 0.5); kutu = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5); print('boyut', (W, H), 'figür kutusu', kutu)
tamk = tam.crop(kutu); tamk.save(K + 'art/simge_tam.png')
o = tamk.copy(); o.thumbnail((440, 600), Image.LANCZOS); o.save(K + 'art/teyze_tam.webp', quality=88, method=6); print('teyze_tam.webp', o.size, os.path.getsize(K + 'art/teyze_tam.webp'))

def zeminli(px, kose):
    """açık mavi ışıltılı zemin; kose: köşe yarıçapı oranı (0.5 = daire)"""
    yy, xx = np.mgrid[0:px, 0:px].astype(np.float32); d = np.hypot(xx - px * 0.5, yy - px * 0.42) / (px * 0.75)
    c0, c1 = np.array([232, 242, 255], np.float32), np.array([150, 194, 255], np.float32)
    g = c0 + (c1 - c0) * np.clip(d, 0, 1)[..., None] ** 1.3
    im = Image.fromarray(np.dstack([g, np.full((px, px), 255)]).astype(np.uint8), 'RGBA')
    m = Image.new('L', (px * 4, px * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, px * 4 - 1, px * 4 - 1], radius=int(px * 4 * kose), fill=255)
    return im, m.resize((px, px), Image.LANCZOS)

# simge kadrajı (kaynak koordinatı): yüz + zil + omuzlar; alt kenar çerçeveye taşar
def kadraj(px, x0, y0, boy, kose):
    im, m = zeminli(px, kose)
    parca = tam.crop((x0, y0, x0 + boy, y0 + boy)).resize((px, px), Image.LANCZOS)
    im.alpha_composite(parca); im.putalpha(m); return im
X0, Y0, BOY = int(sys.argv[1]) if len(sys.argv) > 1 else 214, int(sys.argv[2]) if len(sys.argv) > 2 else 104, int(sys.argv[3]) if len(sys.argv) > 3 else 580
kadraj(512, X0, Y0, BOY, 0.5).save(K + 'art/simge_512.png')
s = kadraj(512, X0, Y0, BOY, 0.5).resize((192, 192), Image.LANCZOS); s.save(K + 'art/simge.webp', quality=90, method=6); print('simge.webp', os.path.getsize(K + 'art/simge.webp'))
kadraj(64, X0, Y0, BOY, 0.5).save(K + 'art/simge_64.png')
# Android: eski tip ikonlar (yuvarlatılmış kare) + uyarlanır ikonun ön katmanı (432, görünen orta 288; figür saydam zeminde)
os.makedirs(K + 'art/android', exist_ok=True)
for ad, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    kadraj(px * 4, X0, Y0, BOY, 0.22).resize((px, px), Image.LANCZOS).save(K + f'art/android/ic_launcher_{ad}.png')
on = Image.new('RGBA', (432, 432), (0, 0, 0, 0))
# görünen 288'lik alan = kadrajın tamamı; çevresindeki 72'şer piksellik pay da figürle dolar (kırpılma izi görünmesin)
olcek = 288.0 / BOY; pay = int(round(72 / olcek))
genis = tam.crop((X0 - pay, Y0 - pay, X0 + BOY + pay, Y0 + BOY + pay)).resize((432, 432), Image.LANCZOS); on.alpha_composite(genis); on.save(K + 'art/android/ic_launcher_fg.png')
# denetim sayfası: koyu zeminde tam boy (kesim hataları görünsün) + simgeler
sayfa = Image.new('RGB', (1500, 900), (40, 60, 110))
t2 = tamk.copy(); t2.thumbnail((640, 880), Image.LANCZOS); sayfa.paste(t2, (10, 10), t2)
sayfa.paste(Image.open(K + 'art/simge_512.png'), (680, 20), Image.open(K + 'art/simge_512.png'))
x = 1220
for ad in ('xxxhdpi', 'xxhdpi', 'xhdpi', 'hdpi', 'mdpi'):
    i = Image.open(K + f'art/android/ic_launcher_{ad}.png'); sayfa.paste(i, (x, 30), i); x += i.size[0] + 10
# uyarlanır ikon önizlemesi: daire maskesiyle görünen orta bölüm
bg, _ = zeminli(432, 0); bg.alpha_composite(on); orta = bg.crop((72, 72, 360, 360)); mm = Image.new('L', (288, 288), 0); ImageDraw.Draw(mm).ellipse([0, 0, 287, 287], fill=255); sayfa.paste(orta, (1200, 260), mm)
i64 = Image.open(K + 'art/simge_64.png'); sayfa.paste(i64, (1220, 580), i64)
sayfa.save(K + 'shots/simge_denet.png')
