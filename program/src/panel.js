/* Veli paneli: kişi başına ilerleme (iki dil ayrı), çalışma süresi, sınavlar, zorlanılan sözcükler, oyunlar; bütün kayıtların yedeği.
   Panel(kok, o)  o: { diller: {ka:{ad}…}, duzey: {a1:'Başlangıç'…}, dizin(dil) → Promise, oran(D, dil, k, P) → [geçilen, toplam], oyun: [{is, ad, dil}], resim(ust, r), yuz: [resim…], kisi: id|null, sec(id), cik() } */
const Yedek = (function () {
  const TUR = 'dil-programi-yedek', nesne = function (x) { return x && typeof x === 'object' && !Array.isArray(x); }, sayi = function (x) { return typeof x === 'number' && isFinite(x); };
  function al() { return { tur: TUR, surum: 1, zaman: new Date().toISOString(), kisiler: Depo.profiller().map(function (p) { return { ad: p.ad, resim: p.resim, buyuk: !!p.buyuk, veri: Depo.hepsi(p.id) }; }) }; }
  /* metin → { zaman, kisiler } ya da hata fırlatır; en küçük tutarsızlıkta dosyanın hiçbir bölümü alınmaz */
  function coz(m, YUZ) {
    let y; try { y = JSON.parse(m); } catch (e) { throw new Error('Bu dosya okunamadı. Yarım inmiş ya da bozulmuş olabilir.'); }
    if (!nesne(y) || y.tur !== TUR) throw new Error('Bu dosya, bu programın yedeği değil.'); if (!sayi(y.surum) || y.surum > 1) throw new Error('Bu yedek, programın daha yeni bir sürümünden. Önce programı güncelle.');
    if (!Array.isArray(y.kisiler) || !y.kisiler.length) throw new Error('Yedekte hiç kişi yok.'); const bozuk = function () { throw new Error('Yedeğin içi bozulmuş. Hiçbir kayıt değiştirilmedi.'); };
    return { zaman: y.zaman, kisiler: y.kisiler.map(function (k) {
      if (!nesne(k) || typeof k.ad !== 'string' || !k.ad.trim() || !nesne(k.veri)) bozuk(); const v = {};
      Object.keys(k.veri).forEach(function (a) { const d = k.veri[a]; if (!/^[a-z][a-z0-9_]{1,40}$/.test(a)) bozuk(); if (/^(ders|sure)_/.test(a) && (!nesne(d) || !Object.keys(d).every(function (x) { return sayi(d[x]); }))) bozuk(); if (/^tekrar_/.test(a) && (!nesne(d) || !nesne(d.k) || !Object.keys(d.k).every(function (x) { return Array.isArray(d.k[x]) && d.k[x].length === 4 && d.k[x].every(sayi); }))) bozuk(); if (/^(oyun|diy|oku|kesif|yaris|sozcuklerim|duydiz|cumlediz)_/.test(a) && !nesne(d)) bozuk(); v[a] = d; });
      return { ad: k.ad.trim().slice(0, 18), resim: YUZ.indexOf(k.resim) >= 0 ? k.resim : YUZ[0], buyuk: !!k.buyuk, veri: v };
    }) };
  }
  /* L: [{ kisi, ne: 'ekle' | 'yaz', id }] — biri bile yazılamazsa hepsi geri alınır */
  function yukle(L) {
    const once = Depo.profil(), G = []; let tamam = true;
    for (const x of L) { const o = { ad: x.kisi.ad, resim: x.kisi.resim, buyuk: x.kisi.buyuk }; if (x.ne === 'yaz') { const p = Depo.profiller().find(function (p) { return p.id === x.id; }); G.push({ id: x.id, p: { ad: p.ad, resim: p.resim, buyuk: p.buyuk }, v: Depo.hepsi(x.id) }); Depo.degistir(x.id, o); if (!Depo.hepsiYaz(x.id, x.kisi.veri)) { tamam = false; break; } } else { const id = Depo.ekle(o); G.push({ id: id, yeni: 1 }); if (!Depo.hepsiYaz(id, x.kisi.veri)) { tamam = false; break; } } }
    if (!tamam) G.reverse().forEach(function (g) { if (g.yeni) Depo.sil(g.id); else { Depo.degistir(g.id, g.p); Depo.hepsiYaz(g.id, g.v); } }); Depo.sec(once ? once.id : null); return tamam;
  }
  return { al: al, coz: coz, yukle: yukle };
})();
function Panel(kok, o) {
  const h = OY.h, DZ = Object.keys(o.duzey), GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']; let no = 0;
  kok.classList.add('pnl'); const bugun = Sure.bugun(), tarih = function (g) { return new Date(g * 86400000); }, gunAd = function (g) { const d = tarih(g); return GUN[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + AY[d.getUTCMonth()]; };
  const sureYaz = function (sn) { const d = Math.round(sn / 60); return d < 1 ? (sn ? '1 dakikadan az' : '0 dk') : d < 60 ? d + ' dk' : Math.floor(d / 60) + ' sa' + (d % 60 ? ' ' + d % 60 + ' dk' : ''); };

  /* ---- kilit: çocuk yanlışlıkla girmesin ---- */
  function kilit() {
    kok.textContent = ''; const a = OY.rast(6, 9), b = OY.rast(6, 9), f = h('form', { class: 'pkilit' }, kok); h('h2', {}, f, 'Bu bölüm büyükler için'); h('p', { class: 'ack' }, f, 'Açmak için işlemin sonucunu yaz.'); const l = h('label', { for: 'pkl' }, f, a + ' × ' + b + ' ='), i = h('input', { id: 'pkl', inputmode: 'numeric', autocomplete: 'off', maxlength: 3 }, f), d = h('button', { class: 'ana', 'data-is': 'ac', type: 'submit' }, f, 'Aç'), y = h('p', { class: 'phata', 'aria-live': 'polite' }, f);
    f.dataset.c = a * b; f.onsubmit = function (e) { e.preventDefault(); if (+i.value.trim() === a * b) { Panel.acik = true; ciz(); } else { const v = i.value; kilit(); kok.querySelector('.phata').textContent = v.trim() ? 'Olmadı, yeni bir işlem dene.' : 'Önce sonucu yaz.'; } }; i.focus();
  }

  /* ---- panel ---- */
  function ciz() {
    no++; kok.textContent = ''; const L = Depo.profiller(); if (L.length) {
      const g = h('div', { class: 'pkisi', role: 'group', 'aria-label': 'Kişi' }, kok), s = L.find(function (p) { return p.id === o.kisi; }) || Depo.profil() || L[0]; L.forEach(function (p) { const b = h('button', { 'data-is': 'kisi-' + p.id, 'aria-pressed': String(p === s || p.id === s.id) }, g); o.resim(b, p.resim); h('span', {}, b, p.ad); b.onclick = function () { o.kisi = p.id; o.sec(p.id); ciz(); }; });
      const e = h('div', { class: 'pdil' }, kok), m = Math.max.apply(null, Object.keys(o.diller).map(function (d) { const S = Depo.alP(s.id, 'sure_' + d) || {}; let x = 0; for (let i = 0; i < 14; i++) x = Math.max(x, S[bugun - i] || 0); return x; }));
      Object.keys(o.diller).forEach(function (d) { dil(h('section', { class: 'pk', 'data-dil': d }, e), s, d, m); });
    }
    yedekBol(h('section', { class: 'pk pyedek' }, kok));
  }
  async function dil(e, p, d, enSure) {
    const n = no, al = function (k) { return Depo.alP(p.id, k + '_' + d) || {}; }, P = al('ders'), S = al('sure'), R = Depo.alP(p.id, 'tekrar_' + d) || { k: {} }, O = o.oyun.filter(function (x) { return x.dil.indexOf(d) >= 0; }).map(function (x) { const k = Depo.alP(p.id, (x.is === 'cumlediz' ? 'cumlediz_' : x.is === 'duydiz' ? 'duydiz_' : 'oyun_' + x.is + '_') + d) || {}; return [x.ad, k.toplam || (x.is === 'duydiz' ? [0, 1, 2, 3, 4].reduce(function (t, i) { return t + (+k[i] || 0); }, 0) : 0)]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
    h('h2', {}, e, o.diller[d].ad); const diy = Object.keys(al('diy')).length, oku = Object.keys(al('oku')).length, bos = !Object.keys(P).length && !Object.keys(S).length && !Object.keys(R.k).length && !O.length && !diy && !oku; if (bos) { h('p', { class: 'ack' }, e, p.ad + ' bu dile henüz başlamadı.'); return; }
    let D; try { D = await o.dizin(d); } catch (x) { return; } if (n !== no) return;
    const ders = Object.keys(P).filter(function (i) { return /^[abc]\d_\d\d_\d$/.test(i); }).length, test = Object.keys(P).filter(function (i) { return /^[abc]\d_\d\d$/.test(i); }).length; let hafta = 0, onceki = 0; for (let i = 0; i < 7; i++) { hafta += S[bugun - i] || 0; onceki += S[bugun - 7 - i] || 0; } const G = Object.keys(S).map(Number).filter(function (g) { return g <= bugun; }), sg = G.length ? Math.max.apply(null, G) : null;
    const k = h('div', { class: 'pozet' }, e); [[sureYaz(hafta), 'son 7 gün', onceki ? 'önceki hafta ' + sureYaz(onceki) : ''], [ders, 'ders geçti', test ? test + ' ünite testi' : ''], [sg == null ? '–' : sg === bugun ? 'Bugün' : sg === bugun - 1 ? 'Dün' : bugun - sg + ' gün önce', 'son çalışma', '']].forEach(function (x) { const b = h('div', {}, k); h('b', {}, b, x[0]); h('span', {}, b, x[1]); if (x[2]) h('small', {}, b, x[2]); });
    grafik(e, S, enSure);
    const RZ = o.rozet(D, d, p.id); if (RZ.length) { const s = h('div', {}, e); h('h3', {}, s, 'Kazandığı rozetler'); const u = h('ul', { class: 'proz' }, s); RZ.forEach(function (x) { const l = h('li', {}, u); o.resim(l, x.r); h('span', {}, l, x.ad); }); }
    const dz = h('div', { class: 'pdz' }, e); h('h3', {}, dz, 'Düzeyler'); DZ.forEach(function (z) { const r = o.oran(D, d, z, P), s = h('div', { class: 'pds' }, dz); h('b', {}, s, z.toUpperCase()); const c = h('div', { class: 'cubuk' }, s); h('i', {}, c).style.transform = 'scaleX(' + (r[1] ? r[0] / r[1] : 0) + ')'; h('span', {}, s, r[0] + ' / ' + r[1]); });
    const X = []; DZ.forEach(function (z) { D[z].ara.concat(D[z].bitirme || []).forEach(function (u) { const q = P[z + '_' + u.n]; if (q) X.push([z.toUpperCase() + ' · ' + u.tr, q, u.s]); }); }); if (X.length) { const s = h('div', {}, e); h('h3', {}, s, 'Geçtiği sınavlar'); const u = h('ul', { class: 'pls' }, s); X.reverse().slice(0, 8).forEach(function (x) { const l = h('li', {}, u); h('span', {}, l, x[0]); h('b', {}, l, x[1] + ' / ' + x[2]); }); }
    const K = Object.keys(R.k).filter(function (w) { return R.k[w][0] > 0; }), kt = [0, 0, 0]; K.forEach(function (w) { const c = R.k[w][0]; kt[c < 3 ? 0 : c < 5 ? 1 : 2]++; });
    if (K.length) { const s = h('div', {}, e); h('h3', {}, s, 'Tekrar edilen sözcükler'); const t = h('div', { class: 'pozet' }, s); [[kt[0], 'yeni'], [kt[1], 'pekişen'], [kt[2], 'kalıcı']].forEach(function (x) { const b = h('div', {}, t); h('b', {}, b, x[0]); h('span', {}, b, x[1]); }); await zor(s, d, R.k, K, n); if (n !== no) return; }
    if (O.length || diy || oku) { const s = h('div', {}, e); h('h3', {}, s, 'Oyun ve okuma'); const u = h('ul', { class: 'pls' }, s); O.slice(0, 6).forEach(function (x) { const l = h('li', {}, u); h('span', {}, l, x[0]); h('b', {}, l, x[1] + ' puan'); }); [[diy, 'Dinlediği diyalog'], [oku, 'Okuduğu metin']].forEach(function (x) { if (x[0]) { const l = h('li', {}, u); h('span', {}, l, x[1]); h('b', {}, l, x[0]); } }); if (O.length > 6) h('p', { class: 'ack' }, s, 've ' + (O.length - 6) + ' oyun daha'); }
  }
  /* en çok yanılınan sözcükler */
  async function zor(e, d, k, K, n) {
    const Z = K.filter(function (w) { return k[w][3] >= 2; }).sort(function (a, b) { return k[b][3] - k[a][3] || k[a][2] - k[b][2]; }).slice(0, 10); if (!Z.length) return; const X = await Kaynak.veri('tekrar_' + d).catch(function () { return { W: [] }; }), M = {}; X.W.forEach(function (x) { M[x[0].toLowerCase()] = x; }); if (Z.some(function (w) { return !M[w]; })) { const S = await Kaynak.veri('sozluk4_' + d).catch(function () { return { M: [] }; }); S.M.forEach(function (m) { const a = m[0].toLowerCase(); if (!M[a]) M[a] = [m[0], m[1].split(/[;,]/)[0], 0, m[4]]; }); } if (n !== no) return;
    h('h3', {}, e, 'Zorlandığı sözcükler'); const u = h('ul', { class: 'pls pzor' }, e); Z.forEach(function (w) { const x = M[w] || [w, '', 0, 0], l = h('li', {}, u), y = Kaynak.ses(x[3]); if (y) { const b = simgeli(h('button', { class: 'psb', 'aria-label': x[0] + ' dinle' }, l), 'ses'); b.onclick = function () { Ses.cal(x[3], y); }; } const s = h('span', {}, l); h('b', { lang: d }, s, x[0]); h('small', {}, s, x[1]); const m = h('em', {}, l, k[w][3] + ' yanlış'); h('i', {}, m, k[w][2] + ' doğru'); });
  }
  /* son 14 günün süresi: tek dizi sütun; dokununca ya da üstüne gelince o günün değeri altta yazar */
  function grafik(e, S, en) {
    const s = h('div', { class: 'pgr' }, e); h('h3', {}, s, 'Son 14 gün'); const V = []; for (let i = 13; i >= 0; i--) V.push([bugun - i, S[bugun - i] || 0]); const m = Math.max(en, 600), t = V.reduce(function (a, x) { return a + x[1]; }, 0); if (!t) { h('p', { class: 'ack' }, s, 'Son iki haftada bu dilde çalışma yok.'); return; }
    const g = h('div', { class: 'pst' }, s), y = h('p', { class: 'pok', 'aria-live': 'polite' }, s), ilk = 'Toplam ' + sureYaz(t) + '. Bir güne dokun, süresini gör.', B = V.map(function (x) { const b = h('button', { 'aria-label': gunAd(x[0]) + ': ' + sureYaz(x[1]) }, g); h('i', {}, b).style.height = x[1] ? Math.max(3, 100 * x[1] / m) + '%' : '0'; h('span', {}, b, GUN[tarih(x[0]).getUTCDay()][0]); const f = function () { y.textContent = gunAd(x[0]) + ': ' + sureYaz(x[1]); B.forEach(function (z) { z.classList.toggle('sec', z === b); }); }; b.onclick = b.onpointerenter = b.onfocus = f; return b; }); y.textContent = ilk; g.onpointerleave = function (z) { if (z.pointerType === 'mouse') { y.textContent = ilk; B.forEach(function (b) { b.classList.remove('sec'); }); } };
    const d = h('details', {}, s); h('summary', {}, d, 'Sayılarla göster'); const u = h('ul', { class: 'pls' }, d); V.slice().reverse().forEach(function (x) { const l = h('li', {}, u); h('span', {}, l, gunAd(x[0])); h('b', {}, l, sureYaz(x[1])); });
  }

  /* ---- yedek ---- */
  function yedekBol(e) {
    h('h2', {}, e, 'Yedek'); h('p', { class: 'ack' }, e, 'Kayıtlar yalnız bu cihazda durur. Program silinirse ya da cihaz değişirse kaybolmasın diye arada bir yedek al; dosyayı başka cihaza taşıyıp orada yükleyebilirsin.');
    const g = h('div', { class: 'sira' }, e), a = simgeli(h('button', { class: 'ana', 'data-is': 'yedekal' }, g), 'yedekal', 'Yedek al'), l = simgeli(h('label', { class: 'pdos', 'data-is': 'yukle' }, g), 'yedekyukle', 'Yedekten yükle'), f = h('input', { type: 'file', accept: '.json,application/json', id: 'pdosya' }, l), y = h('p', { class: 'pbil', 'aria-live': 'polite' }, e), k = h('div', {}, e); if (!Depo.profiller().length) a.disabled = true;
    const bil = function (t, c) { y.textContent = t; y.className = 'pbil ' + (c || ''); };
    a.onclick = async function () {
      Sure.yaz(); const m = JSON.stringify(Yedek.al()), z = new Date(Date.now()), ik = function (x) { return String(x).padStart(2, '0'); }, ad = 'dil-programi-yedek-' + z.getFullYear() + '-' + ik(z.getMonth() + 1) + '-' + ik(z.getDate()) + '.json'; Panel.sonYedek = m;
      if (Kabuk.ad) { const d = await Kabuk.dosya(ad, m); bil(d === 'tamam' ? 'Yedek kaydedildi: ' + ad : d === 'vazgec' ? 'Yedek alınmadı.' : 'Yedek kaydedilemedi. Başka bir yer seçip yeniden dene.', d === 'tamam' ? 'iyi' : d === 'hata' ? 'kotu' : ''); return; }
      try { const D = new File([m], ad, { type: 'application/json' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [D] })) { await navigator.share({ files: [D] }); bil('Yedek hazır: ' + ad, 'iyi'); return; } } catch (x) { if (x && x.name === 'AbortError') { bil('Yedek alınmadı.'); return; } }
      const u = URL.createObjectURL(new Blob([m], { type: 'application/json' })), b = h('a', { href: u, download: ad }, document.body); b.click(); b.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); bil('Yedek indirildi: ' + ad, 'iyi');
    };
    f.onchange = function () { const d = f.files[0]; f.value = ''; if (!d) return; k.textContent = ''; if (d.size > 20e6) { bil('Bu dosya bir yedek için çok büyük.', 'kotu'); return; } const r = new FileReader(); r.onerror = function () { bil('Dosya okunamadı.', 'kotu'); }; r.onload = function () { let Y; try { Y = Yedek.coz(r.result, o.yuz); } catch (x) { bil(x.message, 'kotu'); return; } bil(''); secim(k, Y, bil); }; r.readAsText(d); };
  }
  /* dosyadaki her kişi için ne yapılacağı sorulur; var olanın üzerine yazma ikinci bir onay ister */
  function secim(k, Y, bil) {
    k.textContent = ''; const q = h('div', { class: 'psec' }, k), z = new Date(Y.zaman); h('h3', {}, q, 'Yedekte ' + Y.kisiler.length + ' kişi var' + (isNaN(z) ? '' : ' (' + z.getDate() + ' ' + AY[z.getMonth()] + ' ' + z.getFullYear() + ')'));
    const S = Y.kisiler.map(function (x, i) { const v = Depo.profiller().find(function (p) { return p.ad.toLocaleLowerCase('tr') === x.ad.toLocaleLowerCase('tr'); }), r = h('div', { class: 'psk' }, q); o.resim(r, x.resim); const t = h('label', { for: 'ps' + i }, r); h('b', {}, t, x.ad); const n = ['ka', 'en'].map(function (d) { const c = Object.keys(x.veri['ders_' + d] || {}).filter(function (a) { return /_\d\d_\d$/.test(a); }).length; return c ? o.diller[d].ad + ' ' + c + ' ders' : ''; }).filter(Boolean); h('small', {}, t, n.join(', ') || 'henüz ders geçmemiş'); const s = h('select', { id: 'ps' + i }, r); h('option', { value: 'ekle' }, s, v ? 'Ayrı bir kişi olarak ekle' : 'Ekle'); if (v) h('option', { value: 'yaz' }, s, 'Buradaki kaydın yerine koy'); h('option', { value: 'atla' }, s, 'Bu kişiyi alma'); s.onchange = function () { b.dataset.emin = ''; b.textContent = 'Yükle'; b.classList.remove('tehlike'); }; return { s: s, x: x, v: v }; });
    const g = h('div', { class: 'sira' }, q), b = h('button', { class: 'ana', 'data-is': 'yukletamam' }, g, 'Yükle'); h('button', { class: 'pvaz', 'data-is': 'vazgec' }, g, 'Vazgeç').onclick = function () { k.textContent = ''; };
    b.onclick = function () { const L = S.filter(function (x) { return x.s.value !== 'atla'; }).map(function (x) { return { kisi: x.x, ne: x.s.value, id: x.v && x.v.id }; }), U = S.filter(function (x) { return x.s.value === 'yaz'; }).map(function (x) { return x.v.ad; }); if (!L.length) { k.textContent = ''; bil('Hiçbir şey yüklenmedi.'); return; } if (U.length && !b.dataset.emin) { b.dataset.emin = 1; b.classList.add('tehlike'); b.textContent = U.join(', ') + ' için şimdiki kayıt silinecek. Emin misin?'; return; } const ok = Yedek.yukle(L); ciz(); const y = kok.querySelector('.pbil'); y.textContent = ok ? L.length + ' kişinin kaydı yüklendi.' : 'Cihazda yer kalmadığı için yüklenemedi. Eski kayıtlar olduğu gibi duruyor.'; y.className = 'pbil ' + (ok ? 'iyi' : 'kotu'); };
  }
  if (Panel.acik) ciz(); else kilit();
  return { kapat: function () { no++; Ses.dur(); }, ciz: ciz };
}
Panel.acik = false;
