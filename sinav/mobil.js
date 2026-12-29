/* Sınav Değerlendirme — telefon sürümü.
   Arayüz (app.js) ile tarayıcının içinde çalışan Python çekirdeği arasındaki köprü:
   istekleri işçiye iletir, fotoğraf ve PDF sayfalarını çözer, dosyaları paylaşıma hazırlar. */
(() => {
'use strict';

const MAX_SIDE = 3000;                 // okunacak görüntünün uzun kenarı (piksel)
const params = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = new TextEncoder(), dec = new TextDecoder();
const abs = (p) => new URL(p, document.baseURI).href;

// ------------------------------------------------------------ açılış ekranı
function bootText(text, pct) {
  const t = $('#boot-text'), b = $('#boot-bar');
  if (t) t.textContent = text;
  if (b && pct !== undefined) b.style.width = Math.max(2, Math.min(100, pct)) + '%';
}
function bootFail(title, detail) {
  $('#root').innerHTML = `<div class="splash"><img src="icon.svg" alt="" width="72" height="72"><h1>${esc(title)}</h1>
    <p class="muted">${esc(detail)}</p><button class="btn primary big" id="boot-retry">Yeniden dene</button></div>`;
  $('#boot-retry').onclick = () => location.reload();
}
function notify(text, kind) {
  const box = $('#toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || '');
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 9000);
}

// ------------------------------------------------------------ işçi (Python çekirdeği)
let worker = null, seq = 0, heap = 0;
const waiting = new Map();
let onReady, onFail;
const ready = new Promise((resolve, reject) => { onReady = resolve; onFail = reject; });

function startWorker(cfg) {
  worker = new Worker('worker.js', { type: 'module' });
  worker.postMessage({ type: 'init', mount: (cfg && cfg.mount) || '', handle: (cfg && cfg.handle) || null });
  worker.onmessage = (ev) => {
    const m = ev.data;
    if (m.type === 'boot') bootText(m.text, m.pct);
    else if (m.type === 'ready') onReady(m.info);
    else if (m.type === 'fail') onFail(new Error(m.error));
    else if (m.type === 'warn') notify(m.text, 'bad');
    else if (m.type === 'res' || m.type === 'flushed') {
      if (m.heap) heap = m.heap;
      const w = waiting.get(m.id);
      if (w) { waiting.delete(m.id); w.resolve(m); }
    }
  };
  worker.onerror = (ev) => {
    const err = new Error('Program beklenmedik biçimde durdu. Uygulamayı kapatıp yeniden açın.' + (ev && ev.message ? ' (' + ev.message + ')' : ''));
    onFail(err);
    for (const w of waiting.values()) w.reject(err);
    waiting.clear();
  };
}
function send(msg, transfer) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    waiting.set(id, { resolve, reject });
    worker.postMessage({ ...msg, id }, transfer || []);
  });
}
function split(path) {
  const i = path.indexOf('?'), query = {};
  if (i >= 0) new URLSearchParams(path.slice(i + 1)).forEach((v, k) => { query[k] = v; });
  return [decodeURIComponent(i >= 0 ? path.slice(0, i) : path), query];
}
async function request(method, path, body) {
  const [p, query] = split(path);
  let buf;
  if (body instanceof Blob) buf = await body.arrayBuffer();
  else if (body instanceof ArrayBuffer) buf = body;
  else if (body !== undefined) buf = enc.encode(JSON.stringify(body)).buffer;
  const res = await send({ type: 'req', method, path: p, query, body: buf }, buf ? [buf] : []);
  if (res.error) throw new Error('Beklenmeyen hata: ' + res.error);
  return res;
}
function errorOf(res) {
  let data = {};
  try { data = JSON.parse(dec.decode(res.data)); } catch (e) { /* JSON değil */ }
  return new Error(data.error || `Beklenmeyen hata (${res.status})`);
}
async function api(method, path, body) {
  const res = await request(method, path, body);
  if (res.status >= 400) throw errorOf(res);
  try { return JSON.parse(dec.decode(res.data)); } catch (e) { return {}; }
}
async function raw(path) {
  const res = await request('GET', path);
  if (res.status >= 400) throw errorOf(res);
  return { blob: new Blob([res.data], { type: res.ctype }), name: res.name };
}
const flush = () => send({ type: 'flush' });

