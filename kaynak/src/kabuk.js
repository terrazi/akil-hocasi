/* ===== Kabuk: giriş ve hesaplar, ana ekran, ders sayfası (üniteler, konular, sınavlar), yönetici paneli, hakkında, açılış ===== */
const nav = { sinif: 3, ders: 'mat', ogr: null, sekme: 'ogrenciler', form: '', selamlandi: false };
/* Derslerin renkleri (kart zemini, vurgu): yalnızca süsleme; anlam renkle değil yazıyla verilir */
const DERS_RENK = { mat: ['#E6F0FF', '#2F7BFF'], tur: ['#FFE9F1', '#D6457F'], hay: ['#FFF3D6', '#C98A00'], fen: ['#DDF7EC', '#12996A'], sos: ['#FFE8D9', '#E0621F'], ing: ['#EEE8FF', '#6A4CE2'], kur: ['#DDF3F7', '#0E7C8C'] };
const HAKKINDA = 'Bu eğitim uygulaması, Hüseyin ÖZER tarafından MEB müfredatına uygun şekilde (Claude) yapay zeka modeli kullanılarak geliştirilmiştir.';
function tarihYaz(z) { const d = new Date(z), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); }
function birimKisa(ad) { return ad.split(':')[0]; }
function birimUzun(ad) { return ad.replace(/^[^:]*:\s*/, ''); }
function hepsi(sec) { return Array.prototype.slice.call(document.querySelectorAll(sec)); }

/* ---------- giriş ve hesaplar ---------- */
function alan(ad, etiket, tur, ek) { return '<label class="alan"><span>' + etiket + '</span><input name="' + ad + '" type="' + (tur || 'text') + '" autocomplete="off" autocapitalize="none" spellcheck="false" ' + (ek || '') + '></label>'; }
function sinifSecimi(secili) { return '<div class="alan"><span>Sınıf</span><div class="ikili-sec">' + [3, 4].map(function (s) { return '<label><input type="radio" name="sinif" value="' + s + '"' + (s === secili ? ' checked' : '') + '><b>' + s + '. sınıf</b></label>'; }).join('') + '</div></div>'; }
function gizliSoruAlani(secili) { return '<label class="alan"><span>Gizli soru (şifreni unutursan sorulur)</span><select name="gs">' + GIZLI_SORULAR.map(function (q) { return '<option' + (q === secili ? ' selected' : '') + '>' + esc(q) + '</option>'; }).join('') + '</select></label>' + alan('gc', 'Gizli sorunun cevabı', 'text', 'maxlength="30"'); }
function girisCiz(kip, veri) {
  const k = $('#g-kart'); nav.form = kip; let h = '';
  const sekme = function (secili) { return '<div class="sekmeler ikili" role="tablist"><button role="tab" data-g="giris" aria-selected="' + (secili === 'giris') + '">Giriş yap</button><button role="tab" data-g="yeni" aria-selected="' + (secili === 'yeni') + '">Yeni hesap</button></div>'; };
  if (kip === 'kurulum') {
    h = '<h2>İlk kurulum</h2><p class="small">Uygulama bu cihazda ilk kez açılıyor. Önce yönetici şifresini belirleyin. Yönetici (veli ya da öğretmen) öğrencilerin gelişimini izler, hesapları ve ayarları yönetir.</p>' +
      '<form data-form="kurulum">' + alan('pw', 'Yönetici şifresi (en az 6 karakter)', 'password') + alan('pw2', 'Yönetici şifresi (tekrar)', 'password') + '<p class="hata" role="alert"></p><div class="orta"><button class="btn go" type="submit">Şifreyi belirle</button></div></form>' +
      '<p class="small">Yönetici girişi için kullanıcı adı: <b>Admin</b></p>';
  } else if (kip === 'giris') {
    const l = Kullanici.liste();
    h = sekme('giris') + (l.length ? '<div class="hesaplar"><span>Hesaplar:</span>' + l.slice(0, 12).map(function (u) { return '<button type="button" data-hesap="' + esc(u.un) + '">' + esc(Kullanici.isim(u)) + '</button>'; }).join('') + '</div>' : '<p class="small">Bu cihazda henüz öğrenci hesabı yok. "Yeni hesap" bölümünden oluşturabilirsin.</p>') +
      '<form data-form="giris">' + alan('un', 'Kullanıcı adı', 'text', 'maxlength="20"') + alan('pw', 'Şifre', 'password') + '<p class="hata" role="alert"></p><div class="orta"><button class="btn go" type="submit">Giriş yap</button></div></form>' +
      '<p class="small orta-yazi"><button class="baglanti" data-g="unuttum">Şifremi unuttum</button> · Yönetici girişi için kullanıcı adı: Admin</p>';
  } else if (kip === 'yeni') {
    h = sekme('yeni') + '<form data-form="yeni">' + '<div class="iki-alan">' + alan('isim', 'Adın', 'text', 'maxlength="25" autocapitalize="words"') + alan('soyad', 'Soyadın', 'text', 'maxlength="25" autocapitalize="words"') + '</div>' + alan('un', 'Kullanıcı adı (boşluksuz)', 'text', 'maxlength="20"') + alan('pw', 'Şifre (en az 4 karakter)', 'password') + alan('pw2', 'Şifre (tekrar)', 'password') +
      sinifSecimi(3) + gizliSoruAlani() + '<p class="hata" role="alert"></p><div class="orta"><button class="btn go" type="submit">Hesabı oluştur</button></div></form>';
  } else if (kip === 'unuttum') {
    h = '<h2>Şifremi unuttum</h2><p class="small">Kullanıcı adını yaz. Hesabı oluştururken seçtiğin gizli soruyu soracağım.</p><form data-form="unuttum">' + alan('un', 'Kullanıcı adı', 'text', 'maxlength="20"') + '<p class="hata" role="alert"></p><div class="orta"><button class="btn" type="button" data-g="giris">Vazgeç</button><button class="btn go" type="submit">Devam</button></div></form>';
  } else if (kip === 'unuttum2') {
    h = '<h2>Gizli soru</h2><p><b>' + esc(veri.gs) + '</b></p><form data-form="unuttum2" data-id="' + veri.id + '">' + alan('gc', 'Cevabın', 'text', 'maxlength="30"') + alan('pw', 'Yeni şifre (en az 4 karakter)', 'password') + alan('pw2', 'Yeni şifre (tekrar)', 'password') +
      '<p class="hata" role="alert"></p><div class="orta"><button class="btn" type="button" data-g="giris">Vazgeç</button><button class="btn go" type="submit">Şifreyi değiştir</button></div></form><p class="small">Cevabı hatırlamıyorsan yöneticiden şifreni yenilemesini isteyebilirsin.</p>';
  }
  k.innerHTML = h;
  if (kip === 'kurulum') { const ilk = k.querySelector('input'); if (ilk) setTimeout(function () { try { ilk.focus(); } catch (x) { /* yoksay */ } }, 60); }
}
function formVeri(f) { const o = {}; Array.prototype.forEach.call(f.elements, function (e) { if (!e.name) return; if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.value; }); return o; }
function girisAc() { st.sesAcik = true; goster('giris'); girisCiz(Yonetici.hazir() ? 'giris' : 'kurulum'); }
function ogrenciGirdi(u) { Oturum.gir(u.id); nav.sinif = u.sinif; nav.selamlandi = false; anaCiz(); goster('ana'); }
$('#g-kart').addEventListener('click', function (e) {
  const g = e.target.closest('[data-g]'), hs = e.target.closest('[data-hesap]');
  if (g) { girisCiz(g.dataset.g); return; }
  if (hs) { const f = $('#g-kart form'); f.elements.un.value = hs.dataset.hesap; f.elements.pw.focus(); }
});
$('#g-kart').addEventListener('submit', function (e) {
  e.preventDefault();
  const f = e.target, v = formVeri(f), hata = function (m) { f.querySelector('.hata').textContent = m; }, tur = f.dataset.form;
  if (tur === 'kurulum') {
    if (String(v.pw).length < 6) return hata('Yönetici şifresi en az 6 karakter olmalı.');
    if (v.pw !== v.pw2) return hata('İki şifre birbirinin aynısı olmalı.');
    Yonetici.kur(v.pw); console.log('BA_ADMIN kuruldu'); girisCiz('giris'); const un = $('#g-kart [name=un]'); if (un) un.focus(); return;
  }
  if (tur === 'giris') {
    if (anahtar(v.un) === YONETICI_ADI) {
      if (!Yonetici.dogru(v.pw)) return hata('Yönetici şifresi yanlış.');
      Oturum.yoneticiGir(); nav.ogr = null; nav.sekme = 'ogrenciler'; yoneticiCiz(); goster('yonetici'); console.log('BA_VIEW yonetici'); return;
    }
    const u = Kullanici.adla(v.un);
    if (!u) return hata('Bu kullanıcı adıyla bir hesap bulunamadı.');
    if (!Kullanici.sifreDogru(u, v.pw)) return hata('Şifre yanlış. Tekrar dene ya da "Şifremi unuttum" bölümünü kullan.');
    ogrenciGirdi(u); return;
  }
  if (tur === 'yeni') {
    const o = { isim: v.isim, soyad: v.soyad, un: v.un, pw: v.pw, pw2: v.pw2, sinif: +v.sinif, gs: v.gs, gc: v.gc }, m = Kullanici.denetle(o);
    if (m) return hata(m);
    ogrenciGirdi(Kullanici.olustur(o)); return;
  }
  if (tur === 'unuttum') {
    const u = Kullanici.adla(v.un);
    if (!u) return hata('Bu kullanıcı adıyla bir hesap bulunamadı.');
    if (!u.gs || !u.gc) return hata('Bu hesap için gizli soru belirlenmemiş. Yöneticiden şifreni yenilemesini iste.');
    girisCiz('unuttum2', u); return;
  }
  if (tur === 'unuttum2') {
    const u = Kullanici.bul(f.dataset.id);
    if (!u || !Kullanici.cevapDogru(u, v.gc)) return hata('Cevap doğru değil. Büyük-küçük harf fark etmez; tekrar dene.');
    if (String(v.pw).length < 4) return hata('Şifre en az 4 karakter olmalı.');
    if (v.pw !== v.pw2) return hata('İki şifre birbirinin aynısı olmalı.');
    Kullanici.guncelle(u.id, { pw: v.pw }); ogrenciGirdi(u);
  }
});

