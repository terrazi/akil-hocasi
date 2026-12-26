# Duy ve Diz / Sözcük Yaz oyunlarının sözcük listesi: eski liste + sözlükte hem fotoğrafı hem sesi olan A1–B1 sözcükler → program/veri/duydiz_<dil>.json {sözcük:[anlam, resim, ses]}
#   Sırası: sozluk/yap.py → bu betik → betik/paketle.py klasor. Fotoğrafı değişen sözcüğün oyundaki resmi de buradan yenilenir (Gürcü harf örnekleri ornek_ka.json dahil).
import json,re,sys,os
D='/home/claude/dil/'; sys.path[:0]=[D+'sozluk']; import yap
OY=open(D+'program/src/oyun.js',encoding='utf8').read(); BEL={int(x) for x in re.search(r'BELIRSIZ = \{\}; \[([\d, ]+)\]',OY)[1].split(',')}; YOK=re.search(r'/(g-\([^)]*\))\\\.webp\$/',OY)[1]
def net(a): m=re.search(r'yuz-(\d+)$',a); return not(m and (int(m[1])>288 or int(m[1]) in BEL)) and not re.search('/'+YOK+'$','/'+a.split('/')[-1])
AT='hello king painter draw link delete skate flat numbers recycle colour light set cast pack print rock can iron file spring cooker chest calf ray seal swallow crane bat bow match nail glasses ring letter hot tape trunk store dock vessel mount perform shave paddle garbage sidewalk flashlight candy pants soccer movie store mum dad papa mamma isle loch mere mist fizzy polar barbie sport game music maths photo picture painting view statue sculpture prize reward ad number sum change bill cash fever medicine jungle universe earth food meal dinner supper lunch cook clean wash study think read paint climb knit walk run swim sleep write dance smile sneeze young old hen cooker cupboard pan tin park play stop turn ball stage scene class lesson office school shop home work market city town note guard pour spill keeper first'.split()
AT_KA='ამანათი პაკეტი ნობათი პრიზი შუქი სინათლე ნომერი წოლა დაწოლა ხუთი ათი შვილი ჩვილი ცერი ეზო თათი ნახატი სიცხე მოცხარი ცურვა ბანაობა ბმული სამი ცხრა გაფრთხილება'.split()
TUR={'radio':'radyo','printer':'yazıcı','დეტექტივი':'dedektif','დახატვა':'resim çizme','გარდერობი':'gardırop','ტემპერატურა':'sıcaklık','მიზანი':'hedef','hall':'antre'}   # resme uyan anlam
def ilk(t): return re.sub(r'\s*\([^)]*\)','',re.split('[;,]',t)[0]).strip()
if __name__=='__main__':
    for l in('ka','en'):
        X={}; [X.setdefault(x[0],x) for x in yap.yap(l)['M']]; p=D+f'program/veri/duydiz_{l}.json'; E=json.load(open(p,encoding='utf8')); O={}; yr=0
        for w,v in E.items():
            x=X.get(w); a=v[1]
            if x and x[3] and x[3]!=a and ilk(x[1]).lower() in v[0].lower() and net(x[3]): a=x[3]; yr+=1
            O[w]=[v[0],a]+([x[4]] if x and x[4] else v[2:])
        n0=len(O)
        for w,x in X.items():
            if w in O or not x[3] or not x[4] or x[7] or x[2] not in('a1','a2','b1') or not net(x[3]): continue
            if not re.fullmatch('[a-z]{3,11}' if l=='en' else '[ა-ჰ]{2,11}',w) or w in(AT if l=='en' else AT_KA): continue
            if len(w)<=4 and x[2]=='b1': continue
            t=TUR.get(w) or ilk(x[1])
            if not t or len(t)>26 or re.match(r'[A-ZÇĞİÖŞÜ]',t): continue
            O[w]=[t,x[3],x[4]]
        json.dump(O,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=0); u=[len(w) for w in O]; print(l,'eski',n0,'yeni',len(O),'resmi yenilenen',yr,'harf sayısı',{k:u.count(k) for k in sorted(set(u))})
        if '-y' in sys.argv: print(' · '.join(f'{w}={v[0]}[{v[1].split("/")[1]}]' for w,v in list(O.items())[n0:]))
    p=D+'program/veri/ornek_ka.json'; R=json.load(open(p,encoding='utf8')); X={x[0]:x for x in yap.yap('ka')['M'] if x[3]}; n=0
    for q in R.values():
        for e in q:
            x=X.get(e[0])
            if x and x[3]!=e[2] and ilk(x[1]).lower() in e[1].lower() and net(x[3]): e[2]=x[3]; n+=1
    json.dump(R,open(p,'w',encoding='utf8'),ensure_ascii=False); print('harf örneklerinde yenilenen',n)
