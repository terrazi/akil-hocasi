# kullanım: içinde kaynakla(dosya,[(aranan,kaynak)]) — "genel bilgi" satırına kaynak yazar
def kaynakla(f,L):
    s=open(f,encoding='utf8').read().split('\n')
    for k,src in L:
        n=[i for i,l in enumerate(s) if k in l and l[0]!='#']; assert len(n)==1,(k,n)
        assert s[n[0]].endswith('|genel bilgi'),k; s[n[0]]=s[n[0]][:-11]+src
    open(f,'w',encoding='utf8').write('\n'.join(s))
