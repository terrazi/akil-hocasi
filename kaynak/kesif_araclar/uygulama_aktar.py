# -*- coding: utf-8 -*-
# demo verisinden (uygulama_oda.json) uygulamanin veri dosyalarini uretir:
#   /home/claude/ders/src/ingmekan_resim.js   (IMK_RESIM: oda -> nesne -> alan/cokgen/tr/okunus)
#   /home/claude/ders/src/ingmekan_veri.js    (yeni mekanlar IMK_MEKAN'a eklenir)
#   /home/claude/ders/art/kesif/<id>.webp ve k_<id>.webp (kucuk resim)
import json, os, re, shutil
from PIL import Image
D = '/home/claude/ders/'
oda = json.load(open('/home/claude/mekan_test/uygulama_oda.json', encoding='utf-8'))
def yuvarla(v):
    if isinstance(v, list): return [yuvarla(x) for x in v]
    return round(v, 1)
res = {}
for o in oda:
    im = Image.open('/home/claude/mekan_test/%s.webp' % o['id'])
    r = round(im.size[1] / im.size[0], 4)
    n = {}
    for w, d in o['n'].items():
        e = {'a': yuvarla(d['a']), 'tr': d['tr'], 'ok': d.get('ok', '')}
        if d.get('p'): e['p'] = yuvarla(d['p'])
        n[w] = e
    res[o['id']] = {'r': r, 'n': n}
    dst = D + 'art/kesif/%s.webp' % o['id']
    shutil.copyfile('/home/claude/mekan_test/%s.webp' % o['id'], dst)
    t = im.copy(); t.thumbnail((240, 160)); t.save(D + 'art/kesif/k_%s.webp' % o['id'], 'WEBP', quality=62)
js = '/* İngilizce Keşif: resimli mekanlar. Her nesnenin tıklama alanı (a: kutu %, p: dış hat çokgenleri %), Türkçesi ve okunuşu.\n   Resim dosyaları uygulama paketinde kesif/<mekan>.webp ve kesif/k_<mekan>.webp olarak durur. Bu dosya araclar/uygulama_aktar.py ile üretilir. */\n'
js += 'const IMK_RESIM = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(D + 'src/ingmekan_resim.js', 'w', encoding='utf-8').write(js)
print('IMK_RESIM: %d oda, %.0f KB' % (len(res), len(js) / 1024))
# yeni mekanlar
src = open(D + 'src/ingmekan_veri.js', encoding='utf-8').read()
m = re.search(r'const IMK_MEKAN = (\[.*\]);', src)
mek = json.loads(m.group(1))
var = {x['id'] for x in mek}
DIS = {'do-ailepiknik', 'do-mangal', 'do-meyvebahcesi', 'se-bayrakmeydan', 'ul-otobusdurak', 'ul-peron', 'x-patio', 'x-veranda', 'x-kisbahcesi'}
yeni = 0
for o in oda:
    if o['id'] in var: continue
    ks = list(o['n'].keys())
    mek.append({'id': o['id'], 'tr': o['tr'], 'en': o['en'], 'g': o['g'], 's': 'dis' if o['id'] in DIS else 'ic', 'n': ks[:8],
                'mt': o['tr'] + ' resmindeki nesnelere dokun; İngilizcelerini, Türkçelerini ve okunuşlarını öğren.',
                'me': 'Welcome to this place: ' + o['en'] + '. Touch the things in the picture to learn their English names.'})
    yeni += 1
src2 = src.replace(m.group(0), 'const IMK_MEKAN = ' + json.dumps(mek, ensure_ascii=False, separators=(',', ':')) + ';')
open(D + 'src/ingmekan_veri.js', 'w', encoding='utf-8').write(src2)
print('yeni mekan:', yuvarla(yeni), 'toplam', len(mek))
