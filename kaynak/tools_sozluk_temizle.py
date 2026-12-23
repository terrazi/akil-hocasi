#!/usr/bin/env python3
# Sözlük verilerini (KeNet tabanlı) çocuklara uygun hâle getirir.
# Girdi: veri_yedek/sozluk_*.json (özgün, ayıklanmamış)  -> Çıktı: veri/sozluk_*.json
# - kaba / müstehcen / küfürlü kayıtlar ve satırlar çıkarılır, örneği kabaysa örnek boşaltılır
# - domuz geçen satırlar çıkarılır (uygulama kuralı)
# - Deyimler: gerçek deyim olmayan (birleşik fiil, serbest söz öbeği) kayıtlar ayıklanır
import json, re, sys, os
D = os.path.dirname(os.path.abspath(__file__))
YED = os.path.join(D, 'veri_yedek'); OUT = os.path.join(D, 'veri')
H = r'[a-zçğıöşüâîû]'
VUL = re.compile(r'(?<!' + H + r')(?:bok(?!s|al|ay|eh)\w*|osur\w*|sik(?:ik|iş\w*|t\w*|mek|er|erim|eyim)|orospu\w*|kahpe\w*|piç(?:lik\w*|si|ler|e|i|in|ten|le|liğ\w*)?|puşt\w*|ibne\w*|göt(?!ür)\w*|çük(?!ür)\w*|yarak\w*|taşak\w*|amcık\w*|amına\w*|amk|sıç(?:mak|ar|ıp|tı|ma|arım|ırım|mış|acak)|kıç\w*|büzük\w*|pezevenk\w*|tecavüz\w*|mastürbasyon\w*|seks(?:i|üel)?|porno\w*|genelev\w*|lezbiyen\w*|travesti\w*|ensest\w*|erotik\w*|işe(?:mek|r|di|diği|dik)|ana avrat|avrat\w*|kaltak\w*|sperm\w*)(?!' + H + r')')
ENV = re.compile(r'(?<![a-z])(?:fuck\w*|shit\w*|piss\w*|crap\w*|fart(?:s|ed|ing|y)?|bitch\w*|whore\w*|slut\w*|cunt\w*|pussy|dick|bastard\w*|bugger\w*|asshole\w*|arse|wank\w*|porn\w*|rape\w*|raping|rapist|prostitut\w*|brothel\w*|orgasm\w*|masturbat\w*|horny|erotic\w*|nude|naked|pig|pigs|pork|hog|swine|boar|sow|bacon|ham)(?![a-z])', re.I)
DOM = re.compile(r'(?<!' + H + r')domuz')
# yalnız Deyimler için: çocuklara uygun olmayan konular
DKOTU = re.compile(r'(kıç|abdest|balgam|pislik|insan eti|ruhunu teslim|son nefes|son yolculuk|öbür dünya|asılmak|ana rahmine|içine etmek|içine tükür|canına okumak|ağzını bozmak|ağzını koklamak|üstüne başına etmek|cehennem|kan kusup|\bleş\b|kötü yola|tükür|ölü gözünden|yaşını başını|öldür|ölüm|katil|intihar|cinsel|namus|ırz|zina|fahişe|kadın|hamile|küfür|işemek|kusmak|tecavüz|uyuşturucu|alkol|içki|sarhoş|şarap|rakı|bira|sigara|tütün|kumar|çıplak|cinayet|kurşun|silah|bomba|savaş|dayak|döv|şiddet|kan ak|kan dök|beddua|lanet|ilenme|büyü|ölmek|can çekiş|gebe|doğum)')
SUF = {'ı','i','u','ü','sı','si','su','sü','m','n','ın','in','un','ün','nı','ni','nu','nü','a','e','da','de','ta','te','dan','den','tan','ten','ya','ye','yı','yi','ını','ini','unu','ünü','ına','ine','una','üne','ında','inde','unda','ünde','ından','inden','undan','ünden','yla','yle','la','le','ıyla','iyle','uyla','üyle','ım','im','um','üm','ın','ları','leri','lar','ler','sını','sini','sunu','sünü','sına','sine','suna','süne','sında','sinde','sunda','sünde'}
GOV = ['göz','el','ağız','burun','kulak','baş','kafa','yüz','kalp','yürek','gönül','can','diş','dil','kol','ayak','kan','boğaz','karın','bel','sırt','omuz','parmak','tırnak','saç','sakal','kaş','kirpik','yanak','çene','boyun','diz','kemik','deri','beyin','akıl','göğüs','ciğer','dudak','tepe','sine','iç','nefes','ses','tüy','göbek','alın','kıl','kanat','boynuz','kuyruk','pençe','nal','tırnak','omur','kalb','ruh','huy','karar','ağzı']
def tl(s): return (s or '').replace('I', 'ı').replace('İ', 'i').lower()
# 23.12.2026: çocuk sözlüğünde yer almaması gereken başlıklar (hakaret, cinsellik, uyuşturucu, intihar, alkollü içki)
HASSAS_TR = {'eroin','esrar','kokain','kondom','prezervatif','fuhuş','kürtaj','intihar','zenci','bira','rakı','şarap','votka','viski','içki','kokteyl','likör','ayyaş','esrar içmek','intihar etmek','bira yapmak'}
HASSAS_EN = {'nigga','nigger','negro','retard','retarded','cock','intercourse','abortion','suicide','damn','vodka','whisky','whiskey','beer','booze','cocktail','cocaine','heroin','marijuana','cannabis','prostitute','prostitution','brothel','pimp','condom','orgasm','masturbate','masturbation','porn','erotic','sensual','drunk','drunken'}
def hassas(w, dil): return tl(w) in (HASSAS_TR if dil == 'tr' else HASSAS_EN)
def vul(s):
    s = tl(s)
    return bool(VUL.search(s)) or bool(DOM.search(s))
