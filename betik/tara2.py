# İkinci tarama: Türkçe yazım, noktalama, ünlü uyumu, yasak sözcük, dil göndermesi, sözlüğe göre iki doğru
import re,glob,os,json,collections as C
nf=lambda f:'/'.join(f.split('/')[-3:]) if '/ek/' in f else '/'.join(f.split('/')[-2:])
F=[f for d in('ka','en') for f in sorted(glob.glob(f'dersler/{d}/[abc]?_*.txt'))+sorted(glob.glob(f'dersler/{d}/ek/*.txt'))]
YAN=r"\b(herşey\w*|birşey\w*|hiçbirşey|yada|yalnış\w*|yanlız\w*|herkez\w*|şöför|orjinal|süpriz|egzos|kiprik|klavuz|kirpit|çiçekci\w*|tabiki|ozaman|birsürü|birkaçtane|hiçkimse|pekçok|birçoğ\w* de|heryer\w*|herzaman|hergün|bukadar|okadar|sözde değil|ünvan\w*|direk olarak|eylül'de|makina|sarmısak|aferim|allah'a|meyva\w*|entellektüel|laboratuar\w*|parelel|kapişon|traş\w*|döküman\w*|mütevazi\w*|inisiyatif|insiyatif|antreman|kareografi|poğca|ukela|muzur|zerafet|tesbih|tesbit|insiyatif|sezeryan|metod\b)\b"
yas=re.compile(r'domuz|şarap|şarab|\bbira(\b|sı|yı|ya|dan)|votka|\brakı|alkol|viski|konyak|sarhoş|\bkumar|\bsalam\b|jambon|sosis|\bpigs?\b|\bpork|\bwines?\b|\bbeers?\b|vodka|whisk[ey]|brandy|\bdrunk\b|\bgambl|\bham\b|\bbacon|ღვინ|ლუდ|არაყ|ღორ(ი|ს|ებ|ის)\b|კონიაკ|ჭაჭა|1f437',re.I)
kal='aıou'; ince='eiöü'
R=C.defaultdict(list)
for f in F:
    ka='/ka/' in f
    for i,l in enumerate(open(f,encoding='utf8'),1):
        l=l.rstrip('\n'); y=f"{nf(f)}:{i}"
        # Türkçe bölüm: {..} dışı; soz/orn/kon/oku satırında = sonrası
        m=re.match(r'(soz|orn|kon|oku): (.*) = (.*)$',l)
        tr=m[3].split('|')[0] if m else re.sub(r'\{[^}]*\}',' ¤ ',l) if not re.match(r'(resim|esle\|?|harf):',l) else ''
        if re.match(r'(resim)',l): tr=''
        if re.search(YAN,tr.lower()): R['yazım'].append((y,re.search(YAN,tr.lower())[0]))
        if yas.search(l): R['yasak'].append((y,yas.search(l)[0],l[:90]))
        if re.search(r'  ',l): R['çift boşluk'].append((y,l[:80]))
        if re.search(r'[a-zçğıöşü\w] [,.;:?!](\s|$)',tr.replace('¤','')) and '...' not in tr and ' .' not in l[:0]: 
            if re.search(r'\w [,;:?!.](\s|$)',tr): R['boşluk+nokta'].append((y,tr[:110]))
        if re.search(r'[,;:?!][A-Za-zÇĞİÖŞÜçğıöşü]{2}',re.sub(r'\w+:\w+','',tr)) and not l.startswith(('soz','@','tablo','esle','sec','yaz','dinle','sirala')): R['bitişik nokta'].append((y,tr[:110]))
        for w in re.findall(r"[A-ZÇĞİÖŞÜa-zçğıöşü]'[a-zçğıöşü]+",tr): R["' kesme"].append((y,w))
        if tr.count('“')!=tr.count('”') and l.count('“')!=l.count('”'): R['tırnak'].append((y,l[:120]))
        for a,s in re.findall(r"([A-ZÇĞİÖŞÜ][a-zçğıöşüâî]+)ʼ([a-zçğıöşü]+)",tr):
            v=[c for c in a.lower().replace('â','a').replace('î','i') if c in kal+ince]; w=[c for c in s if c in kal+ince]
            if v and w and (v[-1] in kal)!=(w[0] in kal) and s not in('ken',): R['uyum'].append((y,a+'ʼ'+s))
        if ka and re.search(r'İngiliz|Shakespeare|ingilizce',l): R['ka→İngilizce'].append((y,l[:130]))
        if not ka and re.search(r'Gürcü|Tiflis|Georgian',l): R['en→Gürcüce'].append((y,l[:130]))
for k,v in R.items():
    print('==',k,len(v))
    if k=='uyum': print(sorted(C.Counter(x[1] for x in v).items(),key=lambda t:-t[1]))
    else:
        for x in v[:25]: print('  ',x)
json.dump(R,open('/tmp/tara2.json','w'),ensure_ascii=False)
