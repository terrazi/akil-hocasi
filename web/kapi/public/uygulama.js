// Akıl Hocası arayüzü. Kullanıcı ve model metni yalnız metin düğümü olarak basılır (innerHTML hiç kullanılmaz).
const kok = document.getElementById("kok");
let ben = null, konusma = null, nesil = 0, sayfa = "", kurulu = {};   // kurulu: bilgisayara kurulan sürümün bilgisi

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
  } catch { throw Object.assign(new Error(kurulu.yerel ? "Program kapalı görünüyor; Akıl Hocası'nı yeniden açın" : "Bağlantı kurulamadı; internetinizi denetleyin"), { ag: true }); }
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

// ---------------------------------------------------------------- bu bilgisayardaki yapay zekâ (site köprüsü)
/** Site, kurulum yapılmış bilgisayarda çalışan yapay zekâyı 127.0.0.1 üzerinden kullanır. Tarayıcı bir kez izin sorar. */
const KOPRU = "http://127.0.0.1:47240/kopru/", windowsMu = /Windows/.test(navigator.userAgent);
let kopru = null;
async function kopruCagir(uc, govde, sure = 30_000) {
  const ham = govde instanceof Blob;
  let y;
  try {
    y = await fetch(KOPRU + uc, { targetAddressSpace: "loopback", signal: AbortSignal.timeout(sure),
      ...(govde === undefined ? {} : { method: "POST", headers: { "content-type": ham ? "application/octet-stream" : "application/json" }, body: ham ? govde : JSON.stringify(govde) }) });
  } catch { kopru = null; throw Object.assign(new Error("Bu bilgisayardaki yapay zekâya ulaşılamadı"), { ag: true }); }
  const v = await y.json().catch(() => ({}));
  if (!y.ok) throw Object.assign(new Error(v.hata || "Bu bilgisayardaki yapay zekâ hata verdi"), { kod: y.status });
  return v;
}
/** sor: kullanıcı bağlamak istedi (izin penceresi beklenir). Değilse yalnız daha önce bağlanmış tarayıcıda denenir. */
async function kopruBul(sor) {
  if (ben?.yerel || (!sor && sakla("kopru") !== "1")) return null;
  try { kopru = await kopruCagir("durum", undefined, sor ? 60_000 : 4000); sakla("kopru", "1"); } catch { kopru = null; }
  return kopru;
}

const ZEKA_AD = { modal: "Modal", gemini: "Gemini", yerel: "Bu bilgisayar" };
const hukumsuz = (c) => c.durum === "Doğrudan hüküm yok" && !dizi(c.web?.bulgular).length && !dizi(c.web?.adimlar).length;
/** Soruyu kişinin sırasıyla dener: çalışmayan ya da hüküm bulamayan atlanır. is: {yol, govde, mod, soru, kopruYol, kopruGovde}.
 *  Bu bilgisayarda hazırlanan cevap geçmişe yazılır. asama: ekrandaki ilerleme yazısı. */
