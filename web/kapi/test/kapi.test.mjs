// Gerçek Workers çalışma ortamında (workerd) uçtan uca sınama; Modal motorları sahte.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { build } from "esbuild";
import { Miniflare, Response as MfResponse } from "miniflare";

const KOK = "https://kapi.test";
let mf, db, motorlar, istekler;
const anahtar = (c) => c.repeat(64);

function motorYaniti(istek) {
  const u = new URL(istek.url), m = motorlar[u.hostname];
  if (!m) return new MfResponse("yok", { status: 502 });
  if (istek.headers.get("modal-key") !== m.k || istek.headers.get("modal-secret") !== m.g) return new MfResponse("", { status: 401 });
  if (u.pathname === "/saglik") return MfResponse.json({ durum: "hazir", surum: m.surum, model: "akilhocasi-4b-20261128", hazirlandi: m.hazirlandi, motor: { bekleme_sn: 90 } });
  if (m.bozuk) return new MfResponse("", { status: 500 });
  if (u.pathname === "/metin") return istek.arrayBuffer().then((b) => b.byteLength > 3 ? MfResponse.json({ metin: "TC 12345678950 dilekçesi" }) : MfResponse.json({ ileti: "Yalnız Word ve PDF" }, { status: 400 }));
  if (u.pathname === "/rehber") { istekler.push(["rehber"]); return MfResponse.json({ sistemler: [{ kimlik: "EBYS", kilavuz: 2, islemler: ["Evrak yazma"] }] }); }
  if (u.pathname === "/yazi/denetle") return istek.json().then((g) => MfResponse.json({ cevap: { ...g.cevap, konu: g.konu, metin: g.metin } }));
  if (u.pathname === "/soru" || u.pathname === "/yazi") return istek.json().then((g) => { istekler.push([u.hostname, g]); return MfResponse.json({ is: "fc-" + istekler.length + "aaaaaa" }); });
  if (m.sonuc) return MfResponse.json(m.sonuc);
  return MfResponse.json({ durum: "bitti", cevap: { durum: "Doğrulandı", motor: u.hostname }, tur: { soru: "ö", ozet: "z" },
    olcum: { sure_sn: 50, soguk: true, acilis_sn: 30 }, surum: m.surum });
}

before(async () => {
  const c = await build({ entryPoints: ["src/index.ts"], bundle: true, format: "esm", write: false, target: "es2022" });
  mf = new Miniflare({ modules: true, script: c.outputFiles[0].text, compatibilityDate: "2026-08-06", d1Databases: ["DB"],
    bindings: { BIBER: "biber", SIFRE_ANAHTARI: "sifre", KURULUM_KODU: "kurulum-kodu" }, outboundService: motorYaniti });
  db = await mf.getD1Database("DB");
  for (const d of readdirSync("goc").sort()) for (const s of readFileSync("goc/" + d, "utf8").replace(/--.*$/gm, "").split(";")) if (s.trim()) await db.prepare(s).run();
});
after(() => mf.dispose());
beforeEach(async () => {
  for (const t of ["kayit", "harcama", "soru", "konusma", "oturum", "kullanici", "motor", "deneme"]) await db.prepare(`DELETE FROM ${t}`).run();
  await db.prepare("DELETE FROM ayar WHERE ad='rehber'").run();
  await db.prepare("UPDATE ayar SET deger=CASE ad WHEN 'dagitim' THEN 'sira' WHEN 'son_motor' THEN '0' WHEN 'gunluk_soru' THEN '40' ELSE deger END").run();
  istekler = [];
  motorlar = Object.fromEntries([1, 2, 3, 4].map((i) => [`h${i}--m.modal.run`, { k: "kimlik-" + i, g: "gizli-" + i, surum: "s1", hazirlandi: "2026-12-28T10:00:00Z" }]));
});

