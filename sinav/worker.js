// Sınav Değerlendirme — telefon ve web sürümü.  Programın Python çekirdeği (Pyodide) bu işçide çalışır;
// sınav verisi tarayıcının kalıcı deposunda (IndexedDB) ya da bilgisayarda seçilen klasörde durur, hiçbir şey
// internete gönderilmez.  Sayfa işçiyi açınca önce {type:'init', mount, handle} gönderir.
import { loadPyodide } from './pyodide/pyodide.mjs';

const BASE = new URL('./', self.location.href).href;
let MOUNT = '/sinavdeg-veri';
let py = null, mod = null, dirty = false, timer = 0, saving = Promise.resolve();

const post = (m, transfer) => self.postMessage(m, transfer || []);
const syncfs = (populate) => new Promise((resolve, reject) => py.FS.syncfs(populate, (err) => (err ? reject(err) : resolve())));

function save() {                       // aynı anda tek eşitleme çalışır
  saving = saving.then(async () => {
    if (!dirty) return;
    dirty = false;
    try { await syncfs(false); } catch (e) { dirty = true; post({ type: 'warn', text: 'Değişiklikler cihaza kaydedilemedi: ' + (e && e.message || e) }); }
  });
  return saving;
}
function touch() { dirty = true; clearTimeout(timer); timer = setTimeout(save, 1200); }

async function init(cfg) {
  if (cfg && typeof cfg.mount === 'string' && /^\/[A-Za-z0-9_-]+$/.test(cfg.mount)) MOUNT = cfg.mount;
  const step = (text, pct) => post({ type: 'boot', text, pct });
  step('Program başlatılıyor…', 10);
  py = await loadPyodide({ indexURL: BASE + 'pyodide/', packageBaseUrl: BASE + 'pyodide/' });
  step('Görüntü işleme bileşenleri yükleniyor…', 35);
  await py.loadPackage(['numpy', 'opencv-python', 'pillow'], { messageCallback() {}, errorCallback(m) { console.warn(m); } });
  step('Program dosyaları açılıyor…', 70);
  const r = await fetch(BASE + 'app.zip');
  if (!r.ok) throw new Error('Program dosyaları indirilemedi (' + r.status + ').');
  py.FS.writeFile('/tmp/app.zip', new Uint8Array(await r.arrayBuffer()));
  let root = MOUNT + '/sinavlar';
  if (cfg && cfg.handle) {                 // bilgisayarda seçilen klasör: sınavlar doğrudan oraya yazılır
    step('Sınav klasörü okunuyor…', 78);
    await py.mountNativeFS(MOUNT, cfg.handle);
    root = MOUNT;
  } else {
    py.FS.mkdirTree(MOUNT);
    py.FS.mount(py.FS.filesystems.IDBFS, {}, MOUNT);
    await syncfs(true);
  }
  step('Sınavlar açılıyor…', 85);
  py.runPython(`
import os, sys, zipfile
zipfile.ZipFile('/tmp/app.zip').extractall('/app')
os.remove('/tmp/app.zip')
sys.path.insert(0, '/app')
`);
  mod = py.pyimport('sinavdeg.webmain');
  const info = JSON.parse(mod.start(root));
  info.python = py.version;
  post({ type: 'ready', info });
}

function request(m) {
  try {
    const out = mod.handle(m.method, m.path, JSON.stringify(m.query || {}), m.body ? new Uint8Array(m.body) : undefined);
    const arr = out.toJs();
    out.destroy();
    let data = arr[2];
    if (!(data instanceof Uint8Array)) data = new Uint8Array(0);
    if (data.byteOffset !== 0 || data.buffer.byteLength !== data.byteLength) data = data.slice();
    const heap = py._module && py._module.HEAPU8 ? py._module.HEAPU8.length : 0;
    post({ type: 'res', id: m.id, status: arr[0], ctype: arr[1], name: arr[3] || '', data: data.buffer, heap }, [data.buffer]);
  } catch (e) {
    post({ type: 'res', id: m.id, status: 500, ctype: 'application/json', name: '', error: String(e && e.message || e) });
  }
  if (m.method !== 'GET' && !/\/reference$/.test(m.path)) touch();
}

let begin;
const booted = new Promise((resolve) => { begin = resolve; })
  .then((cfg) => init(cfg))
  .then(() => true, (e) => { post({ type: 'fail', error: String(e && e.message || e) }); return false; });
let queue = Promise.resolve();
self.onmessage = (ev) => {
  const m = ev.data;
  if (m && m.type === 'init') { begin(m); return; }
  queue = queue.then(async () => {
    if (!await booted) return;
    if (m.type === 'req') request(m);
    else if (m.type === 'flush') { clearTimeout(timer); await save(); post({ type: 'flushed', id: m.id }); }
  }).catch((e) => console.error(e));
};
