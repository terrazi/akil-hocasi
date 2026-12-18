# Hakkında penceresindeki resim: art/kaynak/hakkinda.jpg (beyaz zemin üzerinde turuncu halkalı yuvarlak resim) → art/hakkinda.webp (halka dışı saydam, 420 px)
# ve art/hakkinda_ic.png (halkanın içindeki kare bölüm; oyun kartları için). Kullanım: python3 -I tools_hakkinda.py
import numpy as np, cv2
K = '/home/claude/ders/'
im = cv2.imread(K + 'art/kaynak/hakkinda.jpg'); H, W = im.shape[:2]
beyaz = im.min(2) > 236
ys, xs = np.where(~beyaz); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
cx, cy, r = (x0 + x1) / 2.0, (y0 + y1) / 2.0, min(x1 - x0, y1 - y0) / 2.0
print('halka kutusu', x0, y0, x1, y1, 'merkez', cx, cy, 'yarıçap', r)
yy, xx = np.ogrid[:H, :W]; d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
a = np.clip((r - 1.5 - d) * 255 / 3.0 + 255, 0, 255).astype(np.uint8)                 # halkanın dış kenarında yumuşak geçiş
g = np.dstack([im, a]); p = int(r + 4); g = g[int(cy) - p:int(cy) + p, int(cx) - p:int(cx) + p]
cv2.imwrite(K + 'art/hakkinda.webp', cv2.resize(g, (420, 420), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 90])
# halkanın iç yarıçapı: merkezden sağa doğru turuncunun başladığı yer
b, gr, rd = [im[int(cy), :, i].astype(int) for i in range(3)]; tur = (rd > 200) & (gr < 140) & (b < 90); sag = np.where(tur[int(cx):])[0]
ri = sag.min() - 6; print('iç yarıçap', ri)
k = int(ri / np.sqrt(2)); cv2.imwrite(K + 'art/hakkinda_ic.png', im[int(cy) - k:int(cy) + k, int(cx) - k:int(cx) + k])
import os; print('boyut', os.path.getsize(K + 'art/hakkinda.webp'))
