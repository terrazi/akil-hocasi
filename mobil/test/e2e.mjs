// Telefon sürümünün uçtan uca sınaması: uygulamayı telefon boyutunda gerçek tarayıcı motorlarında açar
// (Chromium = Samsung/Android, WebKit = iPhone), sınav tanımlar, form üretir, anahtarı ve kâğıtları okutur,
// sonuçları beklenenle karşılaştırır, Excel'leri alır, verinin kalıcı olduğunu ve internetsiz açıldığını denetler.
//
//   node mobil/test/e2e.mjs --dir SITE --fx VERI [--browsers chromium,webkit] [--shots KLASOR]
//   node mobil/test/e2e.mjs --url http://127.0.0.1:8765/?nosw=1 --fx VERI --stub     (yerel, sahte arka uç)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(process.env.SD_NODE_MODULES ? path.join(process.env.SD_NODE_MODULES, 'x.js') : import.meta.url);
const { chromium, webkit, devices } = require('playwright');

const arg = (name, def = '') => { const i = process.argv.indexOf('--' + name); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : '1'); };
const STUB = Boolean(arg('stub'));
const FX = path.resolve(arg('fx'));
const SHOTS = arg('shots');
const want = JSON.parse(fs.readFileSync(path.join(FX, 'beklenen.json'), 'utf8'));
const fx = (n) => path.join(FX, n);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.zip': 'application/zip', '.webmanifest': 'application/manifest+json', '.whl': 'application/zip' };
async function serve(dir) {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const full = path.join(dir, p);
    if (!full.startsWith(dir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); return res.end('yok'); }
    const headers = { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' };
    res.writeHead(200, headers);
    fs.createReadStream(full).pipe(res);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() };
}

