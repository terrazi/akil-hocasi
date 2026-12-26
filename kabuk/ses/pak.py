# Ses paketi: python3 pak.py cevir → eksik sesleri Opus'a çevirip önbellek paketine ekler; python3 pak.py paket <klasör> → yalnız programın kullandıklarını ses.pak + ses.dzn yapar
# ses.dzn: "DSES1\0\0\0", u32 adet, karma sırasıyla kayıtlar: 16 bayt karma, 1 bayt ses no, 3 bayt uzunluk, 4 bayt konum (büyük uçlu)
import sys,os,subprocess,struct
D='/home/claude/dil/'; C=D+'program/cikti/ses/'; O=D+'kabuk/ses/onbellek.pak'; SES={'':0,'bella':1,'michael':2,'emma':3,'tr':4}
def gereken():   # programın bütün sesleri: (karma, ses no) → mp3 yolu   (harf sesleri olduğu gibi kalır, pakete girmez)
    G={}
    for a,n in SES.items():
        k=C+(a+'/' if a else '')
        if os.path.isdir(k):
            for x in os.scandir(k):
                if x.is_dir() and len(x.name)==2 and x.name not in('ha','tr'):   # tr: Türkçe anlatım klasörü
                    for f in os.scandir(x.path): G[(f.name[:-4],n)]=f.path
    return G
def dizin():
    V={}; b=os.path.getsize(O) if os.path.exists(O) else 0
    if os.path.exists(O+'.dz'):
        for l in open(O+'.dz'):
            l=l.split() if l.endswith('\n') else []
            if len(l)==5 and int(l[2])+int(l[3])<=b: V[(l[0],int(l[1]))]=(int(l[2]),int(l[3]),int(l[4]))
    return V
def cevir():
    # ana sesler 28/22 kbit; öbür üç İngilizce okuyucu (1–3) 20 kbit: PESQ 4,20 → 4,15, boyut üçte bir küçük (26.12 ölçümü)
    for ad,k,u in(('/tmp/pakla',28000,22000),('/tmp/pakla20',20000,20000)):
        if not os.path.exists(ad): subprocess.run(['gcc','-O3','-march=native',f'-DKISA={k}',f'-DUZUN={u}','-o',ad,D+'kabuk/ses/pakla.c','-lopus','-lmpg123','-lm'],check=True)
    G,V=gereken(),dizin(); yf=D+'kabuk/ses/yenile.txt'; YN={(l.split()[0],int(l.split()[1])) for l in open(yf) if l.strip()} if os.path.exists(yf) else set(); L=[k for k in G if k not in V or k in YN];   # onarılan sesin karması aynı kalır: yeniden çevrilip sona eklenir, dizinde son kayıt geçerlidir
    print('gereken',len(G),'çevrilecek',len(L),flush=True)
    for ad,Q in(('/tmp/pakla',[k for k in L if k[1] not in(1,2,3)]),('/tmp/pakla20',[k for k in L if k[1] in(1,2,3)])):
        if Q: open('/tmp/pak_liste','w').write(''.join(f'{h} {n} {G[(h,n)]}\n' for h,n in Q)); subprocess.run(['nice','-n','15',ad,O,'/tmp/pak_liste'],check=True)
    if YN: os.remove(yf)
def paket(h):
    os.makedirs(h,exist_ok=True); G,V=gereken(),dizin(); e=[k for k in G if k not in V]; K=sorted((k for k in G if k in V),key=lambda k:(bytes.fromhex(k[0]),k[1])); y=0; R=[]
    with open(O,'rb') as f,open(h+'/ses.pak','wb') as p:
        for k in K: a,n,_=V[k]; f.seek(a); x=f.read(n); assert x[:4]==b'\x1aE\xdf\xa3' and len(x)==n,k; p.write(x); R.append(bytes.fromhex(k[0])+bytes([k[1]])+n.to_bytes(3,'big')+y.to_bytes(4,'big')); y+=n
    open(h+'/ses.dzn','wb').write(b'DSES1\0\0\0'+struct.pack('>I',len(R))+b''.join(R)); print('pakette',len(R),'ses',round(y/1e6,1),'MB','eksik',len(e),'süre',round(sum(V[k][2] for k in K)/3.6e6,1),'saat')
if __name__=='__main__': cevir() if sys.argv[1]=='cevir' else paket(sys.argv[2])
