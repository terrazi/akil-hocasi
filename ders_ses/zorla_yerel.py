# Okunuşu yanlış olan diyalog (kişi sesli) ve Gürcüce kayıtları yerelde yeniden üretir: zorla_yerel.json [[karma, dil, yazı, okunacak]…]
import sys,json,os,hashlib,subprocess,shutil,numpy as np,soundfile as sf,sherpa_onnx as s
Y='/home/claude/dil/ders_ses/'; sys.path[:0]=[Y,'/home/claude/dil/betik']; from ton import ton; import ka_hakem as K,en_hakem as E
D='/home/claude/dil/indir/'; L=json.load(open(Y+(sys.argv[1] if len(sys.argv)>1 else 'zorla_yerel.json'))); md=lambda t:hashlib.md5(t.encode()).hexdigest()
p=D+'vits-piper-ka_GE-natia-medium/'; k=D+'kokoro-en-v0_19/'; _T={}
def ka(ns): 
    if ns not in _T: _T[ns]=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data',noise_scale=ns[0],noise_scale_w=ns[1]),num_threads=2)))
    return _T[ns]
def en():
    if 'en' not in _T: _T['en']=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=k+'model.onnx',voices=k+'voices.bin',tokens=k+'tokens.txt',data_dir=k+'espeak-ng-data'),num_threads=2)))
    return _T['en']
AD=[((.5,.6),.8),((.2,.2),.8),((.45,.5),.75),((.667,.8),.8),((.05,.05),.8),((.333,.333),.75)]; TN={str(v) for v in ton('ka').values()}
def perde(h,d,t):
    for u in(t,t+'.',t.rstrip(',:;')+'.'):
        if md(d+u+'None')==h: return u,None
        for q in(TN|{str(float(x)) for x in TN if x!='None'} if d=='ka' else [str(i) for i in range(54)]):
            if md(d+u+q)==h: return u,q
    return None
def yol(h): return next((q for q in(Y+f'ses/{h}.mp3',f'/home/claude/dil/diyalog/ses/{h}.mp3') if os.path.exists(q)),None)
def koy(x,r,f,on=''): g='/tmp/zy.wav'; sf.write(g,x/abs(x).max()*.85,r); subprocess.run(['ffmpeg','-v','error','-y','-i',g,'-af',on+'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',f],check=True)
def uret(h,d,t,o):   # → (fark, duyulan, geçici mp3)
    z=perde(h,d,t); assert z,(h,t); u,q=z; o=o if o[-1:] in '.!?"”“' else o.rstrip(',:;')+'.'; eb=(9,'',None)
    for n,(ns,hz) in enumerate(AD):
        if d=='ka': a=ka(ns).generate(o,speed=hz+(.05 if len(o.split())>3 else 0)); on='rubberband=pitch=%s:formant=shifted,'%q if q and q not in('1.0','1') else ''
        else: a=en().generate(o.replace('’',"'"),sid=int(q) if q else 7,speed=(.92,.88,.96,.85,1.0,.9)[n]); on=''
        f=f'/tmp/zy_{h}_{n}.mp3'; koy(np.array(a.samples),a.sample_rate,f,on); x=E.oku(f); v,w=(K.yargi(o,x,.15) if d=='ka' else E.yargi(o,x)[:2]); eb=min(eb,(v,str(w),f))
        if v<=.03: break
    return eb
if __name__=='__main__':
    os.makedirs(Y+'kusku_eski',exist_ok=True); YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a')
    for h,d,t,o in L:
        q,w,f=uret(h,d,t,o); y=yol(h); shutil.copy(y,Y+'kusku_eski/'+h+'.mp3'); shutil.copy(f,y); YN.write(f'{h} 0\n'); YN.flush(); print(q,d,t[:70],'→',w[:120],flush=True)
