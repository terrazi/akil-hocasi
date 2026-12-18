# Oyun kartları (Aynısını Bul ve Resimli Sudoku): programdaki 16 figür, her biri kendi renginde zemin üzerinde.
# Kullanıcı isteği (17.12 11:45): figürler KESİLMEZ; her figür bütün olarak kadraja sığdırılır (kenar payıyla, ortalanmış, ayakları altta).
# Kullanım: python3 -I tools_kart.py
#   → art/kartlar.webp (4x4 döşeme, hücre 256 px), art/kartlar.json (sıra, ad, renk), shots/kartlar.png (denetim)
# Sıra: 10 hayvan, Emin, Emine, Aslan, Kartal, Hakkında resmi, Adile Teyze.
import json, numpy as np, cv2
from PIL import Image
K = '/home/claude/ders/'; B = 256
serit = json.load(open(K + 'art/serit.json'))
def kare0(kid):
    im = Image.open(K + 'art/%s_serit.webp' % kid).convert('RGBA'); return np.asarray(im)[:, :serit[kid]['w']]
def rgba(yol): return np.asarray(Image.open(K + yol).convert('RGBA'))
# (kimlik, ad, zemin rengi, kaynak, kesit: ust (kutu yüksekliğinin oranı), boy (kare kenarı / kutu yüksekliği), dx (yana kaydırma / kenar))
KARTLAR = [
    ('zipir', 'Zıpır', '#BFE6FF', lambda: kare0('zipir'), dict(ust=-0.03, boy=0.74)),
    ('pati', 'Pati', '#DCCBFF', lambda: kare0('pati'), dict(ust=-0.03, boy=0.72)),
    ('karabas', 'Karabaş', '#BDEBC9', lambda: kare0('karabas'), dict(ust=-0.03, boy=0.74)),
    ('mavis', 'Maviş', '#FFE59A', lambda: kare0('mavis'), dict(ust=-0.04, boy=0.9)),
    ('hoplak', 'Hoplak', '#FFC9D8', lambda: kare0('hoplak'), dict(ust=-0.02, boy=0.72)),
    ('tonton', 'Tonton', '#C6F1E5', lambda: kare0('tonton'), dict(ust=-0.03, boy=0.74)),
    ('kipir', 'Kıpır', '#CFDDFF', lambda: kare0('kipir'), dict(ust=-0.03, boy=0.82)),
    ('citir', 'Çıtır', '#FFDCC0', lambda: kare0('citir'), dict(ust=-0.03, boy=0.8)),
    ('taklaci', 'Taklacı', '#F9C2BD', lambda: kare0('taklaci'), dict(ust=-0.03, boy=0.74)),
    ('fistik', 'Fıstık', '#FFF2BF', lambda: kare0('fistik'), dict(ust=-0.03, boy=0.86)),
    ('emin', 'Emin', '#FFE3C4', lambda: kare0('emin'), dict(ust=-0.03, boy=0.6)),
    ('emine', 'Emine', '#D9F4B4', lambda: kare0('emine'), dict(ust=-0.03, boy=0.6)),
    ('aslan', 'Aslan', '#B9D3FF', lambda: rgba('art/oyun/aslan_sevin4.webp'), dict(ust=-0.03, boy=0.66)),
    ('kartal', 'Kartal', '#E3C8F6', lambda: rgba('art/oyun/kartal_hazir.webp'), dict(ust=-0.04, boy=0.8)),
    ('hakkinda', 'Hakkında resmi', None, None, None),
    ('teyze', 'Adile Teyze', '#FFD3E7', lambda: rgba('art/simge_tam.png'), None),
]
import sys
def renk(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
def zemin(h):
    """Ortası açık, kenarı biraz koyu yuvarlak geçişli zemin."""
    c = renk(h); yy, xx = np.mgrid[:B, :B].astype(np.float32); d = np.sqrt((xx - B / 2) ** 2 + (yy - B * 0.46) ** 2) / (B * 0.72)
    t = np.clip(d, 0, 1)[..., None]; return (c * (1 - 0.16 * t) + 255 * 0.22 * (1 - t)).clip(0, 255)
PAY = 13                                                                          # kenar payı (piksel)
kareler = []
for kid, ad, zr, kaynak, kes in KARTLAR:
    if kid == 'hakkinda':
        # yuvarlak resim halkasıyla birlikte, bütün olarak
        g = np.asarray(Image.open(K + 'art/hakkinda.webp').convert('RGBA')); zr = '#FFE7CF'
    else: g = kaynak()
    a = g[..., 3]; ys, xs = np.where(a > 24); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; w, h = x1 - x0, y1 - y0
    olc = min((B - 2 * PAY) / w, (B - 2 * PAY) / h); gw, gh = w * olc, h * olc
    tx = (B - gw) / 2 - x0 * olc; ty = (B - gh) / 2 - y0 * olc + (0 if kid == 'hakkinda' else min(4, (B - gh) / 2 - PAY + 4))
    M = np.float32([[olc, 0, tx], [0, olc, ty]]); ip = cv2.INTER_AREA if olc < 1 else cv2.INTER_CUBIC
    f = g[..., :3].astype(np.float32) * (a[..., None] / 255.0); w3 = cv2.warpAffine(f, M, (B, B), flags=ip); wa = np.clip(cv2.warpAffine(a.astype(np.float32) / 255.0, M, (B, B), flags=ip), 0, 1)[..., None]
    z = zemin(zr)
    if kid != 'hakkinda':                                                              # ayakların altında yumuşak gölge
        yy, xx = np.mgrid[:B, :B].astype(np.float32); alt = ty + y1 * olc - 5; e = ((xx - B / 2) / (gw * 0.36)) ** 2 + ((yy - alt) / 9.0) ** 2
        z = z * (1 - 0.2 * np.clip(1.25 - e, 0, 1)[..., None])
    kareler.append((w3 + z * (1 - wa)).clip(0, 255)); print('%-9s figür %3dx%3d → %3dx%3d (ölçek %.2f)' % (kid, w, h, round(gw), round(gh), olc))
# her kartın kenarında ince beyaz çizgi çerçeve (kullanıcı isteği 17.12 11:47): kenardan 6 piksel içeride, 3 piksel kalınlıkta, köşeleri yuvarlak
from PIL import ImageDraw
_m = Image.new('L', (B * 4, B * 4), 0); ImageDraw.Draw(_m).rounded_rectangle([6 * 4, 6 * 4, (B - 6) * 4 - 1, (B - 6) * 4 - 1], radius=18 * 4, outline=255, width=3 * 4)
CERCEVE = (np.asarray(_m.resize((B, B), Image.LANCZOS)).astype(np.float32) / 255.0)[..., None]
kareler = [k * (1 - CERCEVE) + 255.0 * CERCEVE for k in kareler]
S = np.zeros((4 * B, 4 * B, 3), np.float32)
for i, k in enumerate(kareler): S[(i // 4) * B:(i // 4 + 1) * B, (i % 4) * B:(i % 4 + 1) * B] = k
Image.fromarray(S.astype(np.uint8)).save(K + 'art/kartlar.webp', quality=86, method=6)
json.dump([{'id': k[0], 'ad': k[1]} for k in KARTLAR], open(K + 'art/kartlar.json', 'w'), ensure_ascii=False)
# denetim: büyük sayfa + sudoku kutusu boyutunda (40 px) küçük sayfa
kucuk = cv2.resize(S.astype(np.uint8), (4 * 40, 4 * 40), interpolation=cv2.INTER_AREA); D = np.full((4 * B, 4 * B + 20 + 480, 3), 255, np.uint8); D[:, :4 * B] = S.astype(np.uint8)
D[20:20 + 480, 4 * B + 20:] = cv2.resize(kucuk, (480, 480), interpolation=cv2.INTER_NEAREST); D[540:540 + 160, 4 * B + 20:4 * B + 180] = kucuk
Image.fromarray(D).save(K + 'shots/kartlar.png')
import os; print('kartlar.webp', os.path.getsize(K + 'art/kartlar.webp') // 1024, 'KB')
