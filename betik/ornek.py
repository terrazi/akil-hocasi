import sherpa_onnx as s, soundfile as sf, numpy as np, os
D='/home/claude/dil/indir/'
def piper(ls=1.0):
    p=D+'vits-piper-ka_GE-natia-medium/'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=p+'ka_GE-natia-medium.onnx',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data',length_scale=ls),num_threads=2)))
def kok():
    p=D+'kokoro-en-v0_19/'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=p+'model.onnx',voices=p+'voices.bin',tokens=p+'tokens.txt',data_dir=p+'espeak-ng-data'),num_threads=2)))
def yap(t,cumle,ad,sid=0,hiz=1.0,ara=.9):
    ps=[];
    for c in cumle:
        a=t.generate(c,sid=sid,speed=hiz); x=np.array(a.samples); print(ad,repr(c),round(len(x)/a.sample_rate,2),'sn tepe',round(float(abs(x).max()),2)); ps+=[x,np.zeros(int(ara*a.sample_rate))]
    x=np.concatenate(ps); x=x/abs(x).max()*.85; sf.write(f'/home/claude/dil/ornek/{ad}.wav',x,a.sample_rate)
k=piper()
yap(k,['გამარჯობა!','მე მქვია ნათია.','როგორ ხარ?','კარგად, გმადლობთ.','ერთი, ორი, სამი, ოთხი, ხუთი.'],'ka1',0,.9)
yap(k,['ქარი.','კარი.','თოვლი.','ტყე.','ფული.','პური.','ყავა.','ჭიქა.','ძაღლი.','წყალი.'],'ka2',0,.75)
yap(k,['საქართველო მდებარეობს კავკასიაში და მისი დედაქალაქია თბილისი.','როდესაც გაზაფხული მოვა, მთაში წავალთ და მეგობრებს ვესტუმრებით.'],'ka3')
e=kok()
yap(e,['Hello! My name is Emma.','How are you today?','Would you like a cup of tea?'],'en_kadin_ingiliz',7,.95)
yap(e,['Good morning! I am George.','The train to London leaves at half past nine.'],'en_erkek_ingiliz',9,.95)
yap(e,['Hi there! Nice to meet you.','If I had known about it earlier, I would have told you.'],'en_kadin_abd',1,.95)
