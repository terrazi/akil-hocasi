# Penaltı oyunu figürleri: aslan (şut çeken) ve kartal (kaleci) sayfalarını keser.
# Kullanım: python3 -I tools_oyun.py
#   art/kaynak/aslan.jpg  (5x4 duruş, mavi geçişli zemin, çoğu karede top var)
#   art/kaynak/kartal.jpg (5x4 duruş, her karede kale + ağ + top; kaleler piksel düzeyinde aynı çizilmiş)
#   → art/oyun/<ad>.webp (saydam), art/oyun.json (ölçüler ve bağlama noktaları), shots/oyun_aslan.png, shots/oyun_kartal.png (denetim)
# Zemin: mavi baskın pikseller (B−R büyük). Ağ çizgileri de açık mavi olduğu için zeminle birlikte gider.
# Kale direkleri: 20 karenin ortak (oy çokluğu) kalıbından bulunur ve beyaz piksellerden çıkarılır; kartalın direğin önünden geçen
# beyaz parçaları (eldiven, baş) "üstünde ve altında kartal var" kuralıyla geri konur.
import json, os, numpy as np, cv2
from scipy import ndimage as ndi
K = '/home/claude/ders/'; CIK = K + 'art/oyun/'; os.makedirs(CIK, exist_ok=True)
E3 = np.ones((3, 3), np.uint8)

def oku(ad):
    im = cv2.imread(K + 'art/kaynak/%s.jpg' % ad); b, g, r = [im[..., i].astype(np.int16) for i in range(3)]
    return im, b, g, r

def rgba(im, m):
    """Maskeye göre saydam kesim: kenar bandındaki mavi sızıntı en yakın iç renkle değiştirilir, kenar yumuşatılır."""
    m = m.astype(bool); ic = cv2.erode(m.astype(np.uint8), E3, iterations=3).astype(bool)
    if ic.sum() < 50: ic = m
    d, idx = ndi.distance_transform_edt(~ic, return_indices=True)
    yakin = im[idx[0], idx[1]].astype(np.int16); p = im.astype(np.int16)
    sizinti = (p[..., 0] - p[..., 2]) - (yakin[..., 0] - yakin[..., 2])            # B−R, iç renge göre ne kadar mavi
    degis = (~ic) & (d <= 5) & (sizinti > 10)
    cik = im.copy(); cik[degis] = yakin[degis].astype(np.uint8)
    cik[~m & (d <= 6)] = yakin[~m & (d <= 6)].astype(np.uint8)                         # saydam kenarın altındaki renk de iç renk olsun
    a = cv2.GaussianBlur(m.astype(np.uint8) * 255, (0, 0), 0.9).astype(np.float32)
    a = np.clip((a - 70) * (255 / 150.0), 0, 255).astype(np.uint8)
    return np.dstack([cik, a])

def kirp(g4, ek=3):
    ys, xs = np.where(g4[..., 3] > 8); y0, y1, x0, x1 = max(0, ys.min() - ek), min(g4.shape[0], ys.max() + ek + 1), max(0, xs.min() - ek), min(g4.shape[1], xs.max() + ek + 1)
    return g4[y0:y1, x0:x1], x0, y0

def yaz(ad, g4):
    cv2.imwrite(CIK + ad + '.webp', g4, [cv2.IMWRITE_WEBP_QUALITY, 88])
    return os.path.getsize(CIK + ad + '.webp')

BILGI = {'aslan': {}, 'kartal': {}}

