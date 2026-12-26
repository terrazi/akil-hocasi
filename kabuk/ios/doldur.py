# Boş iPhone kabuğuna programın içeriğini ekler: python3 doldur.py <Dil-kabuk.ipa> <program klasörü> <çıktı.ipa> [sesli]   (ses paketi yalnız 'sesli' denirse içine girer; yoksa telefona Dosyalar ile bir kez kopyalanır) (imza yok; Sideloadly kendi Apple kimliğinle imzalar)
import sys,zipfile,os
k,p,c=sys.argv[1:4]; SES='sesli' in sys.argv[4:]; a=zipfile.ZipFile(k); b=zipfile.ZipFile(c,'w',zipfile.ZIP_DEFLATED,allowZip64=True)
for i in a.infolist(): b.writestr(i,a.read(i),i.compress_type)
for d,_,f in os.walk(p):
    for x in sorted(f):
        if x in('ses.pak','ses.dzn') and not SES: continue
        y=os.path.join(d,x); b.write(y,'Payload/Dil.app/program/'+os.path.relpath(y,p),zipfile.ZIP_STORED if x.endswith(('.pak','.webp','.mp3')) else zipfile.ZIP_DEFLATED)
b.close(); print(c,round(os.path.getsize(c)/1e6,1),'MB')