async function zincirle(is, asama) {
  const baslangic = Date.now(), z = await api("zeka"), denenen = [];
  await kopruBul();
  let yedek = null, kayit = null, konusmaNo = is.govde.konusma ?? null;
  const bitir = async (s) => {
    s.cevap.yz = { ad: s.ad, denenen: denenen.filter((x) => x.ad !== ZEKA_AD[s.zeka]) };
    if (s.zeka === "modal") return { ...s, konusma: konusmaNo };
    return api("kaydet", { konusma: konusmaNo, soru: is.soru, mod: is.mod, cevap: s.cevap, tur: s.tur, yerine: kayit, sure: Date.now() - baslangic });
  };
  for (const t of z.sira.filter((x) => !z.kapali.includes(x))) {
    if (yedek && t === "yerel" && !z.yerel_yine) continue;
    let s = null, neden = "";
    try {
      if (t === "modal") {
        if (!z.modal.hazir) throw new Error(z.modal.durum);
        const y = await api(is.yol, is.govde); kayit = y.id; konusmaNo = y.konusma;
        s = await sonucBekle(() => api(`soru/${y.id}?bekle=20`), () => asama("Modal: kaynaklar taranıyor ve cevap denetleniyor"));
      } else {
        if (!kopru) throw new Error(t === "yerel" ? "bu bilgisayarda kurulu değil" : "bu bilgisayar bağlı değil");
        if (!kopru.hazir[t]) throw new Error(t === "yerel" ? yerelDurum(kopru.model, false, kopru.neden[t]) : kopru.neden[t]);
        const y = await kopruCagir(is.kopruYol, { ...is.kopruGovde, yz: t, web: z.web, gemini_yazi: z.gemini_yazi });
        s = await sonucBekle(() => kopruCagir("sonuc", { is: y.is }), (d) => asama((d.asama ?? "") + (t === "yerel" ? " · sayfayı kapatmayın" : ""), d.on));
      }
      if (s.durum === "hata") neden = s.ileti;
    } catch (e) { if ([400, 401, 409, 413, 429].includes(e.kod)) throw e; neden = e.message; s = null; }
    if (!s?.cevap) { neden = String(neden || "çalışmadı").replace(new RegExp(`^${ZEKA_AD[t]}: `), ""); denenen.push({ ad: ZEKA_AD[t], neden }); asama(`${ZEKA_AD[t]}: ${neden}. Sıradakine geçiliyor`); continue; }
    s.zeka = t; s.ad = s.cevap.yz?.ad ?? ZEKA_AD[t];
    if (!hukumsuz(s.cevap)) return bitir(s);
    yedek ??= s; denenen.push({ ad: ZEKA_AD[t], neden: "doğrudan hüküm bulamadı" });
  }
  if (yedek) return bitir(yedek);
  throw Object.assign(new Error("Şu anda çalışan yapay zekâ yok. " + denenen.map((x) => `${x.ad}: ${x.neden}`).join(" · ") + ". Yapay zekâ sayfasından bu bilgisayara kurabilirsiniz."), { zeka: true });
}
async function sonucBekle(getir, asama) {
  for (let ag = 0; ;) {
    const t = Date.now();
    let s;
    try { s = await getir(); ag = 0; } catch (e) { if ((!e.ag && e.kod !== 500) || ++ag > 8) throw e; await new Promise((r) => setTimeout(r, 3000)); continue; }
    if (s.durum !== "suruyor") return s;
    asama(s);
    if (Date.now() - t < 2000) await new Promise((r) => setTimeout(r, 2000));
  }
}
/** Zincirin ilerlemesini kart olarak gösterir; sonucu verilen yere basar. Sayfa değişse de cevap geçmişe yazılır. */
async function zincirGoster(is, yer, n, goster) {
  let a = "Yapay zekâ seçiliyor";
  const bas = Date.now(), k = ilerleme(a), p = k.querySelector("p"), yaz = () => { const sn = Math.round((Date.now() - bas) / 1000); p.textContent = `${a} · Soruldu: ${new Date(bas).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} · Geçen süre: ${sn > 59 ? Math.floor(sn / 60) + " dk " : ""}${sn % 60} sn`; };
  const onYer = h("div", { className: "on" });
  yer.replaceChildren(k, onYer); yaz();
  const sayac = setInterval(yaz, 1000);
  try { const s = await zincirle(is, (m, on) => { a = m || a; yaz(); if (on && !onYer.childElementCount) { const w = webBolumu(on, true); if (w) onYer.replaceChildren(w); } }); if (n === nesil) goster(s, yer, true); return s; }
  finally { clearInterval(sayac); }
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

// ---- açık / koyu görünüm (yalnız bu tarayıcıda hatırlanır)
const sakla = (ad, v) => { try { if (v === undefined) return localStorage.getItem(ad); localStorage.setItem(ad, v); } catch { /* gizli pencere */ } return null; };
const temaUygula = (t) => { document.documentElement.dataset.tema = t; };
temaUygula(sakla("tema") ?? (matchMedia("(prefers-color-scheme:dark)").matches ? "koyu" : "acik"));
function temaDegistir() { const t = document.documentElement.dataset.tema === "koyu" ? "acik" : "koyu"; temaUygula(t); sakla("tema", t); }

// ---------------------------------------------------------------- giriş, kayıt, parola
/** Giriş ekranı açılışı: logo hareketlenir. Videonun ilk karesi logonun yazısız hâli, son karesi
 *  tamamıdır (aynı yer, aynı boy); değişim bu yüzden görünmez. Yazılar videoda oluşana dek gizlidir (.sessiz).
 *  Video oynamazsa logo yazısıyla birlikte durağan kalır. */
let acilisOynadi = false;
async function acilisOynat() {
  const sahne = kok.querySelector(".sahne");
  if (acilisOynadi || !sahne || matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData) return;
  acilisOynadi = true;
  const marka = sahne.parentElement; marka.classList.add("sessiz");
  const v = document.createElement("video");
  v.muted = v.playsInline = true; v.setAttribute("aria-hidden", "true"); v.disablePictureInPicture = true;
  let adres;
  try {
    // Bütün dosya önce indirilir: takılmadan oynar, parça parça istek desteklemeyen sunucuda Safari'de de çalışır
    const y = await fetch(v.canPlayType('video/mp4; codecs="avc1.64001f"') ? "/acilis.mp4" : "/acilis.webm");
    if (!y.ok) throw new Error("video yok");
    if (!sahne.isConnected) return;
    v.src = adres = URL.createObjectURL(await y.blob());
    v.ontimeupdate = () => { if (v.currentTime > 7) marka.classList.remove("sessiz"); };
    v.onended = () => { marka.classList.remove("sessiz"); sahne.classList.remove("oynuyor"); v.remove(); URL.revokeObjectURL(adres); };
    sahne.append(v);
    await v.play();
    sahne.classList.add("oynuyor");
  } catch { marka.classList.remove("sessiz"); v.remove(); if (adres) URL.revokeObjectURL(adres); }
}
const kapi = (altbaslik, ...ic) => {
  nesil++; sayfa = "";
  kok.replaceChildren(h("div", { className: "kapi" }, h("div", { className: "marka" }, h("div", { className: "sahne" }, h("img", { src: "/logo.webp", alt: "Akıl Hocası – Kamu Danışmanı", width: 640, height: 690 })), h("p", {}, altbaslik)), ...ic));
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
  acilisOynat();
}

function kayitEkrani() {
  const kurulum = location.hash === "#kurulum" && !kurulu.yerel;
  kapi(kurulu.ilk ? "Hoş geldiniz! Önce bu bilgisayar için hesabınızı açın" : kurulum ? "İlk yönetici hesabı" : "Yeni hesap", h("div", { className: "kutu" }, form([
    alan("Ad soyad", { name: "ad", minLength: 3, maxLength: 80, autocomplete: "name" }),
    alan("Birim", { name: "birim", maxLength: 120, required: false }),
    alan("E-posta", { name: "eposta", type: "email", autocomplete: "username" }),
    alan("Parola", { name: "parola", ...PAROLA, autocomplete: "new-password" }, "En az 10 karakter. Başka yerde kullanmadığınız bir parola seçin."),
    alan("Parola (yeniden)", { name: "parola2", ...PAROLA, autocomplete: "new-password" }),
    kurulum && alan("Kurulum kodu", { name: "kurulum_kodu", type: "password", autocomplete: "off" }),
    h("label", { className: "sec" }, h("input", { type: "checkbox", required: true }),
      h("span", {}, kurulu.yerel ? "Soru geçmişimin bu bilgisayarda saklanacağını; Modal, Gemini ya da internet araştırması kullandığımda sorumun yurt dışındaki bulut sunucularında işleneceğini okudum. Sorularıma başkalarının kişisel bilgilerini yazmayacağım."
        : "Sorularımın ve cevapların hesabımda saklanacağını, soruların yurt dışındaki bulut sunucularında ve internet araması hizmetinde işleneceğini okudum. Sorularıma başkalarının kişisel bilgilerini yazmayacağım.")),
  ], "Kayıt ol", async (v) => {
    if (v.parola !== v.parola2) throw new Error("Parolalar aynı değil");
    const y = await api("kayit", { ad: v.ad, birim: v.birim, eposta: v.eposta, anahtar: await turet(v.eposta, v.parola), ...(v.kurulum_kodu ? { kurulum_kodu: v.kurulum_kodu } : {}) });
    history.replaceState(null, "", "/"); kurulu.ilk = false;
    girisEkrani(y.ileti);
  })), !kurulu.ilk && h("p", { className: "gecis" }, h("button", { onclick: () => girisEkrani() }, "Girişe dön")));
  if (kurulu.ilk) acilisOynat();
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
  try { kurulu = await api("durum"); if (kurulu.ilk) return kayitEkrani(); ben = await api("ben"); } catch (e) { return e.kod === 401 ? girisEkrani() : girisEkrani(e.message, true); }
  if (ben.parola_degistir) return kapi("Geçici parolanızı değiştirin", h("div", { className: "kutu" }, parolaFormu(() => { basla(); })));
  if (location.hash === "#bagla" && !ben.yerel) {
    history.replaceState(null, "", "/");
    if (!(await kopruBul())) return zeka(true);
  }
  danisma();
}

// ---------------------------------------------------------------- çatı (masaüstü programın düzeni)
/** Masaüstü programın simgeleri (akil_hocasi/ui/ikonlar.py). Yalnız aşağıdaki sabit çizimler kullanılır. */
const YOL = {
  yazi: "<path d=\"M4 20h4l10-10-4-4L4 16z\"/><path d=\"M13 7l4 4\"/>",
  indir: "<path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"/>",
  ek: "<path d=\"M16 7l-7.5 7.5a2.1 2.1 0 0 0 3 3L19 10a4 4 0 0 0-5.7-5.7L6 11.6a6 6 0 0 0 8.5 8.5L20 14.5\"/>",
  bayrak: "<path d=\"M5 21V4M5 4h11l-2 4 2 4H5\"/>",
  kontrol: "<path d=\"M9 6h11M9 12h11M9 18h11\"/><path d=\"M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2\"/>",
  ay: "<path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/>",
  ekran: "<rect x=\"3\" y=\"4\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 21h8M12 17v4M7 9h5M7 12h8\"/>",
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
    h("nav", { className: "serit", "aria-label": "Ana menü" }, h("div", { className: "logo" }, h("img", { src: "/simge.png", alt: "" }), "Akıl Hocası"),
      d("danisma", "danisma", "Danışma", () => { konusma = null; danisma(); }), d("yazi", "yazi", "Yazı", () => yazi()), d("sistemler", "ekran", "Sistemler", () => sistemler()), d("gecmis", "gecmis", "Geçmiş", gecmis),
      d("zeka", "isik", "Yapay zekâ", () => zeka()),
      ben.rol === "yonetici" && d("yonetim", "yonetim", ben.bekleyen ? ["Yönetim", h("b", { className: "sayi-rozet", title: "Onay bekleyen" }, String(ben.bekleyen))] : "Yönetim", () => yonetim()), h("i"), h("button", { className: "tema", "aria-label": "Açık / koyu görünüm", onclick: temaDegistir }, ikon("ay"), "Görünüm"), d("hesap", "kisi", "Hesap", hesap)),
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
let panel = null, doldur = null, mod = "derin", turlar = [];

function danisma(kayitli, hazirSoru) {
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
      if (!ben.yerel) {
        const s = await zincirGoster({ yol: "soru", govde: { soru, konusma, mod }, mod, soru, kopruYol: "soru", kopruGovde: { soru, mod, turlar: turlar.slice(-4) } }, yer, n, sonuc);
        if (n !== nesil) return;
        konusma = s.konusma; if (s.tur) turlar.push(s.tur); if (s.soru) balon.textContent = s.soru; kutu.value = ""; boyla();
        yeniKonu.hidden = false; balon.scrollIntoView({ block: "start" }); mesgul(false); return;
      }
      const y = await api("soru", { soru, konusma, mod });
      if (n !== nesil) return;
      konusma = y.konusma; balon.textContent = y.soru; kutu.value = ""; boyla();
      await bekle(y.id, yer, n);
      if (n === nesil) { yeniKonu.hidden = false; balon.scrollIntoView({ block: "start" }); }
    } catch (e) { balon.remove(); if (!kutu.value) doldur(soru); yer.replaceWith(ileti(e.message, true), e.zeka ? hayalet("isik", "Yapay zekâ sayfasını aç", () => zeka()) : ""); }
    if (n === nesil) mesgul(false);
  } }, kutu, h("div", { className: "alt" }, h("div", { className: "segment", role: "group", "aria-label": "Araştırma türü" }, secenek("hizli", "Hızlı"), secenek("derin", "Derin araştırma")),
    yeniKonu, h("span", { className: "ipucu" }, "Enter gönderir · Shift+Enter yeni satır"), d));

  const m = cati("danisma", kayitli ? "" : "bos", akis);
  kok.querySelector(".orta").append(f);
  panel = h("aside", { className: "panel", hidden: true, "aria-label": "Kaynaklar" });
  kok.querySelector(".yigin").append(panel);
  if (!kayitli) {
    turlar = [];
    akis.append(h("div", { className: "karsilama" }, h("div", { className: "afis" }, h("img", { src: "/baykus.webp", alt: "" }), h("div", {}, h("h1", {}, `Merhaba, ${ben.ad.split(" ")[0]}! `, h("em", {}, "Bugün neye bakalım?")),
      h("p", {}, "Mevzuata dayanan, kaynağını gösteren cevaplar. Süre, kullanılan yapay zekâya göre bir dakikadan yarım saate kadar değişir."),
      h("div", { className: "kisayol" }, hayalet("yazi", "Resmî yazı hazırla", () => yazi()), hayalet("ekran", "Sistemde takıldım", () => sistemler())))),
      h("div", { className: "oneriler" }, ONERILER.map(([kat, renk, simge, soru]) => h("button", { type: "button", className: renk, "aria-pressed": "false", onclick: (o) => {
        if (d.disabled) return;
        if (kutu.value.trim().length >= 3) return f.requestSubmit();         // kullanıcının yazdığı soru gider; örnek soru hiç gönderilmez
        for (const x of o.currentTarget.parentNode.children) x.setAttribute("aria-pressed", String(x === o.currentTarget));
        kutu.placeholder = `${kat} hakkında sorunuzu yazın…`; kutu.focus();
      } }, h("strong", {}, h("i", {}, ikon(simge)), kat), h("small", {}, "Örnek: " + soru))))));
    if (hazirSoru) { doldur(hazirSoru); f.requestSubmit(); }
    return;
  }
  konusma = kayitli.id; turlar = kayitli.sorular.map((s) => s.tur).filter(Boolean);
  const n = nesil;
  for (const s of kayitli.sorular) {
    const yer = h("div");
    akis.append(h("div", { className: "balon" }, s.soru), yer);
    if (s.durum === "suruyor") { mesgul(true); bekle(s.id, yer, n).finally(() => { if (n === nesil) mesgul(false); }); }
    else sonuc(s, yer);
  }
}

