import re,sys
# Kullanım: from ekle import ekle; ekle("ka söz=anlam|kök;…","en …","a2ek12",["a2ek13",…]) → sozluk.txt sonuna ekler, ses sırasına 4 iş koyar (dil klasöründen çalıştır)
def ekle(ka,en,once,yeni):
    for dil,t in (('ka',ka),('en',en)):
        t=';'.join(p.replace('; ',', ') for p in re.split(r';(?=[^;=]*=)',t.replace('\n','')))
        assert all('=' in x for x in t.split(';')),[x for x in t.split(';') if '=' not in x]
        p=f'dersler/{dil}/sozluk.txt'; s=open(p,encoding='utf8').read().rstrip('\n'); open(p,'w',encoding='utf8').write(s+'\n'+t+'\n')
    p='betik/ses_sira.txt'; L=open(p,encoding='utf8').read().split('\n'); i=L.index(f'enkis - {once}')
    y=[f'{a} {n}' for n in yeni for a in ('ka -','ensoz heart','encum heart','enkis -')]; assert not any(k in L for k in y)
    L[i+1:i+1]=y; open(p,'w',encoding='utf8').write('\n'.join(L))
    import subprocess; subprocess.run([sys.executable,'betik/ton_eksik.py'])   # yeni kişilerin sesi atanmış mı?