// ------------------------------------------------------------ görüntü ve PDF
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function pixels(canvas) {
  const d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
  const out = { w: canvas.width, h: canvas.height, buf: d.data.buffer };
  canvas.width = 0; canvas.height = 0;       // iPhone'da tuval belleği sınırlı: hemen bırak
  return out;
}
async function imageCanvas(file) {
  let src, w, h, done = () => {};
  try {
    const bmp = await createImageBitmap(file);
    src = bmp; w = bmp.width; h = bmp.height; done = () => { if (bmp.close) bmp.close(); };
  } catch (e) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      src = img; w = img.naturalWidth; h = img.naturalHeight;
    } catch (e2) {
      throw new Error('Bu görüntü açılamadı. Fotoğrafı JPG olarak çekip yeniden deneyin.');
    } finally { setTimeout(() => URL.revokeObjectURL(url), 30000); }
  }
  const k = Math.min(1, MAX_SIDE / Math.max(w, h));
  const c = makeCanvas(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  done();
  return c;
}
let pdfLib = null;
async function pdfjs() {
  if (!pdfLib) {
    pdfLib = await import(abs('pdfjs/pdf.min.mjs'));
    pdfLib.GlobalWorkerOptions.workerSrc = abs('pdfjs/pdf.worker.min.mjs');
  }
  return pdfLib;
}
async function openPdf(buf) {
  const lib = await pdfjs();
  const task = lib.getDocument({ data: new Uint8Array(buf), wasmUrl: abs('pdfjs/wasm/'), isEvalSupported: false });
  try {
    const doc = await task.promise;
    doc.close = () => { try { const p = task.destroy(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* yok say */ } };
    return doc;
  } catch (e) {
    throw new Error(e && e.name === 'PasswordException' ? 'PDF parola korumalı; parolasız kaydedip yeniden yükleyin.' : 'PDF açılamadı; dosya bozuk olabilir.');
  }
}
async function pdfPageCanvas(doc, n, opt) {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  let scale, w, h;
  if (opt.width) { scale = opt.width / base.width; w = opt.width; h = opt.height || Math.round(base.height * scale); } else {
    scale = (opt.dpi || 200) / 72;
    const long = Math.max(base.width, base.height) * scale;
    if (long > MAX_SIDE) scale *= MAX_SIDE / long;
    w = Math.round(base.width * scale); h = Math.round(base.height * scale);
  }
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  await page.render({ canvasContext: ctx, canvas: c, viewport: page.getViewport({ scale }) }).promise;
  page.cleanup();
  return c;
}
const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
const isTable = (f) => /\.(xlsx|xlsm|xls|csv|txt|tsv)$/i.test(f.name || '');
async function* pages(file) {           // dosyanın sayfaları: { n, total, canvas }
  if (isPdf(file)) {
    const doc = await openPdf(await file.arrayBuffer());
    try {
      for (let n = 1; n <= doc.numPages; n++) yield { n, total: doc.numPages, canvas: await pdfPageCanvas(doc, n, { dpi: 200 }) };
    } finally { doc.close(); }
  } else {
    yield { n: 1, total: 1, canvas: await imageCanvas(file) };
  }
}

// Kaba hizalama şablonu: boş formun çizimi.  Masaüstünde program üretir; burada PDF'i tarayıcı çizer.
async function ensureReference(eid, kind) {
  try {
    const st = await api('GET', `/api/exams/${eid}/reference?kind=${kind}`);
    if (st.have) return;
    const { blob } = await raw(`/api/exams/${eid}/reference.pdf?kind=${kind}`);
    const doc = await openPdf(await blob.arrayBuffer());
    const c = await pdfPageCanvas(doc, 1, { width: st.w, height: st.h });
    doc.close();
    const { w, h, buf } = pixels(c);
    await request('POST', `/api/exams/${eid}/reference?kind=${kind}&w=${w}&h=${h}`, buf);
  } catch (e) { console.warn('Hizalama şablonu hazırlanamadı:', e); }
}

// booklet: ekranda seçili kitapçık; sayfada kitapçık işareti yoksa anahtar buna kaydedilir.
// Kitapçık türü olan sınavda dosyanın bütün sayfaları okunur (her sayfa bir kitapçığın anahtarı olabilir).
async function readKey(eid, file, booklet) {
  booklet = booklet || '';
  if (isTable(file)) return api('POST', `/api/exams/${eid}/key/upload?name=${encodeURIComponent(file.name)}&booklet=${booklet}`, file);
  await ensureReference(eid, 'key');
  let last = 'Dosyada sayfa bulunamadı.', done = null;
  const notes = [];
  for await (const pg of pages(file)) {
    const { w, h, buf } = pixels(pg.canvas);
    const out = await api('POST', `/api/exams/${eid}/key/page?w=${w}&h=${h}&page=${pg.n}&booklet=${booklet}`, buf);
    if (out.ok) {
      done = out;
      (out.notes || []).forEach((t) => notes.push((out.booklet && pg.total > 1 ? out.booklet + ' kitapçığı: ' : '') + t));
      if (!out.multi) break;
      if (out.booklet === booklet) booklet = '';        // seçili kitapçık bir kez kullanılır
    } else if (out.code !== 'blank') last = out.error;
  }
  if (!done) throw new Error('Cevap anahtarı okunamadı. ' + last);
  done.notes = notes;
  return done;
}

async function readPapers(eid, files, progress) {
  await ensureReference(eid, 'student');
  const sum = { pages: 0, ok: 0, bad: 0, blank: 0, flagged: 0, dup: 0, sameNo: 0, lastNo: '', lastErr: '' };
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const fname = f.name || 'fotograf.jpg';
    const label = files.length > 1 ? `${i + 1}/${files.length}: ${fname}` : fname;
    const pct = (frac) => Math.round(100 * (i + frac) / files.length);
    let name = '';
    try {
      await progress(`Açılıyor: ${label}`, Math.max(4, pct(0)), false);
      for await (const pg of pages(f)) {
        if (!name) name = (await api('POST', `/api/exams/${eid}/papers/begin?name=${encodeURIComponent(fname)}&pages=${pg.total}`)).name;
        await progress(pg.total > 1 ? `Okunuyor: ${label} — ${pg.n} / ${pg.total}. sayfa` : `Okunuyor: ${label}`, Math.max(6, pct((pg.n - 0.5) / pg.total)), false);
        const { w, h, buf } = pixels(pg.canvas);
        const out = await api('POST', `/api/exams/${eid}/papers/page?name=${encodeURIComponent(name)}&page=${pg.n}&total=${pg.total}&w=${w}&h=${h}`, buf);
        sum.pages++;
        if (out.code === 'ok') { sum.ok++; sum.lastNo = out.student_no || ''; if ((out.warnings || []).length) sum.flagged++; if (out.same_no) sum.sameNo++; }
        else if (out.code === 'duplicate') { sum.dup++; sum.lastNo = out.student_no || ''; }
        else if (out.code === 'blank') sum.blank++; else { sum.bad++; sum.lastErr = out.error || 'Sayfa okunamadı.'; }
        await progress(pg.total > 1 ? `Okunuyor: ${label} — ${pg.n} / ${pg.total}. sayfa` : `Okundu: ${label}`, pct(pg.n / pg.total), true);
      }
    } catch (e) {
      sum.bad++; sum.lastErr = `${fname}: ${e.message}`;
      if (name) await api('POST', `/api/exams/${eid}/papers/end?name=${encodeURIComponent(name)}&error=${encodeURIComponent(e.message)}`).catch(() => {});
    }
  }
  await flush();
  if (sum.pages <= 1 && files.length === 1) {
    if (sum.ok) sum.text = `Kâğıt okundu${sum.lastNo ? ': ' + sum.lastNo : ''}.${sum.sameNo ? ' Bu numarayla başka bir kâğıt daha var; kontrol listesine bakın.' : (sum.flagged ? ' Kontrol edilmesi gereken yerler var.' : '')}`;
    else if (sum.dup) sum.text = `Bu kâğıt daha önce okunmuş${sum.lastNo ? ' (' + sum.lastNo + ')' : ''}; yeniden kaydedilmedi.`;
    else if (sum.blank) sum.text = 'Sayfa boş göründü; okunmadı.';
    else sum.text = 'Okunamadı: ' + sum.lastErr;
    sum.kind = sum.ok ? (sum.flagged || sum.sameNo ? '' : 'ok') : (sum.dup ? '' : 'bad');
  } else {
    sum.text = `${sum.pages} sayfadan ${sum.ok} kâğıt okundu` + (sum.dup ? `, ${sum.dup} kâğıt daha önce okunmuştu (yeniden kaydedilmedi)` : '') + (sum.bad ? `, ${sum.bad} sayfa okunamadı` : '') + (sum.blank ? `, ${sum.blank} boş sayfa atlandı` : '') + '.'
      + (sum.sameNo ? ` ${sum.sameNo} kâğıtta numara başka bir kâğıtla aynı; kontrol listesine bakın.` : '');
    sum.kind = sum.bad ? (sum.ok ? '' : 'bad') : (sum.dup || sum.sameNo ? '' : 'ok');
  }
  return sum;
}