def vule(s): return bool(ENV.search(s or ''))

def yukle(ad): return json.load(open(os.path.join(YED, 'sozluk_%s.json' % ad), encoding='utf8'))
def yaz(ad, k, t=None, y=None):
    o = {'k': '|'.join(k)}
    if t is not None: o['t'] = t
    if y is not None: o['y'] = y
    json.dump(o, open(os.path.join(OUT, 'sozluk_%s.json' % ad), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

def satir_temizle(w, rows, anlam_i=1, ornek_i=2):
    """Satırı eler ya da örneği boşaltır; hiç satır kalmazsa None döner.
    Anlam virgüllü bir listeyse yalnız uygunsuz parça atılır (ör. 'eş, karı, avrat' -> 'eş, karı')."""
    if vul(w): return None
    yeni = []
    for x in rows:
        x = list(x)
        on = str(x[0]) if x[0] is not None else ''
        if anlam_i > 0 and vul(on): continue
        a = str(x[anlam_i]) if len(x) > anlam_i else ''
        if vul(a):
            parca = [p for p in a.split(',') if not vul(p)]
            if len(parca) == 0 or len(a.split(',')) == 1: continue
            x[anlam_i] = ','.join(parca).strip()
        if len(x) > ornek_i and vul(str(x[ornek_i])): x[ornek_i] = ''
        yeni.append(x)
    return yeni or None

ZAYIF = {'kanun çiğnemek','karara bağlamak','elle yazmak','ayakta durmak','ayakta tutmak','ayakta kalmak','başta bulunmak','başta gitmek','başta taşımak','başında bulunmak','başında durmak','başında olmak','elinde bulunmak','elinde olmak','elinde olmamak','elde olmamak','elde tutmak','elde kalmak','elde etmek','içinde olmak','içinden olmak','gözleri olmak','gözü olmak','eli olmak','yüzü olmamak','ağzını kullanmak','yüzüne bağırmak','başa vermek','içinden gelmek','içinden geçmek','içinden okumak','içinden konuşmak','içinden gülmek','içinde duymak','kafası almamak','kafası düzelmek','kafası çalışmak','kafası durmak','kafasını kullanmak','sesini kesmek','sesi kesilmek','sesi çıkmamak','gözleri açılmak','gözü açılmak','göze görünmek','göze görünmemek'}
def deyim_gercek(w):
    if w in ZAYIF: return False
    t = w.split()
    if len(t) >= 3: return True
    if len(t) == 2:
        a = t[0]
        for s in GOV:
            if a.startswith(s) and a[len(s):] in SUF: return True
    return False

rapor = {}
# --- tr / en / te ---
for ad, ai, oi in (('tr', 1, 2), ('en', 1, 2), ('te', 1, 2)):
    d = yukle(ad); k = d['k'].split('|'); nk, nt = [], []
    sil = 0; ornek_bos = 0
    for w, rows in zip(k, d['t']):
        if ad == 'en' and (vule(w) or hassas(w, 'en')): sil += 1; continue
        if ad in ('tr', 'te') and hassas(w, 'tr'): sil += 1; continue
        if ad == 'te': rows = [x for x in rows if not vule(str(x[0])) and not hassas(str(x[0]), 'en')]
        if not rows: sil += 1; continue
        r = satir_temizle(w, rows, ai, oi)
        if r is None: sil += 1; continue
        nk.append(w); nt.append(r)
    yaz(ad, nk, nt); rapor[ad] = (len(k), len(nk))
# --- imla ---
d = yukle('imla'); k = d['k'].split('|')
nk = [w for w in k if not vul(w)]
ny = [p for p in d.get('y', []) if not vul(p[0]) and not vul(p[1])]
yaz('imla', nk, None, ny); rapor['imla'] = (len(k), len(nk), len(d.get('y', [])), len(ny))
# --- deyim ---
d = yukle('deyim'); k = d['k'].split('|'); nk, nt = [], []
for w, rows in zip(k, d['t']):
    if not deyim_gercek(w): continue
    if DKOTU.search(tl(w)): continue
    r = satir_temizle(w, rows)
    if r is None: continue
    r = [x for x in r if not DKOTU.search(tl(str(x[1])))]
    if not r: continue
    nk.append(w); nt.append(r)
yaz('deyim', nk, nt); rapor['deyim'] = (len(k), len(nk))
print(rapor)
