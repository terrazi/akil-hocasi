# Programı bir araya getirir.
#   python3 paketle.py klasor            → program/cikti/ (index.html + veri/ + resim/ + ses/), internetsiz, doğrudan dosyadan açılır
#   python3 paketle.py onizle [ünite | ilk-son] [düzey]    → program/onizleme/Program deneme.html (tek dosya; iki dilin seçilen düzeydeki üniteleri gömülü; düzey verilmezse a1)
import json,base64,io,hashlib,os,re,glob,sys,shutil
from PIL import Image
D='/home/claude/dil/'; C=D+'program/cikti/'; b64=lambda x:base64.b64encode(x).decode(); J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')); R=lambda f:open(D+f,encoding='utf8').read(); Y=lambda f:json.loads(R(f))
KIP=sys.argv[1]; DZ=['a1','a2','b1','b2','c1','c2']; SES_ONCE={}
def dosya(h): return next((p for p in(D+'ders_ses/ses/'+h+'.mp3',D+'diyalog/ses/'+h+'.mp3') if os.path.exists(p)),None)
def gorsel(a): return next((p for p in(D+'gorsel/kaynak/art/'+a+'.webp',D+'gorsel/android/app/src/main/assets/'+a+'.webp') if os.path.exists(p)),None)
CIZGILI={'foto/'+x for x in('1f48a','1f4f2','1f4a1','1f4f1','1f4fb','1f4fa','2797','1fa7a')}   # kaynak resmin kenarında ince çerçeve çizgisi kalmış; paketlenirken silinir
def kucult(a,n,q=82):
    i=Image.open(gorsel(a)).convert('RGBA')
    if a in CIZGILI: w,h=i.size; m=Image.new('L',(w,h),0); m.paste(255,(6,6,w-6,h-6)); z=Image.new('RGBA',(w,h),(0,0,0,0)); z.paste(i,(0,0),m); i=z
    i.thumbnail((n,n)); f=io.BytesIO(); i.save(f,'WEBP',quality=92 if a[:6]=='simge/' else q); return f.getvalue()
def resimler(U):
    L=[]
    for d in U['dersler']:
        L+=[s['g'] for s in d['izle'] if s['t']=='resim' and s.get('g')]
    for d in U['dersler']:
        L+=[s['g'] for s in d['izle'] if s.get('g')]+[q['s'] for q in d['dene']+d['test'] if q['t']=='resim']
    return L+[q['s'] for q in U.get('sinav',[]) if q['t']=='resim']
def dizin(l):
    O={}
    for k in DZ:
        u=[];ara=[];bit=None;kul=set()
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_*.json')):
            U=json.load(open(f)); n=os.path.basename(f)[:-5].split('_')[2]
            if n[0]=='a' or n=='bitirme':
                x=dict(n=n,ad=U['ad'],tr=re.sub(r', \d+ soru, geçme \d+','',re.sub(r'^[A-C][12] ','',U['tr'])),s=len(U['sinav'])); x['tr']=x['tr'][0].upper()+x['tr'][1:]
                if n=='bitirme': bit=x
                else: ara.append(x)
                continue
            x=dict(n=n,ad=U['ad'],tr=U['tr'],s=len(U['sinav']),d=[dict(no=d['no'],alan=d['alan'],ad=d['ad'],s=len(d['test']),**({'h':1} if l=='ka' and any(s['t']=='harf' for s in d['izle']) else {})) for d in U['dersler']])
            r=next((a for a in resimler(U) if a not in kul and a!='foto/1f44b'),None)
            if r: x['r']=r; kul.add(r)
            u.append(x)
        O[k]=dict(u=u,ara=ara,**({'bitirme':bit} if bit else {}))
    return O
HARF=Y('harf_yaz/harfler.json')
def anlatim(l):   # Türkçe anlatım seslerini ders satırlarına bağlayan işlev; kullanılan karmaları TR_/HD_ kümelerine toplar
    sys.path[:0]=[D+'ders_ses']; import anlatim as A; M=A.harita(l)
    def f(U):
        n,k=A.isle(U,l,M); SAY[0]+=n; SAY[1]+=k
        for d in U['dersler']:
            for s in d['izle']:
                for o in s.get('o',[]):
                    if len(o)>1 and o[1]=='t': TR_.add(o[2])
                    elif len(o)>1: HD_.update(h for h in o[2] if h[1]!=':')
        return U
    return f
