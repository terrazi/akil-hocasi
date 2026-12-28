// Kayıt, giriş, oturum. Parola tarayıcıda PBKDF2 ile türetilir (ücretsiz planın 10 ms işlemci sınırı); sunucu
// türetilmiş anahtarı da düz saklamaz: yalnız biberli HMAC özetini tutar.
import { Env, Hata, hex, hexCoz, kaydet, yazi } from "./ortak.ts";

export const TUR_SAYISI = 600_000;
const DK = 60_000;
const BOSTA = 60 * DK, EN_UZUN = 12 * 60 * DK, KILIT = 15 * DK;
const CEREZ = "__Host-oturum";

export interface Kullanici { id: number; eposta: string; ad: string; birim: string; rol: string; durum: string;
  parola_degistir: number; oturum: string; motor_id: number | null }

async function hmac(anahtar: string, veri: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", yazi(anahtar), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, yazi(veri));
}

export function epostaDogrula(e: unknown): string {
  const s = typeof e === "string" ? e.trim().toLowerCase() : "";
  if (s.length > 120 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s)) throw new Hata(400, "Geçerli bir e-posta yazın");
  return s;
}

/** Tuz e-postadan türetilir: kayıtlı olmayan adres için de aynı biçimde döner, hesabın varlığı anlaşılmaz. */
export const tuz = async (env: Env, eposta: unknown) => hex(await hmac(env.BIBER, "tuz:" + epostaDogrula(eposta)));

export async function parolaOzeti(env: Env, anahtar: unknown): Promise<string> {
  if (typeof anahtar !== "string" || !/^[0-9a-f]{64}$/.test(anahtar)) throw new Hata(400, "Parola bilgisi geçersiz");
  return hex(await hmac(env.BIBER, "parola:" + anahtar));
}

async function ayni(a: string, b: string): Promise<boolean> {
  const x = hexCoz(a), y = hexCoz(b);
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
}

// ---- deneme sayacı (kilit ve hız sınırı)
export async function artir(env: Env, anahtar: string, sure = KILIT): Promise<number> {
  const s = Date.now();
  return (await env.DB.prepare(
    `INSERT INTO deneme VALUES(?1,1,?2) ON CONFLICT(anahtar) DO UPDATE SET
     sayi=CASE WHEN bitis>?3 THEN sayi+1 ELSE 1 END, bitis=CASE WHEN bitis>?3 THEN bitis ELSE ?2 END RETURNING sayi`)
    .bind(anahtar, s + sure, s).first<number>("sayi")) ?? 1;
}

/** IPv6'da bir kişi /64 aralığının tamamını kullanabilir: aralık tek adres sayılır. */
export function agAdresi(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [bas, son] = ip.toLowerCase().split("::"), b = bas ? bas.split(":") : [], n = son ? son.split(":").length : 0;
  while (son !== undefined && b.length < 8 - n) b.push("0");
  return b.slice(0, 4).join(":") + "::/64";
}

export async function kayitOl(env: Env, g: any, ip: string) {
  // Üniversite ağındaki herkes aynı adresten görünür: sınır bir birimin aynı saatte kaydolmasına izin verir
  if ((await artir(env, "kayit:" + ip, 60 * DK)) > 40) throw new Hata(429, "Çok fazla kayıt denemesi; bir saat sonra deneyin");
  const eposta = epostaDogrula(g.eposta);
  const ad = String(g.ad ?? "").trim().slice(0, 80), birim = String(g.birim ?? "").trim().slice(0, 120);
  if (ad.length < 3) throw new Hata(400, "Adınızı ve soyadınızı yazın");
  const parola = await parolaOzeti(env, g.anahtar);
  // İlk yönetici: yalnız kurulum koduyla ve henüz yönetici yokken
  let yonetici = false;
  if (g.kurulum_kodu) {
    const dogru = !!env.KURULUM_KODU && (await ayni(hex(await hmac(env.BIBER, "k:" + env.KURULUM_KODU)),
      hex(await hmac(env.BIBER, "k:" + String(g.kurulum_kodu)))));
    const var_ = await env.DB.prepare("SELECT 1 FROM kullanici WHERE rol='yonetici' LIMIT 1").first();
    if (!dogru || var_) throw new Hata(403, "Kurulum kodu geçersiz");
    yonetici = true;
  }
  const r = await env.DB.prepare(
    "INSERT INTO kullanici(eposta,ad,birim,parola,rol,durum,olusturma) VALUES(?,?,?,?,?,?,?) ON CONFLICT(eposta) DO NOTHING RETURNING id")
    .bind(eposta, ad, birim, parola, yonetici ? "yonetici" : "kullanici", yonetici ? "aktif" : "bekliyor", Date.now())
    .first<number>("id");
  if (yonetici && !r) throw new Hata(409, "Bu e-posta kayıtlı; yönetici için başka bir adres kullanın");
  if (r) await kaydet(env, r, yonetici ? "ilk_yonetici" : "kayit");
  // Adres zaten kayıtlıysa da aynı ileti döner
  return { ileti: yonetici ? "Yönetici hesabı açıldı" : "Kaydınız alındı. Yönetici onayladığında giriş yapabilirsiniz." };
}

