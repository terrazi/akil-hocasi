// Web sürümünü bilgisayarda Cloudflare'e benzer biçimde çalıştırır: site dosyaları (Cloudflare'in HTML
// yönlendirmeleriyle) ve /api/ istekleri için sunucu kodu (D1 yerine Node'un SQLite'ı).
//   node --experimental-sqlite cloudflare/test/yerel.mjs SITE_KLASORU [PORT]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sunucu from '../src/index.js';
import { d1 } from './d1.mjs';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const TURLER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.zip': 'application/zip', '.webmanifest': 'application/manifest+json',
  '.whl': 'application/zip', '.pdf': 'application/pdf' };

export async function baslat(site, { port = 0, kurulumKodu = 'yerel-kurulum-kodu', veritabani = ':memory:' } = {}) {
  site = path.resolve(site);
  const env = { DB: d1(veritabani, path.join(BURASI, '..', 'goc')), BIBER: 'yerel-biber-'.padEnd(64, '0'), KURULUM_KODU: kurulumKodu };
  const dosya = (p) => { const f = path.join(site, p); return f.startsWith(site) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
  const srv = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      const parcalar = [];
      for await (const c of req) parcalar.push(c);
      const govde = Buffer.concat(parcalar);
      const h = new Headers();
      for (const [k, v] of Object.entries(req.headers)) h.set(k, Array.isArray(v) ? v.join(', ') : v);
      const r = await sunucu.fetch(new Request(url, { method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : govde }), env);
      const baslik = {};
      r.headers.forEach((v, k) => { baslik[k] = v; });
      res.writeHead(r.status, baslik);
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = decodeURIComponent(url.pathname);
    // Cloudflare "auto-trailing-slash": /index.html -> /, /a.html -> /a, /a -> a.html
    if (p.endsWith('/index.html')) { res.writeHead(307, { location: p.slice(0, -10) + url.search }); return res.end(); }
    if (p.endsWith('.html')) { res.writeHead(307, { location: p.slice(0, -5) + url.search }); return res.end(); }
    let f = p.endsWith('/') ? dosya(p + 'index.html') : (dosya(p) || dosya(p + '.html'));
    if (path.basename(p) === '_headers') f = null;
    if (!f) { res.writeHead(404); return res.end('yok'); }
    res.writeHead(200, { 'content-type': TURLER[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => srv.listen(port, '127.0.0.1', r));
  return { url: `http://localhost:${srv.address().port}/`, env, kapat: () => new Promise((r) => srv.close(r)) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = await baslat(process.argv[2], { port: Number(process.argv[3] || 8787) });
  console.log('Web sürümü:', s.url, '(kurulum kodu: yerel-kurulum-kodu)');
}