TR_=set(); HD_=set(); SAY=[0,0]
def soz(l):
    oy=Y(f'program/veri/duydiz_{l}.json'); S={}
    if l=='ka': S={w:hashlib.md5(('ka'+w+'.None').encode()).hexdigest() for w in oy}
    else:
        M={}; [M.update({a:b for a,b in Y(f'ders_ses/harita_en_{k}.json').items() if a not in M}) for k in('a1','a2')]; S={w:M.get(w) for w in oy}
    S={w:h if h and dosya(h) else (oy[w][2] if len(oy[w])>2 else h or '') for w,h in S.items()}   # listeye sözlükten eklenen sözcüğün sesi (betik/duydiz_liste.py)
    ek_={} if l=='ka' else {k:hashlib.md5(('en'+w+'.None').encode()).hexdigest() for k,w in(('i','I'),('a','a'))}
    o=dict(ses={w:h for w,h in {**S,**ek_}.items() if dosya(h)},oyun=[[w,v[0],v[1]] for w,v in oy.items() if dosya(S[w])])
    sys.path[:0]=[D+'betik']; import ek_ses; o['ek']={w:h for w,h in ek_ses.ek(l)[0].items() if dosya(h)}; print(l,'ek sözcük sesi',len(o['ek']))   # düzeyin haritasında olmayan tek sözcük, ek, harf
    if l=='ka': o.update(harf=HARF,ornek=Y('program/veri/ornek_ka.json'),harfSes={h:'harf%02d'%i for i,h in enumerate(HARF)})
    return o
def harita(l,k):   # düzeyin haritası + genişletme dosyalarının haritaları (harita_<dil>_<düzey>ekNN.json)
    H={}
    for f in [D+f'ders_ses/harita_{l}_{k}.json']+sorted(glob.glob(D+f'ders_ses/harita_{l}_{k}ek*.json')): H.update(json.load(open(f,encoding='utf8')))
    return {t:h for t,h in H.items() if dosya(h)}
# Diyaloglar: dizin + diyalog başına veri
def diyaloglar(l):
    sys.path[:0]=[D+'okuma',D+'diyalog']; from veri import coz; import dveri,yuz; B=[];md=lambda t:hashlib.md5(t.encode()).hexdigest(); tem=lambda w:re.sub(r'[.,!?“”";:…]','',w); say={}
    ozel=dveri.KA if l=='ka' else dveri.EN; KL={x.split('=')[0].strip():x.split('=',1)[1].strip() for x in R(f'diyalog/metin/{l}_kalip.txt').replace('\n',';').split(';') if '=' in x}
    X=[(ozel['resim'],ozel['sev'],ozel['baslik'],ozel['btr'],[[a,b[0],str(b[1])] for a,b in ozel['k'].items()],[(k,' '.join(x[0] for x in coz(m)),t) for k,m,t in ozel['c']],{**KL,**ozel['o']})]
    for f in sorted(glob.glob(D+f'diyalog/metin/{l}_[0-9]*.txt')):
        for s in open(f,encoding='utf8'):
            s=s.strip()
            if not s: continue
            if s[0]=='#': p=s[2:].split('|'); X.append((p[0],p[1],p[2],p[3],[a.split('=') for a in p[4].split(';')],[],KL)); continue
            kim,q=s.split(': ',1); m,t=q.rsplit(' = ',1); X[-1][5].append((kim,m,t))
    sira={a.split('|')[0]:i for i,a in enumerate(R('diyalog/senaryo.txt').split('\n')) if a}
    for r,sev,ad,tr,k,c,o in X:
        say[r]=say.get(r,0)+1; i=r+('' if say[r]==1 else '-2'); no={a[0]:n for n,a in enumerate(k)}; C=[[no[a],m,t,md(l+m+k[no[a]][2])] for a,m,t in c]
        for x in C: assert dosya(x[3]),(i,x)
        W={w for x in C for w in tem(x[1]).split()}; T=' '.join(tem(x[1]) for x in C).lower()
        B.append(dict(id=i,sev=sev,ad=ad,tr=tr,r='kesif/'+r,k=[[a[0],a[1],y] for a,y in zip(k,yuz.yuz(l,i,k))],c=C,s={w:md(l+w+'.None') for w in sorted(W) if dosya(md(l+w+'.None'))},o={a:b for a,b in o.items() if a.lower() in T}))
    DS=['A1','A2','B1','B2']; B.sort(key=lambda x:(DS.index(x['sev']),sira.get(x['id'].replace('-2',''),999))); return B
