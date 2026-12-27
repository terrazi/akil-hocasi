# Teslim edilen (hata ayıklaması kapalı) APK'yı emülatörde bir insan gibi dener: kurar, açar, kişi oluşturur, derse girer. python3 ac.py <apk> <görüntü klasörü>
import subprocess,sys,os,time,re
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../deneme')); from cdp import gunluk
P='com.dilprogrami.app'; apk,G=sys.argv[1:3]; os.makedirs(G,exist_ok=True); H=[]
def adb(*a,sn=600): r=subprocess.run(['adb',*a],capture_output=True,text=True,timeout=sn,errors='replace'); return (r.stdout+r.stderr).strip()
api=adb('shell','getprop','ro.build.version.sdk'); t=time.time(); k=adb('install','-r',apk); print('kurulum',k,round(time.time()-t),'sn'); time.sleep(20)
if 'Success' not in k: H.append('kurulmadı '+k[-300:])
def cek(ad): open(f'{G}/{ad}.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout); gunluk(f'{G}/{ad}.png',f'teslim{api}-{ad}',420)
def dugumler():
    for _ in range(6):
        adb('shell','uiautomator','dump','/sdcard/u.xml'); x=adb('shell','cat','/sdcard/u.xml')
        L=[(m[1] or m[2],[int(v) for v in re.findall(r'\d+',m[3])]) for m in re.finditer(r'<node[^>]*? text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="([^"]*)"',x)]; L=[y for y in L if y[0]]
        if L: return L
        time.sleep(3)
    return []
def dokun(kalip):
    for _ in range(15):   # yavaş sanal cihazda ekran bilgisi geç gelir: 60 sn'ye kadar beklenir
        L=dugumler(); y=[b for a,b in L if re.search(kalip,a)]
        if y: break
        time.sleep(4)
    if not y: H.append(f'bulunamadı: {kalip} | ekranda: '+' / '.join(a for a,_ in L)[:300]); return
    b=y[0]; adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2)); time.sleep(4)
adb('logcat','-c'); print(adb('shell','am','start','-W','-n',P+'/.MainActivity')[-200:]); 
def ust(): m=re.search(r'(?:topResumedActivity|mResumedActivity)[=:].*?(\S+/\S+)',adb('shell','dumpsys','activity','activities')); return m[1] if m else '?'
def gunce(): print('--- günlük'); print('\n'.join(x[:260] for x in adb('logcat','-d','-v','time').split('\n') if re.search(r'dilprogrami|ActivityManager|ActivityTaskManager|chromium|lowmemorykiller|lmkd|FATAL|Zygote.*exit|Launcher.*(onCreate|start)|START u0',x))[-14000:])
U=[]
for i in range(8): time.sleep(1.5); U.append(ust()+' pid '+(adb('shell','pidof',P) or 'yok'))
print('üstteki ekran',U)
if P not in U[-1]: print('::warning title=Android '+api+' açılış::ana ekran önde: '+' | '.join(U)); gunce(); print(adb('shell','am','start','-W','-n',P+'/.MainActivity')[-200:]); time.sleep(8); U2=ust(); print('yeniden',U2); H+=[] if P in U2 else ['açılmıyor '+U2]
cek('1-acilis'); print([a for a,_ in dugumler()][:12])
dokun('^Başla'); cek('2-kisi'); y=adb('shell','uiautomator','dump','/sdcard/u.xml'); x=adb('shell','cat','/sdcard/u.xml'); m=re.search(r'<node[^>]*class="android.widget.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x)
if m: v=[int(q) for q in m.groups()]; adb('shell','input','tap',str((v[0]+v[2])//2),str((v[1]+v[3])//2)); time.sleep(2); adb('shell','input','text','Deneme'); time.sleep(1); adb('shell','input','keyevent','66'); time.sleep(5)   # Enter: form gönderilir
else: H.append('ad kutusu yok')
cek('3-diller'); dokun('Gürcüce'); cek('4-gurcuce'); dokun('Dersler'); cek('5-dersler'); L=[a for a,_ in dugumler()]; print(L[:20])
if not any(re.search('Ünite|A1|ünite',a) for a in L): H.append('ders listesi görünmedi: '+' / '.join(L)[:200])
c=adb('logcat','-d','-b','crash'); 
if P in c: H.append('ÇÖKME '+c[-800:])
if not adb('shell','pidof',P): H.append('süreç yok')
m=f'Teslim APK Android {api}: '+('sorunsuz' if not H else f'{len(H)} hata'); print(f"::{'error' if H else 'notice'} title={m}::"+(' | '.join(H) or 'kurulum, açılış, kişi, dil, dersler').replace('%','%25').replace('\n','%0A')[:3000],flush=True); sys.exit(bool(H))