async function api(yol, govde, cerez, ek = {}) {
  const y = await mf.dispatchFetch(KOK + "/api/" + yol, { method: govde === undefined ? "GET" : "POST",
    headers: { "cf-connecting-ip": "1.1.1.1", ...(cerez ? { cookie: cerez } : {}), ...(govde !== undefined ? { origin: KOK, "content-type": "application/json" } : {}), ...ek },
    body: govde === undefined ? undefined : JSON.stringify(govde) });
  return { kod: y.status, v: await y.json(), cerez: (y.headers.get("set-cookie") ?? "").split(";")[0], tamCerez: y.headers.get("set-cookie") };
}
const giris = async (e, a) => (await api("giris", { eposta: e, anahtar: anahtar(a) })).cerez;
async function kur(motorSayisi = 4) {
  assert.equal((await api("kayit", { eposta: "yon@x.tr", ad: "Yönetici Bir", anahtar: anahtar("a"), kurulum_kodu: "kurulum-kodu" })).kod, 200);
  const y = await giris("yon@x.tr", "a");
  for (let i = 1; i <= motorSayisi; i++) {
    const r = await api("yonetim/motorlar", { ad: "Hesap " + i, adres: `https://h${i}--m.modal.run/`, anahtar_kimlik: "kimlik-" + i, anahtar_gizli: "gizli-" + i }, y);
    assert.equal(r.v.saglik, "hazir");
  }
  return y;
}
async function personel(y, e = "p@x.tr") {
  await api("kayit", { eposta: e, ad: "Personel İki", anahtar: anahtar("b") });
  const k = (await api("yonetim/kullanicilar", undefined, y)).v.find((x) => x.eposta === e);
  await api(`yonetim/kullanicilar/${k.id}/onayla`, {}, y);
  return k.id;
}
const motorId = async (c) => { // oturumun atandığı hesabın adı
  const r = await db.prepare("SELECT m.ad FROM oturum o JOIN motor m ON m.id=o.motor_id ORDER BY o.rowid DESC LIMIT 1").first("ad"); return r; };

test("onaysız kullanıcı giremez; onaylanınca girer; dondurulunca oturumu düşer", async () => {
  const y = await kur(1);
  const kayit = await api("kayit", { eposta: "P@x.tr ", ad: "Personel İki", anahtar: anahtar("b") });
  const tekrar = await api("kayit", { eposta: "p@x.tr", ad: "Başka Biri", anahtar: anahtar("c") });
  assert.deepEqual(kayit.v, tekrar.v);                                  // adresin kayıtlı olduğu anlaşılmaz
  assert.equal((await api("giris", { eposta: "p@x.tr", anahtar: anahtar("b") })).kod, 403);
  assert.equal((await api("giris", { eposta: "p@x.tr", anahtar: anahtar("c") })).kod, 401);  // ikinci kayıt parolayı ezmez
  const id = (await api("yonetim/kullanicilar", undefined, y)).v[0].id;
  await api(`yonetim/kullanicilar/${id}/onayla`, {}, y);
  const g = await api("giris", { eposta: "p@x.tr", anahtar: anahtar("b") });
  assert.match(g.tamCerez, /HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await api("ben", undefined, g.cerez)).v.ad, "Personel İki");
  assert.equal((await api("yonetim/kullanicilar", undefined, g.cerez)).kod, 403);
  await api(`yonetim/kullanicilar/${id}/dondur`, {}, y);
  assert.equal((await api("ben", undefined, g.cerez)).kod, 401);
  assert.equal((await api("giris", { eposta: "p@x.tr", anahtar: anahtar("b") })).kod, 403);
});

test("kurulum kodu tek kullanımlık; başka site isteği ve kötü girdi reddedilir", async () => {
  await kur(0);
  assert.equal((await api("kayit", { eposta: "z@x.tr", ad: "Saldırgan", anahtar: anahtar("d"), kurulum_kodu: "kurulum-kodu" })).kod, 403);
  assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("a") }, null, { origin: "https://kotu.test" })).kod, 403);
  assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: "duz-parola" })).kod, 400);
  const v = await api("tuz", { eposta: "yon@x.tr" }), h = await api("tuz", { eposta: "hic@x.tr" });
  assert.equal(v.v.tuz.length, h.v.tuz.length);
});

