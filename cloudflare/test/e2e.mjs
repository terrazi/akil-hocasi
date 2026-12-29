// Web sürümünün uçtan uca sınaması (gerçek Chromium, gerçek Python çekirdeği, sunucu kodu yerelde):
// ilk yönetici kurulumu, kayıt ve yönetici onayı, telefon ve bilgisayar alt hesapları, başka cihaz uyarısı,
// bilgisayarda klasöre saklama, kâğıt okuma, ortak ayarların iki alt hesap arasında eşitlenmesi (devamsız
// numaraları hariç), çıkış ve internetsiz açılış.
//   SD_NODE_MODULES=… node --experimental-sqlite cloudflare/test/e2e.mjs --dir SITE --fx VERI [--shots KLASOR]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { baslat } from './yerel.mjs';

const require = createRequire(process.env.SD_NODE_MODULES ? path.join(process.env.SD_NODE_MODULES, 'x.js') : import.meta.url);
const { chromium, devices } = require('playwright');
const arg = (n, d = '') => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const FX = path.resolve(arg('fx')), SHOTS = arg('shots');
const want = JSON.parse(fs.readFileSync(path.join(FX, 'beklenen.json'), 'utf8'));
const fx = (n) => path.join(FX, n);
const EPOSTA = 'deniz.ornek@ornek.edu.tr', PAROLA = 'Gizli-Parola-2026';
function check(c, m) { if (!c) throw new Error('BEKLENEN SAĞLANMADI: ' + m); }
const log = (...a) => console.log('[web]', ...a);

