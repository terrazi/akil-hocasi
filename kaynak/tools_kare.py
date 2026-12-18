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
VARSAYILAN = dict(tohum_asin=2, tohum_alan=14, ic_tohum=True, ince_beyaz=True, golge_gri=True, ince_serit=True, golge_yatay=False, kenar=KENAR, ek_tohum=(), ek_sil=(), ek_koru=(), zemin='beyaz', kaynak=None)
# ek_tohum: kaynak sayfada, elle işaretlenen zemin noktaları (kol-baş arası boşluk, ayak arası gölge, bıyık cebi)
AYAR = {
    'zipir': dict(tohum_asin=1, tohum_alan=8, ek_tohum=((255, 186), (757, 175), (1097, 138), (768, 538), (906, 331), (853, 161), (865, 178))),
    # beyaz patiler beyaz zeminde: sorunlu iki patinin çevresine koruma kutusu (kare 3 sağ ayak, kare 7 simidi tutan pati)
    'pati': dict(ek_tohum=((923, 332), (921, 325)), ek_koru=((944, 328, 992, 360, 'golge'), (736, 548, 768, 600)),
                 ek_sil=((902, 338, 948, 360, 26), (944, 355, 996, 364, 26))),      # kare 3: iki ayak arasında ve sağ ayağın altında kalan gölge
    'mavis': dict(ek_tohum=((597, 692),)),
    'hoplak': dict(tohum_asin=1, tohum_alan=8),
    'kipir': dict(ic_tohum=False, ince_beyaz=False, kenar=(8, 24), ek_tohum=((171, 449),), ek_koru=((818, 138, 866, 194),)),   # kare 3: açık el eldiveni
    'citir': dict(ek_tohum=((935, 330), (1014, 165))),
    # güvercin açık gri ve bacakları beyaz: beyaz zeminde bacak zeminden ayrılamıyordu; kullanıcı mavi zeminli sayfa verdi (2576x1449)
    'taklaci': dict(zemin='mavi', kaynak='taklaci_mavi.jpg'),
}
A = dict(VARSAYILAN)
# ağız karesi için karaktere özel ayar (gerekirse): bas, ust, esik, pay, yumusak, kutu=(x0,y0,x1,y1) hücre koordinatı
AGIZ = {
    'zipir': dict(goz=(192, 102, 50), alt=0.95, en=0.6),                       # göz kırpma karesinde kuyruk da değiştiği için gözler elle verildi
    'mavis': dict(ust=0.1, alt=1.0, en=0.5),                 # gaga gözlerin hemen altında; kanat farkı ağız sanılmasın
    'hoplak': dict(goz=(99, 123, 46), dis='hoplak_agiz_mavi.jpg', alt=1.2, en=0.75),   # konuşma karesinde baş yana dönük; kullanıcı önden, ağzı açık ayrı bir kare verdi
    'tonton': dict(goz=(138, 100, 50), alt=1.1, en=0.6),
    'kipir': dict(alt=0.85, en=0.6),                         # aşağıdaki eldiven ağız sanılmasın
}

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
    for kt in A['ek_koru']:
        x0, y0, x1, y1 = kt[:4]; ic = mn[y0:y1, x0:x1] >= 251
        gecilir[y0:y1, x0:x1] = ic; tohum[y0:y1, x0:x1] &= ic
    lab, n = ndi.label(gecilir | tohum)
    zemin = np.isin(lab, np.unique(lab[tohum])[1:] if lab[tohum].min() == 0 else np.unique(lab[tohum]))
    geri = (kroma <= 30) & (mn >= 118)
    for kt in A['ek_koru']: x0, y0, x1, y1 = kt[:4]; geri[y0:y1, x0:x1] = False
    zemin = ndi.binary_dilation(zemin, iterations=1, mask=geri)   # kenar çizgisinin zemin yanını geri al
    for kt in A['ek_koru']:
        if len(kt) > 4 and kt[4] == 'golge':            # kutuda kalan nötr gri (gölge) zemine değiyorsa silinir; krem rengi pati kalır
            x0, y0, x1, y1 = kt[:4]
            for _ in range(6):
                aday = ~zemin[y0:y1, x0:x1] & (kroma[y0:y1, x0:x1] <= 9) & (mn[y0:y1, x0:x1] >= 140)
                l2, n2 = ndi.label(aday); deg = np.unique(l2[ndi.binary_dilation(zemin[y0:y1, x0:x1], iterations=1) & aday]); deg = deg[deg > 0]
                if not len(deg): break
                zemin[y0:y1, x0:x1] |= np.isin(l2, deg)
    on = ~zemin
    on = ndi.binary_opening(on, iterations=1)
    if ayrinti: return on, kenar, tohum
    return on