test("beş hatalı girişten sonra kilitlenir", async () => {
  await kur(0);
  for (let i = 0; i < 5; i++) assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("f") })).kod, 401);
  assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("a") })).kod, 429);
  assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("a") }, null, { "cf-connecting-ip": "2.2.2.2" })).kod, 200);
});

test("oturum boşta kalınca ve en uzun sürede düşer", async () => {
  const y = await kur(0);
  await db.prepare("UPDATE oturum SET son_kullanim=son_kullanim-3700000").run();
  assert.equal((await api("ben", undefined, y)).kod, 401);
  const z = await giris("yon@x.tr", "a");
  assert.equal((await api("ben", undefined, z)).kod, 200);
  await db.prepare("UPDATE oturum SET olusturma=olusturma-43300000").run();
  assert.equal((await api("ben", undefined, z)).kod, 401);
});

test("her giriş sıradaki hesabı alır; kapalı, dolu ve eski sürümlü hesap atlanır", async () => {
  const y = await kur(4); await personel(y);
  await db.prepare("UPDATE ayar SET deger='0' WHERE ad='son_motor'").run();
  const sira = async (n) => { const s = []; for (let i = 0; i < n; i++) { await giris("p@x.tr", "b"); s.push((await motorId()).slice(-1)); } return s.join(""); };
  assert.equal(await sira(5), "12341");
  const m = (await api("yonetim/motorlar", undefined, y)).v.motorlar;
  assert.ok(!JSON.stringify(m).includes("gizli-") && !("anahtar" in m[0]));       // anahtar panele dönmez
  assert.ok(!(await db.prepare("SELECT anahtar FROM motor").first("anahtar")).includes("gizli"));
  await db.prepare("INSERT INTO harcama VALUES(?,?,0,27.5,0)").bind(m[1].id, new Date().toISOString().slice(0, 7)).run();
  await db.prepare("UPDATE motor SET surum='s0', hazirlandi='2026-12-01T00:00:00Z' WHERE id=?").bind(m[2].id).run();
  assert.equal(await sira(3), "414");
  const n = (await api("yonetim/motorlar", undefined, y)).v.motorlar.map((x) => x.neden);
  assert.deepEqual(n, ["", "kota_dolu", "eski_surum", ""]);
  await db.prepare("UPDATE motor SET etkin=0 WHERE id=?").bind(m[0].id).run();
  assert.equal(await sira(2), "44");                                               // tek hesap kalsa da çalışır
});

test("soru maskelenir, cevap ve harcama bir kez yazılır, konuşma bağlamı taşınır, geçmiş kişiye özeldir", async () => {
  const y = await kur(2); await personel(y);
  const c = await giris("p@x.tr", "b");
  const s = await api("soru", { soru: "TC 12345678950, IBAN TR330006100519786457841326 olan memur?" }, c);
  assert.equal(s.kod, 200);
  assert.equal(istekler[0][1].soru, "TC 123******50, IBAN TR33 **** **** **** **** **** 26 olan memur?");
  assert.equal((await api("soru", { soru: "ikinci soru" }, c)).kod, 409);
  const [a, b] = await Promise.all([api("soru/" + s.v.id, undefined, c), api("soru/" + s.v.id, undefined, c)]);
  assert.equal(a.v.durum, "bitti"); assert.equal(b.v.durum, "bitti");
  const h = await db.prepare("SELECT * FROM harcama").all();
  assert.equal(h.results.length, 1); assert.equal(h.results[0].soru, 1);
  assert.ok(Math.abs(h.results[0].saniye - 170) < 2);                              // 30 açılış + 50 işlem + 90 bekleme
  await api("soru", { soru: "devam sorusu", konusma: s.v.konusma }, c);
  assert.equal(istekler[1][1].turlar.length, 1);
  assert.equal((await api("konusma/" + s.v.konusma, undefined, y)).kod, 404);
  assert.equal((await api("soru/" + s.v.id, undefined, y)).kod, 404);
  assert.equal((await api("konusma/" + s.v.konusma, undefined, c)).v.sorular.length, 2);
  await api(`konusma/${s.v.konusma}/sil`, {}, c);
  assert.equal(await db.prepare("SELECT COUNT(*) n FROM soru").first("n"), 0);
});

