# GitHub'dan gelen onarım adayları (kusku[_ad]/onar_u*.json) yerel eski sesle karşılaştırılır; belirgin iyi olmayan aday silinir. python3 ders_ses/onar_sec.py <heart|bella|michael|emma> <0|1>   Sonra: betik/onar_koy.py
import sys,os,json,glob
AK,PC=sys.argv[1],int(sys.argv[2]); os.environ['SES']=AK; Y='/home/claude/dil/ders_ses/'; C=Y+('kusku/' if AK=='heart' else f'kusku_{AK}/')
ADAY={}; [ADAY.update(json.load(open(f))) for f in sorted(glob.glob(C+'onar_u*.json'))]
bos=f'/tmp/kar/bos{AK}{PC}.json'; os.makedirs('/tmp/kar',exist_ok=True); open(bos,'w').write('[]')
s_=open(Y+'en_onar.py',encoding='utf8').read(); sys.argv=['x',bos,'0',str(PC)]; exec(s_[:s_.index('W=json.load(open(LS))')])
SF=C+f'secim_{PC}.json'; SEC=json.load(open(SF)) if os.path.exists(SF) else {}; say=0; HEP={t for f in glob.glob(C+'secim_*.json') for t in json.load(open(f))}   # öbür süreçte bakılmış olanlar yeniden bakılmaz
for t in [t for t in sorted(ADAY) if t not in HEP][PC::2]:
    if t in SEC or t in HEP: continue
    u=t if t[-1] in '.!?' else t.rstrip(',:;')+'.'; b=hashlib.md5(('en'+u+'None').encode()).hexdigest()+'.mp3'; es=Y+('ses/' if AK=='heart' else f'ses_{AK}/')+b; ep=(9,[''])
    if os.path.exists(es): ep=opuan(t,np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',es,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32'),16000)
    en=ADAY[t][2]; iyi=en<ep[0]-.04; SEC[t]=[ep[0],ep[1],en,ADAY[t][3],iyi]; say+=1
    if not iyi and os.path.exists(C+b): os.remove(C+b)
    if say%50==0: json.dump(SEC,open(SF,'w'),ensure_ascii=False)
json.dump(SEC,open(SF,'w'),ensure_ascii=False); print(AK,PC,'bakılan',len(SEC),'iyileşen',sum(v[4] for v in SEC.values()),'hâlâ kuşkulu',sum(min(v[0],v[2])>.3 for v in SEC.values()),flush=True)
