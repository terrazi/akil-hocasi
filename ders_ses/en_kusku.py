# Kuşkulu İngilizce sözcük seslerini yazıya göre değil OKUNUŞA göre ayıklar (queue=cue, bored=board sorun değil): → en_kusku.json {sözcük: [okunuş farkı, duyulan]}
import json,subprocess,re,sys
Y='/home/claude/dil/ders_ses/'
def ipa(L):   # espeak-ng, Amerikan
    o=[]
    for x in L:   # tek tek: çok satırlı girişte satırlar birleşiyor
        r=subprocess.run(['espeak-ng','-v','en-us','--ipa=1','-q',re.sub(r"[^A-Za-z' -]",'',x).strip() or 'x'],capture_output=True,text=True).stdout.replace('\n',''); o.append(re.sub('[ˈˌː_ \u200d]','',r).replace('ɐ','ə').replace('ᵻ','ɪ').replace('ɾ','t').replace('oʊ','o').replace('ɚ','əɹ').replace('ɔɹ','oɹ').replace('ɑ','ɔ'))
    return o
def uz(a,b):
    d=list(range(len(b)+1))
    for i,c in enumerate(a,1):
        o,d[0]=d[0],i
        for j,e in enumerate(b,1): o,d[j]=d[j],min(d[j]+1,d[j-1]+1,o+(c!=e))
    return d[-1]
if __name__=='__main__':
    R={}; [R.update(json.load(open(Y+f'rapor_en_sozcuk_{i}.json'))) for i in(0,1)]
    K=[w for w,v in R.items() if v[0]>.05]; A=ipa(K); B=ipa([R[w][1] for w in K]); assert len(A)==len(B)==len(K),(len(A),len(B),len(K))
    O={w:[round(uz(a,b)/max(1,len(a)),2),R[w][1],a,b,'BAŞ' if a.endswith(b) and a!=b or len(b)>2 and a[1:].endswith(b[1:]) and len(b)<len(a) else ''] for w,a,b in zip(K,A,B)}; json.dump(O,open(Y+'en_kusku.json','w'),ensure_ascii=False,indent=0)
    T=sorted((v[0],w,v[1],v[4]) for w,v in O.items()); print(len(K),'kuşkulu; okunuşu aynı',sum(t[0]==0 for t in T),'; ≤.2',sum(0<t[0]<=.2 for t in T),'; başı kesik',sum(t[3]!='' for t in T)); print('; '.join(f'{w}→{h}({p}{"*" if b else ""})' for p,w,h,b in T[::-1] if p>.2)[:7000])