// ------------------------------------------------------------ görüntü adresleri
const blobs = new Map();
async function formPreview(path) {
  const { blob } = await raw(path.replace('/form.png', '/form.pdf'));
  const doc = await openPdf(await blob.arrayBuffer());
  const c = await pdfPageCanvas(doc, 1, { width: 900 });
  doc.close();
  const png = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
  c.width = 0; c.height = 0;
  return png;
}
async function blobUrl(path) {
  if (blobs.has(path)) return blobs.get(path);
  const blob = /\/form\.png(\?|$)/.test(path) ? await formPreview(path) : (await raw(path)).blob;
  const url = URL.createObjectURL(blob);
  blobs.set(path, url);
  if (blobs.size > 80) { const [k, v] = blobs.entries().next().value; blobs.delete(k); URL.revokeObjectURL(v); }
  return url;
}
let shownStep = null;
function resolveImages() {
  const act = document.querySelector('.steps .step.active');       // etkin adım şeritte görünür kalsın
  if (act !== shownStep) { shownStep = act; if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  document.querySelectorAll('img[data-sd-src]').forEach((img) => {
    const u = img.getAttribute('data-sd-src');
    img.removeAttribute('data-sd-src');
    blobUrl(u).then((url) => { img.src = url; }).catch(() => { img.alt = 'Görüntü açılamadı'; });
  });
}

// ------------------------------------------------------------ telefona kurulan uygulama (IPA / APK) köprüsü
// Kurulu uygulamada sayfa uygulamanın içinden açılır; dosya paylaşma ve kaydetme telefonun kendi pencereleriyle yapılır.
const NATIVE_IOS = Boolean(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sdNative);
const NATIVE_AND = Boolean(window.SDNative && window.SDNative.shareFile);
const NATIVE = NATIVE_IOS || NATIVE_AND;
async function base64Of(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let out = '';
  for (let i = 0; i < buf.length; i += 0x8000) out += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(out);
}
async function nativeFile(action, name, blob) {
  const data = await base64Of(blob), mime = blob.type || 'application/octet-stream';
  if (NATIVE_IOS) window.webkit.messageHandlers.sdNative.postMessage({ action, name, mime, data });
  else if (action === 'save') window.SDNative.saveFile(name, mime, data);
  else window.SDNative.shareFile(name, mime, data);
}

// ------------------------------------------------------------ dosyayı kullanıcıya verme
let lastUrl = '';
function showFile(name, blob) {
  const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  const url = lastUrl = URL.createObjectURL(file);
  let canShare = false;
  try { canShare = Boolean(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canShare = false; }
  const pdf = /pdf/i.test(file.type);
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const modal = $('#modal');
  if (NATIVE) {
    modal.innerHTML = `<div class="dialog" role="dialog" aria-modal="true"><h2>Dosya hazır</h2><p class="fname">${esc(name)}</p>
      <div class="sheet"><button class="btn primary big" data-x="nshare">${pdf ? 'Paylaş, yazdır ya da kaydet' : 'Paylaş ya da kaydet'}</button>
        ${NATIVE_AND ? '<button class="btn big" data-x="nsave">İndirilenler klasörüne kaydet</button>' : ''}
        <button class="btn big" data-x="close">Kapat</button></div></div>`;
    modal.querySelector('[data-x=close]').onclick = () => { modal.innerHTML = ''; };
    modal.querySelector('[data-x=nshare]').onclick = () => nativeFile('share', name, blob).catch((e) => notify('Paylaşılamadı: ' + e.message, 'bad'));
    const sv = modal.querySelector('[data-x=nsave]');
    if (sv) sv.onclick = () => nativeFile('save', name, blob).then(() => { modal.innerHTML = ''; }).catch((e) => notify('Kaydedilemedi: ' + e.message, 'bad'));
    return;
  }
  modal.innerHTML = `<div class="dialog" role="dialog" aria-modal="true"><h2>Dosya hazır</h2><p class="fname">${esc(name)}</p>
    <div class="sheet">
      ${canShare ? `<button class="btn primary big" data-x="share">${pdf ? 'Paylaş ya da yazdır' : 'Paylaş ya da kaydet'}</button>` : ''}
      <a class="btn big ${canShare ? '' : 'primary'}" data-x="save" href="${url}" download="${esc(name)}">Telefona indir</a>
      ${pdf && !standalone ? `<a class="btn big" data-x="open" href="${url}" target="_blank" rel="noopener">Aç</a>` : ''}
      <button class="btn big" data-x="close">Kapat</button></div></div>`;
  const close = () => { modal.innerHTML = ''; };
  modal.querySelector('[data-x=close]').onclick = close;
  const share = modal.querySelector('[data-x=share]');
  if (share) share.onclick = async () => {
    try { await navigator.share({ files: [file], title: name }); close(); } catch (e) {
      if (e && e.name !== 'AbortError') notify('Paylaşım açılamadı; “Telefona indir” düğmesini deneyin.', 'bad');
    }
  };
}
let MODE = 'telefon';                  // web sürümünde 'bilgisayar' olabilir: dosyalar doğrudan indirilir
async function download(path) {
  const { blob, name } = await raw(path);
  if (MODE === 'bilgisayar' && !NATIVE) {
    const a = document.createElement('a');
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    a.href = lastUrl = URL.createObjectURL(new File([blob], name || 'dosya', { type: blob.type || 'application/octet-stream' }));
    a.download = name || 'dosya';
    a.hidden = true;
    document.body.appendChild(a); a.click();
    setTimeout(() => a.remove(), 2000);
    notify('İndirildi: ' + (name || 'dosya'), 'ok');
    return;
  }
  showFile(name || 'dosya', blob);
}

// ------------------------------------------------------------ PDF'i uygulamanın içinde gösterme (Yardım)
// Telefonda ayrı bir PDF görüntüleyiciye gerek kalmasın diye sayfalar pdf.js ile çizilip alt alta dizilir.
async function viewPdf(path, title) {
  const old = document.getElementById('pdfview');
  if (old) old.remove();
  const box = document.createElement('div');
  box.id = 'pdfview';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
  box.innerHTML = `<div class="pv-bar"><b>${esc(title)}</b><span class="pv-n muted small">Açılıyor…</span><span class="spacer"></span>
    <button class="btn small" data-x="share" disabled>Paylaş</button><button class="btn small primary" data-x="close">Kapat</button></div>
    <div class="pv-pages" tabindex="0"></div>`;
  document.body.appendChild(box);
  const urls = [];
  let open = true, doc = null;
  const close = () => { open = false; urls.forEach((u) => URL.revokeObjectURL(u)); box.remove(); };
  box.querySelector('[data-x=close]').onclick = close;
  const count = box.querySelector('.pv-n'), list = box.querySelector('.pv-pages');
  try {
    const { blob, name } = await raw(path);
    if (!open) return;
    const share = box.querySelector('[data-x=share]');
    share.disabled = false;
    share.onclick = () => showFile(name || 'kilavuz.pdf', blob);
    doc = await openPdf(await blob.arrayBuffer());
    const width = Math.min(1100, Math.round(Math.min(list.clientWidth || 380, 900) * Math.min(window.devicePixelRatio || 1, 2.5)));
    for (let n = 1; n <= doc.numPages && open; n++) {
      count.textContent = `${n} / ${doc.numPages} sayfa hazırlanıyor…`;
      const c = await pdfPageCanvas(doc, n, { width });
      const jpg = await new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.86));
      c.width = 0; c.height = 0;                              // iPhone'da tuval belleği sınırlı: hemen bırak
      if (!open || !jpg) break;
      const img = new Image();
      img.alt = `${title}, ${n}. sayfa`;
      img.src = URL.createObjectURL(jpg);
      urls.push(img.src);
      list.appendChild(img);
    }
    if (open) count.textContent = `${doc.numPages} sayfa`;
  } catch (e) {
    if (open) { count.textContent = ''; list.innerHTML = `<p class="pv-err">${esc(e.message || String(e))}</p>`; }
  } finally {
    if (doc) doc.close();
  }
}

