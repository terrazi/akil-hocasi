// Sınav Değerlendirme — web sürümünün sunucusu (Cloudflare Workers ücretsiz plan + D1).
//
// Burada yalnızca hesaplar, oturumlar ve iki alt hesabın (telefon, bilgisayar) ortak ayarları durur: cevap kâğıdı
// şablonu, logolar, not kuralları ve tanımlama bilgileri.  Sınavlar, öğrenci listeleri ve kâğıt görüntüleri
// kullanıcının cihazından hiç çıkmaz; ayarlardaki derse özel devamsız öğrenci numaraları da sunucuya alınmaz.
// IP adresi saklanmaz.  Parola tarayıcıda PBKDF2 ile türetilir (ücretsiz planın 10 ms işlemci sınırı); sunucu
// türetilmiş anahtarı da düz tutmaz, yalnızca gizli "biber"le alınmış HMAC özetini saklar.
//
// Gizli değerler (wrangler secret): BIBER (ilk yayında üretilir, değişirse parolalar bozulur), KURULUM_KODU
// (yalnızca ilk yönetici hesabı için).

export const SURUM = '1';
export const TUR_SAYISI = 600_000;                 // tarayıcıdaki PBKDF2 tur sayısı (giris.js ile aynı)
const DK = 60_000, SAAT = 60 * DK, GUN = 24 * SAAT;
const BOSTA = 30 * GUN, EN_UZUN = 120 * GUN;         // oturum: 30 gün kullanılmazsa ya da 120 günde bir kapanır
const CEREZ = '__Host-sd';
const TURLER = ['telefon', 'bilgisayar'];
const TARAFLAR = ['sol', 'sag'];
const EN_BUYUK_AYAR = 96 * 1024, EN_BUYUK_LOGO = 700 * 1024;
const enc = new TextEncoder();

export class Hata extends Error {
  constructor(durum, ileti) { super(ileti); this.durum = durum; }
}

