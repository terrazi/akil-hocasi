import os,sys,re,glob,random,time,numpy as np,sherpa_onnx as s,soundfile as sf
I='/home/claude/dil/indir/'; K=I+'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
def sup(nt=1): return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=K+'duration_predictor.int8.onnx',text_encoder=K+'text_encoder.int8.onnx',vector_estimator=K+'vector_estimator.int8.onnx',vocoder=K+'vocoder.int8.onnx',tts_json=K+'tts.json',unicode_indexer=K+'unicode_indexer.bin',voice_style=K+'voice.bin'),num_threads=nt)))
def de(T,t,sid,hiz=1.0,adim=8):
    g=s.GenerationConfig(); g.sid=sid; g.speed=hiz; g.num_steps=adim; g.extra={'lang':'tr'}; a=T.generate(t,g); return np.array(a.samples),a.sample_rate
def pip(ad): p=I+f'vits-piper-tr_TR-{ad}-medium/'; return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+f'tr_TR-{ad}-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data')))) 
a=I+'sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12/'
def cumleler(n):
    L=[]
    for f in sorted(glob.glob('/home/claude/dil/dersler/*/*.txt')):
        for l in open(f,encoding='utf8'):
            if l.startswith(('anlat:','kultur:')) and '{' not in l and not re.search('[0-9“”(]',l): L+=[c for c in re.split(r'(?<=[.!?]) ',l.split(': ',1)[1].strip()) if 25<len(c)<140]
    random.seed(11); return random.sample(sorted(set(L)),n)
tem=lambda t:re.sub('[^a-zçğıöşü]','',t.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('î','i').replace('û','u'))
def cer(r,h):
    r,h=tem(r),tem(h); d=list(range(len(h)+1))
    for i,c in enumerate(r,1):
        o,d[0]=d[0],i
        for j,e in enumerate(h,1): o,d[j]=d[j],min(d[j]+1,d[j-1]+1,o+(c!=e))
    return d[-1],len(r)
if __name__=='__main__':
    R=s.OfflineRecognizer.from_omnilingual_asr_ctc(model=a+'model.int8.onnx',tokens=a+'tokens.txt',num_threads=1)
    def duy(x,sr): st=R.create_stream(); st.accept_waveform(sr,np.concatenate([np.zeros(sr//3),x/abs(x).max()*.7,np.zeros(sr//3)]).astype('float32')); R.decode_stream(st); return st.result.text
    C=cumleler(16); T=sup(); print('ses sayısı',T.num_speakers)
    for i in range(T.num_speakers):
        E=N=S=0; c=time.process_time()
        X=[de(T,t,i) for t in C]; c=time.process_time()-c; kotu=[]
        for t,(x,sr) in zip(C,X):
            h=duy(x,sr); e,n=cer(t,h); E+=e;N+=n;S+=len(x)/sr
            if e>4: kotu.append((t[:60],h[:60]))
        print('sup',i,'hata %',round(100*E/N,1),'süre',round(S,1),'sn/sn',round(c/S,2),kotu[:2],flush=True)
    for ad in('dfki','fahrettin','fettah'):
        P=pip(ad); E=N=S=0
        for t in C: q=P.generate(t,speed=1.0); x=np.array(q.samples); e,n=cer(t,duy(x,q.sample_rate)); E+=e;N+=n;S+=len(x)/q.sample_rate
        print('piper',ad,'hata %',round(100*E/N,1),'süre',round(S,1),flush=True)
