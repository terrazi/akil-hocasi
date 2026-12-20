import json, re, os, sys
Q=json.load(open('/home/claude/kuran_kaynak/qj/x/package/dist/quran.json',encoding='utf-8'))
OK=json.load(open('/home/claude/kuran_kaynak/okunus_son.json',encoding='utf-8'))['okun']
ed={}
for k,f in (('dv','tur-diyanetvakfi'),('di','tur-diyanetisleri'),('eh','tur-elmalilihamdiya')):
    d=json.load(open(f'/home/claude/kuran_kaynak/fawaz/{f}.json',encoding='utf-8'))['quran']
    ed[k]={(v['chapter'],v['verse']):re.sub(r'\s+',' ',v['text']).strip() for v in d}
ZAMAN=None
if len(sys.argv)>1 and os.path.exists(sys.argv[1]): ZAMAN=json.load(open(sys.argv[1]))
os.makedirs('/home/claude/ses_isle/kuran/ayet',exist_ok=True)
tot=0
for c in Q:
    n=c['id']; N=len(c['verses'])
    ar=[re.sub(r'\s+',' ',v['text']).strip() for v in c['verses']]
    ok=[OK[f'{n}:{i}'] for i in range(1,N+1)]
    m={k:[ed[k][(n,i)] for i in range(1,N+1)] for k in ed}
    assert all(ar) and all(ok) and all(all(x) for x in m.values()),n
    o={'a':ar,'o':ok,'m':m}
    if ZAMAN and str(n) in ZAMAN: o.update(ZAMAN[str(n)])
    js='window.KD_AYET['+str(n)+']='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n'
    p=f'/home/claude/ses_isle/kuran/ayet/{n:03d}.js'
    open(p,'w',encoding='utf-8').write(js); tot+=len(js.encode())
print('yazıldı',tot/1e6,'MB')
