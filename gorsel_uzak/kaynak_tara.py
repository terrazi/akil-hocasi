# Açık lisanslı arşivlerde eksik sözcüklerin adaylarını bulur → /home/claude/oi/aday.json {türkçe:[[arşiv,yol]…]}
import json,os,re,glob
R=json.load(open('/home/claude/dil/sozluk/eksik.json')); A={}
def ek(ad,arsiv,yol): A.setdefault(re.sub(r'[_\-]+',' ',ad).lower().strip(),[]).append((arsiv,yol))
for y in glob.glob('/home/claude/gcompris/gcompris-words/words/**/*.*',recursive=True):
    if y.rsplit('.',1)[1].lower() in('png','jpg','svg'): ek(re.sub(r'\d+$','',os.path.basename(y).rsplit('.',1)[0]),'art4apps',y)
for y in glob.glob('/home/claude/oi/tux/usr/share/tuxpaint/stamps/**/*.png',recursive=True): ek(re.sub(r'[_\d]+$','',os.path.basename(y)[:-4]),'tux',y)
if __name__=='__main__':
    C={}
    for t,r in R.items():
        for w in r['en']:
            for k in {w.lower(),w.lower()+'s',re.sub(r's$','',w.lower()),w.lower().replace(' ','')}:
                for x in A.get(k,[]):
                    if x not in C.setdefault(t,[]): C[t].append(x)
    C={t:x for t,x in C.items() if x}; json.dump(C,open('/home/claude/oi/aday.json','w'),ensure_ascii=False); print(len(A),'ad',len(C),'eşleşme')
