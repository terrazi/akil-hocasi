# Kullanıcının verdiği boyama sayfalarını (beyaz zeminli siyah çizgi) saydam alfa'lı WebP'ye çevirir.
# Beyaz -> saydam, siyah -> opak. Boya kovası bu alfa katmanını sınır olarak kullanır.
from PIL import Image
import numpy as np, glob, os, json, sys
KAYNAK = '/home/claude/ders/kaynak_boyama'
HEDEF = '/home/claude/ders/art/boyama'
BOY = 700
ADLAR = {}
j = os.path.join('/home/claude/ders/art', 'boyama.json')
if os.path.exists(j): ADLAR = json.load(open(j, encoding='utf-8'))
os.makedirs(HEDEF, exist_ok=True)
cikti = []
for f in sorted(glob.glob(KAYNAK + '/*.jpg')):
    no = os.path.basename(f)[:-4]
    im = Image.open(f).convert('L')
    a = np.asarray(im).astype(np.float32)
    # kenarlardaki beyaz boşluğu kırp
    koyu = a < 200
    ys, xs = np.where(koyu)
    if len(ys):
        p = 14
        y0, y1 = max(0, ys.min() - p), min(a.shape[0], ys.max() + p)
        x0, x1 = max(0, xs.min() - p), min(a.shape[1], xs.max() + p)
        a = a[y0:y1, x0:x1]
    # kareye tamamla: KIRPMA YOK, beyazla doldurulur (künye ve imzalar sayfada kalır)
    h, w = a.shape
    k = max(h, w)
    kare = np.full((k, k), 255.0, np.float32)
    kare[(k - h) // 2:(k - h) // 2 + h, (k - w) // 2:(k - w) // 2 + w] = a
    a = kare
    im = Image.fromarray(a.astype(np.uint8)).resize((BOY, BOY), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    # alfa: 235 ve üstü tamamen saydam, 110 ve altı tamamen opak
    alfa = np.clip((235.0 - a) / (235.0 - 110.0), 0, 1) * 255
    rgb = np.zeros(a.shape + (3,), np.uint8); rgb[:, :, 0] = 27; rgb[:, :, 1] = 38; rgb[:, :, 2] = 66
    out = Image.fromarray(np.dstack([rgb, alfa.astype(np.uint8)]), 'RGBA')
    yol = HEDEF + '/' + no + '.webp'
    out.save(yol, 'WEBP', quality=70, method=6)
    cikti.append((no, os.path.getsize(yol) // 1024, float((alfa > 110).mean() * 100)))
print('sayfa:', len(cikti), '| toplam', sum(c[1] for c in cikti), 'KB')
for c in cikti[:20]: print(' ', c[0], c[1], 'KB | çizgi %%%.1f' % c[2])
