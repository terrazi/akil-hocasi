/* Sınav Değerlendirme — web sürümünün giriş kapısı.
   Program açılmadan önce hesabı doğrular, telefon ya da bilgisayar alt hesabını belirler, sınavların bu cihazda
   nerede saklanacağını ayarlar ve iki alt hesapta ortak olan ayarları (şablon, logolar, not kuralları, tanımlama
   bilgileri) sunucuyla eşitler.  Sınavlar, öğrenci listeleri ve kâğıt görüntüleri hiçbir zaman sunucuya gitmez.
   mobil.js, window.SD_GATE'i çağırır ve dönen bilgiyle programı başlatır. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const hexBytes = (h) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
const GUN = 86400000;
const CEVRIMDISI_SURE = 14 * GUN;          // internet yokken son doğrulanmış girişle açılabilecek süre
const K_OTURUM = 'sd-web-oturum', K_CIHAZ = 'sd-web-cihaz', K_TUR = 'sd-web-tur';
const yerel = {
  al(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  koy(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } },
  sil(k) { try { localStorage.removeItem(k); } catch (e) { /* yok say */ } },
};
const GUVEN = 'Sınavlarınız, öğrenci listeleriniz ve kâğıt görüntüleriniz yalnızca bu cihazda saklanır. İnternete yalnızca hesap bilgileriniz ve program ayarlarınız (şablon, logolar, not kuralları) gider; hiçbir öğrenci bilgisi gönderilmez.';
const TUR_AD = { telefon: 'Telefon hesabı', bilgisayar: 'Bilgisayar hesabı' };
const yerelSunucu = ['localhost', '127.0.0.1'].includes(location.hostname);
const params = new URLSearchParams(location.search);

// ------------------------------------------------------------ sunucu
async function api(method, path, body) {
  let r;
  try {
    r = await fetch(path, { method, credentials: 'same-origin', cache: 'no-store',
      headers: body !== undefined ? { 'content-type': 'application/json' } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    const err = new Error('İnternete bağlanılamadı. Bağlantınızı denetleyip yeniden deneyin.');
    err.ag = true; throw err;
  }
  let data = {};
  try { data = await r.json(); } catch (e) { /* JSON değil */ }
  if (!r.ok) { const err = new Error(data.hata || `Sunucu yanıt vermedi (${r.status}).`); err.durum = r.status; throw err; }
  return data;
}
function cihazKodu() {
  let c = yerel.al(K_CIHAZ);
  if (typeof c !== 'string' || !/^[0-9a-f]{64}$/.test(c)) { c = hex(crypto.getRandomValues(new Uint8Array(32))); yerel.koy(K_CIHAZ, c); }
  return c;
}
/** Parola bu cihazda PBKDF2 ile türetilir; sunucuya parola değil türetilmiş anahtar gider. */
async function anahtar(eposta, parola) {
  const { tuz, tur_sayisi } = await api('POST', '/api/tuz', { eposta });
  const k = await crypto.subtle.importKey('raw', enc.encode(parola), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: hexBytes(tuz), iterations: tur_sayisi }, k, 256));
}
const telefonGibi = () => (window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820)
  || /iphone|android.+mobile/i.test(navigator.userAgent);