def elle_sil(im, m):
    if not A['ek_sil']: return m
    a = im.astype(np.float32); kroma = a.max(2) - a.min(2); sil = np.zeros_like(m)
    for kt in A['ek_sil']:
        x0, y0, x1, y1 = kt[:4]; sil[y0:y1, x0:x1] |= kroma[y0:y1, x0:x1] <= (kt[4] if len(kt) > 4 else 12)
    return m & ~sil

def ton_s_v(a):
    mx, mn = a.max(2), a.min(2); d = np.maximum(mx - mn, 1e-3); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    ton = np.where(mx == R, (60 * ((G - B) / d)) % 360, np.where(mx == G, 60 * ((B - R) / d) + 120, 60 * ((R - G) / d) + 240))
    return ton, (mx - mn) / np.maximum(mx, 1), mx / 255

def maske_mavi(im):
    """Açık mavi zeminli sayfa: zemin ve gölgesi aynı mavi tondadır (gölge daha koyu ve daha doygun). Karakterin gri, beyaz ve pembe
    kısımları bu tonda ya da doygunlukta değildir; bu yüzden beyaz bacaklar zeminle karışmaz. Koyu pikselin zemin sayılması için
    daha doygun olması istenir (koyu gri-mavi kanat tüyleri zemin sanılmasın)."""
    a = im.astype(np.float32); ton, S, V = ton_s_v(a)
    siki = (ton >= 190) & (ton <= 210) & (S >= np.maximum(0.18, 0.24 + (0.92 - V) * 0.9))
    gevsek = siki | ((ton >= 192) & (ton <= 206) & (S >= 0.20) & (V >= 0.55))     # soluk gölge: ton zeminle aynı, doygunluk düşük
    # dış zemin: kenara bağlı bölge (soluk gölge dâhil). Kapalı boşluklar (kanat-gövde arası, simit deliği) yalnız sıkı kuralla zemin sayılır;
    # yoksa boyundaki mavi-yeşil tüyler delik sanılır.
    g = ndi.binary_opening(gevsek, iterations=1); lab, n = ndi.label(g)
    kn = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); zemin = np.isin(lab, kn[kn > 0])
    ic = ndi.binary_opening(siki, iterations=1) & ~zemin; lab, n = ndi.label(ic)
    if n:
        alan = ndi.sum(ic, lab, range(1, n + 1)); zemin |= np.isin(lab, np.where(alan >= 90)[0] + 1)
    on = ndi.binary_opening(~zemin, iterations=1)
    return on, zemin

