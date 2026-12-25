# Oku ve dinle fıkralarının metin → ses karması haritası (sesle_ders.py'deki kuralla aynı)
import json,hashlib
from topla import topla
for d in('ka','en'):
  for k in('oku','kesif','yaris'):
    H={}
    for t,_,_ in topla(d,k)[0]: u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; H[t]=hashlib.md5((d+u+'None').encode()).hexdigest()
    json.dump(H,open(f'/home/claude/dil/ders_ses/harita_{d}_{k}.json','w'),ensure_ascii=False); print(d,k,len(H))