# Cümle Diz: derslerdeki 3–10 sözcüklük, sesi olan cümleler. [cümle, Türkçe, ses, küçük harfli ilk taş]
def cumleler(l):
    O={};bs={};ks={};B=[]
    for k in DZ:
        M=harita(l,k)
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_*.json')):
            for d_ in json.load(open(f))['dersler']:
                for s in d_['izle']:
                    if s['t'] in('orn','kon','oku'):
                        B.append((k,s['s'].strip(),s['a'].strip(),M.get(s['s'].strip()+'|'+s.get('k','')) or M.get(s['s'].strip()),s['t']))
                        for w in re.sub(r'([.!?:"“”]) +\S+',r'\1',s['s']).split()[1:]:
                            w=re.sub(r"[^A-Za-z]+.*$",'',w); q=bs if w[:1].isupper() else ks; q[w.lower()]=q.get(w.lower(),0)+1
    gor=set()
    for k,t,a,h,_ in B:
        n=len(t.split())
        if not h or not 3<=n<=10 or t.lower() in gor or re.search(r'[_…()/"“”«»=:;„‚|{}]|[.!?] |—|–| - ',t) or not re.search(r'[.!?]$',t) or re.search(r'[„“"(=]',a): continue
        gor.add(t.lower()); w=t.split()[0]; x=[t,a,h]
        z=re.sub(r"[^A-Za-z]+.*$",'',w).lower()
        if l=='en' and z!='i' and bs.get(z,0)<=ks.get(z,0): x.append(w[0].lower()+w[1:])
        O.setdefault(k,[]).append(x)
    return O
# Dört sözlük: önce ses ve düzeyleri tazele, sonra veri
# Oku ve dinle: fıkralar (okuma/fikra_<dil>.txt) ve derslerdeki okuma metinleri. dizin: [id, tür f/o/e/k, düzey, ad, Türkçe ad, resim, cümle sayısı]
def okumalar(l):
    sys.path[:0]=[D+'okuma']; import fikra; F={}; O=[]
    for t in fikra.oku(l): F[t['id']]=dict(c=[[a,b] for a,b in t['c']],q=t['q']); O.append(['f_'+t['id'],'f',t['dz'],'{'+t['ad']+'}',t['tr'],t['r'],len(t['c'])])
    for k in DZ:
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_*.json')):
            U=Y(f[len(D):]); n=os.path.basename(f)[:-5].split('_')[2]; ur=next((s['g'] for d in U['dersler'] for s in d['izle'] if s.get('g')),None)
            for d in U['dersler']:
                o=[s for s in d['izle'] if s['t']=='oku']
                if d['alan'] in('Okuma','Edebiyat','Kültür') and len(o)>=4:
                    ad,_,tr=d['ad'].partition(' — '); r=next((s['g'] for s in d['izle'] if s.get('g')),ur) or 'foto/1f4d6'; O.append([f'd_{k}_{n}_{d["no"]}',{'Okuma':'o','Edebiyat':'e','Kültür':'k'}[d['alan']],k,ad,tr,r,len(o)])
    return O,F
# Keşfet: yer dizini [id, ad, Türkçe ad, konu] ve yer başına veri
def kesif(l):
    import importlib.util as iu; m=iu.spec_from_file_location('kveri',D+'kesfet/veri.py'); q=iu.module_from_spec(m); m.loader.exec_module(q); K=q.veri(l); H=Y(f'ders_ses/harita_{l}_kesif.json'); sira=list(dict.fromkeys(q.KAT.values())); K.sort(key=lambda x:sira.index(x['kat']))
    for x in K: x['n']=[[a,t,H.get(a,0) if dosya(H.get(a,'')) else 0,p] for a,t,p in x['n']]
    return K
# Yarışma soruları: [zorluk, alan, [soru, Türkçe], [[şık, Türkçe]×4 (ilki doğru)], bilgi]
def yaris(l):
    O=[]
    for f in sorted(glob.glob(D+f'yarisma/{l}_[0-9]*.txt')):
        for s in open(f,encoding='utf8'):
            p=s.rstrip('\n').split('|')
            if len(p)==9 and p[0] in '12345': c=lambda x:[y.strip() for y in x.split(' = ')]; O.append([int(p[0]),p[1],c(p[2]),[c(x) for x in p[3:7]],p[7].strip()])
    return O
# İngilizce okuyucu sesleri: ana ses (heart) ses/ içinde; ötekiler ses_<ad>/ içinde aynı karma adıyla
SESAD=['bella','michael','emma']; ORNEK=['hello','water','thank you']
def sesler(yalniz=None):
    o={}
    for a in SESAD:
        d=D+f'ders_ses/ses_{a}/'; o[a]=[x[:-4] for x in sorted(os.listdir(d)) if x.endswith('.mp3') and (yalniz is None or x[:-4] in yalniz)] if os.path.isdir(d) else []
    M=Y('ders_ses/harita_en_a1.json'); return o,dict(v={a:''.join(h[:10] for h in L) for a,L in o.items()},ornek=[M[w] for w in ORNEK])
