# Ders metinlerini programın okuyacağı JSON'a çevirir: program/veri/ders/<dil>_<düzey>_<ünite>.json ve program/veri/sozluk_<dil>.json
import re,glob,json,os,sys
D='/home/claude/dil/'; sys.path[:0]=[D+'dersler']; from birlestir import satirlar; os.makedirs(D+'program/veri/ders',exist_ok=True); n=0;top={}
for d in('ka','en'):
    og=''   # Gürcücede o derse kadar öğrenilen harfler
    for f in sorted(glob.glob(D+f'dersler/{d}/[abc]?_[0-9]*.txt'))+sorted(glob.glob(D+f'dersler/{d}/*_ara*.txt'))+sorted(glob.glob(D+f'dersler/{d}/*_bitirme.txt')):
        U={'dil':d,'dersler':[]}; ders=None; hedef=None
        for l in satirlar(d,os.path.basename(f)):
            if l[0]=='#': p=l[2:].split('|'); U.update(tur=p[0],duzey=p[1],no=p[2],ad=p[3].strip('{}'),tr=p[4]); continue
            if l.startswith('@@'): U['sinav']=[]; hedef=U['sinav']; continue
            if l[0]=='@': p=l[2:].split('|'); ders=dict(no=int(p[0]),alan=p[1],ad=p[2],izle=[],dene=[],test=[]); U['dersler'].append(ders); hedef=None; continue
            if l in('[dene]','[test]'): hedef=ders[l[1:-1]]; continue
            if hedef is None:
                t,m=l.split(': ',1); s={'t':t}
                if t=='resim': s['g']=m
                elif t=='tablo': p=m.split('|'); s.update(m=p[0],r=[[c.strip() for c in x.split(';')] for x in p[1:]])
                elif t=='yanlis': s['y'],s['s'],s['m']=m.split('|')
                elif t in('anlat','kultur'): s['m']=m
                elif t=='harf':
                    a,o,x=m.split('|'); s.update(h=a,o=o); x and s.update(s=x.split(' = ')[0],a=x.split(' = ')[1])
                    if d=='ka': og+=a; 
                else:
                    if t=='kon': s['k'],m=m.split(': ',1)
                    if t=='soz' and '|' in m: m,s['g']=m.split('|')
                    s['s'],s['a']=m.rsplit(' = ',1)
                ders['izle'].append(s)
                if d=='ka': ders['harfler']=og
            else:
                t,s,o,w,a=l.split('|'); hedef.append(dict(t=t,s=s,d=o,y=[x for x in w.split(';') if x],a=a)); n+=1
        top[d]=top.get(d,0)+1; json.dump(U,open(D+'program/veri/ders/'+d+'_'+os.path.basename(f)[:-4]+'.json','w'),ensure_ascii=False,separators=(',',':'))
    S={}
    for f in(D+f'dersler/{d}/sozluk_son.txt',D+f'diyalog/metin/{d}_sozluk.txt',D+f'dersler/{d}/sozluk.txt'):
        for p in open(f,encoding='utf8').read().replace('\n',';').split(';'):
            if '=' in p:
                a,b=p.split('=',1); a=a.strip(); b=b.split('|'); a and S.setdefault(a.lower() if d=='en' else a,[b[0].strip()]+([b[1].strip()] if len(b)>1 and b[1].strip()!=a else []))
    json.dump(S,open(D+f'program/veri/sozluk_{d}.json','w'),ensure_ascii=False,separators=(',',':')); print(d,'sözlük',len(S))
print(top,'soru',n)
