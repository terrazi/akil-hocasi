# Eş yazılı sözcükler (read, live, close, use, tear, record …): bağlama göre doğru okunuş kararı + bugünkü motorun (espeak) verdiğiyle karşılaştırma.
# karar(t) → [(baş, son, tür)]; yazim(t) → {'us':…, 'gb':…} Kokoro ses yazımı (misaki), kararlar [söz](/okunuş/) olarak işlenir
import re,json,subprocess,sys,warnings; warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/claude/dil/ders_ses'); from en_metin import oku_metni
from misaki import en,espeak
G={'us':en.G2P(trf=False,british=False,fallback=espeak.EspeakFallback(british=False)),'gb':en.G2P(trf=False,british=True,fallback=espeak.EspeakFallback(british=True))}
P={ # tür: (us, gb, espeak çıktısında aranacak)
 'read+':('ɹˈɛd','ɹˈɛd','ɹɛd'),'read':('ɹˈid','ɹˈiːd','ɹiːd'),'live':('lˈɪv','lˈɪv','lɪv'),'live+':('lˈIv','lˈIv','laɪv'),'lives':('lˈɪvz','lˈɪvz','lɪvz'),'lives+':('lˈIvz','lˈIvz','laɪvz'),
 'close+':('klˈOz','klˈQz','kloʊz'),'close':('klˈOs','klˈQs','kloʊs'),'used+':('jˈust','jˈuːst','juːst'),'used':('jˈuzd','jˈuːzd','juːzd'),'use+':('jˈus','jˈuːs','juːs'),'use':('jˈuz','jˈuːz','juːz'),
 'tear+':('tˈɛɹ','tˈɛː','tɛɹ'),'tear':('tˈɪɹ','tˈɪə','tɪɹ'),'tears':('tˈɪɹz','tˈɪəz','tɪɹz'),'wind+':('wˈInd','wˈInd','waɪnd'),'wind':('wˈɪnd','wˈɪnd','wɪnd'),'winding':('wˈIndɪŋ','wˈIndɪŋ','waɪndɪŋ'),'bow+':('bˈW','bˈW','baʊ'),'bow':('bˈO','bˈQ','boʊ'),
 'object+':('əbʤˈɛkt','əbʤˈɛkt','bdʒˈɛkt'),'object':('ˈɑbʤəkt','ˈɒbʤɛkt','ˈɑːbdʒ'),'objects+':('əbʤˈɛkts','əbʤˈɛkts','bdʒˈɛkt'),'objects':('ˈɑbʤəkts','ˈɒbʤɛkts','ˈɑːbdʒ'),'record+':('ɹəkˈɔɹd','ɹɪkˈɔːd','kˈoːɹd'),'record':('ɹˈɛkəɹd','ɹˈɛkɔːd','ɹˈɛk'),'records+':('ɹəkˈɔɹdz','ɹɪkˈɔːdz','kˈoːɹd'),
 'wound+':('wˈWnd','wˈWnd','waʊnd'),'wound':('wˈund','wˈuːnd','wuːnd'),'insult+':('ɪnsˈʌlt','ɪnsˈʌlt','nsˈʌlt'),'insult':('ˈɪnsˌʌlt','ˈɪnsʌlt','ˈɪns'),'insults+':('ɪnsˈʌlts','ɪnsˈʌlts','nsˈʌlt'),'insults':('ˈɪnsˌʌlts','ˈɪnsʌlts','ˈɪns'),
 'content':('kəntˈɛnt','kəntˈɛnt','ntˈɛnt'),'contents':('kˈɑntɛnts','kˈɒntɛnts','kˈɑːnt'),'suspect+':('səspˈɛkt','səspˈɛkt','spˈɛkt'),'suspect':('sˈʌspˌɛkt','sˈʌspɛkt','sˈʌsp'),'convict':('kˈɑnvˌɪkt','kˈɒnvɪkt','kˈɑːnv'),'attribute':('ətɹˈɪbjˌut','ətɹˈɪbjuːt','tɹˈɪbj'),
 'excuse+':('ɪkskjˈus','ɪkskjˈuːs','kskjuːs'),'excuse':('ɪkskjˈuz','ɪkskjˈuːz','kskjuːz'),'excuses':('ɪkskjˈusᵻz','ɪkskjˈuːsɪz','kskjuːs'),'row+':('ɹˈW','ɹˈW','ɹaʊ'),'row':('ɹˈO','ɹˈQ','ɹoʊ'),'rows':('ɹˈOz','ɹˈQz','ɹoʊz'),'lead+':('lˈɛd','lˈɛd','lɛd'),'lead':('lˈid','lˈiːd','liːd'),'leads':('lˈidz','lˈiːdz','liːdz'),
 'polish+':('pˈOlɪʃ','pˈQlɪʃ','poʊlɪʃ'),'polish':('pˈɑlɪʃ','pˈɒlɪʃ','pɑːlɪʃ'),'august':('ˈɔɡəst','ˈɔːɡəst','ˈɔːɡ'),'progress':('pɹˈɑɡɹəs','pɹˈQɡɹɛs','pɹˈɑːɡ'),'progress+':('pɹəɡɹˈɛs','pɹəɡɹˈɛs','ɡɹˈɛs'),'rebel':('ɹˈɛbᵊl','ɹˈɛbᵊl','ɹˈɛb'),'rebel+':('ɹəbˈɛl','ɹɪbˈɛl','bˈɛl'),
 'subject':('sˈʌbʤɛkt','sˈʌbʤɛkt','sˈʌbdʒ'),'present':('pɹˈɛzᵊnt','pɹˈɛzᵊnt','pɹˈɛz'),'presents':('pɹˈɛzᵊnts','pɹˈɛzᵊnts','pɹˈɛz'),'perfect':('pˈɜɹfəkt','pˈɜːfɪkt','pˈɜːf'),'contract':('kˈɑntɹˌækt','kˈɒntɹakt','kˈɑːnt'),'project':('pɹˈɑʤˌɛkt','pɹˈɒʤɛkt','pɹˈɑːdʒ'),'desert':('dˈɛzəɹt','dˈɛzət','dˈɛz'),'minute':('mˈɪnət','mˈɪnɪt','mˈɪnɪt'),'house':('hˈWs','hˈWs','haʊs'),'houses':('hˈWzᵻz','hˈWzɪz','haʊz'),'refuse':('ɹəfjˈuz','ɹɪfjˈuːz','fjˈuːz'),'separate':('sˈɛpəɹət','sˈɛpəɹət','sˈɛp'),'learned':('lˈɜɹnd','lˈɜːnd','lɜːnd'),'closer':('klˈOsəɹ','klˈQsə','kloʊs'),'closed':('klˈOzd','klˈQzd','kloʊz'),'closes':('klˈOzᵻz','klˈQzɪz','kloʊz'),'contest':('kˈɑntˌɛst','kˈɒntɛst','kˈɑːnt'),'contrast':('kˈɑntɹˌæst','kˈɒntɹɑːst','kˈɑːnt'),'contrasts':('kˈɑntɹˌæsts','kˈɒntɹɑːsts','kˈɑːnt'),'dove':('dˈʌv','dˈʌv','dʌv'),'upset':('ˌʌpsˈɛt','ˌʌpsˈɛt','sˈɛt'),'invite':('ɪnvˈIt','ɪnvˈIt','nvˈaɪt'),'uses':('jˈuzᵻz','jˈuːzɪz','juːz')}