// ------------------------------------------------------------ ekran parçaları
const kok = () => $('#root');
function sahne(html) {
  kok().innerHTML = `<div class="gk"><div class="gk-kart">
    <div class="gk-bas"><img src="icon.svg" alt="" width="44" height="44"><div><h1>Sınav Değerlendirme</h1><p class="muted">Web sürümü</p></div></div>
    ${html}</div><p class="gk-guven">${esc(GUVEN)}</p></div>`;
  return kok();
}
function hataGoster(kutu, e) {
  const n = $('.gk-hata', kutu);
  if (n) { n.textContent = e.message || String(e); n.hidden = false; }
}
function mesgul(btn, on, yazi) {
  if (!btn) return;
  if (on) { btn.dataset.eski = btn.textContent; btn.textContent = yazi || 'Bekleyin…'; btn.disabled = true; } else { btn.textContent = btn.dataset.eski || btn.textContent; btn.disabled = false; }
}
function pencere(baslik, govde, dugmeler) {           // dugmeler: [[yazı, değer, sınıf]]
  return new Promise((resolve) => {
    const m = $('#modal');
    m.innerHTML = `<div class="dialog gk-pencere" role="dialog" aria-modal="true"><h2>${esc(baslik)}</h2>${govde}
      <div class="row end">${dugmeler.map(([y, v, c]) => `<button class="btn ${c || ''}" data-v="${esc(v)}">${esc(y)}</button>`).join('')}</div></div>`;
    m.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { m.innerHTML = ''; resolve(b.dataset.v); }; });
    const ilk = m.querySelector('.btn.primary') || m.querySelector('[data-v]');
    if (ilk) ilk.focus();
  });
}
const turSecimi = (secili) => `<fieldset class="gk-tur"><legend>Hangi hesapla giriyorsunuz?</legend>
  ${['telefon', 'bilgisayar'].map((t) => `<label class="gk-turk ${t === secili ? 'on' : ''}"><input type="radio" name="tur" value="${t}" ${t === secili ? 'checked' : ''}>
    <span class="gk-simge gk-${t}" aria-hidden="true"></span><b>${TUR_AD[t]}</b>
    <span class="muted small">${t === 'telefon' ? 'Kâğıtları telefonun kamerasıyla çekip okutursunuz; ekranlar dokunmaya göredir.' : 'Tarayıcı, PDF ya da USB kamerayla okutursunuz; sınavlar seçtiğiniz klasörde durur.'}</span></label>`).join('')}
  <p class="gk-not">İki hesap birbirinden ayrıdır: birinde okuttuğunuz sınavlar ötekine geçmez. Ayarlarınız, logolarınız ve tanımlama bilgileriniz ikisinde ortaktır.</p></fieldset>`;

function turBagla(kutu) {
  kutu.querySelectorAll('input[name=tur]').forEach((r) => {
    r.onchange = () => kutu.querySelectorAll('.gk-turk').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked));
  });
}

// ------------------------------------------------------------ giriş, kayıt, sıfırlama, kurulum
function girisEkrani(ileti) {
  return new Promise((resolve) => {
    const tur = yerel.al(K_TUR) || (telefonGibi() ? 'telefon' : 'bilgisayar');
    const kutu = sahne(`<form class="gk-form" novalidate>
      <h2>Giriş</h2>
      ${ileti ? `<div class="notice ok">${esc(ileti)}</div>` : ''}
      ${turSecimi(tur)}
      <label class="f"><span>E-posta</span><input type="email" name="eposta" autocomplete="username" required></label>
      <label class="f"><span>Parola</span><input type="password" name="parola" autocomplete="current-password" required></label>
      <p class="gk-hata notice bad" hidden></p>
      <button class="btn primary big gk-tam" type="submit">Giriş yap</button>
      <div class="gk-alt"><button class="btn link" type="button" data-git="kayit">Hesap aç</button>
        <button class="btn link" type="button" data-git="sifirla">Parolamı unuttum</button></div></form>`);
    turBagla(kutu);
    const f = $('form', kutu);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = $('button[type=submit]', f), eposta = f.eposta.value.trim(), t = f.tur.value;
      if (!eposta || !f.parola.value) return hataGoster(kutu, new Error('E-posta ve parolanızı yazın.'));
      mesgul(btn, true, 'Giriş yapılıyor…');
      try {
        const out = await api('POST', '/api/giris', { eposta, anahtar: await anahtar(eposta, f.parola.value), tur: t, cihaz: cihazKodu() });
        yerel.koy(K_TUR, t);
        resolve(out);
      } catch (e) { mesgul(btn, false); hataGoster(kutu, e); }
    };
    kutu.querySelectorAll('[data-git]').forEach((b) => { b.onclick = () => resolve({ git: b.dataset.git }); });
  });
}

