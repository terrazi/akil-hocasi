# Karakter kare sayfasını (5x2, beyaz zemin, yumuşak gölge) ayırır ve hizalı bir şerit üretir.
# Kullanım: python3 tools_kare.py <id>
#   art/kaynak/<id>_kareler.jpg  →  art/<id>_serit.webp (10 kare yan yana) + shots/kare_<id>.png (denetim görüntüsü)
# Kare sırası: 0 normal, 1 göz kapalı, 2 konuşma, 3 gülme, 4 zıplama, 5 üzgün, 6 düşünme, 7 yiyecek ağızda, 8 ısırma, 9 esneme
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.segmentation import watershed
from skimage.filters import sobel
from skimage.feature import canny

HUCRE = (320, 340)     # şeritteki kare boyutu (genişlik, yükseklik)
TABAN = 326            # ayakların oturduğu satır
KENAR = (22, 56)       # keskin kenar eşikleri (düşük, yüksek)
# Karaktere özel kesim ayarları. tohum_*: kâğıt beyazı tohumunun sıkılığı; ic_tohum: kapalı beyaz boşluklar zemin sayılsın mı
# (beyaz eldivenli arıda hayır); ince_beyaz: bıyık gibi ince beyaz artıklar silinsin mi; golge_gri: ayak hizasındaki nötr gri silinsin mi
VARSAYILAN = dict(tohum_asin=2, tohum_alan=14, ic_tohum=True, ince_beyaz=True, golge_gri=True, ince_serit=True, golge_yatay=False, kenar=KENAR, ek_tohum=(), ek_sil=())
# ek_tohum: kaynak sayfada, elle işaretlenen zemin noktaları (kol-baş arası boşluk, ayak arası gölge, bıyık cebi)
AYAR = {
    'zipir': dict(tohum_asin=1, tohum_alan=8, ek_tohum=((255, 186), (757, 175), (1097, 138), (768, 538), (906, 331), (853, 161), (865, 178))),
    'pati': dict(ek_tohum=((923, 332), (921, 325))),
    'mavis': dict(ek_tohum=((597, 692),)),
    'hoplak': dict(tohum_asin=1, tohum_alan=8),
    'kipir': dict(ic_tohum=False, ince_beyaz=False, kenar=(8, 24), ek_tohum=((171, 449),)),
    'citir': dict(ek_tohum=((935, 330), (1014, 165))),
    # güvercin açık gri: beyaz bacakları korumak için kenarlar duyarlı; ayak yanında kalan gölge şeritleri elle verilen kutularda silinir
    'taklaci': dict(golge_gri=False, ince_beyaz=False, ince_serit=False, kenar=(9, 26), ek_tohum=((741, 550),),
                    ek_sil=((44, 318, 110, 344), (298, 318, 364, 345), (544, 318, 609, 345), (819, 320, 897, 345), (46, 682, 105, 709), (302, 682, 365, 709))),
}
A = dict(VARSAYILAN)

def maske(im, ayrinti=False):
    """Zemin ve gölgeyi karakterden ayırır.
    Gölge yumuşak geçişlidir, karakterin dış çizgisi keskindir: zemin, kenar çizgilerini aşmadan açık ve renksiz piksellerde yayılır.
    Böylece beyaz patiler (rengi gölgeyle aynı olsa da) dış çizgileri sayesinde karakterde kalır."""
    a = im.astype(np.float32)
    mx, mn = a.max(2), a.min(2)
    kroma = mx - mn
    gri = a.mean(2)
    oynak = np.sqrt(np.maximum(ndi.uniform_filter(gri * gri, 5) - ndi.uniform_filter(gri, 5) ** 2, 0))
    # tohum: dümdüz kâğıt beyazı (kenara bağlı zemin + simit deliği, kuyruk arası gibi kapalı boşluklar)
    tohum = ndi.binary_erosion((mn >= 248) & (oynak < 1.6), iterations=A['tohum_asin'], border_value=1)
    lab, n = ndi.label(tohum)
    if n:
        alan = ndi.sum(tohum, lab, range(1, n + 1))
        sec = np.where(alan >= A['tohum_alan'])[0] + 1
        if not A['ic_tohum']:
            kn = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
            sec = np.intersect1d(sec, kn)
        tohum = np.isin(lab, sec)
    for (ex, ey) in A['ek_tohum']: tohum[ey - 1:ey + 2, ex - 1:ex + 2] = True
    # keskin kenarlar (gölgenin yumuşak geçişi eşiğin altında kalır)
    kenar = canny(gri, sigma=1.0, low_threshold=A['kenar'][0], high_threshold=A['kenar'][1])
    kenar = ndi.binary_dilation(kenar, iterations=1)
    gecilir = (kroma <= 30) & (mn >= 118) & ~kenar
    lab, n = ndi.label(gecilir | tohum)
    zemin = np.isin(lab, np.unique(lab[tohum])[1:] if lab[tohum].min() == 0 else np.unique(lab[tohum]))
    zemin = ndi.binary_dilation(zemin, iterations=1, mask=(kroma <= 30) & (mn >= 118))   # kenar çizgisinin zemin yanını geri al
    on = ~zemin
    on = ndi.binary_opening(on, iterations=1)
    if ayrinti: return on, kenar, tohum
    return on

