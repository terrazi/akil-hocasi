# -*- coding: utf-8 -*-
"""turkey-map-react (MIT) -> art/turkiye.json : 81 ilin SVG yolu, merkezi, bölgesi ve komşuları"""
import re, json, os
KL = '/tmp/sozluk_test/x_tr_map/package/lib/data/'
_h = re.search(r'const baseCities = \[(.*?)\n\];', open(KL + 'index.js', encoding='utf-8').read(), re.S).group(1).rstrip().rstrip(',')
il = json.loads('[' + _h + ']')
cog = open(KL + 'geography.js', encoding='utf-8').read()
cog = re.search(r'exports\.geography = \{(.*?)\n\};', cog, re.S).group(1)
g = {}
for m in re.finditer(r"(\w+): \{\s*region: '([^']+)',\s*centroid: \{ x: ([\d.]+), y: ([\d.]+) \},\s*neighbors: \[([^\]]*)\],\s*areaKm2: (\d+),\s*population: (\d+)", cog):
    g[m.group(1)] = {'b': m.group(2), 'x': float(m.group(3)), 'y': float(m.group(4)),
                     'k': re.findall(r"'([^']+)'", m.group(5)), 'a': int(m.group(6)), 'n': int(m.group(7))}
out = []
for c in il:
    k = c['id']; x = g.get(k, {})
    out.append({'id': k, 'no': c['plateNumber'], 'ad': c['name'], 'd': c['path'],
                'x': round(x.get('x', 0), 1), 'y': round(x.get('y', 0), 1),
                'b': x.get('b', ''), 'k': x.get('k', []), 'a': x.get('a', 0), 'n': x.get('n', 0)})
out.sort(key=lambda c: c['no'])
json.dump({'vb': '80 0 1050 585', 'il': out}, open('art/turkiye.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('il:', len(out), '|', round(os.path.getsize('art/turkiye.json') / 1024), 'KB')
print('bölgeler:', sorted(set(c['b'] for c in out)))
print('örnek:', {a: b for a, b in out[0].items() if a != 'd'})
eksik = [c['ad'] for c in out if not c['x'] or not c['b']]
print('merkezi/bölgesi eksik:', eksik)
