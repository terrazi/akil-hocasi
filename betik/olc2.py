import sys; sys.path.insert(0,'/home/claude/dil/betik'); from olc import *
import soundfile as sf
# tek sözcük: tanıyıcıya Gürcüce bağlam sağlamak için sabit bir giriş cümlesinin ardına eklenir, yalnız son kısım ölçülür
T0=tts(.333,.333); g0=T0.generate('ახლა მოუსმინეთ ამ ქართულ სიტყვას.',speed=.9); G=np.array(g0.samples); G/=abs(G).max(); sr=g0.sample_rate; on=duy(G,sr); print('giriş:',on)
def kuyruk(h):   # girişten sonraki metin: "სიტყვას" sonrası
    t=tem(h); k=tem(on)[-4:]; i=t.rfind(k); return t[i+4:] if i>=0 else t[len(tem(on)):]
def sozcuk(x):
    x=x/abs(x).max(); return kuyruk(duy(np.concatenate([G*.7,np.zeros(sr//4),x*.7]),sr))
def skor(T,h,ek='.',n=1):
    E=N=0; k=[]
    for w in W:
        al=[]
        for _ in range(n):
            x=np.array(T.generate(w+ek,speed=h).samples); e,m=cer(w,sozcuk(x)); al.append(e)
            if not e: break
        E+=min(al);N+=m
        if min(al): k.append(w)
    return round(100*E/N,1),k
if __name__=='__main__':
    for ns,nw,h,n in [(.667,.8,.8,1),(.45,.5,.8,1),(.333,.333,.8,1),(.333,.333,.65,1),(.2,.2,.8,1),(.5,.6,.8,6)]:
        T=tts(ns,nw); s_,k=skor(T,h,n=n); print(f'ns={ns} nw={nw} hız={h} aday={n}: sözcük hata %{s_}, kusurlu {len(k)}/{len(W)}',' '.join(k) if n>1 else '',flush=True)