test("arızalı hesap atlanır; yarıda kalan soru öbür hesaba bir kez gönderilir", async () => {
  const y = await kur(3); await personel(y);
  await db.prepare("UPDATE ayar SET deger='0' WHERE ad='son_motor'").run();
  let c = await giris("p@x.tr", "b");
  motorlar["h1--m.modal.run"].bozuk = true;                                        // bırakırken hata
  let s = await api("soru", { soru: "birinci soru" }, c);
  assert.equal(istekler[0][0], "h2--m.modal.run");
  motorlar["h2--m.modal.run"].sonuc = { durum: "hata", tur: "RuntimeError", ileti: "x" };  // çalışırken hata
  assert.equal((await api("soru/" + s.v.id, undefined, c)).v.durum, "suruyor");
  assert.equal(istekler[1][0], "h3--m.modal.run");
  assert.equal((await api("soru/" + s.v.id, undefined, c)).v.cevap.motor, "h3--m.modal.run");
  assert.equal((await api("soru", { soru: "sonraki soru" }, c)).kod, 200);
  assert.equal(istekler[2][0], "h3--m.modal.run");                                 // oturum çalışan hesaba taşındı
  motorlar["h3--m.modal.run"].sonuc = { durum: "hata", tur: "X" };
  s = (await db.prepare("SELECT id FROM soru WHERE durum='suruyor'").first("id"));
  assert.equal((await api("soru/" + s, undefined, c)).v.durum, "hata");            // uygun hesap kalmadı
  assert.equal((await api("soru", { soru: "üçüncü soru" }, c)).kod, 503);
});

test("tek hesapla da çalışır; motor adresi yalnız modal.run olabilir; parola sıfırlama değişikliği zorlar", async () => {
  const y = await kur(1); const id = await personel(y);
  for (const adres of ["http://h1--m.modal.run", "https://127.0.0.1", "https://modal.run.kotu.test", "https://x@h1--m.modal.run", "https://h1--m.modal.run/a"])
    assert.equal((await api("yonetim/motorlar", { adres, anahtar_kimlik: "kimlik-1", anahtar_gizli: "gizli-1" }, y)).kod, 400, adres);
  await api(`yonetim/kullanicilar/${id}/parola`, { anahtar: anahtar("e") }, y);
  const c = await giris("p@x.tr", "e");
  assert.equal((await api("soru", { soru: "bir soru" }, c)).kod, 403);
  assert.equal((await api("parola", { eski: anahtar("e"), yeni: anahtar("9") }, c)).kod, 200);
  assert.equal((await api("soru", { soru: "bir soru" }, c)).kod, 200);
});

test("eşzamanlı parola denemeleri de sınırı aşamaz; başarılı giriş ortak ağı kilitlemez", async () => {
  await kur(0);
  const k = await Promise.all(Array.from({ length: 12 }, () => api("giris", { eposta: "yon@x.tr", anahtar: anahtar("f") })));
  assert.equal(k.filter((x) => x.kod === 401).length, 5);
  await db.prepare("DELETE FROM deneme").run();
  for (let i = 0; i < 3; i++) await giris("yon@x.tr", "a");
  assert.equal(await db.prepare("SELECT SUM(sayi) n FROM deneme").first("n"), 0);
  const v6 = { "cf-connecting-ip": "2001:db8::1" };
  for (let i = 0; i < 5; i++) await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("f") }, null, { "cf-connecting-ip": "2001:db8::" + i });
  assert.equal((await api("giris", { eposta: "yon@x.tr", anahtar: anahtar("a") }, null, v6)).kod, 429);
});