def elle_sil(im, m):
    if not A['ek_sil']: return m
    a = im.astype(np.float32); kroma = a.max(2) - a.min(2); sil = np.zeros_like(m)
    for (x0, y0, x1, y1) in A['ek_sil']: sil[y0:y1, x0:x1] = True
    return m & ~(sil & (kroma <= 12))

def golge_temizle(im, m):
    """Tek karakterin maskesinde, ayak hizasında kalan gölge artıklarını siler (nötr açık gri ve ince şeritler)."""
    a = im.astype(np.float32); mx, mn = a.max(2), a.min(2); kroma = mx - mn
    ys = np.where(m.any(1))[0]; y0, y1 = ys.min(), ys.max() + 1
    alt = np.zeros_like(m); alt[int(y0 + 0.72 * (y1 - y0)):] = True
    for tur in range(4):
        once = m.sum()
        # 1) zemine değen nötr açık gri bölgeler (krem rengi tüy değil, gölge)
        aday = m & alt & (kroma <= 7) & (mn >= 180)
        lab, n = ndi.label(aday)
        if n and A['golge_gri']:
            alan = ndi.sum(aday, lab, range(1, n + 1))
            dis = ndi.binary_dilation(~m, iterations=5)
            deg = np.unique(lab[dis & aday]); deg = np.array([d for d in deg if d > 0 and alan[d - 1] >= 30], int)
            m = m & ~np.isin(lab, deg)
        # 2) renksiz ince şeritler (3 pikselden ince olanlar)
        if A['ince_serit']:
            kalin = ndi.binary_opening(m, iterations=3)
            m = m & ~(alt & (kroma <= 30) & (mn >= 118) & ~kalin)
        if m.sum() == once: break
    if A['golge_yatay']:
        # yatay uzanan nötr açık gri parçalar gölgedir; dik duran beyaz bacak değildir (güvercin: beyaz bacaklar korunur)
        aday = m & alt & (kroma <= 7) & (mn >= 170) & (mn <= 251)
        lab, n = ndi.label(ndi.binary_opening(aday, iterations=1))
        for j, dl in enumerate(ndi.find_objects(lab)):
            if dl is None: continue
            h, w = dl[0].stop - dl[0].start, dl[1].stop - dl[1].start; alan = int((lab[dl] == j + 1).sum())
            if alan >= 45 and w >= 2.2 * h: m = m & ~ndi.binary_dilation(lab == j + 1, iterations=2)
    if A['ince_beyaz']:                                   # bıyık çevresinde kalan ince, neredeyse beyaz artıklar
        kalin = ndi.binary_opening(m, iterations=2)
        m = m & ~((kroma <= 12) & (mn >= 222) & ~kalin)
    m = ndi.binary_opening(m, iterations=1)
    lab, n = ndi.label(m)
    if n > 1:
        alan = ndi.sum(m, lab, range(1, n + 1)); renk = ndi.mean(kroma, lab, range(1, n + 1)); buyuk = int(np.argmax(alan)) + 1
        m = np.isin(lab, [j for j in range(1, n + 1) if j == buyuk or (alan[j - 1] >= 40 and renk[j - 1] >= 28)])
    return m

