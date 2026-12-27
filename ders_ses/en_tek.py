# Belirli İngilizce sözleri verilen ses yazımıyla dört okuyucuda yeniden üretir: DUZ = [(düzenli ifade, eski yazım, yeni yazım)] → ses klasörlerine + yenile.txt. python3 en_tek.py '<json>'
import sys,json,gzip,re,os,shutil,hashlib; Y='/home/claude/dil/ders_ses/'; sys.path.insert(0,Y); DUZ=json.loads(sys.argv[1]); sys.argv=['x']
import kok,en_hakem as E; from en_tam import isle,kirp,u,KISA,UZUN; from en_metin import oku_metni
L=json.load(gzip.open(Y+'uzak/tam/liste.json.gz','rt')); PH=json.load(gzip.open(Y+'ph.json.gz','rt')); NO=dict(heart=0,bella=1,michael=2,emma=3); YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a'); deg=0
for rx,es,ye in DUZ:
    for t in [t for t in PH if re.search(rx,t)]:
        y=[p.replace(es,ye) for p in PH[t]]
        if y==PH[t]: continue
        PH[t]=y; deg+=1
        for ad in L:
            if t not in L[ad]: continue
            ph=y[ad=='emma']; kisa=len(oku_metni(t).split())<=3 and not re.search(r'[.,;:!?…]\s*\S',ph); s=ph.strip(' .,;:!?…“”"') if kisa else (ph if re.search(r'[.!?…]["”)]?$',ph) else ph.rstrip(' ,;:')+'.'); en=(9,)
            for z in(KISA if kisa else UZUN):
                r=kok.ortada(s,ad,z[1],z[0]) if kisa else kok.soyle(s,ad,z)
                if r is None: continue
                f='/tmp/et.mp3'; isle(kirp(r[0],24000),24000,f); q,o,_=E.yargi(t,E.oku(f),es=.03)
                if q<en[0]: en=(q,o[0]); shutil.copy(f,f+'.iyi')
                if q<=.03: break
            h=hashlib.md5(('en'+u(t)+'None').encode()).hexdigest(); shutil.copy(f+'.iyi',Y+('ses/' if ad=='heart' else f'ses_{ad}/')+h+'.mp3'); YN.write(f'{h} {NO[ad]}\n'); print(ad,t[:50],en,flush=True)
json.dump(PH,gzip.open(Y+'ph.json.gz','wt',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print('değişen yazı',deg)
