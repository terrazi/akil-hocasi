export interface Env { DB: D1Database; BIBER: string; SIFRE_ANAHTARI: string; KURULUM_KODU?: string }

/** Kullanıcıya gösterilebilen hata. */
export class Hata extends Error {
  constructor(public kod: number, ileti: string) { super(ileti); }
}

export const json = (veri: unknown, kod = 200, ek: Record<string, string> = {}) =>
  new Response(JSON.stringify(veri), { status: kod, headers: {
    "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer", "strict-transport-security": "max-age=31536000", "x-frame-options": "DENY", ...ek } });

export const hex = (b: ArrayBuffer | Uint8Array) =>
  [...(b instanceof Uint8Array ? b : new Uint8Array(b))].map((x) => x.toString(16).padStart(2, "0")).join("");
export const hexCoz = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
export const yazi = (s: string) => new TextEncoder().encode(s);

export async function kaydet(env: Env, kullanici: number | null, olay: string, ayrinti = "") {
  await env.DB.prepare("INSERT INTO kayit(zaman,kullanici_id,olay,ayrinti) VALUES(?,?,?,?)")
    .bind(Date.now(), kullanici, olay, ayrinti.slice(0, 200)).run();
}

export async function ayar(env: Env, ad: string): Promise<string> {
  return (await env.DB.prepare("SELECT deger FROM ayar WHERE ad=?").bind(ad).first<string>("deger")) ?? "";
}