const ilerleme = (metin) => h("div", { className: "kart ilerleme" }, h("strong", {}, "Araştırılıyor…"), h("p", {}, metin), h("div", { className: "cubuk" }, h("i")));

async function bekle(id, yer, n, goster = sonuc) {
  let asama = "Kaynaklar taranıyor ve cevap denetleniyor";
  const bas = Date.now(), k = ilerleme(""), p = k.querySelector("p");
  const yaz = () => { p.textContent = `${asama} · ${Math.round((Date.now() - bas) / 1000)} sn`; };
  yer.replaceChildren(k); yaz();
  const sayac = setInterval(yaz, 1000);
  let ag = 0;
  try {
    while (n === nesil) {
      let s;
      const t = Date.now();
      try { s = await api(`soru/${id}?bekle=20`); ag = 0; }
      catch (e) {
        if ((!e.ag && e.kod !== 500) || ++ag > 8) { goster({ durum: "hata", ileti: e.message + ". Cevap hazır olduğunda Geçmiş sayfasında görünür." }, yer); return; }
        await new Promise((r) => setTimeout(r, 3000)); continue;
      }
      if (n !== nesil) return;
      if (s.durum !== "suruyor") { goster(s, yer, true); return; }
      if (s.asama) { asama = s.asama; yaz(); }
      if (Date.now() - t < 2000) await new Promise((r) => setTimeout(r, 2000));   // uzun yoklama erken dönerse
    }
  } finally { clearInterval(sayac); }
}

function geriBildirim(s) {
  const yer = h("div", { className: "geri" });
  const bitti = (tur) => yer.replaceChildren(h("span", { className: "not" }, tur === "faydali" ? "Faydalı buldunuz, teşekkürler." : "Bildiriminiz yöneticiye iletildi."));
  const gonder = async (tur, aciklama) => { await api("geri", { id: s.id, tur, aciklama }); bitti(tur); };
  if (s.geri) { bitti(s.geri); return yer; }
  yer.append(hayalet("onay", "Faydalı", () => gonder("faydali").catch((e) => bildir(e.message, true)), "iyi"), hayalet("bayrak", "Yanlış / eksik bildir", () => {
    yer.replaceChildren(form([h("label", {}, "Yanlış ya da eksik olan nedir?", h("textarea", { name: "aciklama", rows: 2, maxLength: 1000, required: true }))], "Bildir", (v) => gonder("yanlis", v.aciklama)));
  }, "kotu"));
  return yer;
}

/** Sorunun ve cevabın saati ile geçen süre. */
function zamanBilgisi(s) {
  if (!s.zaman || !s.bitis || s.bitis - s.zaman < 1000) return null;       // süresi kaydedilmemiş eski cevap
  const a = new Date(s.zaman), b = new Date(s.bitis), saat = (t) => t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const gun = (t) => t.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }), sn = Math.max(0, Math.round((b - a) / 1000)), d = Math.floor(sn / 60), st = Math.floor(d / 60);
  const sure = [st && `${st} sa`, d % 60 && `${d % 60} dk`, `${sn % 60} sn`].filter(Boolean).join(" ");
  return h("p", { className: "not zaman" }, `Soruldu: ${gun(a)} ${saat(a)} · Cevaplandı: ${gun(a) === gun(b) ? "" : gun(b) + " "}${saat(b)} · Süre: `, h("strong", {}, sure));
}
/** Cevabı hangi yapay zekânın verdiği ve önce denenenler (bilgisayara kurulan sürüm). */
const kaynakZeka = (yz) => yz ? h("p", { className: "not" }, "Hazırlayan: " + yz.ad, dizi(yz.denenen).map((x) => ` · ${x.ad}: ${x.neden}`)) : null;

/** İnternette bulunanlar: resmî cevaptan ayrı bölüm; her cümle bulunduğu sayfaya bağlanır. */
function webBolumu(w, on) {
  if (!w) return null;
  const ks = dizi(w.kaynaklar), var_ = ["bulgular", "adimlar", "dikkat"].some((a) => dizi(w[a]).length);
  if (!var_) return h("p", { className: "not" }, w.hata ? ["İnternet araştırması yapılamadı: " + w.hata + ". ", /sınır|anahtar/.test(w.hata) && h("button", { className: "hayalet", type: "button", onclick: () => zeka() }, "Ücretsiz arama anahtarı gir")] : "İnternette bu soruyla ilgili kullanılabilir bilgi bulunamadı.");
  const bag = (kid) => { const k = ks.find((x) => x.kid === kid), u = guvenliAdres(k?.url); return u && h("a", { className: "atif", href: u, target: "_blank", rel: "noopener noreferrer", title: k.etiket }, `[${kid}]`); };
  const liste = (ad, tur, baslik) => dizi(w[ad]).length ? [baslik && h("h4", {}, baslik), h(tur, {}, w[ad].map((x) => h("li", {}, x.tur === "alinti" ? h("em", {}, `“${x.metin}”`) : String(x.metin), dizi(x.kaynaklar).map(bag))))] : null;
  return h("section", { className: "web" }, h("h3", {}, ikon("dis"), "İnternette bulunanlar"), h("p", { className: "not" }, on ? "İlk bulunanlar. Yapay zekâ resmî kaynakları tarıyor; denetlenmiş cevap hazır olunca bunun yerine gelecek." : "Blog ve web sitelerinden derlendi; resmî kaynak değildir. İşlem yapmadan önce doğrulayın."),
    liste("bulgular", "ul"), liste("adimlar", "ol", "Adımlar"), liste("dikkat", "ul", "Dikkat"),
    h("ul", { className: "siteler" }, ks.map((k) => h("li", {}, h("b", {}, k.kid + " "), guvenliAdres(k.url) ? h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, String(k.etiket)) : String(k.etiket), h("small", {}, " · " + k.alan + (k.resmi ? " · resmî site" : ""))))));
}

