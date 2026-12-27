# İngilizce ekran yazısı → sese verilecek yazı (27.12: Kokoro "/" işaretini "slash", 1890'ı "one thousand eight hundred ninety", £80'i "pound eighty", 8.00'i "eight point zero zero" okuyordu).
# İngiliz söyleyişi: eighteen ninety · eighty pounds · eight o'clock · the fifth of May · four hundred and twelve
import re
B='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); O=' _ twenty thirty forty fifty sixty seventy eighty ninety'.split(); O=['','']+O[1:]
def sayi(n):
    if n<20: return B[n]
    if n<100: return O[n//10]+('-'+B[n%10] if n%10 else '')
    if n<1000: return B[n//100]+' hundred'+(' and '+sayi(n%100) if n%100 else '')
    for b,a in((10**6,'million'),(1000,'thousand')):
        if n>=b: r=n%b; return sayi(n//b)+' '+a+((' and ' if r<100 else ', ')+sayi(r) if r else '')
SR=dict(one='first',two='second',three='third',five='fifth',eight='eighth',nine='ninth',twelve='twelfth')
def sira(n):
    w=sayi(n); i=max(w.rfind(' '),w.rfind('-'))+1; s=w[i:]; return w[:i]+SR.get(s,s[:-1]+'ieth' if s.endswith('y') else s+'th')
def yil(n):
    a,b=divmod(n,100)
    if n%1000<10 and n>=1000: return sayi(a//10)+' thousand'+(' and '+B[b] if b else '')
    return sayi(a)+' '+('hundred' if b==0 else 'oh '+B[b] if b<10 else sayi(b))
def saat(h,m): return sayi(h)+(" o'clock" if m==0 else ' '+('oh '+B[m] if m<10 else sayi(m)))
def para(p,k):
    p=int(p.replace(',','')); k=int(k or 0); s=(sayi(p)+(' pound' if p==1 else ' pounds')) if p else ''
    return (s+' '+sayi(k)+('' if p else ' pence')).strip() if k else s
AY='January February March April May June July August September October November December'.split(); A_='|'.join(AY)
OZEL={'REcord / reCORD':'record, record','V&A':'V and A','sb':'somebody','sth':'something'}
def tek(s): return ' '.join('oh' if c=='0' else B[int(c)] for c in s)
def oku_metni(t):
    if t in OZEL: return OZEL[t]
    t=t.replace('ʼ',"'").replace('’',"'").replace('ʻ',"'").replace('★','').replace('V&A','V and A').replace('·',' '); t=re.sub(r'\bsb\b','somebody',t); t=re.sub(r'\bsth\b','something',t)
    t=re.sub(r'\bSt (?=(Andrew|David|George|Patrick|Paul|Ives|James|John|Peter|Mary|Pancras|Valentine)\b)','Saint ',t); t=re.sub(r'\bNo\. (?=\d)','number ',t); t=re.sub(r'(\d) min\.',r'\1 minutes.',t)
    t=re.sub(r'\(\d\)','',t)
    t=re.sub(r'(?m)^\d\. (?=[A-Z])','',t)                                                        # "1. Charge the robot": madde numarası okunmaz
    t=re.sub(r'(?<!\d)(\d{1,2})/(\d{1,2})/(\d{4})',lambda m:'the '+sira(int(m[1]))+' of '+AY[int(m[2])-1]+', '+yil(int(m[3])),t)
    t={'5/6':'five, six','6/5':'six, five','05.06':'oh five, oh six'}.get(t.rstrip('.'),t)
    t=re.sub(rf'(?<!\d)(\d{{1,2}})(?:st|nd|rd|th)? ({A_})\b(,? (\d{{4}}))?',lambda m:'the '+sira(int(m[1]))+' of '+m[2]+(', '+yil(int(m[4])) if m[4] else ''),t); t=re.sub(r'\b([Tt]he) the ',r'\1 ',t); t=re.sub(r'(^|[.!?] |: )the (?=\w+(-\w+)? of ('+A_+'))',lambda m:m[1]+'The ',t)
    t=re.sub(r'£(\d[\d,]*\d|\d)(?:\.(\d\d))?(?!\d)',lambda m:para(m[1],m[2]),t); t=re.sub(r'\b(\d+)p\b',lambda m:sayi(int(m[1]))+' pence',t)
    t=re.sub(r'(?<![\d.])(\d{1,2})[.:](\d\d)(?![\d%])',lambda m:saat(int(m[1]),int(m[2])),t)
    t=re.sub(r'(?<![\d,])(\d{1,3}(?:,\d{3})+)(?!\d)',lambda m:sayi(int(m[1].replace(',',''))),t)
    t=re.sub(r'(?<![\d-])\d(?:-\d){3,}(?![\d-])',lambda m:', '.join(tek(c) for c in m[0].split('-')),t); t=re.sub(r'\b0117 496 0123\b','oh one one seven, four nine six, oh one two three',t); t=re.sub(r'(?<!\d)(0\d+|1234)(?!\d)',lambda m:tek(m[1]) if m[1]!='000' else 'thousand',t)
    t=re.sub(r'(?<!\d)(1\d|20)(\d)0s\b',lambda m:sayi(int(m[1]))+' '+('hundreds' if m[2]=='0' else O[int(m[2])][:-1]+'ies' if int(m[2])>1 else 'tens'),t)
    t=re.sub(r'(?<!\d)(1\d{3}|20\d\d)(?= ?[–-] ?\d{4})',lambda m:yil(int(m[1]))+' to',t); t=re.sub(r'(?<=\bto) ?[–-] ?(?=\d{4})',' ',t)
    t=re.sub(r'(?<!\d)(\d{1,2})[–-](\d{1,2})(?!\d)',lambda m:sayi(int(m[1]))+' to '+sayi(int(m[2])),t)
    t=re.sub(r'(?<![\d,])(1\d{3}|20\d\d)(?!\d)',lambda m:yil(int(m[1])),t)
    t=t.replace('221B','two two one B'); t=re.sub(r'\b(\d{1,2})([A-D])\b',lambda m:sayi(int(m[1]))+' '+m[2],t)
    t=re.sub(r'(\d+)(st|nd|rd|th)\b',lambda m:sira(int(m[1])),t); t=t.replace('9¾','nine and three quarters').replace('100%','one hundred percent').replace('%',' percent')
    t=re.sub(r'(?<![A-Za-z\d])(\d+)(?![\d])',lambda m:sayi(int(m[1])),t); t=re.sub(r'(?<=[A-Za-z])(\d)(?!\d)',lambda m:' '+B[int(m[1])],t) if re.search(r'\b[ABC][12]\b|\bTIDYBOT \d',t) else t
    t=t.replace('TIDYBOT','Tidybot')
    t=re.sub(r'(\w)-ing\b(?= ?$|\.)',r'\1 ing',t) if ' -ing' in t else t
    t=t.replace('...-ing','... ing').replace(' -ing',' ing').replace('Blue7Cloud!Tiger29','Blue, seven, cloud, exclamation mark, tiger, twenty-nine').replace('da-DUM-da-da-DUM-da-da-DUM','da dum da da dum da da dum').replace('da-DUM','da dum')
    t=re.sub(r'\s*/\s*','¦ ',t); t=re.sub(r'\s+[–—]\s+|\s*—\s*','¦ ',t); t=re.sub(r'\s*[–—]\s*¦','¦',t); t=re.sub(r'\s*[–—](?=\W*$|")','...',t); t=re.sub(r'([.,!?;:])\s*¦',r'\1',t); t=re.sub(r'¦(?=\s*[.!?]*$)|^¦','',t).replace('¦',','); t=re.sub(r'\.{4,}','...',re.sub(r'\.\.\. \.','...',t))
    t=re.sub(r'\b(?=[A-Za-z]*[a-z])(?=[A-Za-z]*[A-Z]{2})(?!GCSE|FitzG|MacD)[A-Za-z]{3,}\b',lambda m:m[0].lower(),t)   # iMAgine, CURious: vurgu gösterimi
    if re.fullmatch(r"[A-Za-z]+(-[A-Za-z]+)+[.!?]?",t) and re.search('[A-Z]{2}',t): t=t.replace('-','').lower()       # in-VI-ta-tion → invitation
    t=re.sub(r"\b(?!(?:AABB|ABAB|BBC|DNA|GMT|GP|HMS|HP|NHS|RP|RSVP|SS|TV|UK|USA|CV|OK|GCSEs?|LAX)\b)[A-Z]{2,}(?:'[A-Z]+)?\b",lambda m:m[0].capitalize() if m.start()==0 or t[m.start()-2:m.start()] in('. ','! ','? ') else m[0].lower(),t)
    t=re.sub(r'\bAABB\b','A, A, B, B',t); t=re.sub(r'\bABAB\b','A, B, A, B',t)
    t=re.sub(r'\s+([.,!?;:])(?!\.)',r'\1',t); t=re.sub(r'\s+',' ',t).strip(); return t
