# Çok dilli seslendirme denetimi: İngilizce dersinde İngilizce sözcük/cümleler İngilizce sesle, Arapça dersinde Arapça yazı ve
# Latin harfli âyet okunuşu Arapça sesle okunur; ses yoksa ham yabancı yazı Türkçe sese hiç gitmez.
from playwright.sync_api import sync_playwright
import tempfile, json, re, sys

MOCK = """window.__perdeYok = true; window.__hiz = 60; window.__adHep = true; window.__soz = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){ let tm=0;
  const TUM = [['Yelda','tr-TR'],['Cem','tr-TR'],['Samantha','en-US'],['Maged','ar-SA']];
  const V = TUM.filter(function (x) { return (window.__DIL || ['tr','en','ar']).indexOf(x[1].slice(0,2)) >= 0; }).map(function (x) { return { name: x[0], lang: x[1], voiceURI: 'uri:' + x[0] }; });
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__soz.push({ dil: u.voice ? u.voice.lang : (u.lang || ''), ses: u.voice ? u.voice.name : null, metin: u.text }); ss.speaking=true; clearTimeout(tm); tm=setTimeout(function(){ ss.speaking=false; if(u.onend) u.onend({}); }, 12); },
    cancel(){ clearTimeout(tm); ss.speaking=false; } };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();"""

hatalar = []; sonuc = []
def kontrol(ad, ok, ayrinti=''):
    sonuc.append((ad, ok))
    print(('  ✓ ' if ok else '  ✗ ') + ad + (' — ' + str(ayrinti) if (ayrinti and not ok) else ''))
    if not ok: hatalar.append(ad)