/** Aynı konudaki Sayıştay kararları: dayanak değildir, resmî sayfasına bağlanır. */
const kararBolumu = (ks) => dizi(ks).length ? h("section", { className: "web kararlar" }, h("h3", {}, ikon("panel"), "Sayıştay kararları"),
  h("p", { className: "not" }, "Benzer konudaki üniversite kararları. Cevabın dayanağı değildir; karar tarihindeki mevzuata göre verilmiştir, Daire kararı sonradan Temyiz Kurulunda değişmiş olabilir."),
  h("ul", {}, ks.map((k) => h("li", {}, h("b", {}, `${k.kurul} · ${k.tarih}`), h("br"), String(k.konu) + " ", guvenliAdres(k.url) && h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, "Kararı aç ↗"))))) : null;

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
      sinif === "gri" && webBolumu(c.web), bolum("Gerekçe", c.uygulama), bolum("Adımlar", c.adimlar, "", "ol"), sinif !== "gri" && webBolumu(c.web),
      dizi(c.belgeler).length ? h("section", {}, h("h3", {}, "Belgeler ve formlar"), h("p", { className: "cipler" }, c.belgeler.map((b) => { const ad = b.kod + (b.ad && b.ad !== b.kod ? " · " + b.ad : ""), u = guvenliAdres(b.url);
        return u ? h("a", { className: "belge", href: u, target: "_blank", rel: "noopener noreferrer" }, ad) : h("span", { className: "belge" }, ad); }))) : null, kararBolumu(c.kararlar),
      bolum(sinif === "gri" ? "En yakın hükümler" : "Dikkat", c.dikkat, "zemin-sari"),
      bolum("Değerlendirme — Akıl Hocası'nın yorumu, kesin hüküm değildir", c.degerlendirme, "zemin-gri"), bolum("Önerilen yol", c.somut_yol, "zemin-ana"),
      kaynakZeka(c.yz), zamanBilgisi(s), ks.length ? h("section", { className: "dayanak" }, h("h3", {}, "Dayanak"), ks.map((k) => h("p", {}, h("button", { type: "button", onclick: () => kaynakGoster(c, k.kid) }, h("b", {}, `[${no(k.kid)}] `), String(k.etiket)),
        guvenliAdres(k.url) && h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, "Kaynağa git ↗")))) : null].filter(Boolean),
    ayrinti, h("div", { className: "araclar" }, kopya, ks.length ? hayalet("panel", "Kaynakları göster", () => kaynakGoster(c, ks[0].kid)) : "",
      hayalet("yazi", "Yazıya dönüştür", () => yazi(null, { tur: "gorus", talimat: c.soru ?? s.soru })),
      dusunce.length ? hayalet("isik", "Nasıl düşündüm", () => { ayrinti.hidden = !ayrinti.hidden; }) : ""), s.id ? geriBildirim(s) : ""));
  if (yeni && ks.length && matchMedia("(min-width:1000px)").matches) kaynakGoster(c);
}

// ---------------------------------------------------------------- Sistemler: EBYS, MYS, KBS… için adım adım yardım
const RENK = ["mevzuat", "maas", "tasinir", "satinalma", "yazisma", "harcirah"];
const sistemRengi = { SGK: 4, YOKSIS: 1, PBS: 3, EKAP: 2 };
const afis = (simge, baslik, metin, ...ek) => h("div", { className: "afis dar" }, h("i", {}, ikon(simge)), h("div", {}, h("h1", {}, baslik), h("p", {}, metin), ek));

