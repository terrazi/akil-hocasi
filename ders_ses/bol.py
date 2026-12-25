import subprocess,numpy as np,sys,json
sys.path.insert(0,'/home/claude/dil/betik'); import olc
r=22050; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ders1.mp3','-ac','1','-ar',str(r),'-f','f32le','-'],capture_output=True).stdout,'float32'); np.save('x.npy',x)
h=220; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); db=20*np.log10(e+1e-7); print('gürültü tabanı',np.percentile(db,[2,5,10,25,50,90]).round(1))
th=max(np.percentile(db,8)+10,np.percentile(db,95)-38); on=db>th; S=[];i=0
while i<len(on):
    if on[i]:
        j=i
        while j<len(on) and on[j:j+22].any(): j+=1
        if (j-i)>=6: S.append((i*h/r,j*h/r))
        i=j
    else: i+=1
print('eşik',th.round(1),'parça',len(S)); O=[]
for n,(a,b) in enumerate(S):
    y=x[max(0,int((a-.05)*r)):int((b+.08)*r)]; 
    f=np.abs(np.fft.rfft(y*np.hanning(len(y)))); t=olc.duy(y,r) if b-a<25 else '(uzun)'
    c=np.correlate(y[:8000]-y[:8000].mean(),y[:8000],'full')[len(y[:8000])-1:]; k=np.argmax(c[55:300])+55; O.append((round(a,2),round(b,2),t,round(r/k))); print(n,round(a,2),round(b-a,2),round(r/k),t)
json.dump(O,open('parca.json','w'),ensure_ascii=False)
