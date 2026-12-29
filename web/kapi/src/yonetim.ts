import { Env, Hata, ayar, kaydet } from "./ortak.ts";
import { Kullanici, parolaOzeti } from "./kimlik.ts";
import { motorGirdisi, motorlar, neden, saglikYokla, sifrele } from "./motorlar.ts";

export async function yonetim(env: Env, k: Kullanici, yontem: string, yol: string[], g: any): Promise<unknown> {
  const [bolum, idMetni, eylem] = yol, id = Number(idMetni) || 0, anahtar = `${yontem} ${bolum}${eylem ? "/" + eylem : ""}`;
  switch (anahtar) {
    case "GET kullanicilar":
      return (await env.DB.prepare("SELECT id,eposta,ad,birim,rol,durum,olusturma,son_giris FROM kullanici ORDER BY durum='bekliyor' DESC, ad LIMIT 1000").all()).results;
    case "POST kullanicilar/onayla": case "POST kullanicilar/dondur": case "POST kullanicilar/sil": case "POST kullanicilar/parola":
    case "POST kullanicilar/yonetici": case "POST kullanicilar/personel": {
      if (id === k.id) throw new Hata(400, "Bu işlemi kendi hesabınızda yapamazsınız");
      const cikar = env.DB.prepare("DELETE FROM oturum WHERE kullanici_id=?").bind(id);
      const is = eylem === "onayla" ? [env.DB.prepare("UPDATE kullanici SET durum='aktif' WHERE id=?").bind(id)]
        : eylem === "dondur" ? [env.DB.prepare("UPDATE kullanici SET durum='donduruldu' WHERE id=?").bind(id), cikar]
        : eylem === "yonetici" ? [env.DB.prepare("UPDATE kullanici SET rol='yonetici' WHERE id=? AND durum='aktif'").bind(id)]
        : eylem === "personel" ? [env.DB.prepare("UPDATE kullanici SET rol='kullanici' WHERE id=?").bind(id)]
        : eylem === "sil" ? [env.DB.prepare("DELETE FROM kullanici WHERE id=?").bind(id)]
        : [env.DB.prepare("UPDATE kullanici SET parola=?,parola_degistir=1 WHERE id=?").bind(await parolaOzeti(env, g.anahtar), id), cikar];
      const r = await env.DB.batch(is);
      if (!r[0].meta.changes) throw new Hata(404, "Kullanıcı bulunamadı ya da aktif değil");
      await kaydet(env, k.id, "kullanici_" + eylem, String(id));
      return { tamam: true };
    }
    case "GET motorlar": {
      const h = await motorlar(env);
      return { dagitim: await ayar(env, "dagitim"), gunluk_soru: Number(await ayar(env, "gunluk_soru")), kurulum_adresi: await ayar(env, "kurulum_adresi"),
        motorlar: h.map(({ anahtar: _, ...m }) => ({ ...m, neden: neden({ ...m, anahtar: "" }, h) })) };
    }
    case "POST motorlar": {
      const m = motorGirdisi(g, !id);
      let no = id;
      if (id) {
        const eski = await env.DB.prepare("SELECT adres FROM motor WHERE id=?").bind(id).first<any>();
        if (!eski) throw new Hata(404, "Motor bulunamadı");
        if (eski.adres !== m.adres && !m.anahtar) throw new Hata(400, "Adres değişince anahtar yeniden girilmeli");
        await env.DB.prepare(`UPDATE motor SET ad=?,adres=?,etkin=?,aylik_sinir=?,donem_gunu=?,birim_fiyat=?,
          anahtar=CASE WHEN ?7='' THEN anahtar ELSE ?7 END WHERE id=?8`)
          .bind(m.ad, m.adres, m.etkin, m.aylik_sinir, m.donem_gunu, m.birim_fiyat, m.anahtar ? await sifrele(env, m.anahtar) : "", id).run();
      } else {
        no = (await env.DB.prepare("INSERT INTO motor(ad,adres,etkin,aylik_sinir,donem_gunu,birim_fiyat,anahtar) VALUES(?,?,?,?,?,?,?) RETURNING id")
          .bind(m.ad, m.adres, m.etkin, m.aylik_sinir, m.donem_gunu, m.birim_fiyat, await sifrele(env, m.anahtar)).first<number>("id"))!;
      }
      await kaydet(env, k.id, "motor_kaydet", String(no));
      return { id: no, saglik: await saglikYokla(env, (await motorlar(env)).find((x) => x.id === no)!) };
    }
    case "POST motorlar/yokla": {
      const m = (await motorlar(env)).find((x) => x.id === id);
      if (!m) throw new Hata(404, "Motor bulunamadı");
      return { saglik: await saglikYokla(env, m) };
    }
    case "POST motorlar/sil":
      await env.DB.prepare("DELETE FROM motor WHERE id=?").bind(id).run();
      await kaydet(env, k.id, "motor_sil", String(id));
      return { tamam: true };
    case "POST ayarlar": {
      if (!["sira", "uyanik"].includes(g.dagitim)) throw new Hata(400, "Dağıtım ayarı geçersiz");
      const n = Math.trunc(Number(g.gunluk_soru));
      if (!(n >= 1 && n <= 1000)) throw new Hata(400, "Günlük soru sınırı 1–1000 olmalı");
      const kurulum = String(g.kurulum_adresi ?? "").trim();
      if (kurulum && !(/^https:\/\/[^\s"'<>]{4,490}$/.test(kurulum) && URL.canParse(kurulum))) throw new Hata(400, "Kurulum dosyası bağlantısı https:// ile başlamalı");
      await env.DB.batch([env.DB.prepare("UPDATE ayar SET deger=? WHERE ad='kurulum_adresi'").bind(kurulum), env.DB.prepare("UPDATE ayar SET deger=? WHERE ad='dagitim'").bind(g.dagitim),
        env.DB.prepare("UPDATE ayar SET deger=? WHERE ad='gunluk_soru'").bind(String(n))]);
      await kaydet(env, k.id, "ayar", `${g.dagitim} ${n}`);
      return { tamam: true };
    }
    case "GET geri":
      return (await env.DB.prepare("SELECT g.tur,g.aciklama,g.zaman,s.metin,k.ad FROM geri_bildirim g JOIN soru s ON s.id=g.soru_id JOIN kullanici k ON k.id=s.kullanici_id WHERE g.tur='yanlis' ORDER BY g.zaman DESC LIMIT 200").all()).results;
    case "GET kayitlar":
      return (await env.DB.prepare("SELECT y.zaman,y.olay,y.ayrinti,k.ad FROM kayit y LEFT JOIN kullanici k ON k.id=y.kullanici_id ORDER BY y.id DESC LIMIT 200").all()).results;
  }
  throw new Hata(404, "Bulunamadı");
}
