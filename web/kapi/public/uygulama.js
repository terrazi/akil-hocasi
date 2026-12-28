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
  kapi("TOGÜ idari personeli için kaynaklı danışman", h("div", { className: "kutu" }, metin && ileti(metin, hata), form([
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

// ---------------------------------------------------------------- çatı
function cati(ad, sinif, ...ic) {
  nesil++; sayfa = ad;
  const d = (s, metin, is) => h("button", { onclick: is, "aria-current": sayfa === s && "page" }, metin);
  kok.replaceChildren(h("header", {}, h("strong", {}, h("img", { src: "/simge.svg", alt: "Akıl Hocası" }), h("span", {}, "Akıl Hocası")),
    d("danisma", "Danış", () => { konusma = null; danisma(); }), d("gecmis", "Geçmiş", gecmis),
    ben.rol === "yonetici" && d("yonetim", "Yönetim", () => yonetim()), d("hesap", "Hesap", hesap)), h("main", { className: sinif }, ...ic));
  scrollTo(0, 0);
  return kok.querySelector("main");
}

// ---------------------------------------------------------------- danışma
const ORNEK = ["Aday memur hangi hallerde yıllık izin kullanabilir?", "Doğrudan teminle alımda piyasa araştırması nasıl belgelenir?", "Resmî yazıda ilgi bölümü nasıl yazılır?"];

function danisma(kayitli) {
  const akis = h("div", { "aria-live": "polite" });
  const kutu = h("textarea", { name: "soru", rows: 1, maxLength: 4000, required: true, placeholder: "Sorunuzu yazın", "aria-label": "Sorunuz",
    oninput: () => { kutu.style.height = "auto"; kutu.style.height = kutu.scrollHeight + 2 + "px"; },
    onkeydown: (o) => { if (o.key === "Enter" && !o.shiftKey && !o.isComposing && matchMedia("(pointer:fine)").matches) { o.preventDefault(); f.requestSubmit(); } } });
  const d = h("button", { className: "birincil" }, "Sor");
  const mesgul = (b) => { d.disabled = b; };
  const f = h("form", { onsubmit: async (o) => {
    o.preventDefault();
    const soru = kutu.value.trim();
    if (d.disabled || soru.length < 3) return;
    mesgul(true); akis.querySelector(".karsilama")?.remove(); akis.querySelector(".ileti.hata")?.remove();
    const n = nesil, yer = h("div", { className: "cevap" }, h("p", { className: "isliyor" }, "Soru gönderiliyor…")), balon = h("div", { className: "soru" }, soru);
    akis.append(balon, yer); yer.scrollIntoView({ block: "end" });
    try {
      const y = await api("soru", { soru, konusma });
      if (n !== nesil) return;
      konusma = y.konusma; balon.textContent = y.soru; kutu.value = ""; kutu.style.height = "auto";
      await bekle(y.id, yer, n);
    } catch (e) { balon.remove(); yer.replaceWith(ileti(e.message, true)); }
    if (n === nesil) mesgul(false);
  } }, h("div", { className: "satir" }, kutu, d),
  h("p", { className: "not" }, "Sorunuza ad, sicil no ya da başkalarının kişisel bilgisini yazmayın. Cevapları dayanağından doğrulayın."));

  cati("danisma", "danisma", akis);
  kok.append(h("div", { className: "sor" }, f));
  if (!kayitli) {
    akis.append(h("div", { className: "karsilama" }, h("h1", {}, "Ne danışmak istersiniz?"),
      h("p", {}, "Cevaplar mevzuata ve TOGÜ belgelerine dayanır; her cümlenin yanında kaynağı yazar. Bir cevap 1–2 dakika sürebilir."),
      h("div", { className: "ornekler" }, ORNEK.map((s) => h("button", { type: "button", onclick: () => { kutu.value = s; kutu.focus(); } }, s)))));
    return;
  }
  konusma = kayitli.id;
  const n = nesil;
  for (const s of kayitli.sorular) {
    const yer = h("div", { className: "cevap" });
    akis.append(h("div", { className: "soru" }, s.soru), yer);
    if (s.durum === "suruyor") { mesgul(true); bekle(s.id, yer, n).finally(() => { if (n === nesil) mesgul(false); }); }
    else sonuc(s, yer);
  }
}

async function bekle(id, yer, n) {
  const bas = Date.now(), p = h("p", { className: "isliyor" }, "");
  const yaz = () => { const s = Math.round((Date.now() - bas) / 1000); p.textContent = `Kaynaklar taranıyor ve cevap denetleniyor… ${s} sn`; };
  yer.replaceChildren(p); yaz();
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
      if (s.durum !== "suruyor") { sonuc(s, yer); return; }
      if (Date.now() - t < 2000) await new Promise((r) => setTimeout(r, 2000));   // uzun yoklama erken dönerse
    }
  } finally { clearInterval(sayac); }
}

function sonuc(s, yer) {
  if (s.durum === "hata") { yer.replaceChildren(ileti(s.ileti, true)); return; }
  const c = s.cevap, dizi = (x) => Array.isArray(x) ? x : [];
  const kaynaklar = {};
  const cumle = (x) => [String(x.metin ?? ""), dizi(x.kaynaklar).map((k) => h("button", { type: "button", className: "atif", title: "Kaynağı göster",
    onclick: () => { const e = kaynaklar[k]; if (e) { e.open = true; e.scrollIntoView({ block: "center" }); } } }, String(k)))];
  const bolum = (baslik, liste, tur = "ul", sinif) => dizi(liste).length ? h("div", { className: sinif ?? "" }, h("h3", {}, baslik), h(tur, {}, liste.map((x) => h("li", {}, cumle(x))))) : null;
  const guven = { kesin: ["Açık hüküm var", "iyi"], yoruma_acik: ["Yoruma açık", "uyari"] }[c.guven];
  const ks = dizi(c.kaynaklar).map((k) => {
    const guvenli = /^https:\/\//.test(k.url ?? "");
    const e = h("details", {}, h("summary", {}, `${k.kid} · ${k.etiket}`), h("div", {}, h("p", { className: "madde" }, String(k.metin ?? "")),
      h("p", { className: "not" }, guvenli && h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, "Resmî kaynağı aç"), k.son_kontrol ? ` Son kontrol: ${String(k.son_kontrol).slice(0, 10)}` : "")));
    kaynaklar[k.kid] = e; return e;
  });
  const kopya = h("button", { type: "button", onclick: async () => {
    try { await navigator.clipboard.writeText(c.duz_metin ?? ""); kopya.textContent = "Kopyalandı"; } catch { kopya.textContent = "Kopyalanamadı"; }
    setTimeout(() => { kopya.textContent = "Cevabı kopyala"; }, 2000);
  } }, "Cevabı kopyala");
  yer.replaceChildren(
    h("p", {}, h("span", { className: "rozet " + (c.durum === "Doğrulandı" ? "iyi" : "uyari") }, String(c.durum)), guven && h("span", { className: "rozet " + guven[1] }, guven[0])),
    dizi(c.netlestirme).length ? h("div", { className: "yorum" }, h("h3", {}, "Şunları da yazarsanız cevap değişebilir"), h("ul", {}, c.netlestirme.map((x) => h("li", {}, String(x))))) : "",
    ...[bolum("Kısa cevap", c.kisa_cevap), c.acik_nokta && h("div", {}, h("h3", {}, "Açık kalan nokta"), h("p", {}, String(c.acik_nokta))),
      bolum("Gerekçe", c.uygulama), bolum("Adımlar", c.adimlar, "ol"), bolum("Dikkat", c.dikkat), bolum("Önerilen yol", c.somut_yol),
      bolum("Değerlendirme (yorumdur, kesin hüküm değildir)", c.degerlendirme, "ul", "yorum"),
      dizi(c.uyarilar).length ? h("div", {}, h("h3", {}, "Uyarılar"), h("ul", {}, c.uyarilar.map((u) => h("li", {}, String(u.mesaj))))) : null,
      ks.length ? h("div", {}, h("h3", {}, "Dayanak"), ks) : null].filter(Boolean),
    h("div", { className: "araclar" }, kopya));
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
  if (!v.length) { m.append(h("p", {}, "Henüz soru sormadınız.")); return; }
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