export async function girisDogrula(env: Env, g: any, ip: string): Promise<Kullanici> {
  const eposta = epostaDogrula(g.eposta);
  const dar = `giris:${eposta}:${ip}`, genis = `giris:${eposta}`, adres = `giris-ip:${ip}`;
  // Önce sayılır, sonra denetlenir: aynı anda gönderilen istekler sınırı aşamaz. Başarılı giriş sayacı geri alır.
  const [a, b, c] = [await artir(env, dar), await artir(env, genis), await artir(env, adres)];
  if (a > 5 || b > 20 || c > 100) throw new Hata(429, "Çok fazla hatalı deneme; 15 dakika sonra yeniden deneyin");
  const ozet = await parolaOzeti(env, g.anahtar);
  const k = await env.DB.prepare("SELECT * FROM kullanici WHERE eposta=?").bind(eposta).first<any>();
  if (!(await ayni(ozet, k?.parola ?? "00".repeat(32))) || !k) {
    await kaydet(env, k?.id ?? null, "hatali_giris");
    throw new Hata(401, "E-posta ya da parola hatalı");
  }
  await env.DB.batch([env.DB.prepare("DELETE FROM deneme WHERE anahtar IN (?,?)").bind(dar, genis),
    env.DB.prepare("UPDATE deneme SET sayi=MAX(0,sayi-1) WHERE anahtar=?").bind(adres)]);
  if (k.durum === "bekliyor") throw new Hata(403, "Hesabınız yönetici onayı bekliyor");
  if (k.durum !== "aktif") throw new Hata(403, "Hesabınız dondurulmuş; yöneticiye başvurun");
  return k;
}

export async function oturumAc(env: Env, k: Kullanici, motor: number | null): Promise<string> {
  const jeton = hex(crypto.getRandomValues(new Uint8Array(32))), s = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO oturum VALUES(?,?,?,?,?)").bind(await jetonOzeti(jeton), k.id, motor, s, s),
    env.DB.prepare("UPDATE kullanici SET son_giris=? WHERE id=?").bind(s, k.id),
  ]);
  await kaydet(env, k.id, "giris");
  return `${CEREZ}=${jeton}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${EN_UZUN / 1000}`;
}
export const CEREZ_SIL = `${CEREZ}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

const jetonOzeti = async (j: string) => hex(await crypto.subtle.digest("SHA-256", yazi(j)));

export async function oturumBul(env: Env, istek: Request): Promise<Kullanici | null> {
  const j = /(?:^|;\s*)__Host-oturum=([0-9a-f]{64})(?:;|$)/.exec(istek.headers.get("cookie") ?? "")?.[1];
  if (!j) return null;
  const s = Date.now(), ozet = await jetonOzeti(j);
  const k = await env.DB.prepare(
    `SELECT k.id,k.eposta,k.ad,k.birim,k.rol,k.durum,k.parola_degistir,o.ozet AS oturum,o.motor_id,o.son_kullanim
     FROM oturum o JOIN kullanici k ON k.id=o.kullanici_id
     WHERE o.ozet=? AND o.son_kullanim>? AND o.olusturma>? AND k.durum='aktif'`)
    .bind(ozet, s - BOSTA, s - EN_UZUN).first<Kullanici & { son_kullanim: number }>();
  if (k && s - k.son_kullanim > DK)
    await env.DB.prepare("UPDATE oturum SET son_kullanim=? WHERE ozet=?").bind(s, ozet).run();
  return k;
}

export async function temizle(env: Env) {
  const s = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM oturum WHERE son_kullanim<? OR olusturma<?").bind(s - BOSTA, s - EN_UZUN),
    env.DB.prepare("DELETE FROM deneme WHERE bitis<?").bind(s),
    env.DB.prepare("DELETE FROM kayit WHERE zaman<?").bind(s - 365 * 86400_000),
  ]);
}
