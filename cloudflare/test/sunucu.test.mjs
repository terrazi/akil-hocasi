// Sunucunun sınaması: node --test cloudflare/test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sunucu, { ayarTemizle, temizle } from '../src/index.js';
import { d1 } from './d1.mjs';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const KOK = 'https://sinav.ornek.workers.dev';
const anahtar = (s) => Array.from(s.padEnd(64, '0').slice(0, 64)).map((c) => (c.charCodeAt(0) % 16).toString(16)).join('');
const cihaz = (n) => String(n).repeat(64).slice(0, 64).replace(/[^0-9a-f]/g, 'a');

function ortam() {
  const env = { DB: d1(':memory:', path.join(BURASI, '..', 'goc')), BIBER: 'b'.repeat(64), KURULUM_KODU: 'kurulum-kodu-123' };
  const cerezler = {};
  async function istek(yontem, yol, govde, { kim, kaynak = KOK, tur } = {}) {
    const h = {};
    if (kim && cerezler[kim]) h.cookie = cerezler[kim];
    if (yontem !== 'GET') h.origin = kaynak;
    let body;
    if (govde instanceof Uint8Array) { body = govde; h['content-type'] = tur || 'image/jpeg'; h['content-length'] = String(govde.length); } else if (govde !== undefined) { body = JSON.stringify(govde); h['content-type'] = 'application/json'; }
    const r = await sunucu.fetch(new Request(KOK + yol, { method: yontem, headers: h, body }), env);
    const c = r.headers.get('set-cookie');
    if (kim && c) cerezler[kim] = c.split(';')[0];
    const ct = r.headers.get('content-type') || '';
    return { durum: r.status, veri: ct.includes('json') ? await r.json() : new Uint8Array(await r.arrayBuffer()), cerez: c };
  }
  return { env, istek, cerezler };
}

async function kur() {
  const o = ortam();
  const r = await o.istek('POST', '/api/kayit', { eposta: 'Yonetici@Ornek.edu.tr', ad: 'Ali Yönetici', anahtar: anahtar('yonetici'), kurulum_kodu: 'kurulum-kodu-123' });
  assert.equal(r.durum, 200, JSON.stringify(r.veri));
  const g = await o.istek('POST', '/api/giris', { eposta: 'yonetici@ornek.edu.tr', anahtar: anahtar('yonetici'), tur: 'bilgisayar', cihaz: cihaz(1) }, { kim: 'yon' });
  assert.equal(g.durum, 200, JSON.stringify(g.veri));
  return o;
}

test('ilk yönetici yalnızca kurulum koduyla ve bir kez oluşturulur', async () => {
  const o = ortam();
  assert.equal((await o.istek('GET', '/api/durum')).veri.kurulum, true);
  const yanlis = await o.istek('POST', '/api/kayit', { eposta: 'a@b.co', ad: 'Ali Veli', anahtar: anahtar('x'), kurulum_kodu: 'yanlis' });
  assert.equal(yanlis.durum, 403);
  const r = await o.istek('POST', '/api/kayit', { eposta: 'a@b.co', ad: 'Ali Veli', anahtar: anahtar('x'), kurulum_kodu: 'kurulum-kodu-123' });
  assert.equal(r.durum, 200);
  assert.equal((await o.istek('GET', '/api/durum')).veri.kurulum, false);
  const ikinci = await o.istek('POST', '/api/kayit', { eposta: 'c@d.co', ad: 'Can Deniz', anahtar: anahtar('y'), kurulum_kodu: 'kurulum-kodu-123' });
  assert.equal(ikinci.durum, 403);
});

