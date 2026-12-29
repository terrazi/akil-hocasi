// Yerel deneme sunucusu: arayüz + kapı (workerd) + iki sahte motor. Çalıştır: node test/yerel.mjs  → http://localhost:8788
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { build } from "esbuild";
import { Miniflare, Response as R } from "miniflare";

const KAYNAK = [{ kid: "K1", etiket: "Örnek Personel Kanunu, md. 2", metin: "MADDE 2 – (1) Memura isteği üzerine en fazla 6 ay aylıksız izin verilebilir.", url: "https://www.mevzuat.gov.tr/", son_kontrol: "2026-12-20", kaynak_turu: "Mevzuat", baslik: "Aylıksız izin", yururlukte: true }];
const cevap = (soru) => ({ durum: "Doğrulandı", guven: "kesin", soru, netlestirme: ["Memurun hizmet süresi kaç yıl?"], acik_nokta: "", mod: "derin", son_kontrol: "2026-12-20", belgeler: [{ kod: "TOGÜ.FRM.000", ad: "Örnek İzin Formu", url: "https://kalite.gop.edu.tr/" }],
  dusunce: ["1. Olgular ayrıldı.", "2. İlgili madde bulundu."],
  kisa_cevap: [{ metin: "Evet, en fazla 6 ay aylıksız izin verilebilir. <img src=x onerror=\"document.title='XSS'\">", kaynaklar: ["K1"] }],
  uygulama: [{ metin: "Madde süreyi 6 ay ile sınırlar; talep bu sınırın içindedir.", kaynaklar: ["K1"] }],
  adimlar: [{ metin: "Dilekçeyi birim amirine verin.", kaynaklar: ["K1"] }], dikkat: [], somut_yol: [], uyarilar: [],
  degerlendirme: [{ metin: "Tarihleri dilekçede açık yazmak süreci hızlandırır.", kaynaklar: [] }], kaynaklar: KAYNAK, duz_metin: "Soru: " + soru });
// Örnek taslak: motorun gerçek çıktısı (yoksa yazı denemesi atlanır)
const YAZI = existsSync("/tmp/yazi.json") ? JSON.parse(readFileSync("/tmp/yazi.json", "utf8")) : null;
const isler = new Map(); let no = 0;
async function motor(i) {
  const u = new URL(i.url);
  if (u.pathname === "/saglik") return R.json({ durum: "hazir", surum: "s1", hazirlandi: "2026-12-28", motor: { bekleme_sn: 90 } });
  if (u.pathname === "/rehber") return R.json({ sistemler: [{ kimlik: "EBYS", kilavuz: 3, islemler: ["Kurum İçi Gidecek Evrak Yaz", "Olur Evrakı Oluşturma", "Detaylı Evrak Arama"] }, { kimlik: "MYS", kilavuz: 8, islemler: ["Ödeme Emri Belgesi Oluşturma"] }] });
  if (u.pathname === "/yazi/denetle") { const g = await i.json(); return R.json({ cevap: { ...g.cevap, sayfa: { ...g.cevap.sayfa, konu: g.konu, paragraflar: g.metin.split("\n\n") } } }); }
  if (u.pathname === "/metin") return R.json({ metin: "Dosyadan okunan metin" });
  if (u.pathname === "/yazi") { const k = "fc-yerel" + ++no; isler.set(k, ["", Date.now(), YAZI]); return R.json({ is: k }); }
  if (u.pathname === "/soru") { const g = await i.json(), k = "fc-yerel" + ++no; isler.set(k, [g.soru, Date.now()]); return R.json({ is: k }); }
  const [soru, bas, hazir] = isler.get(u.searchParams.get("is"));
  if (Date.now() - bas < 3000) return R.json({ durum: "suruyor" });
  return R.json({ durum: "bitti", cevap: hazir ?? cevap(soru), tur: { soru, ozet: "" }, olcum: { sure_sn: 50, soguk: true, acilis_sn: 30 }, surum: "s1" });
}
const c = await build({ entryPoints: ["src/index.ts"], bundle: true, format: "esm", write: false, target: "es2022" });
const mf = new Miniflare({ modules: true, script: c.outputFiles[0].text, compatibilityDate: "2026-08-06", d1Databases: ["DB"],
  bindings: { BIBER: "yerel", SIFRE_ANAHTARI: "yerel", KURULUM_KODU: "yerel-kod" }, outboundService: motor });
const db = await mf.getD1Database("DB");
for (const d of readdirSync("goc").sort()) for (const s of readFileSync("goc/" + d, "utf8").replace(/--.*$/gm, "").split(";")) if (s.trim()) await db.prepare(s).run();
const BASLIK = Object.fromEntries(readFileSync("public/_headers", "utf8").split("\n").filter((s) => /^\s+\S+:/.test(s)).map((s) => { const i = s.indexOf(":"); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm" };
createServer(async (i, y) => {
  if (i.url.startsWith("/api/")) {
    const p = []; for await (const x of i) p.push(x);
    const r = await mf.dispatchFetch("http://localhost:8788" + i.url, { method: i.method, headers: i.headers, body: i.method === "POST" ? Buffer.concat(p) : undefined });
    y.writeHead(r.status, Object.fromEntries(r.headers)); y.end(Buffer.from(await r.arrayBuffer())); return;
  }
  const yol = normalize(i.url === "/" ? "/index.html" : i.url.split("?")[0]);
  try { const v = readFileSync(join("public", yol)); y.writeHead(200, { ...BASLIK, "content-type": TUR[extname(yol)] ?? "text/plain" }); y.end(v); } catch { y.writeHead(404); y.end(); }
}).listen(8788, () => console.log("hazır"));