function kayitEkrani(kurulum) {
  return new Promise((resolve) => {
    const kutu = sahne(`<form class="gk-form" novalidate>
      <h2>${kurulum ? 'İlk yönetici hesabı' : 'Hesap aç'}</h2>
      <p class="muted">${kurulum ? 'Sistem ilk kez kuruluyor. GitHub’a girdiğiniz kurulum koduyla yönetici hesabını oluşturun; bu kod yalnızca bir kez işe yarar.'
        : 'Hesabınız yönetici onayından sonra açılır. Onaylanınca aynı e-posta ve parolayla hem telefondan hem bilgisayardan girebilirsiniz.'}</p>
      ${kurulum ? '<label class="f"><span>Kurulum kodu</span><input type="password" name="kod" autocomplete="off" required></label>' : ''}
      <label class="f"><span>Ad soyad</span><input name="ad" autocomplete="name" required maxlength="80"></label>
      <div class="gk-iki"><label class="f"><span>Unvan</span><input name="unvan" maxlength="40" placeholder="ör. Öğr. Gör."></label>
        <label class="f"><span>Birim</span><input name="birim" maxlength="120" placeholder="ör. Meslek Yüksekokulu"></label></div>
      <label class="f"><span>E-posta</span><input type="email" name="eposta" autocomplete="username" required></label>
      <div class="gk-iki"><label class="f"><span>Parola (en az 8 karakter)</span><input type="password" name="p1" autocomplete="new-password" required minlength="8"></label>
        <label class="f"><span>Parola (yeniden)</span><input type="password" name="p2" autocomplete="new-password" required></label></div>
      <p class="gk-hata notice bad" hidden></p>
      <button class="btn primary big gk-tam" type="submit">${kurulum ? 'Yönetici hesabını oluştur' : 'Kaydol'}</button>
      <div class="gk-alt"><button class="btn link" type="button" data-git="giris">Girişe dön</button></div></form>`);
    const f = $('form', kutu);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = $('button[type=submit]', f), eposta = f.eposta.value.trim();
      try {
        if (f.ad.value.trim().length < 3) throw new Error('Adınızı ve soyadınızı yazın.');
        if (f.p1.value.length < 8) throw new Error('Parola en az 8 karakter olmalı.');
        if (f.p1.value !== f.p2.value) throw new Error('İki parola aynı değil.');
        mesgul(btn, true, 'Kaydediliyor…');
        const out = await api('POST', '/api/kayit', { eposta, ad: f.ad.value, unvan: f.unvan.value, birim: f.birim.value,
          anahtar: await anahtar(eposta, f.p1.value), kurulum_kodu: kurulum ? f.kod.value : undefined });
        resolve({ git: 'giris', ileti: out.ileti });
      } catch (e) { mesgul(btn, false); hataGoster(kutu, e); }
    };
    $('[data-git]', kutu).onclick = () => resolve({ git: 'giris' });
  });
}

function sifirlaEkrani() {
  return new Promise((resolve) => {
    const kutu = sahne(`<form class="gk-form" novalidate>
      <h2>Parolamı unuttum</h2>
      <p class="muted">Yöneticinizden parola sıfırlama kodu isteyin (yönetim sayfasından bir günlük kod üretir). Kodu ve yeni parolanızı yazın.</p>
      <label class="f"><span>E-posta</span><input type="email" name="eposta" autocomplete="username" required></label>
      <label class="f"><span>Sıfırlama kodu</span><input name="kod" autocomplete="one-time-code" placeholder="ABCD-1234" required></label>
      <div class="gk-iki"><label class="f"><span>Yeni parola</span><input type="password" name="p1" autocomplete="new-password" required minlength="8"></label>
        <label class="f"><span>Yeni parola (yeniden)</span><input type="password" name="p2" autocomplete="new-password" required></label></div>
      <p class="gk-hata notice bad" hidden></p>
      <button class="btn primary big gk-tam" type="submit">Parolayı değiştir</button>
      <div class="gk-alt"><button class="btn link" type="button" data-git="giris">Girişe dön</button></div></form>`);
    const f = $('form', kutu);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = $('button[type=submit]', f), eposta = f.eposta.value.trim();
      try {
        if (f.p1.value.length < 8) throw new Error('Parola en az 8 karakter olmalı.');
        if (f.p1.value !== f.p2.value) throw new Error('İki parola aynı değil.');
        mesgul(btn, true, 'Kaydediliyor…');
        const out = await api('POST', '/api/sifirla', { eposta, kod: f.kod.value, anahtar: await anahtar(eposta, f.p1.value) });
        resolve({ git: 'giris', ileti: out.ileti });
      } catch (e) { mesgul(btn, false); hataGoster(kutu, e); }
    };
    $('[data-git]', kutu).onclick = () => resolve({ git: 'giris' });
  });
}

