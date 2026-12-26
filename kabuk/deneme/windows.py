# Gerçek Windows'ta deneme: python windows.py <Kurulum.exe> <görüntü klasörü>
import subprocess,sys,os,time,shutil,json,winreg,urllib.request
from cdp import Sayfa,betik,yaz,gunluk
sys.stdout.reconfigure(encoding='utf8'); Y=os.path.dirname(os.path.abspath(__file__)); K,G=sys.argv[1:3]; os.makedirs(G,exist_ok=True); H=0; L=os.environ['LOCALAPPDATA']; U=L+r'\Programs\DilProgrami'; V=L+r'\DilProgrami'
def wv():
    for k,y in((winreg.HKEY_LOCAL_MACHINE,r'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'),(winreg.HKEY_CURRENT_USER,r'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}')):
        try: return winreg.QueryValueEx(winreg.OpenKey(k,y),'pv')[0]
        except OSError: pass
print('WebView2',wv())
if not wv():   # deneme bilgisayarında bileşen yoksa Microsoft'un kendi kurucusu
    urllib.request.urlretrieve('https://go.microsoft.com/fwlink/p/?LinkId=2124703','wv2.exe'); subprocess.run(['wv2.exe','/silent','/install'],timeout=600); print('kuruldu',wv())
t=time.time(); r=subprocess.run([K,'/S'],timeout=600).returncode; print('kurulum',r,round(time.time()-t,1),'sn'); E=U+r'\DilProgrami.exe'; D=sum(len(f) for _,_,f in os.walk(U)); kisayol=[x for x in os.listdir(os.path.join(os.environ['USERPROFILE'],'Desktop')) if x.endswith('.lnk')]
H+=yaz('Windows kurulum',dict(asama='kurulum',tamam=[f'kod {r}',f'dosya {D}',f'kısayol {kisayol}',f'WebView2 {wv()}'],hata=[] if r==0 and os.path.isfile(E) and D>50 and kisayol else ['kurulum eksik']))
def islev():   # programın çağırdığı her .NET işlevi bu Windows'ta var mı (mono, .NET Framework'te olmayanı da derliyor: TrimStart(char) sayfayı açtırmamıştı)
    ps="$m=[Reflection.Assembly]::LoadFrom('"+E+"').ManifestModule;$n=0;for($i=1;$i -lt 5000;$i++){try{$x=$m.ResolveMember(0x0A000000+$i);$n++}catch{$h=$_.Exception;while($h.InnerException){$h=$h.InnerException};if($h -is [ArgumentOutOfRangeException]){break};'EKSIK '+$h.GetType().Name+' '+$h.Message}};'SAYI '+$n"
    r=subprocess.run(['powershell','-NoProfile','-Command',ps],capture_output=True,timeout=120); T=(r.stdout+r.stderr).decode('utf8','replace').split('\n'); T=[x.strip() for x in T if x.strip()]; print(T); n=[x for x in T if x.startswith('SAYI')]; h=[x[:200] for x in T if not x.startswith('SAYI')]
    return yaz('Windows işlevler',dict(asama='işlevler',tamam=n,hata=h if n and int(n[0][5:])>50 else h+['denetim çalışmadı']))
H+=islev()
def ekran(ad):
    try: from PIL import ImageGrab; ImageGrab.grab().save(f'{G}/{ad}.png'); gunluk(f'{G}/{ad}.png',ad,1000)
    except Exception as e: print('görüntü',e)
def pencereler(): return subprocess.run('tasklist /v /fi "imagename eq DilProgrami.exe" /fo list',shell=True,capture_output=True).stdout.decode('utf8','replace')
def oku(n=2500):
    try: return open(V+r'\gunluk.txt',encoding='utf8',errors='replace').read()[:n]
    except OSError as e: return 'günlük yok '+str(e)
shutil.rmtree(V,ignore_errors=True)
for a in(1,2,3):
    if a==3:
        for _ in range(30):
            shutil.rmtree(V+r'\tarayici',ignore_errors=True)
            if not os.path.exists(V+r'\tarayici'): break
            time.sleep(1)
        print('tarayıcı deposu silindi',not os.path.exists(V+r'\tarayici'))
    p=subprocess.Popen([E,'--deneme'])
    try: s=Sayfa(9222,90)
    except Exception as e: ekran('windows-hata'); print(f'::error title=Windows aşama {a}::{e} çıkış {p.poll()} {pencereler()[:600]}'.replace('\r','').replace('\n','%0A')); sys.exit(1)
    h=yaz('Windows',s.calistir(betik(a,'windows',Y))); H+=h; print(oku()) if h else None; s.goruntu(f'{G}/windows-{a}.png'); ekran(f'windows-pencere-{a}')
    subprocess.run(['taskkill','/im','DilProgrami.exe'],capture_output=True)   # pencereyi kapat düğmesi gibi
    try: k=p.wait(25)
    except subprocess.TimeoutExpired: k='kapanmadı'; H+=1; print('::error title=Windows::pencere kapanmadı'); p.kill()
    print('kapanış',k,'kayıt',os.path.getsize(V+r'\kayit.json') if os.path.exists(V+r'\kayit.json') else None); time.sleep(3)
subprocess.run([U+r'\Kaldir.exe','/S'],timeout=300); time.sleep(8); H+=yaz('Windows kaldırma',dict(asama='kaldırma',tamam=[f'program klasörü duruyor mu {os.path.exists(E)}',f'kayıt duruyor mu {os.path.exists(V+chr(92)+"kayit.json")}'],hata=['program kalkmadı'] if os.path.exists(E) else []))
sys.exit(1 if H else 0)
