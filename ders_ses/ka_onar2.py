# Denetimde takılan Gürcüce / Türkçe sesleri yeniden üretir: python3 ka_onar2.py <ka|tr> <liste.json [[karma, okunacak yazı, perde|null]…]> <süreç> [dakika] → kusku2_<dil>/<karma>.mp3 + onar_<süreç>.json {karma: [yeni fark, duyulan]}
# Adaylar denetimdeki hakemle yargılanır; eskisiyle karşılaştırma yerelde (en_sec2.py).
import sys,json,os,time,subprocess,shutil,numpy as np,soundfile as sf,sherpa_onnx as s
d,LS,PC=sys.argv[1],sys.argv[2],int(sys.argv[3]); DK=float(sys.argv[4]) if len(sys.argv)>4 else 999; t0=time.time(); Y='/home/claude/dil/ders_ses/'; sys.path[:0]=[Y]; import ka_hakem as K
I='/home/claude/dil/indir/'; C=Y+f'kusku2_{d}/'; os.makedirs(C,exist_ok=True); RF=C+f'onar_{PC}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}; _T={}
if d=='ka':
    p=I+'vits-piper-ka_GE-natia-medium/'; AD=[((.2,.2),.8),((.5,.6),.8),((.05,.05),.74),((.667,.8),.8),((.333,.333),.86),((.45,.5),.7),((.667,.6),.86),((.3,.8),.76)]
    def soyle(t,n):
        ns,h=AD[n]
        if ns not in _T: _T[ns]=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data',noise_scale=ns[0],noise_scale_w=ns[1]),num_threads=1)))
        a=_T[ns].generate(t,speed=h+(.05 if len(t.split())>3 else 0)); return np.array(a.samples),a.sample_rate
    SUZ='highpass=f=70,equalizer=f=3000:t=q:w=1:g=2,adelay=60,apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7'
else:
    from tr_ses import sup,de; T=sup(); AD=[(.96,8),(.92,12),(.98,10),(.88,16),(.94,20),(.85,12)]
    def kirp(x,sr): e=np.abs(x)>.012*np.abs(x).max(); i=np.where(e)[0]; return x[max(0,i[0]-int(.02*sr)):i[-1]+int(.04*sr)]
    def soyle(t,n): x,sr=de(T,t,0,*AD[n]); return kirp(x,sr),sr
    SUZ='highpass=f=70,adelay=30,apad=pad_dur=0.06,loudnorm=I=-18:TP=-2:LRA=7'
for h,t,q in json.load(open(LS))[PC::int(os.environ.get('PAY','2'))]:
    if h in R: continue
    if time.time()-t0>DK*60: break
    en=(9,'')
    for n in range(len(AD)):
        x,sr=soyle(t if t[-1:] in '.!?,' else t+'.',n)
        if len(x)<sr*.12 or abs(x).max()<1e-4: continue
        w,g=f'/tmp/ko{d}{PC}.wav',f'/tmp/ko{d}{PC}.mp3'; sf.write(w,x/abs(x).max()*.85,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',(f'rubberband=pitch={q}:formant=shifted,' if q and q not in('1.0','1') else '')+SUZ,'-ar','24000','-ac','1','-b:a','48k',g],check=True)
        v,a=(K.yargi if d=='ka' else K.yargitr)(t,K.oku(g),.15)
        if v<en[0]: en=(v,a); shutil.copy(g,g+'.iyi')
        if v<=.03: break
    if en[0]<9: shutil.copy(f'/tmp/ko{d}{PC}.mp3.iyi',C+h+'.mp3')
    R[h]=list(en); json.dump(R,open(RF,'w'),ensure_ascii=False)
print('bitti',len(R),'kusursuz',sum(v[0]<=.03 for v in R.values()))