# ------------------------------------------------------------------ ASLAN
im, b, g, r = oku('aslan'); H, W = im.shape[:2]; CW, CH = W / 5.0, H / 4.0
zemin = ((b - r) > 52) & (b > g + 12)
on = cv2.morphologyEx((~zemin).astype(np.uint8), cv2.MORPH_OPEN, E3)
n, lab, st, _ = cv2.connectedComponentsWithStats(on, 8)
def hucre_parcalari(rr, cc):
    l = []
    for i in range(1, n):
        cx, cy = st[i, 0] + st[i, 2] / 2.0, st[i, 1] + st[i, 3] / 2.0
        if st[i, 4] > 1200 and int(cx // CW) == cc and int(cy // CH) == rr: l.append(i)
    return sorted(l, key=lambda i: -st[i, 4])
def top_mu(i): return 3000 < st[i, 4] < 4200 and abs(st[i, 2] - st[i, 3]) < 6
# ad: (satır, sütun, top: 'ayri' = ayrı top parçası kareye katılır, 'bitisik' = top aslana değiyor (Hough ile yeri bulunur), None = top atılır)
ASLAN = [('yerlestir', 0, 0, 'bitisik'), ('hazir', 0, 1, 'ayri'), ('kos', 0, 2, 'ayri'), ('geril', 0, 3, 'ayri'), ('vur', 0, 4, 'bitisik'),
         ('savur', 1, 2, None), ('savur2', 1, 3, None), ('izle', 3, 0, None), ('sevin1', 3, 1, None), ('sevin2', 3, 2, None), ('sevin3', 3, 3, None), ('sevin4', 3, 4, None)]
gri = cv2.medianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 5)
def top_bul(x0, y0, x1, y1, par2=30):
    c = cv2.HoughCircles(gri[y0:y1, x0:x1], cv2.HOUGH_GRADIENT, dp=1.2, minDist=80, param1=120, param2=par2, minRadius=29, maxRadius=38)
    return [] if c is None else [(float(x) + x0, float(y) + y0, float(rad)) for x, y, rad in c[0]]
aslan_kare = []
for ad, rr, cc, top in ASLAN:
    p = hucre_parcalari(rr, cc); govde = [i for i in p if not top_mu(i)][0]; toplar = [i for i in p if top_mu(i)]
    m = lab == govde; tx = ty = None
    if top == 'ayri':
        t = toplar[0]; rad = st[t, 2] / 2.0; cx, cy = st[t, 0] + rad - 0.5, st[t, 1] + rad - 0.5
        yy, xx = np.ogrid[:H, :W]; m |= (lab == t) & ((xx - cx) ** 2 + (yy - cy) ** 2 <= (rad + 0.6) ** 2)     # topun altındaki soluk gölge artığı alınmaz
        tx, ty = cx, cy + rad                                                           # top merkezi (x), topun yere değdiği yer (y)
    elif top == 'bitisik':
        x0, y0, w, h = st[govde, :4]; adaylar = top_bul(x0, y0 + h // 2, x0 + w, y0 + h)
        adaylar.sort(key=lambda t: -t[1]); tx, ty = adaylar[0][0], adaylar[0][1] + adaylar[0][2]
        soluk = (b > r + 12) & (np.minimum(np.minimum(b, g), r) > 110); alt = np.zeros((H, W), bool); alt[int(ty) - 16:int(ty) + 12] = True
        yy, xx = np.ogrid[:H, :W]; m &= ~(soluk & alt & ((xx - adaylar[0][0]) ** 2 + (yy - adaylar[0][1]) ** 2 > (adaylar[0][2] + 0.5) ** 2))   # toz ve gölge izleri
    nn2, l2, s2, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8); m = np.isin(l2, [i for i in range(1, nn2) if s2[i, 4] >= 600])
    g4 = rgba(im, m); g4, x0, y0 = kirp(g4)
    x, y, w, h = st[govde, :4]
    if tx is None: bag = (None, y + h - y0)                                        # topsuz kare: yer çizgisi = ayak altı
    else: bag = (tx - x0, ty - y0)
    aslan_kare.append((ad, g4, bag, x - x0, w)); print('aslan', ad, g4.shape[1], 'x', g4.shape[0], 'bağ', bag, 'boyut', yaz('aslan_' + ad, g4))
