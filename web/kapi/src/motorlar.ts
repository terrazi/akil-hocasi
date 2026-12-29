// Motor havuzu: ayarı girilmiş hesaplar, girişe göre sıra, dolu/arızalı hesabı atlama, harcama sayacı.
import { Env, Hata, ayar, hex, hexCoz, yazi } from "./ortak.ts";

export interface Motor { id: number; tur: string; ad: string; adres: string; anahtar: string; etkin: number;
  aylik_sinir: number; donem_gunu: number; birim_fiyat: number; bekleme_sn: number; saglik: string; surum: string;
  hazirlandi: string; model: string; son_kontrol: number; dinlenme: number; acik_bitis: number; dolar?: number; soru?: number }

const PAY = 0.9;                       // sınırın %90'ında hesap dolu sayılır (sayaç kendi tahminimizdir)
export const DINLENME = 5 * 60_000;    // hata veren motor bu süre sırada atlanır

// ---- anahtarların şifrelenmesi (AES-GCM; anahtar Worker gizli değerinde)
async function sifreAnahtari(env: Env) {
  const h = await crypto.subtle.digest("SHA-256", yazi(env.SIFRE_ANAHTARI));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function sifrele(env: Env, metin: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return hex(iv) + ":" + hex(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await sifreAnahtari(env), yazi(metin)));
}
async function coz(env: Env, s: string): Promise<string> {
  const [iv, v] = s.split(":");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: hexCoz(iv) }, await sifreAnahtari(env), hexCoz(v)));
}

/** Fatura dönemi: dönem günü 5 ise 4 Ocak hâlâ Aralık dönemidir. */
export function donem(gun: number, zaman = Date.now()): string {
  const t = new Date(zaman);
  if (t.getUTCDate() < gun) t.setUTCDate(0);
  return t.toISOString().slice(0, 7);
}

export async function motorlar(env: Env): Promise<Motor[]> {
  const { results } = await env.DB.prepare("SELECT * FROM motor ORDER BY id").all<Motor>();
  if (!results.length) return results;
  const h = await env.DB.prepare("SELECT * FROM harcama").all<{ motor_id: number; donem: string; dolar: number; soru: number }>();
  for (const m of results) {
    const x = h.results.find((r) => r.motor_id === m.id && r.donem === donem(m.donem_gunu));
    m.dolar = x?.dolar ?? 0; m.soru = x?.soru ?? 0;
  }
  return results;
}

/** Beklenen sürüm: en son hazırlanan motorunki. Eski sürümde kalan hesap, güncellenene dek atlanır. */
export function neden(m: Motor, hepsi: Motor[], simdi = Date.now()): string {
  if (!m.etkin) return "kapali";
  if (m.tur !== "modal") return "tur_hazir_degil";      // gemini: henüz yazılmadı, seçilemez
  if (m.saglik !== "hazir") return m.saglik;
  if ((m.dolar ?? 0) >= m.aylik_sinir * PAY) return "kota_dolu";
  if (m.dinlenme > simdi) return "dinleniyor";
  const yeni = hepsi.filter((x) => x.etkin && x.tur === "modal" && x.saglik === "hazir")
    .sort((a, b) => b.hazirlandi.localeCompare(a.hazirlandi))[0];
  return yeni && yeni.surum !== m.surum ? "eski_surum" : "";
}

/** Sıradaki uygun motor. ilerlet: giriş sırasını ilerletir. haric: az önce başarısız olan motor. */
export async function sec(env: Env, ilerlet: boolean, haric = 0): Promise<Motor | null> {
  const hepsi = await motorlar(env), s = Date.now();
  const uygun = hepsi.filter((m) => m.id !== haric && !neden(m, hepsi, s));
  if (!uygun.length) return null;
  if ((await ayar(env, "dagitim")) === "uyanik") {
    const acik = uygun.find((m) => m.acik_bitis > s);
    if (acik) return acik;
  }
  const son = haric || Number(await ayar(env, "son_motor"));
  const m = uygun.find((x) => x.id > son) ?? uygun[0];
  if (ilerlet) await env.DB.prepare("UPDATE ayar SET deger=? WHERE ad='son_motor'").bind(String(m.id)).run();
  return m;
}

export async function motorGetir(env: Env, id: number | null): Promise<{ m: Motor; uygun: boolean } | null> {
  const hepsi = await motorlar(env), m = hepsi.find((x) => x.id === id);
  return m ? { m, uygun: !neden(m, hepsi) } : null;
}

export async function cagir(env: Env, m: Motor, yol: string, govde?: unknown, sure = 30_000): Promise<any> {
  const [k, g] = (await coz(env, m.anahtar)).split("\n");
  const ham = govde instanceof ArrayBuffer;
  const y = await fetch(m.adres + yol, {
    method: govde === undefined ? "GET" : "POST", redirect: "manual", signal: AbortSignal.timeout(sure),
    headers: { "Modal-Key": k, "Modal-Secret": g, "content-type": ham ? "application/octet-stream" : "application/json" },
    body: govde === undefined ? undefined : ham ? govde : JSON.stringify(govde),
  });
  if (y.status === 400) throw new Hata(400, String((await y.json<any>().catch(() => ({}))).ileti ?? "İstek geçersiz").slice(0, 300));
  if (y.status !== 200) throw new Error("motor " + y.status);
  return y.json();
}