/* ---------- ana ekran: sınıf ve dersler ---------- */
function bitenKonu(k, l) { return l.filter(function (x) { return k.d && k.d[x.id] && k.d[x.id].test; }).length; }
function anaCiz() {
  const u = Oturum.kullanici(), k = Kayit.al(), ad = Oturum.ad();
  $('#a-ad').textContent = u ? u.ad : 'Misafir'; $('#a-alt').textContent = nav.sinif + '. sınıf dersleri';
  $('#a-sinif').innerHTML = [3, 4].map(function (s) { return '<button data-sinif="' + s + '" aria-pressed="' + (nav.sinif === s) + '">' + s + '. sınıf</button>'; }).join('');
  const dersler = acikDersler(nav.sinif), dolu = dersler.filter(function (d) { return dersKonulari(nav.sinif, d).length; });
  $('#a-dersler').innerHTML = !dersler.length ? '<p class="small">Bu sınıf için açık ders yok. Yönetici, panelindeki "Dersler" bölümünden dersleri açabilir.</p>' : dersler.map(function (d) {
    const l = dersKonulari(nav.sinif, d), b = bitenKonu(k, l);
    return '<button class="ders-kart" data-ders="' + d + '"' + (l.length ? '' : ' disabled') + ' style="--r1:' + DERS_RENK[d][0] + ';--r2:' + DERS_RENK[d][1] + '"><span class="kr-kutu">' + krCiz(Ayar.kar(d)) + '</span><b>' + DERS_AD[d] + '</b>' +
      '<span class="alt">' + (l.length ? b + ' / ' + l.length + ' konu tamam' : 'Hazırlanıyor') + '</span><span class="cubuk"><i style="width:' + (l.length ? b / l.length * 100 : 0) + '%"></i></span></button>';
  }).join('');
  const dinsiz = function (l) { return l.filter(function (x) { return DINI_DERS.indexOf(x) < 0; }); };      // ana ekranda karşılayan: dinî olmayan ilk dersin karakteri
  const kar = Ayar.kar(dinsiz(dolu)[0] || dinsiz(dersler)[0] || dolu[0] || dersler[0] || 'mat'); st.kar = kar;
  const selam = 'Merhaba' + (ad ? ' ' + ad : '') + '! Bugün hangi dersi çalışalım?';
  $('#a-karakter').innerHTML = krCiz(kar); $('#a-balon').innerHTML = '<small>' + krBul(kar).ad + '</small>' + esc(selam);
  if (!nav.selamlandi) { nav.selamlandi = true; Ses.soyle(selam, null, kar); }
  const o = Sure.ozet(k, 14), son = (k.s || []).slice(-3).reverse();
  let h = '<h2 style="font-size:20px">Çalışma özetim</h2><div class="sayilar"><div><b>' + sureYaz(o.bugun) + '</b><span>bugün</span></div><div><b>' + sureYaz(o.hafta) + '</b><span>son 7 gün</span></div><div><b>' + sureYaz(o.toplam) + '</b><span>toplam</span></div><div><b>' + Object.keys(k.d || {}).filter(function (id) { return k.d[id].test; }).length + '</b><span>tamamlanan konu</span></div></div>';
  if (son.length) h += '<h3 class="alt-baslik">Son testlerim</h3>' + son.map(function (r) { return '<div class="kayit-satir"><div><b>' + esc(r.ad || 'Test') + '</b><span>' + tarihYaz(r.z) + ' · ' + r.c + ' / ' + r.n + ' doğru</span></div><button class="btn kucuk" data-incele="' + r.z + '">İncele</button></div>'; }).join('');
  $('#a-ozet').innerHTML = h;
  oyunKartCiz(); eglenceKartCiz(); sozlukKartCiz(); haritaKartCiz(); bilsemKartCiz(); ingOyunKartCiz(); ingMekanKartCiz(); kuranKartCiz(); kuranOyunKartCiz();
}
$('#a-oyun').addEventListener('click', function (e) { const b = e.target.closest('[data-oyna]'); if (b) { oyunAc(b.dataset.oyna); return; } const d = e.target.closest('[data-oyna-dene]'); if (d && ONIZLEME) oyunAc(d.dataset.oynaDene, { deneme: true }); });
$('#a-eglence').addEventListener('click', function (e) { const b = e.target.closest('[data-eglence]'); if (b) eglenceAc(b.dataset.eglence); });
$('#a-sozluk').addEventListener('click', function (e) { const b = e.target.closest('[data-sozluk]'); if (b) Sz.ac(b.dataset.sozluk); });
$('#a-harita').addEventListener('click', function (e) { const b = e.target.closest('[data-harita]'); if (b) Harita.ac(b.dataset.harita); });
$('#a-bilsem').addEventListener('click', function (e) { const b = e.target.closest('[data-bls]'); if (b) { Bilsem.ac(); if (b.dataset.bls === 'basla') Bilsem.basla(); } });
$('#a-kuranoyun').addEventListener('click', function (e) { const b = e.target.closest('[data-ko-oyun]'); if (b) { EgOyun.ac('kuran'); EgOyun.basla(b.dataset.koOyun); } });
$('#a-ingoyun').addEventListener('click', function (e) { const b = e.target.closest('[data-io-oyun]'); if (b) { IngOyun.ac(); IngOyun.basla(b.dataset.ioOyun); return; } const g = e.target.closest('[data-eo-oyun]'); if (g) { EgOyun.ac('ing'); EgOyun.basla(g.dataset.eoOyun); } });
$('#a-sinif').addEventListener('click', function (e) { const b = e.target.closest('[data-sinif]'); if (b) { nav.sinif = +b.dataset.sinif; anaCiz(); } });
$('#a-dersler').addEventListener('click', function (e) { const b = e.target.closest('[data-ders]'); if (b && !b.disabled) { nav.ders = b.dataset.ders; konularCiz(); goster('konular'); } });
function kayitIncele(z, geri) { const r = (Kayit.al().s || []).filter(function (x) { return String(x.z) === String(z); })[0]; if (r) Test.incele(r, r.ad || 'Test', geri); }
$('#a-ozet').addEventListener('click', function (e) { const b = e.target.closest('[data-incele]'); if (b) kayitIncele(b.dataset.incele, function () { anaCiz(); goster('ana'); }); });
$('#a-cikis').addEventListener('click', function () { Ses.sus(); Sure.yaz(); Oturum.cik(); girisAc(); });

