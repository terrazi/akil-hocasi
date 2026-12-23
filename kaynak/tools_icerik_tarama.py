# İÇERİK YAPI TARAMASI: /tmp/tum_dump4.json (tools_genel_dokum.py çıktısı) üzerinde soru yapısı ve metin bozuklukları.
import json, re, collections, sys
d = json.load(open('/tmp/tum_dump4.json'))
BAD = re.compile(r'undefined|NaN|\[object|\bnull\b|\$\{|\{\{|%s|Infinity')
bul = collections.defaultdict(list)
def ekle(id_, m): 
    if len(bul[id_]) < 12: bul[id_].append(m)
def temiz(s): return re.sub(r'\s+', ' ', str(s)).strip().lower()
toplam_soru = 0; tekrar = [0]
for k in d:
    i = k['id']
    for j, s in enumerate(k.get('say') or []):
        if not isinstance(s, str) or not s.strip(): ekle(i, f'say[{j}] boş'); continue
        if BAD.search(s): ekle(i, f'say[{j}] bozuk: {s[:60]}')
        if '  ' in s.strip(): ekle(i, f'say[{j}] çift boşluk: {s[:50]}')
        if re.search(r'\s[,.;!?]', s): ekle(i, f'say[{j}] noktalama öncesi boşluk: {s[:50]}')
    seen = set()
    for j, q in enumerate(k.get('soru') or []):
        toplam_soru += 1
        o = q.get('opts') or []; a = q.get('ans')
        if not isinstance(a, int) or a < 0 or a >= len(o): ekle(i, f'soru{j} ans geçersiz {a} / {len(o)}'); continue
        if len(o) < 2: ekle(i, f'soru{j} seçenek sayısı {len(o)}')
        no = [re.sub(r'\s+', ' ', str(x)).strip() for x in o]
        if len(set(no)) != len(no): ekle(i, f'soru{j} aynı seçenek var: {o} (q: {str(q.get("q"))[:50]})')
        if any(not x for x in no): ekle(i, f'soru{j} boş seçenek')
        for alan in ('q', 'why'):
            t = q.get(alan)
            if t is not None and BAD.search(str(t)): ekle(i, f'soru{j}.{alan} bozuk: {str(t)[:70]}')
            if t and '  ' in str(t).strip(): ekle(i, f'soru{j}.{alan} çift boşluk')
        for x in o:
            if BAD.search(str(x)): ekle(i, f'soru{j} seçenek bozuk: {x}')
        if not q.get('why'): ekle(i, f'soru{j} açıklama (why) boş')
        # seçenek metni, sorunun içinde geçiyor ve doğru cevapla aynı mı (ör. "kaç tane" sorusunda sorudaki sayı = cevap)
        anah = (temiz(q.get('q')), tuple(sorted(no)))
        if anah in seen: tekrar[0] += 1
        seen.add(anah)
    if k.get('hata4'): ekle(i, 'hata4: ' + str(k['hata4'])[:80])
print('konu', len(d), 'soru', toplam_soru, 'sorunlu konu', len(bul), 'aynı soru+seçenek tekrarı', tekrar[0])
for i, l in bul.items():
    print(i)
    for m in l: print('   ', m)