test("bölük yazılmış TC no maskelenir, telefon bozulmaz; yarıda kesilen iş kapanır; ikinci yönetici atanır", async () => {
  const y = await kur(1); const id = await personel(y);
  let c = await giris("p@x.tr", "b");
  const s = await api("soru", { soru: "TC 100 000 001 46, tel 535 123 45 678" }, c);
  assert.equal(istekler[0][1].soru, "TC 100******46, tel 535 123 45 678");
  await db.prepare("UPDATE soru SET motor_is=NULL, deneme_bas=deneme_bas-200000").run();
  assert.equal((await api("soru/" + s.v.id, undefined, c)).v.durum, "hata");
  await api(`yonetim/kullanicilar/${id}/yonetici`, {}, y);
  assert.equal((await api("yonetim/kullanicilar", undefined, c)).kod, 200);
});

test("resmî yazı: profil saklanır, istek maskelenir, düzenleme yeniden denetlenir, soruya karışmaz", async () => {
  const y = await kur(2); await personel(y);
  const c = await giris("p@x.tr", "b");
  assert.equal((await api("yazi", { tur: "cevap" }, c)).kod, 400);
  await api("profil", { birim: "Tokat MYO", logo: true, "kötü ad": "x", sayi: 5 }, c);
  assert.deepEqual((await api("profil", undefined, c)).v, { birim: "Tokat MYO", logo: true });
  const s = await api("yazi", { tur: "gorus", talimat: "12345678950 TC'li personel hakkında görüş", ekler: ["liste 12345678950"], profil: { birim: "Sahte" } }, c);
  const g = istekler[0][1];
  assert.equal(g.profil.birim, "Tokat MYO"); assert.ok(!JSON.stringify(g).includes("12345678950"));
  assert.equal((await api("soru/" + s.v.id, undefined, c)).v.durum, "bitti");
  const d = await api(`yazi/${s.v.id}/denetle`, { konu: "Görüş", metin: "Yeni metin 12345678950" }, c);
  assert.equal(d.v.cevap.metin, "Yeni metin 123******50");
  assert.equal((await api("konusma/" + s.v.konusma, undefined, c)).v.sorular[0].cevap.konu, "Görüş");
  assert.equal((await api(`yazi/${s.v.id}/denetle`, { metin: "x" }, y)).kod, 404);
  assert.equal((await api("soru", { soru: "yazı konuşmasına soru", konusma: s.v.konusma }, c)).kod, 404);
  assert.equal((await api("konusmalar", undefined, c)).v[0].cesit, "yazi");
});

test("dosya metni, sistem rehberi ve geri bildirim", async () => {
  const y = await kur(1); await personel(y);
  const c = await giris("p@x.tr", "b");
  const dosya = async (b, tur = "application/octet-stream") => { const r = await mf.dispatchFetch(KOK + "/api/metin", { method: "POST", headers: { cookie: c, origin: KOK, "content-type": tur }, body: b }); return [r.status, await r.json()]; };
  assert.deepEqual(await dosya("PKxxxx"), [200, { metin: "TC 123******50 dilekçesi" }]);
  assert.deepEqual(await dosya("MZ"), [400, { hata: "Yalnız Word ve PDF" }]);
  assert.equal((await dosya("PKxxxx", "text/plain"))[0], 415);
  assert.equal((await api("rehber", undefined, c)).v[0].islemler[0], "Evrak yazma"); await api("rehber", undefined, c);
  assert.equal(istekler.filter((x) => x[0] === "rehber").length, 1);                 // önbellekten
  const s = await api("soru", { soru: "bir soru" }, c); await api("soru/" + s.v.id, undefined, c);
  assert.equal((await api("geri", { id: s.v.id, tur: "yanlis", aciklama: "Eksik madde" }, y)).kod, 404);
  assert.equal((await api("geri", { id: s.v.id, tur: "yanlis", aciklama: "Eksik madde" }, c)).kod, 200);
  assert.equal((await api("yonetim/geri", undefined, y)).v[0].aciklama, "Eksik madde");
  assert.equal((await api("konusma/" + s.v.konusma, undefined, c)).v.sorular[0].geri, "yanlis");
});