async function sistemler(secili) {
  const m = cati("sistemler", "", afis("ekran", "Sistem Rehberi", "Hangi ekranda takıldınız? Adımlar resmî kullanım kılavuzlarından ve internet araştırmasından, kaynağıyla gelir. Program bu sistemlere bağlanmaz, işlemi siz yaparsınız."));
  const v = await yukle(m, async () => Promise.all([fetch("/sistemler.json").then((r) => r.json()), api("rehber").catch(() => [])]));
  if (!v) return;
  const [liste, canli] = v, bilgi = Object.fromEntries(canli.map((x) => [x.kimlik, x]));
  const kart = h("div"), izgara = h("div", { className: "sistemler" });
  const ac = (s, i) => {
    const b = bilgi[s.kimlik], sor = (is) => danisma(null, `${s.anilis} üzerinde ${is} işlemi nasıl yapılır?`);
    for (const x of izgara.children) x.setAttribute("aria-pressed", String(x.dataset.k === s.kimlik));
    kart.replaceChildren(h("div", { className: "kart sistem " + RENK[(sistemRengi[s.kimlik] ?? i) % 6] }, h("h2", {}, s.ad), h("p", { className: "not" }, "İşleten: " + s.sahip + (s.kullananlar.length ? " · Kullananlar: " + s.kullananlar.join(", ") : "")),
      form([alan("Ne yapmak istiyorsunuz?", { name: "is", minLength: 3, maxLength: 300, placeholder: "ör. kurum dışı evrak yazma" })], "Adımları göster", (g) => { sor(g.is.trim()); }),
      b?.islemler?.length ? [h("h3", {}, "Kılavuzlardaki işlemler"), h("div", { className: "islemler" }, b.islemler.map((x) => h("button", { type: "button", onclick: () => sor("“" + x + "”") }, x)))] : "",
      guvenliAdres(s.adres) && h("p", { className: "araclar" }, h("a", { className: "belge", href: s.adres, target: "_blank", rel: "noopener noreferrer" }, "Resmî giriş sayfasını aç ↗"))));
    kart.scrollIntoView({ block: "nearest" });
  };
  liste.forEach((s, i) => izgara.append(h("button", { type: "button", className: RENK[(sistemRengi[s.kimlik] ?? i) % 6], "data-k": s.kimlik, onclick: () => ac(s, i) }, h("strong", {}, s.kisa), h("span", {}, s.ad.replace(/\s*\(.*$/, "")),
    bilgi[s.kimlik]?.kilavuz ? h("small", {}, bilgi[s.kimlik].kilavuz + " kılavuz") : "")));
  m.append(izgara, kart);
}

// ---------------------------------------------------------------- Yazı: resmî yazı taslağı
const YAZI_TUR = { cevap: "Gelen yazıya cevap", bilgi_isteme: "Bilgi / belge isteme", gorus: "Görüş bildirme", talep: "Talep / teklif (üst makama)", duyuru: "Duyuru / dağıtımlı yazı", ek_gonderme: "Ek gönderme (üst yazı)", olur: "Olur (onay) yazısı" };
const MAKAM = { "": "Otomatik (muhataba göre)", ust: "Üst makama", ayni: "Aynı düzey makama", alt: "Alt makama", karisik: "Hem üst hem alt makama", kisi: "Gerçek kişiye" };
const PROFIL = [["idare", "İdare adı", "TOKAT GAZİOSMANPAŞA ÜNİVERSİTESİ"], ["birim", "Birim adı", "ör. Personel Daire Başkanlığı"], ["imza_on_unvan", "İmza: akademik unvan", "ör. Prof. Dr. (yoksa boş)"], ["imza_ad", "İmza: ad", ""], ["imza_soyad", "İmza: soyad", ""],
  ["imza_unvan", "İmza: unvan", "ör. Daire Başkanı"], ["yetki", "Yetki devri / vekâlet", "ör. Rektör a."], ["dosya_kodu", "Standart dosya planı kodu", "ör. 903.02"], ["adres", "Adres", ""], ["telefon", "Telefon", ""], ["eposta", "E-posta", ""], ["kep", "KEP adresi", ""], ["internet", "İnternet adresi", ""],
  ["bilgi_ad", "Bilgi için: ad soyad", ""], ["bilgi_unvan", "Bilgi için: unvan", ""], ["bilgi_telefon", "Bilgi için: telefon", ""]];
const secim = (ad, etiket, sec, deger) => h("label", {}, etiket, h("select", { name: ad }, Object.entries(sec).map(([k, v]) => h("option", { value: k, selected: k === deger }, v))));
const satirli = (ad, etiket, ipucu, satir = 2) => h("label", {}, etiket, h("textarea", { name: ad, rows: satir, placeholder: ipucu, maxLength: ad === "gelen" ? 20000 : 4000 }));

function yazi(kayitli, hazir = {}) {
  const m = cati("yazi", "genis", afis("yazi", "Resmî Yazı Hazırlama", "Resmî Yazışma Yönetmeliğine göre TASLAK hazırlar. Sayı, tarih ve e-imzayı EBYS verir.",
    h("div", { className: "kisayol" }, hayalet("kisi", "Birim profili", () => profilEkrani()))));
  const sonucYeri = h("div", { className: "kart bosyazi" }, h("p", { className: "not" }, "Taslak burada görünecek."));
  const gelen = satirli("gelen", "Gelen yazı", "Gelen yazının metnini yapıştırın ya da Word / PDF seçin. Yeni yazı için boş bırakın.", 5), gelenKutu = gelen.querySelector("textarea");
  const dosya = h("input", { type: "file", accept: ".docx,.pdf,.txt", hidden: true, onchange: async () => {
    const d = dosya.files[0]; dosya.value = "";
    if (!d) return;
    if (d.size > 5_000_000) return bildir("Dosya en çok 5 MB olabilir", true);
    dugme.disabled = true; dugme.querySelector("span").textContent = "Okunuyor…";
    try {
      if (/\.txt$/i.test(d.name)) gelenKutu.value = (await d.text()).slice(0, 20000);
      else {
        if (await kopruBul()) gelenKutu.value = (await kopruCagir("metin", new Blob([d]))).metin;      // dosya bilgisayardan çıkmadan okunur
        else {
          const y = await fetch("/api/metin", { method: "POST", headers: { "content-type": "application/octet-stream" }, body: d }), v = await y.json();
          if (!y.ok) throw new Error(v.hata);
          gelenKutu.value = v.metin;
        }
      }
    } catch (e) { bildir(e.message || "Dosya okunamadı", true); }
    dugme.disabled = false; dugme.querySelector("span").textContent = "Word / PDF seç";
  } });
  const dugme = hayalet("ek", "Word / PDF seç", () => dosya.click());
  const olur = h("div", { className: "iki", hidden: true }, alan("Oluru verecek: ad soyad", { name: "olur_ad", required: false }), alan("Unvanı", { name: "olur_unvan", required: false, placeholder: "ör. Rektör" }));
  const dagitim = h("div", { className: "iki", hidden: true }, satirli("geregi", "Gereği", "Her satıra bir makam"), satirli("bilgi", "Bilgi", "Her satıra bir makam"));
  const tur = secim("tur", "Yazı türü", YAZI_TUR, hazir.tur ?? "cevap");
  tur.querySelector("select").addEventListener("change", (o) => { olur.hidden = o.target.value !== "olur"; });
  const n = nesil, satirlar = (x) => String(x ?? "").split("\n").map((y) => y.trim()).filter(Boolean);
  const f = form([tur, gelen, h("p", { className: "dosya" }, dugme, dosya),
    satirli("talimat", "Ne yazılsın?", "Birimin cevabı, görüşü ya da istenen husus. Tarih ve sayıları buraya yazın; program kendisi uydurmaz.", 4),
    alan("Muhatap", { name: "muhatap", required: false, maxLength: 300, placeholder: "Gelen yazıdan alınır; ör. Strateji Geliştirme Daire Başkanlığı" }),
    h("details", {}, h("summary", {}, "Ayrıntılar: makam, ekler, dağıtım, ivedilik"), h("div", {}, h("div", { className: "iki" }, alan("Muhatabın birimi", { name: "muhatap_birim", required: false }), secim("makam", "Makam", MAKAM, "")),
      satirli("ekler", "Ekler", "Her satıra bir ek: Personel listesi (2 sayfa)"),
      h("label", { className: "sec" }, h("input", { type: "checkbox", name: "dagitimli", onchange: (o) => { dagitim.hidden = !o.target.checked; } }), "Dağıtımlı yazı"), dagitim,
      h("div", { className: "iki" }, secim("ivedilik", "İvedilik", { "": "Yok", ACELE: "ACELE", "GÜNLÜDÜR": "GÜNLÜDÜR" }, ""), alan("Cevap süresi", { name: "cevap_suresi", required: false, placeholder: "ör. 20.01.2027 tarihine kadar" })))),
    olur, h("label", { className: "sec" }, h("input", { type: "checkbox", name: "arastir", checked: true }), "Mevzuat dayanağını araştır (daha uzun sürer)"),
  ], "Taslağı hazırla", async (v) => {
    if (!v.gelen.trim() && !v.talimat.trim()) throw new Error("Gelen yazıyı ya da ne yazılacağını girin");
    sonucYeri.replaceChildren(ilerleme("Yazı hazırlanıyor")); sonucYeri.scrollIntoView({ block: "nearest" });
    try {
      const istek = { ...v, dagitimli: !!v.dagitimli, arastir: !!v.arastir, geregi: satirlar(v.geregi), bilgi: satirlar(v.bilgi), ekler: satirlar(v.ekler) };
      if (!ben.yerel) {
        const soru = "Yazı: " + (v.talimat || v.gelen).trim().replace(/\s+/g, " ").slice(0, 72);
        await zincirGoster({ yol: "yazi", govde: istek, mod: "yazi", soru, kopruYol: "yazi", kopruGovde: { istek: { ...istek, profil: await api("profil") } } }, sonucYeri, n, yaziSonucu);
        return;
      }
      const y = await api("yazi", istek);
      await bekle(y.id, sonucYeri, n, yaziSonucu);
    } catch (e) { sonucYeri.replaceChildren(h("p", { className: "not" }, "Taslak hazırlanamadı.")); throw e; }
  });
  if (hazir.talimat) f.querySelector("[name=talimat]").value = hazir.talimat;
  m.append(h("div", { className: "yazi" }, h("div", { className: "kart" }, f), sonucYeri));
  const s = kayitli?.sorular?.at(-1);
  if (s) { if (s.durum === "suruyor") bekle(s.id, sonucYeri, n, yaziSonucu); else yaziSonucu(s, sonucYeri); sonucYeri.scrollIntoView({ block: "nearest" }); }
}

const KONTROL = { hata: ["Hata", "kotu"], uyari: ["Uyarı", "uyari"], bilgi: ["Bilgi", ""], tamam: ["Tamam", "iyi"] };
function yaziSonucu(s, yer) {
  if (s.durum === "hata") { yer.replaceChildren(ileti(s.ileti, true)); return; }
  const c = s.cevap, p = c.sayfa, say = (d) => dizi(c.kontrol).filter((k) => k.durum === d).length, sat = (x, sinif) => dizi(x).length ? h("div", { className: sinif }, x.map((y) => h("p", {}, String(y)))) : null;
  const kagit = h("div", { className: "kagit" }, h("span", { className: "taslak" }, "TASLAK"), p.ivedilik && h("strong", { className: "ivedi" }, p.ivedilik), sat(p.baslik, "orta-yazi"),
    h("div", { className: "sayi" }, h("p", {}, "Sayı : " + p.sayi), h("p", {}, p.tarih)), h("p", {}, "Konu : " + p.konu), sat(p.muhatap, "orta-yazi muhatap"),
    dizi(p.ilgi).length ? h("div", { className: "ilgi" }, h("p", {}, "İlgi :"), h("div", {}, p.ilgi.map((x) => h("p", {}, String(x))))) : null, sat(p.paragraflar, "govde"), sat(p.imza, "imza"),
    dizi(p.olur).length ? h("div", { className: "olur" }, h("p", {}, "OLUR"), p.olur.map((x) => h("p", {}, String(x)))) : null, sat(p.ekler, "ekler"),
    dizi(p.geregi).length || dizi(p.bilgi).length ? h("div", { className: "ekler" }, h("p", {}, "DAĞITIM"), dizi(p.geregi).length ? [h("p", {}, "Gereği:"), p.geregi.map((x) => h("p", {}, x))] : "", dizi(p.bilgi).length ? [h("p", {}, "Bilgi:"), p.bilgi.map((x) => h("p", {}, x))] : "") : null,
    dizi(p.alt_sol).length || dizi(p.alt_sag).length ? h("div", { className: "iletisim" }, sat(p.alt_sol, ""), sat(p.alt_sag, "")) : null);
  const kontrolListesi = h("ul", { className: "kontrol" }, dizi(c.kontrol).toSorted((a, b) => Object.keys(KONTROL).indexOf(a.durum) - Object.keys(KONTROL).indexOf(b.durum)).map((k) => h("li", {}, rozet(KONTROL[k.durum] ?? KONTROL.bilgi), h("div", {}, h("strong", {}, k.baslik), h("small", {}, k.madde), h("p", {}, k.mesaj)))));
  const metin = h("textarea", { name: "metin", rows: 14, required: true, maxLength: 20000 }); metin.value = dizi(p.paragraflar).join("\n\n");
  const duzen = form([alan("Konu", { name: "konu", value: p.konu, maxLength: 300 }), h("label", {}, "Metin", h("small", {}, "Paragrafları boş satırla ayırın."), metin)], "Kaydet ve yeniden denetle", async (v) => {
    if (!ben.yerel && await kopruBul()) {
      const y = await kopruCagir("denetle", { cevap: c, ...v });
      yaziSonucu(await api("kaydet", { soru: s.soru, mod: "yazi", cevap: { ...y.cevap, yz: c.yz }, yerine: s.id }), yer); return;
    }
    yaziSonucu(await api(`yazi/${s.id}/denetle`, v), yer);
  });
  const dusunce = h("div", {}, dizi(c.dusunce).map((x) => h("p", {}, String(x))), dizi(c.dayanaklar).length ? h("h3", {}, "Dayanaklar") : "", dizi(c.dayanaklar).map((x) => h("p", {}, String(x.etiket) + " ", guvenliAdres(x.url) && h("a", { href: x.url, target: "_blank", rel: "noopener noreferrer" }, "Kaynağa git ↗"))),
    dizi(c.cikarilanlar).length ? h("h3", {}, "Kaynağı bulunamadığı için çıkarılan cümleler") : "", dizi(c.cikarilanlar).map((x) => h("p", {}, `${x.metin} — ${x.neden}`)));
  const S = { "Önizleme": kagit, "Düzenle": duzen, "EBYS metni": h("pre", {}, c.ebys), [`Kontrol (${say("hata") + say("uyari")})`]: kontrolListesi, "Nasıl düşündüm": dusunce };
  const govde = h("div", { className: "yazi-govde" }, kagit);
  const sekme = h("div", { className: "sekmeler" }, Object.entries(S).map(([ad, e], i) => h("button", { type: "button", "aria-current": i === 0 && "page", onclick: (o) => { for (const x of sekme.children) x.removeAttribute("aria-current"); o.currentTarget.setAttribute("aria-current", "page"); govde.replaceChildren(e); } }, ad)));
  const kopya = hayalet("kopyala", "EBYS metnini kopyala", async () => { const y = kopya.querySelector("span"); try { await navigator.clipboard.writeText(c.ebys); y.textContent = "Kopyalandı"; } catch { y.textContent = "Kopyalanamadı"; } setTimeout(() => { y.textContent = "EBYS metnini kopyala"; }, 2000); });
  const word = h("button", { type: "button", className: "birincil", onclick: () => {
    const a = h("a", { href: URL.createObjectURL(new Blob([Uint8Array.from(atob(c.word), (x) => x.charCodeAt(0))], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })), download: (p.konu || "Resmî yazı").replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 60) + " - TASLAK.docx" });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } }, ikon("indir"), "Word olarak indir");
  yer.className = "kart";
  yer.replaceChildren(h("p", { className: "cipler" }, h("span", { className: "rozet " + (say("hata") ? "kotu" : "yesil") }, ikon(say("hata") ? "uyari" : "onay"), say("hata") ? say("hata") + " hata var" : "Hata yok"), say("uyari") ? h("span", { className: "guven sari" }, say("uyari") + " uyarı") : "", h("small", {}, String(c.tur_ad))), kaynakZeka(c.yz) ?? "", zamanBilgisi(s) ?? "",
    dizi(c.eksikler).length ? h("section", { className: "zemin-sari" }, h("strong", {}, "Tamamlanacak: "), c.eksikler.join("; ")) : "", sekme, govde, h("div", { className: "araclar" }, word, kopya));
}