test('yeni hesap yönetici onayına kadar giremez; alt hesaplar ve başka cihaz uyarısı', async () => {
  const o = await kur();
  const giris = (tur, c) => o.istek('POST', '/api/giris', { eposta: 'deniz@ornek.edu.tr', anahtar: anahtar('deniz'), tur, cihaz: c }, { kim: 'deniz' });
  const k = await o.istek('POST', '/api/kayit', { eposta: 'deniz@ornek.edu.tr', ad: 'Deniz Örnek', unvan: 'Öğr. Gör.', birim: 'MYO', anahtar: anahtar('deniz') });
  assert.equal(k.durum, 200);
  assert.match(k.veri.ileti, /onay/);
  // aynı adresle yeniden kayıt da aynı iletiyi döndürür (hesabın varlığı anlaşılmaz)
  assert.deepEqual((await o.istek('POST', '/api/kayit', { eposta: 'deniz@ornek.edu.tr', ad: 'Başkası', anahtar: anahtar('z') })).veri, k.veri);
  assert.equal((await giris('telefon', cihaz(2))).durum, 403);

  const liste = (await o.istek('GET', '/api/yonetim/kullanicilar', undefined, { kim: 'yon' })).veri.kullanicilar;
  const d = liste.find((x) => x.eposta === 'deniz@ornek.edu.tr');
  assert.equal(d.durum, 'bekliyor');
  assert.equal(liste[0].id, d.id, 'onay bekleyenler listenin başında');
  assert.equal((await o.istek('POST', '/api/yonetim/islem', { id: d.id, islem: 'onayla' }, { kim: 'yon' })).durum, 200);

  const t1 = await giris('telefon', cihaz(2));
  assert.equal(t1.durum, 200);
  assert.equal(t1.veri.kullanici.tur, 'telefon');
  assert.equal(t1.veri.ilk_giris, true);
  assert.equal(t1.veri.baska_cihaz, false);
  assert.match(t1.cerez, /__Host-sd=[0-9a-f]{64}; Path=\/; HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await giris('telefon', cihaz(2))).veri.baska_cihaz, false, 'aynı telefon: uyarı yok');
  const t2 = await giris('telefon', cihaz(3));
  assert.equal(t2.durum, 200, 'başka cihazdan giriş engellenmez');
  assert.equal(t2.veri.baska_cihaz, true, 'başka telefon: uyarı');
  assert.equal(t2.veri.ilk_giris, false);
  const b = await giris('bilgisayar', cihaz(3));
  assert.equal(b.veri.ilk_giris, true, 'bilgisayar alt hesabı ayrı');
  assert.equal(b.veri.baska_cihaz, false);
  const benim = await o.istek('GET', '/api/ben', undefined, { kim: 'deniz' });
  assert.deepEqual(benim.veri.kullanici, { id: d.id, ad: 'Deniz Örnek', eposta: 'deniz@ornek.edu.tr', unvan: 'Öğr. Gör.', birim: 'MYO', yonetici: false, tur: 'bilgisayar' });
  assert.equal((await o.istek('GET', '/api/yonetim/kullanicilar', undefined, { kim: 'deniz' })).durum, 403);
});

test('hatalı parola, kilit ve başka siteden gelen istek', async () => {
  const o = await kur();
  for (let i = 0; i < 10; i++) {
    const r = await o.istek('POST', '/api/giris', { eposta: 'yonetici@ornek.edu.tr', anahtar: anahtar('yanlis'), tur: 'telefon', cihaz: cihaz(5) });
    assert.equal(r.durum, 401);
  }
  const kilit = await o.istek('POST', '/api/giris', { eposta: 'yonetici@ornek.edu.tr', anahtar: anahtar('yonetici'), tur: 'telefon', cihaz: cihaz(5) });
  assert.equal(kilit.durum, 429);
  const dis = await o.istek('POST', '/api/kayit', { eposta: 'x@y.co', ad: 'Xxx Yyy', anahtar: anahtar('q') }, { kaynak: 'https://kotu.example' });
  assert.equal(dis.durum, 403);
  assert.equal((await o.istek('GET', '/api/ben')).durum, 401);
  assert.equal((await o.istek('POST', '/api/giris', { eposta: 'yonetici@ornek.edu.tr', anahtar: 'kisa', tur: 'telefon', cihaz: cihaz(5) })).durum, 400);
  assert.equal((await o.istek('POST', '/api/giris', { eposta: 'yonetici@ornek.edu.tr', anahtar: anahtar('yonetici'), tur: 'tablet', cihaz: cihaz(5) })).durum, 400);
});

