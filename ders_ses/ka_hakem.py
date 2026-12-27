# Gürcüce ses yargısı: omnilingual CTC (300M, kuşkuluda 1B) çıktısı yalnız Gürcüce harflere kısıtlanarak çözülür (yabancı yazıya kayma olmaz). yargi(metin, 16 kHz ses) → (fark, duyulan)
# Benzer sesler (ტ/თ/დ, პ/ფ/ბ, კ/ქ/გ, ყ/კ, წ/ც/ძ, ჭ/ჩ/ჯ, ხ/ჰ/ღ) tanımada karışır: yarım hata sayılır.
import sys,json,os,re,subprocess,hashlib,numpy as np,onnxruntime as ort
I='/home/claude/dil/indir/sherpa-onnx-omnilingual-asr-1600-languages-%s-ctc-int8-2025-11-12/'; Y='/home/claude/dil/ders_ses/'
TK=[l.rstrip('\n').rsplit(' ',1) for l in open(I%'300M'+'tokens.txt',encoding='utf8')]; TK={int(b):a for a,b in TK if b.isdigit()}
GE=[i for i,a in TK.items() if re.fullmatch('[ა-ჰ]',a.replace('▁',''))]; BOS=0; BOS_=[0,1,2,3]+[i for i,a in TK.items() if not a.replace('▁','').strip()]
# Türkçe için aynı yöntem: yalnız Türkçe harfler
TRH=[i for i,a in TK.items() if re.fullmatch('[a-zçğıöşü]',a.replace('▁',''))]
_M={}
def model(b):
    if b not in _M: o=ort.SessionOptions(); o.intra_op_num_threads=int(os.environ.get('KA_T','1')); _M[b]=ort.InferenceSession(I%b+'model.int8.onnx',o,providers=['CPUExecutionProvider'])
    return _M[b]
def coz(x,b='300M',H=None):
    x=x.astype('f4'); x=np.concatenate([np.zeros(5000,'f4'),x,np.zeros(6400,'f4')]); x=(x-x.mean())/np.sqrt(x.var()+1e-5); m=model(b); L=m.run(None,{m.get_inputs()[0].name:x[None]})[0][0]
    GE_=H or GE; g=np.array(GE_); k=np.where(np.isin(L.argmax(1),BOS_),BOS,g[L[:,GE_].argmax(1)]);   # boş olmayan her karede en olası Gürcüce harf
    o=[a for i,a in enumerate(k) if a!=BOS and (i==0 or a!=k[i-1])]; return ''.join(TK[a].replace('▁','') for a in o)
GR=['ტთდ','პფბ','კქგყ','წცძ','ჭჩჯშჟ','ხჰღყ','სზ','ცს','ვუ','ძზ']; YA={(a,b) for g in GR for a in g for b in g if a!=b}
SAY=[(1000,'ათას'),(100,'ას')]
def tem(t): return re.sub('[^ა-ჰ]','',t.replace('ჴ','ხ').replace('ჲ','ი'))
def fark(r,h):
    r,h=tem(r),h; d=[j*1. for j in range(len(h)+1)]
    for i,c in enumerate(r,1):
        o,d[0]=d[0],float(i)
        for j,e in enumerate(h,1): o,d[j]=d[j],min(d[j]+1,d[j-1]+1,o+(0 if c==e else .5 if (c,e) in YA else 1))
    return round(d[-1]/max(1,len(r)),3)
def oku(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4')
def yargi(t,x,es=.1):
    a=coz(x); q=fark(t,a)
    if q>es: b=coz(x,'1B'); p=fark(t,b); return (p,b) if p<q else (q,a)
    return q,a
def yol(u,ton=None): h=hashlib.md5(('ka'+u+str(ton)).encode()).hexdigest(); return next((p for p in(Y+f'ses/{h}.mp3',f'/home/claude/dil/diyalog/ses/{h}.mp3') if os.path.exists(p)),None)

from difflib import SequenceMatcher
YT={(a,b) for g in('bp','dt','ckğg','cçj','sşz','iıu','oöu','uü','ae','vf','yiı','kğ','mn') for a in g for b in g if a!=b}
def temtr(t): return re.sub('[^a-zçğıöşü]','',t.replace('İ','i').replace('I','ı').lower().replace('â','a').replace('î','i').replace('û','u').replace('w','v').replace('q','k').replace('x','ks'))
def farktr(r,h):
    r=temtr(r); d=[j*1. for j in range(len(h)+1)]
    for i,c in enumerate(r,1):
        o,d[0]=d[0],float(i)
        for j,e in enumerate(h,1): o,d[j]=d[j],min(d[j]+(.3 if e in 'ğy' else 1),d[j-1]+(.3 if c in 'ğy' else 1),o+(0 if c==e else .5 if (c,e) in YT else 1))
    return round(d[-1]/max(1,len(r)),3)
def yargitr(t,x,es=.2):
    a=coz(x,H=TRH); q=farktr(t,a)
    if q>es: b=coz(x,'1B',H=TRH); p=farktr(t,b); return (p,b) if p<q else (q,a)
    return q,a
