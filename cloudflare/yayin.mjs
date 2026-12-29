// Web sürümünü Cloudflare'e kurar ya da günceller (GitHub iş akışı çalıştırır; yerelde de çalışır).
// Gerekenler: CLOUDFLARE_API_TOKEN ve CLOUDFLARE_ACCOUNT_ID ortam değişkenleri, public/ klasöründe derlenmiş site.
// BIBER yalnızca ilk kurulumda üretilir: değişirse bütün parolalar bozulur, bu yüzden kullanıcı varken yenisi üretilmez.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const VT = 'sinav-degerlendirme', AYAR = 'wrangler.jsonc', GIZLI = '.gizli.json';
const jsonBul = (s) => JSON.parse(s.slice(s.search(/[[{]/)));
export const KOD_YOK = 'SINAV_KURULUM_KODU gizli değeri eksik (ilk yönetici hesabı için gerekli). Adımlar: cloudflare/KURULUM.md';

export function gizliler(mevcut, kullanici, kurulumKodu, uret = () => randomBytes(32).toString('hex')) {
  const g = {};
  if (!mevcut?.includes('BIBER')) {
    if (kullanici > 0) throw new Error('BIBER okunamadı ama kayıtlı kullanıcı var; yenisi üretilirse parolalar bozulur. Yayın durduruldu.');
    g.BIBER = uret();
  }
  if (kurulumKodu) g.KURULUM_KODU = kurulumKodu;
  else if (kullanici === 0 && !mevcut?.includes('KURULUM_KODU')) throw new Error(KOD_YOK);
  if (g.KURULUM_KODU && g.KURULUM_KODU.length < 12) throw new Error('Kurulum kodu en az 12 karakter olmalı');
  return g;
}

export function yayinla(w, kurulumKodu, dosya = { oku: readFileSync, yaz: writeFileSync, sil: rmSync }) {
  if (!existsSync('public/index.html')) throw new Error('public/ klasöründe derlenmiş site yok (mobil/build.py --web cloudflare/site)');
  const bul = () => jsonBul(w(['d1', 'list', '--json'])).find((d) => d.name === VT)?.uuid;
  let id = bul();
  if (!id) {
    if (!kurulumKodu) throw new Error(KOD_YOK);                 // ilk kurulumda hiçbir şey oluşturmadan dur
    w(['d1', 'create', VT, '--jurisdiction', 'eu']);          // hesap bilgileri Avrupa Birliği bölgesinde saklanır
    id = bul();
    if (!id) throw new Error('Veritabanı oluşturulamadı');
  }
  dosya.yaz(AYAR, dosya.oku(AYAR, 'utf8').replace('KURULUMDA_YAZILIR', id));
  w(['d1', 'migrations', 'apply', VT, '--remote']);
  const kullanici = jsonBul(w(['d1', 'execute', VT, '--remote', '--json', '--command', 'SELECT COUNT(*) AS n FROM kullanici']))[0].results[0].n;
  let mevcut = null;
  try { mevcut = jsonBul(w(['secret', 'list', '--format', 'json'])).map((x) => x.name); } catch { /* ilk kurulum: program henüz yok */ }
  const g = gizliler(mevcut, kullanici, kurulumKodu), ek = Object.keys(g).length ? ['--secrets-file', GIZLI] : [];
  try {
    if (ek.length) dosya.yaz(GIZLI, JSON.stringify(g), { mode: 0o600 });
    return w(['deploy', ...ek]);
  } finally { dosya.sil(GIZLI, { force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const w = (a) => execFileSync('npx', ['--yes', 'wrangler@4', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, CI: '1' } });
  const kod = (process.env.SINAV_KURULUM_KODU || process.env.KURULUM_KODU || '').trim();
  let cikti;
  try { cikti = yayinla(w, kod); } catch (e) {
    if (e.message !== KOD_YOK) throw e;
    console.log('::notice::' + KOD_YOK);
    if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, 'Sınamalar geçti. ' + KOD_YOK + '\n', { flag: 'a' });
    process.exit(0);
  }
  const adres = /https:\/\/\S+\.workers\.dev/.exec(cikti)?.[0];
  if (!adres) throw new Error('Yayımlandı ama workers.dev adresi bulunamadı; Cloudflare › Workers sayfasından adresi açın');
  console.log('Web sürümü yayında: ' + adres);
  let son = '';
  for (let i = 0; i < 18; i++) {                              // yeni adresin yayılması biraz sürebilir
    try {
      const [s, d] = [await fetch(adres + '/'), await fetch(adres + '/api/ben')];
      son = `sayfa ${s.status}, api ${d.status}`;
      if ((await s.text()).includes('giris.js') && d.status === 401) { son += ' TAMAM'; break; }
    } catch (e) { son = String(e.cause?.code ?? e.message); }
    await new Promise((r) => setTimeout(r, 10_000));
  }
  console.log(`Denetim ${adres}: ${son}`);
  if (!son.endsWith('TAMAM')) process.exitCode = 1;
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `Web sürümü yayında: ${adres}\n`, { flag: 'a' });
}
