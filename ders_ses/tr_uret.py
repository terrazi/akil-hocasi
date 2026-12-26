# Türkçe anlatım seslerini üretir: python3 tr_uret.py <ses 1..4> <dakika> <0|1 süreç> [liste.json] [hedef klasör]
#   ses numaraları kullanıcının dinlediği örnek sırasıdır (tr_ornek). Her ses tanımayla denetlenir; en çok 4 deneme, en iyisi saklanır. Kuşkulular ders_ses/rapor_tr_<süreç>.json
import sys,os,json,time,subprocess,re,numpy as np,soundfile as sf,sherpa_onnx as s
Y='/home/claude/dil/ders_ses/'; sys.path[:0]=[Y]; from tr_ses import sup,de,cer,a
SID={1:0,2:2,3:8,4:9}[int(sys.argv[1])]; dk=float(sys.argv[2]); PC=int(sys.argv[3]); LS=sys.argv[4] if len(sys.argv)>4 else Y+'tr_liste.json'; H=(sys.argv[5] if len(sys.argv)>5 else Y+'ses_tr').rstrip('/')+'/'
os.makedirs(H,exist_ok=True); NO=H+'ses_no.txt'
if not os.path.exists(NO): open(NO,'w').write(sys.argv[1])
if (open(NO).read().strip() or sys.argv[1])!=sys.argv[1]: sys.exit('klasörde '+open(NO).read()+' numaralı ses var; ses değişecekse önce klasörü boşalt')
t0=time.time(); L=[(h,t) for i,(h,t) in enumerate(json.load(open(LS,encoding='utf8')).items()) if i%int(os.environ.get('PAY','2'))==PC and not os.path.exists(H+h+'.mp3')]
T=sup(); R=s.OfflineRecognizer.from_omnilingual_asr_ctc(model=a+'model.int8.onnx',tokens=a+'tokens.txt',num_threads=1); RP=Y+f'rapor_tr_{PC}.json' if H==Y+'ses_tr/' else H+f'rapor_{PC}.json'; RA=json.load(open(RP)) if os.path.exists(RP) else {}
def duy_(x,sr): st=R.create_stream(); st.accept_waveform(sr,np.concatenate([np.zeros(sr//3),x/max(1e-6,abs(x).max())*.7,np.zeros(sr//3)]).astype('float32')); R.decode_stream(st); return st.result.text
def kirp(x,sr): e=np.abs(x)>.012*np.abs(x).max(); i=np.where(e)[0]; return x[max(0,i[0]-int(.02*sr)):i[-1]+int(.04*sr)]
# kısa parçada tanıma dili karıştırıyor: ses, bilinen bir Türkçe sözün ardına eklenip dinlenir
KAL='Öğretmen bugün bize şunu söyledi'; KX,KSR=de(T,KAL+'.',SID,1.0,10); KX=kirp(KX,KSR); KE=cer(KAL,duy_(KX,KSR))[0]
def olc(t,x,sr):
    d=duy_(x,sr); e,k=cer(t,d)
    if e<=1 or e/max(1,k)<=.08 or len(t)>45: return e,k,d
    d2=duy_(np.concatenate([KX/abs(KX).max()*.8,np.zeros(int(.25*sr)),x/abs(x).max()*.8]),sr); e2=max(0,cer(KAL+' '+t,d2)[0]-KE); return (e2,k,d2) if e2<e else (e,k,d)
n=0; sn=0; den=0
for h,t in L:
    if time.time()-t0>dk*60: break
    en=None
    for hiz,ad in((.96,8),(.92,12),(.98,10),(.88,16)):
        x,sr=de(T,t,SID,hiz,ad); den+=1
        if len(x)<sr*.12: continue
        x=kirp(x,sr); e,k,d=olc(t,x,sr); p=e/max(1,k)
        if en is None or p<en[0]: en=(p,x,sr,d)
        if e<=1 or p<=.08: break
    if en is None: RA[h]=[1,t,'']; continue
    p,x,sr,d=en; f=f'/tmp/tru_{PC}.wav'; sf.write(f,x/abs(x).max()*.85,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','highpass=f=70,adelay=30,apad=pad_dur=0.06,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',H+h+'.tmp.mp3'],check=True); os.rename(H+h+'.tmp.mp3',H+h+'.mp3'); n+=1; sn+=len(x)/sr
    if p>.15: RA[h]=[round(p,2),t,d]
    else: RA.pop(h,None)
json.dump(RA,open(RP,'w',encoding='utf8'),ensure_ascii=False,indent=0); print('üretilen',n,'süre sn',round(sn),'geçen',round(time.time()-t0),'deneme',den,'kuşkulu',len(RA),'kalan',len(L)-n)