def calis(p, diller, ders_id, metinler, bekle=900):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__DIL = %s;" % json.dumps(diller)); ctx.add_init_script(MOCK)
    pg = ctx.pages[0]; pg.on('pageerror', lambda e: hatalar.append('JS: ' + str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    pg.evaluate("(id) => __ba.dersAc(id)", ders_id); pg.wait_for_timeout(200)
    cikti = []
    for m in metinler:
        pg.evaluate("window.__soz = []; __ba.Ses.sus();")
        pg.evaluate("(m) => __ba.Ses.soyle(m)", m)
        pg.wait_for_timeout(bekle if len(m) > 60 else 500)
        cikti.append(pg.evaluate("window.__soz.slice()"))
    ctx.close()
    return cikti

ING = ['"No" okunuşu nou, anlamı hayır.', '"hello" (helo) merhaba demektir.', 'hayır = no (nou).',
       '"Hello! What is your name?" → Merhaba! Adın ne?', 'sugar kelimesi "şugır" biçiminde okunur ve "şeker" demektir.',
       'Anladın mı? "no" kelimesinin Türkçesi nedir?', 'Raise your hand. (reyz yor hend) = Elini kaldır..',
       'Olmadı, birlikte bakalım. "hello" kartının eşine tekrar bak.', 'Merhaba! Ben Zıpır. Bugün birlikte öğreneceğiz.',
       '"No, it is not." → Hayır, değil.']
with sync_playwright() as p:
    print('1) İngilizce ses VAR (tr + en)')
    c = calis(p, ['tr', 'en'], 'i3-1-1', ING)
    kontrol('"No" İngilizce sesle (en-US) okunur', any(u['dil'].startswith('en') and u['metin'].strip().lower() == 'no' for u in c[0]), c[0])
    kontrol('"No" Türkçe sese ham gitmez', not any(u['dil'].startswith('tr') and re.search(r'\bno\b', u['metin'], re.I) for u in c[0]), c[0])
    kontrol('okunuş yazısı (nou) hiç okunmaz; "No" İngilizce, anlamı Türkçe', any(u['dil'].startswith('en') and u['metin'].strip() == 'No' for u in c[0]) and any(u['dil'].startswith('tr') and 'anlamı hayır' in u['metin'] for u in c[0]) and not any('nou' in u['metin'] for u in c[0]), c[0])
    kontrol('hello (helo): İngilizce hello, parantez okunuşu atlanır', any(u['dil'].startswith('en') and u['metin'].strip() == 'hello' for u in c[1]) and not any('helo' in u['metin'] for u in c[1]), c[1])
    kontrol('hayır = no (nou): "no" İngilizce', any(u['dil'].startswith('en') and u['metin'].strip() == 'no' for u in c[2]), c[2])
    kontrol('kalıp cümlesi İngilizce sesle, çevirisi Türkçe sesle', any(u['dil'].startswith('en') and 'What is your name' in u['metin'] for u in c[3]) and any(u['dil'].startswith('tr') and 'Adın ne' in u['metin'] for u in c[3]), c[3])
    kontrol('sugar kelimesi: sugar İngilizce, "şugır" okunmaz, anlamı Türkçe', any(u['dil'].startswith('en') and u['metin'].strip() == 'sugar' for u in c[4]) and any(u['dil'].startswith('tr') and 'şeker demektir' in u['metin'] for u in c[4]) and not any('şugır' in u['metin'] for u in c[4]), c[4])
    kontrol('soru: no İngilizce, "kelimesinin Türkçesi nedir" Türkçe', any(u['dil'].startswith('en') and u['metin'].strip() == 'no' for u in c[5]) and any(u['dil'].startswith('tr') and 'Türkçesi' in u['metin'] for u in c[5]), c[5])
    kontrol('"Raise your hand." İngilizce', any(u['dil'].startswith('en') and 'Raise your hand' in u['metin'] for u in c[6]), c[6])
    kontrol('eşleştirme geri bildirimi: hello İngilizce', any(u['dil'].startswith('en') and u['metin'].strip() == 'hello' for u in c[7]), c[7])
    kontrol('düz Türkçe cümle tek parça Türkçe', len(c[8]) == 1 and c[8][0]['dil'].startswith('tr'), c[8])
    kontrol('"No, it is not." İngilizce cümle', any(u['dil'].startswith('en') and 'it is not' in u['metin'] for u in c[9]), c[9])

    print('2) İngilizce ses YOK (yalnız tr)')
    c = calis(p, ['tr'], 'i3-1-1', ING)
    tum = [u for k in c for u in k]
    kontrol('hiç İngilizce ses kullanılmaz', not any(u['dil'].startswith('en') for u in tum))
    kontrol('"No" ne ham ne okunuşla (nou) Türkçe sese gider', not any('nou' in u['metin'] or re.search(r'\b[Nn]o\b', u['metin']) for u in c[0]) and any('anlamı hayır' in u['metin'] for u in c[0]), c[0])
    kontrol('"hello" Türkçe sese ne ham ne "helo" olarak gider', not any('helo' in u['metin'] or 'hello' in u['metin'] for u in c[1]) and any('merhaba demektir' in u['metin'] for u in c[1]), c[1])
    kontrol('kalıp cümlesi Türkçe sese ne ham ne okunuşla (vat iz yor neym) gider', not any('vat iz' in u['metin'] or 'What' in u['metin'] or 'Hello' in u['metin'] for u in c[3]) and any('Adın ne' in u['metin'] for u in c[3]), c[3])
    kontrol('"No, it is not." hiçbir ham "No" yok', not any(re.search(r'\b[Nn]o\b', u['metin']) for u in c[9]), c[9])

    print('3) Doğru cevap cümlesi (test sonucu "dinle")')
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__DIL = ['tr','en'];"); ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
    pg.evaluate("__ba.dersAc('i3-1-1')")
    s = pg.evaluate("__ba.cevapSes({ q: '\"hayır\" kelimesinin İngilizcesi hangisidir?', opts: ['no', 'yes'], ans: 0 })")
    kontrol('İngilizce cevap işaretlenir', '\ue000no\ue001' == s, repr(s))
    s = pg.evaluate("__ba.cevapSes({ q: '\"hot\" kelimesi nasıl okunur?', opts: ['hat', 'kold'], ans: 0 })")
    kontrol('okunuş cevabı (hat) sese verilmez: İngilizce "hot" söylenir', s == '\ue000hot\ue001', repr(s))
    pg.evaluate("window.__soz = []; __ba.Ses.soyle('\"hayır\" kelimesinin İngilizcesi hangisidir? Doğru cevap: ' + __ba.cevapSes({ q: '\"hayır\" kelimesinin İngilizcesi hangisidir?', opts: ['no', 'yes'], ans: 0 }) + '. hayır = no (nou).')")
    pg.wait_for_timeout(900)
    u = pg.evaluate("window.__soz")
    kontrol('Doğru cevap: no → İngilizce ses, işaret karakteri okunmaz', any(x['dil'].startswith('en') and x['metin'].strip() == 'no' for x in u) and not any('\ue000' in x['metin'] for x in u), u)
    ctx.close()

    print('4) Türkçe dersinde İngilizce ayrıştırma devreye girmez')
    c = calis(p, ['tr', 'en'], 'm3-1-1', ['"no" ve "at" sözcükleri "hello" (helo) gibi görünür.'])
    kontrol('ing dışı derste tek parça Türkçe', len(c[0]) == 1 and c[0][0]['dil'].startswith('tr'), c[0])

    print('5) Arapça dersi (tr + ar)')
    AR = ['رَحْمَة → "rahmet" okunur ve "merhamet" demektir.', 'Nâs Sûresi 4. âyet: "Min şerril-vesvâsil-hannâs" (Sinsice kötülük fısıldayanın şerrinden,)',
          '2. âyet: Melikin-nâs', 'Dördüncü harf: se. Üstünde üç nokta vardır.', 'Fîl Sûresi: "Ve ersele aleyhim tayran ebâbîl" Anlamı: Üzerlerine sürü sürü kuşlar gönderdi.']
    c = calis(p, ['tr', 'ar'], 'k3-10-1', AR)
    kontrol('Arapça yazı Arapça sesle (ar-SA)', any(u['dil'].startswith('ar') for u in c[0]), c[0])
    kontrol('okunuş açıklaması (rahmet okunur) Türkçe sesle', any(u['dil'].startswith('tr') and 'rahmet' in u['metin'] for u in c[0]), c[0])
    kontrol('âyet okunuşu (Latin) Arapça sesle okunur', any(u['dil'].startswith('ar') and re.search('[\u0600-\u06FF]', u['metin']) for u in c[1]) and not any(u['dil'].startswith('tr') and 'vesvâsil' in u['metin'] for u in c[1]), c[1])
    kontrol('"Melikin-nâs" Arapça sesle', any(u['dil'].startswith('ar') for u in c[2]) and not any('Melikin' in u['metin'] for u in c[2]), c[2])
    kontrol('harf adı cümlesi Türkçe kalır', all(u['dil'].startswith('tr') for u in c[3]), c[3])
    kontrol('Fîl âyeti Arapça sesle, anlamı Türkçe sesle', any(u['dil'].startswith('ar') for u in c[4]) and any(u['dil'].startswith('tr') and 'Anlamı' in u['metin'] for u in c[4]), c[4])

    print('6) Arapça ses YOK (yalnız tr)')
    c = calis(p, ['tr'], 'k3-10-1', AR)
    tum = [u for k in c for u in k]
    kontrol('hiç Arapça harf Türkçe sese gitmez', not any(re.search('[\u0600-\u06FF]', u['metin']) for u in tum))
    kontrol('Latin âyet okunuşu aynen Türkçe sesle (Arapça ses yok)', any('vesvâsil' in u['metin'] or 'vesvasil' in u['metin'] for u in c[1]), c[1])

    print('7) Derste "ses yüklü değil" uyarısı')
    def notu(diller, ders):
        d = tempfile.mkdtemp()
        ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 1280, 'height': 900})
        ctx.add_init_script("window.__DIL = %s;" % json.dumps(diller)); ctx.add_init_script(MOCK); pg = ctx.pages[0]
        pg.on('pageerror', lambda e: hatalar.append('JS: ' + str(e)))
        pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(600)
        pg.evaluate("(id) => __ba.dersAc(id)", ders); pg.wait_for_timeout(200)
        gorunur = pg.evaluate("(() => { const e = document.querySelector('#iz-ses-not2'); return { gizli: e.hidden, metin: e.textContent }; })()")
        ctx.close(); return gorunur
    g = notu(['tr'], 'i3-1-1'); kontrol('İngilizce ses yokken İngilizce derste uyarı görünür', (not g['gizli']) and 'İngilizce ses yüklü değil' in g['metin'], g)
    g = notu(['tr', 'en'], 'i3-1-1'); kontrol('İngilizce ses varken uyarı yok', g['gizli'], g)
    g = notu(['tr'], 'k3-10-1'); kontrol('Arapça ses yokken Kur\'an derste uyarı görünür', (not g['gizli']) and 'Arapça ses yüklü değil' in g['metin'], g)
    g = notu(['tr', 'ar'], 'k3-10-1'); kontrol('Arapça ses varken uyarı yok', g['gizli'], g)
    g = notu(['tr'], 'm3-1-1'); kontrol('Matematik dersinde uyarı yok', g['gizli'], g)

print()
print('SONUÇ:', sum(1 for a, o in sonuc if o), '/', len(sonuc), 'geçti;', 'hata:', hatalar[:10])
sys.exit(1 if hatalar else 0)