# top: 'hazir' karesindeki ayrı top
t = [i for i in hucre_parcalari(0, 1) if top_mu(i)][0]; rad = st[t, 2] / 2.0; yy, xx = np.ogrid[:H, :W]
tg, _, _ = kirp(rgba(im, (lab == t) & ((xx - (st[t, 0] + rad - 0.5)) ** 2 + (yy - (st[t, 1] + rad - 0.5)) ** 2 <= (rad + 0.6) ** 2)), 2); print('top', tg.shape, yaz('top', tg)); BILGI['top'] = {'w': int(tg.shape[1]), 'h': int(tg.shape[0])}
# bağlama noktası: toplu karelerde topun merkezi ve yer; topsuz karelerde gövdenin sol kenarı topun 213 piksel solunda (vuruş karesindeki gibi)
VUR_SOL = [bag[0] - sol for ad, g4, bag, sol, w in aslan_kare if ad == 'vur'][0]
KAY = {'savur': 0, 'savur2': 6, 'izle': -40, 'sevin1': -70, 'sevin2': -60, 'sevin3': -50, 'sevin4': -60}
for ad, g4, bag, sol, w in aslan_kare:
    ox = bag[0] if bag[0] is not None else sol + VUR_SOL - KAY.get(ad, 0)
    BILGI['aslan'][ad] = {'w': int(g4.shape[1]), 'h': int(g4.shape[0]), 'ox': round(float(ox), 1), 'oy': round(float(bag[1]), 1)}

# ------------------------------------------------------------------ KARTAL
im, b, g, r = oku('kartal'); H, W = im.shape[:2]
mx, mn = np.maximum(np.maximum(b, g), r), np.minimum(np.minimum(b, g), r)
zemin = ((b - r) > 60) & (b > g + 14); on = ~zemin
beyaz = (mn > 110) & ((mx - mn) < 95) & (b >= r - 6) & on                           # direk, beyaz tüy, açık eldiven, topun beyazı
XS = [80, 583, 1087, 1590, 2093]; YS = [69, 424, 781, 1139]
def org(rr, cc): return XS[cc], (80 if (rr, cc) == (0, 3) else YS[rr])             # kalenin sol üst köşesi (üst direğin başı)
X0, X1, Y0, Y1 = -78, 436, -66, 292                                                # kaleye göre hücre penceresi
def pencere(a, rr, cc):
    ox, oy = org(rr, cc); x0 = ox + X0
    return a[oy + Y0:oy + Y1, x0:ox + X1] if x0 >= 0 else np.pad(a[oy + Y0:oy + Y1, 0:ox + X1], ((0, 0), (-x0, 0)) + ((0, 0),) * (a.ndim - 2))
