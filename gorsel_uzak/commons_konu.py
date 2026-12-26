#!/usr/bin/env python3
"""Commons konu başlıklarından aday: gorsel/commons_konu.txt → /home/claude/oi/commons/<sıra>/aday.json (en çok 8). Sonra commons.py indir / tablo / al."""
import sys,os,json,re,time,urllib.parse
sys.path.insert(0,'/home/claude/dil/gorsel'); import commons as c
A='https://commons.wikimedia.org/w/api.php?'; OB='/home/claude/oi/konu_bilgi.json'
def api(**p):
    for d in range(6):
        t=time.time(); r=c.getir(A+urllib.parse.urlencode(dict(action='query',format='json',**p))) or {}; time.sleep(max(.22,min(1,(time.time()-t)*.5)))
        if 'error' not in r: return r
        time.sleep(4*(d+1))
    return {}
K=[(s.strip().split('|')[0],s.strip().split('|')[1].split(';')) for s in open('/home/claude/dil/gorsel/commons_konu.txt',encoding='utf8') if '|' in s]
B=json.load(open(OB)) if os.path.exists(OB) else {}
def bilgi():
    ad=[x for x in dict.fromkeys(k for _,L in K for k in L) if x not in B]
    for i in range(0,len(ad),50):
        r=api(titles='|'.join('Category:'+x for x in ad[i:i+50]),prop='categoryinfo'); n={x['to']:x['from'] for x in r.get('query',{}).get('normalized',[])}
        for x in r.get('query',{}).get('pages',{}).values(): z=x.get('categoryinfo',{}); B[n.get(x['title'],x['title'])[9:]]=[z.get('files',0),z.get('subcats',0)]
        json.dump(B,open(OB,'w'),ensure_ascii=False)
KOTU=re.compile(r'nud|naked|topless|breast|erotic|sex|bikini|penis|vulva|fetish|lingerie|porn|condom|corpse|dead\b|blood|gore|autops|wine|beer|vodka|whisk|pork|\bpig|\bham\b|bacon|casino|poker|cigar|smoking|nazi|hitler|trump|putin|biden|obama|\b1[5-8]\d\d\b|\b19[0-6]\d\b|bundesarchiv|\bLCCN|postcard|stamp of|coat of arms|signature',re.I)
def dosya(kat,n=120,**ek):
    r=api(generator='categorymembers',gcmtitle='Category:'+kat,gcmtype='file',gcmlimit=n,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|ImageDescription|Assessments|DateTimeOriginal',**ek); L=[]
    for x in r.get('query',{}).get('pages',{}).values():
        i=(x.get('imageinfo') or [{}])[0]; a=c.uygun(x['title'][5:],i)
        if not a: continue
        m=i.get('extmetadata',{}); g=lambda k: c.temiz(m.get(k,{}).get('value',''))
        if KOTU.search(a['ad']+' '+a['bilgi']) and not re.search('postcard|stamp',kat,re.I): continue
        y=re.search(r'\b(1[89]\d\d)\b',g('DateTimeOriginal'))
        if y and int(y.group(1))<1985: continue
        o=max(a['w'],a['h'])/min(a['w'],a['h']); mp=a['w']*a['h']/1e6; s=0
        if re.search('quality|featured|valued|potd',g('Assessments')): s+=3
        s+=1.2*(o<1.55)+.6*(o<1.35)+min(mp,8)/8+.4*bool(re.search(r'[A-Za-z]{4}',a['ad']))-1.5*bool(re.match(r'(IMG|DSC|P\d|\d+)',a['ad'])); kw=[w[:5].lower() for w in re.findall(r'[A-Za-z]{4,}',kat)]
        s+=.8*any(w in a['ad'].lower() for w in kw); a['p']=s; a['kat']=kat; L.append(a)
    return sorted(L,key=lambda a:-a['p'])
def ara(yalniz=None):
    for i,(tr,L) in enumerate(K):
        k=c.C+f'{i:03d}/'
        if yalniz and tr not in yalniz or not yalniz and os.path.exists(k+'aday.json'): continue
        H=[]
        for kat in L:
            f,s=B.get(kat,[0,0])
            if f: H.append(dosya(kat))
            elif s:
                r=api(list='categorymembers',cmtitle='Category:'+kat,cmtype='subcat',cmlimit=30); alt=[x['title'][9:] for x in r.get('query',{}).get('categorymembers',[])]
                alt=sorted(alt,key=lambda a:not re.search('quality|featured',a,re.I)); 
                for a in alt[:3]:
                    if not KOTU.search(a): H.append(dosya(a,60))
            if any(len(h)>=8 for h in H): break
        T=[];G=set(); H=[h for h in H if h]
        while len(T)<8 and any(H):
            for h in H:
                while h:
                    a=h.pop(0); ky=re.sub(r'[\d\W_]+','',a['ad'].lower())[:18]
                    if a['ad'] in G or ky in G: continue
                    G|={a['ad'],ky}; T.append(a); break
                if len(T)>=8: break
        for n,a in enumerate(T): a['n']=n
        os.makedirs(k,exist_ok=True); json.dump(dict(tr=tr,q=';'.join(L),L=T),open(k+'aday.json','w'),ensure_ascii=False)
        if len(T)<3 or i%60==0: print(i,tr,len(T),flush=True)
if __name__=='__main__':
    c.C='/home/claude/oi/commons/'; os.makedirs(c.C,exist_ok=True); bilgi(); y=[t for t,L in K if not any(sum(B.get(k,[0,0])) for k in L)]; print('konusu bulunamayan',len(y),y,flush=True); ara(sys.argv[1:] or None); print('BİTTİ',flush=True)