def oyunek(l): sys.path[:0]=[D+'oyunveri']; import importlib.util as iu; m=iu.spec_from_file_location('oyap',D+'oyunveri/yap.py'); q=iu.module_from_spec(m); m.loader.exec_module(q); return q.veri(l)
def yanlislar(l): sys.path[:0]=[D+'oyunveri']; import importlib.util as iu; m=iu.spec_from_file_location('oyap',D+'oyunveri/yap.py'); q=iu.module_from_spec(m); m.loader.exec_module(q); return q.yanlislar(l)
# Aralıklı tekrar: W: [sözcük, anlam, resim|0, ses|0, düzey] · D: {ders: [sözcük sırası…]}; aynı sözcük bir kez durur, ilk geçtiği anlamıyla
def tekrar(l):
    X={x[0].lower():x for x in Y(f'program/veri/sozluk4_{l}.json')['M']}; W=[]; I={}; O={}
    for k in DZ:
        H=harita(l,k)
        for f in sorted(glob.glob(D+f'program/veri/ders/{l}_{k}_[0-2]*.json')):
            U=json.load(open(f)); n=os.path.basename(f)[:-5].split('_')[2]
            for d in U['dersler']:
                L=[]
                for s in d['izle']:
                    if s['t']!='soz': continue
                    w=s['s'].strip(); a=s['a'].strip(); u=w.lower()
                    if len(w)>26 or len(w)<2 or re.search(r'…|\.\.\.|→|–|/|=|\(|\d|,|„|“|"',w) or w[0]=='-' or w[-1]=='-' or l=='en' and re.match(r'(a|an|the) ',u): continue
                    if len(a)>34: a=re.sub(r'\s*\([^)]*\)','',a)
                    if len(a)>34: a=re.split(r'[;,]',a)[0].strip()
                    if not a or len(a)>40: continue
                    if u not in I:
                        x=X.get(u); h=H.get(w) or (x[4] if x else 0) or 0; g=s.get('g') or (x[3] if x else 0) or 0
                        I[u]=len(W); W.append([w,a,g if g and gorsel(g) else 0,h if h and dosya(h) else 0,k])
                    if I[u] not in L: L.append(I[u])
                if L: O[f"{k}_{n}_{d['no']}"]=L
    return dict(W=W,D=O)
def oek_ses(o): return {h for h in re.findall(r'"([0-9a-f]{32})"',J(o))}
def oek_res(o): return {w[2] for g in o['kat'] for w in g[2] if w[2]}|{b[4] for b in o['ben'] if b[4]}
def sozluk4(l): sys.path[:0]=[D+'sozluk']; import yap; return yap.yap(l)
def ESKI_CSS(s):   # güncellenmemiş Android'ler (2019 tarayıcısı): min/clamp/inset bilmeyen tarayıcıya sade karşılık; yenisi alttaki satırı kullanır
    def sade(v):
        for _ in range(4):
            y=re.sub(r'(?<![\w-])clamp\(((?:[^(),]|\([^()]*(?:\([^()]*\)[^()]*)*\))+),(?:[^(),]|\([^()]*(?:\([^()]*\)[^()]*)*\))+,(?:[^(),]|\([^()]*(?:\([^()]*\)[^()]*)*\))+\)',lambda m:m[1],v)
            def f(m): a,b=m[1].strip(),m[2].strip(); k=a if a=='100%' and 'px' not in b[:6] else b if re.fullmatch(r'[\d.]+px',b) else a; return k if re.fullmatch(r'[\w.%-]+|\w+\(.*\)',k) else 'calc('+k+')'
            y=re.sub(r'(?<![\w-])min\(((?:[^(),]|\([^()]*(?:\([^()]*\)[^()]*)*\))+),((?:[^(),]|\([^()]*(?:\([^()]*\)[^()]*)*\))+)\)',f,y)
            if y==v: return v
            v=y
        return v
    def kural(m):
        O=[]; E=[]
        for d in re.split(r';(?![^(]*\))',m[2]):
            ad,_,v=d.partition(':'); y=sade(v)
            if ad.strip()=='inset': O+=[k+':'+v for k in('top','right','bottom','left')]
            elif y!=v: (E if ad.strip()[:2]=='--' else O).append(ad+':'+y)
            O.append(d)
        dar=re.search(r'grid-template-columns:repeat\(auto-fi(?:ll|t),minmax\(min\(100%,(\d+)px\)',m[2])
        dar='@media(max-width:%dpx){%s{grid-template-columns:minmax(0,1fr)}}'%(int(dar[1])+44,','.join('html.eski '+z.strip() for z in re.sub(r'/\*.*?\*/','',m[1],flags=re.S).split(','))) if dar else ''   # dar ekranda kartlar sağdan taşmasın
        return m[1]+'{'+';'.join(O)+'}'+dar+('@supports not (width:min(1px,2px)){'+m[1]+'{'+';'.join(E)+'}}' if E else '')
    return re.sub(r'([^{}]+)\{([^{}]*)\}',lambda m:m[0] if m[1].strip()[:10]=='@font-face' else kural(m),s)+'@supports not (aspect-ratio:1){.yuzler img{height:auto}}'
