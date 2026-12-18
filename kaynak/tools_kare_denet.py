# Kesim denetimi: kaynak sayfada karakterin maskesi dışında kalan her yer maviye boyanır (eksik parça ya da artık zemin hemen görünür)
# ve renkli olduğu hâlde maskede olmayan pikseller sayılır. Kullanım: python3 tools_kare_denet.py <id> [<id> ...]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
import tools_kare as T
for kid in sys.argv[1:]:
    T.A.clear(); T.A.update(T.VARSAYILAN); T.A.update(T.AYAR.get(kid, {}))
    im, lab, kut, zemin = T.ayir('art/kaynak/' + (T.A['kaynak'] or '%s_kareler.jpg' % kid))
    a = im.astype(np.float32); mx, mn = a.max(2), a.min(2); kroma = mx - mn
    m = lab > 0
    g = im.astype(np.uint8).copy(); g[~m] = (60, 110, 200)
    Image.fromarray(g).save('shots/denet_%s.png' % kid)
    if zemin is None:
        # renkli ya da koyu olduğu hâlde atılan pikseller (gölge gri ve açık olduğundan buraya girmez)
        belirgin = ((kroma >= 34) | (mx < 120)) & ~m
        l, n = ndi.label(ndi.binary_opening(belirgin, iterations=1)); alan = ndi.sum(belirgin, l, range(1, n + 1)) if n else []
        buyuk = [(int(alan[j]), ndi.center_of_mass(l == j + 1)) for j in range(n) if alan[j] >= 25]
        print(kid, '| atılan belirgin parça sayısı (>=25 piksel):', len(buyuk), [(a_, int(c[1]), int(c[0])) for a_, c in buyuk][:12])
    # maskede kalan nötr açık gri ve yatay parçalar (gölge artığı adayı)
    print(kid, '| kare alanları:', [int((lab == k[4]).sum()) for k in kut])
