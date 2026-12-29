// Yapay zekâ sırası (kişiye özel) ve kullanıcının bilgisayarındaki yapay zekânın verdiği cevabın geçmişe yazılması.
import { Env, Hata, ayar } from "./ortak.ts";
import { Kullanici } from "./kimlik.ts";
import { maskele } from "./maskele.ts";
import { motorlar, neden } from "./motorlar.ts";
import { gorunum } from "./sorular.ts";

const SIRA = ["modal", "gemini", "yerel"];
export async function zekaAyari(env: Env, id: number) {
  const z = JSON.parse((await env.DB.prepare("SELECT zeka FROM kullanici WHERE id=?").bind(id).first<string>("zeka")) || "{}");
  const sira: string[] = (z.sira ?? []).filter((x: string) => SIRA.includes(x));
  return { sira: [...sira, ...SIRA.filter((x) => !sira.includes(x))], kapali: (z.kapali ?? []) as string[], web: z.web !== false,
    gemini_yazi: z.gemini_yazi === true, yerel_yine: z.yerel_yine === true };
}

export async function zekaGetir(env: Env, k: Kullanici) {
  const h = await motorlar(env), acik = h.filter((m) => !neden(m, h)).length;
  return { ...(await zekaAyari(env, k.id)), modal: { hazir: acik > 0, durum: h.length ? `${acik}/${h.length} hesap hazır` : "hesap eklenmemiş",
      model: h.filter((m) => m.etkin && m.saglik === "hazir").sort((a, b) => b.hazirlandi.localeCompare(a.hazirlandi))[0]?.model ?? "" },
    kurulum_adresi: await ayar(env, "kurulum_adresi") };
}

export async function zekaYaz(env: Env, k: Kullanici, g: any) {
  if (!Array.isArray(g.sira) || [...g.sira].sort().join() !== [...SIRA].sort().join() || !Array.isArray(g.kapali)) throw new Hata(400, "Sıra geçersiz");
  await env.DB.prepare("UPDATE kullanici SET zeka=? WHERE id=?").bind(JSON.stringify({ sira: g.sira, kapali: SIRA.filter((x) => g.kapali.includes(x)),
    web: g.web !== false, gemini_yazi: g.gemini_yazi === true, yerel_yine: g.yerel_yine === true }), k.id).run();
  return zekaGetir(env, k);
}

/** Bilgisayardaki yapay zekânın cevabı: kişinin kendi geçmişine yazılır. yerine: aynı sorunun sonuçsuz kalan kaydı. */
export async function cevapKaydet(env: Env, k: Kullanici, g: any) {
  const soru = maskele(String(g.soru ?? "").replace(/\0/g, "").trim()).slice(0, 4000), s = Date.now();
  const bas = s - Math.min(4 * 3600_000, Math.max(0, Math.trunc(Number(g.sure)) || 0));      // sorunun sorulduğu an
  const mod = ["hizli", "yazi"].includes(g.mod) ? g.mod : "derin", cesit = mod === "yazi" ? "yazi" : "soru";
  if (soru.length < 3 || !g.cevap || typeof g.cevap !== "object" || Array.isArray(g.cevap)) throw new Hata(400, "Cevap geçersiz");
  const cevap = JSON.stringify(g.cevap), tur = g.tur && typeof g.tur === "object" ? JSON.stringify(g.tur).slice(0, 20_000) : null;
  if (((await env.DB.prepare("SELECT COUNT(*) n FROM soru WHERE kullanici_id=? AND bas>?").bind(k.id, s - 86400_000).first<number>("n")) ?? 0) >= 500)
    throw new Hata(429, "Günlük kayıt sınırına ulaştınız");
  if (g.yerine) {
    const r = await env.DB.prepare("UPDATE soru SET durum='bitti',bit=CASE WHEN ? THEN ? ELSE COALESCE(bit,bas) END,cevap=?,tur=?,ileti=NULL WHERE id=? AND kullanici_id=? AND durum<>'suruyor' RETURNING *")
      .bind(g.sure !== undefined ? 1 : 0, s, cevap, tur, Number(g.yerine) || 0, k.id).first<any>();
    if (!r) throw new Hata(404, "Soru bulunamadı");
    return { ...gorunum(r), konusma: r.konusma_id };
  }
  let konusma = 0;
  if (g.konusma) {
    konusma = (await env.DB.prepare("UPDATE konusma SET guncelleme=? WHERE id=? AND kullanici_id=? AND cesit=? RETURNING id").bind(s, Number(g.konusma) || 0, k.id, cesit).first<number>("id")) ?? 0;
    if (!konusma) throw new Hata(404, "Konuşma bulunamadı");
  }
  konusma ||= (await env.DB.prepare("INSERT INTO konusma(kullanici_id,baslik,guncelleme,cesit) VALUES(?,?,?,?) RETURNING id").bind(k.id, soru.slice(0, 80), s, cesit).first<number>("id"))!;
  const r = await env.DB.prepare("INSERT INTO soru(konusma_id,kullanici_id,metin,mod,durum,bas,deneme_bas,bit,cevap,tur) VALUES(?,?,?,?,'bitti',?,?,?,?,?) RETURNING *")
    .bind(konusma, k.id, soru, mod, bas, bas, s, cevap, tur).first<any>();
  return { ...gorunum(r), konusma };
}