def RESIMLE(U,X4):   # dersteki resimsiz sözcük satırına, sözlükte aynı anlamla resmi olan sözcüğün fotoğrafı (yer görüntülerinin küçüğü)
    if not hasattr(RESIMLE,'P') or RESIMLE.X is not X4: RESIMLE.X=X4; RESIMLE.P={x[0]:(x[1],x[3]) for x in X4['M'] if x[3]}; RESIMLE.n=getattr(RESIMLE,'n',0)
    ay=lambda t:{re.sub(r'\s*\(.*?\)','',y).strip().lower() for y in re.split('[,;/]',t)}-{''}
    for d in U.get('dersler',[]):
        for s in d['izle']:
            if s['t']=='soz' and not s.get('g') and s['s'] in RESIMLE.P and ay(s['a'])&ay(RESIMLE.P[s['s']][0].split(';')[0]): g=RESIMLE.P[s['s']][1]; s['g']='kucuk/'+g[6:] if g[:6]=='kesif/' else g; RESIMLE.n+=1
    return U
def SIMGELER():   # yalnız arayüz kodunda adı geçen simgeler pakete girer (içeriğe, sözcüklere simge konmaz: kullanıcı 26.12 13:50)
    J=''.join(open(f,encoding='utf8').read() for f in glob.glob(D+'program/src/*.js') if not f.endswith('simge_ses.js')); return {'simge/'+a for a in (os.path.basename(f)[:-5] for f in glob.glob(D+'gorsel/kaynak/art/simge/*.webp')) if re.search(r"['\"/]"+re.escape(a)+r"['\"]",J)}
ROZET={'rozet/'+os.path.basename(f)[:-5] for f in glob.glob(D+'gorsel/kaynak/art/rozet/*.webp')}
MOD_CSS=['uygulama','sozcukyaz','duydiz','cumlediz','oyun','diyalog','okuma','kesif','yarisma','sozluk','harfyaz','ders','alfabe']; MOD_JS=['eski','anlam','kabuk','depo','kaynak','sure','ses','simge_ses','simge','harfyaz','sozcukyaz','duydiz','cumlediz','oyun','balon','kelimeavi','bulmaca','eslestir','oyun2','oyun3','oyun4','tekrar','panel','diyalog','okuma','kesif','yarisma','sozluk','ders','alfabe','gorsel_kaynak','yardim','rozet','uygulama']
def sayfa(ek='',font=None):
    F=''.join('@font-face{font-family:"Noto Sans Georgian";font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:U+10A0-10FF}'%(w,b64(open(D+f'program/font/noto-sans-georgian-georgian-{w}-normal.woff2','rb').read())) for w in(400,700))
    return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f6f3ec"><title>Gürcüce ve İngilizce</title><style>'+F+ESKI_CSS(''.join(R(f'program/src/{x}.css') for x in MOD_CSS))+'</style></head><body><div id="uyg"></div><script>\n'+'\n'.join(R(f'program/src/{x}.js') for x in MOD_JS)+'\n'+ek+'\nwindow.UYG=Uygulama(document.getElementById("uyg"));\n</script></body></html>'