yig_on = np.array([pencere(on, rr, cc) for rr in range(4) for cc in range(5)]).mean(0)
yig_bz = np.array([pencere(beyaz, rr, cc) for rr in range(4) for cc in range(5)]).mean(0)
kalip = ((yig_on >= 0.7) & (yig_bz >= 0.55)).astype(np.uint8)
nk, lk, sk, _ = cv2.connectedComponentsWithStats(kalip, 8); kalip = (lk == 1 + int(np.argmax(sk[1:, 4]))).astype(np.uint8)   # kale çerçevesi
# arka alt direğin ortası çoğu karede kartalın arkasında kaldığı için oy çokluğuna girmez: aynı satırlarda iki uç birleştirilir
alt_sat = [y for y in range(kalip.shape[0] // 2, kalip.shape[0]) if kalip[y].sum() > 120]
for y in alt_sat:
    xs = np.where(kalip[y, 100:420] > 0)[0]
    if len(xs): kalip[y, 100 + xs.min():100 + xs.max() + 1] = 1
kalip_g = cv2.dilate(kalip, E3, iterations=2).astype(bool)
def kosu(a, eksen):
    """Her pikselin içinde bulunduğu kesintisiz dizinin uzunluğu (eksen 0: dikey, 1: yatay)."""
    a = a.astype(np.int32)
    def ileri(x):
        c = np.cumsum(x, axis=eksen); z = np.maximum.accumulate(np.where(x == 0, c, 0), axis=eksen); return c - z
    return (ileri(a) + np.flip(ileri(np.flip(a, eksen)), eksen) - 1) * (a > 0)
def say(a, eksen, ters):
    """Pikselde biten kesintisiz dizinin uzunluğu (ters: öbür yönden sayılır)."""
    a = a.astype(np.int32)
    if ters: a = np.flip(a, eksen)
    c = np.cumsum(a, axis=eksen); z = np.maximum.accumulate(np.where(a == 0, c, 0), axis=eksen); r_ = (c - z) * (a > 0)
    return np.flip(r_, eksen) if ters else r_
# çerçevenin yatay ve dikey parçaları (geri koyma yönü için)
yatay = cv2.morphologyEx(kalip, cv2.MORPH_OPEN, np.ones((1, 60), np.uint8)); yatay = cv2.dilate(yatay, E3, iterations=2).astype(bool)
dikey = kalip_g & ~yatay
cv2.imwrite(K + 'shots/_kalip.png', kalip * 255)
# ad: (satır, sütun, top: 'tut' kareye katılır, 'sil' atılır, 'ayna' atılır ve topun kapattığı yer karşı taraftan aynalanarak doldurulur)
KARTAL = [('hazir', 1, 2, 'ayna'), ('kurtar_ust', 0, 3, 'tut'), ('kurtar_orta', 0, 0, 'tut'), ('kurtar_alt', 0, 2, 'tut'), ('tut', 0, 4, 'tut'), ('ayak', 1, 4, 'tut'),
          ('yumruk', 0, 1, 'sil'), ('uzan', 2, 2, 'sil'), ('ters', 2, 1, 'sil'), ('uzan_alt', 3, 1, 'sil'),
          ('uzgun_otur', 2, 3, 'sil'), ('uzgun_diz', 3, 2, 'sil'), ('uzgun_yat', 3, 3, 'sil'), ('uzgun_bak', 3, 4, 'sil')]
grik = cv2.medianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 5)
KUYRUK_SIL = {'uzgun_bak': [(228, 258, 254, 291, 105), (272, 288, 292, 304, 105), (204, 278, 250, 306, 80)], 'ayak': [(184, 278, 244, 304, 88)], 'uzgun_otur': [(161, 292, 200, 330, 88), (163, 296, 197, 330, 60)]}
def kartal_kes(ad, rr, cc, top):
    p = pencere(im, rr, cc).copy(); o = pencere(on, rr, cc).copy(); bz = pencere(beyaz, rr, cc); gp = pencere(grik, rr, cc)
    c = cv2.HoughCircles(gp, cv2.HOUGH_GRADIENT, dp=1.2, minDist=60, param1=110, param2=20, minRadius=30, maxRadius=37)
    daire = None
    if c is not None:
        # en iyi aday: içi top gibi (beyaz + siyah) olan daire
        en = -1
        for x, y, rad in c[0]:
            yy, xx = np.ogrid[:p.shape[0], :p.shape[1]]; d = (xx - x) ** 2 + (yy - y) ** 2 <= (rad - 2) ** 2
            if d.sum() < 100: continue
            ic = p[d].astype(np.int16); renkli = ((ic.max(1) - ic.min(1)) > 60).mean(); dolu = o[d].mean()
            parlak = (ic.min(1) > 170).mean(); koyu = (ic.max(1) < 70).mean()              # top: çoğu beyaz, bir kısmı siyah
            puan = dolu - 2.5 * renkli + (0.6 if 0.2 < parlak < 0.9 and 0.05 < koyu < 0.6 else -1)
            if puan > en: en, daire = puan, (float(x), float(y), float(rad))
        if en < 0.9:
            print('   top bulunamadı (%s): en iyi puan %.2f' % (ad, en), [tuple(np.round(t).astype(int)) for t in c[0][:6]]); daire = None
    yy, xx = np.ogrid[:p.shape[0], :p.shape[1]]
    disk = lambda ek: (xx - daire[0]) ** 2 + (yy - daire[1]) ** 2 <= (daire[2] + ek) ** 2
    m = o.copy()
    # kale çerçevesi: kalıbın üstündeki beyaz pikseller. Beyaz bir kartal parçası (kuyruk tüyü, eldiven, baş) direğin önünden geçiyorsa oradaki
    # beyaz şerit direkten kalındır; yalnız direk kalınlığındaki beyaz şeritler çıkarılır.
    bzo = bz & o
    # beyaz şerit direğin İKİ yanına da taşıyorsa (yatay direkte hem üstüne hem altına) kartalın parçasıdır ve kalır; tek yanına değiyorsa
    # direk parçası sayılır (tüy ucu direğin kenarında düz biter, dışarı taşan basamak oluşmaz).
    def iki_yan(eksen):
        return (say(bzo, eksen, False) > say(kalip_g, eksen, False) + 2) & (say(bzo, eksen, True) > say(kalip_g, eksen, True) + 2)
    cikan = kalip_g & bzo & ((yatay & ~iki_yan(0)) | (dikey & ~iki_yan(1)))
    m &= ~cikan
    if daire and top != 'tut': m &= ~disk(3)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, E3)
    renkli = (m > 0) & ~bz
    nn, ll, ss, _ = cv2.connectedComponentsWithStats(m, 8)
    en = max(range(1, nn), key=lambda i: (renkli & (ll == i)).sum()); govde = ll == en
    if daire and top == 'tut': govde |= disk(-0.5)
    govde = ndi.binary_fill_holes(govde) & (govde | (pencere(on, rr, cc) & ~cikan) | (disk(-0.5) if (daire and top == 'tut') else False))
    nn, ll, ss, _ = cv2.connectedComponentsWithStats(govde.astype(np.uint8), 8); govde = ll == (1 + int(np.argmax(ss[1:, 4])))
    if daire and top == 'tut': govde |= disk(-0.5)
    # arka alt direğin önünde kalıp parçalanan kuyruk tüyü artıkları (elle işaretli dikdörtgenler, pencere koordinatı): açık renkli pikseller atılır
    for x0_, y0_, x1_, y1_, esik_ in KUYRUK_SIL.get(ad, []):
        acik_r = np.zeros_like(govde); acik_r[y0_:y1_, x0_:x1_] = True
        ic_dolu = ndi.binary_fill_holes(govde & ~(acik_r & (pencere(mn, rr, cc) > esik_)))
        govde &= ic_dolu & ~(acik_r & (pencere(mn, rr, cc) > esik_) & ~ndi.binary_erosion(ic_dolu, iterations=6))
    nn, ll, ss, _ = cv2.connectedComponentsWithStats(govde.astype(np.uint8), 8); govde = ll == (1 + int(np.argmax(ss[1:, 4])))
    if daire and top == 'tut': govde |= disk(-0.5)
    govde = cv2.medianBlur(govde.astype(np.uint8) * 255, 5) > 127                         # tek tük çıkıntı ve çentikler
    if top == 'ayna' and daire:
        # gövde ekseni: baş ve gövdenin yatay ortası; topun kapattığı bölgeye eksenin öbür yanındaki görüntü aynalanır
        xs = np.where(govde.any(0))[0]; eksen = (xs.min() + xs.max() + 2 * daire[2] * 0) / 2.0
        sol_uc, sag_uc = xs.min(), xs.max(); eksen = (sol_uc + (2 * daire[0] - sol_uc if False else sag_uc)) / 2.0
        ayna_p = p[:, ::-1]; ayna_m = govde[:, ::-1]; Wp = p.shape[1]
        return p, govde, daire, ('ayna', ayna_p, ayna_m)
    return p, govde, daire, None

