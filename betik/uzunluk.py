# Doğru yanıtı uzunluğundan belli olan Türkçe şıklı sorular. python3 betik/uzunluk.py liste a1 [ka|en] → numaralı liste; python3 betik/uzunluk.py yaz <dosya>: "no|sıra|yeni çeldirici" (sıra 1-3; 0 = doğru yanıtı değiştir)
import sys,glob,re,json,os
nrm=lambda s:re.sub(r'[\s“”"„.,!?…]+',' ',s.replace('{','').replace('}','')).strip()
def belli(p):
    if p[0] not in('sec','dinle') or len(p)!=5 or '{' in p[2] or '{' in p[3]: return False
    y=p[3].split(';')
    if len(y)!=3: return False
    a=len(nrm(p[2])); m=max(len(nrm(x)) for x in y); return a>m*1.4 and a-m>=8
def dosyalar(dz,dil=None): return [f for d in((dil,) if dil else('ka','en')) for f in sorted(glob.glob(f'dersler/{d}/{dz}_*.txt'))+sorted(glob.glob(f'dersler/{d}/ek/{dz}_*.txt'))]
if __name__=='__main__':
    os.chdir('/home/claude/dil')
    if sys.argv[1]=='say':
        for dz in 'a1 a2 b1 b2 c1 c2'.split(): print(dz,{d:sum(belli(l.rstrip('\n').split('|')) for f in dosyalar(dz,d) for l in open(f,encoding='utf8')) for d in('ka','en')})
    elif sys.argv[1]=='liste':
        N=[]; 
        for f in dosyalar(sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None):
            for i,l in enumerate(open(f,encoding='utf8')):
                p=l.rstrip('\n').split('|')
                if belli(p): N.append([f,i,l.rstrip('\n')]); print(f"{len(N)}|{p[1]}|{p[2]}|{p[3]}")
        json.dump(N,open('/tmp/uzunluk.json','w'),ensure_ascii=False)
    else:
        N=json.load(open('/tmp/uzunluk.json')); kal=[]; n=0
        for s in open(sys.argv[2],encoding='utf8'):
            if not s.strip(): continue
            no,k,y=s.rstrip('\n').split('|',2); f,i,l=N[int(no)-1]; L=open(f,encoding='utf8').read().split('\n'); p=L[i].split('|'); assert L[i].split('|')[1]==l.split('|')[1],(no,L[i][:80]); assert '|' not in y and ';' not in y,(no,y)
            if k=='0': p[2]=y
            else: c=p[3].split(';'); c[int(k)-1]=y; assert len(set(c+[p[2]]))==4,(no,y); p[3]=';'.join(c)
            L[i]='|'.join(p); open(f,'w',encoding='utf8').write('\n'.join(L)); n+=1
            if belli(p): kal.append((no,p[2],p[3]))
        print('değişen',n,'hâlâ belli',kal)
