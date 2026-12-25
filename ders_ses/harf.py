# 33 Gürcü harfinin adı (ილიალი yok): ses ders_ses/harf/<harf>.mp3 ; en iyi aday ses tanımayla
import sys,subprocess,json,numpy as np,soundfile as sf
sys.path.insert(0,'/home/claude/dil/betik'); import olc,olc2
A=dict(zip('აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ','ანი ბანი განი დონი ენი ვინი ზენი თანი ინი კანი ლასი მანი ნარი ონი პარი ჟანი რაე სანი ტარი უნი ფარი ქანი ღანი ყარი შინი ჩინი ცანი ძილი წილი ჭარი ხანი ჯანი ჰაე'.split())); assert len(A)==33
M=[(olc.tts(*q),h) for q,h in (((.5,.6),.75),((.45,.5),.7),((.2,.2),.75),((.667,.8),.8))]; R={}; top=[]
for h,ad in A.items():
    al=[]
    for n in range(8):
        T,z=M[n%4]; x=np.array(T.generate(ad+'.',speed=z).samples); e,m=olc.cer(ad,olc2.sozcuk(x)); al.append((e,n,x))
        if e==0: break
    e,_,x=min(al,key=lambda q:q[:2]); R[h]=[ad,e]; x=x/abs(x).max()*.8; sf.write('/tmp/h.wav',x,22050); top+=[x,np.zeros(15000)]
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/h.wav','-af','highpass=f=70,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',h+'.mp3'],check=True)
json.dump(R,open('harf.json','w'),ensure_ascii=False); print([k+' '+v[0] for k,v in R.items() if v[1]])
sf.write('/tmp/top.wav',np.concatenate(top),22050); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/top.wav','-b:a','96k','../Gürcü alfabesi 33 harf.mp3'],check=True)
