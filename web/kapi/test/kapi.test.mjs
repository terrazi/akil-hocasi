// Gerçek Workers çalışma ortamında (workerd) uçtan uca sınama; Modal motorları sahte.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { Miniflare, Response as MfResponse } from "miniflare";

const KOK = "https://kapi.test";
let mf, db, motorlar, istekler;
const anahtar = (c) => c.repeat(64);

function motorYaniti(istek) {
  const u = new URL(istek.url), m = motorlar[u.hostname];
  if (!m) return new MfResponse("yok", { status: 502 });
  if (istek.headers.get("modal-key") !== m.k || istek.headers.get("modal-secret") !== m.g) return new MfResponse("", { status: 401 });
  if (u.pathname === "/saglik") return MfResponse.json({ durum: "hazir", surum: m.surum, hazirlandi: m.hazirlandi, motor: { bekleme_sn: 90 } });
  if (m.bozuk) return new MfResponse("", { status: 500 });
  if (u.pathname === "/soru") return istek.json().then((g) => { istekler.push([u.hostname, g]); return MfResponse.json({ is: "fc-" + istekler.length + "aaaaaa" }); });
  if (m.sonuc) return MfResponse.json(m.sonuc);
  return MfResponse.json({ durum: "bitti", cevap: { durum: "Doğrulandı", motor: u.hostname }, tur: { soru: "ö", ozet: "z" },
    olcum: { sure_sn: 50, soguk: true, acilis_sn: 30 }, surum: m.surum });
}

before(async () => {
  const c = await build({ entryPoints: ["src/index.ts"], bundle: true, format: "esm", write: false, target: "es2022" });
  mf = new Miniflare({ modules: true, script: c.outputFiles[0].text, compatibilityDate: "2026-08-06", d1Databases: ["DB"],
    bindings: { BIBER: "biber", SIFRE_ANAHTARI: "sifre", KURULUM_KODU: "kurulum-kodu" }, outboundService: motorYaniti });
  db = await mf.getD1Database("DB");
  for (const s of readFileSync("goc/0001_ilk.sql", "utf8").replace(/--.*$/gm, "").split(";")) if (s.trim()) await db.prepare(s).run();
});
after(() => mf.dispose());
beforeEach(async () => {
  for (const t of ["kayit", "harcama", "soru", "konusma", "oturum", "kullanici", "motor", "deneme"]) await db.prepare(`DELETE FROM ${t}`).run();
  await db.prepare("UPDATE ayar SET deger=CASE ad WHEN 'dagitim' THEN 'sira' WHEN 'son_motor' THEN '0' ELSE '40' END").run();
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