def kes_mavi(im, lab, zemin, k, pay=10):
    """Mavi zeminden kesilen kare: kenar pikselinde saydamlık, pikselin zemin rengi ile iç renk arasındaki yerinden bulunur;
    mavi yansıma (kenar haresi) geri alınır."""
    y0, y1, x0, x1, s = k[:5]
    H, W = lab.shape
    y0, y1, x0, x1 = max(0, y0 - pay), min(H, y1 + pay), max(0, x0 - pay), min(W, x1 + pay)
    m = (lab[y0:y1, x0:x1] == s); rgb = im[y0:y1, x0:x1].astype(np.float32); zm = zemin[y0:y1, x0:x1]
    ic = ndi.binary_erosion(m, iterations=3)
    idx = ndi.distance_transform_edt(~ic, return_distances=False, return_indices=True); F = rgb[idx[0], idx[1]]
    zc = ndi.binary_erosion(zm, iterations=3, border_value=1)
    idx = ndi.distance_transform_edt(~zc, return_distances=False, return_indices=True); Bg = rgb[idx[0], idx[1]]
    fb = F - Bg; uz = np.maximum((fb * fb).sum(2), 1.0)
    renk_a = np.clip(((rgb - Bg) * fb).sum(2) / uz, 0, 1)
    geo = np.clip((ndi.gaussian_filter(m.astype(np.float32), 1.0) - 0.15) / 0.7, 0, 1)
    bant = ndi.binary_dilation(m, iterations=2) & ~ic
    a = np.where(ic, 1.0, np.where(bant, np.where(np.sqrt(uz) > 45, renk_a, geo), 0.0))
    a = np.minimum(a, ndi.binary_dilation(m, iterations=2))
    aa = np.clip(a, 0.1, 1)[..., None]
    c = np.clip((rgb - (1 - aa) * Bg) / aa, 0, 255)                     # zemin karışımını geri al
    kar = np.clip((a[..., None] - 0.45) / 0.55, 0, 1)
    c = np.where(ic[..., None], rgb, c * kar + F * (1 - kar))
    return np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)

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
    if A['zemin'] == 'mavi':
        on, zemin = maske_mavi(im)
        lab, n = ndi.label(on)
        alan = ndi.sum(on, lab, range(1, n + 1)); sira = np.argsort(alan)[::-1][:10] + 1
        yeni = np.zeros((H, W), np.int32); kutular = []
        for j, s in enumerate(sira):
            m = ndi.binary_fill_holes(lab == s) & ~zemin
            yeni[m] = j + 1; ys, xs = np.where(m)
            kutular.append((ys.min(), ys.max() + 1, xs.min(), xs.max() + 1, j + 1, ys.mean(), xs.mean()))
        ust = sorted([k for k in kutular if k[5] < H / 2], key=lambda k: k[6]); alt = sorted([k for k in kutular if k[5] >= H / 2], key=lambda k: k[6])
        return im, yeni, ust + alt, zemin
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
    return im, yeni, ust + alt, None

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

def _gri(f):
    a = f[..., 3:4].astype(np.float32) / 255
    return (f[..., :3].astype(np.float32) * a + 255 * (1 - a)).mean(2)

def gozleri_bul(f0, f1):
    """Göz kırpma karesi (1) normal kareden (0) yalnızca gözlerde ayrılır: en büyük iki fark bölgesi gözlerdir.
    Dönen: (göz orta noktası x, y, iki göz arası uzaklık) ya da None."""
    fark = ndi.gaussian_filter(np.abs(_gri(f0) - _gri(f1)), 2.0)
    a0 = f0[..., 3] > 40; ys = np.where(a0.any(1))[0]; ust = ys.min() + int((ys.max() - ys.min()) * 0.62)
    fark[ust:] = 0                                              # gözler karakterin üst kısmındadır
    lab, n = ndi.label(fark > max(18, fark.max() * 0.35))
    if n < 2: return None
    agir = ndi.sum(fark, lab, range(1, n + 1)); sira = np.argsort(agir)[::-1][:2] + 1
    (ya, xa), (yb, xb) = ndi.center_of_mass(fark, lab, sira[0]), ndi.center_of_mass(fark, lab, sira[1])
    D = float(np.hypot(xa - xb, ya - yb))
    if D < 12 or abs(ya - yb) > D * 0.7: return None
    return (xa + xb) / 2, (ya + yb) / 2, D