# "read" için elle verilen kararlar (tümce bağlamı okunarak): parça → sırayla okunuşlar
E_=json.load(open('/home/claude/dil/ders_ses/es_read.json')) if __import__('os').path.exists('/home/claude/dil/ders_ses/es_read.json') else {}
def karar(t):
    o=[]; T=t.replace('’',"'").replace('ʼ',"'")
    for m in re.finditer(r"(?<![A-Za-z'-])[A-Za-z]+(?![A-Za-z'])",T):
        w=m[0].lower(); a,b=m.span(); on=T[:a]; so=T[b:]; k=None; ol=on.lower(); sl=so.lower(); tek=not re.search('[A-Za-z]',on+so)
        if w=='read': n=sum(x[2][:4]=='read' for x in o); k=E_[t][n] if t in E_ and n<len(E_[t]) else 'read'
        elif w=='live': k='live+' if re.search(r'^ (?:sparrow|music|show|concert)|^ ?\.? ?$',sl) and re.search(r'(?:a|broadcast) $',ol) or re.search(r'\ba $',ol) else 'live'
        elif w=='lives': k='lives+' if re.search(r"(?:people's|nine|cost|longer|shorter|the|their|our|which|save|saved|many|all) $",ol) and not tek or sl.startswith((' are',' of ')) else 'lives'
        elif w=='close': k='close' if tek or re.search(r"(?:very|too|so|enough|stay|a|is|was|isn't|that|it's|were|that) $",ol) or re.search(r'^(?: to(?! the zoo)| enough| friend| reader| reading|, but no|by)',sl) and not re.search(r'\bto $',ol) else 'close+'
        elif w=='used': k='used+' if re.search(r"^ to\b(?! mean| complain| cost)",sl) and not re.search(r'(?:rules|is|it is) $',ol) or re.search(r'^ to (?:mean|cost)',sl) and not re.search(r'\b(?:is|are|was) $',ol) or re.search(r'\b(?:get|got|am|are|\'m|not|gets|getting|is|was) $',ol) and sl.startswith(' to') and not re.search(r'^ to (?:mean|make|open|cut)',sl) else 'used'
        elif w=='use': k='use+' if (re.search(r'^ to\b',sl) and (re.search(r"\b(?:did|didn't|there|you|i|she|he|we|they)\b[^.!?]*$",ol) or not ol.strip()) and not re.search(r'(?:how to|you) $',ol) or re.search(r'did (?:you|there|he|she|they|we) $',ol) and sl.startswith(' to ') or re.search(r'\b(?:no|the|any|what) $',ol) and re.search(r'^ (?:crying|waiting|-?ing|of)',sl)) else 'use'
        elif w=='tear': k='tear+' if re.search(r'^ (?:it|off|out|up|the)\b',sl) or re.search(r'wear and $',ol) else 'tear'
        elif w=='wind': k='wind+' if re.search(r'^ (?:up|somebody|the clock)\b',sl) else 'wind'
        elif w=='bow': k='bow+' if re.search(r"didn't $|at the $",ol) else 'bow'
        elif w in('object','objects'): k=w+('+' if re.search(r"\b(?:i|might|not|nobody|could|would) $",ol) or w=='object' and sl.startswith(' to') else '')
        elif w=='record': k='record+' if re.search(r"(?:can i|i'll|to|will) $",ol) else 'record'
        elif w=='records': k='records+' if 'the zoo ' in ol else None
        elif w=='wound': k='wound+' if sl.startswith(' up') else 'wound'
        elif w=='insult': k='insult+' if re.search(r'(?:can|to) $',ol) else 'insult'
        elif w=='insults': k='insults+' if re.search(r'book $',ol) else 'insults'
        elif w=='suspect': k='suspect+' if re.search(r'\bi $',ol) else 'suspect'
        elif w=='excuse': k='excuse+' if re.search(r'(?:an|his|her|good|the|no|my) $',ol) else 'excuse'
        elif w=='row': k='row+' if 'they had a ' in ol else 'row'
        elif w=='lead': k='lead+' if sl.startswith(' heart') else 'lead'
        elif w=='polish': k='polish+' if m[0]=='Polish' else 'polish'
        elif w in P and w+'+' not in P: k=w
        elif w in P: k=w
        if k: o.append((a,b,k))
    return T,o
