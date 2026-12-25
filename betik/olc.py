import sherpa_onnx as s, numpy as np, re, time, itertools, os; NT=int(os.environ.get('OLC_T','2'))
D='/home/claude/dil/indir/'; p=D+'vits-piper-ka_GE-natia-medium/'; a=D+'sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12/'
R=s.OfflineRecognizer.from_omnilingual_asr_ctc(model=a+'model.int8.onnx',tokens=a+'tokens.txt',num_threads=NT)
def tts(ns,nw): return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data',noise_scale=ns,noise_scale_w=nw),num_threads=NT)))
def duy(x,sr):
    x=np.concatenate([np.zeros(sr//3),x/abs(x).max()*.7,np.zeros(sr//3)]).astype('float32'); st=R.create_stream(); st.accept_waveform(sr,x); R.decode_stream(st); return st.result.text
tem=lambda t:re.sub(r'[^ა-ჰ]','',t)
def cer(r,h):
    r,h=tem(r),tem(h); d=list(range(len(h)+1))
    for i,c in enumerate(r,1):
        o,d[0]=d[0],i
        for j,e in enumerate(h,1): o,d[j]=d[j],min(d[j]+1,d[j-1]+1,o+(c!=e))
    return d[-1],len(r)
W='გამარჯობა გმადლობთ ქარი კარი თოვლი ტყე ფული პური ყავა ჭიქა ჩიტი ძაღლი წყალი ცხენი ჟურნალი შაქარი ჯარი ღამე კატა სახლი ბაღი დილა საღამო მეგობარი სკოლა მასწავლებელი წიგნი ფანჯარა მაგიდა ყვავილი თევზი კვერცხი ვაშლი ყურძენი საზამთრო დედა მამა ბავშვი ქალაქი მთა ზღვა მდინარე ექიმი თეთრი შავი წითელი ლურჯი მწვანე ყვითელი დიდი პატარა'.split()
C=['ნინო პატარა გოგოა.','მას ჰყავს თეთრი კატა.','დილით ნინო ბაღში მიდის.','ფისოც მასთან ერთად მიდის.','ხეზე ჩიტი ზის.','კატა ჩიტს უყურებს.','ჩიტი მღერის და მიფრინავს.','როგორ ხარ?','სად ცხოვრობ?','მე თურქეთიდან ვარ.','რა ღირს ეს წიგნი?','დღეს კარგი ამინდია.','მე ქართულს ვსწავლობ.','ხვალ მეგობრებთან ერთად მთაში წავალთ.','საქართველოს დედაქალაქი თბილისია.','გუშინ საინტერესო ფილმი ვნახე.']
if __name__=='__main__':
    for ns,nw in [(.667,.8),(.45,.5),(.333,.333),(.2,.2),(0.05,.05)]:
        T=tts(ns,nw)
        for h in (1.0,.85,.7):
            o=[]
            for L in (W,C):
                E=N=0
                for w in L:
                    g=T.generate(w if L is C else w+'.',speed=h); e,n=cer(w,duy(np.array(g.samples),g.sample_rate)); E+=e;N+=n
                o.append(round(100*E/N,1))
            print(f'ns={ns} nw={nw} hız={h}  sözcük hata %{o[0]}  cümle hata %{o[1]}',flush=True)