export async function saglikYokla(env: Env, m: Motor): Promise<string> {
  let saglik = "ulasilamiyor", model = "", surum = "", hazirlandi = "", bekleme = m.bekleme_sn;
  try {
    const y = await cagir(env, m, "/saglik", undefined, 45_000);
    saglik = ["hazir", "hazirlanmamis", "surum_uyumsuz"].includes(y.durum) ? y.durum : "ulasilamiyor";
    surum = String(y.surum ?? "").slice(0, 40); model = String(y.model ?? "").slice(0, 80); hazirlandi = String(y.hazirlandi ?? "").slice(0, 40);
    bekleme = Number(y.motor?.bekleme_sn) || bekleme;
  } catch (e) {
    if (/motor 40[13]/.test(String(e))) saglik = "anahtar_hatali";
  }
  await env.DB.prepare("UPDATE motor SET saglik=?,model=CASE WHEN ?2='' THEN model ELSE ?2 END,surum=?,hazirlandi=?,bekleme_sn=?,son_kontrol=?,dinlenme=0 WHERE id=?")
    .bind(saglik, model, surum, hazirlandi, bekleme, Date.now(), m.id).run();
  return saglik;
}
export async function hepsiniYokla(env: Env) {
  const h = (await motorlar(env)).filter((m) => m.etkin && m.tur === "modal");
  await Promise.all(h.map((m) => saglikYokla(env, m)));
}

/** Harcama tahmini: motorun açık kaldığı süre (açılış + işlem + boşta bekleme). Açık pencere üst üste binerse
 *  yalnız eklenen süre yazılır. olcum yoksa (hata) geçen süre yazılır. */
export async function harca(env: Env, m: Motor, isBas: number, olcum: any, basarili: boolean) {
  const s = Date.now(), sn = (x: unknown) => Math.min(1800, Math.max(0, Number(x) || 0)) * 1000;
  const bitis = s + m.bekleme_sn * 1000;
  let bas = olcum ? s - sn(olcum.sure_sn) - sn(olcum.acilis_sn) : isBas;
  if (!olcum?.soguk) bas = Math.min(bas, Math.max(isBas, m.acik_bitis));
  const saniye = Math.max(0, bitis - Math.max(bas, m.acik_bitis)) / 1000;
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO harcama VALUES(?1,?2,?3,?4,?5) ON CONFLICT(motor_id,donem) DO UPDATE SET
      saniye=saniye+?3, dolar=dolar+?4, soru=soru+?5`)
      .bind(m.id, donem(m.donem_gunu), saniye, saniye * m.birim_fiyat, basarili ? 1 : 0),
    env.DB.prepare("UPDATE motor SET acik_bitis=MAX(acik_bitis,?) WHERE id=?").bind(bitis, m.id),
  ]);
}

export function motorGirdisi(g: any, yeni: boolean) {
  const adres = String(g.adres ?? "").trim().replace(/\/+$/, "");
  let u: URL | null = null;
  try { u = new URL(adres); } catch { /* aşağıda */ }
  // Kapı yalnız Modal adreslerine istek atar (iç ağa ya da başka siteye yönlendirilemez)
  if (!u || u.protocol !== "https:" || !u.hostname.endsWith(".modal.run") || u.port || u.username || u.pathname !== "/" || u.search || u.hash)
    throw new Hata(400, "Motor adresi https://….modal.run biçiminde olmalı");
  const sayi = (x: unknown, v: number, a: number, b: number) => {
    const n = x === undefined || x === "" ? v : Number(x);
    if (!(n >= a && n <= b)) throw new Hata(400, "Sayısal ayar sınır dışında");
    return n;
  };
  const kimlik = String(g.anahtar_kimlik ?? "").trim(), gizli = String(g.anahtar_gizli ?? "").trim();
  if (yeni || kimlik || gizli)
    if (!/^[\w-]{6,200}$/.test(kimlik) || !/^[\w-]{6,200}$/.test(gizli)) throw new Hata(400, "Vekil anahtarının kimliği ve gizli değeri gerekli");
  return { ad: String(g.ad ?? "").trim().slice(0, 60) || u.hostname.split("--")[0], adres: u.origin,
    anahtar: kimlik ? kimlik + "\n" + gizli : "", etkin: g.etkin === false ? 0 : 1,
    aylik_sinir: sayi(g.aylik_sinir, 30, 0, 10000), donem_gunu: Math.trunc(sayi(g.donem_gunu, 1, 1, 28)),
    birim_fiyat: sayi(g.birim_fiyat, 0.000194, 0, 1) };
}