// ------------------------------------------------------------ çevrimdışı çalışma (hizmet işçisi)
async function prepareOffline() {
  if (NATIVE || !('serviceWorker' in navigator) || params.has('nosw')) return;
  try {
    const first = !navigator.serviceWorker.controller;
    const reg = await navigator.serviceWorker.register('sw.js');
    if (!first) return;                                   // daha önce kurulmuş
    const sw = reg.installing || reg.waiting;
    if (!sw) return;
    bootText(`Program bu ${MODE === 'bilgisayar' ? 'bilgisayara' : 'telefona'} indiriliyor…`, 3);
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 15 * 60 * 1000);
      const done = () => { clearTimeout(timer); resolve(); };
      navigator.serviceWorker.addEventListener('message', (ev) => {
        const m = ev.data || {};
        if (m.type === 'sd-precache') bootText(`Program bu ${MODE === 'bilgisayar' ? 'bilgisayara' : 'telefona'} indiriliyor… ${(m.done / 1048576).toFixed(0)} / ${(m.total / 1048576).toFixed(0)} MB`, 3 + 95 * m.done / Math.max(1, m.total));
        if (m.type === 'sd-precache-fail') done();
      });
      sw.addEventListener('statechange', () => { if (sw.state === 'activated' || sw.state === 'redundant') done(); });
      if (sw.state === 'activated' || sw.state === 'redundant') done();
    });
  } catch (e) { console.warn('Çevrimdışı çalışma hazırlanamadı:', e); }
}