def ayir(yol):
    im = np.asarray(Image.open(yol).convert('RGB')).astype(np.int16)
    H, W, _ = im.shape
    on = maske(im)
    lab, n = ndi.label(on)
    alan = ndi.sum(on, lab, range(1, n + 1))
    sira = np.argsort(alan)[::-1][:10] + 1
    yeni = np.zeros((H, W), np.int32)
    kutular = []
    for j, s in enumerate(sira):
        m = golge_temizle(im, elle_sil(im, lab == s))
        yeni[m] = j + 1
        ys, xs = np.where(m)
        kutular.append((ys.min(), ys.max() + 1, xs.min(), xs.max() + 1, j + 1, ys.mean(), xs.mean()))
    ust = sorted([k for k in kutular if k[5] < H / 2], key=lambda k: k[6])
    alt = sorted([k for k in kutular if k[5] >= H / 2], key=lambda k: k[6])
    return im, yeni, ust + alt

def kes(im, lab, k, pay=8):
    """Bir kareyi RGBA verir: kenarda tüy uçları için renkten saydamlık, beyaz hale temizliği."""
    y0, y1, x0, x1, s = k[:5]
    H, W = lab.shape
    y0, y1, x0, x1 = max(0, y0 - pay), min(H, y1 + pay), max(0, x0 - pay), min(W, x1 + pay)
    m = (lab[y0:y1, x0:x1] == s)
    rgb = im[y0:y1, x0:x1].astype(np.float32)
    # iç renk: kenardan 3 piksel içerideki en yakın katı renk
    ic = ndi.binary_erosion(m, iterations=3)
    idx = ndi.distance_transform_edt(~ic, return_distances=False, return_indices=True)
    F = rgb[idx[0], idx[1]]
    # geometrik yumuşak kenar
    geo = ndi.gaussian_filter(ndi.binary_erosion(m, iterations=1).astype(np.float32), 0.8)
    geo = np.clip((geo - 0.12) / 0.7, 0, 1)
    # renkten saydamlık: piksel beyaza ne kadar yakınsa o kadar saydam (yalnızca iç rengi belirgin olan yerde)
    fark = np.linalg.norm(255 - F, axis=2)
    renk_a = np.clip(np.linalg.norm(255 - rgb, axis=2) / np.maximum(fark, 1), 0, 1)
    bant = m & ~ic
    guven = np.clip((fark - 70) / 60, 0, 1)
    a = np.where(bant, geo * (1 - guven) + np.minimum(geo * 1.25, renk_a) * guven, geo)
    a = np.clip(a, 0, 1) * ndi.binary_dilation(m, iterations=1)
    # kenar pikselinin rengi: beyaz karışımı geri alınır, çok saydam yerde iç renk kullanılır
    aa = np.clip(a, 0.08, 1)[..., None]
    c = np.clip((rgb - (1 - aa) * 255) / aa, 0, 255)
    kar = np.clip((a[..., None] - 0.5) / 0.5, 0, 1)
    c = np.where(ic[..., None], rgb, c * kar + F * (1 - kar))
    return np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)