def dis_kare(f0, yol, bilgi=None):
    """Ayrı verilen tek kareyi (düz mavi zeminli, aynı duruş, ağız açık) 0. karenin hücresine oturtur: mavi zemin atılır, yüz bölgesi
    değişik ölçeklerde 0. karede aranır (şablon eşleme), en iyi ölçek ve konumla hücre boyutunda bir kare döner."""
    import cv2
    H, W = f0.shape[:2]
    a = np.asarray(Image.open(yol).convert('RGB')).astype(np.float32); ton, S, V = ton_s_v(a)
    zemin = (ton >= 195) & (ton <= 240) & (S >= 0.42)
    zemin = ndi.binary_opening(zemin, iterations=2); lab, n = ndi.label(zemin)
    kn = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); zemin = np.isin(lab, kn[kn > 0])
    on = ~ndi.binary_dilation(zemin, iterations=2)
    lab, n = ndi.label(on); alan = ndi.sum(on, lab, range(1, n + 1)); on = lab == (int(np.argmax(alan)) + 1)
    ys, xs = np.where(on); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); bh = y1 - y0
    rgba = np.dstack([a, on.astype(np.float32) * 255]).astype(np.uint8)
    g0 = _gri(f0).astype(np.float32)
    yz = (y0 + int(bh * 0.30), y0 + int(bh * 0.57), x0 + int((x1 - x0) * 0.08), x0 + int((x1 - x0) * 0.86))        # yüz kutusu (kaynakta)
    a0 = f0[..., 3] > 40; h0 = np.where(a0.any(1))[0]; olc0 = (h0.max() - h0.min()) / bh; en = None
    for olc in np.arange(olc0 * 0.88, olc0 * 1.12, olc0 * 0.012):
        kw, kh = max(8, int(rgba.shape[1] * olc)), max(8, int(rgba.shape[0] * olc))
        kk = np.asarray(Image.fromarray(rgba, 'RGBA').resize((kw, kh), Image.LANCZOS))
        gk = _gri(kk).astype(np.float32); t = gk[int(yz[0] * olc):int(yz[1] * olc), int(yz[2] * olc):int(yz[3] * olc)]
        if t.shape[0] >= g0.shape[0] or t.shape[1] >= g0.shape[1]: continue
        r = cv2.matchTemplate(g0, t, cv2.TM_CCOEFF_NORMED); _, p, _, yer = cv2.minMaxLoc(r)
        if en is None or p > en[0]: en = (p, olc, yer[0] - int(yz[2] * olc), yer[1] - int(yz[0] * olc), kk)
    p, olc, ox, oy, kk = en
    out = np.zeros_like(f0); ys2, xs2 = np.where(kk[..., 3] > 0); yy, xx = ys2 + oy, xs2 + ox
    ok = (yy >= 0) & (yy < H) & (xx >= 0) & (xx < W); out[yy[ok], xx[ok]] = kk[ys2[ok], xs2[ok]]
    if bilgi is not None: bilgi.update(dis_olcek=round(float(olc), 4), dis_uyum=round(float(p), 3), dis_konum=(int(ox), int(oy)))
    return out