kartal_kare = []
for ad, rr, cc, top in KARTAL:
    p, m, daire, ek = kartal_kes(ad, rr, cc, top)
    if ek:
        # simetri ekseni: sol eldivenin en sol ucu ile sağ eldivenin (topun üstündeki) en sağ ucu, topun üst hizasının yukarısında ölçülür
        ust = m.copy(); ust[int(daire[1] - daire[2]) - 4:] = False; xs = np.where(ust.any(0))[0]; eksen = (xs.min() + xs.max()) / 2.0
        Wp = p.shape[1]; kay = int(round(2 * eksen - (Wp - 1)))                       # aynalanmış görüntüyü eksene oturtan kaydırma
        M = np.float32([[1, 0, kay], [0, 1, 0]]); ap = cv2.warpAffine(ek[1], M, (Wp, p.shape[0])); am = cv2.warpAffine(ek[2].astype(np.uint8), M, (Wp, p.shape[0])) > 0
        yy, xx = np.ogrid[:p.shape[0], :p.shape[1]]; bolge = ((xx - daire[0]) ** 2 + (yy - daire[1]) ** 2 <= (daire[2] + 7) ** 2)
        # topun ve hareket çizgilerinin olduğu yan: eksenin sağında, topun üst hizasından aşağısı karşı taraftan alınır
        yan = np.zeros_like(m); yan[int(daire[1] - daire[2]) - 26:, int(daire[0] - daire[2]) - 46:] = True
        yan &= (xx > eksen + 58)
        p = p.copy(); p[yan] = ap[yan]; m = m.copy(); m[yan] = am[yan]
        print('  ayna ekseni', eksen)
    g4 = rgba(p, m); g4, x0, y0 = kirp(g4)
    bil = {'w': int(g4.shape[1]), 'h': int(g4.shape[0]), 'kx': int(x0 + X0), 'ky': int(y0 + Y0)}                # kalenin sol üst köşesine göre konum
    if daire: bil['tx'], bil['ty'], bil['tr'] = round(float(daire[0] - x0), 1), round(float(daire[1] - y0), 1), round(float(daire[2]), 1)
    BILGI['kartal'][ad] = bil; kartal_kare.append((ad, g4, bil)); print('kartal', ad, g4.shape[1], 'x', g4.shape[0], bil, 'boyut', yaz('kartal_' + ad, g4))
