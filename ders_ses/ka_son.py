# Gürcüce tek sözcükte sondaki ს/ც duyuluyor mu: son ünlünün ardındaki 4–10 kHz gücünün ünlüye oranı (dB)
import json,hashlib,os,re,subprocess,numpy as np
Y='/home/claude/dil/ders_ses/ses/'
def oku(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','22050','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
def son(x,sr=22050):   # (son ıslığın düzeyi dB, süresi sn)
    n=512; F=np.array([np.abs(np.fft.rfft(x[i:i+n]*np.hanning(n)))**2 for i in range(0,len(x)-n,n//2)]); f=np.fft.rfftfreq(n,1/sr); al=F[:,(f>150)&(f<1500)].sum(1); us=F[:,(f>4000)&(f<10000)].sum(1); m=al.max(); u=np.where(al>.05*m)[0][-1]   # son ünlü
    s=us[u+1:]; 
    if len(s)==0: return -99,0
    d=10*np.log10(s.max()/m+1e-12); return round(float(d),1),round(float((s>.15*s.max()).sum()*n/2/sr),2)
if __name__=='__main__':
    import random
    R={}
    for i in(0,1): R.update(json.load(open(f'/home/claude/dil/ders_ses/rapor_ka_{i}.json')))
    W=[u for u in R if len(u.split())==1 and re.fullmatch('[ა-ჰ]{2,}[სც][.!?]',u)]; f=lambda u:Y+hashlib.md5(('ka'+u+'None').encode()).hexdigest()+'.mp3'
    A=[u for u in W if R[u][0]/R[u][1]>=.3 and os.path.exists(f(u))]; B=[u for u in W if R[u][0]==0 and os.path.exists(f(u))]; random.seed(4); B=random.sample(B,150)
    a=[(son(oku(f(u))),u) for u in A]; b=[(son(oku(f(u))),u) for u in B]; print(len(W),len(A)); print('kuşkulu',np.percentile([x[0][0] for x in a],[5,25,50,75,95])); print('temiz',np.percentile([x[0][0] for x in b],[5,25,50,75,95])); print(sorted(a)[:12]); print(sorted(b)[:8])
