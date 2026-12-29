// Kapıyı Cloudflare'e kurar ya da günceller (GitHub iş akışı çalıştırır; yerelde de çalışır).
// BIBER ve SIFRE_ANAHTARI yalnız ilk kurulumda üretilir: değişirse bütün parolalar ve motor anahtarları bozulur.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const AD = "akilhocasi", AYAR = "wrangler.jsonc", GIZLI = ".gizli.json";
const jsonBul = (s) => JSON.parse(s.slice(s.search(/[[{]/)));

export function gizliler(mevcut, kullanici, kurulumKodu, uret = () => randomBytes(32).toString("hex")) {
  const g = {};
  for (const ad of ["BIBER", "SIFRE_ANAHTARI"]) {
    if (mevcut?.includes(ad)) continue;
    if (kullanici > 0) throw new Error(`${ad} okunamadı ama kayıtlı kullanıcı var; yenisi üretilirse parolalar bozulur. Yayın durduruldu.`);
    g[ad] = uret();
  }
  if (kurulumKodu) g.KURULUM_KODU = kurulumKodu;
  else if (kullanici === 0 && !mevcut?.includes("KURULUM_KODU")) throw new Error("KURULUM_KODU gizli değeri eksik (ilk yönetici hesabı için gerekli)");
  if (g.KURULUM_KODU && g.KURULUM_KODU.length < 12) throw new Error("KURULUM_KODU en az 12 karakter olmalı");
  return g;
}

export function yayinla(w, kurulumKodu, dosya = { oku: readFileSync, yaz: writeFileSync, sil: rmSync }) {
  const bul = () => jsonBul(w(["d1", "list", "--json"])).find((d) => d.name === AD)?.uuid;
  let id = bul();
  if (!id) {
    w(["d1", "create", AD, "--jurisdiction", "eu"]);          // veriler AB'de saklanır
    id = bul();
    if (!id) throw new Error("Veritabanı oluşturulamadı");
  }
  dosya.yaz(AYAR, dosya.oku(AYAR, "utf8").replace("KURULUMDA_YAZILIR", id));
  w(["d1", "migrations", "apply", AD, "--remote"]);
  const kullanici = jsonBul(w(["d1", "execute", AD, "--remote", "--json", "--command", "SELECT COUNT(*) AS n FROM kullanici"]))[0].results[0].n;
  let mevcut = null;
  try { mevcut = jsonBul(w(["secret", "list", "--format", "json"])).map((x) => x.name); } catch { /* ilk kurulum: kapı henüz yok */ }
  const g = gizliler(mevcut, kullanici, kurulumKodu), ek = Object.keys(g).length ? ["--secrets-file", GIZLI] : [];
  try {
    if (ek.length) dosya.yaz(GIZLI, JSON.stringify(g), { mode: 0o600 });
    return w(["deploy", ...ek]);
  } finally { dosya.sil(GIZLI, { force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const w = (a) => execFileSync("npx", ["wrangler", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, CI: "1" } });
  const adres = /https:\/\/\S+\.workers\.dev/.exec(yayinla(w, process.env.KURULUM_KODU?.trim()))?.[0];
  if (!adres) throw new Error("Yayımlandı ama workers.dev adresi bulunamadı; Cloudflare › Workers sayfasından adresi açın");
  console.log("Kapı yayında: " + adres);
  const www = /https:\/\/www\.\S+\.workers\.dev/.exec(w(["deploy", "--config", "www.jsonc"]))?.[0];
  if (!www) throw new Error("www adresi yayımlanamadı; asıl adres çalışıyor: " + adres);
  // İki adres de gerçekten açılıyor mu (yeni adresin yayılması biraz sürebilir)
  for (const a of [adres, www]) {
    let son = "";
    for (let i = 0; i < 18; i++) {
      try {
        const [s, d] = [await fetch(a + "/"), await fetch(a + "/api/ben")];
        son = `sayfa ${s.status}, api ${d.status}`;
        if ((await s.text()).includes("uygulama.js") && d.status === 401) { son += " TAMAM"; break; }
      } catch (e) { son = String(e.cause?.code ?? e.message); }
      await new Promise((r) => setTimeout(r, 10_000));
    }
    console.log(`Denetim ${a}: ${son}`);
    if (!son.endsWith("TAMAM")) process.exitCode = 1;
  }
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `Kapı yayında: ${adres}\n`, { flag: "a" });
}