// ------------------------------------------------------------ yardımcılar
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const rastgele = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function hmac(anahtar, veri) {
  const k = await crypto.subtle.importKey('raw', enc.encode(anahtar), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(veri)));
}
function ayni(a, b) {                                  // sabit süreli karşılaştırma (ikisi de onaltılık metin)
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const yanit = (veri, durum = 200, ek = {}) => new Response(JSON.stringify(veri), {
  status: durum, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...ek },
});
function b64(buf) {
  const u = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64Coz(s) {
  const t = atob(s), u = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
  return u;
}
const metin = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

export function epostaDogrula(e) {
  const s = typeof e === 'string' ? e.trim().toLocaleLowerCase('tr-TR') : '';
  if (s.length > 120 || !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(s)) throw new Hata(400, 'Geçerli bir e-posta adresi yazın.');
  return s;
}
const anahtarDogrula = (a) => {
  if (typeof a !== 'string' || !/^[0-9a-f]{64}$/.test(a)) throw new Hata(400, 'Parola bilgisi geçersiz.');
  return a;
};
const parolaOzeti = async (env, anahtar) => hmac(env.BIBER, 'parola:' + anahtarDogrula(anahtar));
/** Tuz e-postadan türetilir: kayıtlı olmayan adres için de aynı biçimde döner, hesabın varlığı anlaşılmaz. */
export const tuz = async (env, eposta) => hmac(env.BIBER, 'tuz:' + epostaDogrula(eposta));

async function govde(istek, sinir = 64 * 1024) {
  const n = Number(istek.headers.get('content-length') || 0);
  if (n > sinir) throw new Hata(413, 'İstek çok büyük.');
  const t = await istek.text();
  if (t.length > sinir) throw new Hata(413, 'İstek çok büyük.');
  try { return t ? JSON.parse(t) : {}; } catch { throw new Hata(400, 'İstek okunamadı.'); }
}

async function kaydet(env, kullaniciId, islem, yapanId = null) {
  await env.DB.prepare('INSERT INTO kayit(zaman,kullanici_id,yapan_id,islem) VALUES(?,?,?,?)')
    .bind(Date.now(), kullaniciId, yapanId, islem).run();
}

/** Deneme sayacı: süre içinde kaçıncı deneme olduğunu döndürür (kilit ve hız sınırı için). */
async function artir(env, anahtar, sure) {
  const s = Date.now();
  const r = await env.DB.prepare(
    `INSERT INTO deneme(anahtar,sayi,bitis) VALUES(?1,1,?2) ON CONFLICT(anahtar) DO UPDATE SET
     sayi=CASE WHEN bitis>?3 THEN sayi+1 ELSE 1 END, bitis=CASE WHEN bitis>?3 THEN bitis ELSE ?2 END RETURNING sayi`)
    .bind(anahtar, s + sure, s).first();
  return r ? r.sayi : 1;
}

// ------------------------------------------------------------ oturum
async function oturumBul(env, istek) {
  const j = new RegExp(`(?:^|;\\s*)${CEREZ}=([0-9a-f]{64})(?:;|$)`).exec(istek.headers.get('cookie') || '')?.[1];
  if (!j) return null;
  const s = Date.now(), ozet = await sha(j);
  const k = await env.DB.prepare(
    `SELECT k.id,k.eposta,k.ad,k.unvan,k.birim,k.rol,k.durum,o.tur,o.ozet,o.son_kullanim
     FROM oturum o JOIN kullanici k ON k.id=o.kullanici_id
     WHERE o.ozet=? AND o.son_kullanim>? AND o.olusturma>? AND k.durum='aktif'`)
    .bind(ozet, s - BOSTA, s - EN_UZUN).first();
  if (k && s - k.son_kullanim > SAAT) {
    await env.DB.batch([
      env.DB.prepare('UPDATE oturum SET son_kullanim=? WHERE ozet=?').bind(s, ozet),
      env.DB.prepare('UPDATE alt_hesap SET son_kullanim=? WHERE kullanici_id=? AND tur=?').bind(s, k.id, k.tur),
    ]);
  }
  return k;
}
const cerez = (jeton) => `${CEREZ}=${jeton}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${EN_UZUN / 1000}`;
const CEREZ_SIL = `${CEREZ}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
const ben = (k, tur) => ({ id: k.id, ad: k.ad, eposta: k.eposta, unvan: k.unvan || '', birim: k.birim || '',
  yonetici: k.rol === 'yonetici', tur });

// ------------------------------------------------------------ kayıt, giriş, parola
async function kayitOl(env, g) {
  if ((await artir(env, 'kayit', SAAT)) > 60) throw new Hata(429, 'Şu anda çok fazla kayıt isteği var; bir saat sonra yeniden deneyin.');
  const eposta = epostaDogrula(g.eposta);
  const ad = metin(g.ad, 80), unvan = metin(g.unvan, 40), birim = metin(g.birim, 120);
  if (ad.length < 3) throw new Hata(400, 'Adınızı ve soyadınızı yazın.');
  const parola = await parolaOzeti(env, g.anahtar);
  let yonetici = false;
  if (g.kurulum_kodu) {                                // ilk yönetici: yalnızca kurulum koduyla ve henüz yönetici yokken
    const dogru = !!env.KURULUM_KODU && ayni(await hmac(env.BIBER, 'k:' + env.KURULUM_KODU), await hmac(env.BIBER, 'k:' + String(g.kurulum_kodu)));
    const var_ = await env.DB.prepare("SELECT 1 AS x FROM kullanici WHERE rol='yonetici' LIMIT 1").first();
    if (!dogru || var_) throw new Hata(403, 'Kurulum kodu geçersiz ya da ilk yönetici zaten oluşturulmuş.');
    yonetici = true;
  } else {
    const bekleyen = await env.DB.prepare("SELECT COUNT(*) AS n FROM kullanici WHERE durum='bekliyor'").first();
    if (bekleyen && bekleyen.n >= 300) throw new Hata(429, 'Onay bekleyen kayıt çok; yöneticinize başvurun.');
  }
  const r = await env.DB.prepare(
    `INSERT INTO kullanici(eposta,ad,unvan,birim,parola,rol,durum,olusturma) VALUES(?,?,?,?,?,?,?,?)
     ON CONFLICT(eposta) DO NOTHING RETURNING id`)
    .bind(eposta, ad, unvan, birim, parola, yonetici ? 'yonetici' : 'kullanici', yonetici ? 'aktif' : 'bekliyor', Date.now()).first();
  if (yonetici && !r) throw new Hata(409, 'Bu e-posta kayıtlı; yönetici için başka bir adres kullanın.');
  if (r) await kaydet(env, r.id, yonetici ? 'ilk_yonetici' : 'kayit');
  // Adres zaten kayıtlıysa da aynı ileti döner (hesabın varlığı anlaşılmasın)
  return { ileti: yonetici ? 'Yönetici hesabı açıldı. Şimdi giriş yapabilirsiniz.' : 'Kaydınız alındı. Yönetici onayladığında giriş yapabilirsiniz.' };
}

async function girisYap(env, g) {
  const eposta = epostaDogrula(g.eposta);
  const tur = TURLER.includes(g.tur) ? g.tur : null;
  if (!tur) throw new Hata(400, 'Telefon ya da bilgisayar hesabını seçin.');
  const cihaz = typeof g.cihaz === 'string' && /^[0-9a-f]{32,64}$/.test(g.cihaz) ? g.cihaz : null;
  if (!cihaz) throw new Hata(400, 'Cihaz bilgisi geçersiz; sayfayı yenileyip yeniden deneyin.');
  anahtarDogrula(g.anahtar);
  const sayac = 'giris:' + eposta;
  if ((await artir(env, sayac, 15 * DK)) > 10) throw new Hata(429, 'Çok fazla hatalı deneme; 15 dakika sonra yeniden deneyin.');
  const ozet = await parolaOzeti(env, g.anahtar);
  const k = await env.DB.prepare('SELECT * FROM kullanici WHERE eposta=?').bind(eposta).first();
  if (!k || !ayni(ozet, k.parola)) {
    if (k) await kaydet(env, k.id, 'hatali_giris');
    throw new Hata(401, 'E-posta ya da parola hatalı.');
  }
  await env.DB.prepare('DELETE FROM deneme WHERE anahtar=?').bind(sayac).run();
  if (k.durum === 'bekliyor') throw new Hata(403, 'Hesabınız yönetici onayı bekliyor.');
  if (k.durum !== 'aktif') throw new Hata(403, 'Hesabınız kapatılmış; yöneticinize başvurun.');
  const s = Date.now(), cihazOzet = await sha('cihaz:' + cihaz);
  const onceki = await env.DB.prepare('SELECT son_cihaz FROM alt_hesap WHERE kullanici_id=? AND tur=?').bind(k.id, tur).first();
  const jeton = rastgele();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO oturum(ozet,kullanici_id,tur,olusturma,son_kullanim) VALUES(?,?,?,?,?)').bind(await sha(jeton), k.id, tur, s, s),
    env.DB.prepare(`INSERT INTO alt_hesap(kullanici_id,tur,son_cihaz,son_kullanim) VALUES(?,?,?,?)
      ON CONFLICT(kullanici_id,tur) DO UPDATE SET son_cihaz=excluded.son_cihaz, son_kullanim=excluded.son_kullanim`).bind(k.id, tur, cihazOzet, s),
    env.DB.prepare('UPDATE kullanici SET son_giris=? WHERE id=?').bind(s, k.id),
  ]);
  await kaydet(env, k.id, 'giris_' + tur);
  return {
    veri: {
      kullanici: ben(k, tur),
      ilk_giris: !onceki,
      // Bu alt hesaba daha önce başka bir cihazdan girildiyse uyarı: sınavlar o cihazda kaldı
      baska_cihaz: !!(onceki && onceki.son_cihaz && onceki.son_cihaz !== cihazOzet),
    },
    cerez: cerez(jeton),
  };
}

async function parolaDegistir(env, k, g) {
  const satir = await env.DB.prepare('SELECT parola FROM kullanici WHERE id=?').bind(k.id).first();
  if ((await artir(env, 'parola:' + k.id, 15 * DK)) > 10) throw new Hata(429, 'Çok fazla deneme; 15 dakika sonra yeniden deneyin.');
  if (!satir || !ayni(await parolaOzeti(env, g.eski), satir.parola)) throw new Hata(403, 'Şu anki parolanız hatalı.');
  await env.DB.batch([
    env.DB.prepare('UPDATE kullanici SET parola=? WHERE id=?').bind(await parolaOzeti(env, g.yeni), k.id),
    env.DB.prepare('DELETE FROM oturum WHERE kullanici_id=? AND ozet<>?').bind(k.id, k.ozet),
  ]);
  await kaydet(env, k.id, 'parola_degisti');
  return { ileti: 'Parolanız değiştirildi. Öteki cihazlarda yeniden giriş yapmanız gerekir.' };
}

async function sifirla(env, g) {
  const eposta = epostaDogrula(g.eposta);
  if ((await artir(env, 'sifirla:' + eposta, SAAT)) > 6) throw new Hata(429, 'Çok fazla deneme; bir saat sonra yeniden deneyin.');
  const kod = String(g.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const k = await env.DB.prepare('SELECT id,sifirlama,sifirlama_bitis FROM kullanici WHERE eposta=?').bind(eposta).first();
  const yeni = await parolaOzeti(env, g.anahtar);
  if (!k || !k.sifirlama || !(k.sifirlama_bitis > Date.now()) || !ayni(await hmac(env.BIBER, 'kod:' + kod), k.sifirlama)) {
    throw new Hata(403, 'Sıfırlama kodu hatalı ya da süresi dolmuş. Yöneticinizden yeni kod isteyin.');
  }
  await env.DB.batch([
    env.DB.prepare('UPDATE kullanici SET parola=?, sifirlama=NULL, sifirlama_bitis=NULL WHERE id=?').bind(yeni, k.id),
    env.DB.prepare('DELETE FROM oturum WHERE kullanici_id=?').bind(k.id),
  ]);
  await kaydet(env, k.id, 'parola_sifirlandi');
  return { ileti: 'Yeni parolanız kaydedildi. Şimdi giriş yapabilirsiniz.' };
}

// ------------------------------------------------------------ ortak ayarlar ve logolar
/** Ayarlardaki derse özel devamsız (DZ) öğrenci numaraları sunucuya alınmaz. */
export function ayarTemizle(veri) {
  if (!veri || typeof veri !== 'object' || Array.isArray(veri)) throw new Hata(400, 'Ayarlar okunamadı.');
  const out = JSON.parse(JSON.stringify(veri));
  if (out.courses && typeof out.courses === 'object') {
    for (const [k, v] of Object.entries(out.courses)) {
      if (!v || typeof v !== 'object') { delete out.courses[k]; continue; }
      delete v.dz;
      if (!Object.keys(v).length) delete out.courses[k];
    }
  }
  return out;
}
async function surumArtir(env, id) {
  const r = await env.DB.prepare(
    `INSERT INTO ayar(kullanici_id,veri,surum,guncelleme) VALUES(?1,'null',1,?2)
     ON CONFLICT(kullanici_id) DO UPDATE SET surum=surum+1, guncelleme=?2 RETURNING surum`).bind(id, Date.now()).first();
  return r.surum;
}
async function ayarOku(env, k) {
  const a = await env.DB.prepare('SELECT veri,surum,guncelleme FROM ayar WHERE kullanici_id=?').bind(k.id).first();
  const logolar = { sol: 0, sag: 0 };
  const { results } = await env.DB.prepare('SELECT taraf,surum FROM logo WHERE kullanici_id=?').bind(k.id).all();
  for (const r of results || []) logolar[r.taraf] = r.surum;
  return { surum: a ? a.surum : 0, guncelleme: a ? a.guncelleme : 0, veri: a ? JSON.parse(a.veri) : null, logolar };
}
async function ayarYaz(env, k, g) {
  const veri = JSON.stringify(ayarTemizle(g.veri));
  if (veri.length > EN_BUYUK_AYAR) throw new Hata(413, 'Ayarlar çok büyük.');
  const r = await env.DB.prepare(
    `INSERT INTO ayar(kullanici_id,veri,surum,guncelleme) VALUES(?1,?2,1,?3)
     ON CONFLICT(kullanici_id) DO UPDATE SET veri=?2, surum=surum+1, guncelleme=?3 RETURNING surum,guncelleme`)
    .bind(k.id, veri, Date.now()).first();
  return { surum: r.surum, guncelleme: r.guncelleme };
}
function tarafDogrula(url) {
  const t = url.searchParams.get('taraf');
  if (!TARAFLAR.includes(t)) throw new Hata(400, 'Logo tarafı geçersiz.');
  return t;
}
async function logoOku(env, k, url) {
  const r = await env.DB.prepare('SELECT veri FROM logo WHERE kullanici_id=? AND taraf=?').bind(k.id, tarafDogrula(url)).first();
  if (!r) throw new Hata(404, 'Logo yok.');
  return new Response(b64Coz(r.veri), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } });
}
async function logoYaz(env, k, url, istek) {
  const taraf = tarafDogrula(url);
  if (!/^image\/(jpeg|png)$/.test(istek.headers.get('content-type') || '')) throw new Hata(415, 'Logo JPG ya da PNG olmalı.');
  if (Number(istek.headers.get('content-length') || 0) > EN_BUYUK_LOGO) throw new Hata(413, 'Logo çok büyük.');
  const buf = await istek.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > EN_BUYUK_LOGO) throw new Hata(413, 'Logo çok büyük.');
  const surum = await surumArtir(env, k.id);
  await env.DB.prepare(`INSERT INTO logo(kullanici_id,taraf,veri,surum) VALUES(?,?,?,?)
    ON CONFLICT(kullanici_id,taraf) DO UPDATE SET veri=excluded.veri, surum=excluded.surum`).bind(k.id, taraf, b64(buf), surum).run();
  return { surum };
}
async function logoSil(env, k, url) {
  const taraf = tarafDogrula(url);
  await env.DB.prepare('DELETE FROM logo WHERE kullanici_id=? AND taraf=?').bind(k.id, taraf).run();
  return { surum: await surumArtir(env, k.id) };
}

// ------------------------------------------------------------ yönetim
async function kullanicilar(env) {
  const { results } = await env.DB.prepare(
    `SELECT k.id,k.eposta,k.ad,k.unvan,k.birim,k.rol,k.durum,k.olusturma,k.son_giris,
       (k.sifirlama_bitis IS NOT NULL AND k.sifirlama_bitis>?1) AS kod_var,
       (SELECT son_kullanim FROM alt_hesap a WHERE a.kullanici_id=k.id AND a.tur='telefon') AS telefon,
       (SELECT son_kullanim FROM alt_hesap a WHERE a.kullanici_id=k.id AND a.tur='bilgisayar') AS bilgisayar
     FROM kullanici k ORDER BY CASE k.durum WHEN 'bekliyor' THEN 0 WHEN 'aktif' THEN 1 ELSE 2 END, k.ad COLLATE NOCASE`)
    .bind(Date.now()).all();
  return { kullanicilar: (results || []).map((r) => ({ ...r, kod_var: !!r.kod_var })) };
}
const KOD_HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function kodUret() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  const s = Array.from(b, (x) => KOD_HARF[x % KOD_HARF.length]).join('');
  return s.slice(0, 4) + '-' + s.slice(4);
}
async function islem(env, yapan, g) {
  const id = Number(g.id), ne = String(g.islem || '');
  const k = Number.isInteger(id) ? await env.DB.prepare('SELECT id,rol,durum FROM kullanici WHERE id=?').bind(id).first() : null;
  if (!k) throw new Hata(404, 'Kullanıcı bulunamadı.');
  const kendisi = k.id === yapan.id;
  const yoneticiSayisi = async () => (await env.DB.prepare("SELECT COUNT(*) AS n FROM kullanici WHERE rol='yonetici' AND durum='aktif'").first()).n;
  const durumYap = (d) => env.DB.prepare('UPDATE kullanici SET durum=? WHERE id=?').bind(d, k.id);
  const oturumSil = () => env.DB.prepare('DELETE FROM oturum WHERE kullanici_id=?').bind(k.id);
  let ek = {};
  if (['reddet', 'kapat', 'sil'].includes(ne) && kendisi) throw new Hata(400, 'Kendi hesabınızda bu işlemi yapamazsınız.');
  switch (ne) {
    case 'onayla':
    case 'ac':
      await durumYap('aktif').run();
      break;
    case 'reddet':
      if (k.durum !== 'bekliyor') throw new Hata(400, 'Yalnızca onay bekleyen kayıt reddedilebilir.');
      await durumYap('reddedildi').run();
      break;
    case 'kapat':
      if (k.rol === 'yonetici' && (await yoneticiSayisi()) <= 1) throw new Hata(400, 'Tek yönetici kapatılamaz.');
      await env.DB.batch([durumYap('kapali'), oturumSil()]);
      break;
    case 'sil':
      if (k.rol === 'yonetici' && (await yoneticiSayisi()) <= 1) throw new Hata(400, 'Tek yönetici silinemez.');
      await env.DB.batch(['oturum', 'alt_hesap', 'ayar', 'logo'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE kullanici_id=?`).bind(k.id))
        .concat([env.DB.prepare('DELETE FROM kullanici WHERE id=?').bind(k.id)]));
      break;
    case 'yonetici_yap':
      if (k.durum !== 'aktif') throw new Hata(400, 'Önce hesabı onaylayın.');
      await env.DB.prepare("UPDATE kullanici SET rol='yonetici' WHERE id=?").bind(k.id).run();
      break;
    case 'yonetici_al':
      if ((await yoneticiSayisi()) <= 1) throw new Hata(400, 'Sistemde en az bir yönetici kalmalı.');
      await env.DB.prepare("UPDATE kullanici SET rol='kullanici' WHERE id=?").bind(k.id).run();
      break;
    case 'sifirlama_kodu': {
      const kod = kodUret();
      await env.DB.prepare('UPDATE kullanici SET sifirlama=?, sifirlama_bitis=? WHERE id=?')
        .bind(await hmac(env.BIBER, 'kod:' + kod.replace('-', '')), Date.now() + GUN, k.id).run();
      ek = { kod };
      break;
    }
    default:
      throw new Hata(400, 'Bilinmeyen işlem.');
  }
  await kaydet(env, ne === 'sil' ? null : k.id, ne + (ne === 'sil' ? ':' + k.id : ''), yapan.id);
  return { tamam: true, ...ek };
}
async function kayitlar(env) {
  const { results } = await env.DB.prepare(
    `SELECT r.zaman,r.islem,k.ad AS kullanici,y.ad AS yapan FROM kayit r
     LEFT JOIN kullanici k ON k.id=r.kullanici_id LEFT JOIN kullanici y ON y.id=r.yapan_id
     WHERE r.islem<>'hatali_giris' ORDER BY r.id DESC LIMIT 200`).all();
  return { kayitlar: results || [] };
}

