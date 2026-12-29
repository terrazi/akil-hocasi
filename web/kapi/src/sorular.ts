// Soru akışı: maskele → motora bırak → yokla. Hata olursa sıradaki motora bir kez yeniden gönderilir.
import { Env, Hata, ayar } from "./ortak.ts";
import { Kullanici } from "./kimlik.ts";
import { maskele } from "./maskele.ts";
import { zekaAyari } from "./zeka.ts";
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
async function birak(env: Env, k: Kullanici, ilk: Motor | null, konusma: number, soruId: number, metin: string, mod: string, istek: string | null) {
  const govde = istek ? JSON.parse(istek) : { soru: metin, mod, turlar: await turlar(env, konusma, soruId), web: (await zekaAyari(env, k.id)).web };
  let m = ilk;
  for (let i = 0; i < 2 && m; i++) {
    try {
      const y = await cagir(env, m, istek ? "/yazi" : "/soru", govde, 45_000);
      if (typeof y.is !== "string") throw new Error("iş kimliği yok");
      if (m.id !== k.motor_id)
        await env.DB.prepare("UPDATE oturum SET motor_id=? WHERE ozet=?").bind(m.id, k.oturum).run();
      return { m, is: y.is as string };
    } catch (e) {
      if (e instanceof Hata) throw e;                    // motor çalışıyor, istek geçersiz: başka hesaba gönderilmez
      await dinlendir(env, m);
      m = await sec(env, false, m.id);
    }
  }
  return null;
}

export async function soruSor(env: Env, k: Kullanici, g: any) {
  const ham = typeof g.soru === "string" ? g.soru.replace(/\0/g, "").trim() : "";
  if (ham.length < 3 || ham.length > 4000) throw new Hata(400, "Soru 3 ile 4000 karakter arasında olmalı");
  return isAc(env, k, maskele(ham).slice(0, 4000), g.mod === "hizli" ? "hizli" : "derin", g.konusma, null);
}

const maskeleHepsi = (v: any): any => typeof v === "string" ? maskele(v.replace(/\0/g, "")) : Array.isArray(v) ? v.slice(0, 40).map(maskeleHepsi)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).slice(0, 40).map(([a, b]) => [a, maskeleHepsi(b)])) : v;

/** Resmî yazı: soru gibi kuyruğa girer; aynı sınır, yedek hesap ve harcama kuralları geçerlidir. */
export async function yaziIste(env: Env, k: Kullanici, g: any) {
  const kayitli = JSON.parse((await env.DB.prepare("SELECT yazi_profil FROM kullanici WHERE id=?").bind(k.id).first<string>("yazi_profil")) || "{}");
  const istek = maskeleHepsi({ ...g, profil: kayitli });
  if (!String(istek.talimat ?? "").trim() && !String(istek.gelen ?? "").trim()) throw new Hata(400, "Gelen yazıyı ya da ne yazılacağını girin");
  const baslik = "Yazı: " + (String(istek.talimat || istek.gelen).trim().replace(/\s+/g, " ").slice(0, 72));
  return isAc(env, k, baslik, "yazi", null, JSON.stringify(istek));
}