// ------------------------------------------------------------ ana ekrana ekleme ipucu
function installHint() {
  if (NATIVE) return;
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let hidden = false;
  try { hidden = localStorage.getItem('sd-hint') === '1'; } catch (e) { /* depolama kapalı */ }
  if (standalone || hidden) return;
  const box = $('#hint');
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const show = (html) => {
    box.innerHTML = `<div class="hint"><div>${html}</div><button class="btn small" data-x="hide" aria-label="İpucunu kapat">Kapat</button></div>`;
    box.querySelector('[data-x=hide]').onclick = () => { box.innerHTML = ''; try { localStorage.setItem('sd-hint', '1'); } catch (e) { /* yok say */ } };
  };
  if (MODE === 'bilgisayar') show('<b>Masaüstüne kısayol:</b> Chrome ya da Edge adres çubuğunun sağındaki “Yükle” simgesine tıklayın; program kendi penceresinde, simgeyle açılır.');
  else if (ios) show('<b>Ana ekrana ekleyin:</b> Safari\'de alttaki Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokunun. Böylece uygulama gibi açılır ve veriler kalıcı olur.');
  else {
    show('<b>Ana ekrana ekleyin:</b> tarayıcı menüsünden (⋮) “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seçin.');
    window.addEventListener('beforeinstallprompt', (ev) => {
      ev.preventDefault();
      show('<b>Telefona yükleyin:</b> uygulama gibi açılır, internet olmadan çalışır. <button class="btn small primary" data-x="install">Yükle</button>');
      box.querySelector('[data-x=install]').onclick = async () => { box.innerHTML = ''; try { await ev.prompt(); } catch (e) { /* yok say */ } };
    });
  }
  window.addEventListener('appinstalled', () => { box.innerHTML = ''; });
}

