/* Uygulama kabuğu: profil → dil → dilin ana sayfası → bölümler. İki dil birbirinden tamamen ayrıdır; biri ötekinin ekranında geçmez.
   Uygulama(kok, { hazirMi: bölüm => bool }) */
function Uygulama(kok) {
  const DILLER = { ka: { ad: 'Gürcüce', oz: 'ქართული', harf: 'ა ბ გ', selam: 'გამარჯობა!' }, en: { ad: 'İngilizce', oz: 'English', harf: 'A B C', selam: 'Hello!' } };
  const DUZEY = { a1: 'Başlangıç', a2: 'Temel', b1: 'Orta', b2: 'Orta üstü', c1: 'İleri', c2: 'Ustalık' }, DZ = Object.keys(DUZEY);
  const YUZ = ['yuz-01', 'yuz-02', 'yuz-03', 'yuz-04', 'yuz-05', 'yuz-06', 'yuz-07', 'yuz-08', 'yuz-09', 'yuz-10', 'yuz-11', 'yuz-12', 'yuz-13', 'yuz-14', 'yuz-15', 'yuz-16', 'yuz-17', 'yuz-18', 'yuz-19', 'yuz-20', 'yuz-21', 'yuz-22', 'yuz-23', 'yuz-24', 'yuz-25', 'yuz-26', 'yuz-27', 'yuz-28', 'yuz-29', 'yuz-30', 'yuz-31', 'yuz-32', 'yuz-33', 'yuz-34', 'yuz-35', 'yuz-36', 'yuz-37', 'yuz-38', 'yuz-39', 'yuz-40', 'yuz-41', 'yuz-42', 'yuz-43', 'yuz-44', 'yuz-45', 'yuz-46', 'yuz-47', 'yuz-48', 'yuz-49', 'yuz-50', 'yuz-51', 'yuz-52', 'yuz-53', 'yuz-54', 'yuz-55', 'yuz-56', 'yuz-57', 'yuz-58', 'yuz-59', 'yuz-60', 'yuz-61', 'yuz-62', 'yuz-63', 'yuz-64', 'yuz-65', 'yuz-66', 'yuz-67', 'yuz-68', 'yuz-69', 'yuz-70', 'yuz-71', 'yuz-72', 'yuz-73', 'yuz-74', 'yuz-75', 'yuz-76', 'yuz-77', 'yuz-78', 'yuz-79', 'yuz-80', 'yuz-81', 'yuz-82', 'yuz-83', 'yuz-84', 'yuz-85', 'yuz-86', 'yuz-87', 'yuz-88', 'yuz-89', 'yuz-90', 'yuz-91', 'yuz-92', 'yuz-93', 'yuz-94', 'yuz-95', 'yuz-96', 'yuz-97', 'yuz-98', 'yuz-99', 'yuz-100', 'yuz-101', 'yuz-102', 'yuz-103', 'yuz-104', 'yuz-105', 'yuz-106', 'yuz-107', 'yuz-108', 'yuz-109', 'yuz-110', 'yuz-111', 'yuz-112', 'yuz-113', 'yuz-114', 'yuz-115', 'yuz-116', 'yuz-117', 'yuz-118', 'yuz-119', 'yuz-120', 'yuz-121', 'yuz-122', 'yuz-123', 'yuz-124', 'yuz-125', 'yuz-126', 'yuz-127', 'yuz-128', 'yuz-129', 'yuz-130', 'yuz-131', 'yuz-132', 'yuz-133', 'yuz-134', 'yuz-135', 'yuz-136', 'yuz-137', 'yuz-138', 'yuz-139', 'yuz-140', 'yuz-141', 'yuz-142', 'yuz-143', 'yuz-144', 'yuz-145', 'yuz-146', 'yuz-147', 'yuz-148', 'yuz-149', 'yuz-150', 'yuz-151', 'yuz-152', 'yuz-153', 'yuz-154', 'yuz-155', 'yuz-156', 'yuz-157', 'yuz-158', 'yuz-159', 'yuz-160', 'yuz-161', 'yuz-162', 'yuz-163', 'yuz-164', 'yuz-165', 'yuz-166', 'yuz-167', 'yuz-168', 'yuz-169', 'yuz-170', 'yuz-171', 'yuz-172', 'yuz-173', 'yuz-174', 'yuz-175', 'yuz-176', 'yuz-177', 'yuz-178', 'yuz-179', 'yuz-180', 'yuz-181', 'yuz-182', 'yuz-183', 'yuz-184', 'yuz-185', 'yuz-186', 'yuz-187', 'yuz-188', 'yuz-189', 'yuz-190', 'yuz-191', 'yuz-192', 'yuz-193', 'yuz-194', 'yuz-195', 'yuz-196', 'yuz-197', 'yuz-198', 'yuz-199', 'yuz-200', 'yuz-201', 'yuz-202', 'yuz-203', 'yuz-204', 'yuz-205', 'yuz-206', 'yuz-207', 'yuz-208', 'yuz-209', 'yuz-210', 'yuz-211', 'yuz-212', 'yuz-213', 'yuz-214', 'yuz-215', 'yuz-216', 'yuz-217', 'yuz-218', 'yuz-219', 'yuz-220', 'yuz-221', 'yuz-222', 'yuz-223', 'yuz-224', 'yuz-225', 'yuz-226', 'yuz-227', 'yuz-228', 'yuz-229', 'yuz-230', 'yuz-231', 'yuz-232', 'yuz-233', 'yuz-234', 'yuz-235', 'yuz-236', 'yuz-237', 'yuz-238', 'yuz-239', 'yuz-240', 'yuz-241', 'yuz-242', 'yuz-243', 'yuz-244', 'yuz-245', 'yuz-246', 'yuz-247', 'yuz-248', 'yuz-249', 'yuz-250', 'yuz-251', 'yuz-252', 'yuz-253', 'yuz-254', 'yuz-255', 'yuz-256', 'yuz-257', 'yuz-258', 'yuz-259', 'yuz-260', 'yuz-261', 'yuz-262', 'yuz-263', 'yuz-264', 'yuz-265', 'yuz-266', 'yuz-267', 'yuz-268', 'yuz-269', 'yuz-270', 'yuz-271', 'yuz-272', 'yuz-273', 'yuz-274', 'yuz-275', 'yuz-276', 'yuz-277', 'yuz-278', 'yuz-279', 'yuz-280', 'yuz-281', 'yuz-282', 'yuz-283', 'yuz-284', 'yuz-285', 'yuz-286', 'yuz-287', 'yuz-288', 'yuz-289', 'yuz-290', 'yuz-291', 'yuz-292', 'yuz-293', 'yuz-294', 'yuz-295', 'yuz-296', 'yuz-297', 'yuz-298', 'yuz-299', 'yuz-300', 'yuz-301', 'yuz-302', 'yuz-303', 'yuz-304', 'yuz-305', 'yuz-306', 'yuz-307', 'yuz-308', 'yuz-309', 'yuz-310', 'yuz-311', 'yuz-312', 'yuz-313', 'yuz-314', 'yuz-315', 'yuz-316', 'yuz-317', 'yuz-318', 'yuz-319', 'yuz-320', 'yuz-321', 'yuz-322', 'yuz-323', 'yuz-324', 'yuz-325', 'yuz-326', 'yuz-328', 'yuz-329', 'yuz-330', 'yuz-331', 'yuz-332', 'yuz-333', 'yuz-334', 'yuz-335', 'yuz-336', 'yuz-337', 'yuz-338', 'yuz-339', 'yuz-340', 'yuz-341', 'yuz-342', 'yuz-343', 'yuz-344', 'yuz-345', 'yuz-346', 'yuz-347', 'yuz-348', 'yuz-349', 'yuz-350', 'yuz-351', 'yuz-352', 'yuz-353', 'yuz-354', 'yuz-355', 'yuz-356', 'yuz-357', 'yuz-358', 'yuz-359', 'yuz-360', 'yuz-361', 'yuz-362', 'yuz-363', 'yuz-364', 'yuz-365', 'yuz-366', 'yuz-367', 'yuz-368', 'yuz-369', 'yuz-370', 'yuz-371', 'yuz-372', 'yuz-373', 'yuz-374', 'yuz-375', 'yuz-376', 'yuz-377', 'yuz-378', '1f981', '1f431', '1f436', '1f98a', '1f989', '1f418', '1f43c', '1f427', '1f42c', '1f422', '1f98b', '1f33b', '1f680', '26bd', '1f3b8', '1f3a8', '1f6b2', '1f388'];
  let yol = [], acik = null, V = null, no = 0;

  /* ---- küçük yardımcılar ---- */
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) if (o[k] != null) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  const foto = function (r) { return Kaynak.resim(r.indexOf('/') < 0 ? 'foto/' + r : r); }, img = function (ust, r, c) { return h('img', { src: foto(r), alt: '', class: c, draggable: 'false', loading: 'lazy' }, ust); };
  function metin(ust, t, dil) { t.split(/(\{[^}]*\})/).forEach(function (p) { if (p[0] === '{') h('span', { lang: dil }, ust, p.slice(1, -1)); else if (p) ust.append(p); }); return ust; }
  const dugme = function (ust, c, is, f) { const b = h('button', { class: c, 'data-is': is }, ust); b.onclick = f; return b; };
  const say = function (o) { return Object.keys(o).length; };

  /* ---- ilerleme ---- */
  const puanlar = function (dil) { return Depo.al('ders_' + dil) || {}; };                       /* 'a1_01_3': 5 → ders · 'a1_01': 9 → ünite testi · 'a1_ara1', 'a1_bitirme' */
  function kaydet(dil, id, p) { const o = puanlar(dil); if (p > (o[id] || 0)) { o[id] = p; Depo.yaz('ders_' + dil, o); } }
  const dizin = function (dil) { return Kaynak.veri('dizin_' + dil); };
  const birimler = function (D, k) { const L = []; D[k].u.forEach(function (u, i) { L.push(u); const a = D[k].ara[(i + 1) / 5 - 1]; if ((i + 1) % 5 === 0 && a) L.push(a); }); if (D[k].bitirme) L.push(D[k].bitirme); return L; };   /* ünite ve sınavlar, sırasıyla */
  function oran(D, dil, k, P_) { const P = P_ || puanlar(dil); let t = 0, g = 0; birimler(D, k).forEach(function (u) { (u.d || []).forEach(function (d) { t++; if (P[k + '_' + u.n + '_' + d.no]) g++; }); t++; if (P[k + '_' + u.n]) g++; }); return [g, t]; }
  /* sırası gelen ders ya da sınav: son çalışılan yerden sonraki ilk geçilmemiş adım */
  function siradaki(D, dil, sonra) {
    const P = puanlar(dil), L = []; DZ.forEach(function (k) { if (D[k]) birimler(D, k).forEach(function (u) { (u.d || []).forEach(function (d) { L.push({ k: k, u: u, d: d, id: k + '_' + u.n + '_' + d.no }); }); L.push({ k: k, u: u, d: null, id: k + '_' + u.n }); }); });
    const s = sonra || Depo.al('son_' + dil); let i = s ? L.findIndex(function (x) { return x.id === s; }) : 0; if (i < 0) i = 0; if (sonra) return L[i + 1] || null;
    for (let j = 0; j < L.length; j++) { const x = L[(i + j) % L.length]; if (!P[x.id]) return x; } return null;
  }
  const gecme = function (n) { return Math.round(n * .8); };

  /* ---- gezinme ---- */
  function git(y, sessiz) { yol = y.slice(); if (!sessiz) try { history.pushState({ y: yol }, ''); } catch (e) { } ciz(); }
  function geri() { if (acik && acik.geri && acik.geri()) return; git(ust(yol)); }
  function ust(y) { if (y[0] === 'panel') return ['profiller']; if (y[1] === 'sozluk') return y.slice(0, y.length > 2 ? 2 : 1); if (y[1] === 'dersler' && y.length > 4) return y.slice(0, 4); if (y[1] === 'dersler' && y.length === 4) return y.slice(0, 3); if (y[1] === 'dersler' || y[1] === 'sinav') return y.length > 3 ? y.slice(0, 3) : y.slice(0, 1); return y.slice(0, -1); }
  window.addEventListener('popstate', function (e) { if (e.state && e.state.y) git(e.state.y, true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && yol.length && !kok.querySelector('.drs')) geri(); });
  function temizle() { no++; Rozet.kapat(); if (acik && acik.kapat) acik.kapat(); acik = null; Ses.dur(); kok.textContent = ''; kok.className = 'uyg'; const p = Depo.profil(); document.documentElement.style.zoom = p && p.buyuk ? 1.15 : ''; }
  async function ciz() {
    temizle(); const n = no, p = Depo.profil(); if (!p && yol[0] !== 'yeni' && yol[0] !== 'panel') { profiller(); return; }
    if (yol[0] === 'yeni' || yol[0] === 'profil') { profilForm(yol[0] === 'profil' ? p : null); return; }
    if (yol[0] !== 'panel') Panel.acik = false; Sure.dil(DILLER[yol[0]] ? yol[0] : null);
    if (yol[0] === 'profiller') { profiller(); return; } if (yol[0] === 'panel') { panel(); return; }
    if (yol[0] === 'yardim') { Yardim(cerceve('Nasıl kullanılır?', true), { resim: img }); return; } if (!yol.length) { diller(); return; }
    const dil = yol[0]; if (!DILLER[dil]) { git([], true); return; }
    let D; try { D = await hazirla(dil); } catch (e) { if (n === no) hata(e); return; } if (n !== no) return;
    const s = { undefined: dilSayfa, dersler: yol.length > 4 ? dersAc : yol.length === 4 ? unite : dersler, sinav: yol.length > 3 ? sinavAc : sinavlar, alfabe: alfabe, oyun: yol.length > 2 ? oyunAc : oyunlar, diyalog: yol.length > 2 ? diyalogAc : diyaloglar, oku: yol.length > 2 ? okuAc : okumalar, kesfet: yol.length > 2 ? kesifAc : kesifler, yarisma: yarismaAc, tekrar: tekrarAc, rozet: rozetler, sozluk: yol.length > 2 ? sozlukAc : sozlukler, ses: dil === 'en' ? sesler_ : null }[yol[1]];
    try { await (s || dilSayfa)(D, dil, n); } catch (e) { if (n === no) hata(e); }
    if (n === no) { window.scrollTo(0, 0); if (!acik && yol[1] !== 'rozet') Rozet.bak(dil, rozetL(D, dil), img, function () { git([dil, 'rozet']); }); }
  }
  function hata(e) { temizle(); if (Kaynak.gom.yalniz) { const k = cerceve('Denemede yok', true); h('p', { class: 'ack' }, k, 'Bu deneme sayfasına yalnız birkaç ünite ve diyalog kondu. Programın kendisinde hepsi var.'); return; } const k = cerceve('Bir sorun oldu', true); h('p', { class: 'ack' }, k, 'Bu bölümün dosyası bulunamadı ya da okunamadı. Programın bütün klasörünün birlikte durduğundan emin ol.'); h('p', { class: 'ack' }, k, 'Ayrıntı: ' + (e && e.message || e)); }

  /* ---- dilin verisi ---- */
  const seviye = {};
  async function hazirla(dil) { const r = await Promise.all([dizin(dil), Kaynak.veri('sozluk_' + dil), Kaynak.veri('soz_' + dil)]); if (!V || V.dil !== dil) V = kur(dil, r[1], r[2]); await sesUygula(dil); return r[0]; }
  /* okuyucu ses (şimdilik İngilizcede dört ses): her profil kendi sesini seçer */
  async function sesUygula(dil) { const ad = dil === 'en' ? Depo.al('ses_en') || '' : '', simdi = Kaynak.sesAdi || ''; if (ad === simdi) return; const S = ad ? await Kaynak.veri('sesler_en').catch(function () { return null; }) : null; Kaynak.sesSec(ad, S && S.v[ad]); Ses.bosalt(); }
  function kur(dil, sozluk, S) {   /* S: { ses:{sözcük:karma}, harf:{ა:{w,v}}, harfSes:{ა:karma}, ornek:{…}, oyun:[[sözcük,Türkçe,resim]] } */
    const tem = function (t) { return t.replace(/…/g, '...').replace(/\s+/g, ' ').trim(); };
    return { dil: dil, sozluk: sozluk, harf: S.harf, ornek: S.ornek, resim: Kaynak.resim, harfSes: function (c) { return Kaynak.ses((S.harfSes || {})[c]); }, sozSes: function (s) { return Kaynak.ses(S.ses[s]); },
      anlatSes: function (h) { return Kaynak.sesYolu(h, 'tr'); }, oto: function (a) { if (arguments.length) Depo.yaz('oto_anlat', a ? 1 : 0); return !!Depo.al('oto_anlat'); },
      sesKarma: Kaynak.ses, ses: function (t, kim) {   /* tireli Gürcüce sözcüklerin sesi tiresiz, İngilizce metindeki Türkçe adların sesi sade harfli anahtarla kayıtlı (ders_ses/topla.py) */
        const a = tem(t), M = seviye[dil] || {}, kn = a.replace(/^[–—\s]+|[–—\s]+$/g, ''), y = dil === 'ka' ? a.replace(/-/g, '') : a.replace(/[ğıçöüşĞİÇÖÜŞ]/g, function (c) { return { 'ğ': 'g', 'ı': 'i', 'ç': 'c', 'ö': 'o', 'ü': 'u', 'ş': 'sh', 'Ğ': 'G', 'İ': 'I', 'Ç': 'C', 'Ö': 'O', 'Ü': 'U', 'Ş': 'Sh' }[c]; });
        const F = [a, kn, y, y.replace(/[.!?]+$/, '')]; for (const f of F) { const k = kim ? M[f + '|' + kim] : M[f] || S.ses[f] || (f.length === 1 && S.ses[f.toLowerCase()]); if (k) return Kaynak.ses(k); }
        if (kim) return null; const s0 = a.replace(/[.,!?;:“”„"()…]/g, ' ').trim().replace(/^-+|-+$/g, '').replace(/\s+/g, ' ').trim(), e = (S.ek || {})[s0.toLowerCase()] || M[s0] || S.ses[s0]; return e ? Kaynak.ses(e) : null;
      }, oyun: S.oyun.map(function (x) { return { s: x[0], t: x[1], r: Kaynak.resim(x[2]) }; }) };
  }
  async function sesler(dil, k) { seviye[dil] = await Kaynak.veri('ses_' + dil + '_' + k).catch(function () { return {}; }); }

  /* ---- ortak çerçeve ---- */
  function cerceve(baslik, geriVar, dil, alt) {
    const u = h('header', { class: 'ub' }, kok), i = h('div', {}, u); if (geriVar) { const b = simgeli(dugme(i, 'yuv', 'geri', geri), 'geri'); b.setAttribute('aria-label', 'Geri'); }
    const t = h('h1', {}, i); if (baslik) metin(t, baslik, dil); if (alt) h('small', {}, t, alt); const p = Depo.profil();
    if (p) { const b = dugme(i, 'ben', 'profil', function () { git(['profiller']); }); b.setAttribute('aria-label', p.ad + ' — profili değiştir'); img(b, p.resim); h('span', {}, b, p.ad); }
    return h('main', { class: 'ic' }, kok);
  }
  /* konu şeridi: yuvarlak simge + ad, yatay kayar. L: [[değer, ad, simge]…] */
  const serit = function (ust, is, etiket, L, al, koy) {
    const c = h('div', { class: 'konular', role: 'group', 'aria-label': etiket }, ust), B = L.map(function (x) { const b = dugme(c, '', is + '-' + (x[0] || 'hepsi'), function () { koy(x[0]); goster(); }); img(b, x[2], x[2].indexOf('foto') === 0 ? 'ft' : null).loading = 'eager'; h('span', {}, b, x[1]); return b; });
    const goster = function () { L.forEach(function (x, i) { const v = al() === x[0]; B[i].setAttribute('aria-pressed', String(v)); if (v) requestAnimationFrame(function () { c.scrollLeft = B[i].offsetLeft - (c.clientWidth - B[i].offsetWidth) / 2; }); }); }; goster(); return c;
  };
  const KONU_S = { ev: 'simge/ev', se: 'simge/sehir', yi: 'simge/yemek', gi: 'simge/aski', ok: 'simge/mezuniyet', is: 'simge/evrakcanta', ul: 'simge/araba', vu: 'simge/ilkyardim', 'do': 'simge/agac', dz: 'simge/yelkenli', mv: 'simge/gunes', hv: 'simge/pati', sa: 'simge/maske', mu: 'simge/muzik', sp: 'simge/futbol', ku: 'simge/konfeti', 'x-': 'simge/kisiler', ma: 'simge/kale', uz: 'simge/saturn' };
  const ALAN_S = { 'Dil Bilgisi': 'yapboz', 'Konuşma': 'diyalog', 'Çeviri': 'ceviri', 'Sözcük': 'sozluk', 'Okuma': 'kitap', 'Edebiyat': 'tuykalem', 'Yazma': 'yaz', 'Dinleme': 'kulaklik', 'Kültür': 'dunya', 'Harf ve Ses': 'alfabe' };
  const cubuk = function (ust, a, b) { const c = h('div', { class: 'cubuk', role: 'img', 'aria-label': b + ' adımın ' + a + ' tanesi bitti' }, ust); h('i', {}, c).style.transform = 'scaleX(' + (b ? a / b : 0) + ')'; return c; };

  /* ---- profiller ---- */
  function profiller() {
    const k = h('main', { class: 'ic kars' }, kok), L = Depo.profiller(); h('h1', {}, k, L.length ? 'Kim çalışıyor?' : 'Hoş geldin!'); if (!L.length) h('p', { class: 'ack' }, k, 'Önce adını yazıp bir resim seç. Herkesin ilerlemesi ayrı tutulur.');
    const g = h('div', { class: 'kisiler' }, k); L.forEach(function (p) { const b = dugme(g, 'kisi', 'sec', function () { Depo.sec(p.id); git([]); }); img(b, p.resim); h('b', {}, b, p.ad); });
    const y = dugme(g, 'kisi yeni', 'yeni', function () { git(['yeni']); }); img(y, 'simge/kisiekle'); h('b', {}, y, L.length ? 'Yeni kişi' : 'Başla');
    if (Depo.profil()) { const s = h('p', { class: 'orta' }, k); simgeli(dugme(s, 'duz sim', 'duzenle', function () { git(['profil']); }), 'duzenle', Depo.profil().ad + ' için ayarlar'); }
    const s = h('p', { class: 'orta' }, k); simgeli(dugme(s, 'duz sim', 'panel', function () { git(['panel']); }), L.length ? 'ilerleme' : 'yedekyukle', L.length ? 'İlerleme ve yedek' : 'Yedekten yükle');
  }
  /* veli paneli */
  function panel() { const k = cerceve('İlerleme ve yedek', true), d = {}; Object.keys(DILLER).forEach(function (x) { d[x] = { ad: DILLER[x].ad }; }); acik = Panel(h('div', {}, k), { diller: d, duzey: DUZEY, dizin: dizin, oran: oran, oyun: OYUN, rozet: function (D, dil, id) { return rozetL(D, dil, function (k) { return Depo.alP(id, k + '_' + dil); }).filter(Rozet.kazanildi); }, resim: img, yuz: YUZ, kisi: yol[1] ? +yol[1] : null, sec: function (id) { yol = ['panel', String(id)]; try { history.replaceState({ y: yol }, ''); } catch (e) { } } }); }
  function profilForm(p) {
    const k = cerceve(p ? p.ad + ' için ayarlar' : 'Yeni kişi', p || Depo.profiller().length > 0); let r = p ? p.resim : YUZ[Math.floor(Math.random() * 90)], b = p ? !!p.buyuk : false;
    const f = h('form', { class: 'form' }, k); h('label', { for: 'pad' }, f, 'Adı'); const a = h('input', { id: 'pad', maxlength: 18, autocomplete: 'off', placeholder: 'Örneğin Ayşe', value: p ? p.ad : null }, f);
    const yb = h('label', { class: 'anahtar' }, f), yi = h('input', { type: 'checkbox' }, yb); yi.checked = b; yb.insertAdjacentHTML('beforeend', simge('buyukyazi')); h('span', {}, yb, 'Büyük yazı'); yi.onchange = function () { b = yi.checked; };
    /* yüzler kullanıcının verdiği sayfalar (9'ar): numara aralıkları gorsel/tarif/yuzler.txt */
    const ar = function () { return [].concat.apply([], Array.prototype.map.call(arguments, function (a) { return YUZ.filter(function (y) { const n = /^yuz-/.test(y) ? +y.slice(4) : 0; return n >= a[0] && n <= a[1]; }); })); };
    const G = [['Çocuk ve genç', ar([343, 360], [289, 315], [118, 135], [262, 270], [277, 279], [286, 288])], ['Yetişkin', ar([316, 324], [361, 363], [365, 365], [334, 342], [371, 376], [378, 378], [1, 90])], ['Sağlık, eğitim', ar([325, 326], [332, 332], [368, 368], [91, 99], [181, 189], [273, 273], [285, 285], [109, 117], [271, 271])], ['Meslek', ar([328, 331], [364, 364], [366, 367], [369, 370], [377, 377], [100, 108], [136, 180], [190, 216], [235, 261], [272, 272], [274, 276], [280, 280], [282, 284])], ['Sanat, spor', ar([333, 333], [217, 234], [281, 281])], ['Hayvan, eşya', YUZ.filter(function (y) { return !/^yuz-/.test(y); })]]; let B = [];
    const isaretle = function () { B.forEach(function (d) { d.setAttribute('aria-pressed', String(d.dataset.r === r)); }); };
    h('p', { class: 'etk', id: 'petk' }, f, 'Resmini seç'); const st = h('div', { class: 'sekme yuzsek', role: 'group', 'aria-labelledby': 'petk' }, f), yz = h('div', { class: 'yuzler', role: 'group', 'aria-labelledby': 'petk' }, f);
    const grup = function (n) { yz.innerHTML = ''; B = G[n][1].map(function (x) { const d = dugme(yz, '', 'yuz', function () { r = x; isaretle(); }); d.type = 'button'; d.dataset.r = x; d.setAttribute('aria-label', 'Resim ' + (YUZ.indexOf(x) + 1)); img(d, x).loading = 'lazy'; return d; }); isaretle(); S.forEach(function (d, i) { d.setAttribute('aria-pressed', String(i === n)); }); };
    const S = G.map(function (g, i) { const d = dugme(st, '', 'yuzgrup', function () { grup(i); }); d.type = 'button'; d.textContent = g[0]; return d; }); grup(Math.max(0, G.findIndex(function (g) { return g[1].indexOf(r) >= 0; })));
    const s = h('div', { class: 'sira yapis' }, f), d = h('button', { class: 'ana', 'data-is': 'kaydet', type: 'submit' }, s, p ? 'Kaydet' : 'Başla');
    f.onsubmit = function (e) { e.preventDefault(); const ad = a.value.trim(); if (!ad) { a.focus(); a.setAttribute('aria-invalid', 'true'); return; } const o = { ad: ad, resim: r, buyuk: b }; if (p) Depo.degistir(p.id, o); else Depo.ekle(o); git([]); };
    if (p) { const x = dugme(s, 'tehlike', 'sil', function () { if (x.dataset.emin) { Depo.sil(p.id); git([]); return; } x.dataset.emin = 1; x.textContent = 'Bütün ilerlemesi silinir. Emin misin?'; }); x.type = 'button'; simgeli(x, 'kisisil', 'Bu kişiyi sil'); } else setTimeout(function () { a.focus(); }, 60);
  }

  /* ---- dil seçimi ---- */
  async function diller() {
    const n = no, p = Depo.profil(), k = cerceve('', false); kok.querySelector('.ub h1').textContent = 'Merhaba ' + p.ad; h('p', { class: 'ack' }, k, 'Hangi dili çalışacaksın?'); if (window.DIL_SES === false) h('p', { class: 'sesyok' }, k, 'Ses paketi henüz kopyalanmadı. ses.pak ve ses.dzn dosyalarını Dosyalar uygulamasında “Dil Programı” klasörüne koyup buraya dön.'); const g = h('div', { class: 'diller' }, k);
    for (const d of Object.keys(DILLER)) {
      const x = DILLER[d], b = dugme(g, 'dil ' + d, 'dil-' + d, function () { git([d]); }); const hf = h('span', { class: 'harfler', 'aria-hidden': 'true' }, b); img(hf, d === 'ka' ? 'simge/gurcuce' : 'simge/ingilizce'); h('span', { lang: d }, hf, x.harf); h('b', {}, b, x.ad); h('span', { class: 'oz', lang: d }, b, x.oz); const a = h('small', {}, b, ' ');
      dizin(d).then(function (D) { if (n !== no) return; const P = puanlar(d); if (!say(P)) { a.textContent = 'Yeni başlıyorsun'; return; } const s = siradaki(D, d); a.textContent = s ? s.k.toUpperCase() + ' · ' + (s.u.d ? s.u.n.replace(/^0/, '') + '. ünite' : s.u.tr) : 'Bütün dersler bitti!'; }).catch(function () { });
    }
    simgeli(dugme(h('p', { class: 'orta yrda' }, k), 'duz sim', 'yardim', function () { git(['yardim']); }), 'yardim', 'Nasıl kullanılır?');
  }

  /* ---- dilin ana sayfası ---- */
  function dilSayfa(D, dil) {
    const k = cerceve(DILLER[dil].ad, true, dil), s = siradaki(D, dil), yeni = !say(puanlar(dil));
    if (s) { const b = dugme(k, 'devam', 'devam', function () { ac(dil, s); }); if (s.u.r) img(b, s.u.r); const t = h('span', {}, b); { const m = h('small', {}, t); h('span', {}, m, yeni ? 'Buradan başla' : 'Kaldığın yer'); h('span', {}, m, s.k.toUpperCase() + (s.u.d ? ' · Ünite ' + s.u.n.replace(/^0/, '') : '')); } metin(h('b', {}, t), s.d ? s.d.ad : s.u.d ? 'Ünite testi: ' + s.u.tr : s.u.tr, dil); simgeli(h('i', { class: 'ok' }, b), 'oynat'); }
    const tk = h('div', {}, k); tekrarKarti(tk, dil);
    if (dil === 'en') { const b = dugme(k, 'sessat', 'ses', function () { git([dil, 'ses']); }); b.innerHTML = simge('okuyan'); const t = h('span', {}, b, 'Okuyan ses: '); h('b', {}, t, SESLER.find(function (x) { return x[0] === (Depo.al('ses_en') || ''); })[1]); h('em', {}, b, 'Değiştir'); }
    const g = h('div', { class: 'bolumler' }, k), P = function (is, r, ad, ack, f) { const b = dugme(g, 'bolum', is, f || null); img(b, r); h('b', {}, b, ad); h('small', {}, b, ack); if (!f) { b.disabled = true; h('em', {}, b, 'Hazırlanıyor'); } };
    P('dersler', 'simge/dersler', 'Dersler', 'A1–C2 arası konular', function () { git([dil, 'dersler', s ? s.k : 'a1']); });
    if (dil === 'ka') P('alfabe', 'simge/alfabe', 'Alfabe', '33 harfi dinle, izle, yaz', function () { git([dil, 'alfabe']); });
    P('oyun', 'simge/oyunlar', 'Oyunlar', 'Oynayarak pekiştir', function () { git([dil, 'oyun']); });
    P('diyalog', 'simge/diyalog', 'Diyaloglar', '200 yerde karşılıklı konuşma', function () { git([dil, 'diyalog']); }); P('oku', 'simge/oku', 'Oku ve dinle', 'Fıkra, öykü ve edebiyat metinleri', function () { git([dil, 'oku']); }); P('kesfet', 'simge/kesfet', 'Keşfet', '199 yer; resme dokun, adını duy', function () { git([dil, 'kesfet']); });
    P('sozluk', 'simge/sozluk', 'Sözlük', 'İki yönde ara, dinle, biriktir', function () { git([dil, 'sozluk']); }); P('sinav', 'simge/sinav', 'Sınavlar', 'Ara sınavlar ve bitirme sınavları', function () { git([dil, 'sinav', s ? s.k : 'a1']); });
    P('tekrar', 'simge/tekrar', 'Tekrar', 'Öğrendiğin sözcükleri unutma', function () { git([dil, 'tekrar']); });
    P('yarisma', 'simge/yarisma', 'Yarışma', dil === 'ka' ? 'Gürcistan’ı tanıyor musun?' : 'İngiltere’yi tanıyor musun?', function () { git([dil, 'yarisma']); });
    { const R = rozetL(D, dil), q = R.filter(Rozet.kazanildi).length; P('rozet', 'simge/madalya', 'Rozetler', q ? q + ' rozet kazandın' : 'Çalıştıkça kazan', function () { git([dil, 'rozet']); }); }
  }
  /* ---- rozetler ---- */
  const rozetL = function (D, dil, al_) { const al = al_ || function (k) { return Depo.al(k + '_' + dil); }, B = al('rozet') || []; return Rozet.hesap(D, al, OYUN.filter(function (o) { return o.dil.indexOf(dil) >= 0; }).map(function (o) { return o.is === 'cumlediz' || o.is === 'duydiz' ? o.is : 'oyun_' + o.is; })).map(function (x) { if (B.indexOf(x.k) >= 0) x.v = x.n; return x; }); };   /* kazanılan rozet geri alınmaz */
  function rozetler(D, dil) { const L = rozetL(D, dil); Depo.yaz('rozet_' + dil, L.filter(Rozet.kazanildi).map(function (x) { return x.k; })); Rozet.sayfa(cerceve('Rozetler', true, dil), L, img); }
  /* düzey başlığı: kullanıcının büyüyen ağaç rozetiyle */
  const dzBaslik = function (k, dz) { const b = h('h2', { class: 'dzad dzr' }, k); img(b, 'rozet/duzey-' + dz); h('span', {}, b, dz.toUpperCase() + ' · ' + DUZEY[dz]); return b; };
  function ac(dil, s) { git(s.d ? [dil, 'dersler', s.k, s.u.n, String(s.d.no)] : s.u.d ? [dil, 'dersler', s.k, s.u.n, 'test'] : [dil, 'sinav', s.k, s.u.n]); }

  /* ---- aralıklı tekrar ---- */
  const gecilen = function (dil) { return Object.keys(puanlar(dil)).filter(function (i) { return /^[abc]\d_\d\d_\d$/.test(i); }); }, yildizli = function (dil) { const o = Depo.al('sozcuklerim_' + dil) || {}; return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); };
  /* ana sayfada: bugün sorulacak sözcük varsa kart */
  function tekrarKarti(e, dil) {
    const G = gecilen(dil), Y = yildizli(dil); if (!G.length && !Y.length) return; const n = no; Kaynak.veri('tekrar_' + dil).then(function (X) {
      if (n !== no) return; const Df = TekrarDefter(dil), g = Df.gelen().length, y = Math.min(TekrarYeni(Df, X, G, Y).length, Df.yeniHak()); if (!g && !y) return;
      const b = dugme(e, 'tkkart', 'tekrar-bugun', function () { git([dil, 'tekrar']); }); img(b, 'simge/tekrar'); const t = h('span', {}, b); h('b', {}, t, 'Bugün ' + (g + y) + ' sözcük seni bekliyor'); h('small', {}, t, (g ? g + ' tekrar' : '') + (g && y ? ', ' : '') + (y ? y + ' yeni' : '')); h('em', {}, b, 'Başla');
    }).catch(function () { });
  }
  async function tekrarAc(D, dil, n) {
    const S = await Promise.all([Kaynak.veri('tekrar_' + dil), Kaynak.veri('sozluk4_' + dil)]); if (n !== no) return; simgeli(dugme(h('div', { class: 'tek genis' }, kok), 'yuv', 'geri', geri), 'geri', DILLER[dil].ad);
    acik = Tekrar(h('div', {}, kok), V, { X: S[0], M: S[1].M, dersler: gecilen(dil), yildiz: yildizli(dil) });
  }

  /* ---- okuyan ses ---- */
  const SESLER = [['', 'Kadın sesi 1', 'Amerikan söyleyişi'], ['bella', 'Kadın sesi 2', 'Amerikan söyleyişi'], ['michael', 'Erkek sesi', 'Amerikan söyleyişi'], ['emma', 'Kadın sesi 3', 'İngiliz söyleyişi']];
  async function sesler_(D, dil, n) {
    const S = await Kaynak.veri('sesler_en'); if (n !== no) return; const k = cerceve('Okuyan ses', true, dil), g = h('div', { class: 'sesler', role: 'radiogroup', 'aria-label': 'Okuyan ses' }, k), B = []; g.before(h('p', { class: 'ack' }, null, 'Dinle, beğendiğini seç. Sözcükleri ve cümleleri bundan sonra o ses okur. Herkesin seçimi kendi adına saklanır.'));
    const isaret = function () { const s = Depo.al('ses_en') || ''; B.forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.s === s)); b.querySelector('em').textContent = b.dataset.s === s ? 'Seçili' : 'Seç'; }); };
    SESLER.forEach(function (x) { const r = h('div', { class: 'sesk' }, g), d = dugme(r, 'dn', 'dinle-' + (x[0] || 'heart'), async function () { for (const o of S.ornek) { if (await Ses.cal('s:' + x[0] + o, Kaynak.sesYolu(o, x[0])) === false) break; await new Promise(function (t) { setTimeout(t, 250); }); if (n !== no || son !== x[0]) return; } }); d.addEventListener('click', function () { son = x[0]; }, true); d.innerHTML = simge('ses'); d.setAttribute('aria-label', x[1] + ' örneğini dinle');
      const b = dugme(r, 'sc', 'sec-' + (x[0] || 'heart'), async function () { Depo.yaz('ses_en', x[0]); await sesUygula(dil); isaret(); }); b.setAttribute('role', 'radio'); b.dataset.s = x[0]; const t = h('span', {}, b); h('b', {}, t, x[1]); h('small', {}, t, x[2]); h('em', {}, b); B.push(b); }); let son = ''; isaret();
  }

  /* ---- düzey sekmeleri ---- */
  function sekmeler(k, D, dil, bolum, goster) {
    const t = h('nav', { class: 'sekme', 'aria-label': 'Düzey' }, k); DZ.forEach(function (d) { const o = oran(D, dil, d), b = dugme(t, '', 'dz-' + d, function () { yol = [dil, bolum, d]; try { history.replaceState({ y: yol }, ''); } catch (e) { } ciz(); }); if (d === yol[2]) b.setAttribute('aria-current', 'true'); h('b', {}, b, d.toUpperCase()); h('small', {}, b, goster ? goster(d) : '%' + Math.floor(100 * o[0] / o[1])); });
    const s = t.querySelector('[aria-current]'); if (s) t.scrollLeft = s.offsetLeft - t.clientWidth / 2 + s.offsetWidth / 2;
  }
  function dersler(D, dil) {
    const dz = yol[2] = D[yol[2]] ? yol[2] : 'a1', k = cerceve('Dersler', true, dil), P = puanlar(dil); sekmeler(k, D, dil, 'dersler'); dzBaslik(k, dz);
    const g = h('div', { class: 'uniteler' }, k), sr = siradaki(D, dil);
    birimler(D, dz).forEach(function (u) {
      const id = dz + '_' + u.n, simdi = sr && sr.k === dz && sr.u === u;
      if (!u.d) { const b = dugme(g, 'sinavk' + (P[id] ? ' ok' : ''), 'sinav-' + u.n, function () { git([dil, 'sinav', dz, u.n]); }); img(b, u.n === 'bitirme' ? 'simge/diploma' : 'simge/gorevler'); const s = h('span', {}, b); h('b', {}, s, u.tr); h('small', {}, s, u.s + ' soru, geçmek için ' + gecme(u.s) + ' doğru' + (P[id] ? ' · En iyi sonucun ' + P[id] : '')); return; }
      const b = dugme(g, 'unite' + (simdi ? ' simdi' : ''), 'unite-' + u.n, function () { git([dil, 'dersler', dz, u.n]); }); if (u.r) img(b, u.r); else h('i', { class: 'no' }, b, u.n.replace(/^0/, '')); const s = h('span', {}, b); h('small', {}, s, 'Ünite ' + u.n.replace(/^0/, '')); h('b', { lang: dil }, s, u.ad); h('span', { class: 'tr' }, s, u.tr);
      const n = h('span', { class: 'nokta', role: 'img', 'aria-label': u.d.filter(function (d) { return P[id + '_' + d.no]; }).length + ' / ' + u.d.length + ' ders bitti' + (P[id] ? ', test geçildi' : '') }, s); u.d.forEach(function (d) { h('i', { class: P[id + '_' + d.no] ? 'd' : null }, n); }); h('i', { class: 't' + (P[id] ? ' d' : '') }, n);
    });
  }
  function unite(D, dil) {
    const dz = yol[2], u = D[dz].u.find(function (x) { return x.n === yol[3]; }), P = puanlar(dil), id = dz + '_' + u.n, k = cerceve(dz.toUpperCase() + ' · Ünite ' + u.n.replace(/^0/, ''), true, dil), b = h('div', { class: 'ubas' }, k); if (u.r) img(b, u.r); const t = h('div', {}, b); h('h2', { lang: dil }, t, u.ad); h('p', { class: 'ack' }, t, u.tr);
    const g = h('div', { class: 'liste' }, k), sr = u.d.find(function (d) { return !P[id + '_' + d.no]; });
    u.d.forEach(function (d) { const p = P[id + '_' + d.no], c = dugme(g, (p ? 'ok' : '') + (d === sr ? ' simdi' : ''), 'ders-' + d.no, function () { git([dil, 'dersler', dz, u.n, String(d.no)]); }); if (p) simgeli(h('i', {}, c), 'tamam'); else h('i', {}, c, d.no); const s = h('span', {}, c); h('small', {}, s, d.alan); metin(h('b', {}, s), d.ad, dil); if (p) h('em', {}, c, p + ' / ' + d.s); if (ALAN_S[d.alan]) img(c, 'simge/' + ALAN_S[d.alan], 'als'); });
    const p = P[id], c = dugme(g, 'test' + (p ? ' ok' : '') + (!sr && !p ? ' simdi' : ''), 'test', function () { git([dil, 'dersler', dz, u.n, 'test']); }); if (p) simgeli(h('i', {}, c), 'tamam'); else simgeli(h('i', {}, c), 'kalem'); const s = h('span', {}, c); h('small', {}, s, u.s + ' soru, geçmek için ' + gecme(u.s) + ' doğru'); h('b', {}, s, 'Ünite testi'); if (p) h('em', {}, c, p + ' / ' + u.s);
  }

  /* ---- ders, ünite testi, sınav ---- */
  async function dersAc(D, dil, n) {
    const dz = yol[2], un = yol[3], u = D[dz].u.find(function (x) { return x.n === un; }), U = (await Promise.all([Kaynak.veri(dil + '_' + dz + '_' + un), sesler(dil, dz)]))[0]; if (n !== no) return;
    const test = yol[4] === 'test', d = test ? { ad: 'Ünite testi', izle: [], dene: [], test: U.sinav, harfler: U.dersler.length ? U.dersler[U.dersler.length - 1].harfler : '' } : U.dersler.find(function (x) { return String(x.no) === yol[4]; }), id = dz + '_' + un + (test ? '' : '_' + d.no); calis(D, dil, d, id, 'Ünite ' + un.replace(/^0/, '') + ' · ' + (test ? u.tr : d.alan), test ? 'Ünite testi' : null, [dil, 'dersler', dz, un]);
  }
  async function sinavAc(D, dil, n) {
    const dz = yol[2], a = yol[3], U = (await Promise.all([Kaynak.veri(dil + '_' + dz + '_' + a), sesler(dil, dz)]))[0], u = birimler(D, dz).find(function (x) { return x.n === a; }); if (n !== no) return;
    calis(D, dil, { ad: u.tr, izle: [], dene: [], test: U.sinav, harfler: '' }, dz + '_' + a, dz.toUpperCase() + ' · ' + DUZEY[dz], a === 'bitirme' ? 'Bitirme sınavı' : 'Ara sınav', [dil, 'sinav', dz], a === 'bitirme' ? 'rozet/duzey-' + dz : null);
  }
  function calis(D, dil, d, id, ustu, testAdi, donus, rozet) {
    Depo.yaz('son_' + dil, id); const s = siradaki(D, dil, id), y = h('div', {}, kok);
    const x = Ders(y, d, V, { ust: ustu, testAdi: testAdi, rozet: rozet && Kaynak.resim(rozet), gecme: gecme(d.test.length), gectiYazi: testAdi ? 'Tebrikler, geçtin!' : null, cik: function () { git(donus); }, bitti: function () { git(donus); }, sonuc: function (g, p) { if (g) { kaydet(dil, id, p); if (s) Depo.yaz('son_' + dil, s.id); } },
      sonraki: s ? { yazi: s.d ? 'Sonraki ders' : s.u.d ? 'Ünite testi' : s.u.n === 'bitirme' ? 'Bitirme sınavı' : 'Ara sınav', git: function () { ac(dil, s); } } : null }); acik = { kapat: x.kapat, ders: x };
  }
  function sinavlar(D, dil) {
    const dz = yol[2] = D[yol[2]] ? yol[2] : 'a1', k = cerceve('Sınavlar', true, dil), P = puanlar(dil), L = function (d) { return D[d].ara.concat(D[d].bitirme || []); };
    sekmeler(k, D, dil, 'sinav', function (d) { return L(d).filter(function (u) { return P[d + '_' + u.n]; }).length + ' / ' + L(d).length; }); dzBaslik(k, dz); h('p', { class: 'ack' }, k, 'Her ara sınav beş üniteyi, bitirme sınavı bütün düzeyi kapsar. İstediğin zaman yeniden girebilirsin.');
    const g = h('div', { class: 'liste' }, k); L(dz).forEach(function (u) { const p = P[dz + '_' + u.n], c = dugme(g, p ? 'ok' : '', 'sinav-' + u.n, function () { git([dil, 'sinav', dz, u.n]); }); img(c, u.n === 'bitirme' ? 'simge/diploma' : 'simge/gorevler'); const s = h('span', {}, c); h('b', {}, s, u.tr); h('small', {}, s, u.s + ' soru, geçmek için ' + gecme(u.s) + ' doğru'); if (p) h('em', {}, c, p + ' / ' + u.s); });
  }

  /* ---- diyaloglar ---- */
  const YER = { ev: 'Evde', se: 'Şehirde', yi: 'Yiyecek ve içecek', gi: 'Giyim', ok: 'Okulda', is: 'İş başında', ul: 'Yolda', vu: 'Sağlık', do: 'Doğada', dz: 'Deniz kıyısında', mv: 'Mevsimler', hv: 'Hayvanlarla', sa: 'Sanat ve eğlence', mu: 'Müzik', sp: 'Spor', ku: 'Kutlamalar', 'x-': 'Aile', ma: 'Masal dünyası', uz: 'Uzay' };
  const kucuk = function (id) { return Kaynak.resim('kucuk/' + id.replace(/-2$/, '')); }, suzgec = {};
  async function diyaloglar(D, dil, n) {
    const B = await Kaynak.veri('diyalog_' + dil); if (n !== no) return; const k = cerceve('Diyaloglar', true, dil), P = Depo.al('diy_' + dil) || {}, f = suzgec[dil] = suzgec[dil] || { sev: '', yer: '' };
    const a = h('div', { class: 'suz' }, k), dz = h('div', { class: 'cip', role: 'group', 'aria-label': 'Düzey' }, a); [''].concat(['A1', 'A2', 'B1', 'B2'].filter(function (s) { return B.some(function (x) { return x[1] === s; }); })).forEach(function (s) { const b = dugme(dz, '', 'sev-' + s, function () { f.sev = s; ciz_(); }); b.textContent = s || 'Hepsi'; b.dataset.s = s; });
    serit(k, 'yer', 'Yer', [['', 'Bütün yerler', 'simge/kesfet']].concat(Object.keys(YER).filter(function (x) { return B.some(function (z) { return z[0].slice(0, 2) === x; }); }).map(function (x) { return [x, YER[x], KONU_S[x]]; })), function () { return f.yer; }, function (v) { f.yer = v; ciz_(); });
    const say_ = h('p', { class: 'ack' }, k), g = h('div', { class: 'sahneler' }, k);
    function ciz_() {
      dz.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === f.sev)); }); const L = B.filter(function (x) { return (!f.sev || x[1] === f.sev) && (!f.yer || x[0].slice(0, 2) === f.yer); }); say_.textContent = L.length + ' diyalog' + (say(P) ? ', ' + L.filter(function (x) { return P[x[0]]; }).length + ' tanesini dinledin' : ''); g.textContent = '';
      L.forEach(function (x) { const b = dugme(g, 'sahnek' + (P[x[0]] ? ' ok' : ''), 'diy-' + x[0], function () { git([dil, 'diyalog', x[0]]); }); h('img', { src: kucuk(x[0]), alt: '', loading: 'lazy', draggable: 'false' }, b); const s = h('span', {}, b); h('b', { lang: dil }, s, x[2]); h('span', {}, s, x[3]); h('small', {}, s, x[1] + ' · ' + x[4] + ' kişi' + (P[x[0]] ? ' · dinledin' : '')); });
    }
    ciz_();
  }
  async function diyalogAc(D, dil, n) {
    const id = yol[2], r = await Promise.all([Kaynak.veri('diy_' + dil + '_' + id), Kaynak.veri('diyalog_' + dil), sesler(dil, 'a1')]); if (n !== no) return; const B = r[1], f = suzgec[dil] || {}, L = B.filter(function (x) { return (!f.sev || x[1] === f.sev) && (!f.yer || x[0].slice(0, 2) === f.yer); }), i = L.findIndex(function (x) { return x[0] === id; }), s = i >= 0 && L[i + 1];
    simgeli(dugme(h('div', { class: 'tek tam' }, kok), 'yuv', 'geri', function () { git([dil, 'diyalog']); }), 'geri', 'Diyaloglar');
    acik = Diyalog(h('div', {}, kok), r[0], V, { dinlendi: function () { const P = Depo.al('diy_' + dil) || {}; P[id] = 1; Depo.yaz('diy_' + dil, P); }, sonraki: s ? function () { git([dil, 'diyalog', s[0]]); } : null });
  }

  /* ---- oku ve dinle ---- */
  const KAT = { f: 'Fıkralar', o: 'Öyküler', e: 'Edebiyat', k: 'Kültür' }, okuSuz = {};
  const okuSec = function (B, f) { return B.filter(function (x) { return (!f.kat || x[1] === f.kat) && (!f.dz || x[2] === f.dz); }); };
  async function okumalar(D, dil, n) {
    const B = await Kaynak.veri('oku_' + dil); if (n !== no) return; const k = cerceve('Oku ve dinle', true, dil), P = Depo.al('oku_' + dil) || {}, f = okuSuz[dil] = okuSuz[dil] || { kat: '', dz: '' }, a = h('div', { class: 'suz' }, k);
    const cip = function (ad, L, al, koy) { const g = h('div', { class: 'cip', role: 'group', 'aria-label': ad }, a), E = L.map(function (x) { const b = dugme(g, '', ad + '-' + x[0], function () { koy(x[0]); ciz_(); }); b.textContent = x[1]; b.dataset.s = x[0]; return b; }); return function () { E.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === al())); }); }; };
    const TS = { f: 'maske', o: 'kitapsayfa', e: 'tuykalem', k: 'dunya' }; serit(k, 'tür', 'Tür', [['', 'Hepsi', 'simge/oku']].concat(Object.keys(KAT).filter(function (x) { return B.some(function (y) { return y[1] === x; }); }).map(function (x) { return [x, KAT[x], 'simge/' + TS[x]]; })), function () { return f.kat; }, function (v) { f.kat = v; ciz_(); });
    const c2 = cip('düzey', [['', 'Bütün düzeyler']].concat(DZ.map(function (d) { return [d, d.toUpperCase()]; })), function () { return f.dz; }, function (v) { f.dz = v; });
    const s_ = h('p', { class: 'ack' }, k), g = h('div', { class: 'sahneler' }, k);
    function ciz_() { c2(); const L = okuSec(B, f); s_.textContent = L.length + ' metin' + (say(P) ? ', ' + L.filter(function (x) { return P[x[0]]; }).length + ' tanesini okudun' : ''); g.textContent = '';
      L.forEach(function (x) { const p = P[x[0]], b = dugme(g, 'sahnek' + (p ? ' ok' : ''), 'oku-' + x[0], function () { git([dil, 'oku', x[0]]); }); h('img', { src: Kaynak.resim(x[5]), alt: '', loading: 'lazy', draggable: 'false', class: 'sig' }, b); const s = h('span', {}, b); metin(h('b', {}, s), x[3], dil); if (x[4]) h('span', {}, s, x[4]); h('small', {}, s, x[2].toUpperCase() + ' · ' + KAT[x[1]].replace(/lar$|ler$/, '') + ' · ' + x[6] + ' cümle' + (p ? ' · okudun' + (p[1] ? ' ' + p[0] + '/' + p[1] : '') : '')); }); }
    ciz_();
  }
  async function okuAc(D, dil, n) {
    const id = yol[2], B = await Kaynak.veri('oku_' + dil), x = B.find(function (z) { return z[0] === id; }), y = id.split('_'), r = await Promise.all([Kaynak.veri(y[0] === 'f' ? 'fikra_' + dil : dil + '_' + y[1] + '_' + y[2]), sesler(dil, y[0] === 'f' ? 'oku' : x[2])]); if (n !== no) return; let T;
    if (y[0] === 'f') { const t = r[0][id.slice(2)]; T = { ad: x[3], tr: x[4], dz: x[2], r: x[5], c: t.c, q: t.q.map(function (q) { return { s: q[0], d: q[1], y: q.slice(2) }; }) }; }
    else { const d = r[0].dersler.find(function (z) { return String(z.no) === y[3]; }), kl = d.izle.find(function (s) { return s.t === 'kultur'; }); T = { ad: x[3], tr: x[4], dz: x[2], r: x[5], c: d.izle.filter(function (s) { return s.t === 'oku'; }).map(function (s) { return [s.s, s.a]; }), q: d.dene.filter(function (q) { return q.t === 'sec'; }).slice(0, 3).map(function (q) { return { s: q.s, d: q.d, y: q.y.slice(0, 3) }; }), bilgi: kl ? kl.m || kl.s || '' : '' }; }
    const L = okuSec(B, okuSuz[dil] || {}), i = L.findIndex(function (z) { return z[0] === id; }), s = i >= 0 && L[i + 1];
    simgeli(dugme(h('div', { class: 'tek' }, kok), 'yuv', 'geri', function () { git([dil, 'oku']); }), 'geri', 'Metinler');
    acik = Okuma(h('div', {}, kok), T, V, { bitti: function (a, b) { const P = Depo.al('oku_' + dil) || {}; if (!P[id] || a >= P[id][0]) P[id] = [a, b]; Depo.yaz('oku_' + dil, P); }, sonraki: s ? function () { git([dil, 'oku', s[0]]); } : null,
      yildiz: yildizlar(dil) });
  }
  const BMB = {};   /* biçim → sözlük maddesi */
  function yildizlar(dil) { const A = 'sozcuklerim_' + dil; return { al: async function (w) { let BM = BMB[dil]; if (!BM) { const S4 = await Kaynak.veri('sozluk4_' + dil); BM = BMB[dil] = {}; S4.M.forEach(function (m) { m[5].forEach(function (b) { BM[b[0]] = BM[b[0]] || m[0]; }); }); S4.M.forEach(function (m) { BM[m[0]] = m[0]; }); } const m = BM[w] || BM[w.toLowerCase()]; return m ? { madde: m, var: !!(Depo.al(A) || {})[m] } : null; }, koy: function (m, v) { const o = Depo.al(A) || {}; if (v) o[m] = Date.now(); else delete o[m]; Depo.yaz(A, o); } }; }

  /* ---- keşfet ---- */
  const kesSuz = {}, kesSec = function (B, d) { return B.filter(function (x) { return !kesSuz[d] || x[3] === kesSuz[d]; }); };
  async function kesifler(D, dil, n) {
    const B = await Kaynak.veri('kesif_' + dil); if (n !== no) return; const k = cerceve('Keşfet', true, dil), P = Depo.al('kesif_' + dil) || {}, TK = {}; B.forEach(function (x) { if (!TK[x[3]]) TK[x[3]] = x[0].slice(0, 2); });
    serit(k, 'konu', 'Konu', [['', 'Bütün konular', 'simge/kesfet']].concat(Object.keys(TK).map(function (x) { return [x, x, KONU_S[TK[x]]]; })), function () { return kesSuz[dil] || ''; }, function (v) { kesSuz[dil] = v; ciz_(); });
    const s_ = h('p', { class: 'ack' }, k), g = h('div', { class: 'yerler6' }, k); function ciz_() { const L = kesSec(B, dil); s_.textContent = L.length + ' yer' + (say(P) ? ', ' + L.filter(function (x) { return x[0] in P; }).length + ' tanesini gezdin' : ''); g.textContent = ''; L.forEach(function (x) { const b = dugme(g, 'yer6', 'kes-' + x[0], function () { git([dil, 'kesfet', x[0]]); }); h('img', { src: kucuk(x[0]), alt: '', loading: 'lazy', draggable: 'false' }, b); h('b', { lang: dil }, b, x[1]); h('span', {}, b, x[2]); if (x[0] in P) h('small', {}, b, P[x[0]] ? 'Bul bakalım: ' + P[x[0]] + ' puan' : 'gezdin'); }); }
    ciz_();
  }
  async function kesifAc(D, dil, n) {
    const id = yol[2], r = await Promise.all([Kaynak.veri('ksf_' + dil + '_' + id), Kaynak.veri('kesif_' + dil), sesler(dil, 'kesif')]); if (n !== no) return; const L = kesSec(r[1], dil), i = L.findIndex(function (x) { return x[0] === id; }), s = i >= 0 && L[i + 1], A = 'kesif_' + dil, P = Depo.al(A) || {}; if (!(id in P)) { P[id] = 0; Depo.yaz(A, P); }
    simgeli(dugme(h('div', { class: 'tek genis' }, kok), 'yuv', 'geri', function () { git([dil, 'kesfet']); }), 'geri', 'Yerler'); acik = Kesif(h('div', {}, kok), r[0], V, { bitti: function (p) { const Q = Depo.al(A) || {}; if (p > (Q[id] || 0)) { Q[id] = p; Depo.yaz(A, Q); } }, sonraki: s ? function () { git([dil, 'kesfet', s[0]]); } : null, yildiz: yildizlar(dil) });
  }

  /* ---- yarışma ---- */
  async function yarismaAc(D, dil, n) {
    const S = (await Promise.all([Kaynak.veri('yaris_' + dil), sesler(dil, 'yaris')]))[0]; if (n !== no) return; const A = 'yaris_' + dil, d = (siradaki(D, dil) || { k: 'c2' }).k;
    simgeli(dugme(h('div', { class: 'tek' }, kok), 'yuv', 'geri', function () { git([dil]); }), 'geri', DILLER[dil].ad); acik = Yarisma(h('div', {}, kok), S, V, { ad: dil === 'ka' ? 'Gürcistan’ı Tanıyor musun?' : 'İngiltere’yi Tanıyor musun?', ack: S.length + ' soruluk bilgi yarışması. Sorular gittikçe zorlaşır; sözcüklere dokunup Türkçesini görebilirsin.', oyuncu: Depo.profil().ad, yardim: d[0] === 'a' ? 'acik' : d[0] === 'b' ? 'iste' : 'joker', kayit: { al: function () { return Depo.al(A) || {}; }, koy: function (v) { Depo.yaz(A, v); } }, yildiz: yildizlar(dil) });
  }

  /* ---- sözlükler: her yön ayrı sözlük, ayrı açılır ---- */
  const sozDurum = {};
  function sozlukler(D, dil) {
    const x = DILLER[dil], k = cerceve('Sözlük', true, dil); h('p', { class: 'ack' }, k, 'Hangi sözlüğü açmak istersin?'); const g = h('div', { class: 'sozsec' }, k), K = { ka: 'ქარ', en: 'Eng' }[dil];
    [['dt', x.ad + ' → Türkçe', K, 'Tür', x.ad + ' sözcüğü ara, Türkçesini bul.'], ['td', 'Türkçe → ' + x.ad, 'Tür', K, 'Türkçe sözcüğü ara, ' + (dil === 'ka' ? 'Gürcücesini' : 'İngilizcesini') + ' bul.']].forEach(function (s) {
      const b = dugme(g, '', 'soz-' + s[0], function () { git([dil, 'sozluk', s[0]]); }), i = h('i', { 'aria-hidden': 'true' }, b); h('span', { lang: s[2] === K ? dil : 'tr' }, i, s[2]); i.insertAdjacentHTML('beforeend', simge('ok')); h('span', { lang: s[3] === K ? dil : 'tr' }, i, s[3]); h('b', {}, b, s[1]); h('small', {}, b, s[4]); });
  }
  async function sozlukAc(D, dil, n) {
    const yon = yol[2] === 'td' ? 'td' : 'dt', x = DILLER[dil], S = await Kaynak.veri('sozluk4_' + dil); if (n !== no) return; const k = cerceve(yon === 'dt' ? x.ad + ' → Türkçe' : 'Türkçe → ' + x.ad, true, dil), A = 'sozcuklerim_' + dil;
    acik = Sozluk(h('div', {}, k), { dil: dil, yon: yon, veri: S, ad: x.ad, durum: sozDurum[dil + yon] = sozDurum[dil + yon] || {}, madde: yol[3], kayit: { al: function () { return Depo.al(A) || {}; }, koy: function (s, v) { const o = Depo.al(A) || {}; if (v) o[s] = Date.now(); else delete o[s]; Depo.yaz(A, o); } },
      ac: function (i, ilk) { yol = [dil, 'sozluk', yon, String(i)]; try { history[ilk ? 'pushState' : 'replaceState']({ y: yol }, ''); } catch (e) { } }, kapandi: function () { yol = [dil, 'sozluk', yon]; try { history.replaceState({ y: yol }, ''); } catch (e) { } } });
  }

  /* ---- alfabe ve oyunlar ---- */
  async function alfabe(D, dil, n) {
    const B = D.a1.u.filter(function (u) { return u.d.some(function (d) { return d.h; }); }), R = (await Promise.all([Promise.all(B.map(function (u) { return Kaynak.veri(dil + '_a1_' + u.n).catch(function (e) { if (!Kaynak.gom.yalniz) throw e; return { dersler: [] }; }); })), sesler(dil, 'a1')]))[0]; if (n !== no) return;
    const L = []; R.forEach(function (U, i) { U.dersler.forEach(function (d) { if (d.izle.some(function (s) { return s.t === 'harf'; })) L.push({ unite: +B[i].n, ders: d, id: 'a1_' + B[i].n + '_' + d.no }); }); });
    const P = puanlar(dil), u = simgeli(dugme(h('div', { class: 'tek' }, kok), 'yuv', 'geri', function () { git([dil]); }), 'geri', DILLER[dil].ad), y = h('div', {}, kok);
    const x = AlfabeBolumu(y, { dersler: L, V: V, oyunSozcuk: V.oyun, oyunsuz: true, kayit: { al: function (i) { return P[L[i].id]; }, koy: function (i, p) { kaydet(dil, L[i].id, p); } } }); acik = x;
    new MutationObserver(function () { u.parentNode.hidden = !!x.acik; }).observe(y, { childList: true, subtree: false });
  }
  const OYUN = [
    { is: 'duydiz', r: 'simge/duydiz', ad: 'Duy ve Diz', ack: 'Duyduğun sözcüğün harflerini kutulara sürükle.', dil: 'ka en', f: function (y) { return DuyDiz(y, { dil: V.dil, sozcuk: V.oyun, harfSes: V.harfSes, sozSes: V.sozSes }); } },
    { is: 'cumlediz', r: 'simge/cumlediz', ad: 'Cümle Diz', ack: 'Karışık sözcükleri doğru sırayla yan yana diz, puan topla.', dil: 'ka en', veri: 'cumle', f: function (y, C, k) { return CumleDiz(y, { dil: V.dil, cumleler: C, ses: Kaynak.ses, simdiki: k }); } },
    { is: 'balon', r: 'simge/balon', ad: 'Adam Asmaca', ack: 'Sekiz balon patlamadan sözcüğü harf harf bul.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return AdamAsmaca(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M), harfSes: V.harfSes }); } },
    { is: 'kelimeavi', tam: 1, r: 'simge/kelimeavi', ad: 'Kelime Avı', ack: 'Harf tablosuna gizlenen sözcükleri bul.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return KelimeAvi(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'bulmaca', tam: 1, r: 'simge/bulmaca', ad: 'Bulmaca', ack: 'İpuçlarını oku, kare bulmacayı doldur.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return Bulmaca(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'eslestir', r: 'simge/eslestir', ad: 'Eşleştirme', ack: 'Sözcüğü resmiyle, Türkçesiyle ya da sesiyle eşleştir.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return Eslestir(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'hafiza', r: 'simge/hafiza', ad: 'Hafıza Kartları', ack: 'Kartları çevir, eş olanları aklında tut.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return HafizaKartlari(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'yagmur', r: 'simge/yagmur', ad: 'Sözcük Yağmuru', ack: 'Sözcük yere düşmeden karşılığını bul.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return SozcukYagmuru(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'bosluk', r: 'simge/bosluk', ad: 'Boşluk Doldur', ack: 'Cümledeki eksik sözcüğü seç.', dil: 'ka en', veri: 'cumle', f: function (y, S) { return BoslukDoldur(y, { dil: V.dil, cumle: S }); } },
    { is: 'sesavcisi', r: 'simge/sesavcisi', ad: 'Ses Avcısı', ack: 'Sesi yakın sözcüklerden duyduğunu bul.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return SesAvcisi(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'karma', r: 'simge/karma', ad: 'Karışık Harfler', ack: 'Karışan harflerden sözcüğü kur.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return KarisikHarfler(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'dogruyanlis', r: 'simge/dogruyanlis', ad: 'Doğru mu Yanlış mı', ack: 'Sözcük ile anlamı uyuyor mu, çabuk karar ver.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return DogruYanlis(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'sepet', r: 'simge/sepet', ad: 'Sepetlere Ayır', ack: 'Sözcükleri konularına göre sepetlere sürükle.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return Sepet(y, { dil: V.dil, ek: S }); } },
    { is: 'fark', r: 'simge/fark', ad: 'Farklı Olanı Bul', ack: 'Ötekilerle aynı gruptan olmayanı seç.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return FarkliyiBul(y, { dil: V.dil, ek: S }); } },
    { is: 'zit', r: 'simge/zit', ad: 'Zıt Anlamlılar', ack: 'Sözcüğün karşıtını bul.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return ZitAnlam(y, { dil: V.dil, ek: S }); } },
    { is: 'ben', r: 'simge/ben', ad: 'Ben Neyim?', ack: 'İpuçlarından kim ya da ne olduğumu bul.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return BenNeyim(y, { dil: V.dil, ek: S }); } },
    { is: 'sayi', r: 'simge/sayi', ad: 'Sayıyı Bul', ack: 'Duyduğun ya da okuduğun sayıyı seç.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return SayiBul(y, { dil: V.dil, ek: S }); } },
    { is: 'saat', r: 'simge/saat', ad: 'Saat Kaç?', ack: 'Söylenen saati kadranda bul.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return SaatKac(y, { dil: V.dil, ek: S }); } },
    { is: 'sirala', r: 'simge/sirala', ad: 'Sıraya Diz', ack: 'Sayıları, günleri, ayları sırasına koy.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return SirayaDiz(y, { dil: V.dil, ek: S }); } },
    { is: 'zincir', r: 'simge/zincir', ad: 'Sözcük Zinciri', ack: 'Renkli harfle başlayan sözcükle zinciri sürdür.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return SozcukZinciri(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'parca', r: 'simge/parca', ad: 'Parçaları Birleştir', ack: 'Karışan parçalardan sözcükleri kur.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return ParcaBirlestir(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'gizli', r: 'simge/gizli', ad: 'Gizli Sözcük', ack: 'Gizli sözcüğü altı denemede bul.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return GizliSozcuk(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'hizli', r: 'simge/hizligoz', ad: 'Hızlı Göz', ack: 'Bir an görünen sözcüğü tanı.', dil: 'ka en', veri: 'sozluk4', f: function (y, S) { return HizliGoz(y, { dil: V.dil, sozcuk: OY.sozcukler(V.dil, S.M) }); } },
    { is: 'dinleanla', r: 'simge/dinleanla', ad: 'Dinle ve Anla', ack: 'Cümleyi dinle, ne dediğini bul.', dil: 'ka en', veri: 'cumle', f: function (y, S) { return DinleAnla(y, { dil: V.dil, cumle: S }); } },
    { is: 'atasozu', r: 'simge/atasozu', ad: 'Atasözünü Tamamla', ack: 'Eksik sözcüğü bul, atasözünü öğren.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return Atasozu(y, { dil: V.dil, ek: S }); } },
    { is: 'dikte', r: 'simge/dikte', ad: 'Dikte', ack: 'Cümleyi dinle, duyduğunu harf harf yaz.', dil: 'ka en', veri: 'cumle', f: function (y, S) { return Dikte(y, { dil: V.dil, cumle: S }); } },
    { is: 'tekerleme', r: 'simge/tekerleme', ad: 'Tekerleme', ack: 'Giderek hızlanan tekerlemede eksik sözcüğü yakala.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return Tekerleme(y, { dil: V.dil, ek: S }); } },
    { is: 'konusma', r: 'simge/konusma', ad: 'Konuşmayı Tamamla', ack: 'Söylenene en uygun yanıtı seç.', dil: 'ka en', veri: 'oyunek', f: function (y, S) { return KonusmaTamamla(y, { dil: V.dil, ek: S }); } },
    { is: 'yanlis', r: 'simge/yanlisbul', ad: 'Yanlışı Bul', ack: 'Sık yapılan yanlışları yakala, doğrusunu öğren.', dil: 'ka en', veri: 'yanlis', f: function (y, S) { return YanlisiBul(y, { dil: V.dil, yanlis: S }); } },
    { is: 'fiil', r: 'simge/fiil', ad: 'Fiil Çekimi', ack: 'Kişiye ve zamana uyan biçimi bul.', dil: 'ka', veri: 'oyunek', f: function (y, S) { return FiilOyunu(y, { dil: V.dil, ek: S }); } },
    { is: 'fiil', r: 'simge/duzensiz', ad: 'Düzensiz Fiiller', ack: 'go – went – gone: istenen biçimi bul.', dil: 'en', veri: 'oyunek', f: function (y, S) { return FiilOyunu(y, { dil: V.dil, ek: S }); } },
    { is: 'sozcukyaz', r: 'simge/sozcukyaz', ad: 'Sözcük Yaz', ack: 'Harflerin üzerinden geçerek sözcüğü süre bitmeden yaz.', dil: 'ka', f: function (y) { return SozcukYaz(y, { dil: V.dil, harf: V.harf, sozcuk: V.oyun, harfSes: V.harfSes, sozSes: V.sozSes }); } }
  ];
  function oyunlar(D, dil) {
    const k = cerceve('Oyunlar', true, dil), g = h('div', { class: 'oyunlar' }, k); OYUN.filter(function (o) { return o.dil.indexOf(dil) >= 0; }).forEach(function (o) { const b = dugme(g, 'oyunk', 'oyun-' + o.is, function () { git([dil, 'oyun', o.is]); }); img(b, o.r); const s = h('span', {}, b); h('b', {}, s, o.ad); h('small', {}, s, o.ack); });
  }
  async function oyunAc(D, dil, n) { const o = OYUN.find(function (x) { return x.is === yol[2] && x.dil.indexOf(dil) >= 0; }), ek = o.veri ? await Kaynak.veri(o.veri + '_' + dil) : null; if (n !== no) return; simgeli(dugme(h('div', { class: o.tam ? 'tek tam' : 'tek genis' }, kok), 'yuv', 'geri', function () { git([dil, 'oyun']); }), 'geri', 'Oyunlar'); acik = o.f(h('div', {}, kok), ek, (siradaki(D, dil) || { k: 'c2' }).k) || null; }

  try { if (history.state && history.state.y) yol = history.state.y; else history.replaceState({ y: [] }, ''); } catch (e) { }
  ciz();
  return { git: git, geri: geri, siradaki: siradaki, puanlar: puanlar, get yol() { return yol; }, get acik() { return acik; }, get V() { return V; }, sesler: sesler };
}
