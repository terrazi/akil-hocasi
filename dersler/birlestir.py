# Ders dosyasını, varsa <dil>/ek/ içindeki genişletme dosyasıyla birleştirip satır listesi verir.
import os
B=os.path.dirname(os.path.abspath(__file__))+'/'
def bol(L):   # {ders no: {izle, dene, test}}, sırayla; 'bas': ilk satırlar, 'unite': ünite testi
    O={'bas':[],'unite':[]}; d=None; h=O['bas']
    for l in L:
        if l.startswith('@@'): O['unite'].append(l) if len(l)>2 else None; h=O['unite']; continue
        if l[0]=='@': d=l[2:].split('|')[0].strip(); O[d]={'ad':l,'izle':[],'dene':[],'test':[]}; h=O[d]['izle']; continue
        if l in('[dene]','[test]'): h=O[d][l[1:-1]]; continue
        h.append(l)
    return O
def oku(f): return [s for s in open(f,encoding='utf8').read().split('\n') if s.strip()]
def satirlar(d,ad):   # ad: a1_01.txt
    L=oku(B+f'{d}/{ad}'); e=B+f'{d}/ek/{ad}'
    if not os.path.exists(e): return L
    A,E=bol(L),bol(oku(e))
    for k,v in E.items():
        if k=='bas': continue
        if k=='unite': A['unite']+=v; continue
        if k in A: [A[k][x].extend(v[x]) for x in('izle','dene','test')]
        else: A[k]=v
    O=A['bas'][:]
    for k,v in A.items():
        if k in('bas','unite'): continue
        O+=[v['ad']]+v['izle']+['[dene]']+v['dene']+['[test]']+v['test']
    return O+(A['unite'][:1]+A['unite'][1:] if A['unite'] else [])
