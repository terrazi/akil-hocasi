# ders_ses/kusku[_ad]/ içindeki daha iyi kayıtları yerine koyar; eskisi ders_ses/kusku_eski[_ad]/ içinde saklanır.
import os,glob,shutil
Y='/home/claude/dil/ders_ses/'; n=0; NO={'':0,'_bella':1,'_michael':2,'_emma':3}; YF=open('/home/claude/dil/kabuk/ses/yenile.txt','a')   # pakette yeniden çevrilecekler (pak.py cevir)
for ad in ('','_bella','_michael','_emma'):
    H=Y+'ses'+ad+'/'; E=Y+'kusku_eski'+ad+'/'; os.makedirs(E,exist_ok=True)
    for f in glob.glob(Y+'kusku'+ad+'/*.mp3'):
        b=os.path.basename(f)
        if os.path.exists(H+b) and not os.path.exists(E+b): shutil.copy2(H+b,E+b)
        if not os.path.exists(H+b) or open(H+b,'rb').read()!=open(f,'rb').read(): shutil.copy(f,H+b); n+=1; YF.write(b[:-4]+f' {NO[ad]}\n')
print('yerine konan',n)