async function girisAkisi() {
  let durum = null;
  try { durum = await api('GET', '/api/durum'); } catch (e) { /* aşağıda giriş ekranı hatayı gösterir */ }
  let ekran = (durum && durum.kurulum) || location.hash === '#kurulum' ? 'kurulum' : 'giris', ileti = '';
  for (;;) {
    const out = ekran === 'kurulum' ? await kayitEkrani(true) : ekran === 'kayit' ? await kayitEkrani(false)
      : ekran === 'sifirla' ? await sifirlaEkrani() : await girisEkrani(ileti);
    if (out.kullanici) return out;
    ekran = out.git; ileti = out.ileti || '';
    if (ekran === 'giris' && location.hash === '#kurulum') history.replaceState(null, '', location.pathname + location.search);
  }
}

// ------------------------------------------------------------ oturum
async function oturumDenetle() {
  const kayitli = yerel.al(K_OTURUM);
  try {
    const { kullanici } = await api('GET', '/api/ben');
    yerel.koy(K_OTURUM, { kullanici, zaman: Date.now() });
    return kullanici;
  } catch (e) {
    if (!e.ag) { yerel.sil(K_OTURUM); return null; }
    if (kayitli && kayitli.kullanici && Date.now() - kayitli.zaman < CEVRIMDISI_SURE) return { ...kayitli.kullanici, cevrimdisi: true };
    return 'agyok';
  }
}