const srv = await baslat(arg('dir'));
const browser = await chromium.launch();
let n = 0, ok = false;
const errors = [];
async function sayfa(cihaz) {
  const ctx = await browser.newContext({ ...cihaz, locale: 'tr-TR', acceptDownloads: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => errors.push(String(e)));
  pg.on('console', (m) => {
    if (m.type() === 'error' && !/401|403|Failed to load resource/.test(m.text())) errors.push('konsol: ' + m.text());
    if (m.type() === 'warning' && /gönderilemedi|eşitlenemedi/.test(m.text())) errors.push('uyarı: ' + m.text());
  });
  return { ctx, pg };
}
const shot = async (pg, ad) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${String(++n).padStart(2, '0')}-${ad}.png`) }); } };
const api = (pg, m, p, b) => pg.evaluate(([m2, p2, b2]) => window.SD_BACKEND.api(m2, p2, b2), [m, p, b]);
const sunucuAyar = (pg) => pg.evaluate(async () => (await fetch('/api/ayar', { credentials: 'same-origin' })).json());
const esitlendi = async (pg) => {
  try { await pg.waitForFunction(() => window.SD_ESITLEME && !window.SD_ESITLEME.d.kirli, null, { timeout: 30000 }); } catch (e) {
    throw new Error('ayarlar eşitlenmedi: ' + JSON.stringify(await pg.evaluate(() => window.SD_ESITLEME && window.SD_ESITLEME.d)) + ' ' + errors.slice(-3).join(' | '));
  }
};
const until = async (pg, fn, a, t = 60000) => { const end = Date.now() + t; for (;;) { if (await pg.evaluate(fn, a)) return; if (Date.now() > end) throw new Error('zaman aşımı: ' + String(fn).slice(0, 100)); await pg.waitForTimeout(500); } };
const hazir = (pg) => pg.waitForSelector('.home', { timeout: 600000 });

async function girisYap(pg, tur, { eposta = EPOSTA, parola = PAROLA } = {}) {
  await pg.waitForSelector('.gk-form input[name=eposta]');
  await pg.click(`.gk-turk:has(input[value=${tur}])`);
  await pg.fill('input[name=eposta]', eposta);
  await pg.fill('input[name=parola]', parola);
  await pg.click('.gk-form button[type=submit]');
}

try {
  // ---------------------------------------------------------------- 1. bilgisayar: ilk yönetici ve klasör
  const A = await sayfa({ viewport: { width: 1366, height: 860 } });
  await A.pg.goto(srv.url + '?klasor=opfs');
  await A.pg.waitForSelector('text=İlk yönetici hesabı');
  await shot(A.pg, 'kurulum');
  await A.pg.fill('input[name=kod]', 'yerel-kurulum-kodu');
  await A.pg.fill('input[name=ad]', 'Deniz Örnek');
  await A.pg.fill('input[name=unvan]', 'Öğr. Gör.');
  await A.pg.fill('input[name=birim]', 'Örnek Meslek Yüksekokulu');
  await A.pg.fill('input[name=eposta]', EPOSTA);
  await A.pg.fill('input[name=p1]', PAROLA);
  await A.pg.fill('input[name=p2]', PAROLA);
  await A.pg.click('.gk-form button[type=submit]');
  await A.pg.waitForSelector('.gk-form .notice.ok');
  check(await A.pg.isChecked('input[name=tur][value=bilgisayar]'), 'masaüstünde bilgisayar hesabı seçili gelmeli');
  await shot(A.pg, 'giris-bilgisayar');
  await girisYap(A.pg, 'bilgisayar');
  await A.pg.waitForSelector('.gk-pencere');
  const ilk = await A.pg.innerText('.gk-pencere');
  check(/Bilgisayar hesabı ile giriş yaptınız/.test(ilk) && /Telefon hesabınız ayrıdır/.test(ilk), 'ilk girişte iki hesabın ayrı olduğu söylenmeli: ' + ilk);
  await shot(A.pg, 'ilk-giris-uyarisi');
  await A.pg.click('.gk-pencere [data-v=tamam]');
  await hazir(A.pg);
  check(await A.pg.evaluate(() => !document.body.classList.contains('mobil') && window.SD_BACKEND.mode === 'bilgisayar'), 'bilgisayar düzeninde açılmalı');
  check((await A.pg.innerText('#sdweb')).includes('Bilgisayar hesabı'), 'şeritte hangi hesapla girildiği görünmeli');
  check((await A.pg.innerText('.home-head')).includes('“Sınav Değerlendirme” klasöründe saklanır'), 'sınavların klasörde saklandığı yazmalı');
  await esitlendi(A.pg);
  let s = await sunucuAyar(A.pg);
  check(s.veri && s.veri.tanim && s.veri.tanim.ogretim_elemani === 'Deniz Örnek' && s.veri.tanim.unvan === 'Öğr. Gör.', 'tanımlama bilgileri kayıttan doldurulup sunucuya gitmeli: ' + JSON.stringify(s.veri && s.veri.tanim));
  await shot(A.pg, 'bilgisayar-ana');
  log('ilk yönetici kuruldu; bilgisayar hesabı seçilen klasörle açıldı; tanımlama bilgileri kayıttan geldi');

  // yedekten sınav, anahtar ve kâğıtlar (bilgisayar düzeni, klasöre yazılır)
  await A.pg.click('[data-act=settings]');
  await A.pg.waitForSelector('input[data-file=restore]', { state: 'attached' });
  await A.pg.setInputFiles('input[data-file=restore]', fx('yedek.zip'));
  await A.pg.click('#modal [data-x=yes]');
  await until(A.pg, async () => (await window.SD_BACKEND.api('GET', '/api/exams')).exams.length === 1, null, 60000);
  await A.pg.click('[data-act=home]'); await hazir(A.pg);
  await A.pg.click(`.exam-item[data-id="${want.exam}"]`); await A.pg.waitForSelector('.shell');
  await A.pg.fill('[data-info=birim]', 'Örnek Üniversitesi MYO');
  await A.pg.fill('[data-info=ogretim_elemani]', 'Deniz Örnek');
  await A.pg.waitForFunction(() => document.querySelector('#saved').textContent === 'Kaydedildi', null, { timeout: 15000 });
  await A.pg.click('.step[data-step="3"]');
  await A.pg.waitForSelector('input[data-file=key]', { state: 'attached' });
  check(await A.pg.locator('.drop[data-drop=key]').count() === 1, 'bilgisayar hesabında anahtar için sürükle-bırak alanı olmalı');
  await A.pg.setInputFiles('input[data-file=key]', fx('anahtar.jpg'));
  await until(A.pg, async ([id, k]) => (await window.SD_BACKEND.api('GET', '/api/exams/' + id)).exam.key.filter(Boolean).length === k, [want.exam, want.key.length], 180000);
  await A.pg.click('[data-act="key-bk"][data-b="C"]');
  await A.pg.setInputFiles('input[data-file=key]', fx('anahtarlar.pdf'));
  await until(A.pg, async ([id, k]) => { const e = (await window.SD_BACKEND.api('GET', '/api/exams/' + id)).exam; return ['B', 'C', 'D'].every((b) => (e.keys[b] || []).filter(Boolean).length === k); }, [want.exam, want.key.length], 240000);
  await A.pg.click('.step[data-step="5"]');
  await A.pg.waitForSelector('input[data-file=papers][multiple]', { state: 'attached' });
  check(await A.pg.locator('.snapbar').count() === 0 && await A.pg.locator('.drop[data-drop=papers]').count() === 1, 'bilgisayar hesabında kâğıt çekme çubuğu değil sürükle-bırak alanı olmalı');
  await A.pg.setInputFiles('input[data-file=papers][multiple]', ['kagit1.jpg', 'kagit2.jpg', 'kagit3.png', 'sinif.pdf'].map(fx));
  await until(A.pg, async (id) => { const p = await window.SD_BACKEND.api('GET', '/api/exams/' + id + '/papers'); return p.files.length === 4 && p.files.every((f) => f.status !== 'okunuyor') && p.rows.length + p.problems.length >= 6; }, want.exam, 600000);
  const P = await api(A.pg, 'GET', `/api/exams/${want.exam}/papers`);
  const nos = Object.keys(want.students);
  check(P.rows.length === nos.length, `${nos.length} kâğıt okunmalı, ${P.rows.length} okundu`);
  for (const no of nos) {
    const row = P.rows.find((r) => r.student_no === no);
    check(row && Math.abs(row.total - want.students[no].total) < 1e-6 && row.booklet === want.students[no].booklet, `${no}: puan/kitapçık yanlış: ${JSON.stringify(row)}`);
  }
  await A.pg.waitForFunction(() => !document.querySelector('#pz .bar'), null, { timeout: 60000 });
  await shot(A.pg, 'bilgisayar-kagitlar');
  await A.pg.evaluate(() => window.SD_BACKEND.flush());
  const dosyalar = await A.pg.evaluate(async () => {
    const say = async (d) => { let n = 0; for await (const [, h] of d.entries()) n += h.kind === 'file' ? 1 : await say(h); return n; };
    return say(await (await navigator.storage.getDirectory()).getDirectoryHandle('Sınav Değerlendirme'));
  });
  check(dosyalar >= 10, 'sınav dosyaları seçilen klasöre yazılmalı: ' + dosyalar);
  await A.pg.click('.step[data-step="6"]');
  await A.pg.click('[data-act=export]');
  await A.pg.waitForSelector('[data-act=dl]', { timeout: 120000 });
  await A.pg.evaluate(() => { const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { window.__indir = [this.download, this.href]; return c.call(this); }; });
  const [dl] = await Promise.all([A.pg.waitForEvent('download'), A.pg.click('[data-act=dl]')]);
  log('indirme:', JSON.stringify(await A.pg.evaluate(() => window.__indir)), dl.suggestedFilename());
  const dlAd = dl.suggestedFilename(), dlBoy = fs.statSync(await dl.path()).size;
  check(dlBoy > 6000, `bilgisayar hesabında Excel doğrudan inmeli (${dlAd}, ${dlBoy} bayt)`);
  log(`bilgisayar hesabı: ${P.rows.length} kâğıt doğru okundu, ${dosyalar} dosya klasörde, Excel indirildi`);

  // ortak ayarlar: şablon başlığı, logo, devamsız numarası (sunucuya gitmemeli)
  await A.pg.click('[data-act=home]'); await hazir(A.pg);
  await A.pg.click('[data-act=settings]');
  await A.pg.waitForSelector('[data-sf=header1]');
  await A.pg.fill('[data-sf=header1]', 'ÖRNEK ÜNİVERSİTESİ');
  await A.pg.setInputFiles('input[data-file="logo-sol"]', fx('logo.png'));
  await A.pg.waitForFunction(() => { const i = document.querySelector('.logo-slot img'); return i && i.naturalWidth > 50; }, null, { timeout: 60000 });
  await A.pg.click('[data-act=st-save]');
  await A.pg.evaluate(async () => {
    const st = (await window.SD_BACKEND.api('GET', '/api/settings')).settings;
    st.courses = { ...(st.courses || {}), 'BNK101|2026-2027|Güz': { dz: ['2026010019'] } };
    await window.SD_BACKEND.api('PUT', '/api/settings', st);
  });
  await A.pg.waitForTimeout(3500); await esitlendi(A.pg);
  s = await sunucuAyar(A.pg);
  check(s.veri.form.header1 === 'ÖRNEK ÜNİVERSİTESİ' && s.logolar.sol > 0, 'başlık ve logo sunucuya gitmeli: ' + JSON.stringify({ h: s.veri.form.header1, l: s.logolar }));
  check(s.veri.tanim.birim === 'Örnek Üniversitesi MYO', 'sınavda yazılan birim tanımlama bilgisi olarak gitmeli: ' + s.veri.tanim.birim);
  check(!JSON.stringify(s).includes('2026010019'), 'devamsız öğrenci numarası sunucuya gitmemeli');
  check(!JSON.stringify(s).includes(nos[0]), 'öğrenci numarası sunucuya gitmemeli');
  log('ortak ayarlar sunucuda: başlık, logo, tanımlama bilgileri; öğrenci numarası yok');

  // ---------------------------------------------------------------- 2. telefon: aynı hesabın telefon alt hesabı
  const B = await sayfa(devices['Pixel 7']);
  await B.pg.goto(srv.url);
  await B.pg.waitForSelector('.gk-form input[name=eposta]');
  check(await B.pg.isChecked('input[name=tur][value=telefon]'), 'telefonda telefon hesabı seçili gelmeli');
  await shot(B.pg, 'giris-telefon');
  await girisYap(B.pg, 'telefon');
  await B.pg.waitForSelector('.gk-pencere');
  check(/Telefon hesabı ile giriş yaptınız/.test(await B.pg.innerText('.gk-pencere')), 'telefonda ilk giriş bilgisi');
  await B.pg.click('.gk-pencere [data-v=tamam]');
  await hazir(B.pg);
  check(await B.pg.evaluate(() => document.body.classList.contains('mobil') && window.SD_BACKEND.mode === 'telefon'), 'telefon düzeninde açılmalı');
  check((await api(B.pg, 'GET', '/api/exams')).exams.length === 0, 'telefon hesabında bilgisayardaki sınavlar görünmemeli');
  const stB = await api(B.pg, 'GET', '/api/settings');
  check(stB.settings.form.header1 === 'ÖRNEK ÜNİVERSİTESİ' && stB.logos.sol > 0 && stB.settings.tanim.birim === 'Örnek Üniversitesi MYO', 'ayarlar ve logo telefona gelmeli: ' + JSON.stringify({ h: stB.settings.form.header1, l: stB.logos, t: stB.settings.tanim }));
  check(!JSON.stringify(stB.settings.courses || {}).includes('2026010019'), 'devamsız listesi telefona gelmemeli');
  await shot(B.pg, 'telefon-ana');
  await B.pg.click('[data-act=new-exam]');
  await B.pg.fill('#n-kod', 'BNK202'); await B.pg.fill('#n-soru', '20');
  await B.pg.click('[data-act=create-exam]'); await B.pg.waitForSelector('.shell');
  const yeni = (await api(B.pg, 'GET', '/api/exams/' + (await api(B.pg, 'GET', '/api/exams')).exams[0].id)).exam.info;
  check(yeni.birim === 'Örnek Üniversitesi MYO' && yeni.ogretim_elemani === 'Deniz Örnek' && yeni.unvan === 'Öğr. Gör.', 'telefonda yeni sınav ortak tanımlama bilgileriyle açılmalı: ' + JSON.stringify(yeni));
  await B.pg.click('.step[data-step="5"]');
  await B.pg.waitForSelector('input[data-file=papers]', { state: 'attached' });
  check(await B.pg.locator('.snapbar').count() === 1, 'telefon hesabında kâğıt çekme çubuğu olmalı');
  await shot(B.pg, 'telefon-kagitlar');
  // telefonda değiştirilen ayar bilgisayara geçer; bilgisayardaki devamsız listesi korunur
  await B.pg.evaluate(async () => { const st = (await window.SD_BACKEND.api('GET', '/api/settings')).settings; st.pass_mark = 55; await window.SD_BACKEND.api('PUT', '/api/settings', st); });
  await B.pg.waitForTimeout(3500); await esitlendi(B.pg);
  await A.pg.reload(); await hazir(A.pg); await esitlendi(A.pg);
  const stA = (await api(A.pg, 'GET', '/api/settings')).settings;
  check(stA.pass_mark === 55, 'telefonda değişen geçme notu bilgisayara gelmeli: ' + stA.pass_mark);
  check(JSON.stringify(stA.courses).includes('2026010019'), 'bilgisayardaki devamsız listesi korunmalı');
  check((await api(A.pg, 'GET', `/api/exams/${want.exam}/papers`)).rows.length === nos.length, 'yeniden açılınca bilgisayardaki kâğıtlar klasörden gelmeli');
  log('telefon hesabı: sınavlar ayrı, ayarlar ve logo ortak; telefondaki ayar değişikliği bilgisayara geçti, devamsız listesi yerinde kaldı');

  // ---------------------------------------------------------------- 3. başka bir bilgisayardan giriş: uyarı
  const C = await sayfa({ viewport: { width: 1280, height: 800 } });
  await C.pg.goto(srv.url);
  await girisYap(C.pg, 'bilgisayar');
  await C.pg.waitForSelector('.gk-pencere');
  const uyari = await C.pg.innerText('.gk-pencere');
  check(/başka bir cihazdan girilmişti/.test(uyari) && /eski verilerinizi göremeyeceksiniz/.test(uyari), 'başka cihaz uyarısı çıkmalı: ' + uyari);
  await shot(C.pg, 'baska-cihaz-uyarisi');
  await C.pg.click('.gk-pencere [data-v=tamam]');
  await C.pg.waitForSelector('text=Sınavlarınızın saklanacağı klasörü seçin');
  await shot(C.pg, 'klasor-sec');
  await C.pg.click('[data-x=tarayici]');
  await C.pg.click('.gk-pencere [data-v=evet]');
  await hazir(C.pg);
  check((await api(C.pg, 'GET', '/api/exams')).exams.length === 0, 'başka bilgisayarda eski sınavlar görünmemeli');
  check((await C.pg.innerText('.home-head')).includes('tarayıcının deposunda'), 'tarayıcıda saklandığı yazmalı');
  check((await api(C.pg, 'GET', '/api/settings')).settings.form.header1 === 'ÖRNEK ÜNİVERSİTESİ', 'ayarlar başka bilgisayara da gelmeli');
  log('başka bilgisayardan giriş: "eski verilerinizi göremeyeceksiniz" uyarısı çıktı, giriş engellenmedi, ayarlar geldi');

  // ---------------------------------------------------------------- 4. yeni kullanıcı: onay bekler, yönetici onaylar
  const D = await sayfa(devices['Pixel 7']);
  await D.pg.goto(srv.url);
  await D.pg.click('[data-git=kayit]');
  await D.pg.fill('input[name=ad]', 'Ece Kaya'); await D.pg.fill('input[name=eposta]', 'ece@ornek.edu.tr');
  await D.pg.fill('input[name=p1]', 'Ece-Parola-1'); await D.pg.fill('input[name=p2]', 'Ece-Parola-1');
  await shot(D.pg, 'kayit');
  await D.pg.click('.gk-form button[type=submit]');
  await D.pg.waitForSelector('.gk-form .notice.ok');
  await girisYap(D.pg, 'telefon', { eposta: 'ece@ornek.edu.tr', parola: 'Ece-Parola-1' });
  await D.pg.waitForSelector('.gk-hata:not([hidden])');
  check(/onayı bekliyor/.test(await D.pg.innerText('.gk-hata')), 'onaysız hesap giremez: ' + await D.pg.innerText('.gk-hata'));
  const Y = await A.ctx.newPage();
  await Y.goto(srv.url + 'yonetim.html');
  await Y.waitForSelector('[data-islem=onayla]');
  await shot(Y, 'yonetim');
  await Y.click('[data-islem=onayla]');
  await Y.waitForFunction(() => !document.querySelector('[data-islem=onayla]'), null, { timeout: 15000 });
  await girisYap(D.pg, 'telefon', { eposta: 'ece@ornek.edu.tr', parola: 'Ece-Parola-1' });
  await D.pg.waitForSelector('.gk-pencere'); await D.pg.click('.gk-pencere [data-v=tamam]');
  await hazir(D.pg);
  check((await api(D.pg, 'GET', '/api/settings')).settings.form.header1 !== 'ÖRNEK ÜNİVERSİTESİ', 'başka kullanıcının ayarları karışmamalı');
  check(!(await D.pg.innerText('#sdweb')).includes('Yönetim'), 'yönetici olmayana yönetim düğmesi görünmemeli');
  log('yeni kullanıcı: onaysız giremedi, yönetici onaylayınca girdi; ayarları ayrı');

  // ---------------------------------------------------------------- 5. çıkış ve internetsiz açılış
  await D.pg.click('[data-sw=hesap]'); await D.pg.click('.gk-pencere [data-v=cikis]'); await D.pg.click('.gk-pencere [data-v=evet]');
  await D.pg.waitForSelector('.gk-form input[name=eposta]');
  const swDurum = await A.pg.evaluate(async () => { const r = await Promise.race([navigator.serviceWorker.ready, new Promise((x) => setTimeout(() => x(null), 60000))]); return r && r.active ? r.active.state : 'yok'; });
  check(swDurum === 'activated', 'hizmet işçisi etkin olmalı: ' + swDurum);
  await A.ctx.setOffline(true);
  await A.pg.reload(); await hazir(A.pg);
  check((await A.pg.innerText('#sdweb')).includes('Çevrimdışı'), 'internetsiz açılışta çevrimdışı yazmalı');
  check((await api(A.pg, 'GET', `/api/exams/${want.exam}/papers`)).rows.length === nos.length, 'internetsiz açılışta sınavlar görünmeli');
  await shot(A.pg, 'cevrimdisi');
  await A.ctx.setOffline(false);
  log('çıkış çalışıyor; internet yokken son girişle açıldı');

  const bad = errors.filter((e) => !/favicon/.test(e));
  check(bad.length === 0, 'tarayıcı hatası: ' + bad.slice(0, 5).join(' | '));
  ok = true;
  log('BAŞARILI');
} catch (e) {
  log('BAŞARISIZ:', e.message);
  if (errors.length) log('tarayıcı hataları:', errors.slice(0, 8).join(' | '));
} finally {
  await browser.close();
  await srv.kapat();
}
process.exit(ok ? 0 : 1);