export async function temizle(env) {
  const s = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM oturum WHERE son_kullanim<? OR olusturma<?').bind(s - BOSTA, s - EN_UZUN),
    env.DB.prepare('DELETE FROM deneme WHERE bitis<?').bind(s),
    env.DB.prepare('DELETE FROM kayit WHERE zaman<?').bind(s - 365 * GUN),
    env.DB.prepare('UPDATE kullanici SET sifirlama=NULL, sifirlama_bitis=NULL WHERE sifirlama_bitis<?').bind(s),
  ]);
}

// ------------------------------------------------------------ yönlendirme
function kaynakDenetle(istek, url) {
  // Değiştiren istekler yalnızca bu sitenin kendi sayfalarından gelebilir (çerez SameSite=Strict de bunu sağlar)
  const o = istek.headers.get('origin'), sf = istek.headers.get('sec-fetch-site');
  if (o !== url.origin || (sf && sf !== 'same-origin')) throw new Hata(403, 'İstek bu siteden gelmedi.');
}

async function yonlendir(istek, env, url) {
  const y = url.pathname, m = istek.method;
  if (!env.BIBER) throw new Hata(503, 'Sunucu henüz kurulmadı.');
  if (m === 'GET' && y === '/api/durum') {
    const var_ = await env.DB.prepare("SELECT 1 AS x FROM kullanici WHERE rol='yonetici' LIMIT 1").first();
    return yanit({ surum: SURUM, tur_sayisi: TUR_SAYISI, kurulum: !var_ });
  }
  if (m === 'POST' && y === '/api/tuz') return yanit({ tuz: await tuz(env, (await govde(istek)).eposta), tur_sayisi: TUR_SAYISI });
  if (m === 'POST' && y === '/api/kayit') return yanit(await kayitOl(env, await govde(istek)));
  if (m === 'POST' && y === '/api/giris') {
    const { veri, cerez: c } = await girisYap(env, await govde(istek));
    return yanit(veri, 200, { 'set-cookie': c });
  }
  if (m === 'POST' && y === '/api/sifirla') return yanit(await sifirla(env, await govde(istek)));
  if (m === 'POST' && y === '/api/cikis') {
    const j = new RegExp(`(?:^|;\\s*)${CEREZ}=([0-9a-f]{64})(?:;|$)`).exec(istek.headers.get('cookie') || '')?.[1];
    if (j) await env.DB.prepare('DELETE FROM oturum WHERE ozet=?').bind(await sha(j)).run();
    return yanit({ tamam: true }, 200, { 'set-cookie': CEREZ_SIL });
  }

  const k = await oturumBul(env, istek);
  if (!k) return yanit({ hata: 'Oturum kapalı; yeniden giriş yapın.' }, 401, { 'set-cookie': CEREZ_SIL });
  if (m === 'GET' && y === '/api/ben') return yanit({ kullanici: ben(k, k.tur) });
  if (m === 'POST' && y === '/api/parola') return yanit(await parolaDegistir(env, k, await govde(istek)));
  if (y === '/api/ayar') {
    if (m === 'GET') return yanit(await ayarOku(env, k));
    if (m === 'PUT') return yanit(await ayarYaz(env, k, await govde(istek, EN_BUYUK_AYAR + 1024)));
  }
  if (y === '/api/ayar/logo') {
    if (m === 'GET') return logoOku(env, k, url);
    if (m === 'PUT') return yanit(await logoYaz(env, k, url, istek));
    if (m === 'DELETE') return yanit(await logoSil(env, k, url));
  }
  if (y.startsWith('/api/yonetim/')) {
    if (k.rol !== 'yonetici') throw new Hata(403, 'Bu sayfa yalnızca yöneticiler içindir.');
    if (m === 'GET' && y === '/api/yonetim/kullanicilar') return yanit(await kullanicilar(env));
    if (m === 'POST' && y === '/api/yonetim/islem') return yanit(await islem(env, k, await govde(istek)));
    if (m === 'GET' && y === '/api/yonetim/kayit') return yanit(await kayitlar(env));
  }
  throw new Hata(404, 'Bulunamadı.');
}

export default {
  async fetch(istek, env) {
    const url = new URL(istek.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(istek) : new Response('Bulunamadı', { status: 404 });
    try {
      if (!['GET', 'HEAD'].includes(istek.method)) kaynakDenetle(istek, url);
      return await yonlendir(istek, env, url);
    } catch (e) {
      if (e instanceof Hata) return yanit({ hata: e.message }, e.durum);
      console.error(e && e.stack || e);
      return yanit({ hata: 'Sunucuda beklenmeyen bir hata oluştu.' }, 500);
    }
  },
  async scheduled(_olay, env) { await temizle(env); },
};
