import { test } from "node:test";
import assert from "node:assert/strict";
import { gizliler, yayinla } from "../yayin.mjs";

const KOD = "uzun-kurulum-kodu";
function ortam({ db, kullanici, gizli }) {
  const d = { "wrangler.jsonc": '{"id":"KURULUMDA_YAZILIR"}' }, cagri = []; let yazilan = null;
  const w = (a) => {
    cagri.push(a.join(" "));
    if (a[1] === "list" && a[0] === "d1") return "uyarı\n" + JSON.stringify(db ? [{ name: "akilhocasi", uuid: "u-1" }] : []);
    if (a[1] === "create") { db = true; return ""; }
    if (a[1] === "execute") return JSON.stringify([{ results: [{ n: kullanici }] }]);
    if (a[0] === "secret") { if (!gizli) throw new Error("yok"); return JSON.stringify(gizli.map((name) => ({ name }))); }
    if (a[0] === "deploy") { yazilan = d[".gizli.json"] && JSON.parse(d[".gizli.json"]); return "https://akilhocasi.x.workers.dev"; }
    return "";
  };
  const dosya = { oku: (y) => d[y], yaz: (y, v) => { d[y] = v; }, sil: (y) => { delete d[y]; } };
  return { w, dosya, d, cagri, yazilan: () => yazilan };
}

test("ilk kurulum veritabanını ve gizli değerleri oluşturur, dosyada iz bırakmaz", () => {
  const o = ortam({ kullanici: 0 });
  assert.match(yayinla(o.w, KOD, o.dosya), /workers\.dev/);
  assert.deepEqual(Object.keys(o.yazilan()), ["BIBER", "SIFRE_ANAHTARI", "KURULUM_KODU"]);
  assert.match(o.yazilan().BIBER, /^[0-9a-f]{64}$/); assert.notEqual(o.yazilan().BIBER, o.yazilan().SIFRE_ANAHTARI);
  assert.match(o.d["wrangler.jsonc"], /u-1/); assert.ok(!(".gizli.json" in o.d));
});
test("güncelleme mevcut gizli değerlere dokunmaz", () => {
  const o = ortam({ db: true, kullanici: 9, gizli: ["BIBER", "SIFRE_ANAHTARI", "KURULUM_KODU"] });
  yayinla(o.w, "", o.dosya);
  assert.ok(!o.yazilan() && !o.cagri.some((c) => c.includes("create")));
});
test("gizli değerler okunamazsa ve kullanıcı varsa yayın durur; kısa ya da eksik kod reddedilir", () => {
  const o = ortam({ db: true, kullanici: 3 });
  assert.throws(() => yayinla(o.w, KOD, o.dosya), /durduruldu/); assert.ok(!o.cagri.includes("deploy"));
  assert.throws(() => gizliler([], 0, ""), /eksik/); assert.throws(() => gizliler([], 0, "kısa"), /12/);
});
