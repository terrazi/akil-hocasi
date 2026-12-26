# Türkçe anlatım örneği: aynı üç anlatım parçası, içindeki {…} sözler kendi dilinin sesiyle
import sys,re,os,hashlib,subprocess; sys.path[:0]=['/home/claude/dil/ders_ses','/home/claude/dil/betik','/home/claude/dil/ders_ses']; os.environ['OLC_T']='1'
import numpy as np,soundfile as sf
from tr_ses import *
P=[('ka','{თეთრი} hem “beyaz” hem de paranın küçük birimidir. Yüz tetri bir lari eder.'),('ka','Pirosmani yoksul bir halk ressamıydı. Tiflis dükkânlarına tabela yapar, çoğu kez siyah muşamba üstüne çizerdi. Yaşarken değeri pek bilinmedi; bugün Gürcistanʼın en sevilen ressamıdır.'),('en','Konuşurken kısalır: {What\'s}, {Where\'s}, {Who\'s}. Önce dinle, sonra kendin oku.')]
SR=44100
def oku44(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
def r44(x,sr): sf.write('/tmp/tr/r.wav',x,sr); return oku44('/tmp/tr/r.wav')
def kirp(x): e=np.abs(x)>.012*np.abs(x).max(); i=np.where(e)[0]; return x[max(0,i[0]-900):i[-1]+1800]
def duzey(x,h=.085): v=x[np.abs(x)>.05*np.abs(x).max()]; return x*(h/np.sqrt(np.mean(v**2)))
def yabanci(d,t):
    u=t if t[-1] in '.!?' else t+'.'; f='/home/claude/dil/ders_ses/ses/'+hashlib.md5((d+u+'None').encode()).hexdigest()+'.mp3'
    if not os.path.exists(f): f='/home/claude/dil/diyalog/ses/'+os.path.basename(f)
    assert os.path.exists(f),(d,t); return oku44(f)
def temiz(t): return t.replace('ʼ',"'").replace('“','"').replace('”','"').strip()
def anlat(soyle,d,t):
    o=[]
    for q in re.split(r'(\{[^}]*\})',t):
        if q[0:1]=='{': o+=[duzey(kirp(yabanci(d,q[1:-1]))),np.zeros(int(.12*SR))]
        elif re.search(r'\w',q): o+=[duzey(kirp(r44(*soyle(temiz(re.sub(r'^[,;.: ]+','',q)))))),np.zeros(int(.14*SR))]
    return np.concatenate(o)
def yaz(ad,soyle):
    X=[]
    for d,t in P: X+=[anlat(soyle,d,t),np.zeros(int(.7*SR))]
    x=np.concatenate(X); sf.write('/tmp/tr/o.wav',x/np.abs(x).max()*.85,SR); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/tr/o.wav','-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','44100','-b:a','96k',f'/tmp/tr/{ad}.mp3'],check=True); print(ad,round(len(x)/SR,1),'sn',flush=True)
if __name__=='__main__':
    T=sup()
    for i in range(10): yaz(f'sup{i}',lambda t,i=i:de(T,t,i,.96))
    q=pip('fettah'); yaz('fettah',lambda t:(lambda a:(np.array(a.samples),a.sample_rate))(q.generate(t,speed=.95)))
