import sys; sys.argv=['x']
import sherpa_onnx as s, soundfile as sf, numpy as np
D='/home/claude/dil/indir/'
def piper(ad,on):
    p=D+ad+'/'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+on,tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data'),num_threads=2)))
p=D+'kokoro-en-v0_19/'
en=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=p+'model.onnx',voices=p+'voices.bin',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data'),num_threads=2)))
ka=piper('vits-piper-ka_GE-natia-medium','ka_GE-natia-medium.onnx')
S=[('tr','Merhaba! Bugün selamlaşmayı öğreniyoruz.'),('tr','İngilizcede merhaba şöyle denir.'),('en','Hello!'),('tr','Gürcücede ise şöyle denir.'),('ka','გამარჯობა!'),('tr','Şimdi teşekkür edelim. Önce İngilizce.'),('en','Thank you.'),('tr','Şimdi de Gürcüce.'),('ka','გმადლობთ.'),('tr','Çok güzel! Bir kez daha dinleyelim.'),('ka','გამარჯობა!'),('ka','გმადლობთ.')]
for ad in ('dfki','fahrettin','fettah'):
    tr=piper(f'vits-piper-tr_TR-{ad}-medium',f'tr_TR-{ad}-medium.onnx'); o=[]
    for d,m in S:
        a={'tr':tr,'en':en,'ka':ka}[d].generate(m,sid=7 if d=='en' else 0,speed={'tr':1.0,'en':.9,'ka':.8}[d])
        x=np.array(a.samples,dtype=np.float32); n=int(len(x)*24000/a.sample_rate); x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
        r=np.sqrt((x[abs(x)>.02*abs(x).max()]**2).mean()); x=x*.09/r; x=np.clip(x,-.95,.95); o+=[x,np.zeros(int(24000*.55))]
    sf.write(f'/home/claude/dil/ornek/karma_{ad}.wav',np.concatenate(o),24000); print(ad,sum(map(len,o))/24000)