test("evrak sayısı TC no sanılıp bozulmaz", async () => {
  const y = await kur(1); await personel(y); const c = await giris("p@x.tr", "b");
  const tut = (t) => { const d = [...t].map(Number), a = d[0] + d[2] + d[4] + d[6] + d[8], b = d[1] + d[3] + d[5] + d[7]; return (((a * 7 - b) % 10) + 10) % 10 === d[9] && (a + b + d[9]) % 10 === d[10]; };
  let kurum = 12345678; while (!tut(kurum + "804")) kurum++;                        // kurum kodu + dosya kodu TC sağlamasını tutturuyor
  const sayi = `E-${kurum}-804.02-123456`;
  await api("soru", { soru: `${sayi} sayılı yazı hakkında` }, c);
  assert.ok(istekler[0][1].soru.startsWith(sayi), istekler[0][1].soru);
  await db.prepare("UPDATE soru SET durum='bitti'").run();
  await api("soru", { soru: "TC.123 456 789 50 ve 123-456-789-50. Olan memur" }, c);
  assert.ok(!/456|789/.test(istekler[1][1].soru), istekler[1][1].soru);
});

test("sayfa kapatılsa da cevap ve harcama kaybolmaz", async () => {
  const y = await kur(1); await personel(y); const c = await giris("p@x.tr", "b");
  const a = await api("soru", { soru: "birinci soru" }, c);
  await db.prepare("UPDATE soru SET bas=bas-1000000, deneme_bas=deneme_bas-1000000").run();     // kimse yoklamadı
  assert.equal((await api("soru", { soru: "ikinci soru" }, c)).kod, 200);
  assert.equal((await api("soru/" + a.v.id, undefined, c)).v.durum, "bitti");
  await db.prepare("UPDATE soru SET bas=bas-300000, deneme_bas=deneme_bas-300000 WHERE durum='suruyor'").run();
  await (await mf.getWorker()).scheduled({ cron: "*/15 * * * *" });
  assert.equal(await db.prepare("SELECT COUNT(*) n FROM soru WHERE durum='bitti'").first("n"), 2);
  assert.equal(await db.prepare("SELECT SUM(soru) n FROM harcama").first("n"), 2);
});

test("yönetici onay bekleyen sayısını görür", async () => {
  const y = await kur(0);
  await api("kayit", { eposta: "yeni@x.tr", ad: "Yeni Kişi", anahtar: anahtar("b") });
  assert.equal((await api("ben", undefined, y)).v.bekleyen, 1);
});

test("www adresi asıl kapıya iletir: giriş çalışır, http https'e döner", async () => {
  await kur(0);
  const derle = async (d) => (await build({ entryPoints: [d], bundle: true, format: "esm", write: false, target: "es2022" })).outputFiles[0].text;
  const m2 = new Miniflare({ workers: [
    { name: "www", modules: true, script: await derle("src/www.ts"), compatibilityDate: "2026-08-06", serviceBindings: { KAPI: "asil" } },
    { name: "asil", modules: true, script: await derle("src/index.ts"), compatibilityDate: "2026-08-06", d1Databases: ["DB"], bindings: { BIBER: "biber", SIFRE_ANAHTARI: "sifre" } }] });
  try {
    const W = "https://www.kapi.test", y = await m2.dispatchFetch(W + "/api/tuz", { method: "POST", headers: { origin: W, "content-type": "application/json" }, body: JSON.stringify({ eposta: "a@x.tr" }) });
    assert.equal(y.status, 200); assert.match((await y.json()).tuz, /^[0-9a-f]{64}$/);
    const kotu = await m2.dispatchFetch(W + "/api/tuz", { method: "POST", headers: { origin: "https://kotu.test", "content-type": "application/json" }, body: "{}" });
    assert.equal(kotu.status, 403);
    const h = await m2.dispatchFetch("http://www.kapi.test/a?b=1", { redirect: "manual" });
    assert.equal(h.status, 301); assert.equal(h.headers.get("location"), "https://www.kapi.test/a?b=1");
  } finally { await m2.dispose(); }
});