def kutu(a, esik=40):
    ys, xs = np.where(a[..., 3] > esik)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def hizala(kareler):
    """Her kareyi aynı hücreye yerleştirir. Ayaklar TABAN satırına oturur; yatayda gövdenin alt yarısı 0. kareyle çakıştırılır."""
    w, h = HUCRE
    ref = None; out = []; bilgi = []
    # hücreye sığmayan (uzun kulaklı, geniş kanatlı) karakter biraz küçültülür
    kb = [kutu(k) for k in kareler]
    enb = max((b[3] - b[1]) + (16 if i == 4 else 0) for i, b in enumerate(kb)); eng = max(b[2] - b[0] for b in kb)
    olcek = min(1.0, (TABAN - 6) / enb, (w - 8) / eng)
    if olcek < 1:
        yeni = []
        for k in kareler:
            f = k.astype(np.float32); f[..., :3] *= f[..., 3:4] / 255
            r = np.asarray(Image.fromarray(f.clip(0, 255).astype(np.uint8), 'RGBA').resize((max(1, round(k.shape[1] * olcek)), max(1, round(k.shape[0] * olcek))), Image.LANCZOS)).astype(np.float32)
            al = np.maximum(r[..., 3:4], 1); r[..., :3] = np.clip(r[..., :3] * 255 / al, 0, 255)
            yeni.append(r.astype(np.uint8))
        kareler = yeni
        print('olcek', round(olcek, 3))
    for i, k in enumerate(kareler):
        x0, y0, x1, y1 = kutu(k)
        dy0 = TABAN - y1 - (16 if i == 4 else 0)                          # zıplama karesi yerden yüksekte
        merkez = (x0 + x1) / 2
        ys, xs = np.where(k[..., 3] > 40)
        aday = []
        for dy in ([dy0] if (ref is None or i == 4) else range(dy0 - 5, dy0 + 6)):
            for dx in range(int(w / 2 - merkez) - 44, int(w / 2 - merkez) + 45):
                yy, xx = ys + dy, xs + dx
                if yy.min() < 0 or yy.max() >= h or xx.min() < 0 or xx.max() >= w: continue
                if ref is None: aday.append((-abs(dx - (w / 2 - merkez)), dx, dy)); continue
                t = np.zeros((h, w), bool); t[yy, xx] = True
                # gövdenin alt yarısı daha ağırlıklı: kollar ve kulaklar kareden kareye değişir, gövde değişmez
                ort = (t & ref); bir = (t | ref)
                puan = (ort[h // 2:].sum() * 2 + ort[:h // 2].sum()) / max(bir[h // 2:].sum() * 2 + bir[:h // 2].sum(), 1)
                aday.append((puan - abs(dy - dy0) * 0.002, dx, dy))
        if not aday: raise SystemExit('kare %d hücreye sığmıyor: %s' % (i, (x1 - x0, y1 - y0)))
        puan, dx, dy = max(aday)
        hucre = np.zeros((h, w, 4), np.uint8)
        ys, xs = np.where(k[..., 3] > 0)
        yy, xx = ys + dy, xs + dx
        ok = (yy >= 0) & (yy < h) & (xx >= 0) & (xx < w)
        hucre[yy[ok], xx[ok]] = k[ys[ok], xs[ok]]
        if ref is None: ref = hucre[..., 3] > 40
        out.append(hucre); bilgi.append((int(dx), int(dy), int(x1 - x0), int(y1 - y0), round(float(puan), 3)))
    # bütün karelerin ortak kutusuna kırp (boş kenar kalmasın)
    birlik = np.zeros((h, w), bool)
    for c in out: birlik |= c[..., 3] > 16
    ys = np.where(birlik.any(1))[0]; xs = np.where(birlik.any(0))[0]
    y0, y1, x0, x1 = max(0, ys.min() - 2), min(h, ys.max() + 3), max(0, xs.min() - 2), min(w, xs.max() + 3)
    out = [c[y0:y1, x0:x1] for c in out]
    return out, bilgi

def onizle(kareler, yol, zeminler=((60, 110, 200), (255, 246, 228))):
    h, w = kareler[0].shape[:2]
    sayfa = Image.new('RGB', (w * 5, h * 4), zeminler[0])
    for z, zemin in enumerate(zeminler):
        sayfa.paste(Image.new('RGB', (w * 5, h * 2), zemin), (0, z * h * 2))
        for i, k in enumerate(kareler):
            r = Image.fromarray(k, 'RGBA')
            sayfa.paste(r, ((i % 5) * w, z * h * 2 + (i // 5) * h), r)
    sayfa.save(yol)

if __name__ == '__main__':
    kid = sys.argv[1]
    A.update(AYAR.get(kid, {}))
    im, lab, kut = ayir('art/kaynak/%s_kareler.jpg' % kid)
    if len(kut) != 10: raise SystemExit('10 kare bekleniyordu, bulunan: %d' % len(kut))
    ham = [kes(im, lab, k) for k in kut]
    kareler, bilgi = hizala(ham)
    h, w = kareler[0].shape[:2]
    print(kid, 'hucre', w, h, 'uyum', [b[4] for b in bilgi])
    serit = Image.new('RGBA', (w * 10, h), (0, 0, 0, 0))
    for i, k in enumerate(kareler): serit.paste(Image.fromarray(k, 'RGBA'), (i * w, 0))
    serit.save('art/%s_serit.webp' % kid, quality=88, method=6)
    # küçük durağan resim (0. kare): seçim ızgarası ve yedek için
    k0 = Image.fromarray(kareler[0], 'RGBA'); k0.thumbnail((220, 220), Image.LANCZOS); k0.save('art/%s.webp' % kid, quality=86, method=6)
    yol = 'art/serit.json'
    meta = json.load(open(yol)) if os.path.exists(yol) else {}
    meta[kid] = {'w': int(w), 'h': int(h)}
    json.dump(meta, open(yol, 'w'), indent=1, sort_keys=True)
    onizle(kareler, 'shots/kare_%s.png' % kid)
    print(kid, 'serit', os.path.getsize('art/%s_serit.webp' % kid) // 1024, 'KB')
