# Gerçek Android sisteminde (emülatör) deneme: python3 android.py <apk> <görüntü klasörü>
import subprocess,sys,os,time,re
from cdp import Sayfa,betik,yaz,gunluk
Y=os.path.dirname(os.path.abspath(__file__)); P='com.dilprogrami.app'; apk,G=sys.argv[1:3]; os.makedirs(G,exist_ok=True); H=0
def adb(*a,sn=300): r=subprocess.run(['adb',*a],capture_output=True,text=True,timeout=sn); return (r.stdout+r.stderr).strip()
api=adb('shell','getprop','ro.build.version.sdk'); wv=adb('shell','dumpsys','webviewupdate'); print('Android',api,re.findall(r'Current WebView package.*',wv)); print(adb('install','-r',apk))
adb('logcat','-c')
def olay():   # bağlantı koparsa neden: çökme, sistemin kapatması ya da yalnız hata ayıklama köprüsü
    T=adb('logcat','-d','-b','crash')[-2500:]; E=[x for x in adb('logcat','-d','-b','events').split('\n') if re.search(r'am_(proc_died|kill|crash|anr|low_memory|proc_start)|killinfo',x) and (P in x or 'webview' in x or 'lmk' in x or 'killinfo' in x)][-25:]; L=[x for x in adb('logcat','-d').split('\n') if re.search(r'lowmemorykiller|chromium|Zygote.*exited|libprocessgroup|adbd|'+re.escape(P),x)][-60:]
    return 'süreç '+(adb('shell','pidof',P) or 'YOK')+'\nÇÖKME '+T+'\nOLAY '+'\n'.join(E)+'\nGÜNLÜK '+'\n'.join(L)+'\nBELLEK '+adb('shell','cat','/proc/meminfo')[:220]
def kop(t,h,b): print('KOPTU',h); o=olay(); print(o,flush=True); print(('::error title=Android '+api+' koptu::'+str(h)+' | '+o[:3300]).replace('%','%25').replace('\r','').replace('\n','%0A'),flush=True); sys.__excepthook__(t,h,b)
sys.excepthook=kop
def cek(ad): open(f'{G}/{ad}.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout); gunluk(f'{G}/{ad}.png',ad,420)
def ac():
    print(adb('shell','am','start','-W','-n',P+'/.MainActivity')[-200:]); t=time.time()
    while time.time()-t<120:
        pid=adb('shell','pidof',P).split(' ')[0]
        if pid.isdigit():
            adb('forward','--remove-all'); adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid)
            try: return Sayfa(9222,20)
            except Exception as e: print('bekleniyor',e)
        time.sleep(2)
    raise SystemExit('::error title=Android '+api+'::sayfaya bağlanılamadı '+adb('logcat','-d','-t','60')[-1500:].replace('\n','%0A'))
for a in(1,2,3):
    adb('shell','am','force-stop',P); time.sleep(1)
    if a==3: print(adb('shell','run-as',P,'rm','-rf','app_webview'))   # tarayıcı deposu silinir, kopya durur
    s=ac(); H+=yaz('Android '+api,s.calistir(betik(a,'android',Y))); cek(f'android{api}-{a}')
if api=='29':   # eski tarayıcı: ekranlar gözle de bakılsın
    for y,ad in(('["ka"]','ana'),('["ka","dersler","a1","01","1"]','ders'),('["ka","diyalog"]','diyalog'),('["en","kesfet","ev-mutfak"]','kesif'),('["yeni"]','yeni'),('["ka","sozluk","dt"]','sozluk')): s.calistir('UYG.git('+y+');await new Promise(r=>setTimeout(r,1500))'); cek(f'android{api}-{ad}'); ad=='diyalog' and print('::notice title=Android 29 ızgara::'+s.calistir('const g=document.querySelector(".sahneler"),c=getComputedStyle(g);return JSON.stringify({sutun:c.gridTemplateColumns,en:g.getBoundingClientRect().width,kart:g.firstElementChild.getBoundingClientRect().width,minvar:CSS.supports("width","min(1px,2px)"),not:CSS.supports("not (width:min(1px,2px))"),mq:matchMedia("(max-width:364px)").matches,sinif:document.documentElement.className})'))
# yan çevirme: ekran yeniden kurulmamalı
s.calistir('window.__iz=7;UYG.git(["en","kesfet","ev-mutfak"])'); adb('shell','settings','put','system','accelerometer_rotation','0'); adb('shell','settings','put','system','user_rotation','1'); time.sleep(4)
r=s.calistir('return JSON.stringify({iz:window.__iz,en:innerWidth,boy:innerHeight,tasma:document.documentElement.scrollWidth-innerWidth})'); cek(f'android{api}-yan'); print('yan',r)
for i in range(4):   # yan çevirme kapatıyor mu: art arda
    adb('shell','settings','put','system','user_rotation',str(i%2)); time.sleep(2.5); print('çevir',i,adb('shell','pidof',P),flush=True)
# geri tuşu: bir ekran geri gider, uygulama açık kalır
p1=adb('shell','pidof',P); adb('shell','settings','put','system','user_rotation','0'); time.sleep(3); p2=adb('shell','pidof',P)
try: s.calistir('return "1"')
except Exception as e:   # bağlantı koptu: program mı kapandı, yalnız hata ayıklama bağlantısı mı?
    o_=olay(); print('bağlantı koptu',e,'süreç',p1,'→',p2,o_,flush=True)
    if p1!=p2: H+=yaz('Android '+api+' ek',dict(asama='yan-geri',tamam=[],hata=[f'yan çevirince program kapandı {p1} → {p2} '+o_[:3000]]))
    else: print(f'::notice title=Android {api}::hata ayıklama bağlantısı koptu, program açık ({p2}); yeniden bağlanıldı')
    s=ac()
o=s.calistir('return location.hash+"|"+document.title+"|"+document.querySelectorAll(".sahne6").length'); adb('shell','input','keyevent','4'); time.sleep(2); g=s.calistir('return location.hash+"|"+document.title+"|"+document.querySelectorAll(".sahne6").length')
import json; j=json.loads(r); c=adb('logcat','-d','-b','crash'); H+=yaz('Android '+api+' ek',dict(asama='yan-geri',tamam=[f'yan {r}',f'geri {o} → {g}'],hata=([] if j.get('iz')==7 and j['en']>j['boy'] and j['tasma']<=1 else ['yan çevirme '+r])+([] if o!=g and adb('shell','pidof',P) else ['geri tuşu'])+([c[-900:]] if P in c else [])))
sys.exit(1 if H else 0)