// ------------------------------------------------------------ bilgisayarda sınav klasörü
const IDB = 'sd-web';
function idb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(IDB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('klasor');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function klasorAl(id) {
  const db = await idb();
  return new Promise((resolve) => { const q = db.transaction('klasor').objectStore('klasor').get(id); q.onsuccess = () => resolve(q.result || null); q.onerror = () => resolve(null); });
}
async function klasorKoy(id, v) {
  const db = await idb();
  return new Promise((resolve, reject) => { const t = db.transaction('klasor', 'readwrite'); t.objectStore('klasor').put(v, id); t.oncomplete = resolve; t.onerror = () => reject(t.error); });
}
async function izinVar(h) { try { return (await h.queryPermission({ mode: 'readwrite' })) === 'granted'; } catch (e) { return false; } }

/** Bilgisayar hesabında sınavların saklanacağı yer: seçilen klasör ya da (desteklenmiyorsa) tarayıcının deposu. */
async function bilgisayarDeposu(k) {
  const anahtarAd = 'k' + k.id;
  if (yerelSunucu && params.get('klasor') === 'opfs') {          // sınama: tarayıcının özel klasörü
    const kokK = await navigator.storage.getDirectory();
    return { handle: await kokK.getDirectoryHandle('Sınav Değerlendirme', { create: true }), ad: 'Sınav Değerlendirme' };
  }
  const destek = typeof window.showDirectoryPicker === 'function';
  let kayit = destek ? await klasorAl(anahtarAd) : null;
  if (kayit === 'tarayici' || !destek) return { handle: null, ad: '', tarayici: true, destek };
  if (kayit && kayit.kind === 'directory' && await izinVar(kayit)) return { handle: kayit, ad: kayit.name };
  for (;;) {
    const ilk = !(kayit && kayit.kind === 'directory');
    const kutu = sahne(`<div class="gk-form">
      <h2>${ilk ? 'Sınavlarınızın saklanacağı klasörü seçin' : 'Sınav klasörünüze erişim izni verin'}</h2>
      ${ilk ? `<p>Bilgisayar hesabında sınavlarınız, okuttuğunuz kâğıtların görüntüleri ve Excel raporları <b>bu bilgisayarda seçtiğiniz klasörde</b> durur; internete gönderilmez.</p>
        <p class="notice info">Öneri: <b>Belgeler</b> klasörünüzde <b>“Sınav Değerlendirme”</b> adlı yeni bir klasör oluşturup onu seçin. Tarayıcı izin isterse <b>“Dosyaları düzenle”</b> ya da <b>“İzin ver”</b> deyin.</p>`
        : `<p>Sınavlarınız <b>“${esc(kayit.name)}”</b> klasöründe. Tarayıcı güvenlik için her açılışta izin ister; <b>“İzin ver”</b> deyin. (“Her ziyarette izin ver” seçeneği çıkarsa onu seçerseniz bir daha sorulmaz.)</p>`}
      <p class="gk-hata notice bad" hidden></p>
      <button class="btn primary big gk-tam" data-x="sec">${ilk ? 'Klasörü seç' : 'İzin ver'}</button>
      <div class="gk-alt">${ilk ? '' : '<button class="btn link" data-x="baska">Başka klasör seç</button>'}
        <button class="btn link" data-x="tarayici">Klasör seçmeden tarayıcıda sakla</button></div></div>`);
    const sonuc = await new Promise((resolve) => {
      kutu.querySelectorAll('[data-x]').forEach((b) => { b.onclick = () => resolve(b.dataset.x); });
    });
    try {
      if (sonuc === 'tarayici') {
        const ok = await pencere('Tarayıcıda saklansın mı?', `<p>Sınavlarınız bu tarayıcının kendi deposunda saklanır; yine bu bilgisayardan çıkmaz.
          Ancak tarayıcının “site verilerini temizle” işlemi sınavları da siler. Klasör seçmek daha güvenlidir; düzenli yedek almayı unutmayın.</p>`,
        [['Vazgeç', 'hayir'], ['Tarayıcıda sakla', 'evet', 'primary']]);
        if (ok !== 'evet') continue;
        await klasorKoy(anahtarAd, 'tarayici');
        return { handle: null, ad: '', tarayici: true, destek };
      }
      if (sonuc === 'sec' && !ilk) {
        if ((await kayit.requestPermission({ mode: 'readwrite' })) === 'granted') return { handle: kayit, ad: kayit.name };
        throw new Error('İzin verilmedi. Sınavlarınızı açabilmek için klasöre erişim izni gerekir.');
      }
      const h = await window.showDirectoryPicker({ id: 'sinav-degerlendirme', mode: 'readwrite', startIn: 'documents' });
      if ((await h.requestPermission({ mode: 'readwrite' })) !== 'granted') throw new Error('Klasöre yazma izni verilmedi.');
      await klasorKoy(anahtarAd, h);
      return { handle: h, ad: h.name };
    } catch (e) {
      if (e && e.name === 'AbortError') continue;                  // seçim penceresi kapatıldı
      kayit = await klasorAl(anahtarAd);
      hataGoster(kutu, e);
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}

// ------------------------------------------------------------ üst şerit (hangi hesapla girildiği her zaman görünür)
function serit(k, where) {
  const s = document.createElement('div');
  s.id = 'sdweb';
  s.innerHTML = `<span class="sw-tur sw-${k.tur}"><span class="gk-simge gk-${k.tur}" aria-hidden="true"></span>${TUR_AD[k.tur]}</span>
    <span class="sw-ad">${esc(k.ad)}</span>${k.cevrimdisi ? '<span class="sw-cd">Çevrimdışı</span>' : ''}
    <span class="sw-bosluk"></span>
    ${k.yonetici ? '<a class="btn small" href="yonetim.html">Yönetim</a>' : ''}
    <button class="btn small" data-sw="hesap">Hesabım</button>`;
  s.title = where;
  document.body.insertBefore(s, document.body.firstChild);
  $('[data-sw=hesap]', s).onclick = () => hesabim(k, where);
}
async function hesabim(k, where) {
  const v = await pencere('Hesabım', `<p><b>${esc(k.ad)}</b><br><span class="muted">${esc(k.eposta)}</span></p>
    <p class="notice info">${esc(where)}</p>
    <p class="muted small">Öteki alt hesabınıza (${esc(TUR_AD[k.tur === 'telefon' ? 'bilgisayar' : 'telefon'])}) o cihazdan girersiniz. Ayarlarınız iki hesapta ortaktır; sınavlar aktarılmaz.</p>`,
  [['Kapat', 'kapat'], ['Parolayı değiştir', 'parola'], ['Çıkış yap', 'cikis', 'danger']]);
  if (v === 'parola') return parolaDegistir();
  if (v === 'cikis') {
    const ok = await pencere('Çıkış yapılsın mı?', '<p>Sınavlarınız bu cihazda kalır; aynı hesapla yeniden girdiğinizde karşınıza çıkar.</p>',
      [['Vazgeç', 'hayir'], ['Çıkış yap', 'evet', 'primary']]);
    if (ok !== 'evet') return;
    try { if (window.SD_BACKEND) await window.SD_BACKEND.flush(); } catch (e) { /* yok say */ }
    try { await api('POST', '/api/cikis', {}); } catch (e) { /* çevrimdışı: yerel oturum yine kapanır */ }
    yerel.sil(K_OTURUM);
    location.reload();
  }
}
async function parolaDegistir() {
  const m = $('#modal');
  m.innerHTML = `<form class="dialog gk-pencere" novalidate><h2>Parolayı değiştir</h2>
    <label class="f"><span>Şu anki parola</span><input type="password" name="p0" autocomplete="current-password"></label>
    <label class="f"><span>Yeni parola (en az 8 karakter)</span><input type="password" name="p1" autocomplete="new-password"></label>
    <label class="f"><span>Yeni parola (yeniden)</span><input type="password" name="p2" autocomplete="new-password"></label>
    <p class="gk-hata notice bad" hidden></p>
    <div class="row end"><button class="btn" type="button" data-x="vaz">Vazgeç</button><button class="btn primary" type="submit">Değiştir</button></div></form>`;
  const f = $('form', m), k = (yerel.al(K_OTURUM) || {}).kullanici || {};
  $('[data-x=vaz]', f).onclick = () => { m.innerHTML = ''; };
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const btn = $('button[type=submit]', f);
    try {
      if (f.p1.value.length < 8) throw new Error('Parola en az 8 karakter olmalı.');
      if (f.p1.value !== f.p2.value) throw new Error('İki parola aynı değil.');
      mesgul(btn, true, 'Değiştiriliyor…');
      const out = await api('POST', '/api/parola', { eski: await anahtar(k.eposta, f.p0.value), yeni: await anahtar(k.eposta, f.p1.value) });
      m.innerHTML = '';
      await pencere('Parola değişti', `<p>${esc(out.ileti)}</p>`, [['Tamam', 'tamam', 'primary']]);
    } catch (e) { mesgul(btn, false); hataGoster(f, e); }
  };
}

// ------------------------------------------------------------ ortak ayarların eşitlenmesi
const dzsiz = (st) => {
  const v = JSON.parse(JSON.stringify(st || {}));
  for (const [key, c] of Object.entries(v.courses || {})) { if (c) delete c.dz; if (!c || !Object.keys(c).length) delete v.courses[key]; }
  return v;
};
const ozet = async (o) => hex(await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(o))));

