import re
for L in open('/tmp/d.txt'):
    if 'HATA' in L: print(L.strip())
    if 'sözlükte' in L: print(L[:3], ' '.join(w for t in re.findall(r"'([^']*)'|\"([^\"]*)\"",L) for w in t if w and not w.startswith('-') and re.search(r'[ა-ჰa-z]{3}',w)))