BILGI['kale'] = {'w': 402, 'h': 231, 'ic_x0': 12, 'ic_x1': 390, 'ic_y0': 12}
json.dump(BILGI, open(K + 'art/oyun.json', 'w'), ensure_ascii=False, indent=1)

# ------------------------------------------------------------------ denetim sayfaları (çim yeşili ve koyu zemin üzerinde)
def sayfa(kareler, ad, sut=4, hucre=(360, 360)):
    sat = (len(kareler) + sut - 1) // sut; S = np.zeros((sat * hucre[1], sut * hucre[0] * 2, 3), np.uint8)
    for yari, renk in enumerate([(70, 150, 60), (40, 30, 30)]):
        S[:, yari * sut * hucre[0]:(yari + 1) * sut * hucre[0]] = renk
        for i, (isim, g4, bil) in enumerate(kareler):
            x = yari * sut * hucre[0] + (i % sut) * hucre[0] + (hucre[0] - g4.shape[1]) // 2; y = (i // sut) * hucre[1] + hucre[1] - g4.shape[0] - 8
            a = g4[..., 3:4].astype(np.float32) / 255; bolge = S[y:y + g4.shape[0], x:x + g4.shape[1]]; bolge[:] = (g4[..., :3] * a + bolge * (1 - a)).astype(np.uint8)
            cv2.putText(S, isim, ((yari * sut + i % sut) * hucre[0] + 6, (i // sut) * hucre[1] + 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
    cv2.imwrite(K + 'shots/' + ad, S)
sayfa([(a, g, None) for a, g, bag, sol, w in aslan_kare], 'oyun_aslan.png', 4, (330, 345))
sayfa(kartal_kare, 'oyun_kartal.png', 5, (340, 320))
print('toplam boyut (KB):', sum(os.path.getsize(CIK + f) for f in os.listdir(CIK)) // 1024)