def agiz_karesi(f0, f1, f2, ayar=None):
    """0. karenin (normal duruş) üzerine 2. karedeki (konuşma) açık ağzı yerleştirir: duruş aynı kalır, yalnız ağız açılır.
    Yüzün yeri göz kırpma karesinden bulunur (gözler); iki karenin yüzleri göz çevresinde birbirine oturtulur; gözlerin altındaki
    en büyük fark bölgesi (ağız) yumuşak kenarlı bir yama olarak aktarılır. Dönen: (kare ya da None, bilgi)."""
    ayar = ayar or {}
    H, W = f0.shape[:2]
    goz = ayar.get('goz') or gozleri_bul(f0, f1)                # goz: elle verilen (orta x, orta y, göz arası uzaklık), hücre koordinatı
    if goz is None: return None, dict(hata='gözler bulunamadı')
    gx, gy, D = goz; g0, g2 = _gri(f0), _gri(f2)
    # yüzleri oturt: göz çevresindeki kutuda en küçük fark veren kaydırma (en uyumlu %70 piksel; ağız ve kaş farkı dışarıda kalır)
    fx0, fx1, fy0, fy1 = int(max(0, gx - D * 1.1)), int(min(W, gx + D * 1.1)), int(max(0, gy - D * 0.7)), int(min(H, gy + D * 0.9))
    def puan(dx, dy):
        sy0, sy1, sx0, sx1 = fy0 - dy, fy1 - dy, fx0 - dx, fx1 - dx
        if sy0 < 0 or sx0 < 0 or sy1 > H or sx1 > W: return None
        d = np.abs(g0[fy0:fy1, fx0:fx1] - g2[sy0:sy1, sx0:sx1]); return float(np.sort(d.ravel())[:int(d.size * 0.7)].mean())
    en = None
    for dy in range(-30, 31, 2):
        for dx in range(-40, 41, 2):
            p = puan(dx, dy)
            if p is not None and (en is None or p < en[0]): en = (p, dx, dy)
    for ddy in (-1, 0, 1):
        for ddx in (-1, 0, 1):
            p = puan(en[1] + ddx, en[2] + ddy)
            if p is not None and p < en[0]: en = (p, en[1] + ddx, en[2] + ddy)
    _, dx, dy = en
    k = np.zeros_like(f2); ys2, xs2 = np.where(f2[..., 3] > 0); yy, xx = ys2 + dy, xs2 + dx
    ok = (yy >= 0) & (yy < H) & (xx >= 0) & (xx < W); k[yy[ok], xx[ok]] = f2[ys2[ok], xs2[ok]]
    # ağız: gözlerin altında, ortada
    fark = ndi.gaussian_filter(np.abs(g0 - _gri(k)), 2.0)
    ara = np.zeros((H, W), bool)
    ara[int(gy + D * ayar.get('ust', 0.45)):int(gy + D * ayar.get('alt', 1.7)), int(max(0, gx - D * ayar.get('en', 0.85))):int(min(W, gx + D * ayar.get('en', 0.85)))] = True
    fa = np.where(ara, fark, 0); my, mx_ = np.unravel_index(np.argmax(fa), fa.shape); tepe = float(fa[my, mx_])
    lab, n = ndi.label(fa > tepe * ayar.get('esik', 0.3)); yama = lab == lab[my, mx_]
    yama = ndi.binary_dilation(ndi.binary_fill_holes(yama), iterations=ayar.get('pay', 4))
    m = np.clip(ndi.gaussian_filter(yama.astype(np.float32), ayar.get('yumusak', 2.5)) * 1.25, 0, 1)[..., None]
    p0 = f0.astype(np.float32); p0[..., :3] *= p0[..., 3:4] / 255; p2 = k.astype(np.float32); p2[..., :3] *= p2[..., 3:4] / 255
    o = p0 * (1 - m) + p2 * m; al = np.maximum(o[..., 3:4], 1); o[..., :3] = np.clip(o[..., :3] * 255 / al, 0, 255)
    yy_, xx_ = np.where(yama)
    return o.astype(np.uint8), dict(goz=(int(gx), int(gy), int(D)), kaydirma=(int(dx), int(dy)), yuz_farki=round(en[0], 2), agiz=(int(xx_.min()), int(yy_.min()), int(xx_.max()), int(yy_.max())), tepe=round(tepe, 1))