async function profilEkrani() {
  const m = cati("yazi", "", afis("kisi", "Birim profili", "Yazının başlığına, imza bölümüne ve sayfa altına girer. Bir kez doldurun; program bu bilgileri uydurmaz.")), p = await yukle(m, () => api("profil"));
  if (!p) return;
  m.append(h("div", { className: "kart" }, form([h("div", { className: "iki" }, PROFIL.map(([k, ad, ipucu]) => alan(ad, { name: k, value: p[k] ?? "", placeholder: ipucu, required: false, maxLength: 200 })),
    secim("yazi_tipi", "Yazı tipi", { "Times New Roman": "Times New Roman", Arial: "Arial" }, p.yazi_tipi)), h("label", { className: "sec" }, h("input", { type: "checkbox", name: "logo", checked: !!p.logo }), "Antette kurum logosu kullanılıyor"),
  ], "Profili kaydet", async (v) => { await api("profil", { ...v, logo: !!v.logo }); yazi(); bildir("Birim profili kaydedildi"); })));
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
    ikon(k.cesit === "yazi" ? "yazi" : "danisma"), h("button", { className: "ana", onclick: async () => { try { const c = await api("konusma/" + k.id); if (c.cesit === "yazi") yazi(c); else danisma(c); } catch (e) { bildir(e.message, true); } } }, k.baslik, h("small", {}, tarih(k.guncelleme))),
    onayliDugme("Sil", "Silinsin mi?", async () => { await api(`konusma/${k.id}/sil`, {}); if (konusma === k.id) konusma = null; gecmis(); })))));
}
function hesap() {
  cati("hesap", "", h("h1", {}, "Hesap"), h("div", { className: "kutu" }, h("p", {}, h("strong", {}, ben.ad), h("br"), ben.eposta, ben.birim && [h("br"), ben.birim]),
    h("button", { onclick: temaDegistir }, "Açık / koyu görünüm"), " ", h("button", { onclick: async () => { try { await api("cikis", {}); } catch { /* oturum zaten kapalı olabilir */ } ben = null; konusma = null; girisEkrani("Çıkış yapıldı"); } }, "Çıkış yap")),
  h("div", { className: "kutu" }, h("h2", {}, "Parola değiştir"), parolaFormu(() => "Parolanız değişti; öbür cihazlardaki oturumlar kapatıldı")));
}

// ---------------------------------------------------------------- yapay zekâ sırası (bilgisayara kurulan sürüm)
const ZEKA = { modal: ["Modal", "Kendi eğittiğimiz model bulutta çalışır. Cevap yaklaşık 1 dakika."], gemini: ["Gemini", "Google'ın ücretsiz yapay zekâsı, kendi anahtarınızla. Soru Google'a gider."],
  yerel: ["Bu bilgisayar", "Model bilgisayarda çalışır, internet istemez. Cevap 15–30 dakika sürebilir."] };
