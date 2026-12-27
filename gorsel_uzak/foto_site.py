#!/usr/bin/env python3
"""Gürcüce sitesi için büyük boy serbest lisanslı fotoğraf adayları (Commons). Kullanıcı yönergesi 27.12 21:36, 22:12, 22:16. foto.py'nin yardımcılarını kullanır.
   konu_site.txt: kimlik|g (fotoğraf) / a (sanat, anıt da olur)|konular;…|arama → cikti/site/aday_NNN.json + tablo_NNN.jpg (satır başına 9 aday)"""
import sys,re,json,io,os,threading,queue; import foto as F; from PIL import Image,ImageOps,ImageDraw,ImageFont
O='cikti/site/'; os.makedirs(O,exist_ok=True); b,s=int(sys.argv[1]),int(sys.argv[2])
SANAT=re.compile(r'(\||^)(drawing|painting|engraving|woodcut|illustration|lithograph|\\bicon\\b|\\bmaps\?\\b|mural|flag of|\\b1\[5-8\]\\d\\d\\b|\\b19\[0-6\]\\d\\b)'); KG=F.KOTU; KA=re.compile('|'.join(p for p in F.KOTU.pattern.split('|') if not SANAT.search(p)),re.I)
ORT=dict(prop='imageinfo|coordinates',iiprop='url|size|mime|extmetadata',iiurlwidth=330,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|ImageDescription|Assessments',colimit='max')
YAKIN={'k-ilia','k-akaki','k-vaja','k-galaktion','k-gogebasvili','k-pirosmani','k-palias','k-javah','k-paracanov','k-baratasvili','f-kutaisi','t-1918'}; ANIT=re.compile(r'(?i)monument|statue|museum|house|grave|tomb|bust|memorial|university|pantheon|sculpture|sculptor|relief|plaque|barelief|bas-relief|necropolis|cemetery|ძეგლ|ბიუსტ|памятник|бюст|могила|manuscript|act of|building|street|square|theat')   # yakın dönem kişileri: kişinin fotoğrafı değil, yalnız anıt, ev, eser
RESIM={'p-cavcavadze','p-gorbeliani','p-nino','p-dadiani','p-bagration','p-antim','p-iberi','p-mirian','p-kakabadze'}; RESIMDE=re.compile(r'(?i)portrait|painting|oil|icon|fresco|mosaic|by |miniature|engrav|lithograph|watercolou?r|dawe|winterhalter'); KIM=['']
def sec(r,kat,tur,arama):
    L=[]; K=KG if tur=='g' else KA
    for x in r.get('query',{}).get('pages',{}).values():
        i=(x.get('imageinfo') or [{}])[0]; m=i.get('extmetadata',{}); g=lambda k:F.temiz(str(m.get(k,{}).get('value',''))); l=g('LicenseShortName'); w,h=i.get('width',0),i.get('height',0); ad=x['title'][5:]
        if i.get('mime') not in('image/jpeg','image/png') or not F.IZIN.search(l) or F.RET.search(l) or max(w,h)<(1400 if tur=='g' else 900) or min(w,h)<600 or max(w,h)/min(w,h)>2.6: continue
        if (KIM[0] in YAKIN or KIM[0][:2]=='p-') and not (ANIT.search(ad) or (KIM[0] in RESIM and RESIMDE.search(ad+' '+g('ImageDescription')[:120]))): continue
        if K.search(ad+' '+g('ImageDescription')[:200]): continue
        q=g('Assessments'); o=w/h; p=5*('featured' in q)+4*('quality' in q)+3*('valued' in q)+min(w*h/1e6,16)/8+(1.3 if 1.25<=o<=1.9 else 0)-(1.5 if o<1 and tur=='g' else 0)-1.2*bool(re.match(r'(IMG|DSC|P\d|\d{5,})',ad))+(2.2-x.get('index',9)*.06 if arama else .6)
        c=(x.get('coordinates') or [None])[0]; L.append(dict(id=x['pageid'],ad=ad,lisans=l,lisans_url=g('LicenseUrl'),kisi=g('Artist')[:120],sayfa=i.get('descriptionurl',''),url=(i.get('thumburl') or '').split('?')[0],w=w,h=h,bilgi=g('ImageDescription')[:220],kalite=q,yer=[round(c['lon'],4),round(c['lat'],4)] if c else None,kat=kat,p=round(p,2)))
    return [a for a in L if a['url']]
P=[l.rstrip('\n').split('|') for l in open(F.B+'konu_site.txt',encoding='utf8') if l.count('|')>=3][b:s]; Y=F.konular([(0,p[2].split(';'),0) for p in P]); Q=queue.Queue(); R={}; V=[]
def indir():
    while True:
        a=Q.get()
        if a is None: return
        if a['id'] in R: continue
        try: im=ImageOps.exif_transpose(Image.open(io.BytesIO(F.al(a['url'])))).convert('RGB'); im.thumbnail((208,160)); R[a['id']]=im
        except Exception: pass
        F.time.sleep(.08)
T=threading.Thread(target=indir); T.start()
for ad,tur,kat,ara in P:
    H={}; KIM[0]=ad
    for k in kat.split(';'):
        if k not in Y: continue
        asil,f=Y[k]; L=sec(F.api(generator='categorymembers',gcmtitle='Category:'+asil,gcmtype='file',gcmlimit=200,**ORT),asil,tur,0) if f else []
        if len(L)<12:
            alt=[x['title'][9:] for x in F.api(list='categorymembers',cmtitle='Category:'+asil,cmtype='subcat',cmlimit=60).get('query',{}).get('categorymembers',[])]
            for a in sorted((a for a in alt if not re.search(r'(?i)\bmaps?\b|people|videos|audio|coat|flags',a)),key=lambda a:not re.search('(?i)quality|featured|views|exterior',a))[:4]: L+=sec(F.api(generator='categorymembers',gcmtitle='Category:'+a,gcmtype='file',gcmlimit=100,**ORT),a,tur,0)
        for a in L: H.setdefault(a['id'],a)
    for a in sec(F.api(3,generator='search',gsrsearch=ara+' filetype:bitmap',gsrnamespace=6,gsrlimit=50,**ORT),'arama: '+ara,tur,1): H.setdefault(a['id'],a)
    S=[]; G=set()
    for a in sorted(H.values(),key=lambda a:-a['p']):
        ky=re.sub(r'[\d\W_]+','',a['ad'].lower())[:22]
        if ky and ky in G and len(S)>2: continue
        G.add(ky); a['n']=len(S); S.append(a); Q.put(a)
        if len(S)>=9: break
    V.append(dict(kim=ad,L=S)); print(ad,len(H),len(S),flush=True)
Q.put(None); T.join(); json.dump(V,open(O+f'aday_{b:03d}.json','w'),ensure_ascii=False); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
for t in range(0,len(V),8):
    I=Image.new('RGB',(110+9*212,8*164),'white'); d=ImageDraw.Draw(I)
    for j,v in enumerate(V[t:t+8]):
        d.text((3,j*164+60),'\n'.join(re.findall('.{1,12}',v['kim'])),fill='black',font=f)
        for a in v['L']:
            im=R.get(a['id']); x=110+a['n']*212
            if im: I.paste(im,(x,j*164)); d.rectangle((x,j*164,x+16,j*164+17),fill='white'); d.text((x+4,j*164),str(a['n']),fill='red',font=f)
    I.save(O+f'tablo_{b+t:03d}.jpg',quality=82)
print('BİTTİ',b,s,F.SAY,flush=True)
