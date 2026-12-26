# Uzakta üretilen sesleri yerine koyar: python3 betik/uzak/al.py <klasör (ses_N.bin + ses_N.key)>. Var olan (0 bayttan büyük) dosyaya dokunmaz; raporlar yerel raporlara eklenir.
import sys,os,glob,json,subprocess,tempfile,shutil
D='/home/claude/dil/'; K=sys.argv[1]; AN='/home/claude/uzak_anahtar/ozel.pem'; HED=os.environ.get('HEDEF',D); n=v=0; ONEK=os.environ.get('ONEK','0')
for b in sorted(glob.glob(K+'/ses_*.bin')):
    G=tempfile.mkdtemp(dir=K); a=G+'.a'; subprocess.run(['openssl','pkeyutl','-decrypt','-inkey',AN,'-pkeyopt','rsa_padding_mode:oaep','-in',b[:-4]+'.key','-out',a],check=True)
    p=subprocess.Popen(['openssl','enc','-d','-aes-256-cbc','-pbkdf2','-pass','file:'+a,'-in',b],stdout=subprocess.PIPE); subprocess.run(['tar','xf','-','-C',G,'--no-same-owner'],stdin=p.stdout,check=True); assert p.wait()==0,b
    for f in glob.glob(G+'/**/*.mp3',recursive=True):
        y=os.path.relpath(f,G); assert y.split('/')[0] in('ders_ses','diyalog') and '..' not in y,y; h=HED+y
        if os.path.exists(h) and os.path.getsize(h)>0: v+=1; continue
        if os.path.getsize(f)<400: print('küçük dosya atlandı',y); continue
        os.makedirs(os.path.dirname(h),exist_ok=True); shutil.move(f,h); n+=1
    for f in glob.glob(G+'/ders_ses/rapor_*.json'):   # rapor_<tür>_<süreç>.json → aynı türün 0 numaralı yerel raporuna eklenir
        y=os.path.basename(f); y=y[:y.rindex('_')]+'_0.json'; h=HED+'ders_ses/'+y; Y=json.load(open(f,encoding='utf8')); E=json.load(open(h,encoding='utf8')) if os.path.exists(h) else {}; [E.setdefault(k,x) for k,x in Y.items()]; json.dump(E,open(h+'.tmp','w',encoding='utf8'),ensure_ascii=False); os.replace(h+'.tmp',h)
    for f in glob.glob(G+'/ders_ses/kusku*/onar_*.json'): y=os.path.relpath(f,G); shutil.move(f,HED+os.path.dirname(y)+f'/onar_u{ONEK}_{os.path.basename(b)[4:-4]}_{y[y.rindex("_")+1:]}')   # onarım kayıtları iş numarasıyla
    shutil.rmtree(G); os.remove(a); print(os.path.basename(b),'yeni',n,'zaten var',v,flush=True)
