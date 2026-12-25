import json,base64
H=json.load(open('harfler.json')); S={h:base64.b64encode(open(f'../ders_ses/harf/{h}_ses.mp3','rb').read()).decode() for h in H}
open('Harf yazılışı deneme.html','w').write(open('sablon.html').read().replace('__SESJS__',open('../program/src/ses.js',encoding='utf8').read()).replace('__HARF__',json.dumps(H,ensure_ascii=False,separators=(',',':'))).replace('__SES__',json.dumps(S,ensure_ascii=False)))