test('ortak ayarlar: devamsız numaraları sunucuya alınmaz, sürüm artar, logolar', async () => {
  const o = await kur();
  const bos = (await o.istek('GET', '/api/ayar', undefined, { kim: 'yon' })).veri;
  assert.equal(bos.surum, 0);
  assert.equal(bos.veri, null);
  const veri = { pass_mark: 55, tanim: { birim: 'MYO', unvan: 'Öğr. Gör.' },
    courses: { 'BNK101|2026-2027|Güz': { weights: { ara: 40, kisa: 0, final: 60 }, dz: ['202601001'] }, 'X|Y|Z': { dz: ['1'] } } };
  const y = await o.istek('PUT', '/api/ayar', { veri }, { kim: 'yon' });
  assert.equal(y.veri.surum, 1);
  const a = (await o.istek('GET', '/api/ayar', undefined, { kim: 'yon' })).veri;
  assert.deepEqual(a.veri, { pass_mark: 55, tanim: { birim: 'MYO', unvan: 'Öğr. Gör.' }, courses: { 'BNK101|2026-2027|Güz': { weights: { ara: 40, kisa: 0, final: 60 } } } });
  assert.ok(!JSON.stringify(a.veri).includes('202601001'));
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3, 0xff, 0xd9]);
  const l = await o.istek('PUT', '/api/ayar/logo?taraf=sol', jpg, { kim: 'yon' });
  assert.equal(l.veri.surum, 2);
  const a2 = (await o.istek('GET', '/api/ayar', undefined, { kim: 'yon' })).veri;
  assert.deepEqual(a2.logolar, { sol: 2, sag: 0 });
  assert.deepEqual(Array.from((await o.istek('GET', '/api/ayar/logo?taraf=sol', undefined, { kim: 'yon' })).veri), Array.from(jpg));
  assert.equal((await o.istek('GET', '/api/ayar/logo?taraf=sag', undefined, { kim: 'yon' })).durum, 404);
  assert.equal((await o.istek('PUT', '/api/ayar/logo?taraf=sol', jpg, { kim: 'yon', tur: 'text/html' })).durum, 415);
  assert.equal((await o.istek('DELETE', '/api/ayar/logo?taraf=sol', undefined, { kim: 'yon' })).veri.surum, 3);
  assert.deepEqual((await o.istek('GET', '/api/ayar', undefined, { kim: 'yon' })).veri.logolar, { sol: 0, sag: 0 });
  assert.throws(() => ayarTemizle([1, 2]));
  assert.equal((await o.istek('GET', '/api/ayar')).durum, 401);
});

