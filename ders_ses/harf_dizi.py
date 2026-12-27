# "გ – ქ – კ" gibi harf dizileri: konuşma modeli tek ünsüzleri düzgün okuyamıyor → alfabe dersinin harf sesleri art arda dizilir (derste duyulanla aynı). uzun dizide ara kısalır.
import sys,json,gzip,re,os,subprocess,shutil,numpy as np,soundfile as sf
Y='/home/claude/dil/ders_ses/'; KY=sys.argv[1]; ek=sys.argv[2]; YN=open('/home/claude/dil/kabuk/ses/yenile.txt','a'); n=0
def oku(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','24000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'f4')
def kirp(x): e=np.abs(x)>.02*np.abs(x).max(); i=np.where(e)[0]; return x[max(0,i[0]-480):i[-1]+960]
ABC='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'
for h,no,d,t,*_ in json.load(gzip.open(Y+'uzak/denet/liste.json.gz','rt')):
    if d!='ka' or not re.fullmatch(r'[ა-ჰ](?:(?:\s*[–,]\s*|\s+)[ა-ჰ])+[.]?',t): continue
    H=re.findall('[ა-ჰ]',t); g=.34 if len(H)<6 else .22; P=[]
    for c in H: P+=[kirp(oku(KY%(ABC.index(c) if '%0' in KY else c))),np.zeros(int(g*24000))]
    f='/tmp/hd.wav'; sf.write(f,np.concatenate(P[:-1]),24000); o='/tmp/hd.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','adelay=50,apad=pad_dur=0.1,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','48k',o],check=True)
    y=next(q for q in(Y+f'ses/{h}.mp3',f'/home/claude/dil/diyalog/ses/{h}.mp3') if os.path.exists(q)); 
    if not os.path.exists(Y+f'kusku_eski/{h}.mp3'): shutil.copy(y,Y+f'kusku_eski/{h}.mp3')
    shutil.copy(o,y); YN.write(f'{h} 0\n'); n+=1
print('harf dizisi',n)
