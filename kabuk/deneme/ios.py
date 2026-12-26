# macOS'ta deneme: iPhone ve iPad benzetimcisi. python3 ios.py <program klasörü> <görüntü klasörü>
import subprocess,sys,os,time,json,shutil,re
from cdp import betik,yaz,gunluk
Y=os.path.dirname(os.path.abspath(__file__)); K=os.path.dirname(Y)+'/ios/'; PR,G=[os.path.abspath(x) for x in sys.argv[1:3]]; os.makedirs(G,exist_ok=True); H=0; P='com.dilprogrami.app'
def c(*a,sn=600,**k): r=subprocess.run(a,capture_output=True,text=True,timeout=sn,**k); (r.returncode and print('!',a[:4],r.returncode,(r.stdout+r.stderr)[-1500:])); return r.stdout.strip()
A='/tmp/dilsim/Dil.app'; shutil.rmtree('/tmp/dilsim',ignore_errors=True); os.makedirs(A)
r=subprocess.run(['xcrun','-sdk','iphonesimulator','swiftc','-O','-D','DENEME','-parse-as-library','-target','arm64-apple-ios15.4-simulator','-Xlinker','-dead_strip_dylibs',K+'Dil.swift','-o',A+'/Dil'],capture_output=True,text=True)
if r.returncode: print('::error title=iPhone derleme::'+r.stderr[-3000:].replace('\n','%0A')); sys.exit(1)
r=subprocess.run(['bash',K+'kitaplik.sh',A+'/Dil'],capture_output=True,text=True); print(r.stdout)
if r.returncode: sys.exit(1)
shutil.copy(K+'Info.plist',A); c('plutil','-replace','CFBundleSupportedPlatforms','-json','["iPhoneSimulator"]',A+'/Info.plist'); c('plutil','-replace','DTPlatformName','-string','iphonesimulator',A+'/Info.plist'); shutil.copytree(PR,A+'/program')
for x,b in(('60x60@2x',120),('60x60@3x',180),('76x76@2x~ipad',152),('83.5x83.5@2x~ipad',167)): c('sips','-z',str(b),str(b),K+'simge.png','--out',f'{A}/Simge{x}.png')
c('codesign','-f','-s','-',A)
D=json.loads(c('xcrun','simctl','list','devices','available','-j'))['devices']; T=sorted(((tuple(int(z) for z in re.findall(r'\d+',k.split('.')[-1])),x['name'],x['udid']) for k,v in D.items() if 'iOS' in k for x in v),reverse=True); print(sorted({t[0] for t in T}))
S=[next(t for t in T if 'iPhone' in t[1]),next(t for t in T if 'iPad' in t[1])]; eski=[t for t in T if 'iPhone' in t[1] and t[0][0]<S[0][0][0]]; S=eski[-1:]+S   # önce en eski sürüm
def yasiyor(p):
    try: os.kill(p,0); return True
    except OSError: return False
def neden(b,ud,pid,t):   # yanıt yoksa: çökme kaydı ve sistem günlüğü
    import glob; T=f'süreç {pid} '+('açık' if pid and yasiyor(pid) else 'kapandı')+f', {time.time()-t:.0f} sn\n'; time.sleep(8)
    for f in sorted(glob.glob(os.path.expanduser('~/Library/Logs/DiagnosticReports/*Dil*')),key=os.path.getmtime)[-1:]:
        if os.path.getmtime(f)<t-5: continue
        try:
            j=json.loads(open(f).read().split('\n',1)[1]); im=j.get('usedImages',[]); ip=next((x for x in j.get('threads',[]) if x.get('triggered')),{}); T+=json.dumps({k:j.get(k) for k in('exception','termination','asi','ktriageinfo')},ensure_ascii=False)[:1500]+'\n'+'\n'.join(f"{(im[q['imageIndex']] or {}).get('name','?')} {q.get('symbol','')} +{q.get('symbolLocation',q.get('imageOffset'))}" for q in ip.get('frames',[])[:22])+'\n'
        except Exception as e: T+=f'{f} okunamadı {e} '+open(f).read()[:1500]
    L=c('xcrun','simctl','spawn',ud,'log','show','--last','6m','--style','compact','--predicate','process == "Dil" OR eventMessage CONTAINS "com.dilprogrami.app"',sn=200); L=[x for x in L.split('\n') if re.search(r'error|fault|crash|exit|terminat|watchdog|denied|dyld|Dil\[',x,re.I)]; T+='\n'.join(L[-45:]); print(T)
    print(f'::error title={b} neden::'+T[:3600].replace('%','%25').replace('\r','').replace('\n','%0A'),flush=True)
for sr,ad,ud in S:
    b=f"{ad} iOS {'.'.join(map(str,sr))}"; print('==',b,flush=True); c('xcrun','simctl','boot',ud); c('xcrun','simctl','bootstatus',ud,'-b',sn=900); c('xcrun','simctl','install',ud,A); kisa=re.sub(r'\W+','-',b)
    for a in(1,2,3):
        c('xcrun','simctl','terminate',ud,P) if a>1 else None; time.sleep(2)
        if a==3:
            v=c('xcrun','simctl','get_app_container',ud,P,'data'); shutil.rmtree(v+'/Library/WebKit',ignore_errors=True); shutil.rmtree(v+'/Library/Caches/WebKit',ignore_errors=True); print('tarayıcı deposu silindi',not os.path.exists(v+'/Library/WebKit'))
        j,o='/tmp/dilbetik.js','/tmp/dilsonuc.json'; open(j,'w').write(betik(a,'iphone',Y)); os.path.exists(o) and os.remove(o)
        t=time.time(); z=c('xcrun','simctl','launch',ud,P,env=dict(os.environ,SIMCTL_CHILD_DIL_BETIK=j,SIMCTL_CHILD_DIL_SONUC=o)); pid=int(z.split(':')[-1]) if z.split(':')[-1].strip().isdigit() else 0
        while not os.path.exists(o) and time.time()-t<260:
            time.sleep(1)
            if pid and not yasiyor(pid): time.sleep(3); break
        if not os.path.exists(o): neden(b,ud,pid,t)
        c('xcrun','simctl','io',ud,'screenshot',f'{G}/{kisa}-{a}.png'); gunluk(f'{G}/{kisa}-{a}.png',f'{kisa}-{a}',420); m=open(o,encoding='utf8').read() if os.path.exists(o) else 'yanıt yok'
        try: r=json.loads(m)
        except ValueError: r=dict(asama=a,tamam=[],hata=[m[:1500]])
        H+=yaz(b,r)
    c('xcrun','simctl','shutdown',ud)
sys.exit(1 if H else 0)
