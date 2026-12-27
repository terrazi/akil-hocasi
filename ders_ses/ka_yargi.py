# Var olan Gürcüce sesleri kısıtlı hakemle yeniden yargılar: python3 ka_yargi.py <0|1> → ka_yargi_<p>.json {karma: [fark, duyulan]}   (liste: ka_liste.json [[karma, metin, perde]])
import sys,json,os; sys.path.insert(0,'/home/claude/dil/ders_ses'); import ka_hakem as K; Y=K.Y; p=int(sys.argv[1])
from ka_metin import oku_metni
L=json.load(open(Y+'ka_liste.json')); L.sort(key=lambda q:len(q[1])); RF=Y+f'ka_yargi_{p}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
for i,(h,u,t) in enumerate(L[p::2]):
    if h in R: continue
    f=K.yol(u,t)
    if not f: continue
    q,a=K.yargi(oku_metni(u),K.oku(f),.2); R[h]=[q,a]
    if i%200==0: json.dump(R,open(RF,'w'),ensure_ascii=False)
json.dump(R,open(RF,'w'),ensure_ascii=False); print('bitti',len(R))