function check(cond, msg) { if (!cond) throw new Error('BEKLENEN SAĞLANMADI: ' + msg); }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function run(name, type, device, url) {
  const t0 = Date.now();
  const log = (...a) => console.log(`[${name}]`, ...a);
  const browser = await type.launch();
  const context = await browser.newContext({ ...device, locale: 'tr-TR', acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('konsol: ' + m.text()); });
  let n = 0;
  const shot = async (label) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${name.split(' ')[0]}-${String(++n).padStart(2, '0')}-${label}.png`), fullPage: !label.startsWith('v-') }); } };
  const api = (method, p, body) => page.evaluate(([m, q, b]) => window.SD_BACKEND.api(m, q, b), [method, p, body]);
  const rawHead = (p) => page.evaluate(async (q) => { const r = await window.SD_BACKEND.raw(q); const b = new Uint8Array(await r.blob.arrayBuffer()); return { name: r.name, size: b.length, head: Array.from(b.slice(0, 5)) }; }, p);
  const ready = () => page.waitForSelector('.home', { timeout: 600000 });
  const until = async (fn, argv, timeout = 60000, every = 500) => {      // söz döndüren koşulu bekler
    const end = Date.now() + timeout;
    for (;;) {
      if (await page.evaluate(fn, argv)) return;
      if (Date.now() > end) throw new Error('zaman aşımı: ' + String(fn).slice(0, 120));
      await page.waitForTimeout(every);
    }
  };
  const noOverflow = async (label) => {
    const w = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, window.innerWidth));
    check(w <= device.viewport.width + 1, `${label}: sayfa yana taşıyor (${w} > ${device.viewport.width})`);
  };
  try {
    // --- açılış
    await page.goto(url);
    await ready();
    const bootMs = Date.now() - t0;
    const info = await page.evaluate(() => window.SD_BACKEND.info);
    log(`açıldı: ${bootMs} ms`, JSON.stringify(info));
    await shot('bos-ana-ekran');
    await noOverflow('boş ana ekran');

    // --- hakkında ve yardım (kılavuz uygulamanın içinde açılır)
    await page.click('[data-act="about"]');
    await page.waitForSelector('.dialog.about');
    check((await page.innerText('.dialog.about')).includes('Bu program, Hüseyin ÖZER tarafından Claude (yapay zekâ modeli) kullanılarak hazırlanmıştır.'), 'Hakkında yazısı görünmeli');
    await page.click('.dialog.about [data-act="help"]');
    await page.waitForSelector('#pdfview .pv-pages img', { timeout: 120000 });
    await page.waitForFunction(() => /^\d+ sayfa$/.test(document.querySelector('#pdfview .pv-n').textContent), null, { timeout: 180000 });
    const helpPages = await page.locator('#pdfview .pv-pages img').count();
    check(helpPages >= 12, 'kılavuzun sayfaları görünmeli: ' + helpPages);
    check(await page.evaluate(() => { const i = document.querySelector('#pdfview .pv-pages img'); return i.naturalWidth > 300 && i.naturalHeight > i.naturalWidth; }), 'kılavuz sayfası çizilmiş olmalı');
    check(await page.evaluate(() => { const r = document.querySelector('#pdfview .pv-pages img').getBoundingClientRect(), b = document.querySelector('#pdfview [data-x=close]').getBoundingClientRect();
      return r.left >= 0 && r.right <= window.innerWidth + 1 && b.right <= window.innerWidth + 1; }), 'kılavuz ekrana sığmalı');
    await shot('yardim');
    await page.click('#pdfview [data-x="close"]');
    check(await page.locator('#pdfview').count() === 0, 'kılavuz kapanmalı');
    log(`hakkında ve yardım açıldı (kılavuz ${helpPages} sayfa)`);

    // --- ayarlar: form şablonu (başlık, logo), numara hanesi ve kitapçık türü
    await page.click('[data-act="settings"]');
    await page.waitForSelector('[data-sf="header1"]');
    await page.fill('[data-sf="header1"]', 'ÖRNEK ÜNİVERSİTESİ');
    await page.fill('[data-sf="title"]', 'SINAV CEVAP KÂĞIDI');
    await page.fill('[data-st="id_digits"]', '10');
    await page.selectOption('[data-st="booklets"]', '4');
    // köşe kodları: her köşeye ayrı kod (iki simge, ters dönünce aynı görünen bir simge ve bir sade kod)
    await page.waitForSelector('.mk-lib .mk');
    check(await page.locator('.mk-lib .mk').count() > 300, 'köşe kodu kütüphanesi görünmeli');
    await page.uncheck('#mk-same');
    for (const [i, key] of [[0, 'simge-ayyildiz'], [1, 'simge-kep'], [2, 'simge-u25cf'], [3, 'kare-7']]) {
      await page.click(`[data-act="mk-slot"][data-i="${i}"]`);
      await page.click(`.mk-lib [data-key="${key}"]`);
    }
    await page.setInputFiles('input[data-file="logo-sol"]', fx('logo.png'));
    await page.waitForFunction(() => { const i = document.querySelector('.logo-slot img'); return i && i.src.startsWith('blob:') && i.naturalWidth > 50; }, null, { timeout: 60000 });
    await page.click('[data-act="st-save"]');
    await until(async () => { const s = (await window.SD_BACKEND.api('GET', '/api/settings')); return s.settings.id_digits === 10 && s.settings.booklets === 4 && s.settings.form.header1 === 'ÖRNEK ÜNİVERSİTESİ' && s.logos.sol > 0; }, null, 30000);
    check(JSON.stringify((await page.evaluate(() => window.SD_BACKEND.api('GET', '/api/settings'))).settings.form.markers) === JSON.stringify(['simge-ayyildiz', 'simge-kep', 'simge-u25cf', 'kare-7']), 'köşe kodları kaydedilmeli');
    const sample = await rawHead('/api/settings/form.pdf');
    check(same(sample.head, [37, 80, 68, 70, 45]) && sample.size > 8000, 'örnek form üretilmeli: ' + JSON.stringify(sample));
    await noOverflow('ayarlar (şablon)');
    await shot('ayarlar-sablon');
    await page.click('[data-act="home"]');
    await ready();
    log('ayarlar kaydedildi: form şablonu, logo, köşe başına ayrı kod, 10 haneli numara, A–D kitapçık');

    // --- sınav tanımlama ve form üretme (arayüzden)
    await page.click('[data-act="new-exam"]');
    await page.fill('#n-kod', 'BNK101');
    await page.fill('#n-ad', 'Bankacılığa Giriş');
    await page.fill('#n-soru', '30');
    await shot('v-yeni-sinav');
    await page.click('[data-act="create-exam"]');
    await page.waitForSelector('.shell');
    await noOverflow('sınav bilgileri');
    await page.click('.step[data-step="2"]');
    await page.waitForFunction(() => { const i = document.querySelector('.preview img'); return i && i.src.startsWith('blob:') && i.naturalWidth > 300; }, null, { timeout: 120000 });
    await shot('form-onizleme');
    await noOverflow('sorular ve formlar');
    const created = await page.evaluate(() => window.SD_BACKEND.api('GET', '/api/exams'));
    check(created.exams.length === 1, 'tanımlanan sınav listede olmalı');
    const newId = created.exams[0].id;
    const made = await api('GET', '/api/exams/' + newId);
    check(made.exam.id_digits === 10 && made.booklets === 'ABCD' && made.layout.ids.length === 10, `yeni sınav Ayarlar'daki hane ve kitapçık sayısıyla oluşmalı: ${made.exam.id_digits}, ${made.booklets}`);
    for (const kind of ['student', 'key']) {
      const pdf = await rawHead(`/api/exams/${newId}/form.pdf?kind=${kind}`);
      check(same(pdf.head, [37, 80, 68, 70, 45]) && pdf.size > 8000 && pdf.name.endsWith('.pdf'), `form PDF (${kind}) üretilmeli: ${JSON.stringify(pdf)}`);
    }
    await page.click('[data-act="form"][data-kind="student"]');
    await page.waitForSelector('#modal .sheet [data-x="save"]');
    await shot('v-dosya-hazir');
    if (name.startsWith('chromium')) {                 // indirme düğmesi gerçekten dosya veriyor mu
      const given = await page.getAttribute('#modal [data-x="save"]', 'download');
      check(given.endsWith('.pdf'), 'indirilecek dosyanın adı .pdf ile bitmeli: ' + given);
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#modal [data-x="save"]')]);
      check(fs.statSync(await dl.path()).size > 8000, 'indirme düğmesi dosyayı vermeli');
    }
    await page.click('#modal [data-x="close"]');

    // --- yedekten yükleme (bilgisayarda hazırlanan sınav)
    await page.click('[data-act="home"]');
    await ready();
    await page.click('[data-act="settings"]');
    await page.waitForSelector('[data-act="st-save"]');
    await page.waitForSelector('input[data-file="restore"]', { state: 'attached' });
    await page.setInputFiles('input[data-file="restore"]', fx('yedek.zip'));
    await page.click('#modal [data-x="yes"]');
    await until(async () => (await window.SD_BACKEND.api('GET', '/api/exams')).exams.length === 2, null, 60000);
    await noOverflow('ayarlar');
    await shot('ayarlar');

    // --- cevap anahtarını fotoğraftan okuma
    await page.click('[data-act="home"]');
    await ready();
    await page.click(`.exam-item[data-id="${want.exam}"]`);
    await page.waitForSelector('.shell');
    await page.click('.step[data-step="3"]');
    let t = Date.now();
    await page.setInputFiles('input[data-file="key"]:not([capture])', fx('anahtar.jpg'));
    await until(async ([id, n]) => (await window.SD_BACKEND.api('GET', '/api/exams/' + id)).exam.key.filter(Boolean).length === n, [want.exam, want.key.length], 180000);
    const keyMs = Date.now() - t;
    await page.click('[data-act="key-bk"][data-b="C"]');               // seçili sekme C iken B–D'yi içeren PDF yüklenir
    await page.setInputFiles('input[data-file="key"]:not([capture])', fx('anahtarlar.pdf'));
    await until(async ([id, n]) => { const e = (await window.SD_BACKEND.api('GET', '/api/exams/' + id)).exam; return ['B', 'C', 'D'].every((b) => (e.keys[b] || []).filter(Boolean).length === n); }, [want.exam, want.key.length], 240000);
    const got = await api('GET', '/api/exams/' + want.exam);
    check(same(got.exam.key, want.keys.A), `A kitapçığının anahtarı yanlış okundu:\n  beklenen ${want.keys.A.join('')}\n  okunan   ${got.exam.key.join('')}`);
    for (const b of ['B', 'C', 'D']) check(same(got.exam.keys[b], want.keys[b]), `${b} kitapçığının anahtarı yanlış okundu:\n  beklenen ${want.keys[b].join('')}\n  okunan   ${(got.exam.keys[b] || []).join('')}`);
    check(got.key_problems.length === 0, 'dört kitapçığın anahtarı tamam olmalı: ' + got.key_problems.join(' '));
    log(`dört kitapçığın cevap anahtarı doğru okundu (A fotoğraftan ${keyMs} ms, B–D tek PDF'ten)`);
    await page.waitForFunction(() => { const i = document.querySelector('.preview img'); return i && i.src.startsWith('blob:') && i.naturalWidth > 300; }, null, { timeout: 60000 });
    await noOverflow('cevap anahtarı');
    await shot('cevap-anahtari');

    // --- kâğıtları okuma: 3 fotoğraf/görüntü + 3 sayfalık taranmış PDF
    await page.click('.step[data-step="5"]');
    await page.waitForSelector('input[data-file="papers"][multiple]', { state: 'attached' });
    await shot('kagitlar-bos');
    t = Date.now();
    await page.setInputFiles('input[data-file="papers"][multiple]', ['kagit1.jpg', 'kagit2.jpg', 'kagit3.png', 'sinif.pdf'].map(fx));
    await until(async (id) => {
      const p = await window.SD_BACKEND.api('GET', '/api/exams/' + id + '/papers');
      return p.files.length === 4 && p.files.every((f) => f.status !== 'okunuyor') && p.rows.length + p.problems.length >= 6;
    }, want.exam, 600000, 1000);
    const readMs = Date.now() - t;
    await page.waitForFunction(() => !document.querySelector('.bar'), null, { timeout: 60000 });
    const P = await api('GET', `/api/exams/${want.exam}/papers`);
    check(P.files.every((f) => f.status === 'tamam'), 'bütün dosyalar okunmuş olmalı: ' + JSON.stringify(P.files));
    check(P.problems.length === want.junk, `okunamayan sayfa sayısı ${want.junk} olmalı, ${P.problems.length} çıktı`);
    const nos = Object.keys(want.students);
    check(P.rows.length === nos.length, `${nos.length} kâğıt okunmalı, ${P.rows.length} okundu`);
    let flagged = 0;
    for (const no of nos) {
      const row = P.rows.find((r) => r.student_no === no);
      check(row, `öğrenci ${no} bulunamadı; okunanlar: ${P.rows.map((r) => r.student_no).join(', ')}`);
      const d = (await api('GET', `/api/exams/${want.exam}/papers/${row.id}`)).paper;
      check(same(d.answers, want.students[no].answers), `${no}: cevaplar yanlış okundu\n  beklenen ${JSON.stringify(want.students[no].answers)}\n  okunan   ${JSON.stringify(d.answers)}`);
      check(Math.abs(row.total - want.students[no].total) < 1e-6, `${no}: puan ${want.students[no].total} olmalı, ${row.total} çıktı`);
      check(row.name === want.names[no], `${no}: ad sınıf listesinden gelmeli (${row.name})`);
      check(row.booklet === want.students[no].booklet, `${no}: kitapçık ${want.students[no].booklet} olmalı, ${row.booklet} çıktı`);
      check(row.booklet_guessed === want.students[no].guessed, `${no}: kitapçık türü işaretsiz kâğıt tahminle bulunmalı ve işaretlenmeli`);
      if (want.students[no].guessed) check(row.needs_review, `${no}: kitapçık türü işaretsiz kâğıt kontrol listesine düşmeli`);
      if (row.needs_review) flagged++;
    }
    const heap = await page.evaluate(() => window.SD_BACKEND.heap());
    log(`6 sayfa okundu, 5 kâğıdın kitapçık türü, bütün cevapları ve puanları doğru (${readMs} ms; kontrol önerilen ${flagged}; Python belleği ${(heap / 1048576).toFixed(0)} MB)`);
    await noOverflow('kâğıtlar');
    await shot('kagitlar');

    // --- kâğıt inceleme ekranı
    await page.click('tr.clickable[data-act="review"]');
    await page.waitForFunction(() => { const i = document.querySelector('.rv-sheet img'); return i && i.src.startsWith('blob:') && i.naturalWidth > 500; }, null, { timeout: 60000 });
    await noOverflow('inceleme');
    await shot('v-inceleme');
    await page.evaluate(() => { const b = document.querySelector('.rv-body'); b.scrollTop = b.scrollHeight * 0.55; });
    await shot('v-inceleme-alt');
    await page.waitForSelector('[data-act="rv-booklet"]');
    const before = await page.evaluate(() => document.querySelector('[data-act="rv-booklet"].on').dataset.b);
    const other = before === 'D' ? 'A' : 'D';
    await page.click(`[data-act="rv-booklet"][data-b="${other}"]`);
    await page.waitForFunction((b) => { const el = document.querySelector('[data-act="rv-booklet"].on'); return el && el.dataset.b === b; }, other);
    await page.click(`[data-act="rv-booklet"][data-b="${before}"]`);
    await page.waitForFunction((b) => { const el = document.querySelector('[data-act="rv-booklet"].on'); return el && el.dataset.b === b; }, before);
    await page.click('[data-act="rv-close"]');

    // --- Excel raporu
    await page.click('.step[data-step="6"]');
    await page.click('[data-act="export"]');
    await page.waitForSelector('[data-act="dl"]', { timeout: 120000 });
    const dlUrl = await page.getAttribute('[data-act="dl"]', 'data-url');
    const xlsx = await rawHead(dlUrl);
    check(same(xlsx.head.slice(0, 2), [80, 75]) && xlsx.size > 6000 && xlsx.name.endsWith('.xlsx'), 'Excel raporu üretilmeli: ' + JSON.stringify(xlsx));
    await page.click('[data-act="dl"]');
    await page.waitForSelector('#modal .sheet [data-x="save"]');
    await page.click('#modal [data-x="close"]');
    await noOverflow('excel raporu');
    await shot('excel-raporu');
    const izip = await rawHead(`/api/exams/${want.exam}/images.zip`);
    check(same(izip.head.slice(0, 2), [80, 75]) && izip.size > 200000 && izip.name.endsWith('.zip'), 'kâğıt görüntüleri zip olarak verilmeli: ' + JSON.stringify(izip));
    await page.waitForSelector('[data-act="images-export"]');
    log(`Excel raporu (${xlsx.name}, ${xlsx.size} bayt) ve öğrenci adıyla kâğıt görüntüleri (${(izip.size / 1048576).toFixed(1)} MB zip) üretildi`);

    // --- ders notları ve raporlar
    await page.click('[data-act="home"]');
    await ready();
    await shot('ana-ekran');
    await noOverflow('ana ekran');
    await page.click('[data-act="grades"]');
    await page.waitForSelector('#gr-course');
    await page.waitForSelector('[data-act="gr-export"]');
    await noOverflow('ders notları');
    await shot('ders-notlari');
    await page.click('[data-act="gr-export"]');
    await page.waitForSelector('[data-act="dl"]', { timeout: 120000 });
    const gx = await rawHead(await page.getAttribute('[data-act="dl"]', 'data-url'));
    check(same(gx.head.slice(0, 2), [80, 75]) && gx.size > 4000, 'not çizelgesi Excel olarak üretilmeli: ' + JSON.stringify(gx));
    await page.click('[data-act="home"]');
    await ready();
    await page.click('[data-act="reports"]');
    await page.waitForSelector('[data-act="rep-export"]');
    const rep = await api('GET', '/api/reports');
    check(JSON.stringify(rep).includes(nos[0]), 'raporlarda okunan öğrenciler görünmeli');
    await noOverflow('raporlar');
    await shot('raporlar');
    await page.click('[data-act="rep-export"]');
    await page.waitForSelector('[data-act="dl"]', { timeout: 120000 });
    log('ders notları ve raporlar çalışıyor, Excel dosyaları üretildi');

    // --- yedek alma
    const bk = await api('POST', '/api/backup');
    const zip = await rawHead('/api/backup/download?name=' + encodeURIComponent(bk.name));
    check(same(zip.head.slice(0, 2), [80, 75]) && zip.size > 100000, 'yedek zip dosyası üretilmeli: ' + JSON.stringify(zip));

    if (!STUB) {
      // --- kalıcılık: sayfa yeniden açılınca veriler yerinde mi
      await page.evaluate(() => window.SD_BACKEND.flush());
      await page.reload();
      await ready();
      const again = await api('GET', `/api/exams/${want.exam}/papers`);
      const list = await api('GET', '/api/exams');
      check(list.exams.length === 2 && again.rows.length === nos.length, `yeniden açılınca veriler korunmalı (sınav ${list.exams.length}, kâğıt ${again.rows.length})`);
      const img = await rawHead(`/api/exams/${want.exam}/page/${again.rows[0].id}.jpg`);
      check(img.size > 20000, 'taranan sayfa görüntüsü de korunmalı');
      log('yeniden açıldı: sınavlar, kâğıtlar ve sayfa görüntüleri telefonda kalıcı');

      // --- internetsiz açılış
      const sw = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return 'yok';
        const r = await Promise.race([navigator.serviceWorker.ready, new Promise((res) => setTimeout(() => res(null), 20000))]);
        return r && r.active ? r.active.state + (navigator.serviceWorker.controller ? '' : ' (denetlemiyor)') : 'yok';
      });
      check(sw === 'activated' || arg('sw-optional'), 'çevrimdışı çalışma için hizmet işçisi etkin olmalı: ' + sw);
      if (sw !== 'activated') { log(`UYARI: hizmet işçisi bu sınama tarayıcısında etkin değil (${sw}); internetsiz açılış burada denetlenemedi`); return true; }
      await context.setOffline(true);
      const t2 = Date.now();
      await page.reload();
      await ready();
      const off = await api('GET', '/api/exams');
      check(off.exams.length === 2, 'internetsiz açılışta da sınavlar görünmeli');
      await page.click(`.exam-item[data-id="${want.exam}"]`);
      await page.waitForSelector('.shell');
      await page.click('.step[data-step="2"]');
      await page.waitForFunction(() => { const i = document.querySelector('.preview img'); return i && i.src.startsWith('blob:') && i.naturalWidth > 300; }, null, { timeout: 120000 });
      log(`internet kapalıyken açıldı ve form üretti (hizmet işçisi: ${sw}; ${Date.now() - t2} ms)`);
      await context.setOffline(false);
    }
    const bad = errors.filter((e) => !/favicon|Failed to load resource.*404/.test(e));
    check(bad.length === 0, 'tarayıcı hatası: ' + bad.slice(0, 5).join(' | '));
    log(`BAŞARILI (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
    return true;
  } catch (e) {
    log('BAŞARISIZ:', e.message);
    if (errors.length) log('tarayıcı hataları:', errors.slice(0, 8).join(' | '));
    try { await shot('hata'); log('ekrandaki metin:', (await page.evaluate(() => document.body.innerText)).slice(0, 600).replace(/\n+/g, ' / ')); } catch (e2) { /* yok say */ }
    return false;
  } finally {
    await browser.close();
  }
}

const site = arg('url') ? { url: arg('url'), close() {} } : await serve(path.resolve(arg('dir')));
const all = { chromium: ['chromium (Samsung/Android)', chromium, devices['Galaxy S9+']], webkit: ['webkit (iPhone)', webkit, devices['iPhone 12 Mini'] || devices['iPhone 12']] };
let ok = true;
for (const b of arg('browsers', 'chromium,webkit').split(',')) {
  const [name, type, device] = all[b];
  ok = await run(name, type, device, site.url) && ok;
}
site.close();
process.exit(ok ? 0 : 1);
