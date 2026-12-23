# Ses ↔ ekran senkron taraması (statik): her sahnenin her adımında konuşulan metin (say) ile ekranda gösterilen altyazı (alt) uyumlu mu?
# Denetler: say boş/alt dolu (sesiz altyazı), alt boş/say dolu (ekranda yazısız konuşma), say ile alt içerik farkı, aşırı uzun adım (ekrana sığmaz / tek soluk değil).
# Çıktı: /tmp/senkron.json  Kullanım: python3 tools_senkron_tarama.py [konu-öneki,...]
from playwright.sync_api import sync_playwright
import tempfile, json, sys, re
onek = sys.argv[1].split(',') if len(sys.argv) > 1 else ['']
JS = """(id)=>{ __ba.dersAc(id); const D=__ba.D(), out=[];
  for (let k=0;k<D.sahneler.length;k++){ try{ __ba.Oy.sahne(k,true); }catch(e){ out.push({k:k,hata:String(e).slice(0,80)}); continue; }
    const S=__ba.Oy.S; (S.adimlar||[]).forEach(function(a,j){ out.push({k:k,j:j,say:String(a.say||''),alt:String(a.alt||''),ara:!!a.ara}); }); }
  return out; }"""
def norm(s):
    s = re.sub(r'<[^>]+>', ' ', s); s = s.replace('\u2019', "'").replace('\uE000', '').replace('\uE001', '')
    s = s.replace('I', 'ı').replace('İ', 'i').lower()
    return re.findall(r"[0-9a-zçğıöşüâîû]+", s)
bulgu = []; top = 0
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("window.__perdeYok = true;")
    pg = ctx.pages[0]; hata = []
    pg.on('pageerror', lambda e: hata.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(700)
    ids = pg.evaluate("(o)=>__ba.DERSLER.filter(d=>d.sahneler&&d.sahneler.length&&o.some(x=>d.id.startsWith(x))).map(d=>d.id)", onek)
    print('konu', len(ids))
    for i in ids:
        try: adimlar = pg.evaluate(JS, i)
        except Exception as e: bulgu.append((i, -1, -1, 'HATA', str(e)[:80])); continue
        for a in adimlar:
            if 'hata' in a: bulgu.append((i, a['k'], -1, 'SAHNE_HATA', a['hata'])); continue
            top += 1
            say, alt = a['say'].strip(), a['alt'].strip()
            ns, na = norm(say), norm(alt)
            if not say and na and not a['ara']: bulgu.append((i, a['k'], a['j'], 'SESSIZ_ALTYAZI', alt[:90])); continue
            if say and not na: bulgu.append((i, a['k'], a['j'], 'YAZISIZ_SES', say[:90])); continue
            if ns and na:
                A, B = set(ns), set(na); ort = len(A & B) / max(1, min(len(A), len(B)))
                if ort < 0.55: bulgu.append((i, a['k'], a['j'], 'ICERIK_FARKI %.2f' % ort, 'say: ' + say[:70] + ' | alt: ' + alt[:70]))
            if len(say) > 320: bulgu.append((i, a['k'], a['j'], 'UZUN_ADIM %d' % len(say), say[:80]))
    ctx.close()
json.dump(bulgu, open('/tmp/senkron.json', 'w'), ensure_ascii=False)
import collections
c = collections.Counter(b[3].split()[0] for b in bulgu)
print('adım', top, 'bulgu', len(bulgu), dict(c), 'sayfa hatası', hata[:3])
for b in bulgu[:40]: print(b)
