# "Gemini resimleri.bat" üretir: python3 indirici/gemini_yap.py [atlanacak sözcük listesi dosyası]
import json,re,sys
D='/home/claude/dil/'; R=json.load(open(D+'sozluk/eksik.json')); AT=set(open(sys.argv[1]).read().split('\n')) if len(sys.argv)>1 else set()
DZ={'küçük':'Masada minicik kırmızı elma, yanında ondan daha büyük bir kahve fincanı','kısa':'Düz zeminde açıla açıla kısacık kalmış, küçücük sarı kurşun kalem','ince':'Masada yatan incecik mavi kitap, yandan','boş':'Bomboş, kuru cam bardak','kirli':'Çamur içinde kalmış beyaz spor ayakkabı','eski':'Yıpranmış, burnu açılmış eski kahverengi deri ayakkabı','kapalı':'Kapalı duran kırmızı ev kapısı','kuru':'İpte asılı kupkuru yeşil havlu, güneşli hava','alçak':'Çocuğun ancak dizine gelen alçak taş duvar, yanında çocuk','hafif':'Gülümseyen adam, açık avucunda tek bir kuş tüyü','kırık':'Üç parçaya ayrılmış kırık beyaz tabak','mutsuz':'Üzgün çocuk, gökyüzüne kaçan kırmızı balonunun ardından bakıyor','aydınlık':'Gündüz, güneş ışığıyla dolu aydınlık oda','dışarıda':'Turuncu kedi evin dışında, camdan içeri bakıyor','dağınık':'Açık çekmecede karmakarışık, üst üste atılmış renkli çoraplar','dalgalı saç':'Omuzdan aşağı inen dalgalı kahverengi saç, arkadan','büyük':'Masada kocaman kırmızı elma, yanında ondan küçük kalan bir kahve fincanı'}
SIRA='ZEKP'; L=[]
for s in open(D+'gorsel/tarif2/hepsi.txt',encoding='utf8'):
    s=s.rstrip('\n')
    if s[:1]=='#': b,k=s[2:].split('|'); continue
    if '|' in s and k in SIRA:
        a,t=s.split('|',1); A=[x.strip() for x in a.split(' + ')]
        if not any(x in R and x not in AT for x in A): continue
        if k=='K' and 'dolu' in t: pass
        t=next((DZ[x] for x in A if x in DZ and k=='Z'),t); L.append((SIRA.index(k),A[0],' + '.join(A),t))
kotu=[x for x in L if re.search(r'(^|\s)[Aa]ynı (?!an|yaş|boy|giy|sıra|masa|oyunc|bitki)',x[3])]; assert not kotu,kotu
ILK='esnemek fısıldamak büyük küçük utangaç gülmek içinde kral yoğurmak'.split()+['diş ağrısı']; L.sort(key=lambda x:(ILK.index(x[1]) if x[1] in ILK else 99,x[0])); tr=str.maketrans('çğıöşüâîû ','cgiosuaiu_'); V=[f"{i+1:03d}_{re.sub('[^a-z0-9_]','',a.lower().translate(tr))}|{w}|{t}" for i,(_,a,w,t) in enumerate(L)]
assert not any("'@" in v or '"' in v for v in V)
PS=open(D+'indirici/gemini.ps1',encoding='utf8').read().replace('##LISTE##','\n'.join(V))
BAT='''@echo off
chcp 65001 >nul
title Gemini resimleri
set "DOSYA=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$m=[IO.File]::ReadAllText($env:DOSYA,[Text.Encoding]::UTF8); iex $m.Substring($m.IndexOf('#PS'+'BASLA'))"
echo.
pause
exit /b
#PSBASLA
'''
open(D+'teslim/Gemini resimleri.bat','w',encoding='utf8',newline='').write((BAT+PS).replace('\r\n','\n').replace('\n','\r\n')); open(D+'indirici/gemini-resimleri.bat','w',encoding='utf8',newline='').write(open(D+'teslim/Gemini resimleri.bat',encoding='utf8',newline='').read()); print([v.split('|')[1] for v in V[:11]]); print(len(V),'sözcük; ilk',V[0],'; tahminî',round(len(V)*.0336,2),'$')