async function isAc(env: Env, k: Kullanici, metin: string, mod: string, istenenKonusma: unknown, istek: string | null) {
  const s = Date.now();
  // Sayfa kapatıldığı için sonucu alınmamış soru: motorda bittiyse cevabı ve harcaması şimdi yazılır
  const acik = await env.DB.prepare("SELECT id FROM soru WHERE kullanici_id=? AND durum='suruyor' AND deneme_bas<?").bind(k.id, Date.now() - 60_000).first<number>("id");
  if (acik) await soruYokla(env, k, acik, 0);
  // Yarım kalan eski iş yeni soruyu engellemesin
  await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti='Süre doldu' WHERE kullanici_id=? AND durum='suruyor' AND bas<?")
    .bind(s, k.id, s - EN_UZUN_IS).run();
  const bugun = await env.DB.prepare("SELECT COUNT(*) n FROM soru WHERE kullanici_id=? AND bas>?").bind(k.id, s - 86400_000).first<number>("n");
  if ((bugun ?? 0) >= Number(await ayar(env, "gunluk_soru"))) throw new Hata(429, "Günlük soru sınırına ulaştınız");
  const atanan = await motorGetir(env, k.motor_id);
  const m = atanan?.uygun ? atanan.m : await sec(env, true);
  if (!m) throw new Hata(503, YOK);

  let konusma = 0;
  if (istenenKonusma) {
    konusma = (await env.DB.prepare("SELECT id FROM konusma WHERE id=? AND kullanici_id=? AND cesit='soru'").bind(Number(istenenKonusma) || 0, k.id).first<number>("id")) ?? 0;
    if (!konusma) throw new Hata(404, "Konuşma bulunamadı");
  }
  if (await env.DB.prepare("SELECT 1 FROM soru WHERE kullanici_id=? AND durum='suruyor'").bind(k.id).first())
    throw new Hata(409, "Önceki sorunuz hâlâ işleniyor");
  konusma ||= (await env.DB.prepare("INSERT INTO konusma(kullanici_id,baslik,guncelleme,cesit) VALUES(?,?,?,?) RETURNING id")
    .bind(k.id, metin.slice(0, 80), s, istek ? "yazi" : "soru").first<number>("id"))!;
  let id: number;
  try {
    id = (await env.DB.prepare("INSERT INTO soru(konusma_id,kullanici_id,metin,mod,bas,deneme_bas,istek) VALUES(?,?,?,?,?,?,?) RETURNING id")
      .bind(konusma, k.id, metin, mod, s, s, istek).first<number>("id"))!;
  } catch { throw new Hata(409, "Önceki sorunuz hâlâ işleniyor"); }
  let b;
  try { b = await birak(env, k, m, konusma, id, metin, mod, istek); }
  catch (e) {
    await env.DB.prepare("UPDATE soru SET durum='hata',bit=?,ileti=? WHERE id=?").bind(Date.now(), e instanceof Hata ? e.message : YOK, id).run();
    throw e;
  }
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

export const gorunum = (r: any) => ({ id: r.id, soru: r.metin, durum: r.durum, zaman: r.bas, bitis: r.bit ?? null, mod: r.mod, ...(r.geri ? { geri: r.geri } : {}),
  ...(r.durum === "bitti" ? { cevap: JSON.parse(r.cevap), tur: JSON.parse(r.tur || "null") } : {}), ...(r.durum === "hata" ? { ileti: r.ileti } : {}) });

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
    return gorunum({ ...r, durum: "bitti", bit: s, cevap: JSON.stringify(y.cevap) });
  }

  // Hata: işi bir istek sahiplenir (motor_is boşaltılır), sıradaki motora bir kez gönderilir
  const sahip = await env.DB.prepare("UPDATE soru SET motor_is=NULL WHERE id=? AND durum='suruyor' AND motor_is=?").bind(id, r.motor_is).run();
  if (!sahip.meta.changes) return gorunum(r);
  if (m) { await harca(env, m, r.deneme_bas, null, false); await dinlendir(env, m); }
  if (r.deneme < 2 && y.tur !== "girdi") {
    const b = await birak(env, k, await sec(env, false, r.motor_id), r.konusma_id, id, r.metin, r.mod, r.istek).catch(() => null);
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
  const c = await env.DB.prepare("SELECT id,baslik,cesit FROM konusma WHERE id=? AND kullanici_id=?").bind(id, k.id).first<any>();
  if (!c) throw new Hata(404, "Konuşma bulunamadı");
  const { results } = await env.DB.prepare("SELECT s.*, g.tur AS geri FROM soru s LEFT JOIN geri_bildirim g ON g.soru_id=s.id WHERE s.konusma_id=? ORDER BY s.id LIMIT 200").bind(id).all<any>();
  return { ...c, sorular: results.map(gorunum) };
}

