# Harf örnek sözcüklerinin sesi: eksikleri üretir, ölçümde kusurlu olanları daha çok denemeyle iyileştirir (yalnız daha iyiyse değiştirir). Dosya adı derslerdekiyle aynıdır.
import sys,os,json,hashlib,subprocess,numpy as np,soundfile as sf
sys.path[:0]=['/home/claude/dil/betik','/home/claude/dil/ders_ses']
import olc,olc2
Y='/home/claude/dil/ders_ses/'; O=json.load(open('/home/claude/dil/program/veri/ornek_ka.json')); W=sorted({w for q in O.values() for w,_,_ in q})
AD=[(olc.tts(*q),h) for q,h in (((.5,.6),.8),((.45,.5),.75),((.2,.2),.8),((.667,.8),.8),((.333,.333),.7))]
RF=Y+'rapor_ornek.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
for w in W:
    if w in R and (R[w]==0 or '-tekrar' not in sys.argv): continue
    u=w+'.'; h=hashlib.md5(('ka'+u+'None').encode()).hexdigest(); f=Y+'ses/'+h+'.mp3'; d='/home/claude/dil/diyalog/ses/'+h+'.mp3'; var=f if os.path.exists(f) else d if os.path.exists(d) else None; e0=99
    if var:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',var,'-ar','22050','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32'); e0=min(olc.cer(u,olc2.sozcuk(x))[0],olc.cer(u,olc.duy(x,22050))[0])
    en=(e0,None)
    for n in range(14):
        if en[0]==0: break
        M,hz=AD[n%5]; x=np.array(M.generate(u,speed=hz).samples); e=olc.cer(u,olc2.sozcuk(x))[0]
        if e<en[0]: en=(e,x)
    if en[1] is not None:
        x=en[1]; sf.write('/tmp/ornek.wav',x/abs(x).max()*.85,22050)
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/ornek.wav','-af','highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',f],check=True)
    R[w]=en[0]; print(w,e0,'->',en[0],flush=True) if e0 else None
    json.dump(R,open(RF,'w'),ensure_ascii=False)
print('toplam',len(R),'kusurlu',{w:e for w,e in R.items() if e})