def onizle(kareler, yol, zeminler=((60, 110, 200), (255, 246, 228))):
    h, w = kareler[0].shape[:2]
    sayfa = Image.new('RGB', (w * 5, h * 4), zeminler[0])
    for z, zemin in enumerate(zeminler):
        sayfa.paste(Image.new('RGB', (w * 5, h * 2), zemin), (0, z * h * 2))
        for i, k in enumerate(kareler[:10]):
            r = Image.fromarray(k, 'RGBA')
            sayfa.paste(r, ((i % 5) * w, z * h * 2 + (i // 5) * h), r)
    sayfa.save(yol)

if __name__ == '__main__':
    kid = sys.argv[1]
    A.update(AYAR.get(kid, {}))
    im, lab, kut, zemin = ayir('art/kaynak/' + (A['kaynak'] or '%s_kareler.jpg' % kid))
    if len(kut) != 10: raise SystemExit('10 kare bekleniyordu, bulunan: %d' % len(kut))
    ham = [kes_mavi(im, lab, zemin, k) if zemin is not None else kes(im, lab, k) for k in kut]
    kareler, bilgi = hizala(ham)
    h, w = kareler[0].shape[:2]
    print(kid, 'hucre', w, h, 'uyum', [b[4] for b in bilgi])
    # 10. kare: duruş 0. kareyle aynı, yalnız ağız açık (anlatım sırasında yalnız ağız oynasın diye)
    db = {}
    kaynak_kare = dis_kare(kareler[0], 'art/kaynak/' + AGIZ[kid]['dis'], db) if AGIZ.get(kid, {}).get('dis') else kareler[AGIZ.get(kid, {}).get('kaynak', 2)]
    agiz, ab = agiz_karesi(kareler[0], kareler[1], kaynak_kare, AGIZ.get(kid)); ab.update(db)   # ağzın alınacağı kare: varsayılan 2 (konuşma) ya da ayrı verilen resim
    print(kid, 'agiz karesi', ab)
    if agiz is None or AGIZ.get(kid, {}).get('kullanma'): agiz = kareler[0].copy() if agiz is None else agiz; kullan = False
    else: kullan = True
    if kullan: kareler.append(agiz)
    a3 = [Image.fromarray(x, 'RGBA') for x in (kareler[0], agiz, kaynak_kare)]
    dn = Image.new('RGB', (w * 3, h), (255, 246, 228))
    for i, x in enumerate(a3): dn.paste(x, (i * w, 0), x)
    dn.save('shots/agiz_%s.png' % kid)
    if 'goz' in ab:
        gx, gy, D = ab['goz']; kx0, ky0, kx1, ky1 = int(max(0, gx - D * 1.5)), int(max(0, gy - D * 1.1)), int(min(w, gx + D * 1.5)), int(min(h, gy + D * 2.1))
        kay = [Image.fromarray(x, 'RGBA').crop((kx0, ky0, kx1, ky1)) for x in (kareler[0], agiz, kaynak_kare)]
        yz = Image.new('RGB', ((kx1 - kx0) * 3 * 3 + 16, (ky1 - ky0) * 3), (255, 246, 228))
        for i, x in enumerate(kay): x = x.resize(((kx1 - kx0) * 3, (ky1 - ky0) * 3), Image.LANCZOS); yz.paste(x, (i * ((kx1 - kx0) * 3 + 8), 0), x)
        yz.save('shots/yuz_%s.png' % kid)
    serit = Image.new('RGBA', (w * len(kareler), h), (0, 0, 0, 0))
    for i, k in enumerate(kareler): serit.paste(Image.fromarray(k, 'RGBA'), (i * w, 0))
    serit.save('art/%s_serit.webp' % kid, quality=88, method=6)
    # küçük durağan resim (0. kare): seçim ızgarası ve yedek için
    k0 = Image.fromarray(kareler[0], 'RGBA'); k0.thumbnail((220, 220), Image.LANCZOS); k0.save('art/%s.webp' % kid, quality=86, method=6)
    yol = 'art/serit.json'
    meta = json.load(open(yol)) if os.path.exists(yol) else {}
    meta[kid] = {'w': int(w), 'h': int(h), 'n': len(kareler)}
    json.dump(meta, open(yol, 'w'), indent=1, sort_keys=True)
    onizle(kareler, 'shots/kare_%s.png' % kid)
    print(kid, 'serit', os.path.getsize('art/%s_serit.webp' % kid) // 1024, 'KB')