YUZ=re.findall(r"'([0-9a-z-]+)'",re.search(r'const YUZ = \[(.*?)\]',R('program/src/uygulama.js'))[1]); BOL=re.findall(r"'((?:1f|26|27)[0-9a-f]{2,3})'",R('program/src/uygulama.js'))
if KIP=='sayfa': open(C+'index.html','w',encoding='utf8').write(sayfa())   # yalnız kod değiştiyse
elif KIP=='klasor':
    shutil.rmtree(C+'veri',ignore_errors=True); os.makedirs(C+'veri'); RE=set('foto/'+x for x in YUZ+BOL+['balon-mavi','balon-sari','saat-kadran'])|SIMGELER()|ROZET; SES=set()
    V=lambda ad,o: open(C+f'veri/{ad}.js','w',encoding='utf8').write(f'VERI({J(ad)},{J(o)})')
    for l in('ka','en'):
        V('dizin_'+l,dizin(l)); V('sozluk_'+l,Y(f'program/veri/sozluk_{l}.json')); s=soz(l); V('soz_'+l,s); SES|=set(s['ses'].values())|set(s['ek'].values()); B=diyaloglar(l); V('diyalog_'+l,[[x['id'],x['sev'],x['ad'],x['tr'],len(x['k'])] for x in B]); [V(f'diy_{l}_{x["id"]}',x) for x in B]; RE|={x['r'] for x in B}|{k[2] for x in B for k in x['k'] if k[2][:5]=='foto/'}; SES|={h for x in B for h in [y[3] for y in x['c']]+list(x['s'].values())}; print(l,'diyalog',len(B)); q=cumleler(l); V('cumle_'+l,q); print(l,'cümle',{k:len(v) for k,v in q.items()}); X4=sozluk4(l); V('sozluk4_'+l,X4); RE|={x[3] for x in X4['M'] if x[3]}; SES|={x[4] for x in X4['M'] if x[4]}|{c[2] for x in X4['M'] for c in x[6]}; RE|={x[2] for x in s['oyun']}|({x[2] for q in s.get('ornek',{}).values() for x in q})
        for k in DZ: h=harita(l,k); V(f'ses_{l}_{k}',h); SES|=set(h.values())
        AN=anlatim(l)
        for f in glob.glob(D+f'program/veri/ders/{l}_*.json'): U=RESIMLE(AN(json.load(open(f))),X4); V(os.path.basename(f)[:-5],U); RE|=set(resimler(U))
    for l in('ka','en'):
        O_,F_=okumalar(l); V('oku_'+l,O_); V('fikra_'+l,F_); RE|={x[5] for x in O_}; print(l,'okuma',len(O_)); h=harita(l,'oku') if os.path.exists(D+f'ders_ses/harita_{l}_oku.json') else {}; V(f'ses_{l}_oku',h); SES|=set(h.values())
    for l in('ka','en'):
        K_=kesif(l); V('kesif_'+l,[[x['id'],x['ad'],x['tr'],x['kat']] for x in K_]); [V(f'ksf_{l}_{x["id"]}',x) for x in K_]; RE|={'kesif/'+x['id'] for x in K_}; h=harita(l,'kesif'); V(f'ses_{l}_kesif',h); SES|=set(h.values()); print(l,'keşif',len(K_),'nesne',sum(len(x['n']) for x in K_),'sesli',sum(bool(y[2]) for x in K_ for y in x['n']))
    for l in('ka','en'):
        Q_=yaris(l); V('yaris_'+l,Q_); h=harita(l,'yaris'); V(f'ses_{l}_yaris',h); SES|=set(h.values()); print(l,'yarışma',len(Q_),'sesli parça',len(h))
    for l in('ka','en'): E_=oyunek(l); V('oyunek_'+l,E_); SES|=oek_ses(E_); RE|=oek_res(E_); print(l,'oyun verisi sesli parça',len(oek_ses(E_))); N_=yanlislar(l); V('yanlis_'+l,N_); SES|=oek_ses(N_); print(l,'yanlış satırı',len(N_)); T_=tekrar(l); V('tekrar_'+l,T_); SES|={x[3] for x in T_['W'] if x[3]}; RE|={x[2] for x in T_['W'] if x[2]}; print(l,'tekrar sözcüğü',len(T_['W']),'sesli',sum(bool(x[3]) for x in T_['W']),'resimli',sum(bool(x[2]) for x in T_['W']),'ders',len(T_['D']))
    SO,SV=sesler(); V('sesler_en',SV); print('okuyucu sesler',{a:len(L) for a,L in SO.items()})
    for a,L in SO.items():
        for h in L:
            p=C+f'ses/{a}/{h[:2]}/{h}.mp3'
            if not os.path.exists(p): os.makedirs(os.path.dirname(p),exist_ok=True); os.link(D+f'ders_ses/ses_{a}/{h}.mp3',p)
    SES|=HD_; print('anlatım satırı',SAY[0],'sesli',SAY[1],'Türkçe ses',len(TR_))
    for h in TR_:
        p=C+f'ses/tr/{h[:2]}/{h}.mp3'; k=D+f'ders_ses/ses_tr/{h}.mp3'; e=os.path.exists(p)
        if e and not os.path.samefile(p,k): os.remove(p); e=False   # ses yeniden üretilmiş
        if not e: os.makedirs(os.path.dirname(p),exist_ok=True); os.link(k,p)
    yok=[a for a in RE if not gorsel(a)]; print('görseli olmayan',yok)
    for a in RE:
        p=C+f'resim/{a}.webp'
        if gorsel(a) and (not os.path.exists(p) or os.path.getmtime(p)<max([os.path.getmtime(q) for q in glob.glob(D+f'gorsel/kaynak/art/{a}.webp')]+[0])):   # kaynağı yenilenen resim de yeniden yazılır
            os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(kucult(a,900 if a[:6]=='kesif/' else 360)); a[:6]=='kesif/' and (os.makedirs(C+'resim/kucuk',exist_ok=True),open(C+f'resim/kucuk/{a[6:]}.webp','wb').write(kucult(a,240)))
    for h in SES:
        p=C+f'ses/{h[:2]}/{h}.mp3'
        if not os.path.exists(p): os.makedirs(os.path.dirname(p),exist_ok=True); os.link(dosya(h),p)
    os.makedirs(C+'ses/ha',exist_ok=True)
    for i,h in enumerate(HARF): shutil.copy(D+f'ders_ses/harf/{h}_ses.mp3',C+'ses/ha/harf%02d.mp3'%i)
    for k,_,D_ in os.walk(C+'resim'):   # artık kullanılmayan eski resimler pakette kalmasın
        for x in D_:
            y=os.path.relpath(os.path.join(k,x),C+'resim')[:-5]
            if (y not in RE) if y[:6]!='kucuk/' else ('kesif/'+y[6:] not in RE): os.remove(os.path.join(k,x))
    open(C+'index.html','w',encoding='utf8').write(sayfa()); print('klasör: görsel',len(RE),'ses',len(SES))