class Esitleme {
  constructor(k, bk) {
    this.k = k; this.bk = bk; this.api = bk.api; this.anahtar = 'sd-web-ayar-' + k.id;
    this.d = Object.assign({ surum: 0, ozet: '', kirli: false, zaman: 0, yerelLogo: { sol: 0, sag: 0 }, sunucuLogo: { sol: 0, sag: 0 } }, yerel.al(this.anahtar) || {});
    this.zamanlayici = 0; this.calisiyor = Promise.resolve();
  }
  kaydet() { yerel.koy(this.anahtar, this.d); }
  async yerelAyar() { return this.api('GET', '/api/settings'); }
  /** Açılışta: sunucuda daha yeni ayar varsa bu cihaza alır; bu cihazda gönderilmemiş değişiklik varsa gönderir. */
  async baslangic() {
    let s;
    try { s = await api('GET', '/api/ayar'); } catch (e) { return; }      // çevrimdışı: son bilinen ayarlarla çalışılır
    if (!s.surum || s.veri === null) {                                     // sunucuda henüz ayar yok: bu cihazdakini gönder
      const p = await this.yerelAyar();
      const tanim = p.settings.tanim || {};
      if (!tanim.unvan && !tanim.ogretim_elemani && !tanim.birim) {        // tanımlama bilgilerini kayıttan doldur
        const t = { ...tanim };
        if (this.k.unvan) t.unvan = this.k.unvan;
        if (this.k.ad) t.ogretim_elemani = this.k.ad;
        if (this.k.birim) t.birim = this.k.birim;
        await this.api('PUT', '/api/settings', { ...p.settings, tanim: t });
      }
      this.d.kirli = true;
      return this.gonder();
    }
    if (s.surum !== this.d.surum && !(this.d.kirli && this.d.zaman > s.guncelleme)) return this.al(s);
    if (this.d.kirli) return this.gonder();
  }
  async al(s) {
    const p = await this.yerelAyar();
    const birlesik = JSON.parse(JSON.stringify(s.veri || {}));
    birlesik.courses = birlesik.courses || {};
    for (const [key, c] of Object.entries(p.settings.courses || {})) {   // devamsız listeleri bu cihazda kalır
      if (c && c.dz && c.dz.length) birlesik.courses[key] = { ...(birlesik.courses[key] || {}), dz: c.dz };
    }
    await this.api('PUT', '/api/settings', birlesik);
    for (const t of ['sol', 'sag']) {
      if ((s.logolar[t] || 0) === (this.d.sunucuLogo[t] || 0)) continue;
      if (s.logolar[t]) {
        const r = await fetch('/api/ayar/logo?taraf=' + t, { credentials: 'same-origin', cache: 'no-store' });
        if (r.ok) await this.api('POST', '/api/settings/logo?side=' + t, await r.blob());
      } else {
        await this.api('DELETE', '/api/settings/logo?side=' + t);
      }
      this.d.sunucuLogo[t] = s.logolar[t] || 0;
    }
    const son = await this.yerelAyar();
    this.d.yerelLogo = { sol: son.logos.sol || 0, sag: son.logos.sag || 0 };
    this.d.ozet = await ozet(dzsiz(son.settings));
    this.d.surum = s.surum; this.d.kirli = false;
    this.kaydet();
  }
  /** Bu cihazdaki ayarları sunucuya gönderir (değişen kısım varsa). */
  gonder() {
    this.calisiyor = this.calisiyor.then(async () => {
      if (!this.d.kirli) return;
      try {
        const p = await this.yerelAyar(), veri = dzsiz(p.settings), oz = await ozet(veri);
        if (oz !== this.d.ozet) { this.d.surum = (await api('PUT', '/api/ayar', { veri })).surum; this.d.ozet = oz; }
        for (const t of ['sol', 'sag']) {
          const m = p.logos[t] || 0;
          if (m === (this.d.yerelLogo[t] || 0)) continue;
          let r;
          if (m) {
            const { blob } = await this.bk.raw('/api/settings/logo.jpg?side=' + t);
            r = await fetch('/api/ayar/logo?taraf=' + t, { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'image/jpeg' }, body: blob });
          } else {
            r = await fetch('/api/ayar/logo?taraf=' + t, { method: 'DELETE', credentials: 'same-origin' });
          }
          if (!r.ok) throw new Error('Logo gönderilemedi (' + r.status + ')');
          this.d.surum = (await r.json()).surum;
          this.d.sunucuLogo[t] = m ? this.d.surum : 0;
          this.d.yerelLogo[t] = m;
        }
        this.d.kirli = false;
      } catch (e) { console.warn('Ayarlar gönderilemedi; bağlantı gelince yeniden denenecek:', e); }
      this.kaydet();
    });
    return this.calisiyor;
  }
  degisti() {
    this.d.kirli = true; this.d.zaman = Date.now(); this.kaydet();
    clearTimeout(this.zamanlayici);
    this.zamanlayici = setTimeout(() => this.gonder(), 2500);
  }
  bagla() {
    const ilgili = (m, p) => m !== 'GET' && (/^\/api\/settings(\/|$|\?)/.test(p) || /^\/api\/backup\/restore/.test(p) || (m === 'PUT' && /^\/api\/exams\/[^/?]+$/.test(p)));
    const asil = this.api;
    this.bk.api = async (m, p, b) => {
      const out = await asil(m, p, b);
      if (ilgili(m, String(p).split('?')[0])) this.degisti();
      return out;
    };
    window.addEventListener('online', () => { if (this.d.kirli) this.gonder(); });
  }
}

