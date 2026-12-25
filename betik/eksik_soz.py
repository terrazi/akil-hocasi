# Bir ünitenin genişletmesinde sözlükte bulunmayan hedef dil sözcükleri: python3 eksik_soz.py a1_03 [a1_04 …]
import sys,re,json
D='/home/claude/dil/'; sys.path[:0]=[D+'dersler']; from birlestir import satirlar
for l in('ka','en'):
    S={k.lower() for k in json.load(open(D+f'program/veri/sozluk_{l}.json'))}; Y={}
    for u in sys.argv[1:]:
        for s in satirlar(l,u+'.txt'):
            if s[0] in '#[': continue
            m=re.match('(soz|orn|kon|oku): (.*)',s); H=re.findall(r'\{([^{}]*)\}',s if not s.startswith('yanlis') else s.split('|',1)[1])
            if m: H.append(m[2].rsplit(' = ',1)[0].split(': ',1)[-1])
            if re.match(r'(sec|dinle|resim|esle|sirala)\|',s): H=[]   # yanlış şıklar sayılmaz
            for t in H:
                for w in re.sub(r'[.,!?:;…“”"„–/()+]|\.\.\.','',t.replace('___',' ')).split():
                    q=w.lower()
                    if len(w)>1 and w[0]!='-' and '-' not in w[:-1] and re.search('[ა-ჰA-Za-z]',w) and q not in S and q.replace("'",'ʼ') not in S: Y[w]=t
    print(l,len(Y),Y)
