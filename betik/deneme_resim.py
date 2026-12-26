# GitHub denemesinin günlüğündeki görüntü ve dosyaları toplar: python3 deneme_resim.py <çalışma no> <klasör>
import subprocess,sys,re,base64,os,json
D='repos/terrazi/akil-hocasi/actions/'; g=lambda y:subprocess.run(['gh','api',D+y],capture_output=True).stdout.decode('utf8','replace'); K=sys.argv[2]; os.makedirs(K,exist_ok=True)
for j in json.loads(g(f'runs/{sys.argv[1]}/jobs'))['jobs']:
    if j['status']!='completed': continue
    P={}
    for l in g(f"jobs/{j['id']}/logs").split('\n'):
        m=re.search(r'@@DOSYA (\S+) (\d+) (\S+)',l)
        if m: P.setdefault(m[1],{})[int(m[2])]=m[3].strip()
    for a,p in P.items(): open(os.path.join(K,os.path.basename(a)),'wb').write(base64.b64decode(''.join(p[i] for i in sorted(p)))); print(j['name'],a,len(p))