// ------------------------------------------------------------ başlat
async function main() {
  if (!window.Worker || !window.WebAssembly || !window.indexedDB) {
    return bootFail('Bu tarayıcı desteklenmiyor', 'iPhone\'da Safari, Samsung\'da Chrome ya da Samsung Internet\'in güncel sürümüyle açın.');
  }
  if (navigator.locks && navigator.locks.request) {
    const mine = await new Promise((resolve) => {
      navigator.locks.request('sinav-degerlendirme', { ifAvailable: true }, (lock) => { resolve(Boolean(lock)); return lock ? new Promise(() => {}) : undefined; })
        .catch(() => resolve(true));
    });
    if (!mine) return bootFail('Uygulama başka bir sekmede açık', 'Verilerin karışmaması için aynı anda tek yerde açık olabilir. Diğer sekmeyi kapatıp yeniden deneyin.');
  }
  // Web sürümü: giriş kapısı (giris.js) önce hesabı ve cihaz türünü belirler, veri yerini söyler
  const gate = window.SD_GATE ? await window.SD_GATE() : null;
  if (gate === false) return;
  if (gate && gate.mode) MODE = gate.mode;
  await prepareOffline();
  bootText('Program başlatılıyor…', 6);
  startWorker(gate);
  let info;
  try { info = await ready; } catch (e) {
    return bootFail('Uygulama başlatılamadı', (e && e.message || String(e)) + ' İnternet bağlantınızı denetleyip yeniden deneyin.');
  }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* yok say */ }
  window.SD_BACKEND = { api, raw, blobUrl, download, viewPdf, readKey, readPapers, flush, info, heap: () => heap,
    prepare: (eid) => ensureReference(eid, 'student'), mode: MODE, where: gate && gate.where };
  if (gate && gate.ready) await gate.ready(window.SD_BACKEND);      // ortak ayarların eşitlenmesi
  new MutationObserver(resolveImages).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush().catch(() => {}); });
  window.addEventListener('pagehide', () => { flush().catch(() => {}); });
  bootText('Açılıyor…', 96);
  const s = document.createElement('script');
  s.src = 'app.js';
  s.onerror = () => bootFail('Uygulama başlatılamadı', 'Arayüz dosyası yüklenemedi.');
  document.body.appendChild(s);
  installHint();
}
main().catch((e) => bootFail('Uygulama başlatılamadı', e && e.message || String(e)));
})();
