import http.server,json,base64,io,sys,time
from PIL import Image
b=io.BytesIO(); Image.effect_noise((1024,1024),60).convert('RGB').save(b,'JPEG',quality=60); V=base64.b64encode(b.getvalue()).decode().replace('=','\\u003d')
S={'n':0,'log':[], 'free':0}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def cev(s,k,t): t=t.encode(); s.send_response(k); s.send_header('Content-Length',str(len(t))); s.end_headers(); s.wfile.write(t)
    def do_POST(s):
        g=json.loads(s.rfile.read(int(s.headers['Content-Length'])).decode('utf8')); m=s.path.split('/')[-1].split(':')[0]; a=s.headers['x-goog-api-key']; S['n']+=1; p=g['contents'][0]['parts'][0]['text']
        S['log'].append((a,m,g['generationConfig']['imageConfig'])); open('log.json','w').write(json.dumps([S['n'],S['log'][-3:],p[80:170]],ensure_ascii=False))
        if a=='kotu': return s.cev(400,'{"error":{"code":400,"message":"API key not valid. Please pass a valid API key.","details":[{"reason":"API_KEY_INVALID"}]}}')
        if a=='bedava':
            if m=='gemini-2.5-flash-image' and S['free']<3: S['free']+=1; return s.cev(200,'{"candidates":[{"content":{"parts":[{"inlineData":{"mimeType":"image/jpeg","data":"'+V+'"}}]},"finishReason":"STOP"}]}')
            if m=='gemini-2.5-flash-image': return s.cev(429,'{"error":{"code":429,"message":"Quota exceeded","details":[{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}]}}')
            return s.cev(429,'{"error":{"code":429,"message":"You exceeded your current quota. * Quota exceeded for metric: generate_content_free_tier_requests, limit: 0, model: '+m+'","status":"RESOURCE_EXHAUSTED"}}')
        if S['n']%17==0: return s.cev(429,'{"error":{"code":429,"message":"Resource exhausted, limit: 10","details":[{"retryDelay": "7s"}]}}')
        if S['n']%23==0: return s.cev(503,'{"error":{"code":503,"message":"overloaded"}}')
        if 'horlayan' in p.lower() or 'ağzı açık' in p: return s.cev(200,'{"candidates":[{"finishReason":"IMAGE_SAFETY"}]}')
        s.cev(200,'{"candidates":[{"content":{"parts":[{"inlineData":{"mimeType":"image/jpeg","data":"'+V+'"}}]},"finishReason":"STOP"}]}')
http.server.ThreadingHTTPServer(('127.0.0.1',8791),H).serve_forever()