else:
    SR=set(); KUC=set(); a_=(sys.argv[2] if len(sys.argv)>2 else '2').split('-'); N0,N=(1,int(a_[0])) if len(a_)==1 else map(int,a_); DUZ=sys.argv[3] if len(sys.argv)>3 else 'a1'; ek=[]; RE=set('foto/'+x for x in YUZ+BOL+['balon-mavi','balon-sari','saat-kadran'])|SIMGELER()|ROZET; SES={}
    V=lambda ad,o: ek.append(f'VERI({J(ad)},{J(o)});')
    for l in('ka','en'):
        X=dizin(l); V('dizin_'+l,X); SZ=Y(f'program/veri/sozluk_{l}.json'); s=soz(l); M=harita(l,DUZ); top=''; ds=sorted(glob.glob(D+f'program/veri/ders/{l}_{DUZ}_[0-2]*.json'))[N0-1:N]
        RE|={u['r'] for k in('a1','a2') for u in X[k]['u'] if u.get('r')}
        for k in DZ:
            for u in X[k]['u']:
                if k not in('a1','a2'): u.pop('r',None)
        AN=anlatim(l)
        for f in ds: U=AN(json.load(open(f))); V(os.path.basename(f)[:-5],U); RE|=set(resimler(U)); top+=J(U)
        rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-zÀ-ɏ]+(?:['ʼ’-][A-Za-zÀ-ɏ]+)*"; W=set(re.findall(rx,top)); W|={w.lower() for w in W}
        V('sozluk_'+l,{w:v for w,v in SZ.items() if w in W})
        top+=re.sub(r'(?<=[ა-ჰ])-(?=[ა-ჰ])','',top) if l=='ka' else ''; K={t:h for t,h in M.items() if J(t.split('|')[0])[1:-1].replace('...','…') in top or J(t.split('|')[0])[1:-1] in top}; V('ses_'+l+'_'+DUZ,K); [SES.setdefault(h,h) for h in K.values()]
        s['oyun']=s['oyun'][:70]; s['ses']={x[0]:s['ses'][x[0]] for x in s['oyun']}
        if l=='ka':
            for q in s['ornek'].values():
                for w,t,a in q: RE.add(a); s['ses'][w]=hashlib.md5(('ka'+w+'.None').encode()).hexdigest()
            for i,h in enumerate(HARF): SES['harf%02d'%i]=D+f'ders_ses/harf/{h}_ses.mp3'
        RE|={x[2] for x in s['oyun']}; [SES.setdefault(h,h) for h in s['ses'].values()]; V('soz_'+l,s)
        B=diyaloglar(l); orn=B[:1]+[x for x in B if x['id'] in('se-pazar','se-kafe','ev-mutfak')][:3]; V('diyalog_'+l,[[x['id'],x['sev'],x['ad'],x['tr'],len(x['k'])] for x in B]); [V(f'diy_{l}_{x["id"]}',x) for x in orn]; RE|={x['r'] for x in orn}|{k[2] for x in orn for k in x['k'] if k[2][:5]=='foto/'}; [SES.setdefault(h,h) for x in orn for h in [y[3] for y in x['c']]+list(x['s'].values())]; KUC.update(x['r'][6:] for x in B)
        import random; random.seed(5); q={'a1':[],'a2':[]}
        for k in q:
            H=cumleler(l).get(k,[])
            for a,b in((3,3),(4,4),(5,6),(7,10)): G_=[x for x in H if a<=len(x[0].split())<=b]; q[k]+=random.sample(G_,min(10,len(G_)))
            [SES.setdefault(x[2],x[2]) for x in q[k]]
        V('cumle_'+l,q); X4=sozluk4(l); V('sozluk4_'+l,X4); SR|={x[3] for x in X4['M'] if x[3]}
    for l in('ka','en'):
        O_,F_=okumalar(l); V('oku_'+l,O_); FO={x[0] for x in O_ if x[1]=='f'}; Fk={k:F_[k] for k in list(F_)[:8]}; V('fikra_'+l,Fk); SR|={x[5] for x in O_ if x[5] not in RE}; T_=J(Fk); h={a:b for a,b in (harita(l,'oku') if os.path.exists(D+f'ders_ses/harita_{l}_oku.json') else {}).items() if J(a)[1:-1] in T_}; V(f'ses_{l}_oku',h); [SES.setdefault(b,b) for b in h.values()]
        rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-zÀ-ɏ]+(?:['ʼ’-][A-Za-zÀ-ɏ]+)*"; W={w for t in Fk.values() for a,_ in t['c'] for w in re.findall(rx,a)}; W|={w.lower() for w in W}; SZ=Y(f'program/veri/sozluk_{l}.json'); ek.append(f'Kaynak.veri("sozluk_{l}").then(function(s){{Object.assign(s,{J({w:SZ[w] for w in W if w in SZ})})}});')
    KB=set()
    for l in('ka','en'):
        Q_=[q for z in range(1,6) for q in [x for x in yaris(l) if x[0]==z][:8]]; V('yaris_'+l,Q_); T_=J([[q[2],q[3]] for q in Q_]); h={a:b for a,b in harita(l,'yaris').items() if J(a)[1:-1] in T_}; V(f'ses_{l}_yaris',h); [SES.setdefault(b,b) for b in h.values()]
        rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-zÀ-ɏ]+(?:['ʼ’-][A-Za-zÀ-ɏ]+)*"; W=set(re.findall(rx,J([q[2] for q in Q_]))); W|={w.lower() for w in W}; SZ=Y(f'program/veri/sozluk_{l}.json'); ek.append(f'Kaynak.veri("sozluk_{l}").then(function(s){{Object.assign(s,{J({w:SZ[w] for w in W if w in SZ})})}});')
    for l in('ka','en'):
        K_=kesif(l); V('kesif_'+l,[[x['id'],x['ad'],x['tr'],x['kat']] for x in K_]); KUC.update(x['id'] for x in K_); O_=[x for x in K_ if x['id'] in('ev-mutfak','se-park','do-ciftlik')]; [V(f'ksf_{l}_{x["id"]}',x) for x in O_]; KB|={'kesif/'+x['id'] for x in O_}; T_=J([[x['ad'],x['c'],[n[:2] for n in x['n']]] for x in O_]); h={a:b for a,b in harita(l,'kesif').items() if J(a)[1:-1] in T_}; V(f'ses_{l}_kesif',h); [SES.setdefault(b,b) for b in h.values()]
        rx=r"[ა-ჰ]+(?:-[ა-ჰ]+)*" if l=='ka' else r"[A-Za-zÀ-ɏ]+(?:['ʼ’-][A-Za-zÀ-ɏ]+)*"; W=set(re.findall(rx,T_)); W|={w.lower() for w in W}; SZ=Y(f'program/veri/sozluk_{l}.json'); ek.append(f'Kaynak.veri("sozluk_{l}").then(function(s){{Object.assign(s,{J({w:SZ[w] for w in W if w in SZ})})}});')
    for l in('ka','en'): E_=oyunek(l); V('oyunek_'+l,E_); [SES.setdefault(h,h) for h in oek_ses(E_)]; SR|=oek_res(E_); N_=[y for y in yanlislar(l) if y[0] in('a1','a2')]; V('yanlis_'+l,N_); KUC.update(t[1] for t in E_['tam']); T_=tekrar(l); T_=dict(W=[x if x[4]=='a1' else x[:2]+[0,0,x[4]] for x in T_['W']],D={a:b for a,b in T_['D'].items() if a[:2]=='a1'}); V('tekrar_'+l,T_); SR|={x[2] for x in T_['W'] if x[2]}
    [SES.setdefault(h,h) for h in HD_]; SES.update({'tr:'+h:D+f'ders_ses/ses_tr/{h}.mp3' for h in TR_}); SO,SV=sesler(set(SES)); V('sesler_en',SV); SES.update({a+':'+h:D+f'ders_ses/ses_{a}/{h}.mp3' for a,L in SO.items() for h in L})
    G={a:'data:image/webp;base64,'+b64(kucult(a,170 if a[:6]!='kesif/' else 420,72)) for a in sorted(RE) if gorsel(a)}; G.update({a:'data:image/webp;base64,'+b64(kucult(a,128 if a[:6]!='kesif/' else 200,66)) for a in SR if a not in G and gorsel(a)}); G.update({'kucuk/'+a:'data:image/webp;base64,'+b64(kucult('kesif/'+a,110,60)) for a in KUC}); G.update({a:'data:image/webp;base64,'+b64(kucult(a,820,70)) for a in KB}); S={h:b64(open(p if '/' in p else dosya(p),'rb').read()) for h,p in SES.items() if '/' in p or dosya(p)}
    t=sayfa(f'Kaynak.gom.yalniz=true;Object.assign(Kaynak.gom.resim,{J(G)});Object.assign(Kaynak.gom.ses,{J(S)});\n'+'\n'.join(ek))
    open(D+'program/onizleme/Program deneme.html','w',encoding='utf8').write(t); print(round(len(t)/1e6,1),'MB görsel',len(G),'ses',len(S))
