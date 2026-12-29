// Akıl Hocası arayüzü. Kullanıcı ve model metni yalnız metin düğümü olarak basılır (innerHTML hiç kullanılmaz).
const kok = document.getElementById("kok");
let ben = null, konusma = null, nesil = 0, sayfa = "";

function h(etiket, ozellik = {}, ...cocuk) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== "list") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...cocuk.flat(9).filter((c) => c !== null && c !== undefined && c !== false));
  return e;
}

async function api(yol, govde) {
  let y;
  try {
    y = await fetch("/api/" + yol, govde === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
  } catch { throw Object.assign(new Error("Bağlantı kurulamadı; internetinizi denetleyin"), { ag: true }); }
  const v = await y.json().catch(() => ({ hata: "Sunucu yanıtı okunamadı" }));
  if (y.status === 401 && ben) { ben = null; girisEkrani("Oturumunuz kapandı; yeniden giriş yapın", true); }
  if (!y.ok) throw Object.assign(new Error(v.hata || "Beklenmeyen hata"), { kod: y.status });
  return v;
}

/** Parola sunucuya gitmez: tarayıcıda PBKDF2 ile türetilen anahtar gider. */
async function turet(eposta, parola) {
  const { tuz, tur } = await api("tuz", { eposta });
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(parola.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: tur, salt: Uint8Array.from(tuz.match(/../g), (x) => parseInt(x, 16)) }, k, 256);
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------- ortak parçalar
const ileti = (metin, hata) => h("p", { className: "ileti" + (hata ? " hata" : ""), role: hata ? "alert" : "status" }, metin);
const alan = (etiket, ozellik, aciklama) => h("label", {}, etiket, h("input", { required: true, ...ozellik }), aciklama && h("small", {}, aciklama));
const tarih = (z) => z ? new Date(z).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—";

function form(alanlar, dugme, gonder) {
  const yer = h("div"), d = h("button", { className: "birincil", type: "submit" }, dugme);
  return h("form", { onsubmit: async (o) => {
    o.preventDefault();
    if (d.disabled) return;
    d.disabled = true; yer.replaceChildren();
    const v = Object.fromEntries(new FormData(o.target));
    try { const m = await gonder(v, o.target); if (m) yer.replaceChildren(ileti(m)); }
    catch (e) { yer.replaceChildren(ileti(e.message, true)); }
    d.disabled = false;
  } }, yer, alanlar, d);
}

/** Geri alınamaz işlem: ilk basış sorar, ikinci basış yapar. */
function onayliDugme(metin, soru, is) {
  let sure;
  const d = h("button", { type: "button", className: "tehlike", onclick: async () => {
    if (d.textContent !== soru) { d.textContent = soru; sure = setTimeout(() => { d.textContent = metin; }, 4000); return; }
    clearTimeout(sure); d.disabled = true;
    try { await is(); } catch (e) { d.disabled = false; d.textContent = metin; bildir(e.message, true); }
  } }, metin);
  return d;
}
function bildir(metin, hata) {
  const m = document.querySelector("main"); if (!m) return;
  m.querySelector(":scope > .ileti")?.remove();
  const i = ileti(metin, hata); m.prepend(i); i.scrollIntoView({ block: "center" });
}

// ---------------------------------------------------------------- giriş, kayıt, parola
const kapi = (altbaslik, ...ic) => {
  nesil++; sayfa = "";
  kok.replaceChildren(h("div", { className: "kapi" }, h("div", { className: "marka" }, h("img", { src: "/simge.svg", alt: "" }),
    h("div", {}, h("h1", {}, "Akıl Hocası"), h("p", {}, altbaslik))), ...ic));
};
const PAROLA = { type: "password", minLength: 10, maxLength: 200 };

function girisEkrani(metin, hata) {
  kapi("Mevzuata dayanan, kaynağını gösteren cevaplar", h("div", { className: "kutu" }, metin && ileti(metin, hata), form([
    alan("E-posta", { name: "eposta", type: "email", autocomplete: "username" }),
    alan("Parola", { name: "parola", type: "password", autocomplete: "current-password" }),
  ], "Giriş yap", async (v) => {
    await api("giris", { eposta: v.eposta, anahtar: await turet(v.eposta, v.parola) });
    await basla();
  })), h("p", { className: "gecis" }, "Hesabınız yok mu? ", h("button", { onclick: () => kayitEkrani() }, "Kayıt ol")));
}

function kayitEkrani() {
  const kurulum = location.hash === "#kurulum";
  kapi(kurulum ? "İlk yönetici hesabı" : "Yeni hesap", h("div", { className: "kutu" }, form([
    alan("Ad soyad", { name: "ad", minLength: 3, maxLength: 80, autocomplete: "name" }),
    alan("Birim", { name: "birim", maxLength: 120, required: false }),
    alan("E-posta", { name: "eposta", type: "email", autocomplete: "username" }),
    alan("Parola", { name: "parola", ...PAROLA, autocomplete: "new-password" }, "En az 10 karakter. Başka yerde kullanmadığınız bir parola seçin."),
    alan("Parola (yeniden)", { name: "parola2", ...PAROLA, autocomplete: "new-password" }),
    kurulum && alan("Kurulum kodu", { name: "kurulum_kodu", type: "password", autocomplete: "off" }),
    h("label", { className: "sec" }, h("input", { type: "checkbox", required: true }),
      h("span", {}, "Sorularımın ve cevapların hesabımda saklanacağını, soruların yurt dışındaki bulut sunucularında işleneceğini okudum. Sorularıma başkalarının kişisel bilgilerini yazmayacağım.")),
  ], "Kayıt ol", async (v) => {
    if (v.parola !== v.parola2) throw new Error("Parolalar aynı değil");
    const y = await api("kayit", { ad: v.ad, birim: v.birim, eposta: v.eposta, anahtar: await turet(v.eposta, v.parola), ...(v.kurulum_kodu ? { kurulum_kodu: v.kurulum_kodu } : {}) });
    history.replaceState(null, "", "/");
    girisEkrani(y.ileti);
  })), h("p", { className: "gecis" }, h("button", { onclick: () => girisEkrani() }, "Girişe dön")));
}

const parolaFormu = (bitti) => form([
  h("input", { type: "email", name: "eposta", value: ben.eposta, autocomplete: "username", hidden: true }),
  alan("Şimdiki parola", { name: "eski", type: "password", autocomplete: "current-password" }),
  alan("Yeni parola", { name: "yeni", ...PAROLA, autocomplete: "new-password" }, "En az 10 karakter."),
  alan("Yeni parola (yeniden)", { name: "yeni2", ...PAROLA, autocomplete: "new-password" }),
], "Parolayı değiştir", async (v, f) => {
  if (v.yeni !== v.yeni2) throw new Error("Yeni parolalar aynı değil");
  await api("parola", { eski: await turet(ben.eposta, v.eski), yeni: await turet(ben.eposta, v.yeni) });
  f.reset();
  return bitti();
});

async function basla() {
  try { ben = await api("ben"); } catch (e) { return e.kod === 401 ? girisEkrani() : girisEkrani(e.message, true); }
  if (ben.parola_degistir) return kapi("Geçici parolanızı değiştirin", h("div", { className: "kutu" }, parolaFormu(() => { basla(); })));
  danisma();
}

// ---------------------------------------------------------------- çatı (masaüstü programın düzeni)
/** Masaüstü programın simgeleri (akil_hocasi/ui/ikonlar.py). Yalnız aşağıdaki sabit çizimler kullanılır. */
const YOL = {
  danisma: "<path d=\"M4 5h16v10H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>",
  gecmis: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
  yonetim: "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5\"/>",
  kisi: "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/>",
  para: "<rect x=\"3\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/><path d=\"M6 9v.5M18 14.5v.5\"/>",
  yol: "<path d=\"M5 20l4-16M19 20l-4-16M12 6v2M12 11v2M12 16v2\"/>",
  sepet: "<path d=\"M3 5h2l2 11h11l2-8H6\"/><circle cx=\"9\" cy=\"20\" r=\"1\"/><circle cx=\"17\" cy=\"20\" r=\"1\"/>",
  zarf: "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 7l9 6 9-6\"/>",
  kutu: "<path d=\"M3 7l9-4 9 4v10l-9 4-9-4z\"/><path d=\"M3 7l9 4 9-4M12 11v10\"/>",
  gonder: "<path d=\"M5 12h13M13 6l6 6-6 6\"/>",
  arti: "<path d=\"M12 5v14M5 12h14\"/>",
  kopyala: "<rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M5 15V5a1 1 0 0 1 1-1h10\"/>",
  panel: "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M15 4v16\"/>",
  isik: "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z\"/>",
  onay: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12l3 3 5-6\"/>",
  uyari: "<path d=\"M12 3l9 16H3z\"/><path d=\"M12 10v4M12 17v.5\"/>",
  bilgi: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5M12 8v.5\"/>",
  dis: "<path d=\"M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5\"/>",
  carpi: "<path d=\"M6 6l12 12M18 6L6 18\"/>",
};
function ikon(ad) {
  const e = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="ikon" aria-hidden="true">${YOL[ad]}</svg>`, "image/svg+xml").documentElement;
  return document.importNode(e, true);
}
const hayalet = (simge, metin, is, sinif = "") => h("button", { type: "button", className: "hayalet " + sinif, onclick: is }, ikon(simge), h("span", {}, metin));

function cati(ad, sinif, ...ic) {
  nesil++; sayfa = ad;
  const d = (s, simge, metin, is) => h("button", { onclick: is, "aria-current": sayfa === s && "page" }, ikon(simge), metin);
  kok.replaceChildren(h("div", { className: "uyg" },
    h("nav", { className: "serit", "aria-label": "Ana menü" }, h("div", { className: "logo" }, h("img", { src: "/simge.svg", alt: "" }), "Akıl Hocası"),
      d("danisma", "danisma", "Danışma", () => { konusma = null; danisma(); }), d("gecmis", "gecmis", "Geçmiş", gecmis),
      ben.rol === "yonetici" && d("yonetim", "yonetim", "Yönetim", () => yonetim()), h("i"), d("hesap", "kisi", "Hesap", hesap)),
    h("div", { className: "sag" }, h("div", { className: "yigin" }, h("div", { className: "orta" }, h("main", { className: sinif }, ...ic))),
      h("p", { className: "durum" }, h("b", {}), "Sorunuza ad, sicil no gibi kişisel bilgi yazmayın; cevapları dayanağından doğrulayın."))));
  return kok.querySelector("main");
}

// ---------------------------------------------------------------- danışma
const ONERILER = [["Personel", "personel", "kisi", "Akademisyenin 10 günlük yurt içi görevlendirmesinde hangi form ve kimin oluru gerekir?"],
  ["Maaş", "maas", "para", "Ay ortasında naklen gelen personelin kıst maaşı nasıl hesaplanır?"],
  ["Harcırah", "harcirah", "yol", "Yurt içi geçici görev yolluğunda ödeme emrine hangi belgeler eklenir?"],
  ["Satın alma", "satinalma", "sepet", "Doğrudan teminde yaklaşık maliyet cetveli hazırlamak zorunlu mu?"],
  ["Yazışma", "yazisma", "zarf", "Yurt dışına gidecek resmî yazıyı kim imzalar, ıslak imza gerekir mi?"],
  ["Taşınır", "tasinir", "kutu", "Birimler arası taşınır devrinde hangi belge düzenlenir?"]];
const TUR = { "Mevzuat": "mevzuat", "Resmî görüş": "maas", "TOGÜ belgesi": "tasinir", "Emsal": "harcirah" };
const cip = (tur) => h("span", { className: "cip " + (TUR[tur] ?? "") }, String(tur));
let panel = null, doldur = null, mod = "derin";

function danisma(kayitli) {
  const akis = h("div", { className: "akis", "aria-live": "polite" });
  const boyla = () => { kutu.style.height = "auto"; kutu.style.height = kutu.scrollHeight + "px"; };
  const kutu = h("textarea", { name: "soru", rows: 1, maxLength: 4000, required: true, placeholder: "Sorunuzu yazın…", "aria-label": "Sorunuz", oninput: boyla,
    onkeydown: (o) => { if (o.key === "Enter" && !o.shiftKey && !o.isComposing && matchMedia("(pointer:fine)").matches) { o.preventDefault(); f.requestSubmit(); } } });
  doldur = (metin) => { kutu.value = metin; boyla(); kutu.focus(); };
  const d = h("button", { className: "gonder", "aria-label": "Gönder", title: "Gönder" }, ikon("gonder"));
  const mesgul = (b) => { d.disabled = b; };
  const secenek = (k, ad) => h("button", { type: "button", "aria-pressed": String(mod === k), onclick: (o) => {
    mod = k; for (const x of o.currentTarget.parentNode.children) x.setAttribute("aria-pressed", x === o.currentTarget); } }, ad);
  const yeniKonu = hayalet("arti", "Yeni konu", () => { konusma = null; danisma(); });
  yeniKonu.hidden = !kayitli;
  const f = h("form", { className: "besteci", onsubmit: async (o) => {
    o.preventDefault();
    const soru = kutu.value.trim();
    if (d.disabled || soru.length < 3) return;
    mesgul(true); m.classList.remove("bos"); akis.querySelector(".karsilama")?.remove(); akis.querySelector(".ileti.hata")?.remove();
    const n = nesil, yer = h("div", {}, ilerleme("Soru gönderiliyor")), balon = h("div", { className: "balon" }, soru);
    akis.append(balon, yer); yer.scrollIntoView({ block: "end" });
    try {
      const y = await api("soru", { soru, konusma, mod });
      if (n !== nesil) return;
      konusma = y.konusma; balon.textContent = y.soru; kutu.value = ""; boyla();
      await bekle(y.id, yer, n);
      if (n === nesil) { yeniKonu.hidden = false; balon.scrollIntoView({ block: "start" }); }
    } catch (e) { balon.remove(); yer.replaceWith(ileti(e.message, true)); }
    if (n === nesil) mesgul(false);
  } }, kutu, h("div", { className: "alt" }, h("div", { className: "segment", role: "group", "aria-label": "Araştırma türü" }, secenek("hizli", "Hızlı"), secenek("derin", "Derin araştırma")),
    yeniKonu, h("span", { className: "ipucu" }, "Enter gönderir · Shift+Enter yeni satır"), d));

  const m = cati("danisma", kayitli ? "" : "bos", akis);
  kok.querySelector(".orta").append(f);
  panel = h("aside", { className: "panel", hidden: true, "aria-label": "Kaynaklar" });
  kok.querySelector(".yigin").append(panel);
  if (!kayitli) {
    akis.append(h("div", { className: "karsilama" }, h("img", { src: "/simge.svg", alt: "" }), h("h1", {}, `Merhaba, ${ben.ad.split(" ")[0]}! `, h("em", {}, "Bugün neye bakalım?")),
      h("p", {}, "Mevzuata dayanan, kaynağını gösteren cevaplar. Derin araştırma 1–2 dakika sürebilir."),
      h("div", { className: "oneriler" }, ONERILER.map(([kat, renk, simge, soru]) => h("button", { type: "button", className: renk, onclick: () => { if (!d.disabled) { doldur(soru); f.requestSubmit(); } } },
        h("strong", {}, h("i", {}, ikon(simge)), kat), soru)))));
    return;
  }
  konusma = kayitli.id;
  const n = nesil;
  for (const s of kayitli.sorular) {
    const yer = h("div");
    akis.append(h("div", { className: "balon" }, s.soru), yer);
    if (s.durum === "suruyor") { mesgul(true); bekle(s.id, yer, n).finally(() => { if (n === nesil) mesgul(false); }); }
    else sonuc(s, yer);
  }
}

const ilerleme = (metin) => h("div", { className: "kart ilerleme" }, h("strong", {}, "Araştırılıyor…"), h("p", {}, metin), h("div", { className: "cubuk" }, h("i")));

async function bekle(id, yer, n) {
  const bas = Date.now(), k = ilerleme(""), p = k.querySelector("p");
  const yaz = () => { p.textContent = `Kaynaklar taranıyor ve cevap denetleniyor · ${Math.round((Date.now() - bas) / 1000)} sn`; };
  yer.replaceChildren(k); yaz();
  const sayac = setInterval(yaz, 1000);
  let ag = 0;
  try {
    while (n === nesil) {
      let s;
      const t = Date.now();
      try { s = await api(`soru/${id}?bekle=20`); ag = 0; }
      catch (e) {
        if ((!e.ag && e.kod !== 500) || ++ag > 8) { sonuc({ durum: "hata", ileti: e.message + ". Cevap hazır olduğunda Geçmiş sayfasında görünür." }, yer); return; }
        await new Promise((r) => setTimeout(r, 3000)); continue;
      }
      if (n !== nesil) return;
      if (s.durum !== "suruyor") { sonuc(s, yer, true); return; }
      if (Date.now() - t < 2000) await new Promise((r) => setTimeout(r, 2000));   // uzun yoklama erken dönerse
    }
  } finally { clearInterval(sayac); }
}

// ---- sağdaki kaynak paneli: soruda geçen sözcükler vurgulu
const dizi = (x) => Array.isArray(x) ? x : [];
const no = (kid) => String(kid).replace(/^K/, "");
const guvenliAdres = (u) => /^https:\/\//.test(u ?? "") ? u : null;
function vurgula(metin, soru) {
  const kucuk = (x) => x.toLocaleLowerCase("tr"), t = [...new Set(kucuk(soru).match(/[\p{L}\d]{4,}/gu) ?? [])].map((x) => x.slice(0, 5));
  return String(metin ?? "").split(/(\s+)/).map((x) => t.some((y) => kucuk(x).includes(y)) ? h("mark", {}, x) : x);
}
function kaynakGoster(c, secili) {
  const ks = dizi(c.kaynaklar), kapat = () => { panel.hidden = true; };
  let hedef = null;
  panel.replaceChildren(h("div", { className: "ust" }, h("h2", {}, `Kaynaklar (${ks.length})`), h("button", { type: "button", className: "hayalet", "aria-label": "Paneli kapat", onclick: kapat }, ikon("carpi"))),
    ...ks.map((k) => {
      const e = h("section", { className: k.kid === secili ? "secili" : "" }, h("p", { className: "cipler" }, h("b", {}, no(k.kid)), cip(k.kaynak_turu), k.yururlukte === false && h("span", { className: "cip satinalma" }, "Eski sürüm")),
        h("h3", {}, String(k.etiket)), k.baslik && h("p", { className: "alt-baslik" }, String(k.baslik)), h("p", { className: "madde" }, vurgula(k.metin, c.soru ?? "")),
        guvenliAdres(k.url) && h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, ikon("dis"), "Kaynağa git"));
      if (k.kid === secili) hedef = e;
      return e;
    }));
  panel.hidden = false;
  hedef?.scrollIntoView({ block: "nearest" });
}

function sonuc(s, yer, yeni) {
  if (s.durum === "hata") { yer.replaceChildren(ileti(s.ileti, true)); return; }
  const c = s.cevap, ks = dizi(c.kaynaklar);
  const cumle = (x) => [x.tur === "alinti" ? h("em", {}, String(x.metin ?? "")) : String(x.metin ?? ""),
    dizi(x.kaynaklar).map((k) => h("button", { type: "button", className: "atif", title: "Dayandığı maddeyi göster", onclick: () => kaynakGoster(c, k) }, `[${no(k)}]`))];
  const bolum = (baslik, liste, sinif = "", tur = "ul") => dizi(liste).length ? h("section", { className: sinif }, h("h3", {}, baslik), h(tur, {}, liste.map((x) => h("li", {}, cumle(x))))) : null;
  const [sinif, simge] = { "Doğrulandı": ["yesil", "onay"], "Çelişkili": ["sari", "uyari"] }[c.durum] ?? ["gri", "bilgi"];
  const guven = { kesin: ["Güven: Kesin", "yesil"], yoruma_acik: ["Güven: Yoruma açık", "sari"] }[c.guven];
  const dusunce = dizi(c.dusunce).map(String).concat(dizi(c.uyarilar).map((u) => "Denetim notu: " + u.mesaj));
  const ayrinti = h("div", { className: "ayrinti", hidden: true }, dusunce.map((x) => h("p", {}, x)));
  const kopya = hayalet("kopyala", "Kopyala", async () => {
    const y = kopya.querySelector("span");
    try { await navigator.clipboard.writeText(c.duz_metin ?? ""); y.textContent = "Kopyalandı"; } catch { y.textContent = "Kopyalanamadı"; }
    setTimeout(() => { y.textContent = "Kopyala"; }, 2000);
  });
  yer.replaceChildren(h("article", { className: "kart cevap" },
    h("p", { className: "cipler" }, h("span", { className: "rozet " + sinif }, ikon(simge), String(c.durum)), guven && h("span", { className: "guven " + guven[1] }, guven[0]),
      [...new Set(ks.map((k) => k.kaynak_turu).filter(Boolean))].map(cip),
      h("small", {}, (c.mod === "hizli" ? "Hızlı cevap" : "Derin araştırma") + (c.son_kontrol ? " · Son kontrol " + String(c.son_kontrol).slice(0, 10).split("-").reverse().join(".") : ""))),
    ...[dizi(c.netlestirme).length ? h("section", { className: "zemin-ana" }, h("h3", {}, "Cevabı netleştirmek için"), h("p", {}, "Bu bilgi sonucu değiştirebilir. Birine dokunup cevabınızı ekleyin."),
      c.netlestirme.map((q) => hayalet("danisma", String(q), () => doldur(`${c.soru ?? s.soru}\nEk bilgi — ${q} `)))) : null,
      bolum("Kısa cevap", c.kisa_cevap, "duz"), c.acik_nokta && h("section", { className: "zemin-gri" }, h("h3", {}, "Açık kalan nokta"), h("p", {}, String(c.acik_nokta))),
      bolum("Gerekçe", c.uygulama), bolum("Adımlar", c.adimlar, "", "ol"),
      dizi(c.belgeler).length ? h("section", {}, h("h3", {}, "Belgeler ve formlar"), h("p", { className: "cipler" }, c.belgeler.map((b) => { const ad = b.kod + (b.ad && b.ad !== b.kod ? " · " + b.ad : ""), u = guvenliAdres(b.url);
        return u ? h("a", { className: "belge", href: u, target: "_blank", rel: "noopener noreferrer" }, ad) : h("span", { className: "belge" }, ad); }))) : null,
      bolum(sinif === "gri" ? "En yakın hükümler" : "Dikkat", c.dikkat, "zemin-sari"),
      bolum("Değerlendirme — Akıl Hocası'nın yorumu, kesin hüküm değildir", c.degerlendirme, "zemin-gri"), bolum("Önerilen yol", c.somut_yol, "zemin-ana"),
      ks.length ? h("section", { className: "dayanak" }, h("h3", {}, "Dayanak"), ks.map((k) => h("p", {}, h("button", { type: "button", onclick: () => kaynakGoster(c, k.kid) }, h("b", {}, `[${no(k.kid)}] `), String(k.etiket)),
        guvenliAdres(k.url) && h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, "Kaynağa git ↗")))) : null].filter(Boolean),
    ayrinti, h("div", { className: "araclar" }, kopya, ks.length ? hayalet("panel", "Kaynakları göster", () => kaynakGoster(c, ks[0].kid)) : "",
      dusunce.length ? hayalet("isik", "Nasıl düşündüm", () => { ayrinti.hidden = !ayrinti.hidden; }) : "")));
  if (yeni && ks.length && matchMedia("(min-width:1000px)").matches) kaynakGoster(c);
}

// ---------------------------------------------------------------- geçmiş ve hesap
const yukle = async (m, is) => {
  const n = nesil, y = h("p", { className: "bekle" }, "Yükleniyor…"); m.append(y);
  try { const v = await is(); if (n === nesil) y.remove(); return n === nesil ? v : null; }
  catch (e) { y.replaceWith(ileti(e.message, true)); return null; }
};
async function gecmis() {
  const m = cati("gecmis", "", h("h1", {}, "Geçmiş")), v = await yukle(m, () => api("konusmalar"));
  if (!v) return;
  if (!v.length) { m.append(h("p", { className: "not" }, "Henüz soru sormadınız.")); return; }
  m.append(h("ul", { className: "liste" }, v.map((k) => h("li", {},
    h("button", { className: "ana", onclick: async () => { try { danisma(await api("konusma/" + k.id)); } catch (e) { bildir(e.message, true); } } }, k.baslik, h("small", {}, tarih(k.guncelleme))),
    onayliDugme("Sil", "Silinsin mi?", async () => { await api(`konusma/${k.id}/sil`, {}); if (konusma === k.id) konusma = null; gecmis(); })))));
}
function hesap() {
  cati("hesap", "", h("h1", {}, "Hesap"), h("div", { className: "kutu" }, h("p", {}, h("strong", {}, ben.ad), h("br"), ben.eposta, ben.birim && [h("br"), ben.birim]),
    h("button", { onclick: async () => { try { await api("cikis", {}); } catch { /* oturum zaten kapalı olabilir */ } ben = null; konusma = null; girisEkrani("Çıkış yapıldı"); } }, "Çıkış yap")),
  h("div", { className: "kutu" }, h("h2", {}, "Parola değiştir"), parolaFormu(() => "Parolanız değişti; öbür cihazlardaki oturumlar kapatıldı")));
}

// ---------------------------------------------------------------- yönetim
const NEDEN = { "": ["Kullanımda", "iyi"], kapali: ["Kapalı", ""], kota_dolu: ["Kredi sınırında", "uyari"], dinleniyor: ["Hata verdi, 5 dk bekletiliyor", "uyari"],
  eski_surum: ["Eski sürüm, güncellenmeli", "uyari"], surum_uyumsuz: ["Hazırlık yenilenmeli", "uyari"], hazirlanmamis: ["Kurulum tamamlanmamış", "uyari"],
  anahtar_hatali: ["Anahtar hatalı", "kotu"], ulasilamiyor: ["Ulaşılamıyor", "kotu"], bilinmiyor: ["Denetlenmedi", ""], tur_hazir_degil: ["Bu tür henüz desteklenmiyor", ""] };
const DURUM = { bekliyor: ["Onay bekliyor", "uyari"], aktif: ["Aktif", "iyi"], donduruldu: ["Donduruldu", "kotu"] };
const rozet = ([metin, tur]) => h("span", { className: "rozet " + tur }, metin);

function yonetim(sekme = "kullanicilar") {
  const S = { kullanicilar: ["Kullanıcılar", kullanicilar], motorlar: ["Modal hesapları", motorlar], ayarlar: ["Ayarlar", ayarlar], kayitlar: ["Kayıtlar", kayitlar] };
  const m = cati("yonetim", "", h("nav", { className: "sekmeler" }, Object.entries(S).map(([k, [ad]]) => h("button", { onclick: () => yonetim(k), "aria-current": k === sekme && "page" }, ad))));
  return S[sekme][1](m);
}

async function kullanicilar(m) {
  const v = await yukle(m, () => api("yonetim/kullanicilar")); if (!v) return;
  const is = async (k, e, g = {}) => { await api(`yonetim/kullanicilar/${k.id}/${e}`, g); await yonetim(); };
  const guvenli = (f) => async () => { try { await f(); } catch (e) { bildir(e.message, true); } };
  m.append(h("ul", { className: "liste" }, v.map((k) => {
    const li = h("li", {}, h("div", { className: "ana" }, h("strong", {}, k.ad), h("small", {}, k.eposta + (k.birim ? " · " + k.birim : "")), h("small", {}, "Son giriş: " + tarih(k.son_giris))),
      rozet(k.rol === "yonetici" ? ["Yönetici", ""] : DURUM[k.durum]));
    if (k.eposta !== ben.eposta) li.append(
      k.durum !== "aktif" ? h("button", { className: "birincil", onclick: guvenli(() => is(k, "onayla")) }, k.durum === "bekliyor" ? "Onayla" : "Yeniden aç") : h("button", { onclick: guvenli(() => is(k, "dondur")) }, "Dondur"),
      k.durum !== "bekliyor" ? h("button", { onclick: (o) => { o.target.remove(); li.append(h("div", { className: "ana" }, form([
        alan("Geçici parola", { name: "p", ...PAROLA, type: "text", autocomplete: "off" }, "Kişiye siz iletin; ilk girişte değiştirmesi istenir."),
      ], "Geçici parolayı kaydet", async (g) => { await is(k, "parola", { anahtar: await turet(k.eposta, g.p) }); bildir("Geçici parola kaydedildi"); }))); } }, "Parola sıfırla") : "",
      k.durum === "aktif" ? (k.rol === "yonetici" ? onayliDugme("Yöneticiliği al", "Alınsın mı?", () => is(k, "personel")) : onayliDugme("Yönetici yap", "Yetki verilsin mi?", () => is(k, "yonetici"))) : "",
      onayliDugme("Sil", "Hesap ve geçmişi silinsin mi?", () => is(k, "sil")));
    return li;
  })));
}

const motorFormu = (x) => form([h("div", { className: "iki" },
  alan("Ad", { name: "ad", value: x?.ad ?? "", maxLength: 60 }),
  alan("Adres", { name: "adres", type: "url", value: x?.adres ?? "", placeholder: "https://….modal.run" }),
  alan("Vekil anahtarı kimliği", { name: "anahtar_kimlik", autocomplete: "off", required: !x }, x && "Değişmeyecekse boş bırakın"),
  alan("Vekil anahtarı gizli değeri", { name: "anahtar_gizli", type: "password", autocomplete: "new-password", required: !x }),
  alan("Aylık kredi sınırı ($)", { name: "aylik_sinir", type: "number", min: 0, step: "any", value: x?.aylik_sinir ?? 30 }, "%90 dolunca sırada atlanır"),
  alan("Fatura dönemi başlangıç günü", { name: "donem_gunu", type: "number", min: 1, max: 28, value: x?.donem_gunu ?? 1 })),
  h("label", { className: "sec" }, h("input", { type: "checkbox", name: "etkin", checked: x ? !!x.etkin : true }), "Sıraya dahil et"),
], "Kaydet ve denetle", async (v) => {
  const y = await api("yonetim/motorlar" + (x ? "/" + x.id : ""), { ...v, etkin: !!v.etkin });
  await yonetim("motorlar");
  const d = y.saglik === "hazir"; bildir(d ? "Hesap kaydedildi; motor hazır" : "Hesap kaydedildi. Durum: " + (NEDEN[y.saglik] ?? NEDEN.bilinmiyor)[0], !d);
});
async function motorlar(m) {
  const v = await yukle(m, () => api("yonetim/motorlar")); if (!v) return;
  if (v.motorlar.length) m.append(h("ul", { className: "liste" }, v.motorlar.map((x) => {
    const li = h("li", {}, h("div", { className: "ana" }, h("strong", {}, x.ad), h("small", {}, new URL(x.adres).hostname),
      h("progress", { max: x.aylik_sinir || 1, value: x.dolar, "aria-label": "Kredi kullanımı" }),
      h("small", {}, `Bu dönem yaklaşık ${x.dolar.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / ${x.aylik_sinir} $ · ${x.soru} cevap`)), rozet(NEDEN[x.neden] ?? NEDEN.bilinmiyor),
    h("button", { onclick: async (o) => { o.target.disabled = true; try { await api(`yonetim/motorlar/${x.id}/yokla`, {}); await yonetim("motorlar"); } catch (e) { o.target.disabled = false; bildir(e.message, true); } } }, "Denetle"),
    h("button", { onclick: (o) => { o.target.remove(); li.append(h("div", { className: "ana" }, motorFormu(x))); } }, "Düzenle"),
    onayliDugme("Sil", "Silinsin mi?", async () => { await api(`yonetim/motorlar/${x.id}/sil`, {}); await yonetim("motorlar"); }));
    return li;
  })), h("p", { className: "not" }, "Tutarlar programın kendi tahminidir; kesin tutar Modal'ın kullanım sayfasındadır."));
  m.append(h("div", { className: "kutu" }, h("h2", {}, "Hesap ekle"), motorFormu()));
}
async function ayarlar(m) {
  const v = await yukle(m, () => api("yonetim/motorlar")); if (!v) return;
  m.append(h("div", { className: "kutu" }, form([
    h("label", {}, "Hesap sırası", h("select", { name: "dagitim" }, h("option", { value: "sira", selected: v.dagitim === "sira" }, "Her girişte sıradaki hesap"),
      h("option", { value: "uyanik", selected: v.dagitim === "uyanik" }, "Önce açık olan hesap (kredi tasarrufu)"))),
    alan("Kişi başı günlük soru sınırı", { name: "gunluk_soru", type: "number", min: 1, max: 1000, value: v.gunluk_soru }),
  ], "Ayarları kaydet", async (g) => { await api("yonetim/ayarlar", g); return "Ayarlar kaydedildi"; })));
}
const OLAY = { kayit: "Kayıt oldu", ilk_yonetici: "İlk yönetici hesabı açıldı", giris: "Giriş yaptı", hatali_giris: "Hatalı giriş denemesi", parola_degisti: "Parolasını değiştirdi",
  kullanici_onayla: "Kullanıcı onayladı", kullanici_dondur: "Kullanıcı dondurdu", kullanici_sil: "Kullanıcı sildi", kullanici_parola: "Geçici parola verdi", kullanici_yonetici: "Yöneticilik verdi", kullanici_personel: "Yöneticiliği aldı", motor_kaydet: "Modal hesabı kaydetti", motor_sil: "Modal hesabı sildi", ayar: "Ayar değiştirdi" };
async function kayitlar(m) {
  const v = await yukle(m, () => api("yonetim/kayitlar")); if (!v) return;
  m.append(h("ul", { className: "liste" }, v.map((k) => h("li", {}, h("div", { className: "ana" }, `${k.ad ?? "Bilinmeyen kişi"}: ${OLAY[k.olay] ?? k.olay}`), h("small", { className: "not" }, tarih(k.zaman))))));
}

if (location.hash === "#kurulum") kayitEkrani(); else basla();
