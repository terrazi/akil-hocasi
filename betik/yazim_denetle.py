# Yazım denetimi: bütün içerik hunspell sözlükleriyle (/tmp/sozd/<dil>.aff/.dic; npm dictionary-ka/tr/en/en-gb). python3 betik/yazim_denetle.py ka|tr|en → /tmp/kar/yazim_<dil>.txt (sözcük, sayı, ilk yer, satır)
import re,sys,glob,subprocess,collections,os
D='/home/claude/dil/'; l=sys.argv[1]; Y=collections.defaultdict(list)
def dosyalar():
    for d in(('ka',) if l=='ka' else ('en',) if l=='en' else ('ka','en')):
        yield from sorted(glob.glob(D+f'dersler/{d}/??_*.txt'))+sorted(glob.glob(D+f'dersler/{d}/ek/*.txt'))+[D+f'okuma/fikra_{d}.txt']+sorted(glob.glob(D+f'diyalog/metin/{d}_[0-9]*.txt'))+sorted(glob.glob(D+f'yarisma/{d}_*.txt'))+[f for f in glob.glob(D+f'oyunveri/*_{d}.txt')]
RX=dict(ka=r'[ა-ჰ]+(?:-[ა-ჰ]+)*',en=r"[A-Za-z]+(?:['’ʼ][A-Za-z]+)*",tr=r"[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]+(?:['’ʼ][A-Za-zçğıöşüâîû]+)*")[l]
for f in dosyalar():
    for n,z in enumerate(open(f,encoding='utf8'),1):
        z=z.rstrip('\n')
        if z.startswith('yanlis:'): z=re.sub(r'^yanlis: ?\{[^}]*\}','',z)   # bilerek yanlış
        if l=='en': P=re.findall(r'\{([^}]*)\}',z) if 'dersler' in f else []; P+=[z.split(' = ')[0].split(':',1)[-1]] if ' = ' in z and not z.startswith(('anlat','kultur','tablo','#')) else []
        elif l=='tr': P=[re.sub(r'\{[^}]*\}',' ',z)]; P=[x for x in (z.split(' = ',1)[1:] if ' = ' in z and '|' not in z else P)]
        else: P=[z]
        for p in P:
            for w in re.findall(RX,p): Y[w.replace('ʼ',"'").replace('’',"'")].append((os.path.relpath(f,D),n,z))
S=[l,'en-gb'] if l=='en' else [l]; K=list(Y)
def kotu(W,s): return set(subprocess.run(['hunspell','-d','/tmp/sozd/'+s,'-l','-i','UTF-8'],input='\n'.join(W),capture_output=True,text=True).stdout.split('\n'))
B=set(K)
for s in S: B&=kotu(K,s)
B={w for w in B if w}; O=sorted(B,key=lambda w:-len(Y[w])); open(f'/tmp/kar/yazim_{l}.txt','w',encoding='utf8').write('\n'.join(f'{w}\t{len(Y[w])}\t{Y[w][0][0]}:{Y[w][0][1]}\t{Y[w][0][2][:160]}' for w in O)); print(l,'farklı',len(K),'sözlükte olmayan',len(O),' '.join(O[:200]))
