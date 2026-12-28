// Soru akışı: maskele → motora bırak → yokla. Hata olursa sıradaki motora bir kez yeniden gönderilir.
import { Env, Hata, ayar } from "./ortak.ts";
import { Kullanici } from "./kimlik.ts";
import { maskele } from "./maskele.ts";
import { DINLENME, Motor, cagir, harca, hepsiniYokla, motorGetir, sec } from "./motorlar.ts";

const EN_UZUN_IS = 15 * 60_000;
const YOK = "Şu anda uygun motor yok; lütfen daha sonra deneyin ya da yöneticiye bildirin";

async function dinlendir(env: Env, m: Motor) {
  await env.DB.prepare("UPDATE motor SET dinlenme=? WHERE id=?").bind(Date.now() + DINLENME, m.id).run();
}

async function turlar(env: Env, konusma: number, haric: number) {
  const { results } = await env.DB.prepare(
    "SELECT tur FROM soru WHERE konusma_id=? AND id<>? AND durum='bitti' AND tur IS NOT NULL ORDER BY id DESC LIMIT 4")
    .bind(konusma, haric).all<{ tur: string }>();
  return results.reverse().map((r) => JSON.parse(r.tur));
}

/** İşi motora bırakır; motor kabul etmezse sıradakini dener. Kabul eden motoru oturuma yazar. */
async function birak(env: Env, k: Kullanici, ilk: Motor | null, konusma: number, soruId: number, metin: string, mod: string) {
  const govde = { soru: metin, mod, turlar: await turlar(env, konusma, soruId) };
  let m = ilk;
  for (let i = 0; i < 2 && m; i++) {
    try {
      const y = await cagir(env, m, "/soru", govde, 45_000);
      if (typeof y.is !== "string") throw new Error("iş kimliği yok");
      if (m.id !== k.motor_id)
        await env.DB.prepare("UPDATE oturum SET motor_id=? WHERE ozet=?").bind(m.id, k.oturum).run();
      return { m, is: y.is as string };
    } catch {
      await dinlendir(env, m);
      m = await sec(env, false, m.id);
    }
  }
  return null;
}

export async function soruSor(env: Env, k: Kullanici, g: any) {
  const ham = typeof g.soru === "string" ? g.soru.replace(/\0/g, "").trim() : "";
  if (ham.length < 3 || ham.length > 4000) throw new Hata(400, "Soru 3 ile 4000 karakter arasında olmalı");
  const mod = g.mod === "hizli" ? "hizli" : "derin", metin = maskele(ham).slice(0, 4000), s = Date.now();
  // Yarım kalan eski iş yeni soruyu engellemesin
  await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti='Süre doldu' WHERE kullanici_id=? AND durum='suruyor' AND bas<?")
    .bind(s, k.id, s - EN_UZUN_IS).run();
  const bugun = await env.DB.prepare("SELECT COUNT(*) n FROM soru WHERE kullanici_id=? AND bas>?").bind(k.id, s - 86400_000).first<number>("n");
  if ((bugun ?? 0) >= Number(await ayar(env, "gunluk_soru"))) throw new Hata(429, "Günlük soru sınırına ulaştınız");
  const atanan = await motorGetir(env, k.motor_id);
  const m = atanan?.uygun ? atanan.m : await sec(env, true);
  if (!m) throw new Hata(503, YOK);

  let konusma = 0;
  if (g.konusma) {
    konusma = (await env.DB.prepare("SELECT id FROM konusma WHERE id=? AND kullanici_id=?").bind(Number(g.konusma) || 0, k.id).first<number>("id")) ?? 0;
    if (!konusma) throw new Hata(404, "Konuşma bulunamadı");
  }
  if (await env.DB.prepare("SELECT 1 FROM soru WHERE kullanici_id=? AND durum='suruyor'").bind(k.id).first())
    throw new Hata(409, "Önceki sorunuz hâlâ işleniyor");
  konusma ||= (await env.DB.prepare("INSERT INTO konusma(kullanici_id,baslik,guncelleme) VALUES(?,?,?) RETURNING id")
    .bind(k.id, metin.slice(0, 80), s).first<number>("id"))!;
  let id: number;
  try {
    id = (await env.DB.prepare("INSERT INTO soru(konusma_id,kullanici_id,metin,mod,bas,deneme_bas) VALUES(?,?,?,?,?,?) RETURNING id")
      .bind(konusma, k.id, metin, mod, s, s).first<number>("id"))!;
  } catch { throw new Hata(409, "Önceki sorunuz hâlâ işleniyor"); }
  const b = await birak(env, k, m, konusma, id, metin, mod);
  if (!b) {
    await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti=? WHERE id=?").bind(Date.now(), YOK, id).run();
    throw new Hata(503, YOK);
  }
  await env.DB.batch([
    env.DB.prepare("UPDATE soru SET motor_id=?,motor_is=?,deneme_bas=? WHERE id=?").bind(b.m.id, b.is, Date.now(), id),
    env.DB.prepare("UPDATE konusma SET guncelleme=? WHERE id=?").bind(s, konusma),
  ]);
  return { id, konusma, soru: metin };
}

