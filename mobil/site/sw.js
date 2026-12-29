/* Sınav Değerlendirme — hizmet işçisi: program dosyalarını telefonda saklar, böylece internet olmadan açılır.
   __SURUM__ ve __DOSYALAR__ derleme sırasında doldurulur. */
const VERSION = '__SURUM__';
const FILES = __DOSYALAR__;            // [göreli yol, bayt]
const CACHE = 'sinavdeg-' + VERSION;
const BASE = new URL('./', self.location.href);

async function tell(msg) {
  const list = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  list.forEach((c) => c.postMessage(msg));
}

async function precache() {
  const cache = await caches.open(CACHE);
  const total = FILES.reduce((a, f) => a + f[1], 0);
  let done = 0, next = 0;
  const one = async () => {
    while (next < FILES.length) {
      const [path, size] = FILES[next++];
      const url = new URL(path, BASE).href;
      let res = await fetch(new Request(url, { cache: 'no-cache' }));
      if (!res.ok) throw new Error(path + ': ' + res.status);
      // Sunucu (ör. Cloudflare) index.html'i köke yönlendirebilir; yönlendirilmiş yanıt sayfa açılışında kullanılamaz
      if (res.redirected) res = new Response(await res.blob(), { status: 200, headers: res.headers });
      await cache.put(url, res);
      done += size;
      tell({ type: 'sd-precache', done, total });
    }
  };
  await Promise.all([one(), one(), one(), one()]);
  await cache.put(BASE.href, (await cache.match(new URL('index.html', BASE).href)).clone());
}

self.addEventListener('install', (ev) => {
  ev.waitUntil(precache().then(() => self.skipWaiting()).catch((e) => { tell({ type: 'sd-precache-fail', error: String(e) }); throw e; }));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('sinavdeg-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  if (url.pathname.startsWith(BASE.pathname + 'api/')) return;          // web sürümünün hesap istekleri her zaman ağdan
  ev.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(url.origin + url.pathname);
    if (hit) return hit;
    try { return await fetch(req); } catch (e) {
      if (req.mode === 'navigate') { const page = await cache.match(BASE.href); if (page) return page; }
      throw e;
    }
  })());
});