test('parola sıfırlama kodu, parola değiştirme, hesap kapatma', async () => {
  const o = await kur();
  await o.istek('POST', '/api/kayit', { eposta: 'ece@ornek.edu.tr', ad: 'Ece Kaya', anahtar: anahtar('ece1') });
  const id = (await o.istek('GET', '/api/yonetim/kullanicilar', undefined, { kim: 'yon' })).veri.kullanicilar.find((x) => x.eposta === 'ece@ornek.edu.tr').id;
  await o.istek('POST', '/api/yonetim/islem', { id, islem: 'onayla' }, { kim: 'yon' });
  const kod = (await o.istek('POST', '/api/yonetim/islem', { id, islem: 'sifirlama_kodu' }, { kim: 'yon' })).veri.kod;
  assert.match(kod, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal((await o.istek('POST', '/api/sifirla', { eposta: 'ece@ornek.edu.tr', kod: 'AAAA-AAAA', anahtar: anahtar('ece2') })).durum, 403);
  assert.equal((await o.istek('POST', '/api/sifirla', { eposta: 'ece@ornek.edu.tr', kod: kod.toLowerCase(), anahtar: anahtar('ece2') })).durum, 200);
  assert.equal((await o.istek('POST', '/api/sifirla', { eposta: 'ece@ornek.edu.tr', kod, anahtar: anahtar('ece3') })).durum, 403, 'kod bir kez kullanılır');
  const g = (a) => o.istek('POST', '/api/giris', { eposta: 'ece@ornek.edu.tr', anahtar: anahtar(a), tur: 'telefon', cihaz: cihaz(7) }, { kim: 'ece' });
  assert.equal((await g('ece1')).durum, 401);
  assert.equal((await g('ece2')).durum, 200);
  assert.equal((await o.istek('POST', '/api/parola', { eski: anahtar('yanlis'), yeni: anahtar('ece4') }, { kim: 'ece' })).durum, 403);
  assert.equal((await o.istek('POST', '/api/parola', { eski: anahtar('ece2'), yeni: anahtar('ece4') }, { kim: 'ece' })).durum, 200);
  assert.equal((await o.istek('GET', '/api/ben', undefined, { kim: 'ece' })).durum, 200, 'parolayı değiştiren oturum açık kalır');
  assert.equal((await o.istek('POST', '/api/yonetim/islem', { id, islem: 'kapat' }, { kim: 'yon' })).durum, 200);
  assert.equal((await o.istek('GET', '/api/ben', undefined, { kim: 'ece' })).durum, 401, 'kapatılan hesabın oturumu biter');
  assert.equal((await g('ece4')).durum, 403);
  const yonId = (await o.istek('GET', '/api/ben', undefined, { kim: 'yon' })).veri.kullanici.id;
  assert.equal((await o.istek('POST', '/api/yonetim/islem', { id: yonId, islem: 'kapat' }, { kim: 'yon' })).durum, 400);
  assert.equal((await o.istek('POST', '/api/yonetim/islem', { id: yonId, islem: 'yonetici_al' }, { kim: 'yon' })).durum, 400, 'tek yönetici kalır');
  assert.equal((await o.istek('POST', '/api/yonetim/islem', { id, islem: 'sil' }, { kim: 'yon' })).durum, 200);
  const kayit = (await o.istek('GET', '/api/yonetim/kayit', undefined, { kim: 'yon' })).veri.kayitlar.map((x) => x.islem);
  assert.ok(kayit.includes('onayla') && kayit.includes('kapat') && kayit.includes('parola_sifirlandi'));
  await temizle(o.env);
  assert.equal((await o.istek('POST', '/api/cikis', {}, { kim: 'yon' })).durum, 200);
  assert.equal((await o.istek('GET', '/api/ben', undefined, { kim: 'yon' })).durum, 401);
});

test('tuz: kayıtlı olsun olmasın aynı biçimde döner', async () => {
  const o = await kur();
  const a = (await o.istek('POST', '/api/tuz', { eposta: 'yonetici@ornek.edu.tr' })).veri;
  const b = (await o.istek('POST', '/api/tuz', { eposta: 'kimse@ornek.edu.tr' })).veri;
  assert.match(a.tuz, /^[0-9a-f]{64}$/);
  assert.match(b.tuz, /^[0-9a-f]{64}$/);
  assert.notEqual(a.tuz, b.tuz);
  assert.equal(a.tur_sayisi, 600000);
  assert.equal((await o.istek('POST', '/api/tuz', { eposta: 'gecersiz' })).durum, 400);
});

test('yayın: biber yalnızca ilk kurulumda üretilir, kurulum kodu ilk yönetici için gerekir', async () => {
  const { gizliler } = await import('../yayin.mjs');
  assert.deepEqual(gizliler(null, 0, 'kurulum-kodu-123', () => 'x'), { BIBER: 'x', KURULUM_KODU: 'kurulum-kodu-123' });
  assert.deepEqual(gizliler(['BIBER', 'KURULUM_KODU'], 5, ''), {});
  assert.throws(() => gizliler(['KURULUM_KODU'], 3, ''), /parolalar bozulur/);
  assert.throws(() => gizliler(null, 0, ''), /KURULUM_KODU/);
  assert.throws(() => gizliler(null, 0, 'kisa'), /12 karakter/);
});

test('yayın: veritabanı yoksa AB bölgesinde kurulur, gizli değerler dosyası silinir', async () => {
  const { yayinla } = await import('../yayin.mjs');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yayin-'));
  const eski = process.cwd();
  process.chdir(dir);
  try {
    fs.mkdirSync('public'); fs.writeFileSync('public/index.html', '<script src="giris.js"></script>');
    const yazilan = {}, cagri = [];
    let vt = [];
    const w = (a) => {
      cagri.push(a.join(' '));
      if (a[0] === 'd1' && a[1] === 'list') return JSON.stringify(vt);
      if (a[0] === 'd1' && a[1] === 'create') { vt = [{ name: 'sinav-degerlendirme', uuid: 'u-123' }]; return 'ok'; }
      if (a[0] === 'd1' && a[1] === 'execute') return 'günlük\n' + JSON.stringify([{ results: [{ n: 0 }] }]);
      if (a[0] === 'secret') throw new Error('yok');
      if (a[0] === 'deploy') { yazilan.gizliVar = fs.existsSync('.gizli.json'); return 'https://sinav.akilhocasi.workers.dev'; }
      return '';
    };
    const dosya = { oku: () => '"database_id": "KURULUMDA_YAZILIR"', yaz: (f, v, o) => { yazilan[f] = v; fs.writeFileSync(f, v, o); }, sil: fs.rmSync };
    const cikti = yayinla(w, 'kurulum-kodu-123', dosya);
    assert.match(cikti, /sinav\.akilhocasi\.workers\.dev/);
    assert.ok(cagri.includes('d1 create sinav-degerlendirme --jurisdiction eu'));
    assert.match(yazilan['wrangler.jsonc'], /u-123/);
    assert.equal(yazilan.gizliVar, true);
    assert.equal(fs.existsSync('.gizli.json'), false, 'gizli değerler dosyası yayından sonra silinmeli');
    assert.deepEqual(Object.keys(JSON.parse(yazilan['.gizli.json'])).sort(), ['BIBER', 'KURULUM_KODU']);
  } finally { process.chdir(eski); fs.rmSync(dir, { recursive: true, force: true }); }
});