test("yapay zekâ sırası kişiye özel; bilgisayardaki cevap yalnız kendi geçmişine yazılır", async () => {
  const y = await kur(0); await personel(y); const c = await giris("p@x.tr", "b");
  let z = (await api("zeka", undefined, c)).v;
  assert.deepEqual([z.sira, z.kapali, z.web, z.modal], [["modal", "gemini", "yerel"], [], true, { hazir: false, durum: "hesap eklenmemiş", model: "" }]);
  assert.equal((await api("zeka", { sira: ["yerel", "gemini", "modal"], kapali: ["modal"], web: false }, c)).kod, 200);
  assert.equal((await api("zeka", { sira: ["yerel"], kapali: [] }, c)).kod, 400);
  z = (await api("zeka", undefined, c)).v; assert.deepEqual([z.sira[0], z.kapali, z.web], ["yerel", ["modal"], false]);
  assert.equal((await api("zeka", undefined, y)).v.sira[0], "modal");

  const k = (await api("kaydet", { soru: "TC 12345678950 izin?", mod: "derin", cevap: { durum: "Doğrulandı" }, tur: { soru: "s" } }, c)).v;
  assert.equal(k.durum, "bitti"); assert.ok(!k.soru.includes("12345678950"));
  const k2 = (await api("kaydet", { konusma: k.konusma, soru: "ikinci soru", mod: "derin", cevap: { durum: "Doğrulandı" } }, c)).v;
  assert.equal(k2.konusma, k.konusma);
  const g = (await api("konusma/" + k.konusma, undefined, c)).v; assert.equal(g.sorular.length, 2); assert.deepEqual(g.sorular[0].tur, { soru: "s" });
  assert.equal((await api("kaydet", { yerine: k.id, soru: "çalma denemesi", cevap: {} }, y)).kod, 404);       // başkasının kaydı değişmez
  assert.equal((await api("kaydet", { konusma: k.konusma, soru: "çalma denemesi", cevap: {} }, y)).kod, 404);
  assert.equal((await api("kaydet", { yerine: k.id, soru: "yerine", cevap: { durum: "x" } }, c)).v.cevap.durum, "x");
  assert.equal((await api("kaydet", { soru: "bozuk", cevap: "metin" }, c)).kod, 400);
});

test("kurulum bağlantısı yalnız https olabilir ve kullanıcıya iletilir", async () => {
  const y = await kur(0), a = (u) => api("yonetim/ayarlar", { dagitim: "sira", gunluk_soru: 40, kurulum_adresi: u }, y);
  assert.equal((await a("javascript:alert(1)")).kod, 400); assert.equal((await a("http://x.tr/a")).kod, 400);
  assert.equal((await a("https://drive.google.com/file/d/x/view")).kod, 200);
  assert.match((await api("zeka", undefined, y)).v.kurulum_adresi, /drive/);
  assert.equal((await a("")).kod, 200);
});

test("Modal'daki modelin sürümü kullanıcıya bildirilir", async () => {
  const y = await kur(1); assert.equal((await api("zeka", undefined, y)).v.modal.model, "akilhocasi-4b-20261128");
});

test("sorunun ve cevabın zamanı döner; bilgisayarda geçen süre korunur", async () => {
  const y = await kur(1), a = await api("soru", { soru: "süre sorusu" }, y);
  await db.prepare("UPDATE soru SET bas=bas-60000").run();
  const r = (await api("soru/" + a.v.id, undefined, y)).v; assert.ok(r.bitis - r.zaman >= 60000 && r.bitis - r.zaman < 90000);
  const k = (await api("kaydet", { soru: "yerel soru", mod: "derin", cevap: { durum: "Doğrulandı" }, sure: 1_200_000 }, y)).v; assert.equal(k.bitis - k.zaman, 1_200_000);
  const d = (await api("kaydet", { yerine: k.id, soru: "yerel soru", cevap: { durum: "x" } }, y)).v; assert.equal(d.bitis, k.bitis);      // düzenleme süreyi değiştirmez
});