/** Zamanlanmış toplama: kimsenin yoklamadığı işlerin cevabını ve harcamasını kaydeder. */
export async function yarimKalanlar(env: Env) {
  const { results } = await env.DB.prepare("SELECT id,kullanici_id FROM soru WHERE durum='suruyor' AND deneme_bas<? ORDER BY id LIMIT 8")
    .bind(Date.now() - 3 * 60_000).all<{ id: number; kullanici_id: number }>();
  for (const r of results)
    try { await soruYokla(env, { id: r.kullanici_id, oturum: "", motor_id: null } as Kullanici, r.id, 0); } catch { /* sonraki turda yeniden denenir */ }
}

/** Dil modeli gerektirmeyen motor işleri: uygun hesaplardan biri yapar, olmazsa sıradaki denenir. */
async function hafifIs(env: Env, k: Kullanici, yol: string, govde?: unknown): Promise<any> {
  const atanan = await motorGetir(env, k.motor_id);
  let m = atanan?.uygun ? atanan.m : await sec(env, false);
  for (let i = 0; i < 2 && m; i++) {
    try { return await cagir(env, m, yol, govde, 60_000); }
    catch (e) { if (e instanceof Hata) throw e; m = await sec(env, false, m.id); }
  }
  throw new Hata(503, YOK);
}

export async function yaziDenetle(env: Env, k: Kullanici, id: number, g: any) {
  const r = await env.DB.prepare("SELECT * FROM soru WHERE id=? AND kullanici_id=? AND mod='yazi' AND durum='bitti'").bind(id, k.id).first<any>();
  if (!r) throw new Hata(404, "Taslak bulunamadı");
  const y = await hafifIs(env, k, "/yazi/denetle", { cevap: JSON.parse(r.cevap), konu: maskele(String(g.konu ?? "")), metin: maskele(String(g.metin ?? "")) });
  const cevap = JSON.stringify(y.cevap);
  await env.DB.prepare("UPDATE soru SET cevap=? WHERE id=?").bind(cevap, id).run();
  return gorunum({ ...r, cevap });
}

export async function dosyaMetni(env: Env, k: Kullanici, istek: Request) {
  if (Number(istek.headers.get("content-length") ?? 0) > 5_000_000) throw new Hata(413, "Dosya en çok 5 MB olabilir");
  const veri = await istek.arrayBuffer();
  if (!veri.byteLength || veri.byteLength > 5_000_000) throw new Hata(413, "Dosya en çok 5 MB olabilir");
  return { metin: maskele(String((await hafifIs(env, k, "/metin", veri)).metin ?? "")) };
}

/** Sistemlerin sık işlemleri: motorun kütüphanesinden gelir, 6 saat önbellekte tutulur. */
export async function rehber(env: Env, k: Kullanici) {
  const eski = JSON.parse((await ayar(env, "rehber")) || '{"zaman":0,"sistemler":[]}');
  if (Date.now() - eski.zaman < 6 * 3600_000) return eski.sistemler;
  try {
    const { sistemler } = await hafifIs(env, k, "/rehber");
    await env.DB.prepare("INSERT INTO ayar VALUES('rehber',?1) ON CONFLICT(ad) DO UPDATE SET deger=?1").bind(JSON.stringify({ zaman: Date.now(), sistemler })).run();
    return sistemler;
  } catch { return eski.sistemler; }
}

export async function geriBildir(env: Env, k: Kullanici, g: any) {
  if (g.tur !== "faydali" && g.tur !== "yanlis") throw new Hata(400, "Geri bildirim geçersiz");
  const r = await env.DB.prepare("SELECT id FROM soru WHERE id=? AND kullanici_id=? AND durum='bitti'").bind(Number(g.id) || 0, k.id).first();
  if (!r) throw new Hata(404, "Cevap bulunamadı");
  await env.DB.prepare("INSERT INTO geri_bildirim VALUES(?1,?2,?3,?4) ON CONFLICT(soru_id) DO UPDATE SET tur=?2,aciklama=?3,zaman=?4")
    .bind(Number(g.id), g.tur, maskele(String(g.aciklama ?? "").trim()).slice(0, 1000), Date.now()).run();
  return { tamam: true };
}
