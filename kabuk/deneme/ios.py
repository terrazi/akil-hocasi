# macOS'ta deneme: iPhone ve iPad benzetimcisi. python3 ios.py <program klasörü> <görüntü klasörü>
import subprocess,sys,os,time,json,shutil,re
from cdp import betik,yaz,gunluk
Y=os.path.dirname(os.path.abspath(__file__)); K=os.path.dirname(Y)+'/ios/'; PR,G=[os.path.abspath(x) for x in sys.argv[1:3]]; os.makedirs(G,exist_ok=True); H=0; P='com.dilprogrami.app'
def c(*a,sn=600,**k): r=subprocess.run(a,capture_output=True,text=True,timeout=sn,**k); (r.returncode and print('!',a[:4],r.returncode,(r.stdout+r.stderr)[-1500:])); return r.stdout.strip()
A='/tmp/dilsim/Dil.app'; shutil.rmtree('/tmp/dilsim',ignore_errors=True); os.makedirs(A)
r=subprocess.run(['xcrun','-sdk','iphonesimulator','swiftc','-O','-D','DENEME','-parse-as-library','-target','arm64-apple-ios15.4-simulator',K+'Dil.swift','-o',A+'/Dil'],capture_output=True,text=True)
if r.returncode: print('::error title=iPhone derleme::'+r.stderr[-3000:].replace('\n','%0A')); sys.exit(1)
shutil.copy(K+'Info.plist',A); c('plutil','-replace','CFBundleSupportedPlatforms','-json','["iPhoneSimulator"]',A+'/Info.plist'); c('plutil','-replace','DTPlatformName','-string','iphonesimulator',A+'/Info.plist'); shutil.copytree(PR,A+'/program')
for x,b in(('60x60@2x',120),('60x60@3x',180),('76x76@2x~ipad',152),('83.5x83.5@2x~ipad',167)): c('sips','-z',str(b),str(b),K+'simge.png','--out',f'{A}/Simge{x}.png')
c('codesign','-f','-s','-',A)
D=json.loads(c('xcrun','simctl','list','devices','available','-j'))['devices']; T=sorted(((tuple(int(z) for z in re.findall(r'\d+',k.split('.')[-1])),x['name'],x['udid']) for k,v in D.items() if 'iOS' in k for x in v),reverse=True); print(sorted({t[0] for t in T}))
S=[next(t for t in T if 'iPhone' in t[1]),next(t for t in T if 'iPad' in t[1])]; eski=[t for t in T if 'iPhone' in t[1] and t[0][0]<S[0][0][0]]; S+=eski[-1:]
for sr,ad,ud in S:
    b=f"{ad} iOS {'.'.join(map(str,sr))}"; print('==',b,flush=True); c('xcrun','simctl','boot',ud); c('xcrun','simctl','bootstatus',ud,'-b',sn=900); c('xcrun','simctl','install',ud,A); kisa=re.sub(r'\W+','-',b)
    for a in(1,2,3):
        c('xcrun','simctl','terminate',ud,P) if a>1 else None; time.sleep(2)
        if a==3:
            v=c('xcrun','simctl','get_app_container',ud,P,'data'); shutil.rmtree(v+'/Library/WebKit',ignore_errors=True); shutil.rmtree(v+'/Library/Caches/WebKit',ignore_errors=True); print('tarayıcı deposu silindi',not os.path.exists(v+'/Library/WebKit'))
        j,o='/tmp/dilbetik.js','/tmp/dilsonuc.json'; open(j,'w').write(betik(a,'iphone',Y)); os.path.exists(o) and os.remove(o)
        c('xcrun','simctl','launch',ud,P,env=dict(os.environ,SIMCTL_CHILD_DIL_BETIK=j,SIMCTL_CHILD_DIL_SONUC=o)); t=time.time()
        while not os.path.exists(o) and time.time()-t<260: time.sleep(1)
        c('xcrun','simctl','io',ud,'screenshot',f'{G}/{kisa}-{a}.png'); gunluk(f'{G}/{kisa}-{a}.png',f'{kisa}-{a}',420); m=open(o,encoding='utf8').read() if os.path.exists(o) else 'yanıt yok'
        try: r=json.loads(m)
        except ValueError: r=dict(asama=a,tamam=[],hata=[m[:1500]])
        H+=yaz(b,r)
    c('xcrun','simctl','shutdown',ud)
sys.exit(1 if H else 0)
