import json,subprocess,numpy as np,soundfile as sf
L='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'; P=json.load(open('parca.json'))[72:105]; assert len(P)==33
r=32000; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ders1.mp3','-ac','1','-ar',str(r),'-f','f32le','-'],capture_output=True).stdout,'float32'); T=[]; O={}
import os
os.makedirs('/home/claude/dil/ders_ses/harf_yapay',exist_ok=True)
os.system('cp -n /home/claude/dil/ders_ses/harf/*_ses.mp3 /home/claude/dil/ders_ses/harf_yapay/')
for h,(a,b,t,f) in zip(L,P):
    y=x[int((a-.07)*r):int((b+.12)*r)].copy(); k=int(.015*r); y[:k]*=np.linspace(0,1,k); y[-3*k:]*=np.linspace(1,0,3*k)
    pk=abs(y).max(); y=y/pk*.8; O[h]=(round(b-a,2),round(float(pk),2)); f='/tmp/k.wav'; sf.write(f,np.concatenate([np.zeros(1500),y,np.zeros(3000)]),r)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-b:a','96k','/home/claude/dil/ders_ses/harf/'+h+'_ses.mp3'],check=True); T+=[y,np.zeros(int(.75*r))]
print(O); sf.write('/tmp/t.wav',np.concatenate(T),r); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/t.wav','-b:a','128k','/home/claude/dil/ders_ses/Gürcü alfabesi gerçek ses.mp3'],check=True)