def esp(t): return subprocess.run(['espeak-ng','-v','en-us','-q','--ipa=1',t],capture_output=True,text=True).stdout.replace('_','').replace('\u200d','')
AD={l.split('=')[0]:tuple(l.strip().split('=',1)[1].split('|')) for l in open('/home/claude/dil/ders_ses/en_ad.txt',encoding='utf8') if '=' in l and l[0]!='#'}
AD.update({w[0].upper()+w[1:]:v for w,v in list(AD.items()) if w[0].islower()}); AD.update({w.lower():v for w,v in list(AD.items()) if w not in('Sh','Lena','Ow','Moe','Mert')}); ADR=re.compile(r"(?<![\w\[/'-])("+'|'.join(sorted(AD,key=len,reverse=True))+r")('s)?(?![\w\]])")
OZ={'REcord':('ɹˈɛkəɹd','ɹˈɛkɔːd'),'reCORD':('ɹəkˈɔɹd','ɹɪkˈɔːd'),'REbel':('ɹˈɛbᵊl','ɹˈɛbᵊl'),'reBEL':('ɹəbˈɛl','ɹɪbˈɛl'),'PROgress':('pɹˈɑɡɹəs','pɹˈQɡɹɛs'),'proGRESS':('pɹəɡɹˈɛs','pɹəɡɹˈɛs'),'SUSpect':('sˈʌspˌɛkt','sˈʌspɛkt'),'susPECT':('səspˈɛkt','səspˈɛkt')}
OZR=re.compile(r'\b('+'|'.join(OZ)+r')\b')
def iye(p): return p+('ᵻz' if p[-1] in 'szʃʒʧʤ' else 's' if p[-1] in 'ptkfθ' else 'z')
def yazim(t,o=None):
    R={}
    if re.fullmatch(r'read – read(?: – read)?\.?',t): return {'us':'ɹˈid, ɹˈɛd'+(', ɹˈɛd' if t.count('–')>1 else ''),'gb':'ɹˈiːd, ɹˈɛd'+(', ɹˈɛd' if t.count('–')>1 else '')}
    for n,b in enumerate(('us','gb')):
        T,K=karar(t); s='';p=0; Z=[]
        def yer(ph,w='word'): Z.append((w,ph)); i=len(Z)-1; return f'qz{chr(97+i//26)}{chr(97+i%26)}q'   # okunuş önce yer tutucuyla saklanır, metin kuralları (yıl, para …) sonra uygulanır
        for a,e,k in(K if o is None else o):
            if k in P and not(k[-1]!='+' and T[a:e]!=T[a:e].lower() and T[a:e]!=T[a:e].capitalize() and T[a:e]!=T[a:e].upper()): s+=T[p:a]+yer(P[k][n],T[a:e]); p=e
        s+=T[p:]; s=OZR.sub(lambda m:yer(OZ[m[0]][n],m[0].lower()),s); s=oku_metni(s); s=ADR.sub(lambda m:yer(iye(AD[m[1]][n]) if m[2] else AD[m[1]][n],m[1]),s)
        s=re.sub(r"(?<=\bV and )A\b|(?<=[a-z] )A(?=[.,!?\"”’)]|$)|\bA(?= (?:one|two)\b)|^A(?=, [AB]\b)|(?<=, )A(?=,|$|\.)",lambda m:yer('ˈA','A'),s)
        s=re.sub(r"(?i)qz([a-z])([a-z])q",lambda m:'[%s](/%s/)'%Z[(ord(m[1].lower())-97)*26+ord(m[2].lower())-97],s); R[b]=G[b](s)[0]
    return R
