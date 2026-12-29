/* Sınav Değerlendirme — web sürümünün yönetim sayfası: kayıt onayı, hesap kapatma, yönetici yetkisi, parola
   sıfırlama kodu ve işlem kaydı.  Bu sayfada yalnızca hesap bilgileri görünür; kimsenin sınavı sunucuda değildir. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tarih = (t) => (t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const DURUM = { bekliyor: 'Onay bekliyor', aktif: 'Etkin', kapali: 'Kapalı', reddedildi: 'Reddedildi' };
const ISLEM = { kayit: 'Kaydoldu', ilk_yonetici: 'İlk yönetici olarak kuruldu', giris_telefon: 'Telefon hesabıyla girdi', giris_bilgisayar: 'Bilgisayar hesabıyla girdi',
  onayla: 'Hesap onaylandı', reddet: 'Kayıt reddedildi', kapat: 'Hesap kapatıldı', ac: 'Hesap yeniden açıldı', yonetici_yap: 'Yönetici yapıldı',
  yonetici_al: 'Yöneticilik kaldırıldı', sifirlama_kodu: 'Parola sıfırlama kodu üretildi', parola_sifirlandi: 'Parola sıfırlandı', parola_degisti: 'Parola değiştirildi' };
let S = { sekme: 'bekleyen', liste: [], kayit: [], ben: null };

async function api(method, path, body) {
  let r;
  try {
    r = await fetch(path, { method, credentials: 'same-origin', cache: 'no-store', headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  } catch (e) { throw new Error('İnternete bağlanılamadı.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.hata || 'Sunucu yanıt vermedi.'); e.durum = r.status; throw e; }
  return d;
}
function pencere(baslik, govde, dugmeler) {
  return new Promise((resolve) => {
    const m = $('#modal');
    m.innerHTML = `<div class="dialog gk-pencere yn" role="dialog" aria-modal="true" style="padding:24px 26px"><h2>${esc(baslik)}</h2>${govde}
      <div class="row end">${dugmeler.map(([y, v, c]) => `<button class="btn ${c || ''}" data-v="${v}">${esc(y)}</button>`).join('')}</div></div>`;
    m.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { m.innerHTML = ''; resolve(b.dataset.v); }; });
  });
}
const durumRozet = (k) => `<span class="rozet ${k.durum}">${DURUM[k.durum] || k.durum}</span>${k.rol === 'yonetici' ? ' <span class="rozet yonetici">Yönetici</span>' : ''}`;
function islemler(k) {
  const b = (ne, yazi, c = '') => `<button class="btn small ${c}" data-islem="${ne}" data-id="${k.id}">${yazi}</button>`;
  const ben = S.ben && k.id === S.ben.id;
  if (k.durum === 'bekliyor') return b('onayla', 'Onayla', 'go') + b('reddet', 'Reddet', 'danger');
  if (k.durum === 'aktif') {
    return [b('sifirlama_kodu', 'Parola sıfırlama kodu'), k.rol === 'yonetici' ? b('yonetici_al', 'Yöneticiliği kaldır') : b('yonetici_yap', 'Yönetici yap'),
      ben ? '' : b('kapat', 'Hesabı kapat', 'danger')].join('');
  }
  return b('ac', 'Yeniden aç') + (ben ? '' : b('sil', 'Sil', 'danger'));
}
function tablo(liste) {
  if (!liste.length) return `<div class="card yn-bos">${S.sekme === 'bekleyen' ? 'Onay bekleyen kayıt yok.' : 'Kullanıcı yok.'}</div>`;
  return `<div class="card" style="padding:0;overflow:auto"><table><thead><tr><th>Ad soyad</th><th>Birim</th><th>Durum</th><th>Son kullanım</th><th>İşlem</th></tr></thead><tbody>
    ${liste.map((k) => `<tr><td><b>${esc(k.ad)}</b><span class="small muted">${esc(k.unvan)}</span><span class="small muted">${esc(k.eposta)}</span></td>
      <td>${esc(k.birim) || '—'}</td><td>${durumRozet(k)}${k.kod_var ? '<span class="small muted">Sıfırlama kodu verildi</span>' : ''}</td>
      <td class="small">Kayıt: ${tarih(k.olusturma)}<br>Telefon: ${tarih(k.telefon)}<br>Bilgisayar: ${tarih(k.bilgisayar)}</td>
      <td><div class="islemler">${islemler(k)}</div></td></tr>`).join('')}</tbody></table></div>`;
}
function ciz() {
  const bekleyen = S.liste.filter((k) => k.durum === 'bekliyor');
  const sekmeler = [['bekleyen', `Onay bekleyenler (${bekleyen.length})`], ['hepsi', `Bütün kullanıcılar (${S.liste.length})`], ['kayit', 'İşlem kaydı']];
  let icerik;
  if (S.sekme === 'kayit') {
    icerik = S.kayit.length ? `<div class="card" style="padding:0;overflow:auto"><table><thead><tr><th>Zaman</th><th>İşlem</th><th>Kullanıcı</th><th>Yapan</th></tr></thead><tbody>
      ${S.kayit.map((r) => `<tr><td class="small">${tarih(r.zaman)}</td><td>${esc(ISLEM[r.islem] || r.islem)}</td><td>${esc(r.kullanici || '—')}</td><td>${esc(r.yapan || '')}</td></tr>`).join('')}</tbody></table></div>`
      : '<div class="card yn-bos">Kayıt yok.</div>';
  } else icerik = tablo(S.sekme === 'bekleyen' ? bekleyen : S.liste);
  $('#root').innerHTML = `<div class="yn"><div class="yn-bas"><img src="icon.svg" alt="" width="36" height="36"><h1>Yönetim</h1>
      <a class="btn" href="./">Programa dön</a></div>
    <p class="notice info">Bu sayfada yalnızca hesap bilgileri görünür. Kullanıcıların sınavları, öğrenci listeleri ve kâğıt görüntüleri sunucuda değil, kendi cihazlarındadır.</p>
    <div class="tabs wrap">${sekmeler.map(([k, y]) => `<button class="${S.sekme === k ? 'on' : ''}" data-sekme="${k}">${y}</button>`).join('')}</div>
    ${icerik}
    <p class="muted small" style="margin-top:14px">Güvendiğiniz ikinci bir kişiyi de yönetici yapın: tek yöneticinin parolası unutulursa yönetim sayfasına girilemez.</p></div>`;
  document.querySelectorAll('[data-sekme]').forEach((b) => { b.onclick = () => { S.sekme = b.dataset.sekme; ciz(); }; });
  document.querySelectorAll('[data-islem]').forEach((b) => { b.onclick = () => yap(b.dataset.islem, Number(b.dataset.id)); });
}
async function yukle() {
  const [l, r] = await Promise.all([api('GET', '/api/yonetim/kullanicilar'), api('GET', '/api/yonetim/kayit')]);
  S.liste = l.kullanicilar; S.kayit = r.kayitlar;
  if (S.sekme === 'bekleyen' && !S.liste.some((k) => k.durum === 'bekliyor')) S.sekme = 'hepsi';
}
async function yap(ne, id) {
  const k = S.liste.find((x) => x.id === id);
  const onay = { kapat: [`${k.ad} adlı kullanıcının hesabı kapatılsın mı?`, 'Açık oturumları hemen kapanır; giriş yapamaz. Cihazındaki sınavlar silinmez. İsterseniz hesabı sonra yeniden açabilirsiniz.'],
    sil: [`${k.ad} silinsin mi?`, 'Hesap ve sunucudaki ortak ayarları kalıcı olarak silinir. Kullanıcının cihazındaki sınavlar silinmez.'],
    reddet: [`${k.ad} adlı kişinin kaydı reddedilsin mi?`, 'Bu e-postayla giriş yapamaz; isterseniz sonra açabilirsiniz.'],
    yonetici_yap: [`${k.ad} yönetici yapılsın mı?`, 'Kayıtları onaylayabilir, hesapları kapatabilir ve parola sıfırlama kodu üretebilir.'],
    sifirlama_kodu: [`${k.ad} için parola sıfırlama kodu üretilsin mi?`, 'Kod 24 saat geçerlidir ve bir kez kullanılır. Kodu kişiye yüz yüze ya da telefonla iletin; e-postayla göndermeyin.'] }[ne];
  if (onay && (await pencere(onay[0], `<p>${esc(onay[1])}</p>`, [['Vazgeç', 'hayir'], ['Evet', 'evet', ne === 'sil' || ne === 'kapat' ? 'danger' : 'primary']])) !== 'evet') return;
  try {
    const out = await api('POST', '/api/yonetim/islem', { id, islem: ne });
    if (out.kod) await pencere('Parola sıfırlama kodu', `<p>${esc(k.ad)} giriş ekranında “Parolamı unuttum”a dokunup bu kodu ve yeni parolasını yazar.</p>
      <p class="kod">${esc(out.kod)}</p><p class="muted small">Kod 24 saat geçerlidir. Bu pencere kapanınca kod bir daha gösterilmez.</p>`, [['Kapat', 'tamam', 'primary']]);
    await yukle(); ciz();
  } catch (e) { await pencere('İşlem yapılamadı', `<p class="notice bad">${esc(e.message)}</p>`, [['Tamam', 'tamam', 'primary']]); }
}
(async () => {
  try {
    S.ben = (await api('GET', '/api/ben')).kullanici;
    if (!S.ben.yonetici) throw Object.assign(new Error('Bu sayfa yalnızca yöneticiler içindir.'), { durum: 403 });
    await yukle(); ciz();
  } catch (e) {
    $('#root').innerHTML = `<div class="yn"><div class="card"><h2>Yönetim sayfası açılamadı</h2><p class="lead">${esc(e.durum === 401 ? 'Önce programa giriş yapın.' : e.message)}</p>
      <a class="btn primary" href="./">Programa git</a></div></div>`;
  }
})();
})();