/** Sayfanın verisi: sitede sıra hesapta, anahtarlar ve model bu bilgisayarda durur; kurulan kopyada hepsi yereldedir. */
/** "Bu bilgisayar" satırının durumu: indirme yüzdesi ya da hata, düz "kurulu değil" yerine görünür. */
const yerelDurum = (m, hazir, neden) => hazir ? neden : m?.kurulum || (m?.hata ? "indirme tamamlanamadı" : m?.eksik?.length && !m.kurulu ? "model indirilmemiş" : neden);
async function zekaVerisi() {
  if (ben.yerel) { const v = await api("zeka"), y = v.sira.find((x) => x.tur === "yerel"); y.durum = yerelDurum(v.model, y.hazir, y.durum); return v; }
  const [z, k] = await Promise.all([api("zeka"), kopruBul()]);
  const bilgi = { modal: [z.modal.hazir, z.modal.durum], gemini: k ? [k.hazir.gemini, k.neden.gemini] : [false, "bu bilgisayar bağlı değil"], yerel: k ? [k.hazir.yerel, yerelDurum(k.model, k.hazir.yerel, k.neden.yerel)] : [false, "bu bilgisayar bağlı değil"] };
  return { ...z, sira: z.sira.map((t) => ({ tur: t, acik: !z.kapali.includes(t), hazir: bilgi[t][0], durum: bilgi[t][1] })), bagli: !!k, gemini_var: k?.gemini_var, arama_var: k?.arama_var, model: k?.model };
}
/** Bu bilgisayar henüz bağlı değil: tek dosya indirilir; kurulum yapay zekâ modelini de kendisi indirir. */
function baglaKutusu(v) {
  const bagla = async (o) => {
    const d = o.currentTarget; d.disabled = true; d.textContent = "Bağlanılıyor… Tarayıcı izin sorarsa “İzin ver” deyin";
    if (await kopruBul(true)) { await zeka(); bildir("Bu bilgisayar bağlandı"); }
    else { d.disabled = false; d.textContent = "Bu bilgisayarı bağla"; bildir("Bağlanamadı. Kurulum bitti mi, sağ alttaki baykuş simgesi görünüyor mu bakın. Tarayıcı izin sormuyorsa Chrome ya da Edge kullanın.", true); }
  };
  if (!windowsMu) return h("div", { className: "kutu" }, h("h2", {}, "Yapay zekâyı bilgisayarınıza kurun"), h("p", {}, "Yapay zekâ modeli Windows bilgisayara kurulur. Bu sayfayı o bilgisayarda açın."));
  return h("div", { className: "kutu" }, h("h2", {}, "Yapay zekâyı bu bilgisayara kurun"), h("ol", { className: "adimlar" },
    h("li", {}, v.kurulum_adresi ? h("a", { className: "indir", href: v.kurulum_adresi, target: "_blank", rel: "noopener noreferrer" }, "Modeli bilgisayara indir") : h("em", {}, "Kurulum dosyasının bağlantısını yönetici henüz eklemedi (Yönetim › Ayarlar).")),
    h("li", {}, "İnen dosyayı çalıştırın. Gerekli parçaları kurar, yapay zekâ modelini (yaklaşık 3,4 GB) kendisi indirir."),
    h("li", {}, h("button", { type: "button", onclick: bagla }, "Bu bilgisayarı bağla"))),
    h("p", { className: "not" }, "Bir kez yapılır. 8 GB bellek ve 7 GB boş disk gerekir. Model bilgisayarınızda çalışır; internet araştırmasını kapatırsanız sorunuz dışarı gitmez."));
}
const surumTarihi = (k) => { const t = /(\d{4})(\d{2})(\d{2})$/.exec(k ?? ""); return t ? `${t[3]}.${t[2]}.${t[1]}` : ""; };
/** Kurulu modelin sürümü, yeni sürüm bilgisi ve Modal'daki modelle eşleşme. */
function surumBilgisi(m, modal) {
  if (!m.surum) return "";
  return [h("p", {}, "Model sürümü: ", h("strong", {}, surumTarihi(m.surum)), " ", rozet(m.yeni ? ["Yeni sürüm var: " + surumTarihi(m.yeni), "uyari"] : ["Güncel", "iyi"])),
    modal && h("p", { className: "not" }, modal === m.surum ? "Modal da aynı modeli kullanıyor." : `Modal'daki model farklı: ${surumTarihi(modal) || modal}. Aynı soruya biraz farklı cevap verebilirler.`)];
}
async function zeka(otomatik) {
  const m = cati("zeka", "", afis("isik", "Yapay zekâ sırası", "Sorunuz önce 1. sıradakine gider. Çalışmazsa ya da cevabı bulamazsa sıradakine geçilir. Sırayı oklarla değiştirin.")), v = await yukle(m, zekaVerisi);
  if (!v) return;
  const yerelde = ben.yerel || v.bagli, pc = (uc, g) => ben.yerel ? api("zeka/" + uc, g) : kopruCagir(uc, g, 60_000);
  const yaz = async (d) => { try { await api("zeka", { sira: v.sira.map((x) => x.tur), kapali: v.sira.filter((x) => !x.acik).map((x) => x.tur), gemini_yazi: v.gemini_yazi, yerel_yine: v.yerel_yine, web: v.web, ...d }); await zeka(); } catch (e) { bildir(e.message, true); } };
  const tasi = (i, y) => { const s = v.sira.map((x) => x.tur); [s[i], s[i + y]] = [s[i + y], s[i]]; return yaz({ sira: s }); };
  const ok = (metin, ad, i, y) => h("button", { type: "button", "aria-label": `${ad}: ${y < 0 ? "yukarı" : "aşağı"} taşı`, disabled: !v.sira[i + y], onclick: () => tasi(i, y) }, metin);
  m.append(...[h("ol", { className: "liste zeka" }, v.sira.map((x, i) => { const [ad, metin] = ZEKA[x.tur]; return h("li", { className: x.acik ? "" : "kapali" }, h("b", { className: "sira-no" }, String(i + 1)),
    h("div", { className: "ana" }, h("strong", {}, ad), h("small", {}, metin)), rozet(x.acik ? [x.durum, x.hazir ? "iyi" : "uyari"] : ["Kapalı", ""]), ok("↑", ad, i, -1), ok("↓", ad, i, 1),
    h("button", { type: "button", "aria-pressed": String(x.acik), onclick: () => { x.acik = !x.acik; return yaz({}); } }, x.acik ? "Kapat" : "Aç")); })),
  yerelde ? "" : baglaKutusu(v),
  yerelde && v.model.eksik.length && !v.model.kurulu && !v.model.kurulum ? h("div", { className: "kutu" }, h("h2", {}, "Son adım: yapay zekâ modelini indirin"),
    h("p", {}, "Program kuruldu, ama model henüz bu bilgisayara inmemiş. Yaklaşık 3,4 GB; indirme yarım kaldıysa kaldığı yerden sürer."), v.model.hata ? ileti(v.model.hata, true) : "",
    h("button", { type: "button", className: "birincil", onclick: async () => { try { await pc("model", {}); await zeka(); } catch (e) { bildir(e.message, true); } } }, "Modeli indir ve kur")) : "",
  yerelde && h("div", { className: "kutu" }, h("h2", {}, "Gemini anahtarı"), h("p", {}, "Kendi Google hesabınızla ücretsiz alınır: ", h("a", { href: "https://aistudio.google.com/apikey", target: "_blank", rel: "noopener noreferrer" }, "anahtar sayfasını aç ↗"), " Anahtar bu bilgisayarda şifreli saklanır."),
    h("p", { className: "not" }, "Ücretsiz Gemini'de Google gönderilen metinleri ürünlerini geliştirmek için kullanır ve görevlileri okuyabilir. TC ve IBAN gizlenerek gönderilir; ad, sicil no gibi bilgileri siz yazmayın."),
    form([alan(v.gemini_var ? "Yeni anahtar" : "Anahtar", { name: "anahtar", type: "password", autocomplete: "off", minLength: 20, maxLength: 200 })], "Dene ve kaydet", async (g) => { await pc("gemini", g); await zeka(); bildir("Gemini anahtarı çalışıyor ve kaydedildi"); }),
    v.gemini_var ? h("p", { className: "araclar" }, onayliDugme("Anahtarı sil", "Silinsin mi?", async () => { await pc("gemini", { anahtar: "" }); await zeka(); })) : ""),
  yerelde && h("div", { className: "kutu" }, h("h2", {}, "Bu bilgisayardaki yapay zekâ"), h("p", {}, v.model.kurulum || ((v.model.kullanilan ? `Çalışan model: ${v.model.kullanilan}. ` : "") + (v.model.eksik.length ? `Bir kez indirilecek: ${v.model.eksik.map((x) => `${x.ad} (~${x.gb.toLocaleString("tr-TR")} GB)`).join(", ")}` : v.model.kurulu ? "Model kurulu." : "Bu bilgisayara uygun model bulunamadı."))),
    surumBilgisi(v.model, v.modal?.model), v.model.hata ? ileti("Kurulum tamamlanamadı: " + v.model.hata, true) : "",
    v.model.eksik.length && !v.model.kurulum ? h("button", { type: "button", className: "birincil", onclick: async () => { try { await pc("model", {}); await zeka(); } catch (e) { bildir(e.message, true); } } }, v.model.yeni ? "Yeni sürümü indir ve kur" : "Modeli indir ve kur") : ""),
  h("div", { className: "kutu" }, h("h2", {}, "İnternet araştırması"), h("label", { className: "sec" }, h("input", { type: "checkbox", checked: v.web, onchange: (o) => yaz({ web: o.target.checked }) }), "Danışma ve Sistemler'de internette de araştır"),
    h("p", { className: "not" }, "Önce internet aranır, bulunanlar hemen gösterilir; sonra yapay zekâ bunları okuyup cevabın yanında ayrı bölümde, kaynağıyla yazar. Hızlı cevapta yalnız kısa alıntılar verilir. Soru, TC ve IBAN gizlenerek Tavily arama hizmetine gider."),
    yerelde && h("p", {}, v.arama_var ? "Kendi anahtarınız kayıtlı (ayda 1.000 ücretsiz arama)." : "Anahtarsız çalışır; sınır dolarsa ücretsiz anahtar alın (ayda 1.000 arama): ", !v.arama_var && h("a", { href: "https://app.tavily.com", target: "_blank", rel: "noopener noreferrer" }, "app.tavily.com ↗")),
    !yerelde ? "" : v.arama_var ? onayliDugme("Anahtarı sil", "Silinsin mi?", async () => { await pc("arama", { anahtar: "" }); await zeka(); })
      : form([alan("Arama anahtarı (isteğe bağlı)", { name: "anahtar", type: "password", autocomplete: "off", minLength: 20, maxLength: 200 })], "Dene ve kaydet", async (g) => { await pc("arama", g); await zeka(); bildir("Arama anahtarı çalışıyor ve kaydedildi"); })),
  h("div", { className: "kutu" }, h("h2", {}, "Seçenekler"), h("label", { className: "sec" }, h("input", { type: "checkbox", checked: v.yerel_yine, onchange: (o) => yaz({ yerel_yine: o.target.checked }) }), "Bulut cevabı bulamazsa bu bilgisayar da denesin (15–30 dakika sürebilir)"),
    h("label", { className: "sec" }, h("input", { type: "checkbox", checked: v.gemini_yazi, onchange: (o) => yaz({ gemini_yazi: o.target.checked }) }), "Resmî yazılar için de Gemini kullanılsın (gelen yazının metni Google'a gider)")),
  ben.rol === "yonetici" ? h("p", { className: "not" }, "Modal hesapları: ", h("button", { type: "button", onclick: () => yonetim("motorlar") }, "Hesapları aç")) : ""].filter(Boolean));
  const n = nesil;
  if (otomatik) kok.querySelector(".adimlar")?.scrollIntoView({ block: "center" });
  if (v.model?.kurulum) setTimeout(() => { if (n === nesil && !kok.querySelector("input:focus")) zeka(); }, 5000);
}

