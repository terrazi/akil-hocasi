# Yardım sayfasının "Görsel kaynakları" bölümü: gorsel/kaynak/acik_kaynak.json → program/src/gorsel_kaynak.js (yalnız programda kullanılan resimler). python3 betik/gorsel_kaynak.py
import json,re,collections,html
D='/home/claude/dil/'; K=json.load(open(D+'gorsel/kaynak/acik_kaynak.json')); T={}
for l in('en','ka'):
    for m in json.load(open(D+f'program/veri/sozluk4_{l}.json'))['M']:
        if m[3] and m[3][:5]=='foto/': T.setdefault(m[3][5:],re.split('[,;]',re.sub(r'\([^)]*\)','',m[1]))[0].strip())
G=collections.OrderedDict(); say=0
for a,k in sorted(K.items(),key=lambda x:T.get(x[0],'')):
    if a not in T: continue
    say+=1; l=k['lisans']; s=T[a]
    if k['kaynak'].startswith('Tux'): g='Tux Paint resim koleksiyonu (GPL 2 ya da kamu malı)'
    elif k['kaynak'].startswith('Art4Apps'): g='Art4Apps, art4apps.org (Creative Commons BY-SA 3.0; kare kesildi)'
    elif re.match(r'(?i)cc0|pdm|public|pd|cc.zero',l): g='Kamu malı ve CC0 fotoğraflar'
    else:
        g='Open Images, flickr.com (CC BY 2.0; kare kesildi)' if 'flickr' in k['kaynak'] else 'Wikimedia Commons (Creative Commons; kare kesildi)'
        ki=re.sub(r'\s+',' ',re.sub(r'<?[\w.+-]+@[\w.-]+>?|https?://\S+|www\.\S+','',html.unescape(k.get('kisi') or ''))).strip(' ,;()') or 'adı belirtilmemiş'
        s=f"{s}: {ki}"+('' if 'flickr' in k['kaynak'] else f", {l}")
    G.setdefault(g,[]).append(s)
J=[[g,('; ' if 'Wikimedia' in g or 'Open Images' in g else ', ').join(L)] for g,L in G.items()]
open(D+'program/src/gorsel_kaynak.js','w').write('/* betik/gorsel_kaynak.py üretir */\nconst GORSEL_KAYNAK = '+json.dumps(J,ensure_ascii=False)+';\n'); print(say,'resim',[(g,len(L)) for g,L in G.items()])
