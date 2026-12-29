/* Sınav Değerlendirme — hizmet işçisi: program dosyalarını telefonda saklar, böylece internet olmadan açılır.
   1.6.1-f6f946b587 ve [["app.css", 17578], ["app.js", 120758], ["app.zip", 5191662], ["icon.svg", 495], ["icons/apple-touch-icon.png", 5762], ["icons/icon-192.png", 10767], ["icons/icon-512.png", 34342], ["icons/maskable-512.png", 20140], ["index.html", 1442], ["manifest.webmanifest", 636], ["mobil.css", 9234], ["mobil.js", 26893], ["pdfjs/LICENSE", 10174], ["pdfjs/pdf.min.mjs", 537769], ["pdfjs/pdf.worker.min.mjs", 1327591], ["pdfjs/wasm/LICENSE_JBIG2", 12862], ["pdfjs/wasm/LICENSE_OPENJPEG", 2112], ["pdfjs/wasm/LICENSE_PDFJS_JBIG2", 555], ["pdfjs/wasm/LICENSE_PDFJS_OPENJPEG", 1285], ["pdfjs/wasm/LICENSE_PDFJS_QCMS", 1036], ["pdfjs/wasm/LICENSE_PDFJS_QUICKJS", 1075], ["pdfjs/wasm/LICENSE_QCMS", 1121], ["pdfjs/wasm/LICENSE_QUICKJS", 1130], ["pdfjs/wasm/jbig2.wasm", 103671], ["pdfjs/wasm/jbig2_nowasm_fallback.js", 132439], ["pdfjs/wasm/openjpeg.wasm", 220817], ["pdfjs/wasm/openjpeg_nowasm_fallback.js", 338458], ["pdfjs/wasm/qcms_bg.wasm", 96589], ["pyodide/numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 2960568], ["pyodide/opencv_python-4.11.0.86-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 10675764], ["pyodide/pillow-12.2.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 1037806], ["pyodide/pyodide-lock.json", 119077], ["pyodide/pyodide.asm.mjs", 1250259], ["pyodide/pyodide.asm.wasm", 9597892], ["pyodide/pyodide.js", 18726], ["pyodide/pyodide.mjs", 17758], ["pyodide/python_stdlib.zip", 2545550], ["worker.js", 4073]] derleme sırasında doldurulur. */
const VERSION = '1.6.1-f6f946b587';
const FILES = [["app.css", 17578], ["app.js", 120758], ["app.zip", 5191662], ["icon.svg", 495], ["icons/apple-touch-icon.png", 5762], ["icons/icon-192.png", 10767], ["icons/icon-512.png", 34342], ["icons/maskable-512.png", 20140], ["index.html", 1442], ["manifest.webmanifest", 636], ["mobil.css", 9234], ["mobil.js", 26893], ["pdfjs/LICENSE", 10174], ["pdfjs/pdf.min.mjs", 537769], ["pdfjs/pdf.worker.min.mjs", 1327591], ["pdfjs/wasm/LICENSE_JBIG2", 12862], ["pdfjs/wasm/LICENSE_OPENJPEG", 2112], ["pdfjs/wasm/LICENSE_PDFJS_JBIG2", 555], ["pdfjs/wasm/LICENSE_PDFJS_OPENJPEG", 1285], ["pdfjs/wasm/LICENSE_PDFJS_QCMS", 1036], ["pdfjs/wasm/LICENSE_PDFJS_QUICKJS", 1075], ["pdfjs/wasm/LICENSE_QCMS", 1121], ["pdfjs/wasm/LICENSE_QUICKJS", 1130], ["pdfjs/wasm/jbig2.wasm", 103671], ["pdfjs/wasm/jbig2_nowasm_fallback.js", 132439], ["pdfjs/wasm/openjpeg.wasm", 220817], ["pdfjs/wasm/openjpeg_nowasm_fallback.js", 338458], ["pdfjs/wasm/qcms_bg.wasm", 96589], ["pyodide/numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 2960568], ["pyodide/opencv_python-4.11.0.86-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 10675764], ["pyodide/pillow-12.2.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl", 1037806], ["pyodide/pyodide-lock.json", 119077], ["pyodide/pyodide.asm.mjs", 1250259], ["pyodide/pyodide.asm.wasm", 9597892], ["pyodide/pyodide.js", 18726], ["pyodide/pyodide.mjs", 17758], ["pyodide/python_stdlib.zip", 2545550], ["worker.js", 4073]];            // [göreli yol, bayt]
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