// ------------------------------------------------------------ kapı
window.SD_GATE = async () => {
  if (!window.crypto || !crypto.subtle) {
    sahne('<div class="gk-form"><h2>Güvenli bağlantı gerekli</h2><p>Sayfayı https:// ile başlayan adresten açın.</p></div>');
    return false;
  }
  let k = await oturumDenetle(), giris = null;
  while (k === 'agyok') {
    const kutu = sahne(`<div class="gk-form"><h2>İnternet bağlantısı yok</h2>
      <p>Bu cihazda ilk giriş için internet gerekir. Giriş yaptıktan sonra program 14 güne kadar internetsiz de açılır.</p>
      <button class="btn primary big gk-tam" data-x="yeni">Yeniden dene</button></div>`);
    await new Promise((r) => { $('[data-x]', kutu).onclick = r; });
    k = await oturumDenetle();
  }
  if (!k) {
    giris = await girisAkisi();
    k = giris.kullanici;
    yerel.koy(K_OTURUM, { kullanici: k, zaman: Date.now() });
  }
  if (giris && (giris.baska_cihaz || giris.ilk_giris)) {
    const diger = TUR_AD[k.tur === 'telefon' ? 'bilgisayar' : 'telefon'];
    await pencere(giris.baska_cihaz ? 'Bu hesaba başka bir cihazdan girilmişti' : `${TUR_AD[k.tur]} ile giriş yaptınız`,
      giris.baska_cihaz
        ? `<p class="notice warn">Bu ${k.tur === 'telefon' ? 'telefon' : 'bilgisayar'} hesabınıza daha önce başka bir cihazdan girildi. Sınavlarınız o cihazda saklanıyor; <b>bu cihazda eski verilerinizi göremeyeceksiniz.</b></p>
           <p>Ayarlarınız, logolarınız ve tanımlama bilgileriniz buraya da gelir. Sınavları taşımak isterseniz eski cihazda <b>Ayarlar › Yedek al</b>, bu cihazda <b>Yedekten yükle</b> kullanın.</p>`
        : `<p>Bu hesapta okuttuğunuz sınavlar yalnızca bu cihazda saklanır. <b>${esc(diger)}nız ayrıdır</b>; sınavlar ona geçmez, ama ayarlarınız ve tanımlama bilgileriniz ikisinde ortaktır.</p>
           <p class="muted small">${esc(GUVEN)}</p>`,
      [['Anladım', 'tamam', 'primary']]);
  }
  let mount = '/sd' + k.id + (k.tur === 'telefon' ? 't' : 'b'), handle = null, where;
  if (k.tur === 'bilgisayar') {
    document.body.classList.remove('mobil');
    document.body.classList.add('bilgisayar');
    const dep = await bilgisayarDeposu(k);
    handle = dep.handle;
    if (handle) mount = '/sdk' + k.id;
    where = handle ? `Bilgisayar hesabı: sınavlarınız bu bilgisayardaki “${dep.ad}” klasöründe saklanır; internete gönderilmez.`
      : `Bilgisayar hesabı: sınavlarınız bu tarayıcının deposunda, yalnızca bu bilgisayarda saklanır${dep.destek ? '' : ' (klasör seçmek için Chrome ya da Edge kullanın)'}; internete gönderilmez.`;
  } else {
    where = 'Telefon hesabı: sınavlarınız yalnızca bu telefonda saklanır; internete gönderilmez.';
  }
  document.body.classList.add('sdweb');
  kok().innerHTML = `<div class="splash"><img src="icon.svg" alt="" width="72" height="72"><h1>Sınav Değerlendirme</h1>
    <p id="boot-text" class="muted">Açılıyor…</p><div class="bar"><i id="boot-bar"></i></div>
    <p id="boot-note" class="muted small">İlk açılışta program bu cihaza indirilir; sonraki açılışlarda daha hızlı açılır.</p></div>`;
  serit(k, where);
  return {
    mode: k.tur, mount, handle, where,
    async ready(bk) {
      const e = new Esitleme(k, bk);
      try { await e.baslangic(); } catch (err) { console.warn('Ayarlar eşitlenemedi:', err); }
      e.bagla();
      window.SD_ESITLEME = e;
    },
  };
};
})();
