# Kuşkulu İngilizce sözcük seslerini iki güçlü tanımayla (Parakeet TDT 0.6b v2, Whisper small.en) yeniden yargılar; okunuşa göre. python3 en_hakem.py <0|1> → hakem_<p>.json {ses: {sözcük: [fark, duyulanlar]}}
import sys,json,glob,os,hashlib,subprocess,re,numpy as np,sherpa_onnx as s
Y='/home/claude/dil/ders_ses/'; I='/home/claude/dil/indir/'; sys.path.insert(0,Y); from en_kusku import ipa,uz; from en_metin import oku_metni
PK=WH=None
def pk():
    global PK
    if PK is None: M=I+'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/'; PK=s.OfflineRecognizer.from_transducer(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',joiner=M+'joiner.int8.onnx',tokens=M+'tokens.txt',num_threads=1,model_type='nemo_transducer')
    return PK
def wh():
    global WH
    if WH is None: M=I+'sherpa-onnx-whisper-small.en/small.en-'; WH=s.OfflineRecognizer.from_whisper(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',tokens=M+'tokens.txt',num_threads=1)
    return WH
def dinle(R,x):
    t=R.create_stream(); t.accept_waveform(16000,np.concatenate([np.zeros(6400,'float32'),x.astype('float32'),np.zeros(8000,'float32')])); R.decode_stream(t); return t.result.text.strip()
IP={}
def ok(t):
    if t not in IP: IP[t]=ipa([t])[0]
    return IP[t]
SAY={'1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','20':'twenty','100':'a hundred','6th':'sixth','12th':'twelfth','80th':'eightieth','5th':'fifth','8th':'eighth','9th':'ninth','3rd':'third','2nd':'second','1st':'first','4th':'fourth','10th':'tenth','20th':'twentieth'}
def fark(t,h):
    h=oku_metni(h); a,b=ok(oku_metni(t)),ok(h) if re.search('[A-Za-z]',h) else ''   # iki yan da aynı okunuş kuralından geçer (1890 = eighteen ninety)
    return round(uz(a,b)/max(1,len(a)),3) if b else 1.5
def oku(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
def yargi(t,x,hep=False,es=0):   # (en iyi fark, duyulanlar); ilk tanıma tam tutarsa ikincisi çalışmaz
    h=[dinle(pk(),x)]; q=[fark(t,h[0])]
    if q[0]>es or hep: h.append(dinle(wh(),x)); q.append(fark(t,h[1]))
    return min(q),h,q
def dosya(t,ad): u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; return Y+('ses/' if ad=='heart' else f'ses_{ad}/')+hashlib.md5(('en'+u+'None').encode()).hexdigest()+'.mp3'
if __name__=='__main__':
    p=int(sys.argv[1]); RF=Y+f'hakem_{p}.json'; R=json.load(open(RF)) if os.path.exists(RF) else {}
    for ad in('heart','bella','michael','emma'):
        S={}
        for f in glob.glob(Y+('kusku/' if ad=='heart' else f'kusku_{ad}/')+'secim_*.json'): S.update(json.load(open(f)))
        L=sorted(w for w,v in S.items() if min(v[0],v[2])>.3)[p::2]; O=R.setdefault(ad,{})
        for i,w in enumerate(L):
            if w in O or not os.path.exists(dosya(w,ad)): continue
            q,h,_=yargi(w,oku(dosya(w,ad))); O[w]=[q,h]
            if i%50==0: json.dump(R,open(RF,'w'),ensure_ascii=False)
        json.dump(R,open(RF,'w'),ensure_ascii=False); print(ad,len(O),'tam tutan',sum(v[0]==0 for v in O.values()),'≤.2',sum(0<v[0]<=.2 for v in O.values()),'>.2',sum(v[0]>.2 for v in O.values()),flush=True)