// ---------------------------------------------------------------- yönetim
const NEDEN = { "": ["Kullanımda", "iyi"], kapali: ["Kapalı", ""], kota_dolu: ["Kredi sınırında", "uyari"], dinleniyor: ["Hata verdi, 5 dk bekletiliyor", "uyari"],
  eski_surum: ["Eski sürüm, güncellenmeli", "uyari"], surum_uyumsuz: ["Hazırlık yenilenmeli", "uyari"], hazirlanmamis: ["Kurulum tamamlanmamış", "uyari"],
  anahtar_hatali: ["Anahtar hatalı", "kotu"], ulasilamiyor: ["Ulaşılamıyor", "kotu"], bilinmiyor: ["Denetlenmedi", ""], tur_hazir_degil: ["Bu tür henüz desteklenmiyor", ""] };
const DURUM = { bekliyor: ["Onay bekliyor", "uyari"], aktif: ["Aktif", "iyi"], donduruldu: ["Donduruldu", "kotu"] };
const rozet = ([metin, tur]) => h("span", { className: "rozet " + tur }, metin);

function yonetim(sekme = "kullanicilar") {
  const S = { kullanicilar: ["Kullanıcılar", kullanicilar], motorlar: ["Modal hesapları", motorlar], geri: ["Bildirimler", geriler], ayarlar: ["Ayarlar", ayarlar], kayitlar: ["Kayıtlar", kayitlar] };
  const m = cati("yonetim", "", h("nav", { className: "sekmeler" }, Object.entries(S).map(([k, [ad]]) => h("button", { onclick: () => yonetim(k), "aria-current": k === sekme && "page" }, ad))));
  return S[sekme][1](m);
}

async function kullanicilar(m) {
  const v = await yukle(m, () => api("yonetim/kullanicilar")); if (!v) return;
  ben.bekleyen = v.filter((k) => k.durum === "bekliyor").length;
  const rz = kok.querySelector(".sayi-rozet"); if (rz) { rz.textContent = ben.bekleyen; rz.hidden = !ben.bekleyen; }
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
async function geriler(m) {
  const v = await yukle(m, () => api("yonetim/geri")); if (!v) return;
  if (!v.length) { m.append(h("p", { className: "not" }, "Yanlış ya da eksik bildirilen cevap yok.")); return; }
  m.append(h("ul", { className: "liste" }, v.map((x) => h("li", {}, h("div", { className: "ana" }, h("strong", {}, x.metin), h("small", {}, `${x.ad} · ${tarih(x.zaman)}`), h("p", {}, x.aciklama))))));
}
async function ayarlar(m) {
  const v = await yukle(m, () => api("yonetim/motorlar")); if (!v) return;
  m.append(h("div", { className: "kutu" }, form([
    !ben.yerel && h("label", {}, "Hesap sırası", h("select", { name: "dagitim" }, h("option", { value: "sira", selected: v.dagitim === "sira" }, "Her girişte sıradaki hesap"),
      h("option", { value: "uyanik", selected: v.dagitim === "uyanik" }, "Önce açık olan hesap (kredi tasarrufu)"))),
    alan("Kişi başı günlük soru sınırı", { name: "gunluk_soru", type: "number", min: 1, max: 1000, value: v.gunluk_soru }),
    !ben.yerel && alan("Kurulum dosyasının bağlantısı", { name: "kurulum_adresi", type: "url", required: false, maxLength: 500, value: v.kurulum_adresi ?? "", placeholder: "https://…" }, "“Modeli bilgisayara indir” düğmesi bunu açar. Google Drive paylaşım bağlantısı da olur."),
  ], "Ayarları kaydet", async (g) => { await api("yonetim/ayarlar", g); return "Ayarlar kaydedildi"; })));
}
const OLAY = { kayit: "Kayıt oldu", ilk_yonetici: "İlk yönetici hesabı açıldı", giris: "Giriş yaptı", hatali_giris: "Hatalı giriş denemesi", parola_degisti: "Parolasını değiştirdi",
  kullanici_onayla: "Kullanıcı onayladı", kullanici_dondur: "Kullanıcı dondurdu", kullanici_sil: "Kullanıcı sildi", kullanici_parola: "Geçici parola verdi", kullanici_yonetici: "Yöneticilik verdi", kullanici_personel: "Yöneticiliği aldı", motor_kaydet: "Modal hesabı kaydetti", motor_sil: "Modal hesabı sildi", ayar: "Ayar değiştirdi" };
async function kayitlar(m) {
  const v = await yukle(m, () => api("yonetim/kayitlar")); if (!v) return;
  m.append(h("ul", { className: "liste" }, v.map((k) => h("li", {}, h("div", { className: "ana" }, `${k.ad ?? "Bilinmeyen kişi"}: ${OLAY[k.olay] ?? k.olay}`), h("small", { className: "not" }, tarih(k.zaman))))));
}

if (location.hash === "#kurulum") kayitEkrani(); else basla();
