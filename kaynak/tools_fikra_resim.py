# Kullanıcının verdiği fıkra görselleri PDF'inden kareleri çıkarır, 16:9 ölçekler ve art/fikra/NNN.webp yapar.
# Sıra, PDF içindeki görünüş sırasıdır ve FIKRA.g numarasıyla birebir eşleşir (001 = 1. fıkra).
from PIL import Image
import glob, os, sys, re
KAYNAK = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fk'
HEDEF = '/home/claude/ders/art/fikra'
EN, BOY, KAL = 560, 315, 72
os.makedirs(HEDEF, exist_ok=True)
dosya = sorted(glob.glob(KAYNAK + '/*.jpg'), key=lambda f: [int(x) for x in re.findall(r'\d+', os.path.basename(f))])
t = 0
for i, f in enumerate(dosya):
    im = Image.open(f).convert('RGB')
    o = max(EN / im.width, BOY / im.height)
    im = im.resize((round(im.width * o), round(im.height * o)), Image.LANCZOS)
    x = (im.width - EN) // 2; y = (im.height - BOY) // 2
    im = im.crop((x, y, x + EN, y + BOY))
    yol = HEDEF + '/%03d.webp' % (i + 1)
    im.save(yol, 'WEBP', quality=KAL, method=6)
    t += os.path.getsize(yol)
print('görsel:', len(dosya), '| toplam', t // 1024, 'KB | ortalama', t // max(1, len(dosya)) // 1024, 'KB')
