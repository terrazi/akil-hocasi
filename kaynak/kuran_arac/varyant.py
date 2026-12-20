import sync, json, sys
a,lam,sg,ad=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
out={}
for n in range(1,115):
    s=sync.hizala(n,a=a,lam=lam,sg=sg)
    if 'hata' in s: out[str(n)]={'hata':s['hata']}; continue
    out[str(n)]={k:s[k] for k in ('N','M','bes','bas','bit','b','lo','hi','conf','cv')}
json.dump(out,open(f'/home/claude/ses_isle/sync/v_{ad}.json','w'))
print('bitti',ad)