const gorunum = (r: any) => ({ id: r.id, soru: r.metin, durum: r.durum, zaman: r.bas,
  ...(r.durum === "bitti" ? { cevap: JSON.parse(r.cevap) } : {}), ...(r.durum === "hata" ? { ileti: r.ileti } : {}) });

export async function soruYokla(env: Env, k: Kullanici, id: number, bekle: number) {
  const r = await env.DB.prepare("SELECT * FROM soru WHERE id=? AND kullanici_id=?").bind(id, k.id).first<any>();
  if (!r) throw new Hata(404, "Soru bulunamadı");
  if (r.durum !== "suruyor") return gorunum(r);
  if (!r.motor_is) {
    // İş motora bırakılırken istek yarıda kesildiyse soru sonsuza dek "sürüyor" kalmasın
    if (Date.now() - r.deneme_bas < 3 * 60_000) return gorunum(r);
    const ileti = "Cevap üretilemedi; lütfen yeniden sorun";
    await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti=? WHERE id=? AND durum='suruyor' AND motor_is IS NULL").bind(Date.now(), ileti, id).run();
    return gorunum({ ...r, durum: "hata", ileti });
  }
  const m = (await motorGetir(env, r.motor_id))?.m;
  let y: any;
  try {
    if (!m) throw new Error("motor silinmiş");
    y = await cagir(env, m, `/sonuc?is=${encodeURIComponent(r.motor_is)}&bekle=${bekle}`, undefined, (bekle + 15) * 1000);
  } catch {
    // Tek bir ağ kesintisi işi düşürmez; uzun sürerse aşağıdaki süre denetimi karar verir
    y = { durum: m ? "suruyor" : "hata" };
  }
  const s = Date.now();
  if (y.durum === "suruyor" && s - r.deneme_bas < EN_UZUN_IS) return gorunum(r);

  if (y.durum === "bitti" && y.cevap && typeof y.cevap === "object") {
    // Aynı anda gelen iki yoklamadan yalnız biri yazar; harcama iki kez sayılmaz
    const yazildi = await env.DB.prepare("UPDATE soru SET durum='bitti',bit=?,cevap=?,tur=? WHERE id=? AND durum='suruyor' AND motor_is=?")
      .bind(s, JSON.stringify(y.cevap), JSON.stringify(y.tur ?? null), id, r.motor_is).run();
    if (yazildi.meta.changes && m) {
      await harca(env, m, r.deneme_bas, y.olcum, true);
      if (y.surum && y.surum !== m.surum) await hepsiniYokla(env);        // motor güncellenmiş
    }
    return gorunum({ ...r, durum: "bitti", cevap: JSON.stringify(y.cevap) });
  }

  // Hata: işi bir istek sahiplenir (motor_is boşaltılır), sıradaki motora bir kez gönderilir
  const sahip = await env.DB.prepare("UPDATE soru SET motor_is=NULL WHERE id=? AND durum='suruyor' AND motor_is=?").bind(id, r.motor_is).run();
  if (!sahip.meta.changes) return gorunum(r);
  if (m) { await harca(env, m, r.deneme_bas, null, false); await dinlendir(env, m); }
  if (r.deneme < 2 && y.tur !== "girdi") {
    const b = await birak(env, k, await sec(env, false, r.motor_id), r.konusma_id, id, r.metin, r.mod);
    if (b) {
      await env.DB.prepare("UPDATE soru SET motor_id=?,motor_is=?,deneme=2,deneme_bas=? WHERE id=?").bind(b.m.id, b.is, Date.now(), id).run();
      return gorunum(r);
    }
  }
  const ileti = y.tur === "girdi" ? String(y.ileti) : "Cevap üretilemedi; lütfen yeniden sorun";
  await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti=? WHERE id=?").bind(s, ileti, id).run();
  return gorunum({ ...r, durum: "hata", ileti });
}

export async function konusmaGetir(env: Env, k: Kullanici, id: number) {
  const c = await env.DB.prepare("SELECT id,baslik FROM konusma WHERE id=? AND kullanici_id=?").bind(id, k.id).first<any>();
  if (!c) throw new Hata(404, "Konuşma bulunamadı");
  const { results } = await env.DB.prepare("SELECT * FROM soru WHERE konusma_id=? ORDER BY id LIMIT 200").bind(id).all<any>();
  return { ...c, sorular: results.map(gorunum) };
}
