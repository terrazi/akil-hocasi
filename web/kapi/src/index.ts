import { Env, Hata, json, kaydet } from "./ortak.ts";
import { CEREZ_SIL, TUR_SAYISI, agAdresi, girisDogrula, kayitOl, oturumAc, oturumBul, parolaOzeti, temizle, tuz } from "./kimlik.ts";
import { hepsiniYokla, sec } from "./motorlar.ts";
import { dosyaMetni, geriBildir, konusmaGetir, rehber, soruSor, soruYokla, yarimKalanlar, yaziDenetle, yaziIste } from "./sorular.ts";
import { cevapKaydet, zekaGetir, zekaYaz } from "./zeka.ts";
import { yonetim } from "./yonetim.ts";

async function api(istek: Request, env: Env, url: URL): Promise<Response> {
  const yontem = istek.method, yol = url.pathname.slice(5).split("/").filter(Boolean), y = `${yontem} ${yol[0]}`;
  let g: any = {};
  const dosya = y === "POST metin";
  if (yontem === "POST") {
    // Başka siteden gönderilen istek kabul edilmez (SameSite=Strict çerezine ek önlem)
    if (istek.headers.get("origin") !== url.origin) throw new Hata(403, "İstek kaynağı geçersiz");
    if (!istek.headers.get("content-type")?.startsWith(dosya ? "application/octet-stream" : "application/json")) throw new Hata(415, "JSON gerekli");
    const ham = dosya ? "" : await istek.text();
    if (ham.length > (yol[0] === "kaydet" ? 800_000 : yol[0] === "yazi" ? 60_000 : 20_000)) throw new Hata(413, "İstek çok büyük");
    try { g = JSON.parse(ham || "{}"); } catch { throw new Hata(400, "JSON geçersiz"); }
    if (!g || typeof g !== "object" || Array.isArray(g)) throw new Hata(400, "JSON geçersiz");
  } else if (yontem !== "GET") throw new Hata(405, "Yöntem desteklenmiyor");
  const ip = agAdresi(istek.headers.get("cf-connecting-ip") ?? "yerel");

  if (y === "GET durum") return json({});              // bilgisayara kurulan sürüm burada kendini tanıtır
  if (y === "POST tuz") return json({ tuz: await tuz(env, g.eposta), tur: TUR_SAYISI });
  if (y === "POST kayit") return json(await kayitOl(env, g, ip));
  if (y === "POST giris") {
    const k = await girisDogrula(env, g, ip);
    const m = await sec(env, true);                    // her girişte sıradaki uygun hesap
    return json({ ad: k.ad, rol: k.rol, parola_degistir: !!k.parola_degistir }, 200, { "set-cookie": await oturumAc(env, k, m?.id ?? null) });
  }

  const k = await oturumBul(env, istek);
  if (!k) throw new Hata(401, "Oturum açmanız gerekiyor");
  if (y === "GET ben") return json({ ad: k.ad, eposta: k.eposta, birim: k.birim, rol: k.rol, parola_degistir: !!k.parola_degistir,
    ...(k.rol === "yonetici" ? { bekleyen: await env.DB.prepare("SELECT COUNT(*) n FROM kullanici WHERE durum='bekliyor'").first<number>("n") } : {}) });
  if (y === "POST cikis") {
    await env.DB.prepare("DELETE FROM oturum WHERE ozet=?").bind(k.oturum).run();
    return json({ tamam: true }, 200, { "set-cookie": CEREZ_SIL });
  }
  if (y === "POST parola") {
    const eski = await env.DB.prepare("SELECT parola FROM kullanici WHERE id=?").bind(k.id).first<string>("parola");
    const yeni = await parolaOzeti(env, g.yeni);
    if (eski !== (await parolaOzeti(env, g.eski))) throw new Hata(403, "Eski parola hatalı");
    if (eski === yeni) throw new Hata(400, "Yeni parola eskisinden farklı olmalı");
    await env.DB.batch([env.DB.prepare("UPDATE kullanici SET parola=?,parola_degistir=0 WHERE id=?").bind(yeni, k.id),
      env.DB.prepare("DELETE FROM oturum WHERE kullanici_id=? AND ozet<>?").bind(k.id, k.oturum)]);
    await kaydet(env, k.id, "parola_degisti");
    return json({ tamam: true });
  }
  if (k.parola_degistir) throw new Hata(403, "Önce geçici parolanızı değiştirin");
  if (y === "POST yazi") return json(yol[2] === "denetle" ? await yaziDenetle(env, k, Number(yol[1]) || 0, g) : await yaziIste(env, k, g));
  if (dosya) return json(await dosyaMetni(env, k, istek));
  if (y === "GET rehber") return json(await rehber(env, k));
  if (y === "POST geri") return json(await geriBildir(env, k, g));
  if (y === "GET profil") return json(JSON.parse((await env.DB.prepare("SELECT yazi_profil FROM kullanici WHERE id=?").bind(k.id).first<string>("yazi_profil")) || "{}"));
  if (y === "POST profil") {
    const p = Object.fromEntries(Object.entries(g).filter(([a, b]) => /^[a-z_]{2,20}$/.test(a) && (typeof b === "string" || typeof b === "boolean")).slice(0, 20)
      .map(([a, b]) => [a, typeof b === "string" ? b.trim().slice(0, 200) : b]));
    await env.DB.prepare("UPDATE kullanici SET yazi_profil=? WHERE id=?").bind(JSON.stringify(p), k.id).run();
    return json({ tamam: true });
  }
  if (y === "GET zeka") return json(await zekaGetir(env, k));
  if (y === "POST zeka") return json(await zekaYaz(env, k, g));
  if (y === "POST kaydet") return json(await cevapKaydet(env, k, g));
  if (y === "POST soru") return json(await soruSor(env, k, g));
  if (y === "GET soru") return json(await soruYokla(env, k, Number(yol[1]) || 0, Math.min(20, Math.max(0, Number(url.searchParams.get("bekle")) || 0))));
  if (y === "GET konusmalar")
    return json((await env.DB.prepare("SELECT id,baslik,guncelleme,cesit FROM konusma WHERE kullanici_id=? ORDER BY guncelleme DESC LIMIT 100").bind(k.id).all()).results);
  if (y === "GET konusma") return json(await konusmaGetir(env, k, Number(yol[1]) || 0));
  if (y === "POST konusma" && yol[2] === "sil") {
    await env.DB.prepare("DELETE FROM konusma WHERE id=? AND kullanici_id=?").bind(Number(yol[1]) || 0, k.id).run();
    return json({ tamam: true });
  }
  if (yol[0] === "yonetim") {
    if (k.rol !== "yonetici") throw new Hata(403, "Bu sayfa yalnız yöneticiler içindir");
    return json(await yonetim(env, k, yontem, yol.slice(1), g));
  }
  throw new Hata(404, "Bulunamadı");
}

export default {
  async fetch(istek, env) {
    const url = new URL(istek.url);
    if (!url.pathname.startsWith("/api/")) return json({ hata: "Bulunamadı" }, 404);
    try {
      if (!env.BIBER || !env.SIFRE_ANAHTARI) throw new Hata(503, "Kapı ayarlanmamış: gizli değerler eksik");
      return await api(istek, env, url);
    } catch (e) {
      if (e instanceof Hata) return json({ hata: e.message }, e.kod);
      console.error(e instanceof Error ? e.stack : e);
      return json({ hata: "Beklenmeyen hata" }, 500);
    }
  },
  async scheduled(olay, env) {
    if (olay.cron === "*/15 * * * *") return yarimKalanlar(env);
    await temizle(env); await hepsiniYokla(env);
  },
} satisfies ExportedHandler<Env>;