/* ---------- ders sayfası: üniteler, konular, ünite testleri, ara sınavlar ---------- */
function sonSinav(k, key) { const l = (k.s || []).filter(function (x) { return x.k === key; }); return l.length ? l[l.length - 1] : null; }
function enIyiSinav(k, key) { let en = null; (k.s || []).forEach(function (x) { if (x.k === key && (!en || x.c / x.n > en.c / en.n)) en = x; }); return en; }
/* aynı dersin sıradaki konusu (önce aynı ünite, sonra sonraki üniteler) */
function sonrakiKonu(d) {
  const l = dersKonulari(d.sinif, d.ders).slice().sort(function (a, b) { return a.birim - b.birim; }), i = l.indexOf(d);
  return i >= 0 && i < l.length - 1 ? l[i + 1] : null;
}
function konularCiz() {
  const s = nav.sinif, d = nav.ders, birimler = birimAdlari(s, d), k = Kayit.al(), kar = Ayar.kar(d);
  st.kar = kar;
  $('#k-baslik').innerHTML = esc(DERS_AD[d]) + '<small>' + s + '. sınıf</small>';
  $('#k-karakter').innerHTML = krCiz(kar); $('#k-balon').innerHTML = '<small>' + krBul(kar).ad + '</small>Hangi konuyu çalışmak istersin? İstediğin üniteye ve konuya girebilirsin.';
  const dolu = []; birimler.forEach(function (ad, i) { if (birimKonulari(s, d, i).length) dolu.push(i); });
  let h = '<div class="gecis"><span>Dersler</span>' + acikDersler(s).map(function (x) { return '<button data-gders="' + x + '" aria-pressed="' + (x === d) + '"' + (dersKonulari(s, x).length ? '' : ' disabled') + '>' + DERS_AD[x] + '</button>'; }).join('') + '</div>';
  if (dolu.length > 1) h += '<div class="gecis"><span>Üniteler</span>' + dolu.map(function (i) { return '<button data-gbirim="' + i + '">' + esc(birimKisa(birimler[i])) + '</button>'; }).join('') + '</div>';
  dolu.forEach(function (i, sira) {
    const l = birimKonulari(s, d, i), ukey = 'u|' + s + '|' + d + '|' + i, us = enIyiSinav(k, ukey);
    h += '<div class="card tema" id="birim-' + i + '"><div><span class="chip">' + esc(birimKisa(birimler[i])) + '</span></div><h2>' + esc(birimUzun(birimler[i])) + '</h2><ul class="konular">' +
      l.map(function (x, n) {
        const dr = (k.d && k.d[x.id]) || {}, t = dr.test;
        const sag = t ? '<span class="yildiz">' + yildizHtml(yildiz(t.en, 8)) + '</span>' : dr.izle || dr.dene ? '<span class="chip">Sürüyor</span>' : '<span class="chip ok">Hazır</span>';
        return '<li><button class="konu acik" data-konu="' + x.id + '"><span class="no">' + (n + 1) + '</span><span class="ad"><b>' + esc(x.ad) + '</b><span>' + esc(x.cikti || '') + (t ? ' · en iyi ' + t.en + ' / 8' : '') + '</span></span><span class="durum">' + sag + '</span></button></li>';
      }).join('') +
      '<li><button class="konu acik sinav" data-sinav="' + ukey + '"><span class="no">★</span><span class="ad"><b>Ünite testi</b><span>' + Ayar.sayi('uniteN') + ' soru · bu ünitenin bütün konularından' + (us ? ' · en iyi ' + us.c + ' / ' + us.n : '') + '</span></span><span class="durum">' + (us ? '<span class="yildiz">' + yildizHtml(yildiz(us.c, us.n)) + '</span>' : '<span class="chip ok">Hazır</span>') + '</span></button></li>' +
      '</ul>' + (us ? '<div class="orta"><button class="btn kucuk" data-incele="' + sonSinav(k, ukey).z + '">Son ünite testimi incele</button></div>' : '') + '</div>';
    if (sira % 2 === 1) {
      const a = dolu[sira - 1], akey = 'a|' + s + '|' + d + '|' + a + '-' + i, as = enIyiSinav(k, akey);
      h += '<div class="card ara"><div><span class="chip">Ara sınav</span></div><h2>' + esc(birimKisa(birimler[a]) + ' ve ' + birimKisa(birimler[i])) + '</h2><p class="small">' + Ayar.sayi('araN') + ' soru. Bitince yanlışlarını görür, doğru cevapların açıklamalarını dinleyebilirsin.' + (as ? ' En iyi sonucun: ' + as.c + ' / ' + as.n + '.' : '') + '</p>' +
        '<div class="orta"><button class="btn sun" data-sinav="' + akey + '">Ara sınava başla</button>' + (as ? '<button class="btn kucuk" data-incele="' + sonSinav(k, akey).z + '">Son ara sınavımı incele</button>' : '') + '</div></div>';
    }
  });
  const bos = birimler.filter(function (ad, i) { return dolu.indexOf(i) < 0; });
  if (!dolu.length) h += '<div class="card"><p>Bu dersin konuları hazırlanıyor.</p></div>';
  else if (bos.length) h += '<div class="card"><h3 style="font-size:18px">Hazırlanan üniteler</h3><p class="small">' + bos.map(esc).join(' · ') + '</p></div>';
  $('#k-icerik').innerHTML = h;
}
function sinavAc(key) {
  const p = key.split('|'), tur = p[0], s = +p[1], d = p[2], bl = p[3].split('-').map(Number), adlar = birimAdlari(s, d);
  let turler = [], konular = []; bl.forEach(function (b) { birimKonulari(s, d, b).forEach(function (x) { turler = turler.concat(x.turler); konular.push(x.id); }); });
  dersAc({ id: key, sinif: s, ders: d, birim: bl[0], ad: tur === 'u' ? 'Ünite testi: ' + birimUzun(adlar[bl[0]]) : 'Ara sınav: ' + bl.map(function (b) { return birimKisa(adlar[b]); }).join(' ve '), cikti: '',
    sinav: { key: key, tur: tur, n: Ayar.sayi(tur === 'u' ? 'uniteN' : 'araN'), konular: konular }, turler: turler, sahneler: [], bolumler: [] });
}
$('#k-icerik').addEventListener('click', function (e) {
  const kn = e.target.closest('[data-konu]'), sn = e.target.closest('[data-sinav]'), gd = e.target.closest('[data-gders]'), gb = e.target.closest('[data-gbirim]'), inc = e.target.closest('[data-incele]');
  if (kn) { dersAc(kn.dataset.konu); return; }
  if (sn) { sinavAc(sn.dataset.sinav); return; }
  if (gd && !gd.disabled) { nav.ders = gd.dataset.gders; konularCiz(); const v = $('#v-konular'); if (v.scrollTo) v.scrollTo(0, 0); return; }
  if (gb) { const el = $('#birim-' + gb.dataset.gbirim); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (inc) kayitIncele(inc.dataset.incele, function () { konularCiz(); goster('konular'); });
});
$('#k-geri').addEventListener('click', function () { Ses.sus(); anaCiz(); goster('ana'); });

/* ---------- grafikler (yönetici paneli): tek seri, tek eksen, ince çubuk, seçili değer etiketleri, altında tablo ---------- */
const GR = { seri: '#257de0', yazi: '#22305A', soluk: '#5B6C93', cizgi: '#DCE5F5' };
function grYazi(x, y, t, boy, renk, hiza, kalin) { return '<text x="' + x + '" y="' + y + '" font-size="' + boy + '" fill="' + (renk || GR.soluk) + '" text-anchor="' + (hiza || 'middle') + '" style="font-family:var(--f-body);font-weight:' + (kalin ? 800 : 700) + '">' + esc(t) + '</text>'; }
function ustSinir(v) { const adimlar = [10, 20, 30, 60, 90, 120, 180, 240, 300, 480, 600]; for (let i = 0; i < adimlar.length; i++) if (v <= adimlar[i]) return adimlar[i]; return Math.ceil(v / 120) * 120; }
/* Günlük çalışma süresi: gunler = [[gün, saniye], ...] */
function grGenislik() { return Math.max(300, Math.min(640, (window.innerWidth || 640) - 68)); }
function grafikGun(gunler) {
  const W = grGenislik(), H = 220, sol = 46, alt = 34, ust = 22, gw = (W - sol - 10) / gunler.length, dk = gunler.map(function (g) { return Math.round(g[1] / 60); }), en = Math.max.apply(null, dk), tavan = ustSinir(Math.max(en, 10)), ph = H - alt - ust;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Son ' + gunler.length + ' günün günlük çalışma süresi">';
  [0, 0.5, 1].forEach(function (o) { const y = ust + ph * (1 - o); s += '<path d="M' + sol + ' ' + y + 'H' + (W - 6) + '" stroke="' + GR.cizgi + '" stroke-width="' + (o ? 1.5 : 2) + '"/>' + grYazi(sol - 8, y + 5, Math.round(tavan * o) + ' dk', 13, GR.soluk, 'end'); });
  gunler.forEach(function (g, i) {
    const x = sol + i * gw + gw / 2, h = dk[i] / tavan * ph, bw = Math.max(6, Math.min(26, gw - 6)), y = ust + ph - h, p = g[0].split('-'), son = i === gunler.length - 1;
    if (dk[i] > 0) s += '<path d="M' + (x - bw / 2) + ' ' + (ust + ph) + 'V' + (y + Math.min(4, h)) + 'q0 -' + Math.min(4, h) + ' ' + Math.min(4, h) + ' -' + Math.min(4, h) + 'H' + (x + bw / 2 - Math.min(4, h)) + 'q' + Math.min(4, h) + ' 0 ' + Math.min(4, h) + ' ' + Math.min(4, h) + 'V' + (ust + ph) + 'Z" fill="' + GR.seri + '"><title>' + (+p[2]) + '.' + (+p[1]) + ': ' + dk[i] + ' dk</title></path>';
    if (dk[i] > 0 && (dk[i] === en || son)) s += grYazi(x, y - 6, dk[i], 13, GR.yazi, 'middle', true);
    if ((gunler.length - 1 - i) % (W < 420 ? 3 : 2) === 0) s += grYazi(x, H - 12, (+p[2]) + '.' + (+p[1]), 13, son ? GR.yazi : GR.soluk, 'middle', son);
    s += '<rect x="' + (x - gw / 2) + '" y="' + ust + '" width="' + gw + '" height="' + (ph + alt) + '" fill="transparent" data-oku="' + (+p[2]) + '.' + (+p[1]) + '.' + p[0] + ': ' + (dk[i] ? dk[i] + ' dk' : 'çalışma yok') + '"/>';
  });
  return s + '</svg>';
}
/* Derslere göre çalışma süresi: yatay çubuklar, değer çubuğun ucunda */
function grafikDers(dersler) {
  const ad = {}; Object.keys(DERS_AD).forEach(function (d) { ad[d] = DERS_AD[d]; }); ad.sozluk = 'Sözlükler'; ad.harita = 'Türkiye Haritası';
  const l = Object.keys(ad).filter(function (d) { return dersler[d]; }).map(function (d) { return [ad[d], dersler[d]]; }).sort(function (a, b) { return b[1] - a[1]; });
  if (!l.length) return '<p class="small">Henüz çalışma süresi kaydı yok.</p>';
  const W = grGenislik(), sat = 34, sol = W < 420 ? 112 : 150, en = l[0][1], H = l.length * sat + 6;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Derslere göre toplam çalışma süresi">';
  l.forEach(function (x, i) { const y = 6 + i * sat, w = Math.max(5, x[1] / en * (W - sol - 96)); s += grYazi(sol - 10, y + 17, x[0], 14.5, GR.yazi, 'end', true) + '<path d="M' + sol + ' ' + y + 'h' + (w - 4) + 'q4 0 4 4v14q0 4 -4 4h-' + (w - 4) + 'Z" fill="' + GR.seri + '"/>' + grYazi(sol + w + 8, y + 17, sureYaz(x[1]), 14, GR.yazi, 'start', true); });
  return s + '</svg>';
}
/* Sınav sonuçları: doğru yüzdesinin zaman içindeki gidişi */
function grafikSinav(kayitlar) {
  const l = kayitlar.slice(-20), W = grGenislik(), H = 210, sol = 46, ust = 20, alt = 30, ph = H - ust - alt, n = l.length, gw = (W - sol - 30) / Math.max(1, n - 1);
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Son ' + n + ' testin doğru yüzdesi">';
  [0, 50, 100].forEach(function (v) { const y = ust + ph * (1 - v / 100); s += '<path d="M' + sol + ' ' + y + 'H' + (W - 6) + '" stroke="' + GR.cizgi + '" stroke-width="' + (v ? 1.5 : 2) + '"/>' + grYazi(sol - 8, y + 5, '%' + v, 13, GR.soluk, 'end'); });
  const nokta = l.map(function (r, i) { return [n === 1 ? sol + (W - sol - 30) / 2 : sol + 12 + i * (gw - 24 / Math.max(1, n - 1)), ust + ph * (1 - r.c / r.n), Math.round(r.c / r.n * 100), r]; });
  if (n > 1) s += '<path d="M' + nokta.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + '" fill="none" stroke="' + GR.seri + '" stroke-width="2" stroke-linejoin="round"/>';
  nokta.forEach(function (p, i) {
    s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.5" fill="' + GR.seri + '" stroke="#fff" stroke-width="2"><title>' + tarihYaz(p[3].z) + ': %' + p[2] + '</title></circle>';
    if (i === n - 1) s += grYazi(Math.min(W - 24, p[0]), p[1] - 12, '%' + p[2], 14, GR.yazi, 'middle', true);
    s += '<rect x="' + (p[0] - 14) + '" y="' + ust + '" width="28" height="' + ph + '" fill="transparent" data-oku="' + tarihYaz(p[3].z) + ' · ' + esc(p[3].ad || 'Test') + ': ' + p[3].c + ' / ' + p[3].n + ' doğru (%' + p[2] + ')"/>';
  });
  s += grYazi(sol + 12, H - 8, n > 1 ? tarihYaz(l[0].z) : '', 13, GR.soluk, 'start') + grYazi(W - 8, H - 8, tarihYaz(l[n - 1].z), 13, GR.soluk, 'end');
  return s + '</svg>';
}
const SINAV_TUR = { k: 'Konu testi', u: 'Ünite testi', a: 'Ara sınav' };

/* ---------- yönetici paneli ---------- */
function ogrOzet(u) {
  const k = Kullanici.ilerleme(u.id), o = Sure.ozet(k, 14), s = k.s || [];
  let top = 0; s.forEach(function (r) { top += r.c / r.n; });
  return { k: k, sure: o, konu: Object.keys(k.d || {}).filter(function (id) { return k.d[id].test; }).length, sinav: s.length, ort: s.length ? Math.round(top / s.length * 100) : null, son: k.son || k.giris || 0 };
}
function ogrFormu(u) {
  return '<form class="ic-form" data-yform="' + (u ? 'duzenle' : 'yeni') + '"' + (u ? ' data-id="' + u.id + '"' : '') + '><h3 style="font-size:19px">' + (u ? esc(u.ad) + ': hesabı düzenle' : 'Yeni öğrenci hesabı') + '</h3>' +
    '<div class="iki-alan">' + alan('isim', 'Adı', 'text', 'maxlength="25" autocapitalize="words"' + (u ? ' value="' + esc(Kullanici.isim(u)) + '"' : '')) + alan('soyad', 'Soyadı', 'text', 'maxlength="25" autocapitalize="words"' + (u ? ' value="' + esc(Kullanici.soyad(u)) + '"' : '')) + '</div>' + alan('un', 'Kullanıcı adı (boşluksuz)', 'text', 'maxlength="20"' + (u ? ' value="' + esc(u.un) + '"' : '')) +
    alan('pw', u ? 'Yeni şifre (değiştirmek istemiyorsanız boş bırakın)' : 'Şifre (en az 4 karakter)', 'password') + sinifSecimi(u ? u.sinif : 3) +
    (u ? '' : gizliSoruAlani()) + '<p class="hata" role="alert"></p><div class="orta"><button class="btn" type="button" data-y="vazgec">Vazgeç</button><button class="btn go" type="submit">' + (u ? 'Kaydet' : 'Hesabı oluştur') + '</button></div></form>';
}
function ogrencilerCiz() {
  const kutu = $('#y-ogrenciler'), l = Kullanici.liste();
  if (nav.ogr && Kullanici.bul(nav.ogr)) { kutu.innerHTML = ogrAyrinti(Kullanici.bul(nav.ogr)); return; }
  nav.ogr = null;
  let h = '<div class="card"><div class="bas-satir"><h2 style="font-size:21px">Öğrenciler (' + l.length + ')</h2><button class="btn primary kucuk" data-y="yeni">Yeni öğrenci</button></div>';
  if (nav.form === 'y-yeni') h += ogrFormu(null);
  if (!l.length && nav.form !== 'y-yeni') h += '<p class="small">Henüz öğrenci hesabı yok. "Yeni öğrenci" ile oluşturabilir ya da öğrencinin giriş ekranındaki "Yeni hesap" bölümünü kullanmasını sağlayabilirsiniz.</p>';
  l.forEach(function (u) {
    const o = ogrOzet(u);
    h += '<div class="ogr"><div class="ogr-ust"><b>' + esc(u.ad) + '</b><span>' + esc(u.un) + ' · ' + u.sinif + '. sınıf' + (o.son ? ' · son çalışma ' + tarihYaz(o.son) : ' · henüz çalışmadı') + '</span></div>' +
      '<div class="sayilar kucuk"><div><b>' + sureYaz(o.sure.bugun) + '</b><span>bugün</span></div><div><b>' + sureYaz(o.sure.hafta) + '</b><span>son 7 gün</span></div><div><b>' + sureYaz(o.sure.toplam) + '</b><span>toplam</span></div><div><b>' + o.konu + '</b><span>konu tamam</span></div><div><b>' + (o.ort === null ? '–' : '%' + o.ort) + '</b><span>test ortalaması</span></div></div>' +
      (nav.form === 'y-duzenle-' + u.id ? ogrFormu(u) : nav.form === 'y-sil-' + u.id ? '<div class="uyari"><p><b>' + esc(u.ad) + '</b> silinsin mi? Bu öğrencinin bütün ilerleme ve sınav kayıtları da silinir; geri alınamaz.</p><div class="orta"><button class="btn" data-y="vazgec">Vazgeç</button><button class="btn tehlike" data-y="sil-onay" data-id="' + u.id + '">Evet, sil</button></div></div>'
        : '<div class="ogr-dugme"><button class="btn primary kucuk" data-y="ayrinti" data-id="' + u.id + '">Gelişimi gör</button><button class="btn kucuk" data-y="duzenle" data-id="' + u.id + '">Düzenle</button><button class="btn kucuk" data-y="sil" data-id="' + u.id + '">Sil</button></div>') + '</div>';
  });
  kutu.innerHTML = h + '</div>';
}
function ogrAyrinti(u) {
  const o = ogrOzet(u), k = o.k, s = (k.s || []).slice();
  let h = '<div class="card"><div class="bas-satir"><button class="btn kucuk" data-y="liste">← Öğrenciler</button><span class="small">' + esc(u.un) + ' · ' + u.sinif + '. sınıf</span></div><h2 style="font-size:23px">' + esc(u.ad) + '</h2>' +
    '<div class="sayilar"><div><b>' + sureYaz(o.sure.bugun) + '</b><span>bugün çalıştı</span></div><div><b>' + sureYaz(o.sure.hafta) + '</b><span>son 7 gün</span></div><div><b>' + sureYaz(o.sure.toplam) + '</b><span>toplam çalışma</span></div><div><b>' + o.konu + '</b><span>tamamlanan konu</span></div><div><b>' + o.sinav + '</b><span>çözülen test</span></div><div><b>' + (o.ort === null ? '–' : '%' + o.ort) + '</b><span>test ortalaması</span></div></div></div>';
  h += '<div class="card"><h3 style="font-size:19px">Günlük çalışma süresi (son 14 gün)</h3><div class="grafik">' + grafikGun(o.sure.gunler) + '</div><p class="oku small" aria-live="polite">Bir güne dokunun: o günün süresi burada görünür.</p>' +
    '<details class="tablo-ac"><summary>Tabloyu göster</summary><table class="tablo"><thead><tr><th>Gün</th><th>Süre</th></tr></thead><tbody>' + o.sure.gunler.slice().reverse().map(function (g) { const p = g[0].split('-'); return '<tr><td>' + p[2] + '.' + p[1] + '.' + p[0] + '</td><td>' + sureYaz(g[1]) + '</td></tr>'; }).join('') + '</tbody></table></details></div>';
  h += '<div class="card"><h3 style="font-size:19px">Derslere göre toplam çalışma süresi</h3><div class="grafik">' + grafikDers(o.sure.dersler) + '</div></div>';
  h += '<div class="card"><h3 style="font-size:19px">Test ve sınav sonuçları</h3>';
  if (!s.length) h += '<p class="small">Henüz çözülmüş test yok.</p>';
  else {
    h += '<div class="grafik">' + grafikSinav(s) + '</div><p class="oku small" aria-live="polite">Bir noktaya dokunun: o testin sonucu burada görünür.</p><table class="tablo"><thead><tr><th>Tarih</th><th>Test</th><th class="dar-gizle">Tür</th><th>Sonuç</th><th></th></tr></thead><tbody>' +
      s.slice().reverse().map(function (r) { return '<tr><td>' + tarihYaz(r.z) + '</td><td>' + esc(r.ad || '') + '</td><td class="dar-gizle">' + SINAV_TUR[r.t] + '</td><td><b>' + r.c + ' / ' + r.n + '</b> (%' + Math.round(r.c / r.n * 100) + ')</td><td><button class="btn kucuk" data-y="incele" data-z="' + r.z + '">İncele</button></td></tr>'; }).join('') + '</tbody></table>';
  }
  h += '</div><div class="card"><h3 style="font-size:19px">Konu ilerlemesi</h3>';
  let var_ = false;
  [3, 4].forEach(function (sn) {
    SINIF_DERS[sn].forEach(function (d) {
      const l = dersKonulari(sn, d); if (!l.length) return;
      const baslanan = l.filter(function (x) { return k.d && k.d[x.id]; });
      if (!baslanan.length && sn !== u.sinif) return;
      var_ = true;
      h += '<h4 class="ders-bas">' + sn + '. sınıf ' + DERS_AD[d] + ' <span>' + bitenKonu(k, l) + ' / ' + l.length + ' konu</span></h4><table class="tablo"><thead><tr><th>Konu</th><th>İzledi</th><th>Denedi</th><th>Test (en iyi)</th><th class="dar-gizle">Kaç kez</th></tr></thead><tbody>' +
        l.map(function (x) { const dr = (k.d && k.d[x.id]) || {}; return '<tr><td>' + esc(x.ad) + '</td><td>' + (dr.izle ? 'Evet' : '–') + '</td><td>' + (dr.dene ? 'Evet' : '–') + '</td><td>' + (dr.test ? '<b>' + dr.test.en + ' / 8</b>' : '–') + '</td><td class="dar-gizle">' + (dr.test ? dr.test.kez : '–') + '</td></tr>'; }).join('') + '</tbody></table>';
    });
  });
  if (!var_) h += '<p class="small">Bu sınıf için hazır konu yok.</p>';
  return h + '</div>';
}
function karakterlerCiz() {
  let h = '<div class="card"><h2 style="font-size:21px">Açık dersler</h2><p class="small">Öğrencilerin göreceği dersleri sınıf sınıf seçin. Kapalı dersler öğrenci ekranında görünmez; öğrencilerin o derslerdeki kayıtları silinmez.</p>' +
    [3, 4].map(function (s) { return '<h3 class="alt-baslik">' + s + '. sınıf</h3>' + SINIF_DERS[s].map(function (d) { const acik = Ayar.aktif(s, d), n = dersKonulari(s, d).length; return '<div class="ders-ac"><div class="kar-ad"><b>' + DERS_AD[d] + '</b><span>' + (n ? n + ' konu hazır' : 'Konuları hazırlanıyor') + '</span></div><div class="ikili-sec" role="group" aria-label="' + s + '. sınıf ' + DERS_AD[d] + '"><button type="button" data-dersac="' + s + '|' + d + '|1" aria-pressed="' + acik + '">Açık</button><button type="button" data-dersac="' + s + '|' + d + '|0" aria-pressed="' + !acik + '">Kapalı</button></div></div>'; }).join(''); }).join('') + '</div>';
  h += '<div class="card"><h2 style="font-size:21px">Derslerin karakterleri</h2><p class="small">Her dersi hangi karakterin anlatacağını seçin. Seçim bütün öğrenciler için geçerlidir. Kur\'an Okuma dersini Emin ya da Emine anlatır; öteki dersleri hayvan karakterler anlatır.</p>';
  Object.keys(DERS_AD).forEach(function (d) {
    const kar = Ayar.kar(d), sinif = [3, 4].filter(function (s) { return SINIF_DERS[s].indexOf(d) >= 0; }).join('. ve ') + '. sınıf';
    h += '<div class="kar-satir"><span class="kr-kutu">' + krCiz(kar) + '</span><div class="kar-ad"><b>' + DERS_AD[d] + '</b><span>' + sinif + '</span></div><label class="alan dar"><span class="gizli">' + DERS_AD[d] + ' karakteri</span><select data-kar-ders="' + d + '">' +
      krSecenek(d).map(function (c) { return '<option value="' + c.id + '"' + (c.id === kar ? ' selected' : '') + '>' + c.ad + ' (' + c.tur + ')</option>'; }).join('') + '</select></label></div>';
  });
  h += '</div>';
  /* sözlük bölümleri: her birinin anlatıcısı ayrı seçilir, bölümler tek tek açılıp kapatılabilir */
  h += '<div class="card"><h2 style="font-size:21px">Sözlüklerin karakterleri</h2><p class="small">Sözlük bölümlerini hangi karakterin anlatacağını ayrı ayrı seçin. Bölümü kapatırsanız öğrenci ekranında görünmez.</p>';
  const sa = Ayar.sozluk();
  SZ_BOLUM.forEach(function (b) {
    const kar = Ayar.kar(b.k), acik = sa[b.k] !== false;
    h += '<div class="kar-satir"><span class="kr-kutu">' + krCiz(kar) + '</span><div class="kar-ad"><b>' + b.simge + ' ' + b.ad + '</b><span>' + SzVeri.sayi(b.k).toLocaleString('tr') + ' madde</span></div>' +
      '<label class="alan dar"><span class="gizli">' + b.ad + ' karakteri</span><select data-kar-ders="' + b.k + '">' +
      krSecenek(b.k).map(function (c) { return '<option value="' + c.id + '"' + (c.id === kar ? ' selected' : '') + '>' + c.ad + ' (' + c.tur + ')</option>'; }).join('') + '</select></label>' +
      '<div class="ikili-sec" role="group" aria-label="' + b.ad + ' açık mı"><button type="button" data-sozac="' + b.k + '|1" aria-pressed="' + acik + '">Açık</button><button type="button" data-sozac="' + b.k + '|0" aria-pressed="' + !acik + '">Kapalı</button></div></div>';
  });
  h += '</div>';
  /* Türkiye haritası oyunları: anlatıcı karakter ve açık bölümler */
  h += '<div class="card"><h2 style="font-size:21px">Türkiye Haritası bölümü</h2><p class="small">Harita oyunlarını hangi karakterin anlatacağını seçin; oyunları tek tek açıp kapatabilirsiniz.</p>';
  const hk = Ayar.kar('hrt'), ha = Ayar.harita();
  h += '<div class="kar-satir"><span class="kr-kutu">' + krCiz(hk) + '</span><div class="kar-ad"><b>🗺️ Harita anlatıcısı</b><span>Bütün harita oyunları</span></div>' +
    '<label class="alan dar"><span class="gizli">Harita karakteri</span><select data-kar-ders="hrt">' +
    krSecenek('hrt').map(function (c) { return '<option value="' + c.id + '"' + (c.id === hk ? ' selected' : '') + '>' + c.ad + ' (' + c.tur + ')</option>'; }).join('') + '</select></label></div>';
  HR_MOD.forEach(function (m) {
    const acik = ha[m.k] !== false;
    h += '<div class="ders-ac"><div class="kar-ad"><b>' + m.simge + ' ' + m.ad + '</b><span>' + (m.k === 'kesif' ? 'Serbest gezinme' : 'Oyun') + '</span></div>' +
      '<div class="ikili-sec" role="group" aria-label="' + m.ad + ' açık mı"><button type="button" data-hrac="' + m.k + '|1" aria-pressed="' + acik + '">Açık</button><button type="button" data-hrac="' + m.k + '|0" aria-pressed="' + !acik + '">Kapalı</button></div></div>';
  });
  $('#y-karakterler').innerHTML = h + '</div>';
}
function ayarlarCiz() {
  const sec = function (ad, secenekler) { const v = Ayar.sayi(ad); return '<div class="ikili-sec cok">' + secenekler.map(function (n) { return '<button type="button" data-ayar="' + ad + '" data-v="' + n + '" aria-pressed="' + (v === n) + '">' + n + '</button>'; }).join('') + '</div>'; };
  const efekt = Ayar.al().efekt !== false, oa = Ayar.oyun();
  const oyDeger = function (yol) { const p = yol.split('.'); return p.length === 1 ? oa[yol] : oa[p[0]][p[1]]; };
  const oySec = function (yol, secenekler, etiket) { const v = oyDeger(yol); return '<div class="ikili-sec cok">' + secenekler.map(function (n) { return '<button type="button" data-oyun-ayar="' + yol + '" data-v="' + n + '" aria-pressed="' + (v === n) + '">' + (etiket ? etiket(n) : n) + '</button>'; }).join('') + '</div>'; };
  const oyAcKapa = function (yol) { const v = !!oyDeger(yol); return '<div class="ikili-sec cok"><button type="button" data-oyun-ayar="' + yol + '" data-b="1" aria-pressed="' + v + '">Açık</button><button type="button" data-oyun-ayar="' + yol + '" data-b="0" aria-pressed="' + !v + '">Kapalı</button></div>'; };
  const yuzdeEt = function (n) { return '%' + n; };
  const oyOrtak = function (k) { return '<div class="alan"><span>Oyun</span>' + oyAcKapa(k + '.acik') + '</div><div class="alan"><span>Oyunu kazandıran başarı yüzdesi</span>' + oySec(k + '.yuzde', [60, 70, 80, 90, 100], yuzdeEt) + '</div><div class="alan"><span>Her başarıda kazanılan hak (' + OYUN_BILGI[k].birim + ') — varsayılan 5</span>' + oySec(k + '.hak', [1, 2, 3, 5, 10]) + '</div>'; };
  const oyBlok = function (k, aciklama, ek) { return '<div class="oyun-ayar"><h3 class="alt-baslik">' + OYUN_BILGI[k].ad + '</h3><p class="small">' + aciklama + '</p>' + oyOrtak(k) + (ek || '') + '<div class="orta"><button class="btn sun" type="button" data-oyun-dene="' + k + '">' + OYUN_BILGI[k].ad + ' oyununu dene</button></div></div>'; };
  const oyunlarKart = '<div class="card"><h2 style="font-size:21px">Teneffüs Arası (ödül oyunları)</h2><p class="small">Öğrenci bir konu testinde, ünite testinde ya da ara sınavda bir oyunun başarı yüzdesine ulaşınca o oyundan hak kazanır. Yanlışları yeniden çözmek hak kazandırmaz. Hakkı olmayan öğrencide oyun kilitli görünür. Ayarlar bütün öğrenciler için geçerlidir.</p>' +
    '<div class="alan"><span>Bir günde en çok kaç kez ödül kazanılabilir</span>' + oySec('gunluk', [1, 2, 3, 5, 0], function (n) { return n || 'Sınırsız'; }) + '</div><div class="alan"><span>Oyun sesleri (tribün, düdük, tezahürat, müzik)</span>' + oyAcKapa('ses') + '</div>' +
    oyBlok('pen', 'Aslan şut çeker, kartal kaleyi korur. Her hak bir eldir; bir elde ' + OYUN_ATIS + ' penaltı vardır.') +
    oyBlok('es', 'Kartların arkasında aynı resimden ikişer tane saklıdır. Süre ve tıklama hakkı bitmeden bütün eşleri bulan kazanır.',
      '<div class="alan"><span>Kart sayısı</span>' + oySec('es.kart', [16, 24, 32], function (n) { return n + ' kart'; }) + '</div><div class="alan"><span>Süre</span>' + oySec('es.sure', [120, 180, 240, 300, 0], function (n) { return n ? n / 60 + ' dk' : 'Sınırsız'; }) + '</div><div class="alan"><span>Tıklama hakkı (çevrilen kart sayısı)</span>' + oySec('es.tik', [60, 80, 100, 120, 0], function (n) { return n || 'Sınırsız'; }) + '</div>') +
    oyBlok('su', 'Her satırda, her sütunda ve her kalın çizgili kutuda her resim yalnız bir kez bulunur. Öğrenci açık seviyelerden birini seçer.',
      '<div class="alan"><span>Kolay: 4 x 4 (4 resim)</span>' + oyAcKapa('su.s4') + '</div><div class="alan"><span>Orta: 6 x 6 (6 resim)</span>' + oyAcKapa('su.s6') + '</div><div class="alan"><span>Zor: 9 x 9 (9 resim)</span>' + oyAcKapa('su.s9') + '</div><div class="alan"><span>Usta: 16 x 16 (16 resim)</span>' + oyAcKapa('su.s16') + '</div>') +
    oyBlok('bl', 'Yan yana duran aynı resimlere dokununca grup patlar. Bölümler 4 resimle başlar, son bölümde 16 resmin hepsi tahtadadır. Her hak bir bölümdür; ' + BL_HAMLE + ' hamlede hedef puana ulaşan bölümü geçer.',
      '<div class="alan"><span>Tahta boyutu</span>' + oySec('bl.boyut', [8, 10], function (n) { return n + ' x ' + n; }) + '</div><div class="alan"><span>Patlaması için yan yana en az kaç aynı resim olmalı</span>' + oySec('bl.enaz', [2, 3]) + '</div>') +
    oyBlok('as', 'Gizli kelimenin harflerini tek tek tahmin eder. Yanlış tahminlerde adam asmaca çizimi tamamlanır; kelime bitmeden hata hakkı dolmamalıdır.',
      '<div class="alan"><span>Bir oyunda kaç kelime sorulsun</span>' + oySec('as.kelime', [3, 5, 8, 10]) + '</div><div class="alan"><span>Hata hakkı</span>' + oySec('as.hata', [6, 8, 10]) + '</div><div class="alan"><span>İpucu (kelimenin anlamı) gösterilsin mi</span>' + oyAcKapa('as.ipucu') + '</div>') +
    oyBlok('pi', 'Ekrandan akan siyah karolara sırayla dokunarak bilinen bir ezgiyi çalar. Öğrenci 120 parça arasından seçim yapabilir.',
      '<div class="alan"><span>Bir oyunda karo sayısı</span>' + oySec('pi.karo', [30, 50, 80, 120]) + '</div><div class="alan"><span>Akış hızı</span>' + oySec('pi.hiz', [1, 2, 3], function (n) { return ['Yavaş', 'Orta', 'Hızlı'][n - 1]; }) + '</div>') +
    oyBlok('yi', 'Yılan rakamları yutarak hedef sayıya tam ulaşmaya çalışır; fazla yutarsa tur biter.',
      '<div class="alan"><span>Tur süresi</span>' + oySec('yi.sure', [20, 30, 45, 60], function (n) { return n + ' sn'; }) + '</div><div class="alan"><span>Bir oyunda tur sayısı</span>' + oySec('yi.tur', [3, 5, 8]) + '</div>') + '</div>';
  const mufKart = '<div class="card"><h2 style="font-size:21px">Öğretim programı</h2>' +
    '<p class="small">Konular iki programda da aynıdır; yalnızca ünite ve tema yerleşimi değişir. 2026-2027 eğitim öğretim yılında ilkokulda 1, 2 ve 3. sınıflar Türkiye Yüzyılı Maarif Modeli ile, 4. sınıf önceki öğretim programı ile okur.</p>' +
    [3, 4].map(function (sn) {
      const v = Ayar.mufredat(sn);
      return '<div class="alan"><span>' + sn + '. sınıf</span><div class="ikili-sec cok">' +
        ['maarif', 'onceki'].map(function (p) {
          return '<button type="button" data-muf="' + sn + '" data-v="' + p + '" aria-pressed="' + (v === p) + '">' +
            (p === 'maarif' ? 'Maarif Modeli' : 'Önceki program') + '</button>';
        }).join('') + '</div></div>' +
        '<p class="small">Seçili: ' + esc(MUFREDAT_AD[v]) + '</p>';
    }).join('') + '</div>';
  $('#y-ayarlar').innerHTML = mufKart + '<div class="card"><h2 style="font-size:21px">Sınav ayarları</h2><div class="alan"><span>Ünite testindeki soru sayısı</span>' + sec('uniteN', [10, 15, 20]) + '</div><div class="alan"><span>Ara sınavdaki soru sayısı</span>' + sec('araN', [15, 20, 25, 30]) + '</div><p class="small">Konu testleri 8 sorudur. Ayarlar bütün öğrenciler için geçerlidir.</p></div>' +
    '<div class="card"><h2 style="font-size:21px">Karakter sesleri</h2><p class="small">Bazı karakterler ara sıra kendi sesini çıkarır (miyavlama, havlama, cıvıltı, vızıltı, su sesi). Anlatım sırasında ses çıkarmazlar.</p><div class="ikili-sec cok"><button type="button" data-efekt="1" aria-pressed="' + efekt + '">Açık</button><button type="button" data-efekt="0" aria-pressed="' + !efekt + '">Kapalı</button></div>' +
    '<h3 class="alt-baslik">Sesleri dinle</h3>' + KARAKTERLER.filter(function (c) { return !c.cocuk; }).map(function (c) { const l = []; Object.keys(EFEKT_KR[c.id] || {}).forEach(function (t) { [].concat(EFEKT_KR[c.id][t]).forEach(function (s) { if (l.indexOf(s) < 0) l.push(s); }); }); return '<div class="efekt-satir"><b>' + c.ad + ' (' + c.tur.toLocaleLowerCase('tr') + ')</b>' + (l.length ? l.map(function (s) { return '<button type="button" class="btn kucuk" data-efekt-dinle="' + s + '">' + EFEKT_AD[s] + '</button>'; }).join('') : '<span class="small">Henüz gerçek ses kaydı yok; sessiz.</span>') + '</div>'; }).join('') + '<p class="small" style="margin-top:10px">' + EFEKT_KAYNAK + '</p></div>' +
    oyunlarKart +
    '<div class="card"><h2 style="font-size:21px">Yönetici şifresi</h2><form data-yform="sifre">' + alan('eski', 'Şimdiki şifre', 'password') + alan('pw', 'Yeni şifre (en az 6 karakter)', 'password') + alan('pw2', 'Yeni şifre (tekrar)', 'password') + '<p class="hata" role="alert"></p><div class="orta"><button class="btn go" type="submit">Şifreyi değiştir</button></div></form></div>';
}
function yoneticiCiz() {
  hepsi('#y-sekmeler [data-sekme]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.sekme === nav.sekme)); });
  ['ogrenciler', 'karakterler', 'sesler', 'ayarlar'].forEach(function (x) { $('#y-' + x).hidden = x !== nav.sekme; });
  if (nav.sekme === 'ogrenciler') ogrencilerCiz();
  if (nav.sekme === 'karakterler') karakterlerCiz();
  if (nav.sekme === 'sesler') { dillerCiz(); seslerCiz(); tonCiz(); }
  if (nav.sekme === 'ayarlar') ayarlarCiz();
}
$('#y-sekmeler').addEventListener('click', function (e) { const b = e.target.closest('[data-sekme]'); if (b) { Ses.sus(); nav.sekme = b.dataset.sekme; nav.form = ''; yoneticiCiz(); } });
$('#y-cikis').addEventListener('click', function () { Ses.sus(); Oturum.cik(); girisAc(); });
$('#v-yonetici').addEventListener('click', function (e) {
  const y = e.target.closest('[data-y]'), ay = e.target.closest('[data-ayar]'), ef = e.target.closest('[data-efekt]'), ok = e.target.closest('[data-oku]');
  if (ok) { const p = ok.closest('.card').querySelector('.oku'); if (p) p.textContent = ok.getAttribute('data-oku'); return; }
  const hr = e.target.closest('[data-hrac]'); if (hr) { const p = hr.dataset.hrac.split('|'); Ayar.haritaYaz(p[0], p[1] === '1'); karakterlerCiz(); return; }
  const sz = e.target.closest('[data-sozac]'); if (sz) { const p = sz.dataset.sozac.split('|'); Ayar.sozlukYaz(p[0], p[1] === '1'); karakterlerCiz(); return; }
  const da = e.target.closest('[data-dersac]'); if (da) { const p = da.dataset.dersac.split('|'); Ayar.aktifYaz(+p[0], p[1], p[2] === '1'); karakterlerCiz(); return; }
  if (ay) { Ayar.sayiYaz(ay.dataset.ayar, +ay.dataset.v); ayarlarCiz(); return; }
  const mf = e.target.closest('[data-muf]');
  if (mf) { const kaydir = $('#v-yonetici').scrollTop; Ayar.mufredatYaz(+mf.dataset.muf, mf.dataset.v); ayarlarCiz(); $('#v-yonetici').scrollTop = kaydir; return; }
  /* karakter sesleri: "Sesleri dinle" düğmeleri ve aç/kapa (bu iki işleyici oyun ayarları eklenirken düşmüştü; 17.12.2026'da geri kondu) */
  const dinle = e.target.closest('[data-efekt-dinle]'); if (dinle) { Efekt.cal(dinle.dataset.efektDinle, 0.5); window.__sonEfekt = 'dinle:' + dinle.dataset.efektDinle; return; }
  if (ef) { const o = Ayar.al(), kaydir = $('#v-yonetici').scrollTop; o.efekt = ef.dataset.efekt === '1'; Ayar.yaz(o); ayarlarCiz(); $('#v-yonetici').scrollTop = kaydir; return; }
  const oya = e.target.closest('[data-oyun-ayar]');
  if (oya) {
    const yol = oya.dataset.oyunAyar, v = oya.dataset.b !== undefined ? oya.dataset.b === '1' : +oya.dataset.v, kaydir = $('#v-yonetici').scrollTop;
    /* sudokuda en az bir seviye açık kalmalı */
    if (/^su\.s\d/.test(yol) && !v && ['s4', 's6', 's9', 's16'].filter(function (a) { return Ayar.oyun().su[a] && 'su.' + a !== yol; }).length === 0) return;
    Ayar.oyunYaz(yol, v); ayarlarCiz(); $('#v-yonetici').scrollTop = kaydir; return;
  }
  const od = e.target.closest('[data-oyun-dene]'); if (od) { oyunAc(od.dataset.oyunDene, { deneme: true, geri: function () { goster('yonetici'); yoneticiCiz(); } }); return; }
  if (!y) return;
  const is = y.dataset.y, id = y.dataset.id;
  if (is === 'yeni') nav.form = 'y-yeni';
  else if (is === 'vazgec') nav.form = '';
  else if (is === 'duzenle') nav.form = 'y-duzenle-' + id;
  else if (is === 'sil') nav.form = 'y-sil-' + id;
  else if (is === 'sil-onay') { Kullanici.sil(id); nav.form = ''; }
  else if (is === 'ayrinti') { nav.ogr = id; nav.form = ''; }
  else if (is === 'liste') nav.ogr = null;
  else if (is === 'incele') {
    const u = Kullanici.bul(nav.ogr), r = (Kullanici.ilerleme(nav.ogr).s || []).filter(function (x) { return String(x.z) === y.dataset.z; })[0];
    if (u && r) Test.incele(r, u.ad + ' · ' + (r.ad || 'Test'), function () { yoneticiCiz(); goster('yonetici'); });
    return;
  }
  ogrencilerCiz(); const v = $('#v-yonetici'); if ((is === 'ayrinti' || is === 'liste') && v.scrollTo) v.scrollTo(0, 0);
});
$('#v-yonetici').addEventListener('change', function (e) {
  const s = e.target.closest('[data-kar-ders]');
  if (s) {
    const kod = s.dataset.karDers, soz = SZ_BOLUM.filter(function (b) { return b.k === kod; })[0];
    Ayar.karYaz(kod, s.value); karakterlerCiz();
    const c = krBul(s.value);
    const nere = soz ? soz.ad + ' bölümünü' : kod === 'hrt' ? 'Türkiye Haritası bölümünü' : DERS_AD[kod] + ' dersini';
    Ses.soyle('Merhaba! Ben ' + c.ad + '. ' + nere + ' ben anlatacağım.', null, c.id);
  }
});
$('#v-yonetici').addEventListener('submit', function (e) {
  e.preventDefault();
  const f = e.target, v = formVeri(f), hata = function (m) { f.querySelector('.hata').textContent = m; }, tur = f.dataset.yform;
  if (tur === 'yeni') {
    const o = { isim: v.isim, soyad: v.soyad, un: v.un, pw: v.pw, sinif: +v.sinif, gs: v.gs, gc: v.gc }, m = Kullanici.denetle(o);
    if (m) return hata(m);
    Kullanici.olustur(o); nav.form = ''; ogrencilerCiz(); return;
  }
  if (tur === 'duzenle') {
    const o = { isim: v.isim, soyad: v.soyad, un: v.un, sinif: +v.sinif }; if (v.pw) o.pw = v.pw;
    const m = Kullanici.denetle(o, f.dataset.id);
    if (m) return hata(m);
    Kullanici.guncelle(f.dataset.id, o); nav.form = ''; ogrencilerCiz(); return;
  }
  if (tur === 'sifre') {
    if (!Yonetici.dogru(v.eski)) return hata('Şimdiki şifre yanlış.');
    if (String(v.pw).length < 6) return hata('Yeni şifre en az 6 karakter olmalı.');
    if (v.pw !== v.pw2) return hata('İki şifre birbirinin aynısı olmalı.');
    Yonetici.kur(v.pw); ayarlarCiz(); $('#y-ayarlar .hata').textContent = 'Yönetici şifresi değiştirildi.';
  }
});

/* ---------- hakkında ---------- */
function hakkindaAc() { $('#hk-resim').src = HAKKINDA_RESIM; $('#hk-metin').textContent = HAKKINDA; $('#hk-surum').textContent = 'Sürüm ' + (typeof SURUM === 'string' ? SURUM : '') + ' · ' + DERSLER.length + ' konu'; $('#hakkinda').hidden = false; $('#hk-kapat').focus(); }
document.addEventListener('click', function (e) { if (e.target.closest('[data-hakkinda]')) hakkindaAc(); else if (e.target.id === 'hk-kapat' || e.target.id === 'hakkinda') $('#hakkinda').hidden = true; });

/* ---------- açılış, kapanış, geri tuşu ---------- */
hepsi('[data-simge]').forEach(function (el) { if (typeof SIMGE === 'string') el.src = SIMGE; });
$('#kapat').addEventListener('click', function () { Ses.sus(); Sure.yaz(); Oturum.cik(); perde('kapat', function () { goster('kapali'); }); });
$('#yeniden-ac').addEventListener('click', function () { girisAc(); perde('ac'); });
/* Tabletin geri tuşu: önce açık pencere, sonra bir önceki ekran; ana ekranda uygulama arka plana alınır */
window.baGeri = function () {
  if (!$('#hakkinda').hidden) { $('#hakkinda').hidden = true; return 'ok'; }
  if (st.gorunum === 'oyun') { Oyun.kapat(); return 'ok'; }
  if (st.gorunum === 'masa') { Masa.kapat(); return 'ok'; }
  if (st.gorunum === 'eglence') { Eg.kapat(); return 'ok'; }
  if (st.gorunum === 'ders') { derstenCik(); return 'ok'; }
  if (st.gorunum === 'konular') { Ses.sus(); anaCiz(); goster('ana'); return 'ok'; }
  if (st.gorunum === 'yonetici' && nav.ogr) { nav.ogr = null; ogrencilerCiz(); return 'ok'; }
  return 'exit';
};
/* Uygulama arka plana alınınca (Android onPause) ya da sekme gizlenince: ders duraklar, konuşma ve kayıtlar susar.
   Aksi hâlde konuşma motoru arka planda sürer, ders ekranı donar ve dönünce ses ile ekran birbirinden kopar. */
window.baArkaPlan = function () {
  try { if (typeof Oy !== 'undefined' && Oy.oynuyor) Oy.dur(); } catch (e) { /* yoksay */ }
  try { Ses.sus(); } catch (e) { /* yoksay */ }
  try { if (typeof KuranDinle !== 'undefined' && KuranDinle.a && !KuranDinle.a.paused) KuranDinle.a.pause(); } catch (e) { /* yoksay */ }
  try { if (typeof Kuran !== 'undefined' && Kuran.duraklat) Kuran.duraklat(); } catch (e) { /* yoksay */ }
};
document.addEventListener('visibilitychange', function () { if (document.hidden) window.baArkaPlan(); });
/* Yönetici · seslendirme dilleri düğmeleri: eksik dili kurma ekranını açar, dönüşte listeyi tazeler. */
(function () {
  const el = $('#dil-liste'); if (!el) return;
  el.addEventListener('click', function (e) {
    const b = e.target.closest('[data-dil]'); if (!b) return;
    const is = b.dataset.dil;
    if (is === 'tazele') { if (Ses.tazele) Ses.tazele(); dillerCiz(); seslerCiz(); return; }
    const oldu = Ses.ayarAc && Ses.ayarAc(is === 'indir');
    if (!oldu) { b.insertAdjacentHTML('afterend', '<span class="not" style="margin-left:8px">Bu ekran açılamadı. Tablette Ayarlar \u2192 Erişilebilirlik \u2192 Metin okuma bölümünü kullanın.</span>'); b.disabled = true; }
  });
  /* uygulamaya geri dönünce ses listesi yenilenir: yeni kurulan dil hemen görünsün */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && nav.sekme === 'sesler' && st.gorunum === 'yonetici') { if (Ses.tazele) Ses.tazele(); dillerCiz(); seslerCiz(); }
  });
})();
Masa.kur(); Bilsem.kur(); IngOyun.kur(); IngMekan.kur(); Kuran.kur();
/* Derste "ses yüklü değil" uyarısındaki düğme: cihazın ses verisi yükleme ekranını açar */
(function () {
  const el = $('#iz-ses-not2'); if (!el) return;
  el.addEventListener('click', function (e) {
    const b = e.target.closest('[data-dil-yukle]'); if (!b) return;
    const oldu = Ses.ayarAc && Ses.ayarAc(true);
    if (!oldu) { b.insertAdjacentHTML('afterend', ' Bu ekran açılamadı. Ayarlar \u2192 Erişilebilirlik \u2192 Metin okuma bölümünü kullanın.'); b.disabled = true; }
  });
  /* uygulamaya geri dönünce ses listesi yenilenir: yeni kurulan dil hemen görünsün */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (Ses.tazele) Ses.tazele(); setTimeout(dilNotu, 600); } });
})();
window.__ba = { HARITA_O: HARITA_O, arSoruSes: arSoruSes, arSoruBicim: arSoruBicim, cevapSes: cevapSes, adKat: adKat, kutla: kutla, ingParcala: ingParcala, ING_KELIME: ING_KELIME, ING_SOZ: ING_SOZ, ING_CUMLE: ING_CUMLE, Oy: Oy, bilgiEnvanter: bilgiEnvanter, bilgiIlgili: bilgiIlgili, bilgiReferans: bilgiReferans, bilgiTamam: bilgiTamam, bilgiTamamSinav: bilgiTamamSinav, konuHazirla: konuHazirla, konuSirasi: konuSirasi, KuranDinle: typeof KuranDinle !== 'undefined' ? KuranDinle : null, kk4Ciz: typeof kk4Ciz === 'function' ? kk4Ciz : null, kk4Var: typeof kk4Var === 'function' ? kk4Var : null, FOTO: FOTO, IM_CIZ: typeof IM_CIZ !== 'undefined' ? IM_CIZ : null, kkYol: function (w) { return (typeof kk4Var === 'function' && kk4Var(w)) ? 'kk4' : (typeof kk3Var === 'function' && kk3Var(w)) ? 'kk3' : (typeof kkSahneVar === 'function' && kkSahneVar(w)) ? 'sahne' : (typeof kkVar === 'function' && kkVar(w)) ? 'kk' : ''; }, arSigdir: arSigdir, arOlc: arOlc, arSoruSes: arSoruSes, ingParcala: ingParcala, ingMetinTr: ingMetinTr, ingOkunusYap: ingOkunusYap, ING_SOZ: ING_SOZ, ING_CUMLE: ING_CUMLE, ING_KELIME: ING_KELIME, AR_AYET: AR_AYET, arLatinCevir: arLatinCevir, cevapSes: cevapSes, FIKRA: FIKRA, FIKRA_RESIM: typeof FIKRA_RESIM !== 'undefined' ? FIKRA_RESIM : null, BILMECE: BILMECE, TEKERLEME: TEKERLEME, BILGI: BILGI, EgOyun: EgOyun, EO_OYUN: EO_OYUN, Kuran: Kuran, kuranKartCiz: kuranKartCiz, kuranOyunKartCiz: kuranOyunKartCiz, KO_BOLUM: KO_BOLUM, koListe: koListe, koSureler: koSureler, ogretilen: ogretilen, ogretildiMi: ogretildiMi, testUret: testUret, Ses: Ses, AR_OKU: AR_OKU, arOkunus: arOkunus, arMetinOku: arMetinOku, arVar: arVar, birimAdlari: birimAdlari, konuBirimi: konuBirimi, BIRIM: BIRIM, BIRIM_M: BIRIM_M, HARITA_M: HARITA_M, TEMEL: TEMEL, MUFREDAT_AD: MUFREDAT_AD, yoneticiCiz: yoneticiCiz, IngMekan: IngMekan, IMK_MEKAN: IMK_MEKAN, IMK_GRUP: IMK_GRUP, ingMekanKartCiz: ingMekanKartCiz, IngOyun: IngOyun, IO_KELIME: IO_KELIME, IO_CUMLE: IO_CUMLE, ingOyunKartCiz: ingOyunKartCiz, Bilsem: Bilsem, BilsemMotor: BilsemMotor, bilsemKartCiz: bilsemKartCiz, Harita: Harita, HrVeri: HrVeri, HR_NEHIR: HR_NEHIR, HR_DAG: HR_DAG, HR_OVA: HR_OVA, HR_GOL: HR_GOL, HR_MOD: HR_MOD, haritaKartCiz: haritaKartCiz, Sz: Sz, SzVeri: SzVeri, SzAra: SzAra, SzYildiz: SzYildiz, SZ_BOLUM: SZ_BOLUM, SZ_KURAL: SZ_KURAL, sozlukKartCiz: sozlukKartCiz, szHece: szHece, boOzelListe: boOzelListe, boSayfa: boSayfa, Boyama: Boyama, BoMuzik: BoMuzik, boResim: boResim, boMandala: boMandala, Hazine: Hazine, HzMuzik: HzMuzik, BuOyun: BuOyun, EG_BOLUM: EG_BOLUM, Asmaca: Asmaca, Piyano: Piyano, Yilan: Yilan, YiMuzik: YiMuzik, Eg: Eg, EGLENCE: EGLENCE, bmBulmaca: bmBulmaca, BULMACA: BULMACA, eglenceKartCiz: eglenceKartCiz, Oyun: Oyun, Odul: Odul, OyunSes: OyunSes, EsBul: EsBul, Sudoku: Sudoku, BlokOyun: BlokOyun, Masa: Masa, suBulmaca: suBulmaca, suMantik: suMantik, suBirimler: suBirimler, krCiz: krCiz, krSecenek: krSecenek, Efekt: Efekt, Oy: Oy, Test: Test, st: st, D: function () { return D; }, Canli: Canli, nav: nav, dersAc: dersAc, sinavAc: sinavAc, anaCiz: anaCiz, konularCiz: konularCiz, goster: goster, Kullanici: Kullanici, Oturum: Oturum, Ayar: Ayar, Kayit: Kayit, Sure: Sure, Yonetici: Yonetici, DERSLER: DERSLER, soruUret: soruUret, testUret: testUret };
(function () {
  Sure.basla(); Sure.aktifMi = function () { return Oy.oynuyor; };
  const n = (Depo.al(A_ACILIS, 0) || 0) + 1; Depo.yaz(A_ACILIS, n);
  if (Oturum.surdur()) { nav.sinif = Oturum.sinif(); anaCiz(); goster('ana'); } else girisAc();
  console.log('BA_READY view=' + st.gorunum + ' tts=' + Ses.yerel + ' yonetici=' + (Yonetici.hazir() ? 'kurulu' : 'kurulmadi') + ' acilis=' + n + ' konu=' + DERSLER.length);
  perde('ac');
})();
