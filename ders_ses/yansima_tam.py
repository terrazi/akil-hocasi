# Dört ana okuyucuda "Shh / Zzz" geçen sözler (yansima.py'nin kok.py sürümü). tam_al.py yaz'dan SONRA çalıştırılır; yenile.txt ile pakete girer.
import sys,json,gzip,hashlib,shutil,os; Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); sys.argv=['x']
import kok,es_yap as E,en_hakem as H; from yansima import RX,bol,unsuz,kur; from en_tam import isle,kirp,u
L=json.load(gzip.open(Y+'uzak/tam/liste.json.gz','rt')); NO=dict(heart=0,bella=1,michael=2,emma=3); YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a')
for ad in L:
    for t in L[ad]:
        if not RX.search(t) or t in('sh','th'): continue
        P=[]
        for tur,q in bol(t):
            if tur=='s':
                p=E.yazim(q)['gb' if ad=='emma' else 'us']
                if not any(c.isalpha() for c in p): continue
                P.append((kirp(kok.soyle(p if p[-1] in '.!?' else p+'.',ad,.92)[0],24000),.85))
            else: P.append((unsuz(kok.soyle('wˈɪʃ.' if tur=='S' else 'bˈʌz.',ad,.8)[0],.75 if tur=='S' else 1.0),.4 if tur=='S' else .5))
        h=hashlib.md5(('en'+u(t)+'None').encode()).hexdigest(); f='/tmp/yt.mp3'; isle(kur(P),24000,f); y=Y+('ses/' if ad=='heart' else f'ses_{ad}/')+h+'.mp3'; e=os.path.exists(y); shutil.copy(f,y); YN.write(f'{h} {NO[ad]}\n'); print(ad,t[:60],'→',H.dinle(H.pk(),H.oku(f))[:70],'' if e else '(yeni)',flush=True)
